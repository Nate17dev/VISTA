"""Nikto: options allowlist, command construction, JSON / CSV / text parsing.

The samples follow Nikto's documented output formats (2.5 JSON, 2.x CSV,
plain text). Nikto could not be run on the development machine, so these
parsers are verified against representative samples only."""
import json

import pytest

from app.scanning import nikto, settings as scan_settings

DEFAULTS = scan_settings.DEFAULTS

JSON_25 = json.dumps([{
    "host": "app.lab.internal", "ip": "10.20.0.15", "port": "443", "banner": "nginx",
    "vulnerabilities": [
        {"id": "999986", "references": "", "method": "GET", "url": "/",
         "msg": "The anti-clickjacking X-Frame-Options header is not present."},
        {"id": "001234", "references": "https://nvd.nist.gov/vuln/detail/CVE-2003-1418 https://example.org/etag",
         "method": "GET", "url": "/", "msg": "Server may leak inodes via ETags, header found. See: CVE-2003-1418"},
        {"id": "000000", "method": "GET", "url": "/backup/", "msg": "Directory indexing found."},
        "not an object",
    ],
}])

CSV_25 = "\n".join([
    '"Nikto - v2.5.0/"',
    '"app.lab.internal","10.20.0.15","443","999986","GET","/","The anti-clickjacking X-Frame-Options header is not present."',
    '"app.lab.internal","10.20.0.15","443","OSVDB-3268","GET","/backup/","/backup/: Directory indexing found."',
    'short,row',
])

CSV_216 = '"10.20.0.15","10.20.0.15","80","OSVDB-0","GET","/","Retrieved x-powered-by header: PHP/5.6.40"\n'

TEXT = """- Nikto v2.5.0
---------------------------------------------------------------------------
+ Target IP:          10.20.0.15
+ Target Hostname:    app.lab.internal
+ Target Port:        443
+ Start Time:         2026-09-30 10:00:00 (GMT0)
---------------------------------------------------------------------------
+ Server: nginx
+ /: The anti-clickjacking X-Frame-Options header is not present.
+ OSVDB-3268: /backup/: Directory indexing found.
+ /admin/: Admin login page/section found.
+ 8102 requests: 0 error(s) and 3 item(s) reported on remote host
+ End Time:           2026-09-30 10:05:00 (GMT0) (300 seconds)
---------------------------------------------------------------------------
+ 1 host(s) tested
"""


# ── options & command ────────────────────────────────────────────────
def test_defaults_prefer_json_when_supported():
    assert nikto.parse_options(None, DEFAULTS, ["json", "csv"]).format == "json"
    assert nikto.parse_options(None, DEFAULTS, ["csv"]).format == "csv"


@pytest.mark.parametrize("raw, supported, message", [
    ({"port": 0}, ["json"], "port"),
    ({"port": "80; rm -rf /"}, ["json"], "port"),
    ({"ssl": "maybe"}, ["json"], "ssl"),
    ({"format": "xml"}, ["json", "csv"], "supports"),
    ({"format": "json"}, ["csv"], "supports"),
    ({"timeout_seconds": 5}, ["json"], "timeout_seconds"),
    ({"Tuning": "x"}, ["json"], "unsupported"),
    ({"plugins": "@@ALL"}, ["json"], "unsupported"),
])
def test_invalid_options_are_rejected(raw, supported, message):
    with pytest.raises(nikto.OptionError, match=message):
        nikto.parse_options(raw, DEFAULTS, supported)


def test_command_uses_perl_and_allowlisted_flags():
    opts = nikto.parse_options({"ssl": "force", "request_timeout": 5}, DEFAULTS, ["json"])
    args = nikto.build_command(r"C:\Strawberry\perl\bin\perl.exe", r"C:\Tools\nikto\program\nikto.pl", "app.lab",
                               443, True, opts, r"C:\VISTA\temp\nikto-j1.json")
    assert args[:2] == [r"C:\Strawberry\perl\bin\perl.exe", r"C:\Tools\nikto\program\nikto.pl"]
    assert args[args.index("-h") + 1] == "app.lab" and args[args.index("-p") + 1] == "443"
    assert args[args.index("-Format") + 1] == "json" and args[args.index("-o") + 1].endswith("nikto-j1.json")
    assert args[args.index("-maxtime") + 1] == "1200s" and args[args.index("-timeout") + 1] == "5"
    assert "-ssl" in args and "-nossl" not in args and "-nointeractive" in args


def test_ssl_modes():
    opts = nikto.NiktoOptions()
    base = ("perl", "nikto.pl", "h", 80)
    assert "-nossl" in nikto.build_command(*base, False, opts, "o")
    assert "-ssl" not in nikto.build_command(*base, None, opts, "o") and "-nossl" not in nikto.build_command(*base, None, opts, "o")


def test_standalone_nikto_executable_is_run_directly():
    args = nikto.build_command(None, "/usr/bin/nikto", "h", 80, None, nikto.NiktoOptions(), "o")
    assert args[0] == "/usr/bin/nikto"


# ── parsing ───────────────────────────────────────────────────────────
def test_json_output():
    findings = nikto.parse_json(JSON_25)
    assert len(findings) == 3
    xfo, etag, listing = findings
    assert xfo.scanner == "nikto" and xfo.severity == "unclassified"
    assert xfo.host == "app.lab.internal" and xfo.ip == "10.20.0.15" and xfo.port == 443
    assert xfo.method == "GET" and xfo.url == "/" and xfo.scanner_ref == "999986"
    assert etag.cve_ids == ["CVE-2003-1418"] and "https://example.org/etag" in etag.references
    assert listing.scanner_ref == "000000" and listing.url == "/backup/"


def test_nikto_findings_never_get_invented_cvss_or_severity():
    for f in nikto.parse_json(JSON_25) + nikto.parse_csv(CSV_25) + nikto.parse_text(TEXT):
        assert f.cvss_score is None and f.cvss_vector is None
        assert f.severity == "unclassified"


def test_csv_output_both_layouts():
    findings = nikto.parse_csv(CSV_25)
    assert [f.scanner_ref for f in findings] == ["999986", "OSVDB-3268"]
    assert findings[1].url == "/backup/" and findings[1].port == 443
    old = nikto.parse_csv(CSV_216)
    assert len(old) == 1 and old[0].scanner_ref is None   # OSVDB-0 means "no reference"
    assert "PHP/5.6.40" in old[0].title


def test_text_output_skips_banners_and_keeps_findings():
    findings = nikto.parse_text(TEXT)
    titles = [f.title for f in findings]
    assert "Server: nginx" in titles
    assert any("X-Frame-Options" in t for t in titles)
    assert any(f.scanner_ref == "OSVDB-3268" and f.url == "/backup/" for f in findings)
    assert not any(t.startswith(("Target", "Start Time", "End Time")) or "requests:" in t or "host(s) tested" in t
                   for t in titles)


def test_structured_output_preferred_with_text_fallback():
    findings, used = nikto.parse_output(JSON_25, "json", TEXT)
    assert used == "json" and len(findings) == 3
    findings, used = nikto.parse_output("{truncated json", "json", TEXT)
    assert used == "text" and len(findings) == 4
    findings, used = nikto.parse_output(None, "json", "")
    assert used == "text" and findings == []


def test_identity_key_matches_earlier_vista_versions():
    f = nikto.parse_text_line("+ /: The anti-clickjacking X-Frame-Options header is not present.")
    assert f.identity_key == "nikto:The anti-clickjacking X-Frame-Options header is not present."[:86]


def test_raw_output_is_preserved_as_evidence():
    f = nikto.parse_json(JSON_25)[0]
    assert json.loads(f.evidence)["id"] == "999986"


# ── Nikto 2.6: bracketed ids, and FAIL entries that are not findings ──
# Captured from Nikto 2.6.1 against a local OWASP Juice Shop (2026-12-15).
JSON_26_FAIL = json.dumps([{"host": "127.0.0.1", "ip": "127.0.0.1", "port": "3000", "vulnerabilities": [
    {"id": "FAIL", "method": "GET", "msg": "Unable to connect to 127.0.0.1:3000.", "references": "", "url": "/"}]}])

TEXT_26 = r"""- Nikto v2.6.1
---------------------------------------------------------------------------
+ Target IP:          127.0.0.1
+ Target Hostname:    127.0.0.1
+ Target Port:        3000
---------------------------------------------------------------------------
+ [000287] /: Retrieved access-control-allow-origin header: \*.
+ [999100] /: Uncommon header(s) 'x-recruiting' found, with contents: /#/jobs.
"""


def test_nikto_26_text_ids_in_brackets():
    first, second = nikto.parse_text(TEXT_26)
    assert first.scanner_ref == "000287" and first.url == "/"
    assert first.title.startswith("Retrieved access-control-allow-origin")
    assert second.scanner_ref == "999100"


def test_fail_entry_is_a_failure_not_a_finding():
    assert nikto.parse_json(JSON_26_FAIL) == []
    assert nikto.failures(JSON_26_FAIL, "json", "") == ["Unable to connect to 127.0.0.1:3000."]
    line = "+ [FAIL] Unable to connect to 127.0.0.1:3000."
    assert nikto.parse_text_line(line) is None
    assert nikto.failures(None, "json", line) == ["Unable to connect to 127.0.0.1:3000."]
    csv_fail = '"127.0.0.1","127.0.0.1","3000","FAIL","GET","/","Unable to connect to 127.0.0.1:3000."'
    assert nikto.parse_csv(csv_fail) == []
    assert nikto.failures(csv_fail, "csv", "") == ["Unable to connect to 127.0.0.1:3000."]


def test_a_normal_run_reports_no_failures():
    assert nikto.failures(JSON_25, "json", TEXT) == []
    assert nikto.failures(CSV_25, "csv", TEXT) == []
