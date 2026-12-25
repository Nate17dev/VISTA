"""Blind spots: what has not been checked, per asset."""
from flask import Blueprint, jsonify

from ..scanning import coverage

bp = Blueprint("coverage", __name__, url_prefix="/api/coverage")


@bp.get("")
def list_coverage():
    return jsonify({"max_age_days": coverage.MAX_AGE_DAYS, "assets": coverage.for_assets()})
