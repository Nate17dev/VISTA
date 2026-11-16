from app.scanning.correlator import correlate, service_exposure_findings
from app.scanning.diagnoses import generate_diagnosis


def test_nikto_and_nuclei_header_findings_merge():
    raw = [
        {
            "identity_key": "nikto:missing x-frame-options header",
            "title": "Missing X-Frame-Options header",
            "severity": "low",
            "port": 80,
            "source": "nikto",
            "description": "The X-Frame-Options header is not set.",
        },
        {
            "identity_key": "nuclei:missing-header:x-frame-options",
            "title": "X-Frame-Options header missing",
            "severity": "info",
            "port": 80,
            "source": "nuclei",
            "description": "X-Frame-Options header is missing on response.",
        },
    ]
    merged = correlate(raw)
    assert len(merged) == 1
    assert set(merged[0]["sources"]) == {"nikto", "nuclei"}


def test_distinct_nuclei_matchers_do_not_collapse():
    raw = [
        {"identity_key": "nuclei:tpl-a:matcher-1", "title": "Generic finding", "severity": "info", "port": 443, "source": "nuclei", "description": ""},
        {"identity_key": "nuclei:tpl-a:matcher-2", "title": "Generic finding", "severity": "info", "port": 443, "source": "nuclei", "description": ""},
    ]
    merged = correlate(raw)
    # Same generic title, different matcher identity -> must stay distinct.
    assert len(merged) == 2


def test_rdp_service_alias_flagged_as_exposure():
    nmap_results = [{"port": 3389, "protocol": "tcp", "service": "ms-wbt-server", "product": "Microsoft Terminal Services"}]
    findings = service_exposure_findings(nmap_results)
    assert len(findings) == 1
    assert "RDP" in findings[0]["title"]


def test_diagnoses_vary_by_category_not_one_generic_sentence():
    header_finding = {"title": "missing-header:x-frame-options", "port": 80, "sources": ["nikto"], "severity": "low"}
    exposure_finding = {"title": "RDP (Remote Desktop Protocol) exposure", "port": 3389, "sources": ["nmap"], "severity": "medium"}
    d1 = generate_diagnosis(header_finding)
    d2 = generate_diagnosis(exposure_finding)
    assert d1["text"] != d2["text"]
