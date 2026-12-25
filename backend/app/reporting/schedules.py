"""Scheduled reports.

A schedule is due once per slot: daily at its hour, or weekly on its
weekday at its hour, in this machine's local time. A slot that passed while
VISTA was closed is caught up once when it next runs (never more than once),
and a slot that passed before the schedule was created is not.

Running a schedule renders the newest finished (completed or partial) scan
of its asset, or of the whole workspace, with the schedule's saved report
options into the "scheduled" folder under VISTA's reports directory. It
reads results only: it never starts a scan or changes a finding.
"""
import json
import logging
import re
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

from .. import audit, notify, scheduling
from ..models import ReportSchedule, Scan, db, utcnow
from . import options as report_options
from .generate import FORMATS, choices as option_choices, render

log = logging.getLogger(__name__)

CADENCES = scheduling.CADENCES
FINISHED = ("completed", "partial")
CHECK_EVERY = 60          # seconds between scheduler passes
_state = {"running": False, "last_pass": None, "last_error": None}


def latest_slot(row: ReportSchedule, now: datetime) -> datetime:
    """The most recent slot at or before `now` (aware, local)."""
    return scheduling.latest_slot(row, now)


def next_slot(row: ReportSchedule, now: datetime) -> datetime:
    return scheduling.next_slot(row, now)


def is_due(row: ReportSchedule, now: datetime) -> bool:
    """Reports catch a missed slot up once, however late (see the module docstring)."""
    return bool(row.enabled) and scheduling.pending_slot(row, now) is not None


def newest_scan(row: ReportSchedule) -> Scan | None:
    query = Scan.query.filter(Scan.status.in_(FINISHED))
    if row.asset_id:
        query = query.filter(Scan.asset_id == row.asset_id)
    return query.order_by(Scan.started_at.desc()).first()


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40] or "report"


def output_dir(app) -> Path:
    return Path(app.config["REPORTS_DIR"]) / "scheduled"


def run(app, row: ReportSchedule, *, actor: str | None = None, now: datetime | None = None) -> ReportSchedule:
    """Generates the report now and records the outcome on the schedule."""
    now = now or datetime.now().astimezone()
    row.last_run_at = now.astimezone(timezone.utc).replace(tzinfo=None)
    scan = newest_scan(row)
    target = row.asset.host if row.asset else "the workspace"
    if row.asset_id and not row.asset:
        row.last_status, row.last_detail, row.last_report = "skipped", "the asset was removed", None
    elif not scan:
        row.last_status, row.last_detail, row.last_report = "skipped", f"no finished scan of {target} yet", None
    else:
        try:
            opts = report_options.parse(json.loads(row.options or "{}"))
            name = f"{_slug(row.name)}-{now.strftime('%Y-%m-%d-%H%M')}.{row.format}"
            render(scan, row.format, opts, output_dir(app) / name)
            same = scan.id == row.last_scan_id
            row.last_status, row.last_report, row.last_scan_id = "generated", name, scan.id
            row.last_detail = (f"scan {scan.id[:8]} of {scan.requested_target or scan.target}"
                               + (" (no newer scan since the last report)" if same else ""))
            choices = option_choices(opts)
            audit.record("report", "scheduled",
                         f"{row.format.upper()} report generated for {scan.requested_target or scan.target}"
                         f" · scheduled “{row.name}”" + (f", {', '.join(choices)}" if choices else ""),
                         ref_type="scan", ref_id=scan.id, actor=actor)
        except Exception as exc:  # a broken report must not stop the scheduler
            log.exception("scheduled report %s failed", row.id)
            row.last_status, row.last_detail, row.last_report = "failed", str(exc)[:500], None
            audit.record("report", "failed", f"Scheduled report “{row.name}” failed: {str(exc)[:200]}",
                         actor=actor, level="warning")
    db.session.commit()
    # Skipped runs are routine and stay quiet. The exception text of a failure
    # can hold local paths, so it stays in the activity log.
    if row.last_status == "generated":
        notify.report(app, f"scheduled report “{row.name}” is ready: {row.last_report}", scan.id)
    elif row.last_status == "failed":
        notify.report(app, f"scheduled report “{row.name}” failed. Details are in VISTA's activity log.")
    return row


def run_due(app, now: datetime | None = None) -> list[str]:
    """One scheduler pass. Returns the ids of the schedules it ran."""
    now = now or datetime.now().astimezone()
    ran = []
    for row in ReportSchedule.query.filter_by(enabled=True).all():
        if is_due(row, now):
            run(app, row, now=now)
            ran.append(row.id)
    return ran


def start(app) -> None:
    """The background scheduler (started by run.py, not by tests)."""
    if _state["running"]:
        return
    _state["running"] = True

    def loop():
        while True:
            try:
                with app.app_context():
                    run_due(app)
                    db.session.remove()
                _state.update(last_pass=utcnow().isoformat(), last_error=None)
            except Exception as exc:
                log.exception("report scheduler pass failed")
                _state["last_error"] = str(exc)[:300]
            time.sleep(CHECK_EVERY)

    threading.Thread(target=loop, name="report-scheduler", daemon=True).start()


def status() -> dict:
    return dict(_state)


def validate(payload: dict, current: ReportSchedule | None = None) -> dict:
    """Checks a create/update payload; returns the cleaned fields or raises ValueError."""
    from ..models import Asset
    out = {}
    if "name" in payload or current is None:
        name = payload.get("name")
        if not isinstance(name, str) or not name.strip():
            raise ValueError("name is required")
        out["name"] = name.strip()[:120]
    if "asset_id" in payload:
        asset_id = payload["asset_id"] or None
        if asset_id is not None and not db.session.get(Asset, asset_id):
            raise ValueError("asset not found")
        out["asset_id"] = asset_id
    if "format" in payload or current is None:
        fmt = payload.get("format", "pdf")
        if fmt not in FORMATS:
            raise ValueError(f"format must be one of {sorted(FORMATS)}")
        out["format"] = fmt
    if "options" in payload or current is None:
        raw = payload.get("options") or {}
        if not isinstance(raw, dict):
            raise ValueError("options must be an object")
        try:
            out["options"] = json.dumps(report_options.parse(raw).to_dict())
        except report_options.OptionError as exc:
            raise ValueError(str(exc)) from None
    out.update(scheduling.validate_timing(payload, current))
    if "enabled" in payload:
        if not isinstance(payload["enabled"], bool):
            raise ValueError("enabled must be true or false")
        out["enabled"] = payload["enabled"]
    return out


def view(row: ReportSchedule) -> dict:
    now = datetime.now().astimezone()
    return row.to_dict(next_run=next_slot(row, now).isoformat() if row.enabled else None)
