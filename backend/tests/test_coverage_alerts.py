"""Blind spot alerts: once per change, never on a guess."""
import json
import time
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest

from app import config as app_config, notify
from app.models import Asset, CoverageSeen, Event, Scan, ScanJob, db
from app.scanning import coverage_alerts as alerts
from conftest import start_scan, wait_for_scan

NOW = datetime(2026, 12, 26, 12, 0, tzinfo=timezone.utc)


@pytest.fixture(autouse=True)
def sent(monkeypatch):
    out = []
    monkeypatch.setenv(notify.URL_VARIABLE, "https://hooks.example.com/x")
    monkeypatch.setattr(notify, "_spawn", lambda work: work())
    monkeypatch.setattr(notify.requests, "post", lambda url, json=None, **kw: out.append(json) or SimpleNamespace(status_code=204))
    path = app_config.CONFIG_DIR / "notify.json"
    path.unlink(missing_ok=True)
    notify.save({"enabled": True})
    yield out
    path.unlink(missing_ok=True)


def asset(host="shop.test", age=1, **extra):
    row = Asset(**{"host": host, "name": f"Name of {host}", "authorized": True, "authorization_ref": "T", "created_at": NOW - timedelta(days=age), **extra})
    db.session.add(row)
    db.session.commit()
    return row


def scanned(to, scanner="nuclei", days=0, status="completed", target=None, config=None, ports=None, session="completed"):
    when = NOW - timedelta(days=days)
    scan = Scan(asset_id=to.id, target=to.host, status=session, started_at=when, finished_at=when)
    db.session.add(scan)
    db.session.flush()
    db.session.add(ScanJob(scan_id=scan.id, scanner=scanner, status=status, target=target or to.host, config=json.dumps(config or {}),
                           parse_notes=json.dumps({"open_ports": [{"port": p, "service": s} for p, s in ports]}) if ports is not None else None,
                           started_at=when, finished_at=when))
    db.session.commit()
    return scan


def check(app, days=0, scan=None):
    return alerts.check(app, scan, NOW + timedelta(days=days))


# ── overdue ──────────────────────────────────────────────────────────
def test_an_area_passing_thirty_days_is_reported_once(app, sent):
    scanned(asset())
    assert check(app) is None and check(app, 29) is None
    assert check(app, 30) == "New blind spots on shop.test (not scanned for 30 days: Known vulnerabilities)"
    assert check(app, 31) is None and check(app, 60) is None
    assert [m["event"] for m in sent] == ["blind_spots"] and Event.query.filter_by(action="blind_spots").count() == 1


def test_scanning_again_starts_the_count_over(app):
    a = asset()
    scanned(a, days=40)
    assert check(app)
    scanned(a)
    assert check(app) is None
    assert "not scanned for 30 days" in check(app, 30)


def test_an_asset_nobody_ever_scanned(app):
    a = asset(age=5)
    assert check(app) is None
    assert "no usable scan in the 30 days since it was added" in check(app, 25)
    assert check(app, 26) is None
    scanned(a, days=-27, status="failed")
    assert check(app, 27) is None


def test_the_first_look_reports_only_what_is_overdue(app):
    scanned(asset("old.test"), days=45)
    scanned(asset("new.test"), "zap")            # partial: a baseline scan
    text = check(app)
    assert "old.test" in text and "new.test" not in text


def test_many_assets_make_one_message(app, sent):
    for n in range(8):
        scanned(asset(f"h{n}.test"), days=40)
    assert check(app).endswith(" and 3 more") and len(sent) == 1


# ── gaps ─────────────────────────────────────────────────────────────
def test_a_scan_that_covers_less_is_reported(app):
    a = asset()
    scanned(a, "zap", days=29, config={"mode": "active"})
    assert check(app) is None
    scanned(a, "zap", config={"mode": "baseline"})
    assert check(app) is None                      # the thorough scan still counts
    assert check(app, 1) == "New blind spots on shop.test (now only partly checked: Web application)"
    assert check(app, 2) is None


def test_a_new_web_server_nobody_tested(app):
    a = asset()
    scanned(a, "nmap", days=3, ports=[(80, "http")])
    scanned(a, "zap", days=2, target="http://shop.test/", config={"mode": "active"})
    assert check(app) is None
    scan = scanned(a, "nmap", ports=[(80, "http"), (8080, "http-proxy")])
    text = check(app, scan=scan)
    assert "untested web server on port 8080" in text and "port 80 " not in text
    assert Event.query.filter_by(action="blind_spots").one().ref_id == scan.id
    assert check(app) is None


def test_a_first_scan_is_progress_not_a_gap(app):
    a = asset()
    assert check(app) is None
    scanned(a, "nmap", ports=[(80, "http")])
    assert check(app) is None
    scanned(a, "zap", target="http://shop.test/")
    assert check(app) is None


def test_an_old_nmap_run_does_not_repeat_its_ports(app):
    a = asset()
    scanned(a, "nmap", ports=[(8080, "http")])
    assert check(app) is None
    assert "untested" not in check(app, 30)
    scanned(a, "nmap", days=-31, ports=[(8080, "http")])
    assert check(app, 31) is None


# ── who is left out ──────────────────────────────────────────────────
def test_unauthorized_and_busy_assets_wait(app):
    scanned(asset("no.test", authorized=False), days=40)
    busy = asset("busy.test")
    scanned(busy, days=40)
    running = scanned(busy, status="running", session="running")
    assert check(app) is None
    running.status = "failed"
    db.session.commit()
    assert "busy.test" in check(app)


def test_a_folder_path_never_leaves(app, sent):
    scanned(asset("D:/work/secret-client/app", kind="folder", name="App"), "trivy", days=40)
    assert "App (" in check(app)
    assert "secret-client" not in json.dumps(sent)


def test_a_removed_asset_is_forgotten_and_damage_is_survived(app):
    a = asset()
    scanned(a)
    check(app)
    db.session.get(CoverageSeen, a.id).seen = "{broken"
    db.session.commit()
    assert check(app) is None
    db.session.add(CoverageSeen(asset_id="gone", seen="{}"))
    db.session.commit()
    check(app)
    assert db.session.get(CoverageSeen, "gone") is None


# ── settings ─────────────────────────────────────────────────────────
def test_switched_off_it_stays_in_the_activity_log(app, sent):
    notify.save({"blind_spots": False})
    scanned(asset(), days=40)
    assert check(app) and not sent and Event.query.filter_by(action="blind_spots").count() == 1


def test_older_settings_never_agreed_to_send_it():
    assert notify.DEFAULTS["blind_spots"] is True
    (app_config.CONFIG_DIR / "notify.json").write_text(json.dumps({"enabled": True, "reports": True}), encoding="utf-8")
    assert notify.load()["blind_spots"] is False


# ── after a real scan ────────────────────────────────────────────────
def test_every_finished_scan_is_compared(client, authorized_asset, fake_scanners, monkeypatch):
    calls = []
    monkeypatch.setattr(alerts, "check", lambda app, scan=None, now=None: calls.append(scan.id))
    scan_id = start_scan(client, scanners=["nuclei"]).json["id"]
    wait_for_scan(client, scan_id)
    deadline = time.time() + 5                    # it runs just after the scan is marked finished
    while not calls and time.time() < deadline:
        time.sleep(0.02)
    assert calls == [scan_id]


def test_a_failing_check_does_not_break_the_scan(client, authorized_asset, fake_scanners, monkeypatch):
    monkeypatch.setattr(alerts, "check", lambda *a, **k: 1 / 0)
    assert wait_for_scan(client, start_scan(client, scanners=["nuclei"]).json["id"])["status"] == "completed"
