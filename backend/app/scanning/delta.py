"""New / fixed / still-present findings between a scan and the previous finished
scan of the same asset. Findings are matched on identity_key - the same stable
key the scanners use to deduplicate within a scan - so a re-detected finding is
recognised as unchanged rather than reported as new.

Used by the scan-delta API endpoint and by the scan-completion alert, so the
"what is new" a person sees on screen is exactly what triggers an alert.
"""
import json

from ..models import Finding, Scan

TERMINAL = ("completed", "partial")
SEVERITY_ORDER = ("critical", "high", "medium", "low", "info", "unclassified")
_AUTO = object()


def summary(f: Finding) -> dict:
    return {"id": f.id, "title": f.title, "severity": f.severity, "scanner": f.scanner,
            "url": f.url, "identity_key": f.identity_key, "cvss_score": f.cvss_score}


def logins_used(scan: Scan) -> set:
    return {name for name in (json.loads(j.config or "{}").get("login") for j in scan.jobs) if name}


def previous_scan(scan: Scan):
    """The most recent finished scan of the same asset (or same target, when the
    scan is not tied to an asset) that started before this one and used the
    same site logins. Signed out, a scan cannot see what is behind the login,
    so comparing the two kinds would call those findings fixed."""
    q = Scan.query.filter(Scan.id != scan.id, Scan.status.in_(TERMINAL),
                          Scan.started_at < scan.started_at)
    q = q.filter(Scan.asset_id == scan.asset_id) if scan.asset_id else q.filter(
        Scan.asset_id.is_(None), Scan.target == scan.target)
    used = logins_used(scan)
    return next((s for s in q.order_by(Scan.started_at.desc()) if logins_used(s) == used), None)


def compute(scan: Scan, previous=_AUTO) -> dict:
    """The delta for `scan`. `previous` defaults to the previous finished scan of
    the same asset; pass an explicit Scan (or None for a forced baseline)."""
    if previous is _AUTO:
        previous = previous_scan(scan)
    current = {f.identity_key: f for f in scan.findings}
    if previous is None:
        return {"scan_id": scan.id, "previous_scan_id": None, "baseline": True,
                "counts": {"new": len(current), "fixed": 0, "unchanged": 0},
                "new": [summary(f) for f in current.values()], "fixed": [], "unchanged": []}
    prev = {f.identity_key: f for f in previous.findings}
    new = [summary(f) for k, f in current.items() if k not in prev]
    fixed = [summary(f) for k, f in prev.items() if k not in current]
    unchanged = [summary(f) for k, f in current.items() if k in prev]
    return {"scan_id": scan.id, "previous_scan_id": previous.id, "baseline": False,
            "previous_started_at": previous.started_at.isoformat() if previous.started_at else None,
            "counts": {"new": len(new), "fixed": len(fixed), "unchanged": len(unchanged)},
            "new": new, "fixed": fixed, "unchanged": unchanged}


def new_by_severity(delta: dict) -> dict:
    counts: dict[str, int] = {}
    for f in delta.get("new") or []:
        counts[f["severity"]] = counts.get(f["severity"], 0) + 1
    return counts


def alert_message(delta: dict, target: str) -> str:
    """A one-line alert describing the new findings, worst severity first."""
    by_sev = new_by_severity(delta)
    breakdown = ", ".join(f"{by_sev[s]} {s}" for s in SEVERITY_ORDER if by_sev.get(s))
    n = delta["counts"]["new"]
    return (f"{n} new finding{'s' if n != 1 else ''} on {target} since the previous scan"
            + (f" ({breakdown})" if breakdown else ""))
