"""Report options applied on top of the shared report model (builder.build).

- audience: "technical" (everything) or "executive" (findings without raw
  scanner evidence, descriptions, references or rule-based diagnosis; no
  scanner configuration or audit timeline).
- sections: which optional sections to include. The scan header and the
  executive summary are always present.
- redact: hostnames and IP addresses are replaced with stable placeholders
  ("host-1", "ip-1") everywhere in the report, so a report can leave the team.

The same options drive every format, so a PDF and a SARIF file made with the
same choices contain the same facts.
"""
import copy
import ipaddress
import re
from dataclasses import dataclass, field
from urllib.parse import urlsplit

AUDIENCES = ("technical", "executive")
SECTIONS = ("scanners", "findings", "ai", "remediation", "verification", "timeline")
SECTION_LABEL = {"scanners": "Scanners and configuration", "findings": "Findings", "ai": "AI analysis",
                 "remediation": "Remediation plans", "verification": "Verification", "timeline": "Audit timeline"}
EXECUTIVE_DROPS = ("scanners", "timeline")


class OptionError(ValueError):
    pass


@dataclass
class ReportOptions:
    audience: str = "technical"
    redact: bool = False
    sections: set[str] = field(default_factory=lambda: set(SECTIONS))

    def to_dict(self) -> dict:
        return {"audience": self.audience, "redact": self.redact, "sections": [s for s in SECTIONS if s in self.sections]}


def _flag(value) -> bool:
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in ("1", "true", "yes", "on")


def parse(source: dict) -> ReportOptions:
    """Options from query arguments or a JSON body. Unknown values are refused,
    not ignored, so a caller never gets a different report than it asked for."""
    audience = (source.get("audience") or "technical")
    if audience not in AUDIENCES:
        raise OptionError(f"audience must be one of {list(AUDIENCES)}")
    raw = source.get("sections")
    if raw is None or raw == "":
        sections = set(SECTIONS)
    else:
        items = raw if isinstance(raw, (list, tuple)) else str(raw).split(",")
        sections = {s.strip() for s in items if str(s).strip()}
        unknown = sections - set(SECTIONS)
        if unknown:
            raise OptionError(f"unknown sections: {sorted(unknown)}; choose from {list(SECTIONS)}")
    if audience == "executive":
        sections -= set(EXECUTIVE_DROPS)
    return ReportOptions(audience=audience, redact=_flag(source.get("redact", False)), sections=sections)


# ── redaction ────────────────────────────────────────────────────────
_IPV4 = re.compile(r"(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\d.])")
_IPV6 = re.compile(r"(?<![0-9A-Za-z:])[0-9A-Fa-f]{0,4}(?::[0-9A-Fa-f]{0,4}){2,7}(?![0-9A-Za-z:])")
_HOSTNAME = re.compile(r"^(?=.{1,253}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)*[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$")
_URL_HOST = re.compile(r"\b[a-z][a-z0-9+.-]*://([^/\s:?#'\"<>]+)", re.I)


class Redactor:
    """Replaces every hostname and IP address with a stable placeholder."""

    def __init__(self) -> None:
        self.mapping: dict[str, str] = {}
        self._counts = {"host": 0, "ip": 0}
        self._domains: set[str] = set()   # e.g. "lab.internal": other names on it are redacted too

    def _token(self, value: str, kind: str) -> str:
        key = value.lower()
        if key not in self.mapping:
            self._counts[kind] += 1
            self.mapping[key] = f"{kind}-{self._counts[kind]}"
        return self.mapping[key]

    def learn_host(self, value: str | None) -> None:
        """Register a hostname or address so every later mention is replaced."""
        if not value or not isinstance(value, str):
            return
        value = value.strip()
        if "://" in value:
            value = urlsplit(value).hostname or ""
        value = value.split(":")[0] if value.count(":") == 1 else value  # host:port
        if not value:
            return
        try:
            ipaddress.ip_address(value)
            self._token(value, "ip")
        except ValueError:
            if _HOSTNAME.match(value) and not value.isdigit():
                self._token(value, "host")
                labels = value.lower().split(".")
                if len(labels) >= 3:
                    self._domains.add(".".join(labels[-2:]))

    def text(self, s: str) -> str:
        for m in _URL_HOST.finditer(s):
            self.learn_host(m.group(1).split("@")[-1])
        for domain in self._domains:
            for m in re.finditer(rf"(?<![A-Za-z0-9.-])(?:[A-Za-z0-9-]+\.)+{re.escape(domain)}(?![A-Za-z0-9-]|\.[A-Za-z0-9])", s, re.I):
                self.learn_host(m.group(0))
        # longest names first, so "web-01.lab.internal" wins over "lab.internal"
        for original in sorted((k for k, v in self.mapping.items() if v.startswith("host-")), key=len, reverse=True):
            s = re.sub(rf"(?<![A-Za-z0-9.-]){re.escape(original)}(?![A-Za-z0-9-]|\.[A-Za-z0-9])", self.mapping[original], s, flags=re.I)
        s = _IPV4.sub(lambda m: self._token(m.group(0), "ip"), s)
        s = _IPV6.sub(self._ipv6, s)
        return s

    def _ipv6(self, m: re.Match) -> str:
        """A candidate is redacted only if it really parses as an IPv6 address
        (so times like 12:30:45 and MAC-like text are left alone)."""
        value = m.group(0)
        try:
            if isinstance(ipaddress.ip_address(value), ipaddress.IPv6Address):
                return self._token(value, "ip")
        except ValueError:
            pass
        return value

    def walk(self, value):
        if isinstance(value, str):
            return self.text(value)
        if isinstance(value, list):
            return [self.walk(v) for v in value]
        if isinstance(value, dict):
            return {k: self.walk(v) for k, v in value.items()}
        return value


def redact(data: dict, extra_hosts=()) -> dict:
    r = Redactor()
    scan = data.get("scan") or {}
    for h in (scan.get("target"), scan.get("host"), *extra_hosts):
        r.learn_host(h)
    for f in data.get("findings") or []:
        r.learn_host(f.get("url"))
    out = r.walk(data)
    out["report"]["redaction"] = {"applied": True, "hosts": sum(v.startswith("host-") for v in r.mapping.values()),
                                  "addresses": sum(v.startswith("ip-") for v in r.mapping.values()),
                                  "note": "Hostnames and IP addresses are replaced with placeholders such as host-1 and ip-1."}
    return out


# ── applying options ─────────────────────────────────────────────────
EXECUTIVE_FINDING_KEYS = ("id", "title", "scanner", "severity", "cvss", "cve_ids", "port", "verification",
                          "detected_at", "ai_analysis", "remediation", "kev")


def apply(data: dict, opts: ReportOptions) -> dict:
    out = copy.deepcopy(data)
    out["report"]["options"] = opts.to_dict()
    out["report"]["audience"] = opts.audience
    sections = opts.sections
    if "scanners" not in sections:
        out.pop("scanners", None)
    if "timeline" not in sections:
        out.pop("timeline", None)
    if "remediation" not in sections:
        out.pop("remediation_summary", None)
    if "verification" not in sections:
        out.pop("verification_summary", None)
    if "findings" not in sections:
        out.pop("findings", None)
    else:
        trimmed = []
        for f in out["findings"]:
            if "ai" not in sections:
                f["ai_analysis"] = None
                f["ai_proposed_cvss"] = None
            if "remediation" not in sections:
                f["remediation"] = None
            if "verification" not in sections:
                f["verification"] = None
            if opts.audience == "executive":
                f = {k: f.get(k) for k in EXECUTIVE_FINDING_KEYS}
                if f.get("ai_analysis"):
                    f["ai_analysis"] = {k: f["ai_analysis"].get(k) for k in ("source", "summary", "confidence")}
                if f.get("remediation"):
                    f["remediation"] = {k: f["remediation"].get(k) for k in ("source", "title", "status")}
            trimmed.append(f)
        out["findings"] = trimmed
    if opts.redact:
        out = redact(out)
    return out


def included(data: dict, section: str) -> bool:
    """Whether a renderer should draw a section (missing options = everything)."""
    opts = (data.get("report") or {}).get("options")
    return True if not opts else section in opts.get("sections", SECTIONS)
