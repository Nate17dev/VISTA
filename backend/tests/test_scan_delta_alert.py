"""New-finding alerts on scan completion, and the shared delta computation."""
import json

from app.scanning import delta

from conftest import start_scan, wait_for_scan


NEW_FINDING = json.dumps({"template-id": "new-cve", "info": {"name": "Newly introduced issue", "severity": "high"},
                          "matched-at": "http://127.0.0.1/new"})


def _scan_events(client):
    return [e for e in client.get("/api/activity?kind=scan").json if e["action"] == "new_findings"]


# ── pure helpers ─────────────────────────────────────────────────────
def test_alert_message_orders_severities_worst_first():
    d = {"counts": {"new": 3}, "new": [{"severity": "low"}, {"severity": "critical"}, {"severity": "low"}]}
    msg = delta.alert_message(d, "example.com")
    assert msg == "3 new findings on example.com since the previous scan (1 critical, 2 low)"


def test_alert_message_singular():
    d = {"counts": {"new": 1}, "new": [{"severity": "high"}]}
    assert delta.alert_message(d, "host").startswith("1 new finding on host")


# ── integration: baseline vs re-scan ─────────────────────────────────
def test_baseline_scan_raises_no_alert(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client).json["id"])
    d = client.get(f"/api/scans/{scan['id']}/delta").json
    assert d["baseline"] is True and d["counts"]["fixed"] == 0
    assert _scan_events(client) == []


def test_rescan_with_a_new_finding_alerts(client, authorized_asset, fake_scanners):
    wait_for_scan(client, start_scan(client).json["id"])          # baseline
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + NEW_FINDING
    second = wait_for_scan(client, start_scan(client).json["id"])  # re-scan with one extra finding

    d = client.get(f"/api/scans/{second['id']}/delta").json
    assert d["baseline"] is False
    assert "Newly introduced issue" in [f["title"] for f in d["new"]]
    assert d["counts"]["new"] == 1 and d["counts"]["unchanged"] >= 1

    alerts = _scan_events(client)
    assert len(alerts) == 1
    assert alerts[0]["ref_id"] == second["id"]
    assert "1 new finding on" in alerts[0]["message"] and "1 high" in alerts[0]["message"]


def test_rescan_with_nothing_new_raises_no_alert(client, authorized_asset, fake_scanners):
    wait_for_scan(client, start_scan(client).json["id"])          # baseline
    wait_for_scan(client, start_scan(client).json["id"])          # identical re-scan
    assert _scan_events(client) == []
