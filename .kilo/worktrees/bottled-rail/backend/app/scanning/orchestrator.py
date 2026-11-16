import logging

from ..models import db, Scan, Finding, Diagnosis, utcnow
from . import process
from .nmap_runner import run_nmap
from .nuclei_runner import run_nuclei
from .nikto_runner import run_nikto
from .correlator import correlate, service_exposure_findings
from .diagnoses import generate_diagnosis

log = logging.getLogger(__name__)


def _emit(socketio, scan_id: str, event: str, payload: dict):
    """Emits telemetry to the scan's own room only - NOT a broadcast too.
    (Previously this went to both, so every client received each event
    twice.)"""
    if socketio is None:
        return
    room = f"scan:{scan_id}"
    socketio.emit(event, payload, room=room)


def _stage(socketio, scan: Scan, stage: str):
    scan.stage = stage
    db.session.commit()
    _emit(socketio, scan.id, "scan:progress", {"stage": stage})


def run_scan(app, socketio, scan_id: str, target: str):
    """Runs the full VISTA assessment pipeline for one scan, updating the DB
    and emitting telemetry as it goes. Intended to run in a background
    thread started by the API layer.

    Always leaves the scan in a terminal state: completed, cancelled, or
    failed with the reason recorded - never stuck at 'running'."""
    with app.app_context():
        scan = db.session.get(Scan, scan_id)
        if not scan or scan.status != "pending":
            return
        scan.status = "running"
        db.session.commit()
        _emit(socketio, scan_id, "scan:status", {"status": "running"})

        cfg = app.config
        outcome, error = "completed", None
        try:
            _stage(socketio, scan, "nmap")
            nmap_results = run_nmap(target, cfg.get("NMAP_PATH", "nmap"), scan_id)
            scan.open_ports = len(nmap_results)

            _stage(socketio, scan, "nuclei")
            nuclei_findings = run_nuclei(target, cfg.get("NUCLEI_PATH", "nuclei"), scan_id)

            _stage(socketio, scan, "nikto")
            nikto_findings = run_nikto(target, cfg.get("NIKTO_PATH", "nikto"), scan_id)

            raw = nuclei_findings + nikto_findings + service_exposure_findings(nmap_results)
            merged = correlate(raw)

            severity_weight = {"critical": 40, "high": 25, "medium": 10, "low": 4, "info": 1}
            penalty = sum(severity_weight.get(f.get("severity", "info").lower(), 1) for f in merged)
            scan.core_score = max(0.0, round(100 - penalty, 1))

            for f in merged:
                finding = Finding(
                    scan_id=scan_id,
                    identity_key=f["identity_key"],
                    title=f["title"][:255],
                    severity=f.get("severity", "info"),
                    port=f.get("port"),
                    sources=",".join(f.get("sources", [f.get("source", "")])),
                    description=f.get("description", ""),
                )
                db.session.add(finding)
                db.session.flush()

                diag = generate_diagnosis(f)
                db.session.add(Diagnosis(finding_id=finding.id, text=diag["text"], remediation=diag["remediation"]))

            db.session.commit()
        except process.ScanCancelled:
            db.session.rollback()
            outcome = "cancelled"
        except Exception as exc:  # the scan must end in a recorded state
            log.exception("scan %s failed", scan_id)
            db.session.rollback()
            outcome, error = "failed", f"{type(exc).__name__}: {exc}"[:500]
        finally:
            process.forget(scan_id)

        # Re-read: a cancel from the API that lands after the last scanner
        # exited has already written 'cancelled', and it wins.
        scan = db.session.get(Scan, scan_id)
        db.session.refresh(scan)
        if scan.status != "cancelled":
            scan.status = outcome
            scan.error = error
        scan.stage = None
        scan.finished_at = utcnow()
        db.session.commit()

        _emit(socketio, scan_id, "scan:status", {"status": scan.status})
        _emit(socketio, scan_id, "scan:complete", scan.to_dict())
