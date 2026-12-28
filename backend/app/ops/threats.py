"""Threat watch: says so when a flaw VISTA already found starts being attacked.

VISTA remembers every CVE on each target's current findings, and whether it was
on CISA's list of exploited flaws or had a high EPSS score when it last looked.
It looks right before and right after a list is updated (intel.py), so what
changed in between is news about a known flaw, not a new finding: the scan that
finds something new has its own alert.

The first time a CVE is seen, or the first time a list exists at all, is a
baseline. Nothing is sent then, because "was attacked all along" is not news.
A false alarm or a fixed finding is left out. An accepted risk is not: whoever
accepted it should hear that it is being attacked now.

Nothing about the findings leaves this computer: the lists are downloaded
whole and compared here.
"""
import logging
import re
import threading
from datetime import datetime, timedelta, timezone

from .. import audit, decisions, notify
from ..models import Asset, Finding, Scan, ThreatSeen, db
from . import epss, kev

log = logging.getLogger(__name__)

SHOWN_FOR = timedelta(days=30)
CALM_AGAIN = epss.HIGH / 2      # an EPSS score wobbling around the limit is told once
NAMED = 5
_CVE = re.compile(r"^CVE-\d{4}-\d{4,}$")
_lock = threading.Lock()


def _naive(moment: datetime | None) -> datetime:
    moment = moment or datetime.now(timezone.utc)
    return moment.astimezone(timezone.utc).replace(tzinfo=None) if moment.tzinfo else moment


def _current() -> dict[tuple[str, str], list[tuple[Finding, bool]]]:
    """Real findings of each target's latest scan, by target and CVE,
    with whether each is an accepted risk."""
    # Same rule as the app (src/lib/priority.ts): a partial scan counts only where no completed one exists.
    rows = db.session.query(Scan.id, Scan.target, Scan.status, Scan.started_at).filter(Scan.status.in_(("completed", "partial")))
    latest = {r.target: r.id for r in sorted(rows, key=lambda r: (r.status == "completed", r.started_at or datetime.min))}
    out: dict = {}
    if not latest:
        return out
    table, targets = decisions.current(), {scan_id: target for target, scan_id in latest.items()}
    for f in Finding.query.filter(Finding.cve_ids.isnot(None), Finding.verify_status != "FIXED"):
        if f.scan_id not in targets:
            continue
        decision = decisions.for_finding(f, table)
        if decision and decision.kind == decisions.FALSE_ALARM:
            continue
        for cve in {c.strip().upper() for c in f.to_dict()["cve_ids"] if isinstance(c, str)}:
            if _CVE.match(cve):
                out.setdefault((targets[f.scan_id], cve), []).append((f, decision is not None))
    return out


def _facts(cves: set[str]) -> dict[str, tuple[bool | None, float | None]]:
    """Per CVE: is it on the exploited list, and its EPSS score. None: that list is not here."""
    has_kev, has_epss = kev.status()["available"], epss.status()["available"]
    ordered, scored = sorted(cves), {}
    if has_epss:
        for i in range(0, len(ordered), 500):       # SQLite limits how many values one query takes
            scored.update({s["cve_id"]: s["epss"] for s in epss.scores(ordered[i:i + 500])})
    return {c: (kev.lookup(c) is not None if has_kev else None, scored.get(c, 0.0) if has_epss else None) for c in ordered}


def check(app, now: datetime | None = None) -> str | None:
    """Compares, remembers and alerts. Returns the alert text, if there was one."""
    now = _naive(now)
    with _lock:
        current = _current()
        facts = _facts({cve for _, cve in current})
        seen = {(r.target, r.cve): r for r in ThreatSeen.query}
        attacked, likely = [], []
        for key, found in current.items():
            exploited, score = facts[key[1]]
            row = seen.pop(key, None)
            if row is None:
                db.session.add(ThreatSeen(target=key[0], cve=key[1], exploited=exploited, likely=None if score is None else score >= epss.HIGH))
                continue
            if exploited is not None:
                if exploited and row.exploited is False:
                    row.exploited_at = now
                    attacked.append((key, found))
                row.exploited = exploited
            if score is not None:
                if score >= epss.HIGH:
                    if row.likely is False:
                        row.likely_at = now
                        if not row.exploited:       # being attacked says more than likely to be
                            likely.append((key, found))
                    row.likely = True
                elif row.likely is None or score < CALM_AGAIN:
                    row.likely = False
        for row in seen.values():       # fixed, gone, or a false alarm by now
            db.session.delete(row)
        text = _tell(attacked, likely)
        db.session.commit()
    if text:
        notify.threats(app, text)
    return text


def _tell(attacked: list, likely: list) -> str | None:
    """Records each one with its finding; returns the message for the webhook,
    which has CVE numbers and targets but never a finding's title."""
    from ..scanning import folders
    named = {a.host: a.name for a in Asset.query.filter_by(kind=folders.KIND)}      # a folder's path stays on this computer
    parts = []
    for items, what, note in ((attacked, "now being attacked", "is now being attacked"),
                              (likely, "now likely to be attacked", "is now likely to be attacked within 30 days")):
        if not items:
            continue
        for (target, cve), found in items:
            f, accepted = found[0]
            audit.record("finding", "threat", f"{f.title} on {named.get(target, target)} {note} ({cve})"
                         + (". Its risk was accepted" if accepted else ""), ref_type="finding", ref_id=f.id, level="warning")
        shown = [f"{cve} on {named.get(target, target)}" + (" (accepted risk)" if found[0][1] else "") for (target, cve), found in items]
        more = f" and {len(shown) - NAMED} more" if len(shown) > NAMED else ""
        parts.append(f"{what}: {', '.join(shown[:NAMED])}{more}")
    return f"Flaws found earlier are {'; '.join(parts)}" if parts else None


def recent(now: datetime | None = None) -> list[dict]:
    """What turned dangerous in the last 30 days and is still there, newest first."""
    since = _naive(now) - SHOWN_FOR
    rows = ThreatSeen.query.filter(db.or_(db.and_(ThreatSeen.exploited.is_(True), ThreatSeen.exploited_at >= since),
                                          db.and_(ThreatSeen.likely.is_(True), ThreatSeen.likely_at >= since))).all()
    if not rows:
        return []
    current, out = _current(), []
    for row in rows:
        found = current.get((row.target, row.cve))
        if not found:
            continue
        f, accepted = found[0]
        attacked = bool(row.exploited and row.exploited_at and row.exploited_at >= since)
        out.append({"finding_id": f.id, "title": f.title, "target": row.target, "severity": f.severity, "cve_id": row.cve, "accepted": accepted,
                    "kind": "attacked" if attacked else "likely",
                    "noticed_at": (row.exploited_at if attacked else row.likely_at).replace(tzinfo=timezone.utc).isoformat(),
                    "kev": kev.lookup(row.cve) if attacked else None, "epss": epss.best([row.cve])})
    return sorted(out, key=lambda t: (t["kind"] == "attacked", t["noticed_at"]), reverse=True)


def safely(app) -> None:
    """Never breaks the update it goes with."""
    try:
        check(app)
    except Exception:
        log.exception("threat check failed")
        db.session.rollback()
