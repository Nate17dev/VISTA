"""AI provider configuration, per-finding analysis and the assistant chat.

When the provider is not configured or fails, every endpoint here answers
with an error that says so ("ai_unavailable": true). None of them falls back
to generated-looking text."""
import logging

from flask import Blueprint, jsonify, request

from .. import audit
from ..ai import service, settings as ai_settings
from ..ai import nim_client, local_setup
from ..ai.nim_client import AIError
from ..models import db, Finding

log = logging.getLogger(__name__)

bp = Blueprint("ai", __name__, url_prefix="/api")


def _ai_error(exc: AIError, *, what: str, ref_id: str | None = None):
    audit.record("ai", "failed", f"{what} failed: {exc.message}", ref_type="finding" if ref_id else None,
                 ref_id=ref_id, level="warning", commit=True)
    return jsonify(exc.to_dict()), exc.http_status


# ── configuration ─────────────────────────────────────────────────────
@bp.get("/ai/config")
def get_config():
    return jsonify(ai_settings.public_view())


@bp.put("/ai/config")
def put_config():
    payload = request.get_json(silent=True)
    actor = payload.get("actor") if isinstance(payload, dict) and isinstance(payload.get("actor"), str) else None
    # `actor` is for the audit log, not a setting.
    settings_patch = {k: v for k, v in payload.items() if k != "actor"} if isinstance(payload, dict) else None
    try:
        ai_settings.save(settings_patch)
    except ai_settings.SettingsError as exc:
        return jsonify({"error": str(exc)}), 400
    view = ai_settings.public_view()
    s = view["settings"]
    audit.record("settings", "ai_config", f"AI provider settings updated ({view['provider']}, model {s['model']}, enabled={s['enabled']}"
                 f"{', evidence redacted' if s.get('redact_evidence') else ''})",
                 actor=actor.strip()[:120] if actor and actor.strip() else None, commit=True)
    return jsonify(view)


def _engine(payload: dict) -> str | None:
    """Which engine a request names, if any. Raises ValueError for one that is not running."""
    engine = payload.get("engine")
    if engine is None:
        return None
    if engine not in ai_settings.engines():
        raise ValueError("that AI engine is not in use; see Settings → AI provider")
    return engine


@bp.post("/ai/test")
def test_connection():
    try:
        engine = _engine(request.get_json(silent=True) or {})
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    try:
        return jsonify(service.test_connection(engine or ai_settings.MAIN))
    except AIError as exc:
        return jsonify(exc.to_dict()), exc.http_status


@bp.get("/ai/models")
def list_models():
    """Models the configured provider currently serves, for the Settings picker.
    Advisory: an empty list means the provider did not return a list (it does
    not stop a scan or analysis)."""
    try:
        settings, key = nim_client.ensure_available()
    except AIError as exc:
        return jsonify(exc.to_dict()), exc.http_status
    return jsonify({"provider": settings["provider"], "model": settings["model"],
                    "models": nim_client.available_models(settings, key)})


# ── local, self-hosted AI (Ollama) ─────────────────────────────────────
@bp.get("/ai/local/status")
def local_status():
    """Whether a local Ollama is running and which models it holds, plus the
    model VISTA ships with. Advisory - used by the first-run setup screen."""
    status = local_setup.ollama_status()
    return jsonify({**status, "default_model": local_setup.DEFAULT_LOCAL_MODEL,
                    "has_default": local_setup.has_model(local_setup.DEFAULT_LOCAL_MODEL, status)})


@bp.post("/ai/local/setup")
def local_setup_run():
    """Make the local model usable and select it (pull it if missing). Runs on
    first launch so AI works with no manual Settings. Blocks until the model is
    ready; the caller shows a progress screen."""
    payload = request.get_json(silent=True) or {}
    model = payload.get("model") if isinstance(payload.get("model"), str) else local_setup.DEFAULT_LOCAL_MODEL
    report = local_setup.ensure(model)
    if report["ok"]:
        audit.record("settings", "ai_config", f"Local AI provisioned ({report['model']})", commit=True)
        return jsonify(report)
    return jsonify(report), 503


# ── analysis ──────────────────────────────────────────────────────────
def _with_opinions(finding: Finding) -> dict:
    """The analysis to read first, plus each engine's own."""
    rows = [r for r in (finding.main_analysis, finding.local_analysis) if r]
    return {**finding.ai_analysis.to_dict(), "opinions": [r.to_dict() for r in rows]}


@bp.get("/findings/<finding_id>/analysis")
def get_analysis(finding_id):
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404
    if not finding.ai_analysis:
        return jsonify({"error": "no AI analysis yet"}), 404
    return jsonify(_with_opinions(finding))


@bp.post("/findings/<finding_id>/analysis")
def run_analysis(finding_id):
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    try:
        engine = _engine(payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    stored = {None: finding.ai_analysis, ai_settings.MAIN: finding.main_analysis, ai_settings.LOCAL: finding.local_analysis}[engine]
    if stored and not payload.get("refresh"):
        return jsonify(stored.to_dict())
    try:
        row = service.analyze_finding(finding, engine)
    except AIError as exc:
        db.session.rollback()
        return _ai_error(exc, what=f"AI analysis of {finding.title}", ref_id=finding.id)
    audit.record("ai", "analysis", f"AI analysis of {finding.title} ({row.model})", ref_type="finding",
                 ref_id=finding.id, actor=payload.get("actor") if isinstance(payload.get("actor"), str) else None)
    db.session.commit()
    return jsonify(row.to_dict()), 201


# ── assistant ─────────────────────────────────────────────────────────
@bp.post("/ai/chat")
def chat():
    payload = request.get_json(silent=True) or {}
    try:
        messages = service.clean_chat_messages(payload.get("messages"))
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    route = payload.get("route") if isinstance(payload.get("route"), str) else None
    try:
        return jsonify(service.chat(messages, route[:60] if route else None))
    except AIError as exc:
        return jsonify(exc.to_dict()), exc.http_status
