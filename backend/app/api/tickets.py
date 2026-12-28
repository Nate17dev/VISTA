from flask import Blueprint, current_app, jsonify, request

from .. import audit, decisions, tickets
from ..models import Finding, Ticket, db
from .decisions import _chosen

bp = Blueprint("tickets", __name__, url_prefix="/api")


def _payload() -> dict:
    payload = request.get_json(silent=True)
    return payload if isinstance(payload, dict) else {}


@bp.errorhandler(tickets.TicketError)
@bp.errorhandler(decisions.DecisionError)
def _wrong(exc):
    return jsonify({"error": str(exc)}), 400


@bp.errorhandler(tickets.ServiceError)
def _refused(exc):
    return jsonify({"error": str(exc)}), 502


def _findings(payload: dict) -> list[Finding] | None:
    """In the order they were given: the first is the one the ticket is about."""
    try:
        found = {f.id: f for f in _chosen(payload)}
    except LookupError:
        return None
    if len(found) > tickets.MAX_FINDINGS:
        raise tickets.TicketError(f"at most {tickets.MAX_FINDINGS} findings in one ticket")
    return [found[i] for i in dict.fromkeys(payload["finding_ids"])]


@bp.post("/tickets/draft")
def draft():
    """The text a ticket would start with. Sends nothing."""
    findings = _findings(_payload())
    return (jsonify({"error": "finding not found"}), 404) if findings is None else jsonify(tickets.draft(findings))


@bp.post("/tickets")
def create():
    payload = _payload()
    findings = _findings(payload)
    if findings is None:
        return jsonify({"error": "finding not found"}), 404
    return jsonify(tickets.create(findings, payload).to_dict()), 201


@bp.post("/tickets/<ticket_id>/check")
def check(ticket_id):
    row = db.session.get(Ticket, ticket_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    tickets.check(current_app._get_current_object(), row)
    return jsonify(row.to_dict())


@bp.get("/settings/tickets")
def get_settings():
    return jsonify(tickets.public_view())


@bp.put("/settings/tickets")
def put_settings():
    payload = _payload()
    actor = payload.pop("actor", None)
    tickets.save(payload)
    audit.record("settings", "tickets", "Ticket settings changed", actor=actor if isinstance(actor, str) else None, commit=True)
    return jsonify(tickets.public_view())


@bp.post("/settings/tickets/check")
def test():
    return jsonify({"ok": True, "message": tickets.test(_payload().get("provider"))})
