import logging
import threading

from flask import Blueprint, current_app, jsonify, request

from ..models import db, Asset, Scan, utcnow
from ..scanning import process
from ..scanning.orchestrator import run_scan
from ..security import InvalidTarget, normalize_target

log = logging.getLogger(__name__)

bp = Blueprint("scans", __name__, url_prefix="/api/scans")


def authorized_asset_for(payload: dict):
    """Resolve the request to a registered, authorized asset.
    Returns (asset, None) or (None, error_response)."""
    asset = None
    if payload.get("asset_id"):
        asset = db.session.get(Asset, payload["asset_id"])
    elif payload.get("target"):
        try:
            host = normalize_target(payload["target"])
        except InvalidTarget as exc:
            return None, (jsonify({"error": str(exc)}), 400)
        asset = Asset.query.filter_by(host=host).first()
    else:
        return None, (jsonify({"error": "target is required"}), 400)

    if not asset:
        return None, (jsonify({"error": "target is not a registered asset; register and authorize it first"}), 403)
    if not asset.authorized:
        return None, (jsonify({"error": "asset is not authorized for scanning"}), 403)
    return asset, None


@bp.get("")
def list_scans():
    scans = Scan.query.order_by(Scan.started_at.desc()).all()
    return jsonify([s.to_dict() for s in scans])


@bp.post("")
def start_scan():
    payload = request.get_json(silent=True) or {}
    asset, error = authorized_asset_for(payload)
    if error:
        return error

    scan = Scan(asset_id=asset.id, target=asset.host, status="pending")
    db.session.add(scan)
    db.session.commit()
    log.info("scan %s started target=%s authorization_ref=%s", scan.id, asset.host, asset.authorization_ref)

    app = current_app._get_current_object()
    socketio = app.extensions.get("socketio")
    thread = threading.Thread(
        target=run_scan, args=(app, socketio, scan.id, asset.host), daemon=True
    )
    thread.start()

    return jsonify(scan.to_dict()), 201


@bp.get("/<scan_id>")
def get_scan(scan_id):
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    return jsonify(scan.to_dict())


@bp.delete("/<scan_id>")
def cancel_scan(scan_id):
    """Cancels a pending or running scan and stops its scanner processes."""
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    if scan.status in ("pending", "running"):
        scan.status = "cancelled"
        scan.stage = None
        scan.finished_at = utcnow()
        db.session.commit()
        process.cancel(scan_id)
        log.info("scan %s cancelled", scan_id)
    return jsonify(scan.to_dict())
