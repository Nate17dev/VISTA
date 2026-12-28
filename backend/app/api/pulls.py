from flask import Blueprint, jsonify

from .. import decisions, pulls, tickets
from .tickets import _findings, _payload, _refused, _wrong

bp = Blueprint("pulls", __name__, url_prefix="/api/pulls")
bp.register_error_handler(tickets.TicketError, _wrong)
bp.register_error_handler(decisions.DecisionError, _wrong)
bp.register_error_handler(tickets.ServiceError, _refused)


def _with(act):
    payload = _payload()
    findings = _findings(payload)
    return (jsonify({"error": "finding not found"}), 404) if findings is None else jsonify(act(findings, payload))


@bp.post("/suggest")
def suggest():
    """The package, version and repository, worked out on this computer."""
    return _with(lambda findings, payload: pulls.suggest(findings))


@bp.post("/prepare")
def prepare():
    """Reads the file from GitHub and works out the exact change. Writes nothing there."""
    return _with(lambda findings, payload: pulls.prepare(findings, payload.get("repo")).to_dict())


@bp.post("")
def create():
    p = _payload()
    return jsonify(pulls.create(p.get("id"), p.get("title"), p.get("body"), p.get("actor")).to_dict()), 201
