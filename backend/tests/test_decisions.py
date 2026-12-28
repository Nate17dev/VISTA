"""Accepted risks and false alarms: they carry over, end when they should, and
never hide something that got worse."""
import csv
import io
import json
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest

from app import config as app_config, decisions, notify
from app.ai.service import workspace_summary
from app.models import Asset, Event, Finding, FindingDecision, Scan, ScanJob, db
from app.reporting import builder, formats, gate
from app.scanning import jobs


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


def scan_of(target="shop.test", *found, hours=0):
    """A finished scan, taken through the real end-of-scan code. found: (title, severity)."""
    asset = Asset.query.filter_by(host=target).first()
    if asset is None:
        asset = Asset(host=target, name=target, authorized=True, authorization_ref="T")
        db.session.add(asset)
        db.session.flush()
    scan = Scan(asset_id=asset.id, target=target, status="running", started_at=datetime.now(timezone.utc) + timedelta(hours=hours))
    db.session.add(scan)
    db.session.flush()
    job = ScanJob(scan_id=scan.id, scanner="nuclei", status="completed", target=target)
    db.session.add(job)
    db.session.flush()
    for title, severity in found:
        db.session.add(Finding(scan_id=scan.id, job_id=job.id, identity_key=title, fingerprint=f"fp-{title}", scanner="nuclei", sources="nuclei",
                               title=title, severity=severity, port=443))
    db.session.commit()
    jobs.finalize_session(scan.id)
    return scan


def ids(scan, *titles):
    return [f.id for f in scan.findings if not titles or f.title in titles]


def day(n):
    return (datetime.now().date() + timedelta(days=n)).isoformat()


def accept(client, finding_ids, until=30, **extra):
    return client.post("/api/decisions", json={"finding_ids": finding_ids, "kind": "accepted", "reason": "Behind the VPN", "actor": "Asha", "until": day(until), **extra})


def false_alarm(client, finding_ids):
    return client.post("/api/decisions", json={"finding_ids": finding_ids, "kind": "false_alarm", "reason": "Test page", "actor": "Asha"})


def decided(client):
    return {(f["scan_id"], f["title"]): (f["decision"] or {}).get("kind") for f in client.get("/api/findings").json}


# ── deciding ─────────────────────────────────────────────────────────
def test_a_decision_carries_over_to_the_next_scan_of_that_target_only(client):
    first, other = scan_of("shop.test", ("A", "high"), ("B", "low")), scan_of("other.test", ("A", "high"))
    answer = accept(client, ids(first, "A"))
    assert answer.status_code == 200 and answer.json[0]["decision"]["decided_by"] == "Asha"
    second = scan_of("shop.test", ("A", "high"), hours=1)
    assert decided(client) == {(first.id, "A"): "accepted", (first.id, "B"): None, (other.id, "A"): None, (second.id, "A"): "accepted"}


def test_what_is_refused(client):
    scan = scan_of("shop.test", ("A", "high"))
    one = ids(scan)
    for body, words in (({"until": None}, "end date"), ({"until": day(-1)}, "between today"), ({"until": day(400)}, "one year"), ({"until": "2026-13-40"}, "end date"),
                        ({"reason": "  "}, "reason is required"), ({"reason": "x" * 501}, "at most 500"), ({"actor": None}, "who decided"), ({"kind": "maybe"}, "kind"),
                        ({"finding_ids": []}, "finding_ids"), ({"finding_ids": ["a"] * 201}, "at most 200")):
        r = client.post("/api/decisions", json={
            "finding_ids": one, "kind": "accepted", "reason": "R", "actor": "A", "until": day(5), **body})
        assert r.status_code == 400 and words in r.json["error"], (body, r.json)
    assert accept(client, [*one, "missing"]).status_code == 404
    assert client.post("/api/decisions", data="x").status_code == 400
    assert FindingDecision.query.count() == 0


def test_an_accepted_risk_still_counts_in_the_score_and_a_false_alarm_does_not(client):
    scan = scan_of("shop.test", ("A", "high"), ("B", "low"))
    assert scan.core_score == 71
    accept(client, ids(scan, "A"))
    assert scan.core_score == 71
    false_alarm(client, ids(scan, "A"))                       # replaces it
    assert scan.core_score == 96
    assert scan_of("shop.test", ("A", "high"), ("B", "low"), hours=1).core_score == 96
    client.post("/api/decisions/withdraw", json={"finding_ids": ids(scan, "A"), "actor": "Ravi"})
    assert [s.core_score for s in Scan.query] == [71, 71]
    history = client.get(f"/api/findings/{ids(scan, 'A')[0]}").json["decision_history"]
    assert [(h["kind"], h["end_reason"], h["ended_by"]) for h in history] == [("false_alarm", "withdrawn", "Ravi"), ("accepted", "replaced", "Asha")]


# ── ending ───────────────────────────────────────────────────────────
def test_it_ends_after_its_last_day_and_says_so_once(app, client, sent):
    scan = scan_of("shop.test", ("Secret title", "high"))
    accept(client, ids(scan), until=0)
    row = FindingDecision.query.one()
    assert decisions.last_day(row) == day(0)
    before, after = row.expires_at.replace(tzinfo=timezone.utc) - timedelta(minutes=1), row.expires_at.replace(tzinfo=timezone.utc) + timedelta(minutes=1)
    assert decisions.expire(app, before) is None and decisions.current(before)
    assert not decisions.current(after)                       # open at once, even before the scheduler runs
    assert decisions.expire(app, after) == "1 decided finding is open again on shop.test"
    assert decisions.expire(app, after) is None
    assert [m["event"] for m in sent] == ["accepted_risks"] and "Secret" not in json.dumps(sent)
    event = Event.query.filter_by(action="reopened").one()
    assert "end date has passed" in event.message and event.level == "warning" and event.ref_id == ids(scan)[0]


def test_a_finding_that_got_worse_opens_again(client, sent):
    first = scan_of("shop.test", ("A", "medium"), ("B", "low"))
    false_alarm(client, ids(first, "A"))
    accept(client, ids(first, "B"))
    assert first.core_score == 96
    second = scan_of("shop.test", ("A", "critical"), ("B", "low"), hours=1)
    assert decided(client)[(second.id, "A")] is None and decided(client)[(second.id, "B")] == "accepted"
    assert second.core_score == 56 and first.core_score == 86
    assert "now critical, it was medium" in Event.query.filter_by(action="reopened").one().message
    assert [m["event"] for m in sent] == ["accepted_risks"]
    third = scan_of("shop.test", ("A", "medium"), hours=2)     # and it stays open: someone has to decide again
    assert decided(client)[(third.id, "A")] is None and len(sent) == 1


def test_a_less_severe_result_keeps_the_decision(client):
    accept(client, ids(scan_of("shop.test", ("A", "high"))))
    second = scan_of("shop.test", ("A", "low"), hours=1)
    assert decided(client)[(second.id, "A")] == "accepted"


def test_a_decided_finding_that_returns_is_not_news(client, sent):
    accept(client, ids(scan_of("shop.test", ("A", "high"))))
    scan_of("shop.test", hours=1)
    scan_of("shop.test", ("A", "high"), hours=2)
    assert not sent
    scan_of("shop.test", ("A", "high"), ("C", "high"), hours=3)
    assert [m["event"] for m in sent] == ["new_findings"] and "1 new finding" in sent[0]["text"]


def test_findings_from_before_fingerprints(client):
    scan = scan_of("shop.test", ("A", "high"))
    Finding.query.update({"fingerprint": None})
    db.session.commit()
    accept(client, ids(scan))
    assert decided(client)[(scan.id, "A")] == "accepted"
    assert decisions._latest_id(FindingDecision.query.one()) == ids(scan)[0]


def test_the_alert_can_be_switched_off_and_old_settings_never_agreed_to_it(app, client, sent):
    accept(client, ids(scan_of("shop.test", ("A", "high"))), until=0)
    notify.save({"accepted_risks": False})
    assert decisions.expire(app, datetime.now(timezone.utc) + timedelta(days=2)) and not sent
    (app_config.CONFIG_DIR / "notify.json").write_text('{"enabled": true}', encoding="utf-8")
    assert notify.load()["accepted_risks"] is False


# ── where it shows ───────────────────────────────────────────────────
@pytest.fixture()
def report(client):
    scan = scan_of("shop.test", ("A", "critical"), ("B", "high"), ("C", "high"))
    accept(client, ids(scan, "A"), until=9, reason="Vendor <b>patch</b> due")
    false_alarm(client, ids(scan, "B"))
    return builder.build(scan)


def test_reports_state_every_decision_and_who_made_it(report):
    assert [(d["title"], d["label"], d["until"]) for d in report["decisions"]] == [("A", "Accepted risk", day(9)), ("B", "False alarm", None)]
    text = report["executive_summary"]["text"]
    assert "1 finding is an accepted risk" in text and "1 finding was marked as a false alarm" in text and "Most urgent: C (high)." in text
    assert [f["title"] for f in report["top_fixes"]["fixes"]] == ["C"]
    assert report["top_fixes"]["score_now"] == report["scan"]["core_score"] == 35
    html = formats.to_html(report)
    assert "Accepted risks and false alarms</h2>" in html and "&lt;b&gt;patch" in html and "<b>patch" not in html
    rows = list(csv.DictReader(io.StringIO(builder.to_csv(report))))
    assert [(r["decision"], r["decided_by"], r["decision_until"]) for r in rows] == [("Accepted risk", "Asha", day(9)), ("False alarm", "Asha", ""), ("", "", "")]
    results = json.loads(formats.to_sarif(report))["runs"][0]["results"]
    assert [bool(r.get("suppressions")) for r in results] == [True, True, False]


def test_every_format_and_the_executive_report_carry_them(client, report):
    for fmt in ("pdf", "html", "json"):
        made = client.post(f"/api/scans/{report['scan']['id']}/report?format={fmt}", json={"audience": "executive", "redact": True})
        assert made.status_code == 200, made.json
        body = client.get(made.json["download"]).data
        assert body.startswith(b"%PDF") if fmt == "pdf" else b"Vendor" in body and b"shop.test" not in body


def test_the_ci_gate_does_not_fail_on_a_decided_finding(report):
    assert gate.evaluate(report, "critical")["exceeded"] is False
    result = gate.evaluate(report, "high")
    assert result["matched"] == 1 and "Not counted: 2 accepted risks or false alarms." in gate.summary_line(result)


def test_the_assistant_is_told_apart_and_not_given_the_reason(report):
    summary = workspace_summary()
    assert [f["title"] for f in summary["top_open_findings"]] == ["C"] and len(summary["accepted_risks_and_false_alarms"]) == 2
    assert "Vendor" not in json.dumps(summary)
