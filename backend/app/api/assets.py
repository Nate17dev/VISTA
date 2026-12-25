"""Registered hosts and their scan authorization.

This is the server side of the authorization gate the console shows: a
host can be registered as unauthorized, but it cannot be scanned until an
operator records who authorized it and the reference for that permission.
"""
import logging

from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from .. import assets_import, audit
from ..models import db, Asset, utcnow
from ..scanning import folders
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
    kind = payload.get("kind", "host")
    if kind not in ("host", folders.KIND):
        return jsonify({"error": "kind must be host or folder"}), 400
    try:
        host = folders.canonical(payload.get("path")) if kind == folders.KIND else normalize_target(payload.get("host"))
    except InvalidTarget as exc:
        return jsonify({"error": str(exc)}), 400

    environment = payload.get("environment", "lab")
    if environment not in ENVIRONMENTS:
        return jsonify({"error": f"environment must be one of {sorted(ENVIRONMENTS)}"}), 400

    if kind == folders.KIND and any(folders.same(host, a.host) for a in Asset.query.filter_by(kind=folders.KIND)):
        return jsonify({"error": "this folder is already registered"}), 409
    default_name = host.rsplit("/", 1)[-1] if kind == folders.KIND else host
    asset = Asset(kind=kind, host=host, name=_text(payload, "name", 120) or default_name[:120], environment=environment,
                  owner=_text(payload, "owner", 120) or None, os=_text(payload, "os", 120) or None)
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


@bp.post("/import")
def import_assets():
    """{format: csv|nmap, content, environment?, preview?, actor?}. With
    preview, nothing changes: the answer lists what would be added, skipped
    and refused. Imported hosts are never authorized."""
    payload = request.get_json(silent=True) or {}
    existing = {h for (h,) in Asset.query.with_entities(Asset.host).all()}
    try:
        result = assets_import.plan(payload.get("content"), payload.get("format"),
                                    payload.get("environment") or "lab", existing)
    except assets_import.ImportError_ as exc:
        return jsonify({"error": str(exc)}), 400
    body = {"preview": bool(payload.get("preview")), "added": [], "would_add": [],
            "skipped": result["skipped"], "problems": result["problems"],
            "note": "Imported hosts are not authorized: record who authorized each one before it can be scanned."}
    if payload.get("preview"):
        body["would_add"] = [{k: r[k] for k in ("host", "name", "environment", "owner", "os")} for r in result["new"]]
        return jsonify(body)
    actor = _text(payload, "actor", 120) or None
    for row in result["new"]:
        asset = Asset(host=row["host"], name=row["name"], environment=row["environment"],
                      owner=row["owner"], os=row["os"], authorized=False)
        db.session.add(asset)
        db.session.flush()
        body["added"].append(asset.to_dict())
    if body["added"]:
        audit.record("asset", "imported",
                     f"{len(body['added'])} host{'s' if len(body['added']) != 1 else ''} imported from "
                     f"{'CSV' if payload.get('format') == 'csv' else 'an nmap report'} (not authorized)", actor=actor)
    db.session.commit()
    return jsonify(body), 201 if body["added"] else 200


DETAIL_FIELDS = {"name": 120, "owner": 120, "os": 120}


@bp.put("/<asset_id>/details")
def set_details(asset_id):
    """Name, owner and operating system. An empty owner or OS clears it (the
    OS then falls back to nmap's guess, labelled as such)."""
    asset = db.session.get(Asset, asset_id)
    if not asset:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    unknown = set(payload) - set(DETAIL_FIELDS) - {"actor", "environment"}
    if unknown:
        return jsonify({"error": f"unknown fields: {sorted(unknown)}"}), 400
    changed = []
    for field, limit in DETAIL_FIELDS.items():
        if field not in payload:
            continue
        if payload[field] is not None and not isinstance(payload[field], str):
            return jsonify({"error": f"{field} must be text"}), 400
        value = _text(payload, field, limit) or None
        if field == "name" and not value:
            return jsonify({"error": "name cannot be empty"}), 400
        if getattr(asset, field) != value:
            setattr(asset, field, value)
            changed.append(field)
    if "environment" in payload:
        if payload["environment"] not in ENVIRONMENTS:
            return jsonify({"error": f"environment must be one of {sorted(ENVIRONMENTS)}"}), 400
        if asset.environment != payload["environment"]:
            asset.environment = payload["environment"]
            changed.append("environment")
    if changed:
        audit.record("asset", "updated", f"{asset.host} details updated ({', '.join(changed)})",
                     ref_type="asset", ref_id=asset.id, actor=_text(payload, "actor", 120) or None)
    db.session.commit()
    return jsonify(asset.to_dict())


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
