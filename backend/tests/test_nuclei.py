"""Nuclei: options allowlist, command construction, JSONL parsing."""
import json
import os

import pytest

from app.scanning import nuclei, settings as scan_settings
from app.scanning.base import EVIDENCE_LIMIT, dedupe

DEFAULTS = scan_settings.DEFAULTS

# A representative Nuclei v3 JSONL record (abridged request/response).
RECORD = {
    "template": "http/cves/2021/CVE-2021-41773.yaml",
    "template-id": "CVE-2021-41773",
    "template-path": "C:\\Users\\x\\nuclei-templates\\http\\cves\\2021\\CVE-2021-41773.yaml",
    "info": {
        "name": "Apache 2.4.49 - Path Traversal",
        "author": ["daffainfo"],
        "tags": ["cve", "cve2021", "apache", "lfi"],
        "description": "A path traversal flaw in Apache HTTP Server 2.4.49.",
        "reference": ["https://nvd.nist.gov/vuln/detail/CVE-2021-41773", "https://httpd.apache.org/security/"],
        "severity": "high",
        "classification": {"cve-id": ["cve-2021-41773"], "cwe-id": ["cwe-22"],
                           "cvss-metrics": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N", "cvss-score": 7.5},
    },
    "type": "http",
    "host": "127.0.0.1",
    "port": "8080",
    "scheme": "http",
    "url": "http://127.0.0.1:8080",
    "matched-at": "http://127.0.0.1:8080/cgi-bin/.%2e/.%2e/etc/passwd",
    "extracted-results": ["root:x:0:0"],
    "request": "GET /cgi-bin/.%2e/.%2e/etc/passwd HTTP/1.1",
    "response": "HTTP/1.1 200 OK",
    "ip": "127.0.0.1",
    "timestamp": "2026-09-30T10:00:00.000Z",
    "matcher-status": True,
}


# ── options ───────────────────────────────────────────────────────────
def _event(name, matcher=None):
    evt = {"template-id": "http-missing-security-headers", "info": {"name": name, "severity": "info"},
           "matched-at": "http://127.0.0.1:8096/", "host": "127.0.0.1"}
    if matcher:
        evt["matcher-name"] = matcher
    return json.dumps(evt)


def test_matcher_tells_findings_of_one_template_apart():
    """Live Nuclei 3.11 output: one template, one finding per missing header."""
    a = nuclei.parse_line(_event("HTTP Missing Security Headers", "x-frame-options"))
    b = nuclei.parse_line(_event("HTTP Missing Security Headers", "content-security-policy"))
    assert a.title == "HTTP Missing Security Headers: x-frame-options"
    assert b.title == "HTTP Missing Security Headers: content-security-policy"
    assert a.fingerprint != b.fingerprint and a.matcher_name == "x-frame-options"


def test_matcher_already_in_the_name_is_not_repeated():
    f = nuclei.parse_line(_event("Apache Detection", "apache"))
    assert f.title == "Apache Detection"
    assert nuclei.parse_line(_event("Exposed panel")).title == "Exposed panel"


def test_defaults_come_from_settings():
    opts = nuclei.parse_options(None, DEFAULTS)
    assert opts.severities == ["critical", "high", "medium", "low"]
    assert opts.rate_limit == 50 and opts.interactsh is False


@pytest.mark.parametrize("raw, message", [
    ({"severities": []}, "severities"),
    ({"severities": ["urgent"]}, "severities"),
    ({"categories": ["../../etc"]}, "categories"),
    ({"tags": ["cve", "a b"]}, "tags"),
    ({"tags": ["-t /etc/passwd"]}, "tags"),
    ({"tags": ["dos"]}, "never run"),
    ({"tags": ["Intrusive"]}, "never run"),
    ({"exclude_ids": ["*"]}, "excluded"),
    ({"exclude_ids": ["a,b"]}, "excluded"),
    ({"rate_limit": 0}, "rate_limit"),
    ({"rate_limit": 1000}, "rate_limit"),
    ({"rate_limit": True}, "rate_limit"),
    ({"timeout_seconds": 10}, "timeout_seconds"),
    ({"interactsh": "yes"}, "interactsh"),
    ({"concurrency": 0}, "concurrency"),
    ({"concurrency": 200}, "concurrency"),
    ({"template_path": "C:\\evil"}, "unsupported"),
    ({"extra_args": ["-code"]}, "unsupported"),
    ("not an object", "object"),
])
def test_invalid_options_are_rejected(raw, message):
    with pytest.raises(nuclei.OptionError, match=message):
        nuclei.parse_options(raw, DEFAULTS)


# ── command ───────────────────────────────────────────────────────────
@pytest.fixture()
def templates(tmp_path):
    for d in ("http/cves", "http/misconfiguration", "http/exposures", "http/technologies", "network/cves", "dns"):
        (tmp_path / d).mkdir(parents=True)
    return str(tmp_path)


def test_command_is_an_argument_list_with_safety_flags(templates):
    opts = nuclei.parse_options({"severities": ["high", "critical"], "rate_limit": 20}, DEFAULTS)
    args = nuclei.build_command("nuclei.exe", "https://app.lab/", opts, templates)
    assert args[:3] == ["nuclei.exe", "-target", "https://app.lab/"]
    for flag in ("-jsonl", "-no-color", "-duc", "-no-interactsh", "-omit-template"):
        assert flag in args
    assert "-silent" not in args          # Nuclei's "host unresponsive" notice must stay visible
    assert args[args.index("-concurrency") + 1] == "10"
    assert args[args.index("-exclude-tags") + 1] == "dos,intrusive,fuzz,bruteforce"
    assert args[args.index("-severity") + 1] == "critical,high"
    assert args[args.index("-rate-limit") + 1] == "20"
    assert "-t" not in args  # no categories = all installed templates


def test_interactsh_only_when_enabled(templates):
    opts = nuclei.parse_options({"interactsh": True}, DEFAULTS)
    assert "-no-interactsh" not in nuclei.build_command("nuclei", "h", opts, templates)


def test_categories_map_to_installed_template_directories(templates):
    opts = nuclei.parse_options({"categories": ["cve", "exposure"], "tags": ["apache"], "exclude_ids": ["tech-detect"]}, DEFAULTS)
    args = nuclei.build_command("nuclei", "h", opts, templates)
    paths = [args[i + 1] for i, a in enumerate(args) if a == "-t"]
    assert paths == sorted([os.path.join(templates, "http", "cves"), os.path.join(templates, "http", "exposures"),
                            os.path.join(templates, "network", "cves")])
    assert all(p.startswith(templates) for p in paths)
    assert args[args.index("-tags") + 1] == "apache"
    assert args[args.index("-exclude-id") + 1] == "tech-detect"


def test_nested_category_paths_collapse(templates):
    opts = nuclei.parse_options({"categories": ["http", "cve"]}, DEFAULTS)
    paths = nuclei.template_paths(opts, templates)
    assert os.path.join(templates, "http") in paths
    assert os.path.join(templates, "http", "cves") not in paths


def test_missing_template_category_is_reported(tmp_path):
    (tmp_path / "http" / "cves").mkdir(parents=True)
    opts = nuclei.parse_options({"categories": ["dns"]}, DEFAULTS)
    with pytest.raises(nuclei.OptionError, match="'dns' templates are not installed"):
        nuclei.template_paths(opts, str(tmp_path))
    with pytest.raises(nuclei.OptionError, match="not installed"):
        nuclei.template_paths(opts, None)


def test_retest_command_runs_one_template_id():
    args = nuclei.build_command("nuclei", "http://h", nuclei.NucleiOptions(), None, template_id="CVE-2021-41773")
    assert args[args.index("-id") + 1] == "CVE-2021-41773"
    assert "-severity" not in args


@pytest.mark.parametrize("bad", ["*", "cve-*", "a,b", "-code", "x y", "../x"])
def test_retest_template_id_cannot_inject(bad):
    with pytest.raises(nuclei.OptionError):
        nuclei.build_command("nuclei", "h", nuclei.NucleiOptions(), None, template_id=bad)


# ── parsing ───────────────────────────────────────────────────────────
def test_full_record_is_parsed():
    f = nuclei.parse_line(json.dumps(RECORD))
    assert f.scanner == "nuclei" and f.template_id == "CVE-2021-41773"
    assert f.title == "Apache 2.4.49 - Path Traversal" and f.severity == "high"
    assert f.url == RECORD["matched-at"] and f.port == 8080 and f.ip == "127.0.0.1" and f.protocol == "http"
    assert f.cve_ids == ["CVE-2021-41773"] and f.cwe_ids == ["CWE-22"]
    assert f.cvss_vector == "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N" and f.cvss_score == 7.5
    assert f.references[0].startswith("https://nvd") and "apache" in f.tags
    assert f.extracted == ["root:x:0:0"]
    assert f.timestamp == RECORD["timestamp"]
    assert json.loads(f.evidence)["template-id"] == "CVE-2021-41773"   # raw record preserved
    assert f.identity_key == "nuclei:CVE-2021-41773:"


def test_missing_cvss_and_cve_are_none_not_guessed():
    rec = {"template-id": "tech-detect", "info": {"name": "Tech", "severity": "info"}, "matched-at": "http://h:80/"}
    f = nuclei.parse_line(json.dumps(rec))
    assert f.cvss_vector is None and f.cvss_score is None and f.cve_ids == []
    assert f.description is None and f.references == [] and f.port == 80


def test_unexpected_types_are_tolerated():
    rec = {"template-id": "x", "info": {"name": 5, "severity": ["high"], "tags": "a, b,,c", "reference": "https://r",
                                        "classification": {"cve-id": "CVE-2020-1234", "cvss-score": "not a number"}},
           "port": {"weird": True}, "extracted-results": "one"}
    f = nuclei.parse_line(json.dumps(rec))
    assert f.title == "5" and f.severity == "unclassified"
    assert f.tags == ["a", "b", "c"] and f.references == ["https://r"]
    assert f.cve_ids == ["CVE-2020-1234"] and f.cvss_score is None and f.port is None


def test_bad_lines_are_skipped_and_counted():
    text = "\n".join([
        "[INF] Using Nuclei Engine 3.11.1",
        "{not json",
        "[1, 2, 3]",
        '{"nothing": "useful"}',
        "",
        json.dumps(RECORD),
        json.dumps(RECORD)[: len(json.dumps(RECORD)) // 2],   # partial line from an interrupted run
    ])
    findings, stats = nuclei.parse_output(text)
    assert len(findings) == 1
    assert stats.records == 1 and stats.skipped == 5
    assert "invalid JSON" in stats.errors


def test_empty_output_parses_to_nothing():
    assert nuclei.parse_output("")[0] == [] and nuclei.parse_output(None)[0] == []


def test_duplicates_share_a_fingerprint_and_are_removed():
    a = nuclei.parse_line(json.dumps(RECORD))
    b = nuclei.parse_line(json.dumps({**RECORD, "timestamp": "later", "request": "different"}))
    other = nuclei.parse_line(json.dumps({**RECORD, "matcher-name": "other"}))
    assert a.fingerprint == b.fingerprint != other.fingerprint
    assert len(dedupe([a, b, other])) == 2


def test_evidence_is_capped():
    big = {**RECORD, "response": "A" * (EVIDENCE_LIMIT * 2)}
    f = nuclei.parse_line(json.dumps(big))
    assert len(f.evidence) < EVIDENCE_LIMIT + 200 and "truncated" in f.evidence


def test_unresponsive_hosts_are_detected():
    text = ("[\x1b[34mINF\x1b[0m] Templates loaded for current scan: 912\n"
            "[\x1b[34mINF\x1b[0m] Skipped 127.0.0.1:8931 from target list as found unresponsive 30 times\n"
            "[INF] Skipped 127.0.0.1:8931 from target list as found unresponsive 30 times\n")
    assert nuclei.unresponsive_hosts(text) == ["127.0.0.1:8931"]
    assert nuclei.unresponsive_hosts("[INF] Scan completed") == []
