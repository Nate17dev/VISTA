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
from dataclasses import dataclass, field

AUDIENCES = ("technical", "executive")
SECTIONS = ("scanners", "findings", "ai", "remediation", "verification", "attack_paths", "top_fixes",
            "standards", "progress", "coverage", "timeline")
SECTION_LABEL = {"scanners": "Scanners and configuration", "findings": "Findings", "ai": "AI analysis",
                 "remediation": "Remediation plans", "verification": "Verification", "attack_paths": "Attack paths",
                 "top_fixes": "What to fix first", "standards": "Security standards", "progress": "Progress over time", "coverage": "Blind spots",
                 "timeline": "Audit timeline"}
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


# ── redaction (shared with the AI client: app/utils/redaction.py) ──
from ..utils.redaction import Redactor  # noqa: E402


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
                          "detected_at", "ai_analysis", "remediation", "kev", "epss", "decision", "standards")


def apply(data: dict, opts: ReportOptions) -> dict:
    out = copy.deepcopy(data)
    out["report"]["options"] = opts.to_dict()
    out["report"]["audience"] = opts.audience
    sections = opts.sections
    if "scanners" not in sections:
        out.pop("scanners", None)
    for section in ("attack_paths", "top_fixes", "standards", "progress"):
        if section not in sections:
            out.pop(section, None)
    if opts.audience == "executive" and out.get("top_fixes"):
        for fix in out["top_fixes"]["fixes"]:    # how to do it belongs in the technical report
            fix["action"] = None
    if "coverage" not in sections:
        out.pop("coverage", None)
    elif opts.audience == "executive" and out.get("coverage"):
        for area in out["coverage"]["areas"]:   # recorded scanner output stays in the technical report
            area["gaps"] = [{"text": g["text"], "detail": None} for g in area["gaps"]]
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
            if "standards" not in sections:
                f.pop("standards", None)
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
