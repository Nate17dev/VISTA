"""Decisions about findings: a risk someone accepts for a while, or a false alarm.

A decision belongs to a check at a place (target + fingerprint), not to one
scan's row, so it carries over to later scans. It stops applying

  * when its end date passes (an accepted risk always has one);
  * to a finding that is more severe than the one that was decided on;
  * when someone withdraws it.

Whether it applies is worked out on every read, so a finding is open again the
moment its date passes, even if nothing was running. What the scheduler and
the end of a scan add is the record and the alert.

An accepted risk is still a weakness: it leaves the to-do lists but keeps
counting in the score and in attack paths. A false alarm counts nowhere.
"""
import logging
from datetime import date, datetime, time, timedelta, timezone

from . import audit, notify
from .analysis.priority import SEVERITY_ORDER
from .models import Finding, FindingDecision, Scan, db, utcnow
from .scheduling import local, to_utc

log = logging.getLogger(__name__)

ACCEPTED, FALSE_ALARM = "accepted", "false_alarm"
LABEL = {ACCEPTED: "Accepted risk", FALSE_ALARM: "False alarm"}
MAX_DAYS = 366
MAX_REASON = 500
MAX_FINDINGS = 200
TARGETS_SHOWN = 5


class DecisionError(ValueError):
    pass


def _naive(moment: datetime | None) -> datetime:
    return to_utc(moment) if moment else datetime.now(timezone.utc).replace(tzinfo=None)


def key_of(target: str | None, finding: Finding) -> tuple[str, str]:
    # Findings from before fingerprints existed still have the re-test key.
    return target or "", finding.fingerprint or f"id:{finding.identity_key[:480]}"


# ── reading ──────────────────────────────────────────────────────────
def current(now: datetime | None = None) -> dict[tuple[str, str], FindingDecision]:
    """Every decision in force, by what it is about."""
    rows = FindingDecision.query.filter(FindingDecision.ended_at.is_(None),
                                        db.or_(FindingDecision.expires_at.is_(None), FindingDecision.expires_at > _naive(now)))
    return {(r.target, r.finding_key): r for r in rows.order_by(FindingDecision.created_at)}


def _worse(finding: Finding, row: FindingDecision) -> bool:
    return SEVERITY_ORDER.get(finding.severity, 4) < SEVERITY_ORDER.get(row.severity, 4)


def for_finding(finding: Finding, table: dict) -> FindingDecision | None:
    row = table.get(key_of(finding.scan.target if finding.scan else None, finding))
    return None if row is None or _worse(finding, row) else row


def attach(data: dict, finding: Finding, table: dict) -> dict:
    """Adds `decision` to a finding's dict: what analysis, reports and the app read."""
    row = for_finding(finding, table)
    data["decision"] = row.to_dict() if row else None
    return data


def last_day(row: FindingDecision) -> str | None:
    """The last day an accepted risk holds, on this computer's clock."""
    return (local(row.expires_at) - timedelta(seconds=1)).date().isoformat() if row.expires_at else None


def history(finding: Finding) -> list[dict]:
    target, key = key_of(finding.scan.target if finding.scan else None, finding)
    rows = FindingDecision.query.filter_by(target=target, finding_key=key).order_by(FindingDecision.created_at.desc()).limit(20)
    return [r.to_dict() for r in rows]


# ── deciding ─────────────────────────────────────────────────────────
def _text(value, name: str, limit: int) -> str:
    text = value.strip() if isinstance(value, str) else ""
    if not text:
        raise DecisionError(f"{name} is required")
    if len(text) > limit:
        raise DecisionError(f"{name} must be at most {limit} characters")
    return text


def _end_of(until, today: date) -> datetime:
    """The end of that day on this computer's clock, as the database stores it."""
    try:
        day = date.fromisoformat(until) if isinstance(until, str) and len(until) == 10 else None
    except ValueError:
        day = None
    if day is None:
        raise DecisionError("an accepted risk needs an end date (YYYY-MM-DD)")
    if not today <= day <= today + timedelta(days=MAX_DAYS):
        raise DecisionError("the end date must be between today and one year from now")
    return to_utc(datetime.combine(day + timedelta(days=1), time()).astimezone())


def _end(row: FindingDecision, why: str, actor: str | None = None, when: datetime | None = None) -> None:
    row.ended_at, row.end_reason, row.ended_by = when or utcnow(), why, actor


def _groups(findings: list[Finding]) -> dict[tuple[str, str], Finding]:
    """One per check and place, keeping the most severe."""
    out: dict[tuple[str, str], Finding] = {}
    for f in findings:
        key = key_of(f.scan.target if f.scan else None, f)
        if key not in out or SEVERITY_ORDER.get(f.severity, 4) < SEVERITY_ORDER.get(out[key].severity, 4):
            out[key] = f
    return out


def decide(findings: list[Finding], payload: dict) -> None:
    kind = payload.get("kind")
    if kind not in LABEL:
        raise DecisionError(f"kind must be one of {list(LABEL)}")
    reason = _text(payload.get("reason"), "a reason", MAX_REASON)
    actor = _text(payload.get("actor"), "who decided", 120)
    expires = _end_of(payload.get("until"), datetime.now().date()) if kind == ACCEPTED else None
    groups = _groups(findings)
    touched = set()
    for (target, key), f in groups.items():
        for old in FindingDecision.query.filter_by(target=target, finding_key=key, ended_at=None):
            _end(old, "replaced", actor)
            if old.kind == FALSE_ALARM:
                touched.add((target, key))
        db.session.add(FindingDecision(target=target, finding_key=key, kind=kind, reason=reason, decided_by=actor,
                                       title=f.title, severity=f.severity, expires_at=expires))
        if kind == FALSE_ALARM:
            touched.add((target, key))
        what = f"accepted as a risk until {payload['until']}" if kind == ACCEPTED else "marked as a false alarm"
        audit.record("finding", kind, f"{f.title} on {target} {what}: {reason}", ref_type="finding", ref_id=f.id, actor=actor)
    _rescore(touched)
    db.session.commit()


def withdraw(findings: list[Finding], actor: str | None) -> int:
    actor = _text(actor, "who decided", 120)
    ended, touched = 0, set()
    for (target, key), f in _groups(findings).items():
        for row in FindingDecision.query.filter_by(target=target, finding_key=key, ended_at=None):
            _end(row, "withdrawn", actor)
            ended += 1
            if row.kind == FALSE_ALARM:
                touched.add((target, key))
            audit.record("finding", "reopened", f"{f.title} on {target} is open again: {LABEL[row.kind].lower()} withdrawn",
                         ref_type="finding", ref_id=f.id, actor=actor)
    _rescore(touched)
    db.session.commit()
    return ended


# ── ending by themselves ─────────────────────────────────────────────
def _alert(app, rows: list[tuple[FindingDecision, str, str | None]], scan_id: str | None = None) -> str:
    """Records each one; the webhook gets counts and targets, never titles."""
    from .scanning import folders
    from .models import Asset
    named = {a.host: a.name for a in Asset.query.filter_by(kind=folders.KIND)}    # a folder's path stays on this computer
    for row, why, finding_id in rows:
        audit.record("finding", "reopened", f"{row.title} on {row.target} is open again: {why}",
                     ref_type="finding" if finding_id else None, ref_id=finding_id, level="warning")
    targets = list(dict.fromkeys(named.get(r.target, r.target) for r, _, _ in rows))
    more = f" and {len(targets) - TARGETS_SHOWN} more" if len(targets) > TARGETS_SHOWN else ""
    n = len(rows)
    text = f"{n} decided finding{'s are' if n != 1 else ' is'} open again on {', '.join(targets[:TARGETS_SHOWN])}{more}"
    db.session.commit()
    notify.reopened(app, text, scan_id)
    return text


def expire(app, now: datetime | None = None) -> str | None:
    """Closes decisions whose end date has passed and says so, once."""
    moment = _naive(now)
    rows = FindingDecision.query.filter(FindingDecision.ended_at.is_(None), FindingDecision.expires_at <= moment).all()
    if not rows:
        return None
    for row in rows:
        _end(row, "expired", when=row.expires_at)
    return _alert(app, [(row, "its end date has passed", _latest_id(row)) for row in rows])


def _latest_id(row: FindingDecision) -> str | None:
    q = db.session.query(Finding.id).join(Scan, Finding.scan_id == Scan.id).filter(Scan.target == row.target)
    q = q.filter(Finding.identity_key == row.finding_key[3:]) if row.finding_key.startswith("id:") else q.filter(Finding.fingerprint == row.finding_key)
    found = q.order_by(Finding.detected_at.desc()).first()
    return found[0] if found else None


def after_scan(app, scan: Scan) -> None:
    """Ends decisions on findings this scan found to be more severe than when
    they were decided on. Never breaks the scan it follows."""
    try:
        table = current()
        rows = {}
        for f in scan.findings:
            row = table.get(key_of(scan.target, f))
            if row and _worse(f, row):
                rows[row.id] = (row, f"now {f.severity}, it was {row.severity}", f.id)
        if not rows:
            return
        for row, _, _ in rows.values():
            _end(row, "worse")
        _rescore({(r.target, r.finding_key) for r, _, _ in rows.values() if r.kind == FALSE_ALARM})
        _alert(app, list(rows.values()), scan.id)
    except Exception:
        log.exception("checking decisions failed after scan %s", scan.id)
        db.session.rollback()


# ── score ────────────────────────────────────────────────────────────
def _rescore(keys: set[tuple[str, str]]) -> None:
    """Scores again the finished scans that contain these findings: a false
    alarm was never a weakness, so it should not have cost points either."""
    if not keys:
        return
    from .scanning.jobs import score_of
    db.session.flush()
    table = current()
    for scan in Scan.query.filter(Scan.target.in_({t for t, _ in keys}), Scan.core_score.isnot(None)):
        if any(key_of(scan.target, f) in keys for f in scan.findings):
            scan.core_score = score_of(scan, table)
