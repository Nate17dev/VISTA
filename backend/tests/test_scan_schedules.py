"""Scheduled scans: timing, standing permission, what a run starts, the API
and migration 8. Scanners are faked; no process is started."""
from datetime import datetime, timezone

from sqlalchemy import inspect, text

from conftest import start_scan, wait_for_scan
from app.migrations import LATEST, upgrade
from app.models import Asset, Event, Scan, ScanSchedule, db
from app.scanning import schedules

URL = "/api/scans/schedules"


def local(y, mo, d, h, mi=0):
    return datetime(y, mo, d, h, mi).astimezone()


def utc(when):
    return when.astimezone(timezone.utc).replace(tzinfo=None)


def create(client, asset, **kw):
    body = {"name": "Weekly lab", "asset_id": asset.id, "scanners": ["nmap"], "cadence": "weekly", "weekday": 6,
            "hour": 1, "confirm_authorized": True, "actor": "sam", **kw}
    return client.post(URL, json=body)


def row_of(schedule_json) -> ScanSchedule:
    db.session.expire_all()
    return db.session.get(ScanSchedule, schedule_json["id"])


def events(action):
    return [e.message for e in Event.query.filter_by(kind="scan", action=action).all()]


# ── timing ────────────────────────────────────────────────────────────
def test_a_slot_runs_within_two_hours_and_is_missed_after(app, client, fake_scanners, authorized_asset):
    row = row_of(create(client, authorized_asset).json)        # Sundays at 01:00
    row.created_at = utc(local(2026, 12, 15, 9))
    db.session.commit()
    # 2026-12-20 is a Sunday
    assert schedules.due_action(row, local(2026, 12, 20, 0, 59)) is None     # before the first slot
    assert schedules.due_action(row, local(2026, 12, 20, 1)) == "run"
    assert schedules.due_action(row, local(2026, 12, 20, 3)) == "run"        # exactly 2 hours late
    assert schedules.due_action(row, local(2026, 12, 20, 3, 1)) == "missed"
    row.last_run_at = utc(local(2026, 12, 20, 1, 0))
    db.session.commit()
    assert schedules.due_action(row, local(2026, 12, 20, 2)) is None         # handled once per slot


def test_a_slot_before_the_schedule_existed_never_runs(app, client, fake_scanners, authorized_asset):
    row = row_of(create(client, authorized_asset, cadence="daily", hour=1).json)
    row.created_at = utc(local(2026, 12, 16, 1, 30))
    db.session.commit()
    assert schedules.due_action(row, local(2026, 12, 16, 2)) is None
    assert schedules.due_action(row, local(2026, 12, 17, 1)) == "run"


def test_a_missed_slot_is_recorded_and_starts_nothing(app, client, fake_scanners, authorized_asset):
    row = row_of(create(client, authorized_asset).json)
    row.created_at = utc(local(2026, 12, 15, 9))
    db.session.commit()
    assert schedules.run_due(app, local(2026, 12, 20, 9)) == {row.id: "missed"}
    row = db.session.get(ScanSchedule, row.id)
    assert row.last_status == "missed" and "Sun 20 Dec 01:00" in row.last_detail and row.enabled
    assert Scan.query.count() == 0 and fake_scanners.calls == []
    assert schedules.run_due(app, local(2026, 12, 20, 9, 5)) == {}          # recorded once


def test_a_due_schedule_starts_its_scan(app, client, fake_scanners, authorized_asset):
    row = row_of(create(client, authorized_asset, scanners=["nmap", "nuclei"]).json)
    row.created_at = utc(local(2026, 12, 15, 9))
    db.session.commit()
    assert schedules.run_due(app, local(2026, 12, 20, 1, 0)) == {row.id: "started"}
    row = db.session.get(ScanSchedule, row.id)
    scan = wait_for_scan(client, row.last_scan_id)
    assert scan["status"] == "completed" and sorted(scan["scanners"]) == ["nmap", "nuclei"]
    assert scan["schedule"] == {"id": row.id, "name": "Weekly lab"}
    assert scan["confirmed_by"].startswith("schedule “Weekly lab” (confirmed by sam on ")
    assert any("started by schedule “Weekly lab”; standing permission confirmed by sam" in m
               and "authorization TEST-001" in m for m in events("started"))


# ── standing permission ───────────────────────────────────────────────
def test_creating_a_schedule_needs_permission(client, fake_scanners, authorized_asset):
    resp = create(client, authorized_asset, confirm_authorized=False)
    assert resp.status_code == 400 and "permission" in resp.json["error"]
    made = create(client, authorized_asset).json
    assert made["confirmed_by"] == "sam" and made["authorization_ref"] == "TEST-001" and made["confirmed_at"]
    assert made["scanners"] == ["nmap"] and made["target"] == "127.0.0.1" and made["next_run_at"]
    assert datetime.fromisoformat(made["next_run_at"]).weekday() == 6
    assert any("standing permission confirmed by sam (authorization TEST-001)" in m for m in events("schedule_created"))


def test_schedules_are_checked_like_manual_scans(client, fake_scanners, authorized_asset):
    unauthorized = Asset(host="10.0.0.9", name="other", authorized=False)
    db.session.add(unauthorized)
    db.session.commit()
    assert create(client, authorized_asset, asset_id=None, target="203.0.113.5").status_code == 403  # not registered
    assert create(client, unauthorized).status_code == 403
    fake_scanners.available["nikto"] = False
    assert create(client, authorized_asset, scanners=["nikto"]).status_code == 409
    assert create(client, authorized_asset, scanners=["nuclei"], options={"nuclei": {"rate_limit": -1}}).status_code == 400
    for patch in ({"name": ""}, {"cadence": "hourly"}, {"weekday": 7}, {"hour": 24}, {"scanners": ["metasploit"]},
                  {"options": {"nmap": {"x": 1}}}, {"target": 5}):
        assert create(client, authorized_asset, **patch).status_code == 400, patch
    assert ScanSchedule.query.count() == 0


def test_a_changed_authorization_pauses_the_schedule(app, client, fake_scanners, authorized_asset):
    made = create(client, authorized_asset).json
    authorized_asset.authorization_ref = "TEST-002"
    db.session.commit()
    ran = client.post(f"{URL}/{made['id']}/run", json={"actor": "sam"})
    assert ran.status_code == 409
    s = ran.json
    assert s["enabled"] is False and s["last_status"] == "paused" and s["next_run_at"] is None
    assert "TEST-001" in s["last_detail"] and "TEST-002" in s["last_detail"] and "Confirm permission again" in s["last_detail"]
    assert s["error"] == s["last_detail"]
    assert Scan.query.count() == 0 and fake_scanners.calls == []
    assert events("schedule_paused")
    # turning it back on needs a fresh confirmation, which records the new reference
    assert client.put(f"{URL}/{made['id']}", json={"enabled": True}).status_code == 400
    resumed = client.put(f"{URL}/{made['id']}", json={"enabled": True, "confirm_authorized": True, "actor": "ana"}).json
    assert resumed["enabled"] and resumed["authorization_ref"] == "TEST-002" and resumed["confirmed_by"] == "ana"
    started = client.post(f"{URL}/{made['id']}/run")
    assert started.status_code == 200 and started.json["last_status"] == "started"
    wait_for_scan(client, started.json["last_scan_id"])


def test_an_unauthorized_or_removed_asset_pauses_the_schedule(app, client, fake_scanners, authorized_asset):
    first = create(client, authorized_asset).json
    authorized_asset.authorized = False
    db.session.commit()
    assert "no longer authorized" in client.post(f"{URL}/{first['id']}/run").json["last_detail"]
    authorized_asset.authorized = True
    db.session.commit()
    second = create(client, authorized_asset, name="Second").json
    row = row_of(second)
    row.asset_id = None
    db.session.commit()
    paused = client.post(f"{URL}/{second['id']}/run").json
    assert paused["enabled"] is False and "the asset was removed" in paused["last_detail"]
    assert Scan.query.count() == 0


def test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(app, client, fake_scanners, authorized_asset):
    fake_scanners.outputs["nuclei"]["block"] = True
    manual = start_scan(client, scanners=["nuclei"]).json
    try:
        made = create(client, authorized_asset, scanners=["nuclei"]).json
        ran = client.post(f"{URL}/{made['id']}/run").json
        assert ran["last_status"] == "skipped" and "already scanning" in ran["last_detail"] and ran["enabled"]
        assert events("schedule_skipped")
    finally:
        client.delete(f"/api/scans/{manual['id']}")
        wait_for_scan(client, manual["id"])


def test_an_unavailable_scanner_skips_the_run(app, client, fake_scanners, authorized_asset):
    made = create(client, authorized_asset, scanners=["nikto"]).json
    fake_scanners.available["nikto"] = False
    ran = client.post(f"{URL}/{made['id']}/run").json
    assert ran["last_status"] == "skipped" and "nikto is not installed" in ran["last_detail"] and ran["enabled"]


# ── editing ───────────────────────────────────────────────────────────
def test_changing_what_it_scans_needs_permission_but_renaming_does_not(client, fake_scanners, authorized_asset):
    made = create(client, authorized_asset).json
    renamed = client.put(f"{URL}/{made['id']}", json={"name": "Nightly", "cadence": "daily", "hour": 2, "actor": "ana"})
    assert renamed.status_code == 200 and renamed.json["name"] == "Nightly" and renamed.json["weekday"] is None
    assert renamed.json["confirmed_by"] == "sam"                     # permission untouched
    assert client.put(f"{URL}/{made['id']}", json={"scanners": ["nuclei"]}).status_code == 400
    assert client.put(f"{URL}/{made['id']}", json={"options": {"nmap": {"x": 1}}}).status_code == 400
    changed = client.put(f"{URL}/{made['id']}", json={"scanners": ["nuclei", "nmap"], "confirm_authorized": True,
                                                       "actor": "ana"}).json
    assert changed["scanners"] == ["nuclei", "nmap"] and changed["confirmed_by"] == "ana"
    paused = client.put(f"{URL}/{made['id']}", json={"enabled": False}).json      # pausing needs no confirmation
    assert paused["enabled"] is False and paused["next_run_at"] is None
    assert client.put(f"{URL}/missing", json={}).status_code == 404


def test_deleting_a_schedule_keeps_its_scans(client, fake_scanners, authorized_asset):
    made = create(client, authorized_asset).json
    scan_id = client.post(f"{URL}/{made['id']}/run").json["last_scan_id"]
    wait_for_scan(client, scan_id)
    assert client.delete(f"{URL}/{made['id']}").status_code == 200
    assert client.get(URL).json["schedules"] == []
    scan = client.get(f"/api/scans/{scan_id}").json
    assert scan["schedule"] == {"id": made["id"], "name": None}
    assert events("schedule_deleted")


def test_list_reports_the_scheduler_and_catch_up_window(client, fake_scanners, authorized_asset):
    create(client, authorized_asset)
    listed = client.get(URL).json
    assert len(listed["schedules"]) == 1 and "scheduler" in listed and listed["catch_up_hours"] == 2
    assert listed["schedules"][0]["asset"]["environment"] == "lab"


def test_manual_scans_are_unchanged(client, fake_scanners, authorized_asset):
    scan = wait_for_scan(client, start_scan(client, scanners=["nmap"], actor="sam").json["id"])
    assert scan["schedule"] is None and scan["confirmed_by"] == "sam"


# ── migration 8 ───────────────────────────────────────────────────────
def test_upgrade_adds_the_table_and_the_scan_column(app):
    with db.engine.begin() as conn:
        conn.execute(text("DROP TABLE scan_schedules"))
        conn.execute(text("DROP INDEX ix_scans_schedule_id"))
        conn.execute(text("ALTER TABLE scans DROP COLUMN schedule_id"))
        conn.execute(text("DELETE FROM schema_version WHERE version >= 8"))
    assert LATEST >= 8
    assert upgrade(db) == LATEST
    assert upgrade(db) == LATEST   # idempotent
    names = inspect(db.engine)
    assert "scan_schedules" in names.get_table_names()
    assert "schedule_id" in {c["name"] for c in names.get_columns("scans")}
    assert "ix_scans_schedule_id" in {i["name"] for i in names.get_indexes("scans")}
