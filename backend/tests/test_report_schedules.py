"""Scheduled reports: timing, what they render, and their API."""
import json
from datetime import datetime, timezone

from sqlalchemy import inspect, text

from conftest import start_scan, wait_for_scan
from app.migrations import LATEST, upgrade
from app.models import Event, ReportSchedule, Scan, db
from app.reporting import schedules


def local(y, mo, d, h, mi=0):
    return datetime(y, mo, d, h, mi).astimezone()


def make(**kw):
    fields = {"name": "Weekly", "format": "json", "options": "{}", "cadence": "weekly", "weekday": 0, "hour": 8,
              "enabled": True, **kw}
    row = ReportSchedule(**fields)
    db.session.add(row)
    db.session.commit()
    return row


def utc(when):
    """How the database stores a time: naive UTC."""
    return when.astimezone(timezone.utc).replace(tzinfo=None)


def created_at(row, when):
    row.created_at = utc(when)
    db.session.commit()


# ── timing ────────────────────────────────────────────────────────────
def test_weekly_slot_is_the_last_monday_at_the_hour(app):
    row = make()
    # 2026-12-14 is a Monday
    assert schedules.latest_slot(row, local(2026, 12, 16, 12)) == local(2026, 12, 14, 8)
    assert schedules.latest_slot(row, local(2026, 12, 14, 7, 59)) == local(2026, 12, 7, 8)
    assert schedules.next_slot(row, local(2026, 12, 16, 12)) == local(2026, 12, 21, 8)


def test_daily_slot(app):
    row = make(cadence="daily", weekday=None, hour=18)
    assert schedules.latest_slot(row, local(2026, 12, 16, 17)) == local(2026, 12, 15, 18)
    assert schedules.latest_slot(row, local(2026, 12, 16, 18)) == local(2026, 12, 16, 18)


def test_due_once_per_slot_and_not_for_a_slot_before_creation(app):
    row = make()
    created_at(row, local(2026, 12, 15, 9))                       # Tuesday, after Monday's slot
    assert not schedules.is_due(row, local(2026, 12, 20, 23))      # Monday 14th passed before it existed
    assert schedules.is_due(row, local(2026, 12, 21, 8))           # next Monday at 08:00
    row.last_run_at = utc(local(2026, 12, 21, 8, 1))
    db.session.commit()
    assert not schedules.is_due(row, local(2026, 12, 25, 10))      # already ran for this slot
    assert schedules.is_due(row, local(2027, 1, 4, 9))             # a missed slot is caught up once


def test_paused_schedule_is_never_due(app):
    row = make(enabled=False)
    created_at(row, local(2026, 1, 1, 0))
    assert not schedules.is_due(row, local(2026, 12, 21, 9))


# ── running ───────────────────────────────────────────────────────────
def test_run_renders_the_newest_finished_scan_with_the_saved_options(app, client, fake_scanners, authorized_asset):
    scan = wait_for_scan(client, start_scan(client, asset_id=authorized_asset.id).json["id"])
    row = make(asset_id=authorized_asset.id, options=json.dumps({"audience": "executive", "redact": True}))
    schedules.run(app, row, now=local(2026, 12, 21, 8))
    assert row.last_status == "generated" and row.last_scan_id == scan["id"]
    path = schedules.output_dir(app) / row.last_report
    body = json.loads(path.read_text(encoding="utf-8"))
    assert body["report"]["options"]["audience"] == "executive" and body["report"]["options"]["redact"] is True
    assert "127.0.0.1" not in path.read_text(encoding="utf-8")
    assert Event.query.filter(Event.action == "scheduled").count() == 1
    # the same scan again is reported, and said to be unchanged
    schedules.run(app, row, now=local(2026, 12, 28, 8))
    assert "no newer scan" in row.last_detail
    # it never started a scan
    assert Scan.query.count() == 1


def test_run_without_a_finished_scan_is_skipped(app, authorized_asset):
    row = make(asset_id=authorized_asset.id)
    schedules.run(app, row)
    assert row.last_status == "skipped" and row.last_report is None and "no finished scan" in row.last_detail


def test_run_due_runs_only_due_schedules(app, client, fake_scanners, authorized_asset):
    wait_for_scan(client, start_scan(client, asset_id=authorized_asset.id).json["id"])
    due = make(name="due")
    created_at(due, local(2026, 12, 1, 0))
    later = make(name="later", cadence="daily", weekday=None, hour=23)
    created_at(later, local(2026, 12, 21, 22))
    assert schedules.run_due(app, now=local(2026, 12, 21, 9)) == [due.id]
    assert schedules.run_due(app, now=local(2026, 12, 21, 9, 1)) == []


# ── API ───────────────────────────────────────────────────────────────
def test_create_list_update_pause_delete(client, authorized_asset):
    resp = client.post("/api/reports/schedules", json={"name": "Exec weekly", "asset_id": authorized_asset.id,
                                                       "format": "pdf", "options": {"audience": "executive"},
                                                       "cadence": "weekly", "weekday": 4, "hour": 7, "actor": "sam"})
    assert resp.status_code == 201, resp.json
    s = resp.json
    assert s["asset"]["host"] == "127.0.0.1" and s["next_run_at"] and s["options"]["audience"] == "executive"
    assert datetime.fromisoformat(s["next_run_at"]).weekday() == 4
    listed = client.get("/api/reports/schedules").json
    assert [x["id"] for x in listed["schedules"]] == [s["id"]] and "scheduler" in listed
    paused = client.put(f"/api/reports/schedules/{s['id']}", json={"enabled": False}).json
    assert paused["enabled"] is False and paused["next_run_at"] is None
    daily = client.put(f"/api/reports/schedules/{s['id']}", json={"cadence": "daily", "hour": 6}).json
    assert daily["cadence"] == "daily" and daily["weekday"] is None and daily["hour"] == 6 and daily["format"] == "pdf"
    assert client.delete(f"/api/reports/schedules/{s['id']}").status_code == 200
    assert client.get("/api/reports/schedules").json["schedules"] == []
    messages = [e.message for e in Event.query.filter_by(kind="report").all()]
    assert any("created (PDF, Fridays at 07:00)" in m for m in messages) and any("removed" in m for m in messages)


def test_bad_schedules_are_refused(client):
    base = {"name": "x", "format": "pdf", "cadence": "weekly", "weekday": 0, "hour": 8}
    for patch in ({"name": ""}, {"format": "docx"}, {"cadence": "hourly"}, {"weekday": 7}, {"hour": 24},
                  {"hour": True}, {"asset_id": "missing"}, {"options": {"audience": "board"}}, {"options": "x"}):
        assert client.post("/api/reports/schedules", json={**base, **patch}).status_code == 400, patch
    assert client.put("/api/reports/schedules/nope", json={}).status_code == 404


def test_run_now_and_download(client, fake_scanners, authorized_asset):
    s = client.post("/api/reports/schedules", json={"name": "Now", "format": "csv", "cadence": "daily", "hour": 8}).json
    assert client.get(f"/api/reports/schedules/{s['id']}/download").status_code == 404
    assert client.post(f"/api/reports/schedules/{s['id']}/run").status_code == 409        # nothing scanned yet
    wait_for_scan(client, start_scan(client, asset_id=authorized_asset.id).json["id"])
    ran = client.post(f"/api/reports/schedules/{s['id']}/run", json={"actor": "sam"})
    assert ran.status_code == 200 and ran.json["last_status"] == "generated" and ran.json["last_report"].endswith(".csv")
    got = client.get(f"/api/reports/schedules/{s['id']}/download")
    assert got.status_code == 200 and got.mimetype == "text/csv"


def test_upgrade_creates_the_schedule_table(app):
    with db.engine.begin() as conn:
        conn.execute(text("DROP TABLE report_schedules"))
        conn.execute(text("DELETE FROM schema_version WHERE version >= 7"))
    assert upgrade(db) == LATEST
    assert "report_schedules" in inspect(db.engine).get_table_names()
