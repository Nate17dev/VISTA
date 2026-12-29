"""testssl.sh: option validation, command construction and output parsing.

testssl.sh is a Bash script that performs a deep, read-only TLS/SSL analysis
of a service (protocols, cipher suites, certificate, known vulnerabilities).
It runs under a shell interpreter the way Nikto runs under Perl. Only an
allowlisted set of options reaches it: port and the overall time limit.
Structured output is written to a per-job JSON file inside VISTA's own temp
folder with `--jsonfile` (the flat format: one array, host and port on every
record); that file is parsed, never the progress stdout. `--jsonfile-pretty`
is a different, nested format without them.

testssl.sh reports its own severity for every check (CRITICAL / HIGH /
MEDIUM / LOW / WARN / INFO / OK / DEBUG). Those are mapped onto VISTA's
severities; OK and INFO rows become 'info' and never gain an invented score.
"""
import json
from dataclasses import dataclass

from .base import ParsedFinding, as_port, as_text, cap_evidence, find_cves, find_cwes, normalize_severity

# testssl.sh severity label -> a value base.normalize_severity understands.
# OK/INFO/DEBUG are not vulnerabilities, so they become info. WARN marks a
# check testssl could not complete or a cautionary note, not a confirmed
# weakness: low. Anything unexpected falls through to 'unclassified'.
_SEVERITY = {
    "CRITICAL": "critical",
    "HIGH": "high",
    "MEDIUM": "medium",
    "LOW": "low",
    "WARN": "low",
    "INFO": "info",
    "OK": "info",
    "DEBUG": "info",
}


# testssl.sh exits 0 for a clean run and 1+n when n+1 checks were ambiguous,
# which is still a finished scan. 242-255 are its fatal errors (cannot
# connect, DNS failure, output file not writable, bad command line, ...).
FATAL_EXIT = 242


class OptionError(ValueError):
    pass


@dataclass
class TestsslOptions:
    port: int | None = None           # None = the configured default (443)
    timeout_seconds: int = 1200

    def to_dict(self) -> dict:
        return dict(self.__dict__)


def parse_options(raw, defaults: dict) -> TestsslOptions:
    if raw is None:
        raw = {}
    if not isinstance(raw, dict):
        raise OptionError("testssl options must be an object")
    unknown = set(raw) - set(TestsslOptions.__dataclass_fields__)
    if unknown:
        raise OptionError(f"unsupported testssl options: {sorted(unknown)}")
    opts = TestsslOptions(timeout_seconds=defaults["testssl"]["timeout_seconds"])
    if raw.get("port") is not None:
        port = raw["port"]
        if isinstance(port, bool) or not isinstance(port, int) or not 1 <= port <= 65535:
            raise OptionError("port must be between 1 and 65535")
        opts.port = port
    if "timeout_seconds" in raw:
        value = raw["timeout_seconds"]
        if isinstance(value, bool) or not isinstance(value, int) or not 60 <= value <= 6 * 3600:
            raise OptionError("timeout_seconds must be a whole number between 60 and 21600")
        opts.timeout_seconds = value
    return opts


def _for_bash(path: str) -> str:
    """C:\\... as C:/..., which Bash accepts too. testssl.sh reads "\\t" or
    "\\c" in a path as an escape code: its report then lands somewhere else and
    it does not find its own list of trusted authorities."""
    return path.replace("\\", "/") if path[1:3] == ":\\" else path


def build_command(bash_path: str | None, script_path: str, target: str, port: int, output_file: str,
                  opts: TestsslOptions) -> list[str]:
    """`target` has already passed target validation; `output_file` is a path
    VISTA created in its own temp folder. A `.sh` script is run through the
    shell interpreter; a packaged testssl binary is run directly."""
    if script_path.lower().endswith(".sh") and bash_path:
        base = [bash_path, _for_bash(script_path)]
    else:
        base = [script_path]
    host = f"[{target}]" if ":" in target else target   # IPv6 literal
    return base + [
        "--jsonfile", _for_bash(output_file),
        "--warnings", "batch",   # never wait for a keypress
        "--color", "0",          # no ANSI escapes in the output
        "--quiet",               # no banner
        f"{host}:{port}",
    ]


def finished(exit_code: int | None) -> bool:
    """Whether testssl.sh ran to the end, whatever it found."""
    return exit_code is not None and 0 <= exit_code < FATAL_EXIT


# ── parsing ──────────────────────────────────────────────────────────
def _host_ip(value) -> tuple[str | None, str | None]:
    """testssl records the target as "fqdn/ip" (or just an address)."""
    text = as_text(value, 500)
    if not text:
        return None, None
    if "/" in text:
        host, ip = text.split("/", 1)
        return (host.strip() or None), (ip.strip() or None)
    return text, None


# testssl.sh's notes about itself, not about the target.
_ABOUT_ITSELF = {"scanTime", "rating_spec", "rating_doc", "engine_problem"}
# Plain names for the checks people act on; others use testssl.sh's own id.
_NAMES = {
    "overall_grade": "Overall TLS grade", "cert": "Certificate", "cert_trust": "Certificate name",
    "cert_chain_of_trust": "Certificate trust", "cert_expirationStatus": "Certificate expiry",
    "cert_notAfter": "Certificate valid until", "cert_subjectAltName": "Certificate names (SAN)",
    "cert_revocation": "Certificate revocation", "DNS_CAArecord": "DNS CAA record",
    "security_headers": "Security headers", "cipherlist_OBSOLETED": "Obsolete CBC ciphers",
    "cipherlist_3DES_IDEA": "3DES and IDEA ciphers", "cipherlist_LOW": "Weak ciphers",
    "cipherlist_EXPORT": "Export ciphers", "cipherlist_NULL": "Ciphers without encryption",
    "cipherlist_aNULL": "Ciphers without authentication", "FS": "Forward secrecy",
    "TLS1": "TLS 1.0", "TLS1_1": "TLS 1.1", "TLS1_2": "TLS 1.2", "TLS1_3": "TLS 1.3",
}


def _title(check_id: str | None, finding: str | None) -> str:
    """Most results are only "offered" or "--": the title says of what."""
    text = " ".join((finding or "").split())
    if not check_id:
        return text
    name = _NAMES.get(check_id) or check_id.replace("clientsimulation-", "Client ").replace("_", " ")
    if text in ("", "--"):
        return f"{name}: none"
    if text.startswith("-----BEGIN"):
        return f"{name}: included in the evidence"
    return text if text.lower().startswith(name.lower()) else f"{name}: {text}"


def _finding(record: dict) -> ParsedFinding | None:
    check_id = as_text(record.get("id"), 120)
    finding = as_text(record.get("finding"), 4000)
    if not check_id and not finding:
        return None
    raw_sev = str(record.get("severity") or "").strip().upper()
    if raw_sev == "DEBUG":
        return None   # testssl's own debugging output, never a finding
    if check_id in _ABOUT_ITSELF:
        return None
    severity = normalize_severity(_SEVERITY.get(raw_sev, raw_sev))
    host, ip = _host_ip(record.get("ip") or record.get("fqdn/ip") or record.get("fqdn"))
    port = as_port(record.get("port"))
    title = _title(check_id, finding)
    cve = record.get("cve")
    return ParsedFinding(
        scanner="testssl",
        title=title[:255],
        severity=severity,
        identity_key=f"testssl:{check_id or title[:80]}:{port if port is not None else ''}",
        description=finding,
        host=host,
        ip=ip,
        port=port,
        service="tls",
        scanner_ref=check_id,
        cve_ids=find_cves(finding, cve if isinstance(cve, str) else None),
        cwe_ids=find_cwes(finding, record.get("cwe") if isinstance(record.get("cwe"), str) else None),
        evidence=cap_evidence(json.dumps(record, ensure_ascii=False)),
    )


def _whole_records(text: str) -> list:
    """The complete records of a report that was cut off while being written."""
    decoder, records = json.JSONDecoder(), []
    at = text.find("[") + 1
    while at:
        start = text.find("{", at)
        if start < 0 or text[at:start].strip(" \t\r\n,"):
            break
        try:
            record, at = decoder.raw_decode(text, start)
        except ValueError:
            break
        records.append(record)
    return records


def parse_json(text: str, stopped: bool = False) -> list[ParsedFinding]:
    """testssl.sh `--jsonfile` output: a JSON array of check records, each
    with an id, severity and finding. Raises ValueError for anything else, so
    an unexpected format is reported instead of looking like a clean scan.

    `stopped`: testssl.sh was ended early and could not close the array; the
    checks it had written are still read."""
    try:
        data = json.loads(text)
    except ValueError:
        data = _whole_records(text) if stopped else None
        if not data:
            raise
    if not isinstance(data, list):
        raise ValueError("expected a list of check records")
    findings = []
    for record in data:
        if not isinstance(record, dict):
            continue
        f = _finding(record)
        if f:
            findings.append(f)
    return findings
