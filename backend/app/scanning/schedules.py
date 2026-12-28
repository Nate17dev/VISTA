"""Scheduled scans (design: docs/design/scheduled-scans.md).

A schedule starts its scan once per slot - daily at its hour, or weekly on
its weekday at its hour, in this machine's local time - through exactly the
checks a manual scan goes through (`jobs.prepare` and `jobs.create_session`).

Permission is confirmed once, when the schedule is created, edited in a way
that changes what it scans, or turned back on; the schedule keeps who
confirmed it, when, and the asset's authorization reference at that moment.
Before every run the asset must still exist, still be authorized and still
carry that reference. If not, the run is skipped and the schedule is paused
until someone confirms again.

A slot missed while VISTA was closed starts late only within CATCH_UP; after
that it is recorded as missed (a scan starting at an unexpected time can do
harm, unlike a late report). The scheduler runs only while VISTA runs.
"""
import json
import logging
import threading
import time
from datetime import datetime, timedelta

from .. import audit, decisions, scheduling
from ..models import Asset, ScanSchedule, db, utcnow
from ..security import InvalidTarget, normalize_target
from . import coverage_alerts, jobs

log = logging.getLogger(__name__)

CATCH_UP = timedelta(hours=2)
CHECK_EVERY = 60          # seconds between scheduler passes
COVERAGE_EVERY = 3600     # seconds between blind spot checks
_state = {"running": False, "last_pass": None, "last_error": None}


class ConfirmationRequired(ValueError):
    pass


def asset_lookup(asset_id, host):
    if asset_id:
        return db.session.get(Asset, asset_id) if isinstance(asset_id, str) else None
    if host:
        try:
            return Asset.query.filter_by(host=normalize_target(host)).first()
        except InvalidTarget:
            return None
    return None


# ── timing ───────────────────────────────────────────────────────────
def latest_slot(row: ScanSchedule, now: datetime) -> datetime:
    return scheduling.latest_slot(row, now)


def next_slot(row: ScanSchedule, now: datetime) -> datetime:
    return scheduling.next_slot(row, now)


def due_action(row: ScanSchedule, now: datetime) -> str | None:
    """"run" if its latest slot is pending and recent enough, "missed" if it
    is pending but more than CATCH_UP ago, otherwise None."""
    if not row.enabled:
        return None
    slot = scheduling.pending_slot(row, now)
    if slot is None:
        return None
    return "run" if now - slot <= CATCH_UP else "missed"


# ── permission ───────────────────────────────────────────────────────
def permission_problem(row: ScanSchedule) -> str | None:
    """Why the standing permission no longer holds, or None."""
    asset = row.asset
    if asset is None:
        return "the asset was removed"
    if not asset.authorized:
        return f"{asset.host} is no longer authorized for scanning"
    if (asset.authorization_ref or None) != (row.authorization_ref or None):
        return (f"the authorization for {asset.host} changed (confirmed under "
                f"“{row.authorization_ref or 'none'}”, now “{asset.authorization_ref or 'none'}”)")
    return None


def confirm(row: ScanSchedule, actor: str | None) -> None:
    """Records a fresh standing permission for the schedule's asset."""
    row.confirmed_by = actor or "operator"
    row.confirmed_at = utcnow()
    row.authorization_ref = row.asset.authorization_ref if row.asset else None


def _submission(row: ScanSchedule) -> dict:
    return {"asset_id": row.asset_id, "target": row.target, "scanners": json.loads(row.scanners or "[]"),
            "options": json.loads(row.options or "{}"), "confirm_authorized": True}


# ── running ──────────────────────────────────────────────────────────
def _finish(row: ScanSchedule, status: str, detail: str, now: datetime, *, scan_id: str | None = None) -> None:
    row.last_run_at = scheduling.to_utc(now)
    row.last_status, row.last_detail = status, detail[:500]
    if scan_id:
        row.last_scan_id = scan_id


def _pause(row: ScanSchedule, reason: str, now: datetime, actor: str | None) -> None:
    row.enabled = False
    _finish(row, "paused", f"Paused: {reason}. Confirm permission again to resume.", now)
    audit.record("scan", "schedule_paused", f"Scheduled scan “{row.name}” paused and not started: {reason}",
                 actor=actor, level="warning")


def run(app, row: ScanSchedule, *, actor: str | None = None, now: datetime | None = None) -> ScanSchedule:
    """Starts the schedule's scan now, if its permission still holds and a
    manual scan of the same thing would be accepted. Records the outcome."""
    now = now or datetime.now().astimezone()
    problem = permission_problem(row)
    if problem:
        _pause(row, problem, now, actor)
        db.session.commit()
        return row
    try:
        prepared = jobs.prepare(_submission(row), asset_lookup)
        scan = jobs.create_session(prepared, row.target, actor, schedule=row)
    except jobs.SubmissionError as exc:
        db.session.rollback()
        row = db.session.get(ScanSchedule, row.id)
        if exc.status == 403:            # the target itself is refused: never retry unattended
            _pause(row, str(exc), now, actor)
        elif exc.status == 409:          # busy or a scanner unavailable: try again next slot
            _finish(row, "skipped", f"Not started: {exc}", now)
            audit.record("scan", "schedule_skipped", f"Scheduled scan “{row.name}” not started: {exc}", actor=actor)
        else:
            _finish(row, "failed", f"Not started: {exc}", now)
            audit.record("scan", "schedule_failed", f"Scheduled scan “{row.name}” could not start: {exc}",
                         actor=actor, level="warning")
        db.session.commit()
        return row
    except Exception as exc:  # a broken schedule must not stop the scheduler
        log.exception("scheduled scan %s failed", row.id)
        db.session.rollback()
        row = db.session.get(ScanSchedule, row.id)
        _finish(row, "failed", f"Not started: {exc}", now)
        db.session.commit()
        return row
    _finish(row, "started", f"Scan {scan.id[:8]} of {row.target} started with {', '.join(j.scanner for j in scan.jobs)}",
            now, scan_id=scan.id)
    db.session.commit()
    jobs.start(app, scan)
    return row


def record_missed(row: ScanSchedule, now: datetime) -> None:
    slot = latest_slot(row, now)
    _finish(row, "missed", f"VISTA was not running at {slot.strftime('%a %d %b %H:%M')}; the scan was not started "
                           f"late because more than {int(CATCH_UP.total_seconds() // 3600)} hours had passed", now)
    audit.record("scan", "schedule_missed", f"Scheduled scan “{row.name}” missed its {slot.strftime('%a %d %b %H:%M')} slot")
    db.session.commit()


def run_due(app, now: datetime | None = None) -> dict[str, str]:
    """One scheduler pass. Returns {schedule id: what it did}."""
    now = now or datetime.now().astimezone()
    done = {}
    for row in ScanSchedule.query.filter_by(enabled=True).order_by(ScanSchedule.created_at).all():
        action = due_action(row, now)
        if action == "run":
            done[row.id] = run(app, row, now=now).last_status
        elif action == "missed":
            record_missed(row, now)
            done[row.id] = "missed"
    return done


def start(app) -> None:
    """The background scheduler (started by run.py, not by tests)."""
    if _state["running"]:
        return
    _state["running"] = True

    def loop():
        coverage_due = 0.0
        while True:
            try:
                with app.app_context():
                    run_due(app)
                    decisions.expire(app)
                    db.session.remove()
                _state.update(last_pass=utcnow().isoformat(), last_error=None)
            except Exception as exc:
                log.exception("scan scheduler pass failed")
                _state["last_error"] = str(exc)[:300]
            if time.monotonic() >= coverage_due:
                coverage_due = time.monotonic() + COVERAGE_EVERY
                try:
                    with app.app_context():
                        coverage_alerts.check(app)
                except Exception:
                    log.exception("blind spot check failed")
            time.sleep(CHECK_EVERY)

    threading.Thread(target=loop, name="scan-scheduler", daemon=True).start()


def status() -> dict:
    return dict(_state)


# ── create / update ──────────────────────────────────────────────────
SCAN_FIELDS = ("asset_id", "target", "scanners", "options")


def validate(payload: dict, current: ScanSchedule | None = None) -> tuple[dict, bool]:
    """Checks a create/update payload. Returns (fields, needs_confirmation);
    raises ValueError (or jobs.SubmissionError for a scan that could not
    start today). A schedule is checked exactly as a manual scan would be."""
    out = {}
    if "name" in payload or current is None:
        name = payload.get("name")
        if not isinstance(name, str) or not name.strip():
            raise ValueError("name is required")
        out["name"] = name.strip()[:120]
    out.update(scheduling.validate_timing(payload, current))
    if "enabled" in payload:
        if not isinstance(payload["enabled"], bool):
            raise ValueError("enabled must be true or false")
        out["enabled"] = payload["enabled"]

    changes_scan = current is None or any(k in payload for k in SCAN_FIELDS)
    resumes = current is not None and out.get("enabled") is True and not current.enabled
    if changes_scan or resumes:
        submission = _submission(current) if current is not None else {}
        for key in SCAN_FIELDS:
            if key in payload:
                submission[key] = payload[key]
        if current is not None and "asset_id" in payload and "target" not in payload:
            submission["target"] = None          # a new asset scans its own host unless a target is given
        if submission.get("target") is not None and not isinstance(submission["target"], str):
            raise ValueError("target must be a URL or host name")
        if submission.get("target") is None and not submission.get("asset_id"):
            raise ValueError("target or asset_id is required")
        submission["confirm_authorized"] = True   # whether the operator confirmed is checked by the caller
        prepared = jobs.prepare(submission, asset_lookup)
        scanners = [spec["scanner"] for spec in prepared["jobs"]]
        options = submission.get("options") or {}
        out.update(asset_id=prepared["asset"].id,
                   target=(submission.get("target") or prepared["asset"].host)[:2048],
                   scanners=json.dumps(scanners),
                   options=json.dumps({k: v for k, v in options.items() if k in scanners}))
    return out, changes_scan or resumes


def view(row: ScanSchedule) -> dict:
    now = datetime.now().astimezone()
    return row.to_dict(next_run=next_slot(row, now).isoformat() if row.enabled else None)
