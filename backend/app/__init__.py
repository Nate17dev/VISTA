import io
from pathlib import Path

from flask import Flask, Request, jsonify, send_from_directory
from flask_cors import CORS
from flask_socketio import SocketIO

from .config import Config, REPORTS_DIR
from .models import db
from .security import require_api_token


class VistaRequest(Request):
    """Uploaded files stay in memory. Werkzeug's default spools anything over
    500 KB to a temporary file on disk, which would put untrusted (possibly
    malicious) PDFs on disk. Size is bounded by MAX_CONTENT_LENGTH."""

    def _get_file_stream(self, total_content_length, content_type, filename=None, content_length=None):
        return io.BytesIO()


# The largest legitimate body is a 50 MB PDF plus multipart framing.
MAX_REQUEST_BYTES = 50 * 1024 * 1024 + 256 * 1024


def create_app(static_folder: str | None = None) -> tuple[Flask, SocketIO]:
    app = Flask(__name__, static_folder=static_folder, static_url_path="")
    app.request_class = VistaRequest
    app.config.from_object(Config)
    app.config["REPORTS_DIR"] = str(REPORTS_DIR)
    app.config["MAX_CONTENT_LENGTH"] = MAX_REQUEST_BYTES

    db.init_app(app)
    app.before_request(require_api_token)

    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})
    socketio = SocketIO(
        app, cors_allowed_origins=Config.CORS_ORIGINS, async_mode="threading"
    )
    app.extensions["socketio"] = socketio

    from .api.scans import bp as scans_bp
    from .api.findings import bp as findings_bp
    from .api.reports import bp as reports_bp
    from .api.tools import bp as tools_bp
    from .api.dashboard import bp as dashboard_bp
    from .api.assets import bp as assets_bp
    from .api.ai import bp as ai_bp
    from .api.remediation import bp as remediation_bp
    from .api.activity import bp as activity_bp
    from .api.scanners import bp as scanners_bp
    from .api.pdf import bp as pdf_bp
    from .api.ops import bp as ops_bp
    from .api.recon import bp as recon_bp
    from .api.report_schedules import bp as report_schedules_bp
    from .api.scan_schedules import bp as scan_schedules_bp
    from .api.notifications import bp as notifications_bp
    from .api.logins import bp as logins_bp
    from .api.coverage import bp as coverage_bp
    from .api.decisions import bp as decisions_bp
    from .api.threats import bp as threats_bp
    from .api.progress import bp as progress_bp
    from .api.tickets import bp as tickets_bp
    from .api.pulls import bp as pulls_bp
    from .api.backups import bp as backups_bp

    for bp in (assets_bp, scans_bp, findings_bp, reports_bp, tools_bp, dashboard_bp,
               ai_bp, remediation_bp, activity_bp, scanners_bp, pdf_bp, ops_bp, recon_bp, report_schedules_bp,
               scan_schedules_bp, notifications_bp, logins_bp, coverage_bp, decisions_bp, threats_bp, progress_bp, tickets_bp, pulls_bp, backups_bp):
        app.register_blueprint(bp)

    from .telemetry.socket_events import register_socket_events
    register_socket_events(socketio)

    with app.app_context():
        db.create_all()
        from .migrations import upgrade
        upgrade(db)
        # Jobs still marked active were interrupted when VISTA last stopped.
        from .scanning.jobs import recover_interrupted
        recover_interrupted()
        from .scanning import recon
        recon.recover_interrupted()

    # Any unmatched /api/* path returns a real JSON 404, not the SPA's
    # index.html. The catch-all route below only handles non-API paths.
    @app.errorhandler(413)
    def handle_413(e):
        return jsonify({"error": "request body too large (50 MB limit)"}), 413

    @app.errorhandler(404)
    def handle_404(e):
        from flask import request
        if request.path.startswith("/api/"):
            return jsonify({"error": "not found"}), 404
        return _serve_spa(app, "")

    if static_folder:
        @app.route("/", defaults={"path": ""})
        @app.route("/<path:path>")
        def serve_spa(path):
            if path.startswith("api/"):
                return jsonify({"error": "not found"}), 404
            return _serve_spa(app, path)

    return app, socketio


def _serve_spa(app: Flask, path: str):
    static_dir = Path(app.static_folder) if app.static_folder else None
    if static_dir and path and (static_dir / path).exists():
        return send_from_directory(static_dir, path)
    if static_dir and (static_dir / "index.html").exists():
        return send_from_directory(static_dir, "index.html")
    return jsonify({"error": "frontend build not found"}), 404
