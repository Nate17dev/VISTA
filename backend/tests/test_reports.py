"""Reports: the same data in PDF, JSON and CSV, with unavailable information
stated rather than filled in, and untrusted text escaped."""
import csv
import io
import json

import pytest

from conftest import start_scan, wait_for_scan


@pytest.fixture()
def scan(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + json.dumps({
        "template-id": "formula", "info": {"name": "=HYPERLINK(\"http://evil\",\"click\")", "severity": "low"},
        "matched-at": "http://127.0.0.1/"})
    return wait_for_scan(client, start_scan(client, actor="sam").json["id"])


def generate(client, scan_id, fmt):
    resp = client.post(f"/api/scans/{scan_id}/report?format={fmt}")
    assert resp.status_code == 200, resp.json
    assert resp.json["report"] == f"vista-report-{scan_id}.{fmt}"
    return client.get(resp.json["download"])


def test_json_report_contents(client, scan):
    data = json.loads(generate(client, scan["id"], "json").data)
    assert data["scan"]["id"] == scan["id"] and data["scan"]["permission_confirmed_by"] == "sam"
    assert data["scan"]["authorization_ref"] == "TEST-001"
    assert {s["scanner"] for s in data["scanners"]} == {"nuclei", "nikto", "nmap"}
    assert all("configuration" in s and "version" in s for s in data["scanners"])
    assert data["summary"]["findings"] == len(data["findings"]) == 3
    assert data["summary"]["severity"]["high"] == 1 and data["summary"]["cvss"]["unavailable"] == 2
    tls = next(f for f in data["findings"] if f["scanner"] == "nuclei" and f["severity"] == "high")
    assert tls["cvss"] == {"score": 5.9, "version": "3.1", "vector": "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N",
                           "verified": True, "note": None}
    rdp = next(f for f in data["findings"] if f["scanner"] == "nmap")
    assert rdp["cvss"] is None and rdp["ai_analysis"] is None and rdp["remediation"] is None


def test_report_has_executive_summary_timeline_and_outcomes(client, scan):
    data = json.loads(generate(client, scan["id"], "json").data)
    summary = data["executive_summary"]
    assert "not AI" in summary["source"]
    assert "recorded 3 findings, 1 of them critical or high" in summary["text"] and "core score" in summary["text"]
    assert data["verification_summary"] == {"UNVERIFIED": 3} and data["remediation_summary"] == {}
    actions = [e["action"] for e in data["timeline"]]
    assert actions[0] == "started" and "completed" in actions
    assert data["timeline"] == sorted(data["timeline"], key=lambda e: e["ts"])
    assert data["timeline"][0]["actor"] == "sam"


def test_executive_summary_says_when_scanners_failed(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nikto"] = {"stdout": "", "exit": 2, "stderr": "boom", "structured": None}
    scan = wait_for_scan(client, start_scan(client).json["id"])
    data = json.loads(generate(client, scan["id"], "json").data)
    assert "Not every scanner completed (nikto)" in data["executive_summary"]["text"]


def test_csv_report_escapes_formulas_and_marks_missing_cvss(client, scan):
    rows = list(csv.DictReader(io.StringIO(generate(client, scan["id"], "csv").get_data(as_text=True))))
    assert len(rows) == 3
    formula = next(r for r in rows if "HYPERLINK" in r["title"])
    assert formula["title"].startswith("'=")          # not evaluated by a spreadsheet
    assert formula["cvss_score"] == "CVSS unavailable"


def test_pdf_report_survives_markup(client, scan):
    download = generate(client, scan["id"], "pdf")
    assert download.data[:4] == b"%PDF" and download.mimetype == "application/pdf"


def test_report_rules(client, scan, fake_scanners):
    assert client.post(f"/api/scans/{scan['id']}/report?format=docx").status_code == 400
    assert client.get(f"/api/scans/{scan['id']}/report/download?format=csv").status_code == 404   # not generated yet
    assert client.post("/api/scans/nope/report").status_code == 404
    fake_scanners.outputs["nuclei"]["block"] = True
    running = start_scan(client, scanners=["nuclei"]).json
    try:
        assert client.post(f"/api/scans/{running['id']}/report").status_code == 409
    finally:
        client.delete(f"/api/scans/{running['id']}")
        wait_for_scan(client, running["id"])


def test_generation_and_export_are_audited(client, scan):
    generate(client, scan["id"], "json")
    assert client.post(f"/api/scans/{scan['id']}/report/exported", json={"format": "json", "actor": "sam"}).status_code == 200
    assert client.post(f"/api/scans/{scan['id']}/report/exported", json={}).status_code == 400
    events = client.get("/api/activity?kind=report").json
    assert [e["action"] for e in events] == ["exported", "generated"] and events[0]["actor"] == "sam"
