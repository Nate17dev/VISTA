"""VAOC orchestration: runs verifications in the background, persists every
result, derives each tool's current state, monitors for changes, reports
the environment, and performs the (few) repairs that are always safe.

Current state rule: the latest persisted check, unless the tool's path or
version has changed since that check - then it is "not_tested" again,
because a pass for one binary says nothing about another.
"""
from __future__ import annotations

import json
import logging
import os
import platform
import shutil
import sys
import threading
import time

from .. import audit
from .. import config as app_config
from ..models import db, ToolHealthCheck, utcnow
from ..scanning import registry
from . import epss, intel, kev, verify

log = logging.getLogger(__name__)

_lock = threading.Lock()
_running: set[str] = set()
_monitor = {"started_at": None, "last_run": None, "interval_seconds": None, "runs": 0, "last_error": None}
_last_disk_warning = {"at": 0.0}

MONITOR_INTERVAL = 600
LOW_DISK_BYTES = 2 * 1024 ** 3


# ── verification ─────────────────────────────────────────────────────

def is_running(tool: str) -> bool:
    return tool in _running


def _persist(outcome: verify.Outcome, trigger: str, actor: str | None, started) -> ToolHealthCheck:
    previous = latest(outcome.tool)
    row = ToolHealthCheck(tool=outcome.tool, state=outcome.state, message=outcome.message[:500] if outcome.message else None,
                          path=outcome.path, version=(outcome.version or "")[:120] or None,
                          checks=json.dumps(outcome.checks), trigger=trigger, actor=actor,
                          started_at=started, finished_at=utcnow(), duration_seconds=outcome.duration_seconds)
    db.session.add(row)
    label = verify.LABELS[outcome.tool]
    changed = previous is None or previous.state != outcome.state
    level = "info" if outcome.state in ("ready", "not_tested") else "warning"
    if trigger == "operator" or changed:
        audit.record("ops", f"tool_{outcome.state}"[:40],
                     f"{label}: {outcome.state.replace('_', ' ')}"
                     + (f" (was {previous.state.replace('_', ' ')})" if previous and changed else "")
                     + (f" - {outcome.message}" if outcome.message else ""),
                     ref_type="tool", ref_id=outcome.tool, actor=actor, level=level)
    db.session.commit()
    return row


def start_verify(app, tool: str, actor: str | None) -> bool:
    if tool not in verify.TOOLS:
        raise KeyError(tool)
    with _lock:
        if tool in _running:
            return False
        _running.add(tool)

    def worker():
        try:
            with app.app_context():
                started = utcnow()
                try:
                    outcome = verify.verify(tool)
                except Exception as exc:  # never leave the tool stuck in "running"
                    log.exception("VAOC verify %s crashed", tool)
                    outcome = verify.Outcome(tool=tool, state="failed", message=f"self-test crashed: {exc}"[:300])
                _persist(outcome, "operator", actor, started)
        finally:
            _running.discard(tool)

    threading.Thread(target=worker, name=f"vaoc-verify-{tool}", daemon=True).start()
    return True


def latest(tool: str) -> ToolHealthCheck | None:
    return ToolHealthCheck.query.filter_by(tool=tool).order_by(ToolHealthCheck.started_at.desc()).first()


def history(tool: str, limit: int = 20) -> list[dict]:
    rows = ToolHealthCheck.query.filter_by(tool=tool).order_by(ToolHealthCheck.started_at.desc()).limit(limit).all()
    return [r.to_dict() for r in rows]


def effective_state(found: dict, last: ToolHealthCheck | None) -> tuple[str, str | None]:
    """(state, reason) from a fresh detection and the latest persisted check."""
    if last and last.state == "unavailable" and not found["installed"]:
        return "unavailable", last.message
    if not found["installed"]:
        return "not_installed", found.get("message")
    if last is None or last.state in ("not_installed", "unavailable"):
        return "not_tested", "Installed but not yet verified - run a self-test"
    if (last.path or None) != (found.get("path") or None) or (last.version or None) != ((found.get("version") or "")[:120] or None):
        return "not_tested", "Changed since the last self-test (path or version) - verify again"
    return last.state, last.message


def status() -> dict:
    tools = []
    for tool in verify.TOOLS:
        found = verify.detect(tool)
        last = latest(tool)
        state, reason = effective_state(found, last)
        entry = {
            "name": tool, "label": verify.LABELS[tool],
            "state": "running" if is_running(tool) else state,
            "reason": reason, "installed": found["installed"], "path": found["path"], "version": found["version"],
            "last_check": last.to_dict() if last else None,
        }
        if tool == "clamav":
            entry["signatures"] = intel.clamav_signatures()
            entry["signature_update_running"] = intel.is_running("clamav")
            entry["can_update_signatures"] = bool(intel.freshclam_for(found["path"]))
        if tool == "nuclei":
            entry["templates"] = (found["info"].get("templates") or None)
        tools.append(entry)
    ready = sum(1 for t in tools if t["state"] == "ready")
    kev_status = {**kev.status(), "update_running": intel.is_running("cisa_kev")}
    epss_status = {**epss.status(), "update_running": intel.is_running("first_epss")}
    return {"tools": tools, "ready": ready, "total": len(tools), "monitor": dict(_monitor), "kev": kev_status,
            "epss": epss_status}


# ── environment ──────────────────────────────────────────────────────

def _memory() -> dict | None:
    if sys.platform != "win32":
        return None
    import ctypes

    class MEMORYSTATUSEX(ctypes.Structure):
        _fields_ = [("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("ullAvailExtendedVirtual", ctypes.c_ulonglong)]
    m = MEMORYSTATUSEX()
    m.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
    if not ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)):
        return None
    return {"total": m.ullTotalPhys, "available": m.ullAvailPhys, "load_percent": m.dwMemoryLoad}


def _dir_status(path) -> dict:
    exists = os.path.isdir(path)
    writable = False
    if exists:
        probe = os.path.join(path, f".vaoc-write-{os.getpid()}")
        try:
            with open(probe, "w") as fh:
                fh.write("ok")
            os.remove(probe)
            writable = True
        except OSError:
            writable = False
    return {"path": str(path), "exists": exists, "writable": writable}


def required_dirs() -> dict:
    home = app_config.VISTA_HOME
    return {"home": home, "config": app_config.CONFIG_DIR, "database": app_config.DATABASE_DIR,
            "logs": app_config.LOGS_DIR, "reports": app_config.REPORTS_DIR, "temp": home / "temp", "tools": home / "tools"}


def environment() -> dict:
    home = app_config.VISTA_HOME
    disk = shutil.disk_usage(home)
    return {
        "os": {"system": platform.system(), "release": platform.release(), "version": platform.version(),
               "machine": platform.machine()},
        "cpu_count": os.cpu_count(),
        "memory": _memory(),
        "disk": {"path": str(home), "total": disk.total, "free": disk.free, "low": disk.free < LOW_DISK_BYTES},
        "python": platform.python_version(),
        "frozen": bool(getattr(sys, "frozen", False)),
        "directories": {k: _dir_status(v) for k, v in required_dirs().items()},
    }


# ── safe repairs ─────────────────────────────────────────────────────
# Only application-owned state. Nothing system-wide, nothing in another
# program's folders, nothing that deletes operator data.

REPAIRS = {
    "directories": "Recreate VISTA's own folders (config, database, logs, reports, temp, tools)",
    "detection-cache": "Re-detect every tool from scratch (clears VISTA's cached detection)",
    "selftest-temp": "Remove leftover self-test scratch files from VISTA's temp folder",
}


def repair(action: str, actor: str | None) -> dict:
    if action not in REPAIRS:
        raise KeyError(action)
    done: list[str] = []
    if action == "directories":
        for name, path in required_dirs().items():
            if not os.path.isdir(path):
                os.makedirs(path, exist_ok=True)
                done.append(f"created {name}")
        bad = [k for k, v in {k: _dir_status(p) for k, p in required_dirs().items()}.items() if not v["writable"]]
        result = {"ok": not bad, "changes": done, "problems": [f"{b} is not writable" for b in bad]}
    elif action == "detection-cache":
        registry.invalidate()
        registry.status(refresh=True)
        result = {"ok": True, "changes": ["detection cache rebuilt"], "problems": []}
    else:
        scratch = app_config.VISTA_HOME / "temp" / "vaoc"
        removed = 0
        if scratch.is_dir():
            for entry in scratch.iterdir():
                # Never touch a folder a running self-test is using.
                if entry.is_dir() and not any(entry.name.startswith(f"{t}-") for t in _running):
                    shutil.rmtree(entry, ignore_errors=True)
                    removed += 1
        result = {"ok": True, "changes": [f"removed {removed} leftover folder(s)"], "problems": []}
    audit.record("ops", "repaired" if result["ok"] else "repair_failed",
                 f"Repair '{action}': {', '.join(result['changes']) or 'nothing to change'}"
                 + (f"; problems: {', '.join(result['problems'])}" if result["problems"] else ""),
                 ref_type="repair", ref_id=action, actor=actor, level="info" if result["ok"] else "warning", commit=True)
    return {"action": action, **result}


# ── monitor ──────────────────────────────────────────────────────────

def monitor_once() -> list[str]:
    """Cheap detection pass (no self-tests): records tools that disappeared
    or appeared since their last check, and low disk space."""
    notes = []
    registry.invalidate()
    for tool in verify.TOOLS:
        if is_running(tool):
            continue
        found = verify.detect(tool, refresh=True)
        last = latest(tool)
        if last is None:
            continue
        was_present = last.state not in ("not_installed", "unavailable")
        if was_present and not found["installed"]:
            o = verify.Outcome(tool=tool, state="not_installed",
                               message=f"No longer found (was {last.state.replace('_', ' ')}): {found.get('message') or 'missing'}")
            _persist(o, "monitor", None, utcnow())
            notes.append(f"{tool} disappeared")
        elif not was_present and found["installed"]:
            o = verify.Outcome(tool=tool, state="not_tested", message="Now detected - run a self-test to verify it",
                               path=found["path"], version=found["version"])
            _persist(o, "monitor", None, utcnow())
            notes.append(f"{tool} appeared")
    free = shutil.disk_usage(app_config.VISTA_HOME).free
    if free < LOW_DISK_BYTES and time.time() - _last_disk_warning["at"] > 6 * 3600:
        _last_disk_warning["at"] = time.time()
        audit.record("ops", "low_disk", f"Low disk space for VISTA data: {free / 1024 ** 3:.1f} GB free", level="warning", commit=True)
        notes.append("low disk")
    return notes


def start_monitor(app, interval: int = MONITOR_INTERVAL) -> None:
    if _monitor["started_at"]:
        return
    _monitor.update(started_at=utcnow().isoformat(), interval_seconds=interval)

    def loop():
        with app.app_context():
            intel.mark_interrupted()
        while True:
            try:
                with app.app_context():
                    monitor_once()
                    db.session.remove()
                _monitor.update(last_run=utcnow().isoformat(), last_error=None)
                _monitor["runs"] += 1
            except Exception as exc:
                log.exception("VAOC monitor pass failed")
                _monitor["last_error"] = str(exc)[:300]
            time.sleep(interval)

    threading.Thread(target=loop, name="vaoc-monitor", daemon=True).start()
