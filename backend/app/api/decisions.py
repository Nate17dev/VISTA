from flask import Blueprint, jsonify, request

from .. import decisions
from ..models import Finding
from .findings import present

bp = Blueprint("decisions", __name__, url_prefix="/api/decisions")


def _chosen(payload) -> list[Finding]:
    ids = payload.get("finding_ids") if isinstance(payload, dict) else None
    if not isinstance(ids, list) or not ids or not all(isinstance(i, str) for i in ids):
        raise decisions.DecisionError("finding_ids must be a list of finding ids")
    if len(ids) > decisions.MAX_FINDINGS:
        raise decisions.DecisionError(f"at most {decisions.MAX_FINDINGS} findings at a time")
    found = Finding.query.filter(Finding.id.in_(ids)).all()
    if len(found) != len(set(ids)):
        raise LookupError("not found")
    return found


def _answer(act):
    payload = request.get_json(silent=True)
    try:
        findings = _chosen(payload)
        act(findings, payload)
    except decisions.DecisionError as exc:
        return jsonify({"error": str(exc)}), 400
    except LookupError:
        return jsonify({"error": "finding not found"}), 404
    return jsonify(present(findings))


@bp.post("")
def decide():
    """Accepts a risk until a date, or marks a false alarm, for one or more
    findings. Replaces an earlier decision on the same finding."""
    return _answer(decisions.decide)


@bp.post("/withdraw")
def withdraw():
    """Opens the findings again."""
    return _answer(lambda findings, payload: decisions.withdraw(findings, payload.get("actor")))
