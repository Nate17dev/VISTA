"""AI features over the VISTA data model. Every function either returns what
the provider produced (validated) or raises AIError - never a placeholder."""
import json
import logging

from ..cvss import base_score
from ..models import db, AIAnalysis, Finding, Remediation, Scan, utcnow
from . import nim_client, prompts
from .nim_client import AIError
from .plan_checks import validate_plan
from .schemas import Analysis, BadModelOutput, RemediationPlan, parse

log = logging.getLogger(__name__)

MAX_CHAT_MESSAGES = 12
MAX_CHAT_CHARS = 4000


def _call_structured(messages: list[dict], schema, *, attempts: int = 2):
    """Local models occasionally emit a malformed object; a single re-ask almost
    always lands clean, so retry once before giving up (the output is re-asked,
    never patched up)."""
    last: BadModelOutput | None = None
    for attempt in range(1, attempts + 1):
        result = nim_client.chat(messages)
        try:
            return parse(schema, result["content"]), result
        except BadModelOutput as exc:
            last = exc
            log.warning("model output rejected (attempt %d/%d): %s", attempt, attempts, exc)
    raise AIError("bad_response", f"The AI response could not be used ({last}). Try again.") from None


def analyze_finding(finding: Finding) -> AIAnalysis:
    analysis, result = _call_structured(prompts.analysis_messages(finding), Analysis)
    payload = analysis.model_dump()
    payload["cvss_score"] = base_score(analysis.cvss_vector) if analysis.cvss_vector else None

    row = finding.ai_analysis or AIAnalysis(finding_id=finding.id)
    row.model = result["model"][:128]
    row.payload = json.dumps(payload)
    row.latency_ms = result["latency_ms"]
    row.created_at = utcnow()
    db.session.add(row)

    # An AI proposal is kept in its own fields: it never overwrites (or
    # stands in for) CVSS data the scanner reported.
    finding.ai_cvss_vector = analysis.cvss_vector
    finding.ai_cvss_score = payload["cvss_score"]
    return row


def propose_remediation(finding: Finding) -> Remediation:
    previous = finding.ai_analysis.to_dict()["analysis"] if finding.ai_analysis else None
    plan, result = _call_structured(prompts.remediation_messages(finding, previous), RemediationPlan)
    data = plan.model_dump()
    row = Remediation(finding_id=finding.id, status="proposed", model=result["model"][:128], plan=json.dumps(data),
                      validation=json.dumps(validate_plan(data)))
    db.session.add(row)
    return row


def workspace_summary() -> dict:
    """The grounding data the assistant answers from."""
    scans = Scan.query.order_by(Scan.started_at.desc()).limit(10).all()
    open_findings = (
        Finding.query.filter(Finding.verify_status != "FIXED")
        .order_by(Finding.detected_at.desc())
        .limit(200)
        .all()
    )
    order = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
    open_findings.sort(key=lambda f: (order.get(f.severity, 5), -(f.cvss_score or 0)))
    counts: dict[str, int] = {}
    for f in open_findings:
        counts[f.severity] = counts.get(f.severity, 0) + 1
    return {
        "scans": [
            {"target": s.target, "status": s.status, "started_at": s.to_dict()["started_at"],
             "core_score": s.core_score, "open_ports": s.open_ports, "findings": len(s.findings)}
            for s in scans
        ],
        "open_findings_by_severity": counts,
        "top_open_findings": [
            {"title": f.title, "severity": f.severity, "target": f.scan.target if f.scan else None,
             "port": f.port, "cvss": f.cvss_score, "verification": f.verify_status}
            for f in open_findings[:25]
        ],
        "remediations": [
            {"finding": r.finding.title if r.finding else None, "status": r.outcome()}
            for r in Remediation.query.order_by(Remediation.created_at.desc()).limit(10).all()
        ],
    }


def clean_chat_messages(raw) -> list[dict]:
    if not isinstance(raw, list) or not raw:
        raise ValueError("messages must be a non-empty list")
    out = []
    for m in raw[-MAX_CHAT_MESSAGES:]:
        if not isinstance(m, dict) or m.get("role") not in ("user", "assistant"):
            raise ValueError("each message needs role user or assistant")
        content = m.get("content")
        if not isinstance(content, str) or not content.strip():
            raise ValueError("each message needs text content")
        out.append({"role": m["role"], "content": content.strip()[:MAX_CHAT_CHARS]})
    if out[-1]["role"] != "user":
        raise ValueError("the last message must be from the user")
    return out


def chat(messages: list[dict], route: str | None) -> dict:
    system = {"role": "system", "content": prompts.chat_system_prompt(workspace_summary(), route)}
    result = nim_client.chat([system, *messages], max_tokens=1024, temperature=0.3)
    return {"reply": result["content"], "model": result["model"], "latency_ms": result["latency_ms"],
            "fallback": result.get("fallback")}


def test_connection() -> dict:
    result = nim_client.chat([{"role": "user", "content": "Reply with the single word: ready"}], max_tokens=16, temperature=0)
    return {"ok": True, "model": result["model"], "latency_ms": result["latency_ms"],
            "fallback": result.get("fallback")}
