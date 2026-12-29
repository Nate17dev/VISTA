"""Scanner, settings, system and findings APIs; submission rules."""
import json
import time

import pytest

from conftest import AI_KEY, start_scan, wait_for_scan
from app import config as app_config
from app.models import db, Finding, Scan, ScanJob
from app.scanning import jobs, registry, settings as scan_settings


# ── scanners ──────────────────────────────────────────────────────────
def test_scanner_list_reports_each_scanner(client, fake_scanners):
    body = client.get("/api/scanners").json
    assert [s["name"] for s in body["scanners"]] == ["nuclei", "nikto", "nmap", "zap"]
    nuclei = client.get("/api/scanners/nuclei").json
    assert nuclei["available"] and nuclei["templates"]["available"]
    assert client.get("/api/scanners/zap").json["java"]["available"]
    assert client.get("/api/scanners/openvas").status_code == 404


def test_diagnostics_endpoint_records_an_audit_event(client, monkeypatch):
    monkeypatch.setattr(registry, "diagnose", lambda name: {"scanner": name, "passed": False, "checks": []})
    assert client.post("/api/scanners/nikto/diagnostics", json={"actor": "sam"}).json["passed"] is False
    event = client.get("/api/activity?kind=settings").json[0]
    assert event["action"] == "diagnostics" and event["actor"] == "sam" and event["level"] == "warning"


def test_template_update_is_rejected_without_nuclei(client, monkeypatch):
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: {"installed": False})
    assert client.post("/api/scanners/nuclei/templates/update", json={}).status_code == 409


# ── settings ──────────────────────────────────────────────────────────
def test_scanner_settings_validate_paths_and_numbers(client, monkeypatch):
    assert client.put("/api/settings/scanners", json={"nuclei": {"path": "C:\\Windows\\System32\\calc.exe"}}).status_code == 400
    assert client.put("/api/settings/scanners", json={"scans": {"max_concurrent": 50}}).status_code == 400
    assert client.put("/api/settings/scanners", json={"nuclei": {"args": "-code"}}).status_code == 400
    assert client.put("/api/settings/scanners", json={"shell": True}).status_code == 400

    monkeypatch.setattr(registry, "validate_path", lambda kind, path, perl_path=None, bash_path=None: "C:\\Tools\\nuclei.exe")
    resp = client.put("/api/settings/scanners", json={"nuclei": {"path": "C:\\Tools\\nuclei.exe"},
                                                      "scans": {"max_concurrent": 3, "default_severities": ["high", "critical"]},
                                                      "actor": "sam"})
    assert resp.status_code == 200
    assert resp.json["nuclei"]["path"] == "C:\\Tools\\nuclei.exe"
    assert resp.json["scans"]["max_concurrent"] == 3 and resp.json["scans"]["default_severities"] == ["critical", "high"]
    event = client.get("/api/activity?kind=settings").json[0]
    assert "nuclei.path" in event["message"] and event["actor"] == "sam"
    # null clears a path (auto-detect again)
    assert client.put("/api/settings/scanners", json={"nuclei": {"path": None}}).json["nuclei"]["path"] is None


def test_security_settings_manage_lab_targets(client):
    assert client.get("/api/settings/security").json == {"lab_targets": []}
    resp = client.put("/api/settings/security", json={"lab_targets": ["10.20.0.0/24", "lab.internal"], "actor": "sam"})
    assert resp.json["lab_targets"] == ["10.20.0.0/24", "lab.internal"]
    assert client.put("/api/settings/security", json={"lab_targets": ["0.0.0.0/0"]}).status_code == 400
    assert client.put("/api/settings/security", json={"lab_targets": ["x"], "admin": True}).status_code == 400


# ── system ────────────────────────────────────────────────────────────
def test_database_info(client, authorized_asset):
    body = client.get("/api/system/database").json
    assert body["engine"] == "sqlite" and body["schema_version"] >= 2
    assert set(body["counts"]) == {"scans", "scan_jobs", "findings", "events"}


def test_logs_are_redacted(client):
    log_file = app_config.LOGS_DIR / "backend.log"
    log_file.parent.mkdir(parents=True, exist_ok=True)
    original = log_file.read_text(encoding="utf-8") if log_file.exists() else None
    try:
        log_file.write_text("\n".join([
            "INFO request Authorization: Bearer abcdef123456",
            f"INFO key {AI_KEY}", "INFO api_key=supersecret99", "INFO scan started target=10.0.0.5",
        ]), encoding="utf-8")
        lines = client.get("/api/system/logs?lines=10").json["lines"]
    finally:
        if original is None:
            log_file.unlink()
        else:
            log_file.write_text(original, encoding="utf-8")
    text = "\n".join(lines)
    assert "abcdef123456" not in text and "supersecret99" not in text and AI_KEY not in text
    assert "target=10.0.0.5" in text


def test_no_endpoint_returns_the_ai_key(client, nim, fake_scanners):
    for path in ("/api/ai/config", "/api/scanners", "/api/settings/scanners", "/api/settings/security", "/api/system/database"):
        assert AI_KEY not in client.get(path).get_data(as_text=True), path


# ── submission rules ──────────────────────────────────────────────────
def test_selected_scanners_only(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, scanners=["nmap"]).json["id"])
    assert [j["scanner"] for j in scan["jobs"]] == ["nmap"]
    assert all("nuclei" not in " ".join(c) for c in fake_scanners.calls)


def test_unavailable_scanner_is_refused(client, authorized_asset, fake_scanners):
    fake_scanners.available["nikto"] = False
    resp = start_scan(client, scanners=["nikto"])
    assert resp.status_code == 409 and "not installed" in resp.json["error"]
    assert Scan.query.count() == 0


def test_destination_policy_applies_to_scans(client, authorized_asset, fake_scanners):
    scan_settings.update({"security": {"lab_targets": []}})
    resp = start_scan(client)
    assert resp.status_code == 403 and "lab target" in resp.json["error"]


def test_url_target_must_match_the_asset(client, authorized_asset, fake_scanners):
    assert start_scan(client, target="http://127.0.0.1:8080/app").status_code == 201
    resp = start_scan(client, asset_id=authorized_asset.id, target="http://10.9.9.9/")
    assert resp.status_code == 400 and "does not match" in resp.json["error"]


@pytest.mark.parametrize("options, message", [
    ({"nuclei": {"tags": ["dos"]}}, "never run"),
    ({"nuclei": {"extra": "-code"}}, "unsupported"),
    ({"nikto": {"format": "xml"}}, "supports"),
    ({"nmap": {"script": "vuln"}}, "unsupported nmap options"),
    ({"openvas": {}}, "keyed by scanner"),
])
def test_scan_options_are_validated(client, authorized_asset, fake_scanners, options, message):
    resp = start_scan(client, options=options)
    assert resp.status_code == 400 and message in resp.json["error"]


def test_nuclei_options_reach_the_command(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, target="https://127.0.0.1/", scanners=["nuclei"],
                                            options={"nuclei": {"categories": ["cve"], "severities": ["critical"],
                                                                "rate_limit": 10}}).json["id"])
    args = fake_scanners.calls[-1]
    assert args[args.index("-target") + 1] == "https://127.0.0.1/"
    assert args[args.index("-severity") + 1] == "critical" and args[args.index("-rate-limit") + 1] == "10"
    assert scan["jobs"][0]["config"]["categories"] == ["cve"]


def test_nikto_job_parses_its_structured_output(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nikto"]["structured"] = json.dumps({"host": "127.0.0.1", "port": "443", "vulnerabilities": [
        {"id": "999986", "method": "GET", "url": "/", "msg": "The X-Frame-Options header is not present."}]})
    scan = wait_for_scan(client, start_scan(client, target="https://127.0.0.1/", scanners=["nikto"]).json["id"])
    job = scan["jobs"][0]
    assert job["status"] == "completed" and job["parser"] == "json" and job["findings_count"] == 1
    args = fake_scanners.calls[-1]
    assert args[args.index("-p") + 1] == "443" and "-ssl" in args
    finding = client.get(f"/api/scans/{scan['id']}/findings").json[0]
    assert finding["scanner"] == "nikto" and finding["severity"] == "unclassified" and finding["cvss_score"] is None



def test_nikto_that_cannot_connect_fails_the_job_without_a_finding(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nikto"]["structured"] = json.dumps([{"host": "127.0.0.1", "port": "3000", "vulnerabilities": [
        {"id": "FAIL", "method": "GET", "url": "/", "msg": "Unable to connect to 127.0.0.1:3000."}]}])
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:3000/", scanners=["nikto"]).json["id"])
    job = scan["jobs"][0]
    assert job["status"] == "failed" and job["findings_count"] == 0
    assert "could not test the target" in job["error"] and "Unable to connect to 127.0.0.1:3000." in job["error"]
    assert client.get(f"/api/scans/{scan['id']}/findings").json == []

def test_duplicate_scan_of_the_same_target_is_refused(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["block"] = True
    first = start_scan(client, scanners=["nuclei"]).json
    try:
        resp = start_scan(client, scanners=["nuclei"])
        assert resp.status_code == 409 and "already scanning" in resp.json["error"]
    finally:
        client.delete(f"/api/scans/{first['id']}")
        wait_for_scan(client, first["id"])


def test_one_job_can_be_cancelled_without_the_others(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["block"] = True
    scan = start_scan(client, scanners=["nuclei", "nmap"]).json
    nuclei_job = next(j for j in scan["jobs"] if j["scanner"] == "nuclei")
    deadline = time.time() + 5
    while "nuclei" not in fake_scanners.started and time.time() < deadline:
        time.sleep(0.02)
    client.delete(f"/api/scans/jobs/{nuclei_job['id']}")
    final = wait_for_scan(client, scan["id"])
    statuses = {j["scanner"]: j["status"] for j in final["jobs"]}
    assert statuses == {"nuclei": "cancelled", "nmap": "completed"}
    assert final["status"] == "partial"


def test_concurrency_limit_queues_extra_jobs(client, app, fake_scanners):
    scan_settings.update({"scans": {"max_concurrent": 1}})
    fake_scanners.outputs["nuclei"]["block"] = True
    for host in ("127.0.0.1", "localhost"):
        client.post("/api/assets", json={"host": host, "authorized": True, "authorization_ref": "R", "authorized_by": "sam"})
    scan_settings.update({"security": {"lab_targets": ["127.0.0.1", "localhost", "::1/128"]}})
    first = start_scan(client, target="127.0.0.1", scanners=["nuclei"]).json
    second = start_scan(client, target="localhost", scanners=["nmap"]).json
    time.sleep(0.8)
    assert client.get(f"/api/scans/{second['id']}").json["jobs"][0]["status"] == "queued"
    client.delete(f"/api/scans/{first['id']}")
    assert wait_for_scan(client, second["id"])["jobs"][0]["status"] == "completed"


# ── findings API ──────────────────────────────────────────────────────
@pytest.fixture()
def findings(app, authorized_asset):
    scan = Scan(asset_id=authorized_asset.id, target="127.0.0.1", status="completed")
    db.session.add(scan)
    db.session.flush()
    rows = [
        ("A critical", "critical", "nuclei", 9.8, '["CVE-2021-0001"]'),
        ("B high", "high", "nuclei", 7.5, None),
        ("C medium", "medium", "nmap", None, None),
        ("D unclassified", "unclassified", "nikto", None, None),
        ("E info", "info", "nuclei", None, None),
    ]
    for i, (title, sev, scanner, cvss, cve) in enumerate(rows):
        db.session.add(Finding(scan_id=scan.id, identity_key=f"k{i}", title=title, severity=sev, scanner=scanner,
                               sources=scanner, cvss_score=cvss, cve_ids=cve))
    db.session.commit()
    return scan


def test_findings_pagination_and_total(client, findings):
    page = client.get("/api/findings?limit=2&offset=0&sort=severity").json
    assert page["total"] == 5 and [f["title"] for f in page["items"]] == ["A critical", "B high"]
    page = client.get("/api/findings?limit=2&offset=4&sort=severity").json
    assert [f["title"] for f in page["items"]] == ["D unclassified"]
    assert isinstance(client.get("/api/findings").json, list)   # unpaged form unchanged


@pytest.mark.parametrize("query, titles", [
    ("scanner=nmap,nikto", {"C medium", "D unclassified"}),
    ("severity=unclassified", {"D unclassified"}),
    ("min_cvss=8", {"A critical"}),
    ("cvss=unavailable", {"C medium", "D unclassified", "E info"}),
    ("cve=2021-0001", {"A critical"}),
    ("q=high", {"B high"}),
    ("q=%25", set()),        # a literal % matches nothing, not everything
    ("target=127.0.0", {"A critical", "B high", "C medium", "D unclassified", "E info"}),
])
def test_findings_filters(client, findings, query, titles):
    assert {f["title"] for f in client.get(f"/api/findings?{query}").json} == titles


def test_findings_sorting_puts_missing_cvss_last(client, findings):
    items = client.get("/api/findings?limit=5&sort=cvss&order=desc").json["items"]
    assert [f["title"] for f in items[:2]] == ["A critical", "B high"]


@pytest.mark.parametrize("query", ["severity=urgent", "scanner=openvas", "sort=password", "order=sideways",
                                   "limit=0", "limit=500", "limit=abc", "min_cvss=high"])
def test_bad_finding_queries_are_rejected(client, findings, query):
    assert client.get(f"/api/findings?{query}").status_code == 400


def test_finding_detail_includes_evidence(client, findings):
    f = Finding.query.first()
    f.evidence = '{"raw": "<script>alert(1)</script>"}'
    db.session.commit()
    body = client.get(f"/api/findings/{f.id}").json
    assert body["evidence"] == '{"raw": "<script>alert(1)</script>"}'   # returned as data, never rendered here
    assert "evidence" not in client.get("/api/findings").json[0]


# ── restart recovery ──────────────────────────────────────────────────
def test_jobs_interrupted_by_a_restart_are_marked_failed(app, authorized_asset):
    scan = Scan(asset_id=authorized_asset.id, target="127.0.0.1", status="running")
    db.session.add(scan)
    db.session.flush()
    db.session.add_all([ScanJob(scan_id=scan.id, scanner="nuclei", target="127.0.0.1", status="running"),
                        ScanJob(scan_id=scan.id, scanner="nmap", target="127.0.0.1", status="completed")])
    legacy = Scan(asset_id=authorized_asset.id, target="127.0.0.1", status="running")
    db.session.add(legacy)
    db.session.commit()
    assert jobs.recover_interrupted() == 1
    db.session.expire_all()
    job = ScanJob.query.filter_by(scanner="nuclei").one()
    assert job.status == "failed" and "interrupted" in job.error
    assert db.session.get(Scan, scan.id).status == "partial"
    assert db.session.get(Scan, legacy.id).status == "failed"
    assert jobs.recover_interrupted() == 0   # nothing is re-run or re-marked


def test_nikto_job_runs_with_the_perl_environment(client, authorized_asset, fake_scanners, monkeypatch):
    from app.scanning import registry
    monkeypatch.setattr(registry, "perl_env", lambda path: {"PATH": f"strawberry-for:{path}"})
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:3000/", scanners=["nikto"]).json["id"])
    assert scan["jobs"][0]["status"] == "completed"
    assert fake_scanners.envs["nikto"] == {"PATH": r"strawberry-for:C:\fake\perl.exe"}
