from flask import Blueprint, jsonify, request

from ..models import Event

bp = Blueprint("activity", __name__, url_prefix="/api/activity")

KINDS = {"asset", "scan", "verification", "ai", "remediation", "settings", "report", "pdf", "ops", "recon", "finding"}


@bp.get("")
def list_events():
    try:
        limit = min(max(int(request.args.get("limit", 200)), 1), 1000)
    except ValueError:
        return jsonify({"error": "limit must be a number"}), 400
    query = Event.query.order_by(Event.ts.desc())
    kind = request.args.get("kind")
    if kind:
        if kind not in KINDS:
            return jsonify({"error": f"kind must be one of {sorted(KINDS)}"}), 400
        query = query.filter(Event.kind == kind)
    return jsonify([e.to_dict() for e in query.limit(limit).all()])
