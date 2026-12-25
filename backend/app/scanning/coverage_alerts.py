"""Alerts for blind spots: told once, when something stops being covered.

VISTA remembers how each asset's areas looked at the last check and compares.
It checks one asset when a scan of it ends, and every asset once an hour,
because an area also goes out of date while nothing happens. It alerts when

  * an area's last usable scan passes MAX_AGE_DAYS, or an asset has been
    registered that long without one;
  * an area that was covered no longer is, or only partly;
  * nmap finds a web or encrypted service that no scan has tested.

The first look at an asset is a baseline: only what is already overdue is
reported. Every alert is in the activity log; the webhook gets it if switched
on. An asset that is being scanned is left for when the scan ends.
"""
import json
import logging
import threading
from datetime import datetime, timezone

from .. import audit, notify
from ..models import Asset, CoverageSeen, Scan, db
from . import coverage, folders

log = logging.getLogger(__name__)

ASSETS_SHOWN = 5
_lock = threading.Lock()


def _snapshot(asset: Asset, result: dict, now: datetime) -> dict:
    counted = [a for a in result["areas"] if a["state"] in coverage.COUNTED]
    registered = coverage._naive(asset.created_at)
    age = (coverage._naive(now) - registered).days if registered else 0
    return {
        "states": {a["id"]: a["state"] for a in result["areas"]},
        "ports": {a["id"]: a["untested_ports"] for a in result["areas"] if a.get("untested_ports") is not None},
        "never": age >= coverage.MAX_AGE_DAYS and all(a["state"] == "not_checked" for a in counted),
    }


def _changes(before: dict | None, after: dict, labels: dict) -> list[str]:
    """What got worse, in VISTA's own words: no scanner output leaves here."""
    old = before or {"states": {}, "ports": {}, "never": False}
    states = after["states"]
    out = []
    if after["never"] and not old["never"]:
        out.append(f"no usable scan in the {coverage.MAX_AGE_DAYS} days since it was added")
    overdue = [labels[k] for k, s in states.items() if s == "outdated" and old["states"].get(k) != "outdated"]
    if overdue:
        out.append(f"not scanned for {coverage.MAX_AGE_DAYS} days: {', '.join(overdue)}")
    lost = [labels[k] for k, s in states.items() if s == "not_checked" and old["states"].get(k) in ("checked", "partial")]
    if lost:
        out.append(f"no longer checked: {', '.join(lost)}")
    partly = [labels[k] for k, s in states.items() if s == "partial" and old["states"].get(k) == "checked"]
    if partly:
        out.append(f"now only partly checked: {', '.join(partly)}")
    for key, what in (("web_app", "web server"), ("encryption", "encrypted service")):
        if key in after["ports"] and key in old["ports"]:       # otherwise there is nothing to compare with
            new = [p for p in after["ports"][key] if p not in old["ports"][key]]
            if new:
                out.append(f"untested {what} on {coverage._ports_text(new)}")
    return out


def _load(row: CoverageSeen | None) -> dict | None:
    try:
        return json.loads(row.seen) if row else None
    except ValueError:
        return None


def check(app, scan: Scan | None = None, now: datetime | None = None) -> str | None:
    """Compares, remembers and alerts; for `scan`'s asset, or for all of them.
    Returns the alert text, if there was one."""
    now = now or datetime.now(timezone.utc)
    with _lock:
        seen = {row.asset_id: row for row in CoverageSeen.query}
        busy = {asset_id for (asset_id,) in db.session.query(Scan.asset_id).filter(Scan.status.in_(("pending", "running")))}
        assets = {a.id: a for a in Asset.query}
        parts = []
        for result in coverage.for_assets(now, scan.asset_id if scan else None):
            asset = assets[result["asset"]["id"]]
            if not asset.authorized or asset.id in busy:
                continue
            row = seen.get(asset.id)
            before, after = _load(row), _snapshot(asset, result, now)
            changes = _changes(before, after, {a["id"]: a["label"] for a in result["areas"]})
            after["ports"] = {**(before or {}).get("ports", {}), **after["ports"]}      # an old nmap run hides them for a while
            if after != before:
                if row is None:
                    row = CoverageSeen(asset_id=asset.id)
                    db.session.add(row)
                row.seen = json.dumps(after)
            if changes:     # a project folder goes by its name: its path stays on this computer
                parts.append(f"{asset.name if asset.kind == folders.KIND else asset.host} ({'; '.join(changes)})")
        for asset_id, row in seen.items():
            if asset_id not in assets:
                db.session.delete(row)
        text = None
        if parts:
            more = f" and {len(parts) - ASSETS_SHOWN} more" if len(parts) > ASSETS_SHOWN else ""
            text = f"New blind spots on {', '.join(parts[:ASSETS_SHOWN])}{more}"
            audit.record("scan", "blind_spots", text, ref_type="scan" if scan else None, ref_id=scan.id if scan else None, level="warning")
        db.session.commit()
    if text:
        notify.blind_spots(app, text, scan.id if scan else None)
    return text


def after_scan(app, scan: Scan) -> None:
    """Never breaks the scan it follows."""
    try:
        if scan.asset_id:
            check(app, scan)
    except Exception:
        log.exception("blind spot check failed after scan %s", scan.id)
        db.session.rollback()
