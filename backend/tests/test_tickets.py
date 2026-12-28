"""Tickets: what is sent and where, what is refused, no key leaks, and the
re-test after a ticket is closed. Both services are faked."""
import json
from types import SimpleNamespace

import pytest
import requests

from app import config as app_config, tickets
from app.api import findings as findings_api
from app.models import Asset, Diagnosis, Event, Finding, Remediation, Scan, Ticket, db
from app.scanning import jobs, logins

KEY, JKEY = "fake-key-for-github", "fake-key-for-jira"


class Service:
    """Answers by (method, end of the path); records what it was sent."""

    def __init__(self):
        self.sent, self.answers = [], {}

    def __call__(self, method, url, json=None, headers=None, auth=None, timeout=None, allow_redirects=True):
        assert allow_redirects is False and timeout
        assert KEY not in url and JKEY not in url and KEY not in str(headers)
        signed = auth(SimpleNamespace(headers={}))
        self.sent.append((method, url, json, signed.headers["Authorization"]))
        answer = next(a for (m, end), a in self.answers.items() if m == method and url.endswith(end))
        if isinstance(answer, Exception):
            raise answer
        status, data = answer
        return SimpleNamespace(status_code=status, json=lambda: data)


@pytest.fixture
def service(monkeypatch):
    for name, value in ((tickets.GITHUB_TOKEN, KEY), (tickets.JIRA_TOKEN, JKEY), (tickets.JIRA_EMAIL, "a@example.com")):
        monkeypatch.setenv(name, value)
    s = Service()
    s.answers = {("GET", "/repos/me/fixes"): (200, {"private": True, "has_issues": True}), ("POST", "/repos/me/fixes/issues"): (201, {"number": 12}),
                 ("GET", "/issues/12"): (200, {"state": "open"}),
                 ("POST", "/rest/api/3/issue"): (201, {"key": "SEC-4"}), ("GET", "/issue/SEC-4?fields=status"): (200, {"fields": {"status": {"statusCategory": {"key": "new"}}}})}
    monkeypatch.setattr(tickets.requests, "request", s)
    tickets._file().unlink(missing_ok=True)
    tickets.save({"github_repo": "me/fixes", "jira_site": "team.atlassian.net", "jira_project": "SEC"})
    yield s
    tickets._file().unlink(missing_ok=True)


@pytest.fixture
def retested(monkeypatch):
    """Runs the re-test at once, with a made-up result."""
    seen = []

    def run(app, finding_id):
        seen.append(finding_id)
        db.session.get(Finding, finding_id).verify_status = "FIXED"
        db.session.commit()
    monkeypatch.setattr(findings_api, "_run_verification", run)
    monkeypatch.setattr(tickets.threading, "Thread", lambda target, **kw: SimpleNamespace(start=target))
    return seen


def make(*titles, host="shop.test", kind="host", authorized=True, **fields):
    asset = Asset.query.filter_by(host=host).first() or Asset(host=host, name="Shop", kind=kind, authorized=authorized, authorization_ref="T")
    db.session.add(asset)
    db.session.flush()
    scan = Scan(asset_id=asset.id, target=host, status="completed")
    db.session.add(scan)
    db.session.flush()
    out = [Finding(scan_id=scan.id, identity_key=t, fingerprint=f"fp-{t}", scanner="nuclei", sources="nuclei", title=t, severity="high", **fields) for t in titles]
    db.session.add_all(out)
    db.session.commit()
    return out


def ask(found, provider="github", **more):
    return {"finding_ids": [f.id for f in found], "provider": provider, "title": "T", "body": "B", "actor": "pat", **more}


def test_the_draft_says_what_and_where_but_not_what_the_scanner_recorded(app, client, service):
    with app.app_context():
        a, b = make("SQL injection", "Second", url="https://u:pw@shop.test/search?session=abc", port=443, evidence="raw-evidence", description="raw-description",
                    cve_ids='["CVE-2026-1"]', extracted='["extracted-value"]')
        db.session.add(Diagnosis(finding_id=a.id, text="Input reaches the database.", remediation="Use prepared statements."))
        db.session.commit()
        text = client.post("/api/tickets/draft", json={"finding_ids": [a.id, b.id]}).json
        assert text["title"] == "[High] SQL injection (shop.test)"
        for wanted in ("shop.test:443 /search", "CVE-2026-1", "Input reaches", "Use prepared statements.", "- Second (high", "close this ticket"):
            assert wanted in text["body"]
        for secret in ("session", "pw", "raw-", "extracted-value"):
            assert secret not in text["body"]
        plan = {"title": "p", "steps": [{"title": "Patch it", "detail": "Carefully", "command": "npm i x@1.2.3"}]}
        db.session.add(Remediation(finding_id=a.id, status="proposed", model="m", plan=json.dumps(plan)))
        db.session.commit()
        assert "Patch it" not in tickets.draft([a])["body"]                  # nobody approved it
        Remediation.query.one().status = "approved"
        assert "1. Patch it\nCarefully\nnpm i x@1.2.3" in tickets.draft([a])["body"]
        assert service.sent == []


def test_a_folder_goes_by_its_name(app, service):
    with app.app_context():
        f, = make("Weak setting", host="C:\\Users\\pat\\shop", kind="folder")
        db.session.add(Diagnosis(finding_id=f.id, text="In C:\\Users\\pat\\shop and C:/Users/pat/shop/x", remediation=""))
        db.session.commit()
        assert "pat" not in json.dumps(tickets.draft([f])) and "Shop" in tickets.draft([f])["title"]


def test_github(app, client, service):
    with app.app_context():
        f, = make("X")
        r = client.post("/api/tickets", json=ask([f], body="See <img src=x> #3\nnpm i a@1.2 `now`\n[a](http://b)"))
        assert r.status_code == 201 and r.json["url"] == "https://github.com/me/fixes/issues/12" and r.json["name"] == "me/fixes#12"
        method, url, body, auth = service.sent[-1]
        assert (method, url, auth) == ("POST", "https://api.github.com/repos/me/fixes/issues", f"Bearer {KEY}")
        assert body["body"] == "See \\<img src=x\\> \\#3\n`` npm i a@1.2 `now` ``\n\\[a\\](http://b)"
        assert client.get(f"/api/findings/{f.id}").json["tickets"][0]["state"] == "open"
        again = client.post("/api/tickets", json=ask([f]))
        assert again.status_code == 400 and "already an open ticket: me/fixes#12" in again.json["error"]
        later, = make("X")                                                   # the same finding in a later scan
        assert client.get(f"/api/findings/{later.id}").json["tickets"][0]["name"] == "me/fixes#12"
        assert KEY not in "".join(e.message for e in Event.query.all())


def test_a_public_repository_is_refused_before_anything_is_sent(app, client, service):
    with app.app_context():
        f, = make("X")
        for answer in ({"private": False}, {}):
            service.answers[("GET", "/repos/me/fixes")] = (200, answer)
            r = client.post("/api/tickets", json=ask([f]))
            assert r.status_code == 502 and "public" in r.json["error"]
        assert not [s for s in service.sent if s[0] == "POST"] and Ticket.query.count() == 0


def test_jira(app, client, service):
    with app.app_context():
        f, = make("X")
        r = client.post("/api/tickets", json=ask([f], "jira", title="Fix\n it", body="one\ntwo\n\n*three*"))
        assert r.json["url"] == "https://team.atlassian.net/browse/SEC-4" and r.json["name"] == "SEC-4"
        fields = service.sent[-1][2]["fields"]
        assert fields["summary"] == "Fix it" and fields["project"] == {"key": "SEC"} and fields["issuetype"] == {"name": "Task"}
        assert fields["description"]["content"] == [
            {"type": "paragraph", "content": [{"type": "text", "text": "one"}, {"type": "hardBreak"}, {"type": "text", "text": "two"}]},
            {"type": "paragraph", "content": [{"type": "text", "text": "*three*"}]}]
        service.answers[("POST", "/rest/api/3/issue")] = (400, {"errorMessages": [], "errors": {"customfield_1": "Team is required."}})
        r = client.post("/api/tickets", json=ask(make("Y"), "jira"))
        assert r.status_code == 502 and "Team is required" in r.json["error"]


@pytest.mark.parametrize("answer, says", [
    ((401, {}), "refused the access key"), ((403, {}), "did not allow"), ((404, None), "did not find"), ((301, {}), "moved"), ((500, None), "HTTP 500"),
    (requests.ReadTimeout(f"x {KEY}"), "may have been created"), (requests.ConnectionError(f"x {KEY}"), "could not be reached"), ((201, {"number": "z"}), "does not understand")])
def test_failures_are_said_plainly_and_without_the_key(app, client, service, answer, says):
    with app.app_context():
        service.answers[("POST", "/repos/me/fixes/issues")] = answer
        r = client.post("/api/tickets", json=ask(make("X")))
        assert r.status_code == 502 and says in r.json["error"] and KEY not in r.json["error"] and Ticket.query.count() == 0
        assert len([s for s in service.sent if s[0] == "POST"]) == 1         # never tried twice


def test_what_is_wrong_with_a_request(app, client, service, monkeypatch):
    with app.app_context():
        a, = make("X")
        other, = make("Y", host="other.test")
        for bad in (ask([a], "gitlab"), ask([a], title=" "), ask([a], body="x" * 20001), ask([a], actor=None), ask([a, other]), {**ask([a]), "finding_ids": []}):
            assert client.post("/api/tickets", json=bad).status_code == 400
        assert client.post("/api/tickets", json={**ask([a]), "finding_ids": ["nope"]}).status_code == 404
        monkeypatch.delenv(tickets.GITHUB_TOKEN)
        r = client.post("/api/tickets", json=ask([a]))
        assert r.status_code == 400 and tickets.GITHUB_TOKEN in r.json["error"] and service.sent == []


def test_a_closed_ticket_tests_the_newest_findings_again_once(app, client, service, retested):
    with app.app_context():
        first = make("X", "Y")
        ticket = client.post("/api/tickets", json=ask(first)).json
        newest = make("X", "Y")
        assert tickets.run_due(app) == 1 and retested == []
        service.answers[("GET", "/issues/12")] = (200, {"state": "closed"})
        tickets.run_due(app)
        assert sorted(retested) == sorted(f.id for f in newest)
        row = db.session.get(Ticket, ticket["id"])
        assert row.state == "closed" and row.closed_at
        started = Event.query.filter_by(kind="verification", action="started").all()
        assert len(started) == 2 and started[0].actor == "ticket me/fixes#12"
        tickets.run_due(app)
        assert len(retested) == 2
        service.answers[("GET", "/issues/12")] = (200, {"state": "open"})
        r = client.post(f"/api/tickets/{ticket['id']}/check")
        assert r.json["state"] == "open" and r.json["closed_at"] is None


def test_no_retest_when_switched_off_or_no_longer_allowed(app, client, service, retested):
    with app.app_context():
        client.post("/api/tickets", json=ask(make("X"), "jira"))
        service.answers[("GET", "/issue/SEC-4?fields=status")] = (200, {"fields": {"status": {"statusCategory": {"key": "done"}}}})
        Asset.query.one().authorized = False
        db.session.commit()
        tickets.run_due(app)
        assert retested == [] and Event.query.filter_by(action="ticket_retest").one().level == "warning"
        Asset.query.one().authorized = True
        Ticket.query.one().state = "open"
        tickets.save({"retest": False})
        tickets.run_due(app)
        assert retested == [] and Ticket.query.one().state == "closed" and "tests again" not in tickets.draft(Finding.query.all())["body"]


def test_a_failing_check_is_said_once_and_a_refused_key_stops_the_pass(app, client, service):
    with app.app_context():
        client.post("/api/tickets", json=ask(make("X")))
        service.answers[("POST", "/repos/me/fixes/issues")] = (201, {"number": 13})
        client.post("/api/tickets", json=ask(make("Y")))
        service.answers = {("GET", "/issues/12"): (401, {}), ("GET", "/issues/13"): (401, {})}
        service.sent.clear()
        assert tickets.run_due(app) == 0 and len(service.sent) == 1
        for _ in range(3):
            tickets.run_due(app)
        assert Event.query.filter_by(action="ticket_check").count() == 2     # one for each ticket
        assert client.post(f"/api/tickets/{Ticket.query.first().id}/check").status_code == 502
        assert "refused" in Ticket.query.filter(Ticket.problem.isnot(None)).first().problem
        assert client.post("/api/tickets/nope/check").status_code == 404


def test_settings(app, client, service, monkeypatch):
    view = client.put("/api/settings/tickets", json={"jira_site": "https://Team2.atlassian.net/", "github_repo": "https://github.com/me/other", "actor": "pat"}).json
    assert view["settings"]["jira_site"] == "team2.atlassian.net" and view["settings"]["github_repo"] == "me/other"
    assert KEY not in json.dumps(view) and JKEY not in json.dumps(view) and all(p["problem"] is None for p in view["providers"])
    for bad in ({"jira_site": "evil.example.com"}, {"jira_site": "x.atlassian.net.evil.com"}, {"github_repo": "../x"}, {"github_repo": "a/.."}, {"jira_project": "a b"},
                {"retest": 1}, {"github_token": "x"}, {"github_repo": "a/b/c"}, {"jira_site": "a.atlassian.net/x"}):
        assert client.put("/api/settings/tickets", json=bad).status_code == 400, bad
    client.put("/api/settings/tickets", json={"github_repo": "me/fixes", "jira_type": "Story"})
    assert "private" in client.post("/api/settings/tickets/check", json={"provider": "github"}).json["message"]
    service.answers[("GET", "/project/SEC")] = (200, {"issueTypes": [{"name": "Task"}, {"name": "Sub", "subtask": True}]})
    r = client.post("/api/settings/tickets/check", json={"provider": "jira"})
    assert r.status_code == 502 and "It has: Task." in r.json["error"]
    monkeypatch.setenv(tickets.GITHUB_TOKEN, "bad\nkey")
    assert "cannot be sent" in client.get("/api/settings/tickets").json["providers"][0]["problem"]


def test_scanners_never_get_a_key():
    env = {tickets.GITHUB_TOKEN: "a", tickets.JIRA_TOKEN: "b", tickets.JIRA_EMAIL: "c", "VISTA_WEBHOOK_URL": "d", "PATH": "p"}
    assert logins.without_secrets(env) == {"PATH": "p"}


def test_a_retest_cut_short_by_a_restart_can_be_started_again(app):
    with app.app_context():
        f, = make("X")
        f.verify_status = "VERIFYING"
        db.session.commit()
        jobs.recover_interrupted()
        assert db.session.get(Finding, f.id).verify_status == "VERIFY_FAILED"
