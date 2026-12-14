"""Scheduled reports.

GET    /api/reports/schedules                 list (with next run and the scheduler's state)
POST   /api/reports/schedules                 {name, asset_id?, format, options, cadence, weekday?, hour, actor?}
PUT    /api/reports/schedules/<id>            any of the above, or {enabled}
DELETE /api/reports/schedules/<id>            the schedule only; reports it wrote stay on disk
POST   /api/reports/schedules/<id>/run        generate now
GET    /api/reports/schedules/<id>/download   the last report it wrote
"""
from flask import Blueprint, current_app, jsonify, request, send_file

from .. import audit
from ..models import ReportSchedule, db
from ..reporting import schedules
from ..reporting.generate import FORMATS

bp = Blueprint("report_schedules", __name__, url_prefix="/api/reports/schedules")

WEEKDAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")


def _actor(payload: dict) -> str | None:
    actor = payload.get("actor")
    return actor.strip()[:120] or None if isinstance(actor, str) else None


def _when(row: ReportSchedule) -> str:
    at = f"{row.hour:02d}:00"
    return f"daily at {at}" if row.cadence == "daily" else f"{WEEKDAYS[row.weekday or 0]}s at {at}"


@bp.get("")
def list_schedules():
    rows = ReportSchedule.query.order_by(ReportSchedule.created_at.desc()).all()
    return jsonify({"schedules": [schedules.view(r) for r in rows], "scheduler": schedules.status(),
                    "folder": "scheduled"})


@bp.post("")
def create_schedule():
    payload = request.get_json(silent=True) or {}
    try:
        fields = schedules.validate(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    row = ReportSchedule(**fields, created_by=_actor(payload))
    db.session.add(row)
    db.session.flush()
    audit.record("report", "schedule_created",
                 f"Scheduled report “{row.name}” created ({row.format.upper()}, {_when(row)})",
                 actor=row.created_by)
    db.session.commit()
    return jsonify(schedules.view(row)), 201


@bp.put("/<schedule_id>")
def update_schedule(schedule_id):
    row = db.session.get(ReportSchedule, schedule_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    try:
        fields = schedules.validate(payload, current=row)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    for key, value in fields.items():
        setattr(row, key, value)
    state = "" if "enabled" not in fields else (" (resumed)" if row.enabled else " (paused)")
    audit.record("report", "schedule_updated", f"Scheduled report “{row.name}” updated{state}, {_when(row)}",
                 actor=_actor(payload))
    db.session.commit()
    return jsonify(schedules.view(row))


@bp.delete("/<schedule_id>")
def delete_schedule(schedule_id):
    row = db.session.get(ReportSchedule, schedule_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    audit.record("report", "schedule_deleted", f"Scheduled report “{row.name}” removed", actor=_actor(payload))
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True})


@bp.post("/<schedule_id>/run")
def run_now(schedule_id):
    row = db.session.get(ReportSchedule, schedule_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    schedules.run(current_app, row, actor=_actor(payload))
    return jsonify(schedules.view(row)), 200 if row.last_status == "generated" else 409


@bp.get("/<schedule_id>/download")
def download(schedule_id):
    row = db.session.get(ReportSchedule, schedule_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    if not row.last_report:
        return jsonify({"error": "this schedule has not written a report yet"}), 404
    path = schedules.output_dir(current_app) / row.last_report
    if not path.is_file():
        return jsonify({"error": "the report file is no longer in the reports folder"}), 404
    return send_file(path, mimetype=FORMATS[row.format], as_attachment=True, download_name=row.last_report)
