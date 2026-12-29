import socket
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import create_app  # noqa: E402
from app.config import Config  # noqa: E402
from app.logging_setup import configure_logging  # noqa: E402


def pick_free_port(start: int, end: int) -> int:
    for port in range(start, end + 1):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(0.2)
            if s.connect_ex((Config.HOST, port)) != 0:
                return port
    raise RuntimeError(f"No free port in range {start}-{end}")


def resolve_static_folder() -> str | None:
    # frozen (PyInstaller) layout: frontend build sits alongside the exe's
    # bundled resources; dev layout: ../frontend/dist relative to this file.
    if getattr(sys, "frozen", False):
        base = Path(sys._MEIPASS)  # type: ignore[attr-defined]
        candidate = base / "frontend_dist"
    else:
        candidate = Path(__file__).resolve().parent.parent / "frontend" / "dist"
    return str(candidate) if candidate.exists() else None


def main():
    configure_logging()
    if not Config.API_TOKEN_FROM_ENV:
        # Secure by default: with no token supplied the API is unreachable.
        print("VISTA_API_TOKEN not set - API calls will be rejected. Launch through the desktop shell.", flush=True)
    port = pick_free_port(Config.PORT_RANGE_START, Config.PORT_RANGE_END)
    # A restore the operator confirmed is swapped in before the database is opened.
    from app import backup
    restored = backup.apply_pending()
    app, socketio = create_app(static_folder=resolve_static_folder())
    with app.app_context():
        backup.record_result(restored)
    # Probe the scanners once in the background so the first screen that
    # needs them does not wait on version checks.
    from app.scanning import registry
    threading.Thread(target=registry.status, daemon=True).start()
    # VAOC monitor: cheap detection every 10 minutes (no scans), records
    # tools that disappear or appear. Self-tests stay operator-initiated.
    from app.ops import service as vaoc
    vaoc.start_monitor(app)
    # Scheduled reports: checks once a minute; it only renders finished scans.
    from app.reporting import schedules as report_schedules
    report_schedules.start(app)
    # Scheduled scans: checks once a minute; every run goes through the manual-scan checks.
    from app.scanning import schedules as scan_schedules
    scan_schedules.start(app)
    # Threat watch: updates the lists of attacked flaws once a day, and says when a known one is on them.
    from app.ops import intel
    intel.start(app)
    # Tickets: asks every 15 minutes whether one was closed, then tests its findings again.
    from app import tickets
    tickets.start(app)
    # Backups: once a day, unless switched off.
    backup.start(app)

    print(f"VISTA backend starting on http://{Config.HOST}:{port}", flush=True)
    print(f"VISTA_READY port={port}", flush=True)  # the desktop shell waits for this line
    # Werkzeug is acceptable here only because the socket is bound to
    # 127.0.0.1 and every request needs the per-launch token.
    socketio.run(app, host=Config.HOST, port=port, allow_unsafe_werkzeug=True)


if __name__ == "__main__":
    main()
