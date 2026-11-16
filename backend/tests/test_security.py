"""The guarantees the rest of VISTA relies on: the API is closed without the
per-launch token, and nothing reaches a scanner unless it is a well-formed
host that an operator has authorized."""
import time

import pytest

from conftest import start_scan, wait_for_scan

from app.models import db, Finding, Scan
from app.scanning import process
from app.security import InvalidTarget, normalize_target


# ── authentication ────────────────────────────────────────────────────
def test_api_rejects_missing_token(raw_client):
    assert raw_client.get("/api/scans").status_code == 401


def test_api_rejects_wrong_token(raw_client):
    resp = raw_client.get("/api/scans", headers={"Authorization": "Bearer nope"})
    assert resp.status_code == 401


def test_api_accepts_the_launch_token(client):
    assert client.get("/api/scans").status_code == 200


# ── target validation ─────────────────────────────────────────────────
@pytest.mark.parametrize("raw, expected", [
    ("127.0.0.1", "127.0.0.1"),
    (" Host.Example.INTERNAL ", "host.example.internal"),
    ("::1", "::1"),
    ("web-01.lab", "web-01.lab"),
])
def test_valid_targets_normalize(raw, expected):
    assert normalize_target(raw) == expected


@pytest.mark.parametrize("raw", [
    "-iL C:\targets.txt",   # option injection
    "--script=evil",
    "127.0.0.1 -p-",         # smuggled extra arguments
    "host;calc.exe",
    "http://example.com/",   # URLs are not hosts
    "10.0.0.0/8",            # no range scans from a single request
    "a" * 300,
    "",
    "999.1.1.1",
    None,
    42,
])
def test_invalid_targets_are_rejected(raw):
    with pytest.raises(InvalidTarget):
        normalize_target(raw)


def test_runner_refuses_an_unnormalized_target():
    with pytest.raises(InvalidTarget):
        process.run_tool(["nmap", "-sV", "-iL x"], "-iL x", timeout=1)


# ── authorization gate ────────────────────────────────────────────────
def test_scan_refused_for_unregistered_target(client):
    resp = client.post("/api/scans", json={"target": "10.1.2.3"})
    assert resp.status_code == 403


def test_scan_refused_for_unauthorized_asset(client):
    asset = client.post("/api/assets", json={"host": "10.1.2.3", "name": "db", "authorized": False}).json
    resp = client.post("/api/scans", json={"asset_id": asset["id"]})
    assert resp.status_code == 403


def test_scan_refused_for_malformed_target(client):
    assert client.post("/api/scans", json={"target": "-iL x"}).status_code == 400


def test_authorization_requires_reference_and_approver(client):
    resp = client.post("/api/assets", json={"host": "10.1.2.4", "authorized": True})
    assert resp.status_code == 400
    resp = client.post("/api/assets", json={
        "host": "10.1.2.4", "authorized": True, "authorization_ref": "CHG-7", "authorized_by": "lead"})
    assert resp.status_code == 201
    assert resp.json["authorized"] is True


def test_duplicate_asset_is_a_conflict(client, authorized_asset):
    assert client.post("/api/assets", json={"host": "127.0.0.1"}).status_code == 409


def test_revoked_authorization_blocks_verification(client, app, authorized_asset, fake_scanners):
    scan = _run_scan_to_end(client)
    finding_id = client.get(f"/api/scans/{scan['id']}/findings").json[0]["id"]
    client.put(f"/api/assets/{authorized_asset.id}/authorization", json={"authorized": False})
    assert client.post(f"/api/findings/{finding_id}/verify").status_code == 403


# ── scan lifecycle ────────────────────────────────────────────────────
def _run_scan_to_end(client, **payload):
    resp = start_scan(client, **payload)
    assert resp.status_code == 201, resp.json
    return wait_for_scan(client, resp.json["id"])


def test_scan_completes_with_findings_from_each_scanner(client, authorized_asset, fake_scanners):
    scan = _run_scan_to_end(client)
    assert scan["status"] == "completed"
    assert scan["asset_id"] == authorized_asset.id
    assert {j["status"] for j in scan["jobs"]} == {"completed"}
    findings = client.get(f"/api/scans/{scan['id']}/findings").json
    assert {(f["scanner"], f["severity"]) for f in findings} == {("nuclei", "high"), ("nmap", "medium")}
    assert all(f["diagnosis"] and f["remediation"] for f in findings)
    assert len(client.get("/api/findings?severity=high").json) == 1


def test_scanner_crash_marks_its_job_failed(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["raise_"] = RuntimeError("nuclei exploded")
    scan = _run_scan_to_end(client, scanners=["nuclei"])
    assert scan["status"] == "failed"
    assert scan["jobs"][0]["status"] == "failed"


def test_non_zero_exit_is_never_reported_as_completed(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"].update(exit=2, stderr="[FTL] could not load templates" + chr(10))
    scan = _run_scan_to_end(client, scanners=["nuclei", "nmap"])
    jobs = {j["scanner"]: j for j in scan["jobs"]}
    assert jobs["nuclei"]["status"] == "failed" and jobs["nuclei"]["exit_code"] == 2
    assert "could not load templates" in jobs["nuclei"]["error"]
    assert jobs["nmap"]["status"] == "completed"
    assert scan["status"] == "partial"


def test_timeout_is_its_own_status(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nmap"]["timed_out"] = True
    scan = _run_scan_to_end(client, scanners=["nmap"])
    assert scan["jobs"][0]["status"] == "timed_out"
    assert scan["status"] == "failed"


def test_cancel_stops_the_scan_and_is_not_overwritten(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["block"] = True
    scan = start_scan(client, scanners=["nuclei"]).json
    deadline = time.time() + 5
    while "nuclei" not in fake_scanners.started and time.time() < deadline:
        time.sleep(0.02)
    client.delete(f"/api/scans/{scan['id']}")
    final = wait_for_scan(client, scan["id"])
    assert final["status"] == "cancelled"
    assert final["jobs"][0]["status"] == "cancelled"
    time.sleep(0.2)
    assert client.get(f"/api/scans/{scan['id']}").json["status"] == "cancelled"


# ── reports ───────────────────────────────────────────────────────────
def test_report_does_not_leak_paths_and_survives_markup(client, app, authorized_asset, fake_scanners):
    scan = _run_scan_to_end(client)  # includes a finding titled "Weak TLS <cipher>"
    resp = client.post(f"/api/scans/{scan['id']}/report")
    assert resp.status_code == 200
    assert "report_path" not in resp.json
    assert ":\\" not in str(resp.json) and not resp.json["report"].startswith("/")
    download = client.get(resp.json["download"])
    assert download.status_code == 200
    assert download.data[:4] == b"%PDF"
    download.close()


UNRESPONSIVE = "[INF] Skipped 127.0.0.1:443 from target list as found unresponsive 30 times\n"


def test_nuclei_giving_up_on_the_host_is_not_a_clean_result(client, authorized_asset, fake_scanners):
    # Found live: with -silent, Nuclei hid that it had skipped the target and
    # the scan read as "completed, 0 findings".
    fake_scanners.outputs["nuclei"].update(stdout="", stderr=UNRESPONSIVE)
    scan = _run_scan_to_end(client, scanners=["nuclei"])
    job = scan["jobs"][0]
    assert job["status"] == "failed" and "stopped responding" in job["error"] and "incomplete" in job["error"]
    assert "-silent" not in fake_scanners.calls[-1]
