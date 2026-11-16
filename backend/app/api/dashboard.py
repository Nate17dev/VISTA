from flask import Blueprint, jsonify

from ..models import Scan
from ..scanning import registry

bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


def build_component_report():
    """The single source of truth for 'engines online' and score figures.
    Both the dashboard tile and the sidebar call this same function so they
    can never disagree, and scores are rounded once, here, rather than
    separately in two places (91 vs 90.9)."""
    scanners = registry.status()["scanners"]
    online = sum(1 for s in scanners if s.get("available"))
    total = len(scanners)

    scans = Scan.query.filter(Scan.core_score.isnot(None)).all()
    avg_score = round(sum(s.core_score for s in scans) / len(scans), 0) if scans else None

    return {
        "engines_online": online,
        "engines_total": total,
        "average_core_score": avg_score,
        "total_scans": Scan.query.count(),
    }


@bp.get("/summary")
def summary():
    return jsonify(build_component_report())
