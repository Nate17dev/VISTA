"""The guarantees the rest of VISTA relies on: the API is closed without the
per-launch token, and nothing reaches a scanner unless it is a well-formed
host that an operator has authorized."""
import time

import pytest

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
    scan = _run_scan_to_end(client, app)
    finding_id = client.get(f"/api/scans/{scan['id']}/findings").json[0]["id"]
    client.put(f"/api/assets/{authorized_asset.id}/authorization", json={"authorized": False})
    assert client.post(f"/api/findings/{finding_id}/verify").status_code == 403


# ── scan lifecycle ────────────────────────────────────────────────────
def _run_scan_to_end(client, app, timeout=5.0):
    scan = client.post("/api/scans", json={"target": "127.0.0.1"}).json
    deadline = time.time() + timeout
    while time.time() < deadline:
        current = client.get(f"/api/scans/{scan['id']}").json
        if current["status"] not in ("pending", "running"):
            return current
        time.sleep(0.05)
    raise AssertionError("scan did not finish")


def test_scan_completes_with_correlated_findings(client, app, authorized_asset, fake_scanners):
    scan = _run_scan_to_end(client, app)
    assert scan["status"] == "completed"
    assert scan["asset_id"] == authorized_asset.id
    findings = client.get(f"/api/scans/{scan['id']}/findings").json
    assert {f["severity"] for f in findings} == {"high", "medium"}
    assert all(f["diagnosis"] and f["remediation"] for f in findings)
    assert len(client.get("/api/findings?severity=high").json) == 1


def test_scanner_crash_marks_scan_failed(client, app, authorized_asset, fake_scanners, monkeypatch):
    from app.scanning import orchestrator

    def boom(*a, **k):
        raise RuntimeError("nuclei exploded")
    monkeypatch.setattr(orchestrator, "run_nuclei", boom)
    scan = _run_scan_to_end(client, app)
    assert scan["status"] == "failed"
    assert "nuclei exploded" in scan["error"]


def test_cancel_stops_the_scan_and_is_not_overwritten(client, app, authorized_asset, fake_scanners, monkeypatch):
    from app.scanning import orchestrator
    started = {}

    def slow_nuclei(target, path, scan_id=None):
        started["id"] = scan_id
        deadline = time.time() + 5
        while not process.is_cancelled(scan_id) and time.time() < deadline:
            time.sleep(0.02)
        raise process.ScanCancelled(scan_id)
    monkeypatch.setattr(orchestrator, "run_nuclei", slow_nuclei)

    scan = client.post("/api/scans", json={"target": "127.0.0.1"}).json
    deadline = time.time() + 5
    while "id" not in started and time.time() < deadline:
        time.sleep(0.02)
    assert client.delete(f"/api/scans/{scan['id']}").json["status"] == "cancelled"
    time.sleep(0.3)
    assert client.get(f"/api/scans/{scan['id']}").json["status"] == "cancelled"


# ── reports ───────────────────────────────────────────────────────────
def test_report_does_not_leak_paths_and_survives_markup(client, app, authorized_asset, fake_scanners):
    scan = _run_scan_to_end(client, app)  # includes a finding titled "Weak TLS <cipher>"
    resp = client.post(f"/api/scans/{scan['id']}/report")
    assert resp.status_code == 200
    assert "report_path" not in resp.json
    assert ":\\" not in str(resp.json) and not resp.json["report"].startswith("/")
    download = client.get(resp.json["download"])
    assert download.status_code == 200
    assert download.data[:4] == b"%PDF"
    download.close()
