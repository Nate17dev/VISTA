"""Registered hosts and their scan authorization.

This is the server side of the authorization gate the console shows: a
host can be registered as unauthorized, but it cannot be scanned until an
operator records who authorized it and the reference for that permission.
"""
import logging

from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from .. import audit
from ..models import db, Asset, utcnow
from ..security import InvalidTarget, normalize_target

log = logging.getLogger(__name__)

bp = Blueprint("assets", __name__, url_prefix="/api/assets")

ENVIRONMENTS = {"production", "staging", "lab"}


def _text(payload: dict, key: str, limit: int) -> str:
    value = payload.get(key)
    return value.strip()[:limit] if isinstance(value, str) else ""


def _apply_authorization(asset: Asset, payload: dict):
    """Returns an error response, or None once the authorization is applied."""
    if not payload.get("authorized"):
        asset.authorized = False
        asset.authorization_ref = None
        asset.authorized_by = None
        asset.authorized_at = None
        return None
    reference = _text(payload, "authorization_ref", 255)
    approver = _text(payload, "authorized_by", 120)
    if not reference or not approver:
        return jsonify({"error": "authorization requires authorization_ref and authorized_by"}), 400
    asset.authorized = True
    asset.authorization_ref = reference
    asset.authorized_by = approver
    asset.authorized_at = utcnow()
    return None


@bp.get("")
def list_assets():
    assets = Asset.query.order_by(Asset.created_at.desc()).all()
    return jsonify([a.to_dict() for a in assets])


@bp.get("/<asset_id>")
def get_asset(asset_id):
    asset = db.session.get(Asset, asset_id)
    if not asset:
        return jsonify({"error": "not found"}), 404
    return jsonify(asset.to_dict())


@bp.post("")
def create_asset():
    payload = request.get_json(silent=True) or {}
    try:
        host = normalize_target(payload.get("host"))
    except InvalidTarget as exc:
        return jsonify({"error": str(exc)}), 400

    environment = payload.get("environment", "lab")
    if environment not in ENVIRONMENTS:
        return jsonify({"error": f"environment must be one of {sorted(ENVIRONMENTS)}"}), 400

    asset = Asset(host=host, name=_text(payload, "name", 120) or host, environment=environment)
    error = _apply_authorization(asset, payload)
    if error:
        return error

    db.session.add(asset)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "this host is already registered"}), 409
    audit.record("asset", "registered",
                 f"{asset.host} registered ({environment}, {'authorized' if asset.authorized else 'not authorized'})",
                 ref_type="asset", ref_id=asset.id, actor=asset.authorized_by or _text(payload, "actor", 120),
                 commit=True)
    log.info("asset registered host=%s authorized=%s ref=%s", asset.host, asset.authorized, asset.authorization_ref)
    return jsonify(asset.to_dict()), 201


@bp.put("/<asset_id>/authorization")
def set_authorization(asset_id):
    asset = db.session.get(Asset, asset_id)
    if not asset:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    error = _apply_authorization(asset, payload)
    if error:
        return error
    audit.record("asset", "authorized" if asset.authorized else "deauthorized",
                 f"{asset.host} {'authorized for scanning (ref ' + asset.authorization_ref + ')' if asset.authorized else 'authorization revoked'}",
                 ref_type="asset", ref_id=asset.id, actor=asset.authorized_by or _text(payload, "actor", 120),
                 level="info" if asset.authorized else "warning")
    db.session.commit()
    log.info("asset authorization changed host=%s authorized=%s ref=%s", asset.host, asset.authorized, asset.authorization_ref)
    return jsonify(asset.to_dict())
