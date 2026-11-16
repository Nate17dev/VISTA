"""AI remediation plans and their approval trail.

VISTA never executes a plan against a target. The flow is:

    proposed --modify(editor)--> proposed (re-validated; AI original kept)
    proposed --approve(confirm, approver)--> approved
             --applied(confirm, operator)--> applied -> verification re-scan
    proposed/approved --reject--> rejected

Both transitions that move a plan forward require an explicit
"confirm": true and a named person, so no single click or replayed request
can advance one by accident."""
import json
import logging

from flask import Blueprint, Response, jsonify, request
from pydantic import ValidationError

from .. import audit
from ..ai import service
from ..ai.nim_client import AIError
from ..ai.plan_checks import validate_plan
from ..ai.schemas import RemediationPlan
from ..models import db, Finding, Remediation, utcnow
from ..reporting.remediation_export import to_markdown
from .findings import begin_verification

log = logging.getLogger(__name__)

bp = Blueprint("remediation", __name__, url_prefix="/api")


def _person(payload: dict, key: str) -> str | None:
    value = payload.get(key)
    return value.strip()[:120] if isinstance(value, str) and value.strip() else None


def _confirmed(payload: dict) -> bool:
    return payload.get("confirm") is True


@bp.get("/remediations")
def list_remediations():
    rows = Remediation.query.order_by(Remediation.created_at.desc()).all()
    return jsonify([r.to_dict() for r in rows])


@bp.get("/remediations/<remediation_id>")
def get_remediation(remediation_id):
    row = db.session.get(Remediation, remediation_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    return jsonify(row.to_dict())


def _current_for(finding: Finding) -> Remediation | None:
    rows = sorted(finding.remediations, key=lambda r: r.created_at, reverse=True)
    return next((r for r in rows if r.status != "rejected"), None)


@bp.get("/findings/<finding_id>/remediation")
def get_for_finding(finding_id):
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404
    row = _current_for(finding)
    if not row:
        return jsonify({"error": "no remediation plan yet"}), 404
    return jsonify(row.to_dict())


@bp.post("/findings/<finding_id>/remediation")
def propose(finding_id):
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    current = _current_for(finding)
    if current and not payload.get("refresh"):
        return jsonify(current.to_dict())
    # An applied plan that did not hold may be followed by a new one; an
    # approved or in-flight plan may not be silently replaced.
    failed_fix = current is not None and current.outcome() in ("still_detected", "verify_failed")
    if current and current.status in ("approved", "applied") and not failed_fix:
        return jsonify({"error": f"the current plan is already {current.status}; it cannot be replaced"}), 409

    try:
        row = service.propose_remediation(finding)
    except AIError as exc:
        db.session.rollback()
        audit.record("ai", "failed", f"Remediation plan for {finding.title} failed: {exc.message}",
                     ref_type="finding", ref_id=finding.id, level="warning", commit=True)
        return jsonify(exc.to_dict()), exc.http_status
    if current and not failed_fix:  # a regenerated plan supersedes the unapproved one
        current.status = "rejected"
        current.rejected_reason = "superseded by a regenerated plan"
    db.session.flush()
    audit.record("remediation", "proposed", f"AI remediation plan proposed for {finding.title}",
                 ref_type="remediation", ref_id=row.id, actor=_person(payload, "actor"))
    db.session.commit()
    return jsonify(row.to_dict()), 201


EDITABLE = ("title", "explanation", "steps", "config_snippet", "verification", "risk_of_change", "rollback",
            "estimated_effort", "requires_downtime", "side_effects", "required_permissions", "prerequisites", "patch")


@bp.put("/remediations/<remediation_id>")
def modify(remediation_id):
    """A person edits a proposed plan before it is approved. The edited plan
    must pass the same schema as model output and is re-validated for
    dangerous commands; the AI's original recommendation is kept. Approved or
    later plans are frozen - a change there means a new plan."""
    row = db.session.get(Remediation, remediation_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    editor = _person(payload, "modified_by")
    changes = payload.get("plan")
    if not editor or not isinstance(changes, dict) or not changes:
        return jsonify({"error": "an edit requires modified_by and a plan object with the changed fields"}), 400
    unknown = set(changes) - set(EDITABLE)
    if unknown:
        return jsonify({"error": f"these plan fields cannot be edited: {sorted(unknown)}"}), 400
    if row.status != "proposed":
        return jsonify({"error": f"only a proposed plan can be edited (this one is {row.status})"}), 409
    current = json.loads(row.plan)
    try:
        edited = RemediationPlan.model_validate({**current, **changes}).model_dump()
    except ValidationError as exc:
        fields = sorted({".".join(str(p) for p in e["loc"]) for e in exc.errors()})[:5]
        return jsonify({"error": f"the edited plan has missing or invalid fields: {', '.join(fields)}"}), 400
    if "patch" in changes and changes["patch"] and not edited.get("patch"):
        return jsonify({"error": "patch must be a unified diff"}), 400
    if edited == current:
        return jsonify(row.to_dict())
    if row.original_plan is None:
        row.original_plan = row.plan
    row.plan = json.dumps(edited)
    row.validation = json.dumps(validate_plan(edited))
    row.modified_by = editor
    row.modified_at = utcnow()
    changed = sorted(k for k in EDITABLE if edited.get(k) != current.get(k))
    audit.record("remediation", "modified", f"Remediation for {row.finding.title} edited by {editor}: {', '.join(changed)}",
                 ref_type="remediation", ref_id=row.id, actor=editor)
    db.session.commit()
    return jsonify(row.to_dict())


@bp.post("/remediations/<remediation_id>/approve")
def approve(remediation_id):
    row = db.session.get(Remediation, remediation_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    approver = _person(payload, "approved_by")
    if not _confirmed(payload) or not approver:
        return jsonify({"error": "approval requires confirm: true and approved_by"}), 400
    if row.status != "proposed":
        return jsonify({"error": f"only a proposed plan can be approved (this one is {row.status})"}), 409
    warnings = (json.loads(row.validation) if row.validation else {}).get("warnings") or []
    if warnings and payload.get("acknowledge_warnings") is not True:
        return jsonify({"error": "this plan has validation warnings; acknowledge them to approve (acknowledge_warnings: true)",
                        "warnings": warnings}), 400
    row.status = "approved"
    row.approved_by = approver
    row.approved_at = utcnow()
    audit.record("remediation", "approved", f"Remediation for {row.finding.title} approved"
                 + (f" with {len(warnings)} acknowledged warning(s)" if warnings else ""),
                 ref_type="remediation", ref_id=row.id, actor=approver, level="warning" if warnings else "info")
    db.session.commit()
    return jsonify(row.to_dict())


@bp.post("/remediations/<remediation_id>/reject")
def reject(remediation_id):
    row = db.session.get(Remediation, remediation_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    if row.status not in ("proposed", "approved"):
        return jsonify({"error": f"a {row.status} plan cannot be rejected"}), 409
    actor = _person(payload, "actor")
    reason = payload.get("reason")
    row.status = "rejected"
    row.rejected_by = actor
    row.rejected_reason = reason.strip()[:500] if isinstance(reason, str) and reason.strip() else None
    audit.record("remediation", "rejected", f"Remediation for {row.finding.title} rejected",
                 ref_type="remediation", ref_id=row.id, actor=actor)
    db.session.commit()
    return jsonify(row.to_dict())


@bp.post("/remediations/<remediation_id>/applied")
def mark_applied(remediation_id):
    """The operator states they have applied an approved plan. VISTA then
    re-scans to verify - it does not apply anything itself."""
    row = db.session.get(Remediation, remediation_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    operator = _person(payload, "applied_by")
    if not _confirmed(payload) or not operator:
        return jsonify({"error": "marking applied requires confirm: true and applied_by"}), 400
    if row.status != "approved":
        return jsonify({"error": f"only an approved plan can be marked applied (this one is {row.status})"}), 409

    row.status = "applied"
    row.applied_by = operator
    row.applied_at = utcnow()
    audit.record("remediation", "applied", f"Remediation for {row.finding.title} marked applied",
                 ref_type="remediation", ref_id=row.id, actor=operator)
    db.session.commit()

    status, error = begin_verification(row.finding, operator)
    body = row.to_dict()
    if error:
        body["verification_error"] = error
    return jsonify(body), 200 if error else 202


@bp.get("/remediations/<remediation_id>/export")
def export(remediation_id):
    """The approved plan as reviewable instructions (Markdown) or, for
    source-code fixes, the patch itself. Only approved or applied plans are
    exported - an unreviewed AI draft is never handed out as instructions."""
    row = db.session.get(Remediation, remediation_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    if row.status not in ("approved", "applied"):
        return jsonify({"error": "only an approved plan can be exported"}), 409
    fmt = request.args.get("format", "md")
    if fmt not in ("md", "patch"):
        return jsonify({"error": "format must be md or patch"}), 400
    plan = json.loads(row.plan)
    if fmt == "patch":
        if not plan.get("patch"):
            return jsonify({"error": "this plan has no patch"}), 404
        body, mimetype = plan["patch"], "text/x-diff"
    else:
        body, mimetype = to_markdown(row), "text/markdown"
    actor = request.args.get("actor")
    row.exported_by = actor.strip()[:120] if isinstance(actor, str) and actor.strip() else row.exported_by
    row.exported_at = utcnow()
    audit.record("remediation", "exported", f"Remediation for {row.finding.title} exported as {fmt}",
                 ref_type="remediation", ref_id=row.id, actor=row.exported_by)
    db.session.commit()
    name = f"vista-remediation-{row.id[:8]}.{'md' if fmt == 'md' else 'patch'}"
    return Response(body, mimetype=f"{mimetype}; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{name}"'})
