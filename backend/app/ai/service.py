"""AI features over the VISTA data model. Every function either returns what
the provider produced (validated) or raises AIError - never a placeholder."""
import json
import logging
import time

from .. import decisions
from ..cvss import base_score
from ..models import db, AIAnalysis, Finding, LocalAnalysis, Remediation, Scan, utcnow
from . import nim_client, prompts, settings as ai_settings
from .nim_client import AIError
from .plan_checks import validate_plan
from .schemas import Analysis, BadModelOutput, RemediationPlan, parse

log = logging.getLogger(__name__)

MAX_CHAT_MESSAGES = 12
MAX_CHAT_CHARS = 4000


# The online provider cannot answer right now, through no fault of its settings.
# A wrong key or model is reported instead, so it gets fixed.
_OFFLINE = {"unavailable", "rate_limited"}
# No second attempt once a call has used this much of the console's time limit.
_RETRY_WITHIN_SECONDS = 50


def _ask(messages: list[dict], *, engine: str | None = None, **options) -> dict:
    """One answer. Given an engine, only that one is asked. Otherwise the chosen
    provider answers and, when it cannot be reached, the model on this machine
    does; the result then says why in "local_because"."""
    if engine:
        return nim_client.chat(messages, engine=engine, **options)
    try:
        return nim_client.chat(messages, **options)
    except AIError as exc:
        if exc.code not in _OFFLINE or ai_settings.LOCAL not in ai_settings.engines():
            raise
        try:
            result = nim_client.chat(messages, engine=ai_settings.LOCAL, **options)
        except AIError as local:
            raise AIError(exc.code, f"{exc.message} {local.message}") from None
        log.info("online AI unavailable (%s): answered on this machine", exc.code)
        return {**result, "local_because": exc.message}


def _call_structured(messages: list[dict], schema, *, attempts: int = 2, engine: str | None = None):
    """Local models occasionally emit a malformed object; a single re-ask almost
    always lands clean, so retry once before giving up (the output is re-asked,
    never patched up)."""
    last: BadModelOutput | None = None
    started = time.monotonic()
    for attempt in range(1, attempts + 1):
        result = _ask(messages, engine=engine)
        try:
            return parse(schema, result["content"]), result
        except BadModelOutput as exc:
            last = exc
            log.warning("model output rejected (attempt %d/%d): %s", attempt, attempts, exc)
            if time.monotonic() - started > _RETRY_WITHIN_SECONDS:
                break
    raise AIError("bad_response", f"The AI response could not be used ({last}). Try again.") from None


def analyze_finding(finding: Finding, engine: str | None = None) -> AIAnalysis | LocalAnalysis:
    analysis, result = _call_structured(prompts.analysis_messages(finding), Analysis, engine=engine)
    payload = analysis.model_dump()
    payload["cvss_score"] = base_score(analysis.cvss_vector) if analysis.cvss_vector else None

    # The two engines run side by side, so the other may have been stored meanwhile.
    db.session.expire(finding)
    if engine == ai_settings.LOCAL or result.get("local_because"):
        row = finding.local_analysis or LocalAnalysis(finding_id=finding.id)
    else:
        row = finding.main_analysis or AIAnalysis(finding_id=finding.id)
    row.model = result["model"][:128]
    row.payload = json.dumps(payload)
    row.latency_ms = result["latency_ms"]
    row.created_at = utcnow()
    db.session.add(row)

    # An AI proposal is kept in its own fields: it never overwrites (or
    # stands in for) CVSS data the scanner reported.
    if isinstance(row, AIAnalysis) or finding.main_analysis is None:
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
    table = decisions.current()
    recent = Finding.query.filter(Finding.verify_status != "FIXED").order_by(Finding.detected_at.desc()).limit(200).all()
    decided = [(f, row) for f in recent if (row := decisions.for_finding(f, table))]
    skip = {f.id for f, _ in decided}
    open_findings = [f for f in recent if f.id not in skip]
    order = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
    open_findings.sort(key=lambda f: (order.get(f.severity, 5), -(f.cvss_score or 0)))
    counts: dict[str, int] = {}
    for f in open_findings:
        counts[f.severity] = counts.get(f.severity, 0) + 1
    return {
        "scans": [
            {"target": s.label, "status": s.status, "started_at": s.to_dict()["started_at"],
             "core_score": s.core_score, "open_ports": s.open_ports, "findings": len(s.findings)}
            for s in scans
        ],
        "open_findings_by_severity": counts,
        "top_open_findings": [
            {"title": f.title, "severity": f.severity, "target": f.scan.label if f.scan else None,
             "port": f.port, "cvss": f.cvss_score, "verification": f.verify_status}
            for f in open_findings[:25]
        ],
        "accepted_risks_and_false_alarms": [
            {"title": f.title, "severity": f.severity, "target": f.scan.label if f.scan else None,
             "decision": decisions.LABEL[row.kind], "until": row.to_dict()["expires_at"]}
            for f, row in decided[:10]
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
    result = _ask([system, *messages], max_tokens=1024, temperature=0.3)
    return {"reply": result["content"], "model": result["model"], "latency_ms": result["latency_ms"],
            "fallback": result.get("fallback"), "local_because": result.get("local_because")}


def test_connection(engine: str = ai_settings.MAIN) -> dict:
    # Room for models that think before they answer: with a tiny limit they fail this test and yet work.
    result = nim_client.chat([{"role": "user", "content": "Reply with the single word: ready"}], max_tokens=512, temperature=0, engine=engine)
    return {"ok": True, "model": result["model"], "latency_ms": result["latency_ms"],
            "fallback": result.get("fallback")}
