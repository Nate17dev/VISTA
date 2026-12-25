"""Site logins: which exist, and whether one works right now. The login
itself is set in the .env file and is never returned."""
from flask import Blueprint, jsonify, request

from .. import audit
from ..models import Asset
from ..scanning import logins, settings as scan_settings, targets

bp = Blueprint("logins", __name__, url_prefix="/api/settings/logins")


@bp.get("")
def list_logins():
    return jsonify(logins.public_view())


@bp.post("/<name>/check")
def check(name):
    """Opens the login's page with and without it. This sends the login to the
    site, so the same rules as a scan apply: an authorized asset only."""
    payload = request.get_json(silent=True)
    actor = payload.get("actor") if isinstance(payload, dict) and isinstance(payload.get("actor"), str) else None
    try:
        login = logins.get(name)
        target = targets.parse_target(login.origin)
        asset = Asset.query.filter_by(host=target.host).first()
        if not asset or not asset.authorized:
            return jsonify({"error": f"register {target.host} as an asset and authorize it first"}), 403
        targets.check_destination(target, scan_settings.load()["security"]["lab_targets"])
    except logins.LoginError as exc:
        return jsonify({"error": str(exc)}), 400
    except targets.InvalidTarget as exc:
        return jsonify({"error": str(exc)}), 403
    try:
        logins.check(login)
    except logins.LoginError as exc:
        audit.record("settings", "login_check", f"Site login check failed: {exc}", actor=actor, level="warning", commit=True)
        return jsonify({"error": str(exc)}), 502
    audit.record("settings", "login_check", f"Site login “{login.name}” works on {login.origin}", actor=actor, commit=True)
    return jsonify({"ok": True})
