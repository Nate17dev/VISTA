"""Backup and restore. The routes that take a path, and the one that starts a
restore, are for the desktop shell only: they are not on the list of calls the
page may make (electron/backend.ts)."""
from pathlib import Path

from flask import Blueprint, jsonify, request

from .. import audit, backup

bp = Blueprint("backups", __name__, url_prefix="/api/backups")


@bp.errorhandler(backup.BackupError)
def _wrong(exc):
    return jsonify({"error": str(exc)}), 400


@bp.errorhandler(backup.PasswordNeeded)
def _locked(exc):
    return jsonify({"error": str(exc)}), 423


def _payload() -> dict:
    payload = request.get_json(silent=True)
    return payload if isinstance(payload, dict) else {}


def _actor() -> str | None:
    actor = _payload().get("actor")
    return actor if isinstance(actor, str) else None


@bp.get("")
def overview():
    return jsonify(backup.view())


@bp.post("")
def create():
    return jsonify(backup.create("backup", _actor())), 201


@bp.put("")
def settings():
    s = backup.update({k: v for k, v in _payload().items() if k != "actor"})
    audit.record("settings", "backups", f"Automatic backups {'on' if s['auto'] else 'off'}, keeping {s['keep']}", actor=_actor(), commit=True)
    return jsonify(backup.view())


@bp.post("/prepare")
def prepare():
    return jsonify(backup.prepare_named(_payload().get("name"), _payload().get("password")))


@bp.put("/password")
def set_password():
    backup.set_password(_payload().get("password") or "")
    audit.record("settings", "backups", "Backup password set. New backups are locked", actor=_actor(), commit=True)
    return jsonify(backup.view())


@bp.delete("/password")
def remove_password():
    backup.set_password(None)
    audit.record("settings", "backups", "Backup password removed. New backups are not locked", actor=_actor(), level="warning", commit=True)
    return jsonify(backup.view())


# ── the desktop shell only ───────────────────────────────────────────
@bp.post("/prepare-file")
def prepare_file():
    path = _payload().get("path")
    if not isinstance(path, str) or not Path(path).is_absolute():
        raise backup.BackupError("choose a backup file")
    return jsonify(backup.prepare(Path(path), _payload().get("password")))


@bp.put("/folder")
def set_folder():
    backup.set_folder(_payload().get("path"))
    audit.record("settings", "backups", f"Backup folder set to {backup.folder()}", actor=_actor(), commit=True)
    return jsonify(backup.view())


@bp.post("/restore")
def restore():
    return jsonify(backup.confirm(_payload().get("id"), _actor()))
