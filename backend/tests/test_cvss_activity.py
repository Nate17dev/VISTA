"""CVSS scoring, scanner CVSS capture, the schema upgrade and the activity log."""
import pytest
from sqlalchemy import inspect, text

from app.cvss import InvalidVector, base_score, normalize_vector, severity_band
from conftest import start_scan, wait_for_scan
from app.migrations import LATEST, upgrade
from app.models import db, Event, Finding, Scan


# ── CVSS 3.1 calculator (reference values from the FIRST calculator) ──
@pytest.mark.parametrize("vector, score", [
    ("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", 9.8),
    ("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", 10.0),
    ("CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N", 6.1),
    ("CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:L/I:N/A:N", 3.7),
    ("CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", 7.8),
    ("CVSS:3.1/AV:P/AC:H/PR:H/UI:R/S:U/C:L/I:N/A:N", 1.6),
    ("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N", 0.0),
    ("CVSS:3.0/AV:N/AC:L/PR:L/UI:N/S:C/C:L/I:L/A:N", 6.4),
])
def test_base_scores_match_reference(vector, score):
    assert base_score(vector) == score


@pytest.mark.parametrize("vector", [
    "", "CVSS:2.0/AV:N", "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H",
    "CVSS:3.1/AV:Q/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", "CVSS:3.1/AV:N/AV:N/PR:N/UI:N/S:U/C:H/I:H/A:H", None,
])
def test_invalid_vectors_are_rejected(vector):
    with pytest.raises(InvalidVector):
        base_score(vector)


def test_vector_is_normalized_to_canonical_order():
    assert normalize_vector("CVSS:3.1/C:H/I:H/A:H/AV:N/AC:L/PR:N/UI:N/S:U") == \
        "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H"


def test_severity_bands():
    assert [severity_band(s) for s in (None, 0, 3.9, 4.0, 7.0, 9.0)] == [None, "none", "low", "medium", "high", "critical"]


# ── scanner CVSS flows into findings ──────────────────────────────────
def test_scan_records_verified_scanner_cvss(client, authorized_asset, fake_scanners):
    # The scanner reports 5.9 with a vector in non-canonical order.
    fake_scanners.outputs["nuclei"]["stdout"] = fake_scanners.outputs["nuclei"]["stdout"].replace(
        "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N", "CVSS:3.1/A:N/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N")
    scan = wait_for_scan(client, start_scan(client, scanners=["nuclei"]).json["id"])
    tls = client.get(f"/api/scans/{scan['id']}/findings").json[0]
    assert tls["cvss_source"] == "scanner" and tls["cvss_score"] == 5.9 and tls["cvss_verified"] is True
    assert tls["cvss_version"] == "3.1"
    assert tls["cvss_vector"] == "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N"
    assert tls["environment"] == "lab"


def test_finding_without_cvss_stays_unscored(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, scanners=["nmap"]).json["id"])
    rdp = client.get(f"/api/scans/{scan['id']}/findings").json[0]
    assert rdp["severity"] == "medium"
    assert rdp["cvss_score"] is None and rdp["cvss_vector"] is None and rdp["cvss_version"] is None


# ── schema upgrade ────────────────────────────────────────────────────
def test_versioned_upgrade_of_an_old_database_keeps_rows(app):
    with db.engine.begin() as conn:
        conn.execute(text("DROP TABLE findings"))
        # the findings table as the first VISTA backend created it
        conn.execute(text("CREATE TABLE findings (id VARCHAR(36) PRIMARY KEY, scan_id VARCHAR(36), identity_key VARCHAR(512), "
                          "title VARCHAR(255), severity VARCHAR(20), port INTEGER, service VARCHAR(100), sources VARCHAR(255), "
                          "description TEXT, verify_status VARCHAR(30), detected_at DATETIME)"))
        conn.execute(text("INSERT INTO findings (id, scan_id, identity_key, title, severity, sources) "
                          "VALUES ('f1', 's1', 'nuclei:git-config:', 'Exposed .git', 'high', 'nuclei,nikto')"))
        conn.execute(text("DELETE FROM schema_version"))
    assert upgrade(db) == LATEST
    assert upgrade(db) == LATEST  # idempotent
    columns = {c["name"] for c in inspect(db.engine).get_columns("findings")}
    assert {"cvss_score", "cvss_version", "cvss_verified", "ai_cvss_score", "scanner", "fingerprint", "references", "job_id"} <= columns
    with db.engine.connect() as conn:
        row = conn.execute(text("SELECT title, scanner, template_id FROM findings WHERE id='f1'")).one()
    assert tuple(row) == ("Exposed .git", "nuclei", "git-config")


def test_upgrade_moves_ai_cvss_out_of_scanner_columns(app, authorized_asset):
    scan = Scan(asset_id=authorized_asset.id, target="127.0.0.1", status="completed")
    db.session.add(scan)
    db.session.flush()
    db.session.add(Finding(scan_id=scan.id, identity_key="k", title="t", severity="high",
                           cvss_score=9.8, cvss_vector="CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", cvss_source="ai"))
    db.session.commit()
    with db.engine.begin() as conn:
        conn.execute(text("DELETE FROM schema_version WHERE version >= 2"))
    upgrade(db)
    db.session.expire_all()
    f = Finding.query.one()
    assert f.cvss_score is None and f.cvss_source is None
    assert f.ai_cvss_score == 9.8


def test_upgrade_adds_remediation_edit_columns_and_keeps_rows(app):
    with db.engine.begin() as conn:
        conn.execute(text("DROP TABLE remediations"))
        # remediations as schema version 4 left it
        conn.execute(text("CREATE TABLE remediations (id VARCHAR(36) PRIMARY KEY, finding_id VARCHAR(36), status VARCHAR(20), "
                          "model VARCHAR(128), plan TEXT, created_at DATETIME, approved_by VARCHAR(120), approved_at DATETIME, "
                          "applied_by VARCHAR(120), applied_at DATETIME, rejected_by VARCHAR(120), rejected_reason VARCHAR(500), "
                          "validation TEXT, exported_by VARCHAR(120), exported_at DATETIME)"))
        conn.execute(text("INSERT INTO remediations (id, finding_id, status, model, plan) VALUES ('r1', 'f1', 'proposed', 'm', '{}')"))
        conn.execute(text("DELETE FROM schema_version WHERE version >= 5"))
    assert upgrade(db) == LATEST
    columns = {c["name"] for c in inspect(db.engine).get_columns("remediations")}
    assert {"original_plan", "modified_by", "modified_at"} <= columns
    with db.engine.connect() as conn:
        assert conn.execute(text("SELECT status FROM remediations WHERE id='r1'")).scalar() == "proposed"


# ── activity log ──────────────────────────────────────────────────────
def test_asset_and_scan_actions_are_audited(client, fake_scanners):
    asset = client.post("/api/assets", json={"host": "127.0.0.1", "environment": "staging", "authorized": True,
                                             "authorization_ref": "CHG-1", "authorized_by": "sam"}).json
    scan = start_scan(client, asset_id=asset["id"], actor="sam").json
    wait_for_scan(client, scan["id"])
    client.put(f"/api/assets/{asset['id']}/authorization", json={"authorized": False, "actor": "sam"})

    events = client.get("/api/activity").json
    actions = [(e["kind"], e["action"]) for e in events]
    assert ("asset", "registered") in actions
    assert ("scan", "started") in actions
    assert ("scan", "job_completed") in actions
    assert ("asset", "deauthorized") in actions
    started = next(e for e in events if e["action"] == "started")
    assert "permission confirmed by sam" in started["message"] and "CHG-1" in started["message"]
    assert started["actor"] == "sam"
    assert all(e["actor"] == "sam" for e in events if e["kind"] == "asset")
    assert [e["ts"] for e in events] == sorted((e["ts"] for e in events), reverse=True)


def test_activity_filters_and_limits(client, app):
    for i in range(5):
        db.session.add(Event(kind="scan", action="started", message=f"scan {i}"))
    db.session.add(Event(kind="ai", action="analysis", message="ai"))
    db.session.commit()
    assert len(client.get("/api/activity?limit=3").json) == 3
    assert {e["kind"] for e in client.get("/api/activity?kind=ai").json} == {"ai"}
    assert client.get("/api/activity?kind=bogus").status_code == 400
    assert client.get("/api/activity?limit=abc").status_code == 400
