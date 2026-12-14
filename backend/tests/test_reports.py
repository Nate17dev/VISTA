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


# ── HTML, SARIF and report options ───────────────────────────────────
def generate_with(client, scan_id, fmt, **opts):
    resp = client.post(f"/api/scans/{scan_id}/report?format={fmt}", json=opts)
    assert resp.status_code == 200, resp.json
    return resp, client.get(resp.json["download"])


def test_html_report_is_self_contained_and_escaped(client, scan):
    html = generate(client, scan["id"], "html").data.decode()
    assert html.startswith("<!DOCTYPE html>") and "<script" not in html.lower()
    assert "default-src 'none'" in html                       # no external loads, no scripts
    assert "=HYPERLINK(&quot;http://evil&quot;" in html          # scanner text is escaped
    assert "Executive summary" in html and "Timeline" in html


def test_sarif_report_is_valid_2_1_0(client, scan):
    sarif = json.loads(generate(client, scan["id"], "sarif").data)
    assert sarif["version"] == "2.1.0" and sarif["$schema"].endswith("sarif-2.1.0.json")
    results = [r for run in sarif["runs"] for r in run["results"]]
    assert len(results) == 3
    for run in sarif["runs"]:
        rule_ids = {r["id"] for r in run["tool"]["driver"]["rules"]}
        assert all(r["ruleId"] in rule_ids for r in run["results"])
        assert all(r["level"] in ("error", "warning", "note", "none") for r in run["results"])
    high = next(r for r in results if r["properties"]["severity"] == "high")
    assert high["level"] == "error" and high["locations"][0]["physicalLocation"]["artifactLocation"]["uri"]


def test_executive_audience_leaves_out_raw_detail(client, scan):
    resp, body = generate_with(client, scan["id"], "json", audience="executive")
    data = json.loads(body.data)
    assert resp.json["options"]["audience"] == "executive"
    assert "timeline" not in data and "scanners" not in data
    assert data["findings"] and all("evidence" not in f and "description" not in f and "url" not in f for f in data["findings"])
    assert data["executive_summary"]["text"]


def test_sections_can_be_chosen(client, scan):
    _, body = generate_with(client, scan["id"], "json", sections=["findings"])
    data = json.loads(body.data)
    assert "scanners" not in data and "timeline" not in data
    assert all(f["ai_analysis"] is None and f["remediation"] is None and f["verification"] is None for f in data["findings"])
    _, body = generate_with(client, scan["id"], "json", sections="scanners,timeline")
    assert "findings" not in json.loads(body.data)
    # PDF and HTML render without the missing sections
    generate_with(client, scan["id"], "pdf", sections=["timeline"])
    html = generate_with(client, scan["id"], "html", sections=["timeline"])[1].data.decode()
    assert "Findings (" not in html and "Timeline" in html


def test_redaction_replaces_every_host_and_address(client, scan):
    for fmt in ("json", "csv", "html", "sarif"):
        body = generate_with(client, scan["id"], fmt, redact=True)[1].data.decode()
        assert "127.0.0.1" not in body, fmt
        assert "ip-1" in body, fmt
    data = json.loads(generate_with(client, scan["id"], "json", redact=True)[1].data)
    assert data["report"]["redaction"]["applied"] and data["scan"]["target"] in ("ip-1", "host-1")


def test_bad_options_are_refused(client, scan):
    assert client.post(f"/api/scans/{scan['id']}/report?format=json", json={"audience": "board"}).status_code == 400
    assert client.post(f"/api/scans/{scan['id']}/report?format=json", json={"sections": ["memes"]}).status_code == 400


def test_options_are_recorded_in_the_audit_log(client, scan):
    generate_with(client, scan["id"], "pdf", audience="executive", redact=True)
    message = client.get("/api/activity?kind=report").json[0]["message"]
    assert message.startswith("PDF report generated for ") and message.endswith(" · executive, redacted")


def test_redactor_handles_hostnames_urls_and_ipv6():
    from app.reporting.options import Redactor
    r = Redactor()
    r.learn_host("web-01.lab.internal")
    out = r.text("GET https://web-01.lab.internal:8443/login from 10.0.4.21 and fe80::1:2:3; api.lab.internal/x; "
                 "see also web-01.lab.internal again, not web-01.lab.internal.example")
    assert "web-01.lab.internal.example" in out              # a longer, different name is left alone
    assert "lab.internal" not in out.replace("web-01.lab.internal.example", "")
    assert "10.0.4.21" not in out and "fe80::1:2:3" not in out
    assert out.count("host-1") == 2 and "ip-1" in out and "ip-2" in out
    assert "host-2" in out   # api.lab.internal: same domain as a known host


def test_redactor_leaves_times_alone():
    from app.reporting.options import Redactor
    out = Redactor().text("finished at 12:30:45 on 2026-12-14, ::1 and 2001:db8::7 answered")
    assert "12:30:45" in out and "::1" not in out and "2001:db8::7" not in out
