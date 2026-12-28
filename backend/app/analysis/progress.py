"""Whether things are getting safer: score per week, how long fixes take, what
is overdue and what came back. Worked out from the recorded scans each time.

Scans differ in what they look at, so a finding that is missing from a scan is
not proof of a fix. It counts as gone only when

  * a re-test did not find it any more, or
  * a later scan ran the same scanner to the end, on the same address and with
    options at least as wide, and did not report it.

In the same way a finding is "new" only if an earlier scan already looked for
it; otherwise it was simply seen for the first time. Informational findings
and false alarms are left out.
"""
import json
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from statistics import median

from .. import config as app_config, decisions
from ..models import Event, Finding, Scan, ScanJob, db
from ..ops import kev

SEVERITIES = ("critical", "high", "medium", "low")
DEFAULT_LIMITS = {"critical": 7, "high": 30, "medium": 90, "low": 180}     # days to fix
WEEKS = (4, 12, 26, 52)
LISTED = 50
# how fast or in which format a scanner worked, not what it looked at
_SPEED = {"rate_limit", "request_timeout", "timeout_seconds", "concurrency", "format", "spider_minutes", "active_minutes", "ajax_minutes"}


class LimitError(ValueError):
    pass


# ── the time allowed for a fix ───────────────────────────────────────
def _file():
    return app_config.CONFIG_DIR / "progress.json"


def limits() -> dict:
    try:
        saved = json.loads(_file().read_text(encoding="utf-8"))["limits"]
        return _checked(saved)
    except (OSError, ValueError, KeyError, TypeError):
        return dict(DEFAULT_LIMITS)


def _checked(value) -> dict:
    if not isinstance(value, dict) or set(value) != set(SEVERITIES):
        raise LimitError(f"limits must give the days for {', '.join(SEVERITIES)}")
    for name, days in value.items():
        if isinstance(days, bool) or not isinstance(days, int) or not 1 <= days <= 365:
            raise LimitError(f"the days for {name} must be a whole number between 1 and 365")
    return {s: value[s] for s in SEVERITIES}


def set_limits(value) -> dict:
    clean = _checked(value)
    _file().parent.mkdir(parents=True, exist_ok=True)
    _file().write_text(json.dumps({"limits": clean}), encoding="utf-8")
    return clean


# ── comparing what two scans looked at ───────────────────────────────
def _config(job) -> dict:
    try:
        value = json.loads(job.config or "{}")
    except ValueError:
        return {}
    return value if isinstance(value, dict) else {}


def _as_wide(key: str, new, old) -> bool:
    if key in ("categories", "tags"):           # none chosen means all
        return not new or (bool(old) and set(old) <= set(new))
    if key == "severities":
        return set(old or []) <= set(new or [])
    if key == "exclude_ids":
        return set(new or []) <= set(old or [])
    if key == "mode":
        return new == old or new == "active"
    if isinstance(old, bool) or isinstance(new, bool):
        return new == old if key == "use_ssl" else bool(new) or not old
    return new == old


def covers(new, old) -> bool:
    """Whether job `new` would have seen everything job `old` could see."""
    if new.scanner != old.scanner or new.target != old.target:
        return False
    a, b = _config(new), _config(old)
    return all(_as_wide(k, a.get(k), b.get(k)) for k in (set(a) | set(b)) - _SPEED)


def _host_was_down(jobs) -> bool:
    """nmap saw no open port at all: the other scanners then found nothing for that reason."""
    for job in jobs:
        if job.scanner == "nmap" and job.status == "completed":
            try:
                if (json.loads(job.parse_notes or "{}") or {}).get("open_ports") == []:
                    return True
            except (ValueError, AttributeError):
                pass
    return False


# ── the life of each finding ─────────────────────────────────────────
class _Issue:
    def __init__(self, key: str):
        self.key, self.spells, self.job, self.row = key, [], None, None

    @property
    def open(self) -> bool:
        return bool(self.spells) and self.spells[-1]["closed"] is None

    def close(self, when) -> None:
        if self.open and when >= self.spells[-1]["opened"]:
            self.spells[-1]["closed"] = when


def _when(scan) -> datetime:
    return scan.finished_at or scan.started_at


def _lives(scans, rows, jobs, fixed_events) -> dict[str, _Issue]:
    """One target's findings through its scans, oldest first."""
    issues: dict[str, _Issue] = {}
    looked: list = []                                # completed jobs so far
    of_row = {r.id: r.fingerprint or f"id:{r.identity_key}" for found in rows.values() for r in found}
    events = sorted((e for e in fixed_events if e.ref_id in of_row), key=lambda e: e.ts)

    def retests(until):
        while events and (until is None or events[0].ts <= until):
            event = events.pop(0)
            if of_row[event.ref_id] in issues:
                issues[of_row[event.ref_id]].close(event.ts)
    for scan in scans:
        when, done = _when(scan), [j for j in jobs[scan.id] if j.status == "completed"]
        retests(when)
        by_id, here = {j.id: j for j in jobs[scan.id]}, set()
        for row in rows[scan.id]:
            key = of_row[row.id]
            here.add(key)
            issue = issues.setdefault(key, _Issue(key))
            job = by_id.get(row.job_id)
            if not issue.open:
                known = bool(issue.spells) or (job is not None and any(covers(j, job) for j in looked))
                issue.spells.append({"opened": when, "closed": None, "new": known})
            issue.job, issue.row = job or issue.job, row
        if not _host_was_down(jobs[scan.id]):
            for key, issue in issues.items():
                if issue.open and key not in here and issue.job is not None and any(covers(j, issue.job) for j in done):
                    issue.close(when)
        looked += done
    retests(None)
    return issues


def _latest(scans):
    """The scan that stands for the target now, by the app's rule: a partial
    one counts only where no completed one exists."""
    return max(scans, key=lambda s: (s.status == "completed", s.started_at or datetime.min), default=None)


def _compare(now_jobs, then_jobs) -> str:
    """Whether the newer of two scans looked at the same, more or less."""
    now_jobs, then_jobs = ([j for j in jobs if j.status == "completed"] for jobs in (now_jobs, then_jobs))
    more = any(not any(covers(t, n) for t in then_jobs) for n in now_jobs)
    less = any(not any(covers(n, t) for n in now_jobs) for t in then_jobs)
    return "different" if more and less else "more" if more else "less" if less else "same"


def _iso(value: datetime | None) -> str | None:
    return value.replace(tzinfo=timezone.utc).isoformat() if value else None


def _naive(value: datetime | None) -> datetime:
    value = value or datetime.now(timezone.utc)
    return value.astimezone(timezone.utc).replace(tzinfo=None) if value.tzinfo else value


def compute(weeks: int = 12, now: datetime | None = None, target: str | None = None) -> dict:
    now = _naive(now)
    start = now - timedelta(weeks=weeks)
    query = Scan.query.filter(Scan.status.in_(("completed", "partial")), Scan.started_at <= now)
    if target is not None:
        query = query.filter(Scan.target == target)
    by_target = defaultdict(list)
    for scan in query.order_by(Scan.started_at):
        if _when(scan) is not None and _when(scan) <= now:
            by_target[scan.target].append(scan)
    wanted = {s.id for scans in by_target.values() for s in scans}
    jobs, rows = defaultdict(list), defaultdict(list)
    for job in ScanJob.query:
        if job.scan_id in wanted:
            jobs[job.scan_id].append(job)
    for row in db.session.query(Finding.id, Finding.scan_id, Finding.job_id, Finding.fingerprint, Finding.identity_key, Finding.scanner,
                                Finding.severity, Finding.title, Finding.verify_status, Finding.cve_ids).filter(Finding.severity != "info"):
        if row.scan_id in wanted:
            rows[row.scan_id].append(row)
    fixed_events = Event.query.filter(Event.ref_type == "finding", Event.action == "fixed", Event.ts <= now).all()
    decided, allowed = decisions.current(now), limits()

    points = [{"end": now - timedelta(weeks=weeks - i), "scores": [], "found": 0, "fixed": 0} for i in range(weeks + 1)]
    targets, closed, overdue, returned = [], [], [], []
    totals = {"open": 0, "accepted": 0, "overdue": 0, "found": 0, "fixed": 0, "first_seen": 0}
    late = {s: 0 for s in SEVERITIES}

    def week_of(when):
        """The point whose week holds this moment, or None before the period."""
        return None if when <= start else next(p for p in points if when <= p["end"])

    for name, scans in by_target.items():
        latest = _latest(scans)
        label = latest.asset.name if latest.asset and latest.asset.kind == "folder" else name
        for point in points:
            shown = _latest([s for s in scans if _when(s) <= point["end"]])
            if shown is not None and shown.core_score is not None:
                point["scores"].append(shown.core_score)
        scored = [s for s in scans if s.core_score is not None]
        before = _latest([s for s in scored if _when(s) <= start]) or (scored[0] if scored else None)
        if before is not None and latest.core_score is not None:
            alone = before.id == latest.id
            targets.append({"target": name, "label": label, "scans": len(scans), "then": before.core_score, "then_at": _iso(_when(before)),
                            "now": latest.core_score, "now_at": _iso(_when(latest)),
                            "looked_at": None if alone else _compare(jobs[latest.id], jobs[before.id])})
        current = {r.fingerprint or f"id:{r.identity_key}": r for r in rows[latest.id] if r.verify_status != "FIXED"}
        for key, issue in _lives(scans, rows, jobs, fixed_events).items():
            decision = decided.get((name, key))
            worse = decision is not None and decisions._worse(issue.row, decision)
            kind = None if decision is None or worse else decision.kind
            if kind == decisions.FALSE_ALARM:
                continue
            severity = issue.row.severity if issue.row.severity in SEVERITIES else "low"
            for n, spell in enumerate(issue.spells):
                opened, ended = week_of(spell["opened"]), spell["closed"]
                if opened:
                    totals["found" if spell["new"] else "first_seen"] += 1
                    opened["found"] += bool(spell["new"])
                if ended:
                    closed.append((severity, spell["opened"], ended))
                    if week_of(ended):
                        totals["fixed"] += 1
                        week_of(ended)["fixed"] += 1
            open_now = key in current and issue.open
            item = {"finding_id": issue.row.id, "title": issue.row.title, "severity": severity, "target": name, "label": label}
            if len(issue.spells) > 1 and issue.spells[-1]["opened"] > start:
                returned.append({**item, "times": len(issue.spells) - 1, "returned_at": _iso(issue.spells[-1]["opened"]), "open": open_now})
            if not open_now:
                continue
            if kind is not None:
                totals["accepted"] += 1
                continue
            totals["open"] += 1
            attacked = any(kev.lookup(c) for c in _cves(issue.row))
            limit = min(allowed[severity], allowed["critical"]) if attacked else allowed[severity]
            days = (now - issue.spells[-1]["opened"]).days
            if days > limit:
                late[severity] += 1
                overdue.append({**item, "finding_id": current[key].id, "open_days": days, "limit_days": limit, "late_days": days - limit, "attacked": attacked})

    totals["overdue"] = len(overdue)
    alike = [t for t in targets if t["looked_at"] == "same"]
    return {
        "weeks": weeks, "start": _iso(start), "end": _iso(now),
        "points": [{"end": _iso(p["end"]), "score": round(sum(p["scores"]) / len(p["scores"]), 1) if p["scores"] else None,
                    "targets": len(p["scores"]), "found": p["found"], "fixed": p["fixed"]} for p in points],
        "change": {"then": round(sum(t["then"] for t in alike) / len(alike), 1), "now": round(sum(t["now"] for t in alike) / len(alike), 1),
                   "targets": len(alike)} if alike else None,
        "targets": sorted(targets, key=lambda t: (t["now"], t["label"])),
        "fix_times": _fix_times(closed, start, weeks),
        "limits": allowed, "totals": totals, "overdue_by_severity": late,
        "overdue": sorted(overdue, key=lambda o: (SEVERITIES.index(o["severity"]), -o["late_days"], o["title"]))[:LISTED],
        "returned": sorted(returned, key=lambda r: (not r["open"], -r["times"], SEVERITIES.index(r["severity"]), r["title"]))[:LISTED],
    }


def _cves(row) -> list[str]:
    try:
        value = json.loads(row.cve_ids) if row.cve_ids else []
    except ValueError:
        return []
    return [c for c in value if isinstance(c, str)] if isinstance(value, list) else []


def _fix_times(closed, start, weeks) -> list[dict]:
    """Typical (median) days from first seen to confirmed gone, for this period and the one before."""
    earlier = start - timedelta(weeks=weeks)
    out = []
    for severity in SEVERITIES:
        now_days = [(end - begin).total_seconds() / 86400 for s, begin, end in closed if s == severity and end > start]
        before = [(end - begin).total_seconds() / 86400 for s, begin, end in closed if s == severity and earlier < end <= start]
        out.append({"severity": severity, "fixed": len(now_days), "days": round(median(now_days), 1) if now_days else None,
                    "fixed_before": len(before), "days_before": round(median(before), 1) if before else None})
    return out


def sentence(data: dict) -> str:
    """The short answer, only from targets whose scans can be compared."""
    c, t = data["change"], data["totals"]
    if c is None:
        return "There are not two comparable scans of any target yet, so VISTA cannot say whether things are getting safer."
    diff = round(c["now"] - c["then"], 1)
    where = f"on {c['targets']} target{'s' if c['targets'] != 1 else ''} with comparable scans"
    lead = (f"Safer: the score went from {c['then']:g} to {c['now']:g}" if diff >= 1 else f"Less safe: the score went from {c['then']:g} to {c['now']:g}"
            if diff <= -1 else f"About the same: the score is {c['now']:g}")
    return f"{lead} {where}. {t['fixed']} fixed and {t['found']} new in {data['weeks']} weeks."
