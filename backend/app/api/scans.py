"""Scan sessions: start, list, inspect, cancel.

POST /api/scans    {asset_id | target, scanners?, options?, confirm_authorized: true, actor?}
    target is an http(s) URL or a bare host on a registered, authorized
    asset; confirm_authorized records the operator's statement that they
    may scan it. One job is created per scanner.
DELETE /api/scans/<id>          cancel every active job of the session
DELETE /api/scans/jobs/<id>     cancel one job
"""
import logging

from flask import Blueprint, current_app, jsonify, request

from ..models import db, Asset, Scan, ScanJob, Finding
from ..scanning import jobs
from ..security import InvalidTarget, normalize_target

log = logging.getLogger(__name__)

bp = Blueprint("scans", __name__, url_prefix="/api/scans")


def _asset_lookup(asset_id, host):
    if asset_id:
        return db.session.get(Asset, asset_id) if isinstance(asset_id, str) else None
    if host:
        try:
            return Asset.query.filter_by(host=normalize_target(host)).first()
        except InvalidTarget:
            return None
    return None


@bp.get("")
def list_scans():
    scans = Scan.query.order_by(Scan.started_at.desc()).all()
    return jsonify([s.to_dict() for s in scans])


@bp.post("")
def start_scan():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "a JSON body is required"}), 400
    if payload.get("target") is None and not payload.get("asset_id"):
        return jsonify({"error": "target is required"}), 400
    actor = payload.get("actor").strip()[:120] if isinstance(payload.get("actor"), str) and payload["actor"].strip() else None
    try:
        prepared = jobs.prepare(payload, _asset_lookup)
        scan = jobs.create_session(prepared, payload.get("target") if isinstance(payload.get("target"), str) else None, actor)
    except jobs.SubmissionError as exc:
        db.session.rollback()
        return jsonify({"error": str(exc)}), exc.status
    log.info("scan %s started target=%s scanners=%s authorization_ref=%s", scan.id, scan.requested_target,
             ",".join(j.scanner for j in scan.jobs), prepared["asset"].authorization_ref)
    jobs.start(current_app._get_current_object(), scan)
    return jsonify(scan.to_dict()), 201


@bp.get("/<scan_id>")
def get_scan(scan_id):
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    return jsonify(scan.to_dict())


@bp.delete("/<scan_id>")
def cancel_scan(scan_id):
    """Cancels every pending or running job of the session and stops their
    scanner processes."""
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    jobs.cancel_session(scan)
    db.session.refresh(scan)
    return jsonify(scan.to_dict())


@bp.delete("/jobs/<job_id>")
def cancel_job(job_id):
    job = db.session.get(ScanJob, job_id)
    if not job:
        return jsonify({"error": "not found"}), 404
    jobs.cancel_job(job)
    db.session.refresh(job)
    return jsonify(job.to_dict())


# Scan delta: what changed since the previous completed scan of the same asset.
# No existing scanner wrapper (Sn1per, reNgine, ReconFTW) keeps history, so
# none can answer "what is new, fixed or still present since last time". VISTA
# stores every scan per asset, so it can. Findings are matched on identity_key,
# the same stable key the scanners use to deduplicate within a scan.
_TERMINAL = ("completed", "partial")


def _summary(f: Finding) -> dict:
    return {"id": f.id, "title": f.title, "severity": f.severity, "scanner": f.scanner,
            "url": f.url, "identity_key": f.identity_key, "cvss_score": f.cvss_score}


def _previous_scan(scan: Scan):
    """The most recent finished scan of the same asset (or same target, when the
    scan is not tied to an asset) that started before this one."""
    q = Scan.query.filter(Scan.id != scan.id, Scan.status.in_(_TERMINAL),
                          Scan.started_at < scan.started_at)
    q = q.filter(Scan.asset_id == scan.asset_id) if scan.asset_id else q.filter(
        Scan.asset_id.is_(None), Scan.target == scan.target)
    return q.order_by(Scan.started_at.desc()).first()


@bp.get("/<scan_id>/delta")
def scan_delta(scan_id):
    """New / fixed / still-present findings versus the previous scan of the
    same asset. When there is no earlier scan, every finding is 'new' and
    baseline is true."""
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404

    current = {f.identity_key: f for f in scan.findings}
    prev = _previous_scan(scan)
    if prev is None:
        return jsonify({
            "scan_id": scan.id, "previous_scan_id": None, "baseline": True,
            "counts": {"new": len(current), "fixed": 0, "unchanged": 0},
            "new": [_summary(f) for f in current.values()], "fixed": [], "unchanged": [],
        })

    previous = {f.identity_key: f for f in prev.findings}
    new = [_summary(f) for k, f in current.items() if k not in previous]
    fixed = [_summary(f) for k, f in previous.items() if k not in current]
    unchanged = [_summary(f) for k, f in current.items() if k in previous]
    return jsonify({
        "scan_id": scan.id, "previous_scan_id": prev.id, "baseline": False,
        "previous_started_at": prev.started_at.isoformat() if prev.started_at else None,
        "counts": {"new": len(new), "fixed": len(fixed), "unchanged": len(unchanged)},
        "new": new, "fixed": fixed, "unchanged": unchanged,
    })
