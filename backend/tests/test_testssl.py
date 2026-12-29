"""testssl.sh: options allowlist, command construction, JSON parsing.

The sample is hand-written from testssl.sh 3.2's documented `--jsonfile`
format (a flat JSON array of check records). testssl.sh is not installed on the
development machine, so none of this is captured from a real run."""
import json

import pytest

from app.scanning import process, settings as scan_settings, testssl
from conftest import start_scan, wait_for_scan

DEFAULTS = scan_settings.DEFAULTS

# Representative testssl.sh --jsonfile output: a CRITICAL vuln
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
    assert args[:2] == [r"C:\Program Files\Git\bin\bash.exe", "C:/Tools/testssl.sh/testssl.sh"]
    assert args[args.index("--jsonfile") + 1] == "C:/VISTA/temp/testssl-j1.json"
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
    assert len(findings) == 6   # 8 records, without the DEBUG row and the run time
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


def test_ipv6_target_is_bracketed():
    args = testssl.build_command(None, "/usr/bin/testssl", "::1", 443, "o.json", testssl.TestsslOptions())
    assert args[-1] == "[::1]:443"


def test_nested_pretty_format_is_an_error_not_an_empty_scan():
    pretty = {"Invocation": "testssl.sh", "scanResult": [{"targetHost": "h", "ip": "10.0.0.1", "port": "443",
              "vulnerabilities": [{"id": "heartbleed", "severity": "CRITICAL", "finding": "VULNERABLE"}]}]}
    with pytest.raises(ValueError, match="list of check records"):
        testssl.parse_json(json.dumps(pretty))


# ── the whole job, with the process faked ─────────────────────────────
@pytest.fixture()
def testssl_run(fake_scanners, monkeypatch):
    """Adds testssl to the faked scanners. Like testssl.sh, the fake writes
    the flat array only for --jsonfile."""
    from app.scanning import registry

    spec = {"exit": 0, "report": JSON, "args": None}
    base_info = fake_scanners.info
    info = {"name": "testssl", "label": "testssl.sh", "available": True, "version": "3.2.5",
            "path": "C:\\fake\\testssl.sh", "bash": {"available": True, "path": "C:\\fake\\bash.exe"}}
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: info if name == "testssl" else base_info(name))

    def run(args, **kwargs):
        spec["args"] = list(args)
        if spec["report"] is not None:
            with open(args[args.index("--jsonfile") + 1], "w", encoding="utf-8") as fh:
                fh.write(spec["report"])
        result = process.ProcessResult(args=list(args), started_at=process._now())
        result.exit_code, result.ended_at = spec["exit"], process._now()
        result.timed_out = spec.get("timed_out", False)
        return result
    monkeypatch.setattr(process, "run", run)
    return spec


def _scan(client):
    scan = wait_for_scan(client, start_scan(client, target="https://127.0.0.1:8443/", scanners=["testssl"]).json["id"])
    return scan, scan["jobs"][0]


@pytest.mark.parametrize("exit_code", [0, 1, 7])
def test_job_stores_findings_even_when_some_checks_were_ambiguous(client, authorized_asset, testssl_run, exit_code):
    testssl_run["exit"] = exit_code
    scan, job = _scan(client)
    assert job["status"] == "completed" and job["findings_count"] == 6
    assert testssl_run["args"][0].endswith("bash.exe") and testssl_run["args"][-1] == "127.0.0.1:8443"
    found = client.get(f"/api/scans/{scan['id']}/findings").json
    assert "critical" in {f["severity"] for f in found}


@pytest.mark.parametrize("exit_code, report", [
    (246, None),                    # could not connect
    (253, None),                    # could not write the report
    (0, None),                      # finished but wrote nothing
    (0, "{not json"),
    (0, '{"scanResult": []}'),
])
def test_job_without_usable_results_fails(client, authorized_asset, testssl_run, exit_code, report):
    testssl_run.update(exit=exit_code, report=report)
    _, job = _scan(client)
    assert job["status"] == "failed" and job["error"]


def _cut_off(report):
    """The report as testssl.sh leaves it when it is ended while writing."""
    return report.rstrip()[:-1].rstrip() + ',\n  {"id": "BREACH", "sever'


def test_a_scan_that_ran_out_of_time_keeps_the_checks_it_finished(client, authorized_asset, testssl_run):
    testssl_run.update(exit=None, timed_out=True, report=_cut_off(JSON))
    scan, job = _scan(client)
    assert job["status"] == "timed_out" and job["findings_count"] == 6
    assert "6 results" in job["error"] and "not tested" in job["error"]
    assert len(client.get(f"/api/scans/{scan['id']}/findings").json) == 6


def test_a_cut_off_report_counts_only_when_the_scan_was_stopped():
    assert len(testssl.parse_json(_cut_off(JSON), stopped=True)) == len(testssl.parse_json(JSON))
    with pytest.raises(ValueError):
        testssl.parse_json(_cut_off(JSON))
    for nothing_whole in ("", "[", '[{"id": "x"', "{not json"):
        with pytest.raises(ValueError):
            testssl.parse_json(nothing_whole, stopped=True)


@pytest.mark.parametrize("check_id, finding, title", [
    ("overall_grade", "T", "Overall TLS grade: T"),
    ("TLS1", "offered (deprecated)", "TLS 1.0: offered (deprecated)"),
    ("security_headers", "--", "Security headers: none"),
    ("clientsimulation-ie_8_win7", "No connection", "Client ie 8 win7: No connection"),
    ("cert", "-----BEGIN CERTIFICATE-----\nMIID", "Certificate: included in the evidence"),
])
def test_a_title_says_what_was_checked(check_id, finding, title):
    found = testssl.parse_json(json.dumps([{"id": check_id, "severity": "INFO", "finding": finding, "port": "443"}]))
    assert [f.title for f in found] == [title]


def test_notes_about_testssl_itself_are_not_findings():
    notes = [{"id": i, "severity": "WARN", "finding": "x"} for i in ("scanTime", "rating_doc", "rating_spec", "engine_problem")]
    assert testssl.parse_json(json.dumps(notes)) == []
