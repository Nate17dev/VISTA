"""Reconnaissance: authorized address ranges and the sweeps run over them.

A range is registered like an asset - it can be added unauthorized, but it
cannot be swept until an operator records who authorized it and the
reference for that permission. Every sweep is confirmed individually.
"""
import logging

from flask import Blueprint, current_app, jsonify, request
from sqlalchemy.exc import IntegrityError

from .. import audit
from ..models import ReconRange, ReconSweep, db
from ..scanning import recon, settings as scan_settings
from .assets import ENVIRONMENTS, _apply_authorization, _text

log = logging.getLogger(__name__)

bp = Blueprint("recon", __name__, url_prefix="/api/recon")


def _range_dict(rng: ReconRange, lab_targets: list[str]) -> dict:
    return {**rng.to_dict(), "size": 2 ** (32 - int(rng.cidr.split("/")[1])), "policy": recon.policy(rng.cidr, lab_targets)}


def _lab() -> list[str]:
    return scan_settings.load()["security"]["lab_targets"]


@bp.get("/ranges")
def list_ranges():
    lab = _lab()
    ranges = ReconRange.query.order_by(ReconRange.created_at.asc()).all()
    return jsonify([_range_dict(r, lab) for r in ranges])


@bp.post("/ranges")
def create_range():
    payload = request.get_json(silent=True) or {}
    try:
        net = recon.parse_cidr(payload.get("cidr"))
    except recon.RangeError as exc:
        return jsonify({"error": str(exc)}), exc.status
    environment = payload.get("environment", "lab")
    if environment not in ENVIRONMENTS:
        return jsonify({"error": f"environment must be one of {sorted(ENVIRONMENTS)}"}), 400
    rng = ReconRange(cidr=str(net), label=_text(payload, "label", 120) or str(net), environment=environment)
    error = _apply_authorization(rng, payload)
    if error:
        return error
    db.session.add(rng)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": f"{net} is already registered"}), 409
    audit.record("recon", "range_registered",
                 f"Range {rng.cidr} registered ({environment}, {'authorized' if rng.authorized else 'not authorized'})",
                 ref_type="recon_range", ref_id=rng.id, actor=rng.authorized_by or _text(payload, "actor", 120), commit=True)
    log.info("recon range registered cidr=%s authorized=%s ref=%s", rng.cidr, rng.authorized, rng.authorization_ref)
    return jsonify(_range_dict(rng, _lab())), 201


@bp.get("/ranges/<range_id>")
def get_range(range_id):
    rng = db.session.get(ReconRange, range_id)
    if not rng:
        return jsonify({"error": "not found"}), 404
    return jsonify({**_range_dict(rng, _lab()), **recon.current_view(rng)})


@bp.put("/ranges/<range_id>/authorization")
def set_range_authorization(range_id):
    rng = db.session.get(ReconRange, range_id)
    if not rng:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    error = _apply_authorization(rng, payload)
    if error:
        return error
    audit.record("recon", "range_authorized" if rng.authorized else "range_deauthorized",
                 f"Range {rng.cidr} " + (f"authorized for sweeping (ref {rng.authorization_ref})" if rng.authorized
                                         else "authorization revoked"),
                 ref_type="recon_range", ref_id=rng.id, actor=rng.authorized_by or _text(payload, "actor", 120),
                 level="info" if rng.authorized else "warning")
    db.session.commit()
    return jsonify(_range_dict(rng, _lab()))


@bp.get("/ranges/<range_id>/sweeps")
def list_sweeps(range_id):
    rng = db.session.get(ReconRange, range_id)
    if not rng:
        return jsonify({"error": "not found"}), 404
    return jsonify([s.to_dict() for s in rng.sweeps])


@bp.post("/ranges/<range_id>/sweeps")
def start_sweep(range_id):
    rng = db.session.get(ReconRange, range_id)
    if not rng:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    try:
        block, options = recon.prepare(rng, payload)
    except recon.RangeError as exc:
        return jsonify({"error": str(exc)}), exc.status
    sweep = recon.create(rng, block, options, _text(payload, "actor", 120) or None)
    recon.start(current_app._get_current_object(), sweep)
    return jsonify(sweep.to_dict()), 202


@bp.get("/sweeps/<sweep_id>")
def get_sweep(sweep_id):
    sweep = db.session.get(ReconSweep, sweep_id)
    if not sweep:
        return jsonify({"error": "not found"}), 404
    return jsonify(sweep.to_dict(with_hosts=True))


@bp.post("/sweeps/<sweep_id>/cancel")
def cancel_sweep(sweep_id):
    sweep = db.session.get(ReconSweep, sweep_id)
    if not sweep:
        return jsonify({"error": "not found"}), 404
    recon.cancel(sweep)
    db.session.refresh(sweep)
    return jsonify(sweep.to_dict())
