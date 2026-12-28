"""Fix pull requests: which version, what is edited, what is refused, what
exactly is sent, and the re-test after a merge. GitHub and npm are faked."""
import json
from types import SimpleNamespace

import pytest

from app import config as app_config, pulls, tickets
from app.api import findings as findings_api
from app.models import Asset, Event, Finding, Scan, Ticket, db
from app.scanning import process

KEY = "fake-key-for-pulls"
REQ = "# tools\nFlask==2.0.1  # web\nurllib3[socks] == 1.26.4 ; python_version > '3'\nother==1.0\n"


@pytest.mark.parametrize("version, fixes, ok", [
    ("1.5.2", ["1.5.2", "2.0.1"], True), ("2.0.0", ["1.5.2", "2.0.1"], False), ("1.6.0", ["1.5.2", "2.0.1"], True), ("3.0", ["1.5.2", "2.0.1"], True),
    ("2.1.0", ["2.0.5", "2.1.3"], False), ("2.2.0", ["2.0.5", "2.1.3"], True), ("1.9", ["2.0.0"], False), ("1.2", ["1.2.0"], True), ("1.2.3-beta", ["1.0"], False)])
def test_whether_a_version_has_the_fix(version, fixes, ok):
    assert pulls.clears(version, fixes) is ok


def test_the_smallest_version_that_clears_everything():
    assert pulls.choose({"1.4.0"}, [["1.5.2", "2.0.1"], ["1.5.0"]]) == "1.5.2"
    assert pulls.choose({"1.4.0"}, [["1.5.2", "2.0.1"], ["2.0.0"]]) == "2.0.1"
    for installed, fixes in (({"1.0-rc1"}, [["1.1"]]), ({"1.0"}, [["1.1rc1"]]), ({"5.0"}, [["1.1"]])):
        with pytest.raises(tickets.TicketError):
            pulls.choose(installed, fixes)


def test_requirements_change_one_version_and_nothing_else():
    new = pulls.edit_requirements(REQ, "URLLIB3", "1.26.18", [["1.26.18"]])
    assert new == REQ.replace("1.26.4", "1.26.18")
    assert pulls.edit_requirements("a==1.0\r\nb==1\r\n", "a", "1.1", [["1.1"]]) == "a==1.1\r\nb==1\r\n"
    for text in ("a>=1.0\n", "a==2.0\n", "a==1.0 --hash=sha256:x\n", "a==1.0 \\\n    --hash=sha256:x\n", "a==1.0,!=1.1\n", "ab==1.0\n"):
        with pytest.raises(tickets.TicketError):
            pulls.edit_requirements(text, "a", "1.1", [["1.1"]])


def lock(**versions):
    return json.dumps({"lockfileVersion": 3, "packages": {"": {}, **{w: {"version": v, "resolved": "https://r/x"} for w, v in versions.items()}}})


@pytest.fixture
def npm(monkeypatch):
    """npm, which writes the lock files it is given, one for each call."""
    seen = SimpleNamespace(calls=[], writes=[], result=SimpleNamespace(succeeded=True, timed_out=False, stderr_tail=""))

    def run(args, timeout=None, cwd=None, **kw):
        seen.calls.append(args)
        if seen.writes:
            with open(f"{cwd}/package-lock.json", "w") as fh:
                fh.write(seen.writes.pop(0))
        return seen.result
    monkeypatch.setattr(pulls, "_npm", lambda: ["node", "npm-cli.js"])
    monkeypatch.setattr(process, "run", run)
    return seen


def test_npm_runs_without_scripts_and_the_result_is_checked(npm):
    old, new = lock(**{"node_modules/a": "1.0.0"}), lock(**{"node_modules/a": "1.1.0"})
    npm.writes = [new]
    assert pulls.edit_npm('{"dependencies": {"a": "1.0.0"}}', old, "a", "1.1.0", [["1.1.0"]])[1] == new
    assert npm.calls[0][2:4] == ["install", "a@1.1.0"] and "--ignore-scripts" in npm.calls[0] and "--package-lock-only" in npm.calls[0] and "--save-exact" in npm.calls[0]
    npm.calls.clear()
    npm.writes = [new]
    pulls.edit_npm('{"dependencies": {"b": "^1"}}', old, "a", "1.1.0", [["1.1.0"]])
    assert [c[2] for c in npm.calls] == ["update"]                          # not a direct dependency: package.json is left alone
    npm.writes = [lock(**{"node_modules/a": "1.1.0", "node_modules/b/node_modules/a": "1.0.0"})]
    with pytest.raises(tickets.TicketError, match="another package still needs"):
        pulls.edit_npm("{}", old, "a", "1.1.0", [["1.1.0"]])
    npm.result = SimpleNamespace(succeeded=False, timed_out=False, stderr_tail="npm error code ERESOLVE\nnpm error C:/Users/pat/x")
    with pytest.raises(tickets.ServiceError, match="does not accept") as e:
        pulls.edit_npm("{}", old, "a", "1.1.0", [["1.1.0"]])
    assert "pat" not in str(e.value) and not list((app_config.VISTA_HOME / "temp").glob("npm-*"))


@pytest.mark.parametrize("manifest, locked, name", [
    ('{"workspaces": ["x"]}', lock(), "a"), ('{"dependencies": {"b": "git+https://x/y"}}', lock(), "a"), ('{"dependencies": {"b": "file:../b"}}', lock(), "a"),
    ('{"dependencies": {"b": "me/b"}}', lock(), "a"), ("{}", '{"lockfileVersion": 1, "dependencies": {}}', "a"), ("{", lock(), "a"),
    ("{}", '{"packages": {"node_modules/b": {"resolved": "git+ssh://x"}}}', "a"), ("{}", lock(), "a & calc"), ("{}", lock(), "--x y")])
def test_npm_is_not_started_for_projects_it_could_get_wrong(npm, manifest, locked, name):
    with pytest.raises(tickets.TicketError):
        pulls.edit_npm(manifest, locked, name, "1.1.0", [["1.1.0"]])
    assert npm.calls == []


# ── GitHub ───────────────────────────────────────────────────────────
class GitHub:
    def __init__(self):
        self.sent, self.private, self.files, self.pull, self.fail = [], True, {}, {"state": "open", "merged": False}, None

    def __call__(self, method, url, json=None, headers=None, auth=None, timeout=None, allow_redirects=True):
        assert allow_redirects is False and auth(SimpleNamespace(headers={})).headers["Authorization"] == f"Bearer {KEY}"
        path = url.removeprefix("https://api.github.com/repos/me/shop")
        self.sent.append((method, path, json))
        if self.fail and self.fail in path and method == "POST":
            return SimpleNamespace(status_code=403, json=dict, content=b"")
        if path.startswith("/contents/"):
            text = self.files.get(path[10:].partition("?")[0])
            return SimpleNamespace(status_code=200 if text is not None else 404, content=(text or "").encode(), json=dict)
        data = {("GET", ""): {"private": self.private, "default_branch": "main"}, ("GET", "/git/ref/heads/main"): {"object": {"sha": "c0"}},
                ("GET", "/git/commits/c0"): {"tree": {"sha": "t0"}}, ("POST", "/git/trees"): {"sha": "t1"}, ("POST", "/git/commits"): {"sha": "c1"},
                ("POST", "/git/refs"): {}, ("POST", "/pulls"): {"number": 7}, ("GET", "/pulls/7"): self.pull}[(method, path)]
        return SimpleNamespace(status_code=200, json=lambda: data, content=b"")

    def writes(self):
        return [(p, b) for m, p, b in self.sent if m != "GET"]


@pytest.fixture
def github(monkeypatch):
    monkeypatch.setenv(tickets.PULL_TOKEN, KEY)
    g = GitHub()
    monkeypatch.setattr(tickets.requests, "request", g)
    tickets._file().unlink(missing_ok=True)
    tickets.save({"pulls": True})
    pulls._kept.clear()
    yield g
    tickets._file().unlink(missing_ok=True)


@pytest.fixture
def project(app, tmp_path, github):
    root = tmp_path / "shop"
    (root / ".git").mkdir(parents=True)
    (root / ".git" / "config").write_text('[core]\n\tx = 1\n[remote "origin"]\n\turl = https://pat:secret@github.com/me/shop.git\n\tfetch = x\n')
    (root / "api").mkdir()
    (root / "api" / "requirements.txt").write_text(REQ)
    github.files = {"api/requirements.txt": REQ}
    host = str((root / "api").resolve()).replace("\\", "/")
    with app.app_context():
        asset = Asset(host=host, name="Shop", kind="folder", authorized=True, authorization_ref="T")
        db.session.add(asset)
        db.session.flush()
        scan = Scan(asset_id=asset.id, target=host, status="completed")
        db.session.add(scan)
        db.session.flush()
        for cve, fixed in (("CVE-2026-1", "1.26.5"), ("CVE-2026-2", "1.26.18, 2.0.7")):
            db.session.add(Finding(scan_id=scan.id, identity_key=f"trivy:{cve}:urllib3:requirements.txt", fingerprint=cve, scanner="trivy", sources="trivy",
                                   title=f"urllib3: {cve}", severity="high", cve_ids=json.dumps([cve]), extracted=json.dumps(["installed 1.26.4", f"fixed in {fixed}"])))
        db.session.commit()
        yield SimpleNamespace(root=root, ids=[f.id for f in Finding.query.order_by(Finding.title)])


def prepare(client, project, **more):
    return client.post("/api/pulls/prepare", json={"finding_ids": project.ids, "repo": "me/shop", **more})


def test_from_the_finding_to_the_pull_request(client, project, github):
    start = client.post("/api/pulls/suggest", json={"finding_ids": project.ids}).json
    assert start == {"repo": "me/shop", "package": "urllib3", "file": "api/requirements.txt", "installed": ["1.26.4"], "version": "1.26.18"}
    assert github.sent == [] and "secret" not in json.dumps(start)
    change = prepare(client, project).json
    assert github.writes() == [] and change["base"] == "main" and change["public"] is False
    assert "-urllib3[socks] == 1.26.4 ;" in change["diff"] and "+urllib3[socks] == 1.26.18 ;" in change["diff"]
    assert "CVE-2026-1" in change["body"] and str(project.root) not in json.dumps(change)
    r = client.post("/api/pulls", json={"id": change["id"], "title": change["title"], "body": change["body"], "actor": "pat"})
    assert r.status_code == 201 and r.json["url"] == "https://github.com/me/shop/pull/7" and r.json["provider"] == "pull"
    (_, tree), (_, commit), (_, ref), (_, pull) = github.writes()
    assert tree == {"base_tree": "t0", "tree": [{"path": "api/requirements.txt", "mode": "100644", "type": "blob", "content": REQ.replace("1.26.4", "1.26.18")}]}
    assert commit["parents"] == ["c0"] and ref["ref"].startswith("refs/heads/vista/update-urllib3-1.26.18-") and pull["base"] == "main"
    assert (project.root / "api" / "requirements.txt").read_text() == REQ        # this computer's copy is untouched
    again = client.post("/api/pulls", json={"id": change["id"], "title": "t", "body": "b", "actor": "pat"})
    assert again.status_code == 400 and len(github.writes()) == 4                # one approval sends it once
    second = prepare(client, project).json
    r = client.post("/api/pulls", json={"id": second["id"], "title": "t", "body": "b", "actor": "pat"})
    assert r.status_code == 400 and "already an open pull request" in r.json["error"]
    assert KEY not in "".join(e.message for e in Event.query.all())


def test_what_is_refused(client, project, github, monkeypatch):
    assert prepare(client, project, repo="../x").status_code == 400
    github.files = {"api/requirements.txt": REQ.replace("1.26.4", "1.26.18")}
    assert "already updated" in prepare(client, project).json["error"]
    github.files = {}
    assert prepare(client, project).status_code == 502
    for f in Finding.query.all():
        f.identity_key = f.identity_key.replace("requirements.txt", "poetry.lock")
    db.session.commit()
    assert "Update urllib3 to 1.26.18 by hand" in prepare(client, project).json["error"]
    Finding.query.first().extracted = '["installed 1.26.4", "no fix listed"]'
    db.session.commit()
    assert "no fixed version" in client.post("/api/pulls/suggest", json={"finding_ids": project.ids}).json["error"]
    Asset.query.one().authorized = False
    db.session.commit()
    assert prepare(client, project).status_code == 400
    tickets.save({"pulls": False})
    assert "switch" in prepare(client, project).json["error"]
    tickets.save({"pulls": True})
    monkeypatch.delenv(tickets.PULL_TOKEN)
    monkeypatch.setenv(tickets.GITHUB_TOKEN, "the-ticket-key")                   # never used in its place
    assert tickets.PULL_TOKEN in prepare(client, project).json["error"] and github.writes() == []


def test_a_failure_halfway_says_what_is_left_on_github(client, project, github):
    change = prepare(client, project).json
    github.fail = "/pulls"
    r = client.post("/api/pulls", json={"id": change["id"], "title": "t", "body": "b", "actor": "pat"})
    assert r.status_code == 502 and "vista/update-urllib3" in r.json["error"] and Ticket.query.count() == 0


def test_after_the_merge_it_waits_for_the_folder_then_tests_once(app, client, project, github, monkeypatch):
    seen = []
    monkeypatch.setattr(findings_api, "_run_verification", lambda app, i: seen.append(i))
    monkeypatch.setattr(tickets.threading, "Thread", lambda target, **kw: SimpleNamespace(start=target))
    change = prepare(client, project).json
    row = client.post("/api/pulls", json={"id": change["id"], "title": "t", "body": "b", "actor": "pat"}).json
    tickets.run_due(app)
    github.pull = {"state": "closed", "merged": True}
    tickets.run_due(app)
    shown = client.get(f"/api/findings/{project.ids[0]}").json["tickets"][0]
    assert shown["merged"] and shown["waiting"] and seen == []
    (project.root / "api" / "requirements.txt").write_text(REQ.replace("1.26.4", "1.26.18"))
    tickets.run_due(app)
    assert sorted(seen) == sorted(project.ids)
    tickets.run_due(app)
    assert len(seen) == 2 and client.post(f"/api/tickets/{row['id']}/check").json["waiting"] is False


def test_closed_without_merging_tests_nothing(app, client, project, github, monkeypatch):
    monkeypatch.setattr(tickets, "_retest", lambda *a: pytest.fail("nothing changed"))
    change = prepare(client, project).json
    client.post("/api/pulls", json={"id": change["id"], "title": "t", "body": "b", "actor": "pat"})
    github.pull = {"state": "closed", "merged": False}
    (project.root / "api" / "requirements.txt").write_text("changed")
    tickets.run_due(app)
    assert Ticket.query.one().state == "closed" and Ticket.query.one().merged is False


def test_the_database_from_before_pull_requests_gains_the_columns(app):
    from sqlalchemy import text
    from app.migrations import _v13_pulls
    with app.app_context(), db.engine.begin() as conn:
        for name in ("file", "file_hash", "merged", "retested"):
            conn.execute(text(f"ALTER TABLE tickets DROP COLUMN {name}"))
        _v13_pulls(conn)
        assert {"file", "file_hash", "merged", "retested"} <= {r[1] for r in conn.execute(text("PRAGMA table_info(tickets)"))}
