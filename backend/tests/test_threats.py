"""Threat watch: known flaws that start being attacked, the daily list updates
and their settings. Nothing here reaches the network."""
import json
import time
from datetime import datetime, timedelta, timezone

import pytest

from app import notify
from app.models import Asset, Event, Finding, IntelUpdate, Scan, ThreatSeen, db
from app.ops import epss, intel, kev, threats

CVE = "CVE-2026-1111"
OTHER = "CVE-2020-10001"
START = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def kev_bytes(*cves) -> bytes:
    return json.dumps({"catalogVersion": "1", "dateReleased": "2026-12-01T00:00:00.000Z", "vulnerabilities": [
        {"cveID": c, "vulnerabilityName": f"Flaw {c}", "dateAdded": "2026-12-01", "dueDate": "2026-12-22", "knownRansomwareCampaignUse": "Known"}
        for c in ("CVE-1999-0001", *cves)]}).encode()


def epss_bytes(score: float) -> bytes:
    rows = [f"CVE-2020-{10000 + i},0.001,0.05" for i in range(epss.MIN_ROWS)] + [f"{CVE},{score},0.99"]
    return ("#model_version:v1,score_date:2026-12-01T12:00:00Z\ncve,epss,percentile\n" + "\n".join(rows)).encode()


@pytest.fixture(autouse=True)
def clean():
    def wipe():
        for p in (kev.path(), epss.path(), intel.settings_file()):
            p.unlink(missing_ok=True)
        kev.invalidate()
    wipe()
    yield
    wipe()


@pytest.fixture
def sent(monkeypatch):
    out = []
    monkeypatch.setattr(notify, "threats", lambda app, text: out.append(text))
    return out


def scan_of(target, *cves, started=START, status="completed", **fields):
    scan = Scan(target=target, status=status, started_at=started, finished_at=started)
    db.session.add(scan)
    db.session.flush()
    for i, cve in enumerate(cves):
        db.session.add(Finding(scan_id=scan.id, title=f"Flaw {i}", severity="high", scanner="nuclei", cve_ids=json.dumps([cve]),
                               fingerprint=f"fp-{cve}", identity_key=cve, **fields))
    db.session.commit()
    return scan


def test_a_known_flaw_that_starts_being_attacked_is_told_once(app, client, sent):
    scan_of("shop.test", CVE, OTHER)
    kev.write(kev_bytes())
    assert threats.check(app) is None                   # the first look is a baseline
    kev.write(kev_bytes(CVE))
    assert threats.check(app) == f"Flaws found earlier are now being attacked: {CVE} on shop.test"
    assert threats.check(app) is None and len(sent) == 1
    assert "Flaw 0" not in sent[0]                      # no titles leave this computer
    event = Event.query.filter_by(kind="finding", action="threat").one()
    assert "Flaw 0 on shop.test is now being attacked" in event.message and event.ref_type == "finding"
    listed = client.get("/api/threats").json["threats"]
    assert [(t["cve_id"], t["kind"], t["kev"]["known_ransomware_use"]) for t in listed] == [(CVE, "attacked", "Known")]


def test_the_first_list_ever_downloaded_is_not_news(app, sent):
    scan_of("shop.test", CVE)
    assert threats.check(app) is None                   # no list on this computer yet
    kev.write(kev_bytes(CVE))
    assert threats.check(app) is None and sent == [] and threats.recent() == []


def test_a_new_finding_is_not_reported_as_a_known_one(app, sent):
    kev.write(kev_bytes(CVE))
    scan_of("shop.test", CVE)
    assert threats.check(app) is None and sent == []


def test_a_likely_attack_is_told_once_even_when_the_score_wobbles(app, sent):
    scan_of("shop.test", CVE)
    for score, told in ((0.1, 0), (0.6, 1), (0.45, 1), (0.6, 1), (0.1, 1), (0.6, 2)):
        epss.write(epss_bytes(score))
        threats.check(app)
        assert len(sent) == told, score
    assert "now likely to be attacked" in sent[0]


@pytest.mark.parametrize("gone", ["fixed", "false alarm", "newer scan"])
def test_what_is_no_longer_a_weakness_is_left_out(app, client, sent, gone):
    scan_of("shop.test", CVE)
    kev.write(kev_bytes())
    threats.check(app)
    f = Finding.query.one()
    if gone == "fixed":
        f.verify_status = "FIXED"
        db.session.commit()
    elif gone == "false alarm":
        assert client.post("/api/decisions", json={"finding_ids": [f.id], "kind": "false_alarm", "reason": "Test page", "actor": "Ana"}).status_code == 200
    else:
        scan_of("shop.test", started=START + timedelta(days=1))
    kev.write(kev_bytes(CVE))
    assert threats.check(app) is None and sent == [] and ThreatSeen.query.count() == 0


def test_an_accepted_risk_is_still_told_about(app, client, sent):
    scan_of("shop.test", CVE)
    kev.write(kev_bytes())
    threats.check(app)
    until = (datetime.now() + timedelta(days=20)).date().isoformat()
    client.post("/api/decisions", json={"finding_ids": [Finding.query.one().id], "kind": "accepted", "reason": "VPN only", "actor": "Ana", "until": until})
    kev.write(kev_bytes(CVE))
    assert f"{CVE} on shop.test (accepted risk)" in threats.check(app)
    assert client.get("/api/threats").json["threats"][0]["accepted"] is True


def test_a_project_folder_goes_by_its_name(app, sent):
    db.session.add(Asset(name="Billing app", host="D:/work/billing", kind="folder", environment="lab"))
    scan_of("D:/work/billing", CVE)
    kev.write(kev_bytes())
    threats.check(app)
    kev.write(kev_bytes(CVE))
    assert threats.check(app).endswith(f"{CVE} on Billing app") and "D:/" not in sent[0]


def test_old_news_leaves_the_list(app):
    scan_of("shop.test", CVE)
    kev.write(kev_bytes())
    threats.check(app, START)
    kev.write(kev_bytes(CVE))
    threats.check(app, START)
    assert len(threats.recent(START + timedelta(days=29))) == 1 and threats.recent(START + timedelta(days=31)) == []


# ── the daily updates ──────────────────────────────────────────────────
def wait_idle():
    deadline = time.time() + 10
    while time.time() < deadline and (intel.is_running("cisa_kev") or intel.is_running("first_epss")):
        time.sleep(0.02)
    db.session.expire_all()


def test_lists_are_updated_once_a_day_and_changes_in_between_are_told(app, monkeypatch, sent):
    feed = {"kev": kev_bytes()}
    monkeypatch.setattr(kev, "fetch", lambda: feed["kev"])
    monkeypatch.setattr(epss, "fetch", lambda: epss_bytes(0.01))
    now = datetime.now(timezone.utc)
    assert intel.refresh_due(app, now) == ["cisa_kev", "first_epss"]
    wait_idle()
    assert intel.refresh_due(app, now + timedelta(hours=23)) == []
    scan_of("shop.test", CVE)                           # found after the last look, before the list changes
    feed["kev"] = kev_bytes(CVE)
    assert intel.refresh_due(app, now + timedelta(hours=25)) == ["cisa_kev", "first_epss"]
    wait_idle()
    assert sent == [f"Flaws found earlier are now being attacked: {CVE} on shop.test"]


def test_without_a_network_it_waits_and_says_so_once(app, monkeypatch):
    def offline():
        raise kev.FetchError("could not reach CISA")
    monkeypatch.setattr(kev, "fetch", offline)
    monkeypatch.setattr(epss, "fetch", lambda: epss_bytes(0.01))
    now = datetime.now(timezone.utc)
    intel.refresh_due(app, now)
    wait_idle()
    assert intel.refresh_due(app, now + timedelta(hours=1)) == []
    for hours in (7, 14):
        row = IntelUpdate.query.filter_by(source="cisa_kev").order_by(IntelUpdate.started_at.desc()).first()
        row.started_at = row.finished_at = (now + timedelta(hours=hours - 7)).replace(tzinfo=None)
        db.session.commit()
        assert intel.refresh_due(app, now + timedelta(hours=hours)) == ["cisa_kev"]
        wait_idle()
    assert Event.query.filter_by(kind="ops", action="intel_update_failed").count() == 1


def test_automatic_updates_can_be_turned_off(app, client, monkeypatch):
    monkeypatch.setattr(kev, "fetch", lambda: pytest.fail("downloaded although it is off"))
    assert client.get("/api/threats").json["auto_update"] is True
    assert client.put("/api/threats/settings", json={"auto_update": False}).json["auto_update"] is False
    assert intel.refresh_due(app) == [] and client.get("/api/threats").json["auto_update"] is False
    for bad in ({"auto_update": "no"}, {}, {"auto_update": True, "x": 1}, []):
        assert client.put("/api/threats/settings", json=bad).status_code == 400


def test_the_alert_has_its_own_switch(app, monkeypatch):
    out = []
    monkeypatch.setattr(notify, "_send", lambda app, event, text, kind, ref: out.append((event, text)))
    monkeypatch.setattr(notify, "load", lambda: {**notify.DEFAULTS, "enabled": True})
    notify.threats(app, "x")
    monkeypatch.setattr(notify, "load", lambda: {**notify.DEFAULTS, "enabled": True, "threats": False})
    notify.threats(app, "y")
    assert out == [("threats", "VISTA: x")]
