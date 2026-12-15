"""VAOC - VISTA Autonomous Operations Center.

GET  /api/ops/status                          every tool's verified state + monitor heartbeat
GET  /api/ops/environment                     OS, CPU, memory, disk, VISTA folders
POST /api/ops/tools/<tool>/verify             start a functional self-test (202)
GET  /api/ops/tools/<tool>/history?limit=     persisted checks, newest first
POST /api/ops/intel/clamav/update             download ClamAV signatures into VISTA's own folder (202)
GET  /api/ops/intel/kev                       CISA Known Exploited Vulnerabilities catalog status
POST /api/ops/intel/kev/update                download the CISA KEV catalog into VISTA's own folder (202)
GET  /api/ops/intel/epss                      FIRST EPSS exploit-likelihood scores status
POST /api/ops/intel/epss/update               download the EPSS scores into VISTA's own folder (202)
GET  /api/ops/intel/history?source=&limit=    intelligence update runs
GET  /api/ops/repairs                         the safe repairs available
POST /api/ops/repairs/<action>                run one (application-owned state only)
"""
from flask import Blueprint, current_app, jsonify, request

from ..ops import epss, intel, kev, service, verify

bp = Blueprint("ops", __name__, url_prefix="/api/ops")


def _actor():
    payload = request.get_json(silent=True) or {}
    a = payload.get("actor")
    return a.strip()[:120] if isinstance(a, str) and a.strip() else None


def _limit(default=20):
    try:
        return min(max(int(request.args.get("limit", default)), 1), 200)
    except ValueError:
        return None


@bp.get("/status")
def get_status():
    return jsonify(service.status())


@bp.get("/environment")
def get_environment():
    return jsonify(service.environment())


@bp.post("/tools/<tool>/verify")
def post_verify(tool):
    if tool not in verify.TOOLS:
        return jsonify({"error": f"unknown tool; one of {list(verify.TOOLS)}"}), 404
    if not service.start_verify(current_app._get_current_object(), tool, _actor()):
        return jsonify({"error": "a self-test of this tool is already running"}), 409
    return jsonify({"started": True, "tool": tool}), 202


@bp.get("/tools/<tool>/history")
def get_history(tool):
    if tool not in verify.TOOLS:
        return jsonify({"error": "unknown tool"}), 404
    limit = _limit()
    if limit is None:
        return jsonify({"error": "limit must be a number"}), 400
    return jsonify(service.history(tool, limit))


@bp.post("/intel/clamav/update")
def post_clamav_update():
    found = verify.detect("clamav", refresh=True)
    freshclam = intel.freshclam_for(found["path"])
    if not freshclam:
        return jsonify({"error": "ClamAV (with freshclam) is not installed"}), 409
    row_id = intel.start_clamav_update(current_app._get_current_object(), freshclam, _actor())
    if row_id is None:
        return jsonify({"error": "a signature update is already running"}), 409
    return jsonify({"started": True, "id": row_id}), 202


@bp.get("/intel/kev")
def get_kev_status():
    return jsonify({**kev.status(), "update_running": intel.is_running("cisa_kev")})


@bp.post("/intel/kev/update")
def post_kev_update():
    row_id = intel.start_kev_update(current_app._get_current_object(), _actor())
    if row_id is None:
        return jsonify({"error": "a KEV catalog update is already running"}), 409
    return jsonify({"started": True, "id": row_id}), 202


@bp.get("/intel/epss")
def get_epss_status():
    return jsonify({**epss.status(), "update_running": intel.is_running("first_epss")})


@bp.post("/intel/epss/update")
def post_epss_update():
    row_id = intel.start_epss_update(current_app._get_current_object(), _actor())
    if row_id is None:
        return jsonify({"error": "an EPSS scores update is already running"}), 409
    return jsonify({"started": True, "id": row_id}), 202


@bp.get("/intel/history")
def get_intel_history():
    limit = _limit()
    if limit is None:
        return jsonify({"error": "limit must be a number"}), 400
    source = request.args.get("source")
    if source and source not in ("clamav", "nuclei", "cisa_kev", "first_epss"):
        return jsonify({"error": "source must be clamav, nuclei, cisa_kev or first_epss"}), 400
    return jsonify(intel.history(source, limit))


@bp.get("/repairs")
def get_repairs():
    return jsonify([{"action": k, "description": v} for k, v in service.REPAIRS.items()])


@bp.post("/repairs/<action>")
def post_repair(action):
    if action not in service.REPAIRS:
        return jsonify({"error": "unknown repair"}), 404
    return jsonify(service.repair(action, _actor()))
