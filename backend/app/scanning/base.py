"""The finding model every scanner parser produces.

Scanner-specific details stay available (template id, matcher, Nikto id,
OSVDB, raw evidence) while the fields the rest of VISTA relies on have one
shape. Absent information is None - never a guess.
"""
import hashlib
import re
from dataclasses import dataclass, field
from urllib.parse import urlsplit

SEVERITIES = ("critical", "high", "medium", "low", "info", "unclassified")
EVIDENCE_LIMIT = 16 * 1024
_CVE = re.compile(r"\bCVE-\d{4}-\d{4,7}\b", re.I)
_CWE = re.compile(r"\bCWE-\d{1,5}\b", re.I)


def normalize_severity(value) -> str:
    """Scanner severities map onto VISTA's; anything else is 'unclassified'."""
    if isinstance(value, str):
        v = value.strip().lower()
        if v in ("critical", "high", "medium", "low", "info"):
            return v
        if v in ("informational", "information"):
            return "info"
        if v == "moderate":
            return "medium"
    return "unclassified"


def find_cves(*texts) -> list[str]:
    found: list[str] = []
    for text in texts:
        if isinstance(text, str):
            for m in _CVE.findall(text):
                cve = m.upper()
                if cve not in found:
                    found.append(cve)
    return found


def find_cwes(*texts) -> list[str]:
    found: list[str] = []
    for text in texts:
        if isinstance(text, str):
            for m in _CWE.findall(text):
                if m.upper() not in found:
                    found.append(m.upper())
    return found


def as_list(value, limit: int = 50) -> list[str]:
    """Scanner fields are sometimes a list, sometimes a comma string, sometimes absent."""
    if value is None:
        return []
    if isinstance(value, str):
        items = [v.strip() for v in value.split(",")]
    elif isinstance(value, (list, tuple)):
        items = [str(v).strip() for v in value if isinstance(v, (str, int, float))]
    else:
        return []
    out: list[str] = []
    for item in items:
        if item and item not in out:
            out.append(item[:500])
        if len(out) >= limit:
            break
    return out


def as_text(value, limit: int = 4000) -> str | None:
    if isinstance(value, str):
        value = value.strip()
        return value[:limit] or None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return str(value)
    return None


def as_port(value) -> int | None:
    try:
        port = int(str(value).strip())
    except (TypeError, ValueError):
        return None
    return port if 1 <= port <= 65535 else None


def cap_evidence(text: str | None) -> str | None:
    if not text:
        return None
    if len(text) <= EVIDENCE_LIMIT:
        return text
    return text[:EVIDENCE_LIMIT] + f"\n… [truncated: {len(text) - EVIDENCE_LIMIT} more characters]"


@dataclass
class ParsedFinding:
    scanner: str
    title: str
    severity: str
    identity_key: str                      # what a re-test of the same check reports
    description: str | None = None
    host: str | None = None
    ip: str | None = None
    port: int | None = None
    protocol: str | None = None
    url: str | None = None
    method: str | None = None
    template_id: str | None = None
    matcher_name: str | None = None
    scanner_ref: str | None = None         # Nikto test id, OSVDB, ...
    cve_ids: list[str] = field(default_factory=list)
    cwe_ids: list[str] = field(default_factory=list)
    references: list[str] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)
    extracted: list[str] = field(default_factory=list)
    cvss_vector: str | None = None
    cvss_score: float | None = None
    service: str | None = None
    timestamp: str | None = None
    evidence: str | None = None            # raw scanner record, capped
    remediation: str | None = None         # specific fix, when the scanner knows it

    @property
    def fingerprint(self) -> str:
        """Stable identity of this check on this location, across scans."""
        path = ""
        if self.url:
            try:
                parts = urlsplit(self.url)
                path = (parts.path or "/").rstrip("/") or "/"
            except ValueError:
                path = self.url
        key = "|".join(str(x or "") for x in (
            self.scanner, self.template_id or self.scanner_ref or self.identity_key, self.matcher_name,
            (self.host or "").lower(), self.port, path,
        ))
        return hashlib.sha256(key.encode("utf-8")).hexdigest()[:32]


def dedupe(findings: list[ParsedFinding]) -> list[ParsedFinding]:
    """Removes exact repeats within one scanner run (same fingerprint);
    the first occurrence wins. Findings from different scanners are never
    merged - they are separate evidence."""
    seen: set[str] = set()
    out = []
    for f in findings:
        fp = f.fingerprint
        if fp not in seen:
            seen.add(fp)
            out.append(f)
    return out
