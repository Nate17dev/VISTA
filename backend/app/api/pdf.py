"""PDF Security Scanner.

POST   /api/pdf/analyses                multipart field "file"; ?force=1 re-analyses a known hash
GET    /api/pdf/analyses                ?page, per_page, risk, q (filename / sha256 prefix)
GET    /api/pdf/analyses/<id>           full result
GET    /api/pdf/analyses/<id>/export    ?format=json|csv
DELETE /api/pdf/analyses/<id>

The upload is read into memory (bounded), analysed statically and
discarded; only hashes and the analysis are persisted.
"""
import csv
import io
import json
import re
import threading

from flask import Blueprint, Response, current_app, jsonify, request

from .. import audit
from ..files import pdf_analyzer
from ..models import db, PdfAnalysis

bp = Blueprint("pdf", __name__, url_prefix="/api/pdf")

# Parsing is CPU-bound; two at a time keeps the UI backend responsive.
_slots = threading.BoundedSemaphore(2)
_SAFE_NAME = re.compile(r"[^A-Za-z0-9 ._()\-\[\]]+")


def sanitize_filename(raw: str | None) -> str:
    name = (raw or "").replace("\\", "/").rsplit("/", 1)[-1]   # drop any path component
    name = _SAFE_NAME.sub("_", name).strip(" .")
    return (name or "document.pdf")[:200]


def _emit(event: str, payload: dict) -> None:
    socketio = current_app.extensions.get("socketio")
    if socketio is not None:
        try:
            socketio.emit(event, payload)
        except Exception:  # a disconnected UI must not fail the analysis
            pass


@bp.post("/analyses")
def create_analysis():
    if request.content_length and request.content_length > pdf_analyzer.MAX_FILE_BYTES + 64 * 1024:
        return jsonify({"error": "file exceeds the 50 MB limit"}), 413
    upload = request.files.get("file")
    if upload is None:
        return jsonify({"error": "multipart field 'file' is required"}), 400
    filename = sanitize_filename(upload.filename)
    data = upload.stream.read(pdf_analyzer.MAX_FILE_BYTES + 1)
    if not data:
        return jsonify({"error": "the file is empty"}), 400
    if len(data) > pdf_analyzer.MAX_FILE_BYTES:
        return jsonify({"error": "file exceeds the 50 MB limit"}), 413
    if b"%PDF-" not in data[:pdf_analyzer.HEADER_WINDOW]:
        return jsonify({"error": "not a PDF: no %PDF- signature in the first 1024 bytes"}), 415

    import hashlib
    digest = hashlib.sha256(data).hexdigest()
    if request.args.get("force") not in ("1", "true"):
        existing = PdfAnalysis.query.filter_by(sha256=digest).order_by(PdfAnalysis.created_at.desc()).first()
        if existing:
            return jsonify({**existing.to_dict(full=True), "duplicate": True})

    if not _slots.acquire(timeout=60):
        return jsonify({"error": "the PDF analyzer is busy; try again shortly"}), 503
    try:
        result = pdf_analyzer.analyze(data, filename)
    except pdf_analyzer.NotAPdf as exc:
        return jsonify({"error": str(exc)}), 415
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    finally:
        _slots.release()
        del data

    actor = request.form.get("actor")
    row = PdfAnalysis(
        filename=filename, sha256=result["sha256"], size=result["size"], pdf_version=result["pdf_version"],
        encrypted=result["encrypted"], risk_score=result["risk_score"], risk_level=result["risk_level"],
        findings_count=len(result["findings"]), result=json.dumps(result),
        actor=actor.strip()[:120] if isinstance(actor, str) and actor.strip() else None)
    db.session.add(row)
    db.session.flush()
    audit.record("pdf", "analyzed",
                 f"PDF analysed: {filename} - {result['risk_level']} ({result['risk_score']}/100, "
                 f"{len(result['findings'])} findings)",
                 ref_type="pdf", ref_id=row.id, actor=row.actor,
                 level="warning" if result["risk_level"] in ("high", "critical") else "info")
    db.session.commit()
    _emit("pdf_analysis_completed", row.to_dict())
    return jsonify({**row.to_dict(full=True), "duplicate": False}), 201


@bp.get("/analyses")
def list_analyses():
    try:
        page = max(int(request.args.get("page", 1)), 1)
        per_page = min(max(int(request.args.get("per_page", 25)), 1), 100)
    except ValueError:
        return jsonify({"error": "page and per_page must be integers"}), 400
    query = PdfAnalysis.query
    risk = request.args.get("risk")
    if risk:
        query = query.filter(PdfAnalysis.risk_level.in_([r for r in risk.split(",") if r][:5]))
    q = (request.args.get("q") or "").strip()
    if q:
        like = q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        query = query.filter(db.or_(PdfAnalysis.filename.ilike(f"%{like}%", escape="\\"),
                                    PdfAnalysis.sha256.like(f"{like.lower()}%", escape="\\")))
    total = query.count()
    rows = query.order_by(PdfAnalysis.created_at.desc()).offset((page - 1) * per_page).limit(per_page).all()
    return jsonify({"items": [r.to_dict() for r in rows], "total": total, "page": page, "per_page": per_page})


def _get(analysis_id):
    return db.session.get(PdfAnalysis, analysis_id)


@bp.get("/analyses/<analysis_id>")
def get_analysis(analysis_id):
    row = _get(analysis_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    return jsonify(row.to_dict(full=True))


@bp.get("/analyses/<analysis_id>/export")
def export_analysis(analysis_id):
    row = _get(analysis_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    fmt = request.args.get("format", "json")
    base = f"vista-pdf-{row.sha256[:12]}"
    if fmt == "json":
        return Response(json.dumps(row.to_dict(full=True), indent=2), mimetype="application/json",
                        headers={"Content-Disposition": f'attachment; filename="{base}.json"'})
    if fmt == "csv":
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(["file", "sha256", "severity", "confidence", "category", "title", "evidence", "objects", "recommendation"])
        for f in json.loads(row.result)["findings"]:
            # A leading = + - @ would make spreadsheets evaluate attacker text.
            cells = [row.filename, row.sha256, f["severity"], f["confidence"], f["category"], f["title"],
                     f["evidence"], " ".join(map(str, f["object_refs"])), f["recommendation"]]
            w.writerow(["'" + c if isinstance(c, str) and c[:1] in "=+-@\t\r" else c for c in cells])
        return Response(buf.getvalue(), mimetype="text/csv",
                        headers={"Content-Disposition": f'attachment; filename="{base}.csv"'})
    return jsonify({"error": "format must be json or csv"}), 400


@bp.delete("/analyses/<analysis_id>")
def delete_analysis(analysis_id):
    row = _get(analysis_id)
    if not row:
        return jsonify({"error": "not found"}), 404
    audit.record("pdf", "deleted", f"PDF analysis deleted: {row.filename}", ref_type="pdf", ref_id=row.id)
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True})
