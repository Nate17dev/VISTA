"""Site logins: where they come from, which site they may reach, that they are
proven to work, and that they never end up in anything VISTA keeps."""
import base64
import json
import re
import sys

import pytest

from app import config as app_config
from app.models import Event, Finding, Scan, ScanJob, db
from app.scanning import jobs, logins, nuclei, process, verify, zap
from conftest import start_scan, wait_for_scan

SECRET = "s3cr3t&<token>-0001"
SITE = "http://127.0.0.1:8099"
API = "/api/settings/logins"


@pytest.fixture()
def site(monkeypatch):
    """A configured login, and a site that knows it. `up` lists the statuses
    of the coming signed-in requests; the last one repeats."""
    monkeypatch.setenv("VISTA_LOGIN_LAB_URL", SITE + "/account")
    monkeypatch.setenv("VISTA_LOGIN_LAB_HEADER", f"Cookie: theme=x; session={SECRET}")
    state = type("Site", (), {"signed_in": [200], "signed_out": 302, "requests": []})()

    def status(url, headers):
        state.requests.append((url, dict(headers)))
        if not headers:
            return state.signed_out
        return state.signed_in.pop(0) if len(state.signed_in) > 1 else state.signed_in[0]
    monkeypatch.setattr(logins, "_status", status)
    return state


@pytest.fixture()
def peek(monkeypatch, fake_scanners):
    """What Nuclei's login file held while Nuclei ran."""
    seen = []
    original = process.run

    def run(args, **kwargs):
        if "-secret-file" in args:
            with open(args[args.index("-secret-file") + 1], encoding="utf-8") as fh:
                seen.append(json.load(fh))
        return original(args, **kwargs)
    monkeypatch.setattr(process, "run", run)
    return seen


def signed_in_scan(client, scanners=("nuclei",), **zap_options):
    options = {s: {"login": "lab"} for s in scanners if s in logins.SCANNERS}
    if "zap" in options:
        options["zap"].update(zap_options)
    return start_scan(client, target=SITE + "/", scanners=list(scanners), options=options)


def leftovers():
    return [p.name for p in (app_config.VISTA_HOME / "temp").glob("*") if p.name.startswith(("nuclei-login", "zap-"))
            and not p.name.startswith("zap-webdriver")]


# ── configuration ────────────────────────────────────────────────────
def test_a_login_belongs_to_one_exact_site(site):
    assert logins.for_target("LAB", SITE + "/other").name == "lab"
    for other in ("http://127.0.0.1", "http://127.0.0.1:80990/", "https://127.0.0.1:8099/", "http://127.0.0.1.evil.net:8099/", "127.0.0.1"):
        with pytest.raises(logins.LoginError, match="only for"):
            logins.for_target("lab", other)


@pytest.mark.parametrize("url,header", [
    (None, "Cookie: session=abcdef"), (SITE, None), ("ftp://h/x", "Cookie: session=abcdef"),
    ("http://user:pw@127.0.0.1/", "Cookie: session=abcdef"), (SITE, "session=abcdefgh"), (SITE, "Cookie:"),
    (SITE, "Host: other.example.com"), (SITE, "Cookie: a\r\nX-Injected: 1234"), (SITE, "Bad Name: abcdefgh"), (SITE, "X-Key: abc"),
])
def test_unusable_logins_are_refused_without_showing_the_header(client, monkeypatch, url, header):
    for part, value in (("URL", url), ("HEADER", header)):
        monkeypatch.delenv(f"VISTA_LOGIN_BAD_{part}", raising=False)
        if value is not None:
            monkeypatch.setenv(f"VISTA_LOGIN_BAD_{part}", value)
    row = client.get(API).json["logins"][0]
    assert row["problem"] and row["origin"] is None
    if header and header != "Cookie:":
        assert header not in json.dumps(client.get(API).json)


def test_the_api_shows_names_and_sites_only(client, site):
    r = client.get(API)
    assert r.json["logins"] == [{"name": "lab", "origin": SITE, "host": "127.0.0.1", "check_url": SITE + "/account",
                                 "header": "Cookie", "encrypted": False, "problem": None}]
    assert SECRET not in r.get_data(as_text=True)
    assert SECRET not in repr(logins.get("lab"))


# ── scrubbing ────────────────────────────────────────────────────────
def test_scrub_removes_the_secret_however_it_is_encoded(site):
    import html
    import urllib.parse
    login = logins.get("lab")
    go = json.dumps(SECRET)[1:-1].replace("&", "\\u0026").replace("<", "\\u003c").replace(">", "\\u003e")
    for form in (SECRET, urllib.parse.quote(SECRET, safe=""), html.escape(SECRET), go, login.value):
        assert login.scrub(f"a {form} b").count(logins.HIDDEN) >= 1 and form not in login.scrub(f"a {form} b")
    assert login.scrub("theme=x stays, session too") == "theme=x stays, session too"


def test_scrub_covers_tokens_and_basic_passwords(monkeypatch):
    pair = base64.b64encode(b"alice:hunter2-long").decode()
    monkeypatch.setenv("VISTA_LOGIN_B_URL", SITE)
    monkeypatch.setenv("VISTA_LOGIN_B_HEADER", f"Authorization: Basic {pair}")
    text = logins.get("b").scrub(f"{pair} hunter2-long Basic realm")
    assert pair not in text and "hunter2-long" not in text and "Basic realm" in text


# ── checking ─────────────────────────────────────────────────────────
def test_check_needs_a_page_that_opens_only_when_signed_in(site):
    logins.check(logins.get("lab"))
    site.signed_in = [302]
    with pytest.raises(logins.LoginError, match="does not work"):
        logins.check(logins.get("lab"))
    site.signed_in, site.signed_out = [200], 200
    with pytest.raises(logins.LoginError, match="also opens without"):
        logins.check(logins.get("lab"))


def test_check_endpoint_only_contacts_authorized_assets(client, site, app):
    assert client.post(f"{API}/lab/check", json={}).status_code == 403
    assert site.requests == []


def test_check_endpoint_reports_and_records(client, site, authorized_asset, fake_scanners):
    client.put("/api/settings/security", json={"lab_targets": ["127.0.0.1"]})
    assert client.post(f"{API}/lab/check", json={"actor": "ana"}).json == {"ok": True}
    site.signed_in = [401]
    r = client.post(f"{API}/lab/check", json={})
    assert r.status_code == 502 and "401" in r.json["error"]
    assert Event.query.filter_by(action="login_check").count() == 2
    assert client.post(f"{API}/nope/check", json={}).status_code == 400


# ── scans ────────────────────────────────────────────────────────────
def test_a_login_for_another_site_is_refused_before_the_scan(client, site, authorized_asset, fake_scanners):
    r = start_scan(client, target="http://127.0.0.1/", scanners=["nuclei"], options={"nuclei": {"login": "lab"}})
    assert r.status_code == 400 and "only for" in r.json["error"]
    r = start_scan(client, scanners=["zap"], options={"zap": {"login": "missing"}})
    assert r.status_code == 400 and "not configured" in r.json["error"]
    assert fake_scanners.calls == [] and site.requests == []


def test_nuclei_gets_the_login_in_a_file_that_is_deleted(client, site, authorized_asset, fake_scanners, peek):
    fake_scanners.outputs["nuclei"]["stdout"] = json.dumps({
        "template-id": "echo", "info": {"name": "Echo", "severity": "low"}, "matched-at": SITE + "/account",
        "extracted-results": [SECRET], "curl-command": f"curl -H 'Cookie: session={SECRET}'"})
    fake_scanners.outputs["nuclei"]["stderr"] = f"warning {SECRET}"
    scan = wait_for_scan(client, signed_in_scan(client).json["id"])
    assert scan["status"] == "completed", scan
    args = fake_scanners.calls[0]
    assert "-disable-redirects" in args and "-omit-raw" in args and not any(SECRET in a for a in args)
    assert peek[0]["static"][0]["domains"] == ["127.0.0.1:8099"]
    assert peek[0]["static"][0]["headers"][0]["key"] == "Cookie" and SECRET in peek[0]["static"][0]["headers"][0]["value"]
    assert leftovers() == []
    # nothing VISTA stored holds the secret, in any table
    db.session.expire_all()
    for table in db.metadata.sorted_tables:
        for row in db.session.execute(table.select()):
            assert SECRET not in str(tuple(row)) and "0001" not in str(tuple(row)), table.name
    assert logins.HIDDEN in Finding.query.one().evidence
    assert "signed in with “lab”" in Event.query.filter_by(kind="scan", action="started").one().message


def test_zap_gets_the_login_in_its_environment(client, site, authorized_asset, fake_scanners, monkeypatch):
    monkeypatch.setenv("ZAP_AUTH_HEADER_VALUE", "left over from the operator")
    fake_scanners.outputs["zap"]["structured"] = fake_scanners.outputs["zap"]["structured"].replace("Solution", SECRET)
    scan = wait_for_scan(client, signed_in_scan(client, ["zap"]).json["id"])
    assert scan["status"] == "completed", scan
    env = fake_scanners.envs["zap"]
    assert env["ZAP_AUTH_HEADER"] == "Cookie" and SECRET in env["ZAP_AUTH_HEADER_VALUE"] and env["ZAP_AUTH_HEADER_SITE"] == "127.0.0.1"
    assert SECRET not in json.dumps(fake_scanners.zap_plan) and not any(SECRET in a for a in fake_scanners.calls[0])
    spider = next(j for j in fake_scanners.zap_plan["jobs"] if j["type"] == "spider")["parameters"]
    assert spider["processForm"] is False and spider["postForm"] is False
    assert all(SECRET not in (f.evidence or "") + (f.description or "") for f in Finding.query.all())
    assert leftovers() == []


def test_a_signed_out_zap_scan_has_no_login(client, site, authorized_asset, fake_scanners, monkeypatch):
    monkeypatch.setenv("ZAP_AUTH_HEADER_VALUE", "left over from the operator")
    wait_for_scan(client, start_scan(client, target=SITE, scanners=["zap"]).json["id"])
    assert not [k for k in fake_scanners.envs["zap"] if k.startswith("ZAP_AUTH")]
    assert site.requests == []
    assert "processForm" not in next(j for j in fake_scanners.zap_plan["jobs"] if j["type"] == "spider")["parameters"]


def test_a_login_that_does_not_work_starts_no_scanner(client, site, authorized_asset, fake_scanners):
    site.signed_in = [302]
    scan = wait_for_scan(client, signed_in_scan(client).json["id"])
    assert scan["status"] == "failed" and "does not work" in scan["error"]
    assert fake_scanners.calls == []


def test_a_login_lost_during_the_scan_is_not_a_clean_result(client, site, authorized_asset, fake_scanners):
    site.signed_in = [200, 302]
    scan = wait_for_scan(client, signed_in_scan(client).json["id"])
    assert scan["status"] == "failed" and "stopped working during the scan" in scan["error"]


def test_scans_are_compared_only_with_the_same_login(client, site, authorized_asset, fake_scanners):
    first = wait_for_scan(client, signed_in_scan(client).json["id"])
    wait_for_scan(client, start_scan(client, target=SITE, scanners=["nuclei"]).json["id"])
    third = wait_for_scan(client, signed_in_scan(client).json["id"])
    assert client.get(f"/api/scans/{third['id']}/delta").json["previous_scan_id"] == first["id"]


# ── re-tests ─────────────────────────────────────────────────────────
@pytest.mark.parametrize("scanner", ["nuclei", "zap"])
def test_a_retest_signs_in_again_and_never_calls_a_lost_login_fixed(client, site, authorized_asset, fake_scanners, peek, scanner):
    wait_for_scan(client, signed_in_scan(client, [scanner]).json["id"])
    finding = Finding.query.first()
    before = len(fake_scanners.calls)
    assert verify.still_detected(finding, verify.retest(finding, scanner))
    assert len(fake_scanners.calls) == before + 1
    if scanner == "nuclei":
        assert len(peek) == 2
    else:
        assert SECRET in fake_scanners.envs["zap"]["ZAP_AUTH_HEADER_VALUE"]
    site.signed_in = [302]
    with pytest.raises(process.ToolFailed, match="does not work"):
        verify.retest(finding, scanner)
    site.signed_in = [200, 302]
    with pytest.raises(process.ToolFailed, match="stopped working"):
        verify.retest(finding, scanner)
    assert leftovers() == []


# ── what a signed-in scan leaves alone ───────────────────────────────
def test_links_that_sign_out_or_delete_are_blocked():
    for path in ("/logout", "/auth/log-out?x=1", "/signoff", "/users/5/delete", "/?action=delete&id=1", "/account/deactivate", "/api/Remove-item"):
        assert not logins.allowed(SITE + path), path
    for url in (SITE + "/account", SITE + "/undeleted", "https://delete.example.com/home", SITE + "/blog/login"):
        assert logins.allowed(url), url
    plan = zap.build_plan(SITE, zap.ZapOptions(login="lab"), "C:/tmp", "report")
    assert any(re.fullmatch(p, SITE + "/logout") for p in plan["env"]["contexts"][0]["excludePaths"])
    assert not any(re.fullmatch(p, SITE + "/account") for p in plan["env"]["contexts"][0]["excludePaths"])


def test_a_signed_in_api_import_keeps_reads_only():
    doc = {"openapi": "3.0.0", "paths": {"/users": {"get": {}, "post": {}, "delete": {}, "parameters": []}, "/logout": {"get": {}}}}
    assert logins.safe_openapi(doc, active=False)["paths"] == {"/users": {"get": {}, "parameters": []}}
    assert logins.safe_openapi(doc, active=True)["paths"] == {"/users": {"get": {}, "post": {}, "parameters": []}}
    assert "/logout" in doc["paths"]


# ── processes and files ──────────────────────────────────────────────
def test_no_child_process_inherits_a_login(site, real_processes):
    code = "import os; print([k for k in os.environ if 'LOGIN' in k])"
    assert process.run([sys.executable, "-c", code], timeout=30).stdout.strip() == "[]"


def test_leftovers_of_a_crash_are_removed_at_startup(app, site):
    path = logins.write_nuclei_file(logins.get("lab"), "crashed")
    folder = app_config.VISTA_HOME / "temp" / "zap-crashed" / "home"
    folder.mkdir(parents=True)
    keep = app_config.VISTA_HOME / "temp" / "zap-webdriver"
    keep.mkdir(exist_ok=True)
    jobs.recover_interrupted()
    assert path and leftovers() == [] and keep.exists()


def test_the_ajax_spider_is_refused_with_a_login():
    from app.scanning import settings
    with pytest.raises(zap.OptionError, match="AJAX"):
        zap.parse_options({"login": "lab", "ajax_spider": True}, settings.load())


def test_login_names_must_be_text():
    from app.scanning import settings
    for module in (nuclei, zap):
        with pytest.raises(module.OptionError):
            module.parse_options({"login": 5}, settings.load())
