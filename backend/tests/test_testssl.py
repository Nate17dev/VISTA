"""testssl.sh: options allowlist, command construction, JSON parsing.

The sample follows testssl.sh's documented `--jsonfile-pretty` output (a JSON
array of check records, each with id, severity and finding). testssl.sh could
not be run on the development machine, so the parser is verified against a
representative captured sample only - no binary is ever launched."""
import json

import pytest

from app.scanning import settings as scan_settings, testssl

DEFAULTS = scan_settings.DEFAULTS

# Representative testssl.sh 3.0.x --jsonfile-pretty output: a CRITICAL vuln
# with a CVE/CWE, a MEDIUM cipher finding, a HIGH certificate finding, OK and
# INFO rows (which must stay 'info'), a WARN row, and a DEBUG row (not a
# finding). Both the "ip" and "fqdn/ip" host-field spellings appear.
JSON = json.dumps([
    {"id": "service", "ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "INFO",
     "finding": "Service detected: HTTP"},
    {"id": "cert_expirationStatus", "fqdn/ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "OK",
     "finding": "certificate does not expire for another 320 days"},
    {"id": "heartbleed", "ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "CRITICAL",
     "cve": "CVE-2014-0160", "cwe": "CWE-119", "finding": "VULNERABLE (NOT ok)"},
    {"id": "cipherlist_3DES_IDEA", "ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "MEDIUM",
     "cwe": "CWE-327", "finding": "Medium grade encryption offered (3DES)"},
    {"id": "cert_chain_of_trust", "fqdn/ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "HIGH",
     "finding": "certificate does not match supplied URI; self-signed CA"},
    {"id": "BREACH", "ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "WARN",
     "finding": "Can't tell - HTTP response not received"},
    {"id": "scanTime", "ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "INFO", "finding": "58"},
    {"id": "openssl_path", "ip": "app.lab.internal/10.20.0.15", "port": "443", "severity": "DEBUG",
     "finding": "/usr/bin/openssl"},
])


# ── options & command ────────────────────────────────────────────────
def test_defaults_come_from_settings():
    opts = testssl.parse_options(None, DEFAULTS)
    assert opts.port is None and opts.timeout_seconds == DEFAULTS["testssl"]["timeout_seconds"]


@pytest.mark.parametrize("raw, message", [
    ({"port": 0}, "port"),
    ({"port": "443; rm -rf /"}, "port"),
    ({"port": True}, "port"),
    ({"timeout_seconds": 5}, "timeout_seconds"),
    ({"severity": "LOW"}, "unsupported"),
    ({"extra": 1}, "unsupported"),
])
def test_invalid_options_are_rejected(raw, message):
    with pytest.raises(testssl.OptionError, match=message):
        testssl.parse_options(raw, DEFAULTS)


def test_command_runs_the_script_through_bash_with_a_json_file():
    opts = testssl.parse_options({"port": 8443}, DEFAULTS)
    args = testssl.build_command(r"C:\Program Files\Git\bin\bash.exe", r"C:\Tools\testssl.sh\testssl.sh",
                                 "app.lab.internal", 8443, r"C:\VISTA\temp\testssl-j1.json", opts)
    assert args[:2] == [r"C:\Program Files\Git\bin\bash.exe", r"C:\Tools\testssl.sh\testssl.sh"]
    assert args[args.index("--jsonfile-pretty") + 1] == r"C:\VISTA\temp\testssl-j1.json"
    assert args[-1] == "app.lab.internal:8443"
    # never interactive, never coloured
    assert args[args.index("--warnings") + 1] == "batch" and "--quiet" in args


def test_standalone_binary_is_run_directly():
    args = testssl.build_command(None, "/usr/bin/testssl", "h", 443, "/tmp/o.json", testssl.TestsslOptions())
    assert args[0] == "/usr/bin/testssl" and args[-1] == "h:443"


# ── parsing ───────────────────────────────────────────────────────────
def test_parse_maps_testssl_severities_onto_vista():
    by_id = {f.scanner_ref: f for f in testssl.parse_json(JSON)}
    assert by_id["heartbleed"].severity == "critical"
    assert by_id["cert_chain_of_trust"].severity == "high"
    assert by_id["cipherlist_3DES_IDEA"].severity == "medium"
    assert by_id["BREACH"].severity == "low"          # WARN -> low
    assert by_id["service"].severity == "info"        # INFO -> info
    assert by_id["cert_expirationStatus"].severity == "info"  # OK -> info


def test_debug_rows_are_not_findings():
    findings = testssl.parse_json(JSON)
    assert len(findings) == 7   # 8 records, the DEBUG row dropped
    assert "openssl_path" not in {f.scanner_ref for f in findings}


def test_ok_and_info_rows_never_become_high_severity():
    for f in testssl.parse_json(JSON):
        assert f.severity in ("critical", "high", "medium", "low", "info", "unclassified")
        assert f.cvss_score is None and f.cvss_vector is None
    ok_info = [f for f in testssl.parse_json(JSON) if f.scanner_ref in ("service", "scanTime", "cert_expirationStatus")]
    assert ok_info and all(f.severity == "info" for f in ok_info)


def test_identity_key_is_stable_per_check_and_port():
    hb = next(f for f in testssl.parse_json(JSON) if f.scanner_ref == "heartbleed")
    assert hb.identity_key == "testssl:heartbleed:443"
    assert hb.scanner == "testssl" and hb.service == "tls"
    # a re-parse of the same input yields the same identity and fingerprint
    hb2 = next(f for f in testssl.parse_json(JSON) if f.scanner_ref == "heartbleed")
    assert hb2.identity_key == hb.identity_key and hb2.fingerprint == hb.fingerprint


def test_host_ip_split_and_cve_cwe_extraction():
    hb = next(f for f in testssl.parse_json(JSON) if f.scanner_ref == "heartbleed")
    assert hb.host == "app.lab.internal" and hb.ip == "10.20.0.15" and hb.port == 443
    assert hb.cve_ids == ["CVE-2014-0160"] and hb.cwe_ids == ["CWE-119"]
    threedes = next(f for f in testssl.parse_json(JSON) if f.scanner_ref == "cipherlist_3DES_IDEA")
    assert threedes.cwe_ids == ["CWE-327"] and threedes.cve_ids == []


def test_raw_record_is_preserved_as_evidence():
    hb = next(f for f in testssl.parse_json(JSON) if f.scanner_ref == "heartbleed")
    assert json.loads(hb.evidence)["id"] == "heartbleed"


def test_bad_json_raises_value_error():
    with pytest.raises(ValueError):
        testssl.parse_json("{not json")
