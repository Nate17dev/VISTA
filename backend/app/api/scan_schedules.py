"""Scheduled scans.

GET    /api/scans/schedules             list (with next run and the scheduler's state)
POST   /api/scans/schedules             {name, asset_id? | target, scanners?, options?, cadence, weekday?, hour,
                                         confirm_authorized: true, actor?}
PUT    /api/scans/schedules/<id>        any of the above, or {enabled}. Changing what it scans, or turning it
                                         back on, needs confirm_authorized: true again
DELETE /api/scans/schedules/<id>        the schedule only; scans it started stay
POST   /api/scans/schedules/<id>/run    start it now, through the same checks
"""
import json

from flask import Blueprint, current_app, jsonify, request

from .. import audit, scheduling
from ..models import ScanSchedule, db
from ..scanning import jobs, schedules

bp = Blueprint("scan_schedules", __name__, url_prefix="/api/scans/schedules")

CONFIRM = "confirm that you have permission to scan this target on this schedule (confirm_authorized: true)"


def _actor(payload: dict) -> str | None:
    actor = payload.get("actor")
    return actor.strip()[:120] or None if isinstance(actor, str) else None


def _what(row: ScanSchedule) -> str:
    return f"{row.target} with {', '.join(json.loads(row.scanners or '[]'))}, {scheduling.describe(row)}"


def _validate(payload: dict, current: ScanSchedule | None = None):
    try:
        fields, needs_confirmation = schedules.validate(payload, current)
    except jobs.SubmissionError as exc:
        return None, (jsonify({"error": str(exc)}), exc.status)
    except ValueError as exc:
        return None, (jsonify({"error": str(exc)}), 400)
    if needs_confirmation and payload.get("confirm_authorized") is not True:
        return None, (jsonify({"error": CONFIRM}), 400)
    return (fields, needs_confirmation), None


@bp.get("")
def list_schedules():
    rows = ScanSchedule.query.order_by(ScanSchedule.created_at.desc()).all()
    return jsonify({"schedules": [schedules.view(r) for r in rows], "scheduler": schedules.status(),
                    "catch_up_hours": int(schedules.CATCH_UP.total_seconds() // 3600)})


@bp.post("")
def create_schedule():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "a JSON body is required"}), 400
    ok, error = _validate(payload)
    if error:
        return error
    fields, _ = ok
    actor = _actor(payload)
    row = ScanSchedule(**fields, created_by=actor)
    db.session.add(row)
    db.session.flush()
    schedules.confirm(row, actor)
    audit.record("scan", "schedule_created",
                 f"Scheduled scan “{row.name}” created: {_what(row)}; standing permission confirmed by "
                 f"{row.confirmed_by} (authorization {row.authorization_ref})", actor=actor)
    db.session.commit()
    return jsonify(schedules.view(row)), 201


@bp.put("/<schedule_id>")
def update_schedule(schedule_id):
    row = db.session.get(ScanSchedule, schedule_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "a JSON body is required"}), 400
    ok, error = _validate(payload, current=row)
    if error:
        return error
    fields, confirmed = ok
    was_enabled = row.enabled
    for key, value in fields.items():
        setattr(row, key, value)
    actor = _actor(payload)
    if confirmed:
        db.session.flush()
        db.session.refresh(row, ["asset"])
        schedules.confirm(row, actor)
    state = ("" if row.enabled == was_enabled else (" and resumed" if row.enabled else " and paused"))
    audit.record("scan", "schedule_updated",
                 f"Scheduled scan “{row.name}” updated{state}: {_what(row)}"
                 + (f"; standing permission confirmed by {row.confirmed_by} (authorization {row.authorization_ref})"
                    if confirmed else ""), actor=actor)
    db.session.commit()
    return jsonify(schedules.view(row))


@bp.delete("/<schedule_id>")
def delete_schedule(schedule_id):
    row = db.session.get(ScanSchedule, schedule_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    audit.record("scan", "schedule_deleted", f"Scheduled scan “{row.name}” removed", actor=_actor(payload))
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True})


@bp.post("/<schedule_id>/run")
def run_now(schedule_id):
    row = db.session.get(ScanSchedule, schedule_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    row = schedules.run(current_app._get_current_object(), row, actor=_actor(payload))
    if row.last_status == "started":
        return jsonify(schedules.view(row))
    return jsonify({**schedules.view(row), "error": row.last_detail}), 409   # the schedule, and why nothing started
