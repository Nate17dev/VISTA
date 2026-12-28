"""Threat watch.

GET /api/threats            known flaws that turned dangerous in the last 30 days, and how fresh the lists are
PUT /api/threats/settings   {auto_update}: whether the lists are downloaded every day by themselves
"""
from flask import Blueprint, jsonify, request

from ..ops import intel, threats

bp = Blueprint("threats", __name__, url_prefix="/api/threats")


def _view() -> dict:
    return {"auto_update": intel.auto_update(), "lists": intel.freshness(), "threats": threats.recent()}


@bp.get("")
def get_threats():
    return jsonify(_view())


@bp.put("/settings")
def put_settings():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or set(payload) != {"auto_update"} or not isinstance(payload["auto_update"], bool):
        return jsonify({"error": "auto_update must be true or false"}), 400
    intel.set_auto_update(payload["auto_update"])
    return jsonify(_view())
