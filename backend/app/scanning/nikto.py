"""Nikto: option validation, command construction and output parsing.

Nikto runs under Perl on Windows. Only allowlisted options reach it: port,
SSL mode, request timeout, overall time limit and output format. Structured
output (JSON on Nikto >= 2.5, CSV before that) is written to a per-job file
inside VISTA's own temp folder; the plain-text stdout is parsed as it
arrives for live counts and serves as a fallback if the file is unusable.

Nikto reports no severity or CVSS. Findings are 'unclassified' with no
score - nothing is inferred.
"""
import csv
import io
import json
import re
from dataclasses import dataclass

from .base import ParsedFinding, as_port, as_text, cap_evidence, find_cves, find_cwes

_URL = re.compile(r"https?://[^\s,;\"'<>]+", re.I)


class OptionError(ValueError):
    pass


@dataclass
class NiktoOptions:
    port: int | None = None           # None = from the target URL, else the configured default
    ssl: str = "auto"                 # auto | force | disable
    request_timeout: int = 10
    timeout_seconds: int = 1200
    format: str = "json"

    def to_dict(self) -> dict:
        return dict(self.__dict__)


def parse_options(raw, defaults: dict, supported_formats: list[str]) -> NiktoOptions:
    if raw is None:
        raw = {}
    if not isinstance(raw, dict):
        raise OptionError("nikto options must be an object")
    unknown = set(raw) - set(NiktoOptions.__dataclass_fields__)
    if unknown:
        raise OptionError(f"unsupported Nikto options: {sorted(unknown)}")
    fmt = supported_formats[0] if supported_formats else "csv"
    opts = NiktoOptions(timeout_seconds=defaults["nikto"]["timeout_seconds"], format=fmt)
    if raw.get("port") is not None:
        port = raw["port"]
        if isinstance(port, bool) or not isinstance(port, int) or not 1 <= port <= 65535:
            raise OptionError("port must be between 1 and 65535")
        opts.port = port
    if "ssl" in raw:
        if raw["ssl"] not in ("auto", "force", "disable"):
            raise OptionError("ssl must be auto, force or disable")
        opts.ssl = raw["ssl"]
    for name, low, high in (("request_timeout", 2, 60), ("timeout_seconds", 60, 6 * 3600)):
        if name in raw:
            value = raw[name]
            if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
                raise OptionError(f"{name} must be a whole number between {low} and {high}")
            setattr(opts, name, value)
    if "format" in raw:
        if raw["format"] not in supported_formats:
            raise OptionError(f"this Nikto version supports {', '.join(supported_formats) or 'csv'} output")
        opts.format = raw["format"]
    return opts


def build_command(perl_path: str | None, script_path: str, host: str, port: int, use_ssl: bool | None,
                  opts: NiktoOptions, output_file: str) -> list[str]:
    """`host` has already passed target validation; `output_file` is a path
    VISTA created in its own temp folder."""
    base = [perl_path, script_path] if script_path.lower().endswith(".pl") else [script_path]
    args = base + ["-h", host, "-p", str(port), "-Format", opts.format, "-o", output_file,
                   "-maxtime", f"{opts.timeout_seconds}s", "-timeout", str(opts.request_timeout),
                   "-nointeractive", "-ask", "no"]
    if use_ssl is True:
        args.append("-ssl")
    elif use_ssl is False:
        args.append("-nossl")
    return args


# ── parsing ──────────────────────────────────────────────────────────
_TEXT_HEADERS = ("target ip:", "target hostname:", "target port:", "start time:", "end time:", "ssl info:",
                 "subject:", "ciphers:", "issuer:", "platform:", "no web server found",
                 "nikto v", "scan terminated", "error limit", "requests:", "root page / redirects")
# "+ 8102 requests: 0 error(s) and 3 item(s) reported on remote host", "+ 1 host(s) tested"
_TEXT_SUMMARY = re.compile(r"^\d+ (requests?:.*item\(s\) reported|host\(s\) tested)", re.I)
# "+ OSVDB-3268: /backup/: msg" (2.1 - 2.5) and "+ [000287] /: msg" (2.6)
_TEXT_FINDING = re.compile(r"^\+\s+(?:\[?(?P<ref>OSVDB-\d+|\d{6})\]?:?\s+)?(?:(?P<uri>/\S*?):\s+)?(?P<msg>.+)$")
# "+ [FAIL] Unable to connect to 127.0.0.1:3000." - Nikto could not test the target. Not a finding.
_TEXT_FAIL = re.compile(r"^\+\s+\[FAIL\]:?\s*(?P<msg>.+)$", re.I)


def _is_fail(ref) -> bool:
    """Nikto 2.6 reports a target it could not test as an entry with id
    'FAIL' in its JSON/CSV output, next to the real findings."""
    return isinstance(ref, str) and ref.strip().upper() == "FAIL"


def _finding(msg: str, *, host=None, ip=None, port=None, method=None, uri=None, ref=None, references=None,
             evidence=None) -> ParsedFinding | None:
    msg = as_text(msg, 4000)
    if not msg:
        return None
    ref = as_text(ref, 60)
    if ref in ("0", "OSVDB-0"):
        ref = None
    refs = [r for r in (references or []) if r]
    refs += [u for u in _URL.findall(msg) if u not in refs]
    uri = as_text(uri, 2000)
    return ParsedFinding(
        scanner="nikto",
        title=msg[:255],
        severity="unclassified",
        identity_key=f"nikto:{msg[:80]}",   # the key re-tests match on (unchanged from earlier VISTA)
        description=msg,
        host=as_text(host, 500),
        ip=as_text(ip, 64),
        port=as_port(port),
        protocol="http",
        url=uri,
        method=as_text(method, 16),
        scanner_ref=ref,
        cve_ids=find_cves(msg, *refs),
        cwe_ids=find_cwes(msg),
        references=refs[:20],
        evidence=cap_evidence(evidence),
    )


def parse_json(text: str) -> list[ParsedFinding]:
    """Nikto >= 2.5 JSON: a host object or a list of them, each with a
    'vulnerabilities' list. Raises ValueError if the text is not that."""
    data = json.loads(text)
    hosts = data if isinstance(data, list) else [data]
    findings = []
    for h in hosts:
        if not isinstance(h, dict):
            continue
        vulns = h.get("vulnerabilities")
        if not isinstance(vulns, list):
            continue
        for v in vulns:
            if not isinstance(v, dict) or _is_fail(v.get("id")):
                continue
            refs = v.get("references")
            refs = [r.strip() for r in re.split(r"[\s,]+", refs) if r.strip()] if isinstance(refs, str) else []
            f = _finding(v.get("msg") or v.get("message"), host=h.get("host"), ip=h.get("ip"), port=h.get("port"),
                         method=v.get("method"), uri=v.get("url") or v.get("uri"), ref=v.get("id") or v.get("OSVDB"),
                         references=refs, evidence=json.dumps(v, ensure_ascii=False))
            if f:
                findings.append(f)
    return findings


def parse_csv(text: str) -> list[ParsedFinding]:
    """Nikto CSV. Column layouts differ between versions; the message is
    always the last column, and the port column is not always reliable."""
    findings = []
    for row in csv.reader(io.StringIO(text or "")):
        if len(row) < 6 or row[0].lower().startswith(("nikto", "hostname", "host ip")):
            continue
        host, ip, port = row[0], row[1], row[2]
        ref, method = (row[3], row[4]) if len(row) >= 7 else (row[3], None)
        uri = row[5] if len(row) >= 7 else None
        msg = row[-1]
        if _is_fail(ref):
            continue
        f = _finding(msg, host=host, ip=ip, port=port, method=method, uri=uri, ref=ref, evidence=",".join(row))
        if f:
            findings.append(f)
    return findings


def parse_text_line(line: str) -> ParsedFinding | None:
    """A '+ ...' line from Nikto's normal stdout, or None for banners and
    status lines."""
    line = (line or "").strip()
    if not line.startswith("+ ") or _TEXT_FAIL.match(line):
        return None
    if line[2:].lower().startswith(_TEXT_HEADERS) or _TEXT_SUMMARY.match(line[2:]):
        return None
    m = _TEXT_FINDING.match(line)
    if not m:
        return None
    return _finding(m.group("msg"), uri=m.group("uri"), ref=m.group("ref"), evidence=line)


def parse_text(text: str) -> list[ParsedFinding]:
    return [f for f in (parse_text_line(line) for line in (text or "").splitlines()) if f]


def failures(structured: str | None, fmt: str, stdout: str) -> list[str]:
    """Nikto's own reports that it could not test the target (for example
    "Unable to connect to host:port."), from the structured file and stdout.
    A run that has any is a failed run, not an empty one."""
    found = []
    if structured and structured.strip():
        try:
            if fmt == "json":
                data = json.loads(structured)
                for h in data if isinstance(data, list) else [data]:
                    for v in (h.get("vulnerabilities") if isinstance(h, dict) else None) or []:
                        if isinstance(v, dict) and _is_fail(v.get("id")):
                            found.append(as_text(v.get("msg") or v.get("message"), 300))
            else:
                for row in csv.reader(io.StringIO(structured)):
                    if len(row) >= 6 and _is_fail(row[3]):
                        found.append(as_text(row[-1], 300))
        except (ValueError, csv.Error):
            pass
    for line in (stdout or "").splitlines():
        m = _TEXT_FAIL.match(line.strip())
        if m:
            found.append(as_text(m.group("msg"), 300))
    return list(dict.fromkeys(f for f in found if f))


def parse_output(structured: str | None, fmt: str, stdout: str) -> tuple[list[ParsedFinding], str]:
    """Prefers the structured file; returns (findings, which parser was used)."""
    if structured and structured.strip():
        try:
            if fmt == "json":
                return parse_json(structured), "json"
            findings = parse_csv(structured)
            if findings or not parse_text(stdout):
                return findings, "csv"
        except (ValueError, csv.Error):
            pass
    return parse_text(stdout), "text"
