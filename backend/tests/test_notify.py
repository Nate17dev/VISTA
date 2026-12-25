"""Webhook notifications: settings, what is sent and when, and no URL leaks.
requests.post is always faked - nothing here touches the network."""
import json
import time
from types import SimpleNamespace

import pytest
import requests

from app import config as app_config, notify
from app.models import Event, db
from app.reporting import schedules
from conftest import start_scan, wait_for_scan

SECRET = "T000-very-secret-path"
URL = f"https://hooks.example.com/{SECRET}"
API = "/api/settings/notifications"


@pytest.fixture(autouse=True)
def hook(monkeypatch):
    """A configured webhook, sent to synchronously; `sent` records each post."""
    state = SimpleNamespace(sent=[], status=204, error=None)

    def post(url, json=None, timeout=None, allow_redirects=True):
        state.sent.append({"url": url, "json": json, "timeout": timeout, "redirects": allow_redirects})
        if state.error:
            raise state.error
        return SimpleNamespace(status_code=state.status)
    monkeypatch.setenv(notify.URL_VARIABLE, URL)
    monkeypatch.setattr(notify.requests, "post", post)
    monkeypatch.setattr(notify, "_spawn", lambda work: work())
    path = app_config.CONFIG_DIR / "notify.json"
    path.unlink(missing_ok=True)
    yield state
    path.unlink(missing_ok=True)


def _event(action):
    """The one audit entry with this action; it is written by another thread
    just after the scan is marked finished."""
    deadline = time.time() + 5
    while time.time() < deadline:
        db.session.rollback()   # drop the old snapshot
        if row := Event.query.filter_by(action=action).one_or_none():
            return row
        time.sleep(0.05)
    raise AssertionError(f"no {action} entry")


def _rescan(client, fake_scanners, severity="high"):
    """A baseline scan, then one with a new finding."""
    wait_for_scan(client, start_scan(client, scanners=["nuclei"]).json["id"])
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + json.dumps({
        "template-id": "new-cve", "info": {"name": "<!channel> injected title", "severity": severity},
        "matched-at": "http://127.0.0.1/new"})
    return wait_for_scan(client, start_scan(client, scanners=["nuclei"]).json["id"])


# ── settings ─────────────────────────────────────────────────────────
def test_off_by_default_and_the_url_is_never_returned(client):
    resp = client.get(API)
    assert resp.json["settings"]["enabled"] is False and resp.json["webhook"]["configured"] is True
    assert SECRET not in resp.get_data(as_text=True)


@pytest.mark.parametrize("patch", [
    {"url": URL}, {"enabled": "yes"}, {"min_severity": "unclassified"}, {"min_severity": []}, [],
])
def test_bad_settings_are_rejected(client, patch):
    assert client.put(API, json=patch).status_code == 400


@pytest.mark.parametrize("url", ["", "http://hooks.example.com/x", "https://u:p@example.com/x", "file:///c:/x", "https://[bad"])
def test_cannot_be_enabled_without_a_usable_url(client, monkeypatch, url):
    monkeypatch.setenv(notify.URL_VARIABLE, url)
    assert client.put(API, json={"enabled": True}).status_code == 400
    assert client.get(API).json["webhook"]["configured"] is False


# ── payloads ─────────────────────────────────────────────────────────
def test_payload_matches_the_service():
    assert notify._body("https://hooks.slack.com/x", "e", "<!channel> & co") == {"text": "&lt;!channel&gt; &amp; co"}
    assert notify._body("https://discord.com/api/webhooks/x", "e", "@everyone") == {
        "content": "@everyone", "allowed_mentions": {"parse": []}}
    assert notify._body(URL, "report", "hi") == {"source": "vista", "event": "report", "text": "hi"}


# ── test message and failures ────────────────────────────────────────
def test_test_message(client, hook):
    assert client.post(f"{API}/test", json={}).status_code == 200
    assert hook.sent[0]["url"] == URL and hook.sent[0]["redirects"] is False and hook.sent[0]["timeout"]


@pytest.mark.parametrize("status, error", [
    (404, None), (302, None),
    (204, requests.ConnectionError(f"cannot reach {URL}")),
    (204, requests.Timeout(f"timeout {URL}")),
])
def test_failure_is_reported_without_the_url(client, hook, caplog, status, error):
    hook.status, hook.error = status, error
    resp = client.post(f"{API}/test", json={})
    assert resp.status_code == 502 and resp.json["error"]
    activity = client.get("/api/activity").get_data(as_text=True)
    assert "Webhook test failed" in activity
    assert SECRET not in resp.get_data(as_text=True) + activity + caplog.text


# ── new findings ─────────────────────────────────────────────────────
def test_new_findings_are_sent_after_a_rescan(client, authorized_asset, fake_scanners, hook):
    notify.save({"enabled": True})
    _rescan(client, fake_scanners)
    assert len(hook.sent) == 1        # not for the baseline scan
    body = hook.sent[0]["json"]
    assert body["event"] == "new_findings" and "1 new finding on 127.0.0.1" in body["text"]
    assert "injected title" not in body["text"]
    assert _event("notified")


@pytest.mark.parametrize("settings", [
    {"enabled": False}, {"enabled": True, "new_findings": False}, {"enabled": True, "min_severity": "critical"},
])
def test_not_sent_when_switched_off_or_below_the_threshold(client, authorized_asset, fake_scanners, hook, settings):
    notify.save(settings)
    _rescan(client, fake_scanners)
    assert hook.sent == []


def test_a_broken_webhook_does_not_affect_the_scan(client, authorized_asset, fake_scanners, hook):
    notify.save({"enabled": True})
    hook.error = RuntimeError(f"boom {URL}")
    assert _rescan(client, fake_scanners)["status"] == "completed"
    assert SECRET not in _event("notify_failed").message


# ── scheduled reports ────────────────────────────────────────────────
def _schedule(asset):
    from app.models import ReportSchedule, db
    row = ReportSchedule(name="Weekly", asset_id=asset.id, cadence="daily", hour=8, format="json", options="{}")
    db.session.add(row)
    db.session.commit()
    return row


def test_scheduled_report_is_announced(app, client, authorized_asset, fake_scanners, hook):
    notify.save({"enabled": True})
    row = _schedule(authorized_asset)
    schedules.run(app, row)
    assert row.last_status == "skipped" and hook.sent == []
    wait_for_scan(client, start_scan(client, scanners=["nmap"]).json["id"])
    schedules.run(app, row)
    assert row.last_status == "generated"
    assert [s["json"]["event"] for s in hook.sent] == ["report"] and row.last_report in hook.sent[0]["json"]["text"]


def test_failed_report_is_announced_without_its_error(app, client, authorized_asset, fake_scanners, hook, monkeypatch):
    notify.save({"enabled": True})
    wait_for_scan(client, start_scan(client, scanners=["nmap"]).json["id"])

    def broken(*args):
        raise OSError("C:\\private\\path")
    monkeypatch.setattr(schedules, "render", broken)
    schedules.run(app, _schedule(authorized_asset))
    assert "failed" in hook.sent[0]["json"]["text"] and "private" not in hook.sent[0]["json"]["text"]
