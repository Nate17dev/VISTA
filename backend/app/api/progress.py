"""Progress over time.

GET /api/progress?weeks=12     score per week, fix times, overdue and returned findings
PUT /api/progress/limits       {critical, high, medium, low}: days allowed for a fix
"""
from flask import Blueprint, jsonify, request

from .. import audit
from ..analysis import progress
from ..models import db

bp = Blueprint("progress", __name__, url_prefix="/api/progress")


@bp.get("")
def get_progress():
    weeks = request.args.get("weeks", "12")
    if weeks not in map(str, progress.WEEKS):
        return jsonify({"error": f"weeks must be one of {list(progress.WEEKS)}"}), 400
    data = progress.compute(int(weeks))
    return jsonify({**data, "summary": progress.sentence(data)})


@bp.put("/limits")
def put_limits():
    try:
        saved = progress.set_limits(request.get_json(silent=True))
    except progress.LimitError as exc:
        return jsonify({"error": str(exc)}), 400
    audit.record("settings", "fix_limits", "Days allowed for a fix: " + ", ".join(f"{k} {v}" for k, v in saved.items()))
    db.session.commit()
    return jsonify(saved)
