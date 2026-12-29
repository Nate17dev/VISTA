import csv
import io
import json

import pytest
from app.analysis import standards
from app.models import Asset, Finding, FindingDecision, Scan, db


def ids(**kw):
    f = {"scanner": "zap", "cwe_ids": [], "cve_ids": [], "tags": [], "identity_key": None, "title": "", **kw}
    return standards.links(**{k: f[k] for k in ("scanner", "cwe_ids", "cve_ids", "tags", "identity_key", "title")})


def test_the_owasp_lists_are_complete():
    """How many weakness types each official page lists."""
    assert [len(set(c)) for _, _, c in standards.OWASP.values()] == [40, 16, 6, 32, 37, 39, 36, 14, 5, 24]
    assert [len(c) for _, _, c in standards.OWASP.values()] == [40, 16, 6, 32, 37, 39, 36, 14, 5, 24]
    assert all(slug.startswith(f"{o}_2025-") for o, (_, slug, _) in standards.OWASP.items())


@pytest.mark.parametrize("finding, owasp, pci", [
    ({"cwe_ids": ["CWE-89"]}, ["A05"], ["6.2.4"]),
    ({"cwe_ids": ["CWE-22"]}, ["A01"], ["6.2.4"]),
    ({"cwe_ids": ["CWE-693"]}, ["A06"], []),
    ({"cwe_ids": ["CWE-614"]}, ["A02"], ["2.2.6"]),
    ({"cwe_ids": ["CWE-1392"]}, ["A07"], ["2.2.2"]),
    ({"cwe_ids": ["CWE-264"]}, [], []),                                   # OWASP does not list it, so it is not guessed
    ({"cwe_ids": ["junk", "CWE-", None]}, [], []),
    ({}, [], []),
    ({"cwe_ids": ["CWE-200"]}, ["A01"], []),                              # left readable, not an attack on the code
    ({"cwe_ids": ["CWE-264"], "title": "Cross-Domain Misconfiguration"}, ["A02"], ["2.2.6"]),
    ({"scanner": "nikto", "title": r"Retrieved access-control-allow-origin header: \*."}, ["A02"], ["2.2.6"]),
    ({"scanner": "nikto", "title": "Retrieved access-control-allow-origin header: https://a.example."}, [], []),
    ({"scanner": "nikto", "title": "Suggested security header missing: content-security-policy."}, ["A06"], []),
    ({"scanner": "nuclei", "title": "Exposed .git directory discloses application source code"}, ["A01"], []),
    ({"cwe_ids": ["CWE-89"], "title": "security header missing"}, ["A05"], ["6.2.4"]),   # the scanner's own type wins
    ({"scanner": "trivy", "tags": ["dependency"], "cwe_ids": ["CWE-89"], "cve_ids": ["CVE-1"]}, ["A03"], ["6.3.3"]),
    ({"scanner": "trivy", "tags": ["setting"]}, ["A02"], ["2.2.6"]),
    ({"scanner": "trivy", "tags": ["secret"], "cwe_ids": ["CWE-798"]}, ["A07"], []),
    ({"scanner": "nuclei", "cwe_ids": ["CWE-502"], "cve_ids": ["CVE-1"]}, ["A03", "A08"], ["6.3.3"]),
    ({"scanner": "testssl", "cve_ids": ["CVE-2014-3566"]}, ["A04"], ["4.2.1"]),
    ({"scanner": "testssl", "cwe_ids": ["CWE-295"]}, ["A07"], ["4.2.1"]),
    ({"scanner": "nmap", "identity_key": "exposure:mysql:3306"}, ["A02"], ["2.2.4"]),
    ({"scanner": "nmap", "identity_key": "exposure:telnet:23"}, ["A02"], ["2.2.4", "2.2.7"]),
])
def test_links(finding, owasp, pci):
    assert ids(**finding) == (owasp, pci)


@pytest.fixture()
def scan(app):
    asset = Asset(host="shop.example.com", name="shop", authorized=True)
    db.session.add(asset)
    db.session.flush()
    row = Scan(asset_id=asset.id, target="shop.example.com", status="completed")
    db.session.add(row)
    db.session.flush()
    def add(title, severity, cwe=None, score=None, **kw):
        f = Finding(scan_id=row.id, title=title, severity=severity, scanner=kw.pop("scanner", "zap"), identity_key=kw.pop("key", title),
                    cwe_ids=json.dumps([cwe]) if cwe else None, cvss_score=score, host="shop.example.com", **kw)
        db.session.add(f)
        db.session.flush()
        return f
    add("SQL Injection", "high", "CWE-89", 8.8)
    add("Another injection", "medium", "CWE-79", 5.4)
    add("Comments", "info", "CWE-615")
    add("Something odd", "low")
    db.session.commit()
    row.add = add
    return row


def report(client, scan_id, fmt, **options):
    resp = client.post(f"/api/scans/{scan_id}/report?format={fmt}", json=options)
    assert resp.status_code == 200, resp.json
    return client.get(resp.json["download"]).data


def test_the_section_counts_and_does_not_promise(client, scan):
    s = json.loads(report(client, scan.id, "json"))["standards"]
    rows = {r["id"]: r for r in s["owasp"]}
    assert len(rows) == 10 and (rows["A05:2025"]["findings"], rows["A05:2025"]["worst"]) == (2, "high")
    assert rows["A01:2025"]["findings"] == 0                               # informational results do not count
    assert (s["counted"], s["linked"], s["asv"]) == (3, 2, 2)
    assert "not a compliance result" in s["note"].replace("\n", " ") and "not a pass" in s["note"]
    assert "2 of 3 findings are linked" in standards.footer(s) and "11.3.2" in standards.footer(s)


def test_a_false_alarm_does_not_count(client, scan):
    f = Finding.query.filter_by(title="SQL Injection").one()
    assert client.post("/api/decisions", json={"finding_ids": [f.id], "kind": "false_alarm", "reason": "checked by hand", "actor": "Mia"}).status_code < 300
    assert FindingDecision.query.count() == 1
    rows = {r["id"]: r for r in json.loads(report(client, scan.id, "json"))["standards"]["owasp"]}
    assert (rows["A05:2025"]["findings"], rows["A05:2025"]["worst"]) == (1, "medium")


@pytest.mark.parametrize("audience", ["technical", "executive"])
def test_every_format_carries_it(client, scan, audience):
    page = report(client, scan.id, "html", audience=audience).decode()
    assert "Security standards" in page and "A05:2025" in page and "None found" in page and "OWASP A05:2025 Injection; PCI DSS 6.2.4" in page
    assert report(client, scan.id, "pdf", audience=audience)[:4] == b"%PDF"
    row = next(r for r in csv.DictReader(io.StringIO(report(client, scan.id, "csv", audience=audience).decode())) if r["title"] == "SQL Injection")
    assert (row["owasp_top_10"], row["pci_dss"]) == ("A05:2025", "6.2.4")
    assert "OWASP A05:2025" in report(client, scan.id, "sarif", audience=audience).decode()


def test_it_can_be_left_out(client, scan):
    data = json.loads(report(client, scan.id, "json", sections=["findings"]))
    assert "standards" not in data and "standards" not in data["findings"][0]
    page = report(client, scan.id, "html", sections=["findings"]).decode()
    assert "OWASP" not in page
    assert client.get("/api/findings").get_json()[0]["standards"] is not None
