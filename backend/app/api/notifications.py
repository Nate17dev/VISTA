"""Webhook notification settings and a test message."""
from flask import Blueprint, jsonify, request

from .. import audit, notify

bp = Blueprint("notifications", __name__, url_prefix="/api/settings/notifications")


def _actor(payload) -> str | None:
    actor = payload.get("actor") if isinstance(payload, dict) else None
    return actor if isinstance(actor, str) else None


@bp.get("")
def get_settings():
    return jsonify(notify.public_view())


@bp.put("")
def put_settings():
    payload = request.get_json(silent=True)
    patch = {k: v for k, v in payload.items() if k != "actor"} if isinstance(payload, dict) else None
    try:
        s = notify.save(patch)
    except notify.SettingsError as exc:
        return jsonify({"error": str(exc)}), 400
    audit.record("settings", "notifications",
                 f"Webhook notifications {'on' if s['enabled'] else 'off'} (new findings: "
                 f"{s['min_severity'] + ' and above' if s['new_findings'] else 'off'}, reports: {'on' if s['reports'] else 'off'}, "
                 f"blind spots: {'on' if s['blind_spots'] else 'off'})",
                 actor=_actor(payload), commit=True)
    return jsonify(notify.public_view())


@bp.post("/test")
def test():
    """Works while notifications are off, so the webhook can be tried first."""
    actor = _actor(request.get_json(silent=True))
    try:
        notify.deliver("test", "VISTA: test notification. The webhook works.")
    except notify.DeliveryError as exc:
        audit.record("settings", "notify_test", f"Webhook test failed: {exc}", actor=actor, level="warning", commit=True)
        return jsonify({"error": str(exc)}), 502
    audit.record("settings", "notify_test", "Webhook test message sent", actor=actor, commit=True)
    return jsonify({"ok": True})
