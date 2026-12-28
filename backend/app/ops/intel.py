"""Intelligence updates VISTA manages for its tools.

ClamAV signatures
    ClamAV's default config and database live under Program Files, which
    needs administrator rights to change. VISTA never elevates: it keeps its
    own freshclam.conf and signature directory under VISTA_HOME and points
    freshclam (--config-file/--datadir) and clamscan (--database) at them.
    The only source is ClamAV's official mirror (database.clamav.net);
    freshclam verifies each database's digital signature itself.

FIRST EPSS scores
    The daily Exploit Prediction Scoring System file, downloaded whole (no
    per-CVE queries) and stored by ops.epss in its own SQLite file.

Nuclei templates
    Delegated to the existing operator-initiated updater in
    scanning.registry; its state is reported here alongside.

Every run is recorded in the intel_updates table. Runs someone started are in
the activity log too; daily ones only when they start to fail.

The KEV catalog and the EPSS scores also update by themselves once a day
(refresh_due), unless that is switched off. Threat watch (threats.py) looks
at the findings right before and right after each list changes.
"""
from __future__ import annotations

import datetime
import json
import logging
import os
import threading
import time

from .. import audit
from .. import config as app_config
from ..models import db, IntelUpdate, utcnow
from ..scanning import process
from . import epss, kev, threats

CLAMAV_MIRROR = "database.clamav.net"
FRESHCLAM_TIMEOUT = 1800
STALE_AFTER_DAYS = 3
KEV_LABEL = "CISA KEV catalog"
EPSS_LABEL = "FIRST EPSS scores"
AUTO = "Threat watch"           # the actor of an automatic update
REFRESH_EVERY = datetime.timedelta(hours=24)
RETRY_AFTER = datetime.timedelta(hours=6)       # e.g. without a network
FIRST_CHECK = 60                # seconds after start: opening the app comes first
CHECK_EVERY = 600

log = logging.getLogger(__name__)

_lock = threading.Lock()
_running: set[str] = set()


def clamav_home():
    return app_config.VISTA_HOME / "tools" / "clamav"


def clamav_db_dir():
    return clamav_home() / "database"


def freshclam_conf_text(db_dir: str) -> str:
    return (
        "# Written by VISTA. Used only for VISTA's own signature copy.\n"
        f"DatabaseDirectory {db_dir}\n"
        f"DatabaseMirror {CLAMAV_MIRROR}\n"
        "Checks 0\n"            # VISTA schedules updates itself; freshclam never daemonizes
        "ConnectTimeout 30\n"
        "ReceiveTimeout 600\n"
    )


def write_freshclam_conf() -> str:
    """Creates (or repairs) VISTA's freshclam.conf. Idempotent; an existing
    file with other content is backed up before it is replaced."""
    home = clamav_home()
    db_dir = clamav_db_dir()
    db_dir.mkdir(parents=True, exist_ok=True)
    conf = home / "freshclam.conf"
    wanted = freshclam_conf_text(str(db_dir))
    if conf.exists():
        current = conf.read_text(encoding="utf-8", errors="replace")
        if current == wanted:
            return str(conf)
        conf.with_name(f"freshclam.conf.bak-{int(time.time())}").write_text(current, encoding="utf-8")
    conf.write_text(wanted, encoding="utf-8")
    return str(conf)


def parse_cvd_header(raw: bytes) -> dict | None:
    """ClamAV database header: 'ClamAV-VDB:<build time>:<version>:<sigs>:...'
    (CVD and CLD both start with it)."""
    if not raw.startswith(b"ClamAV-VDB:"):
        return None
    parts = raw[:512].split(b":")
    try:
        return {"built": parts[1].decode("ascii", "replace").strip(), "version": int(parts[2]), "signatures": int(parts[3])}
    except (IndexError, ValueError):
        return None


def _parse_build_time(text: str) -> datetime.datetime | None:
    for fmt in ("%d %b %Y %H-%M %z", "%d %b %Y %H:%M %z"):
        try:
            return datetime.datetime.strptime(text, fmt)
        except ValueError:
            continue
    return None


def clamav_signatures() -> dict:
    """What is in VISTA's signature directory right now."""
    db_dir = clamav_db_dir()
    found = {}
    if db_dir.is_dir():
        for name in ("main", "daily", "bytecode"):
            for ext in (".cvd", ".cld"):
                f = db_dir / f"{name}{ext}"
                if f.exists():
                    with open(f, "rb") as fh:
                        header = parse_cvd_header(fh.read(512))
                    if header:
                        found[name] = {**header, "file": f.name, "size": f.stat().st_size}
                    break
    daily = found.get("daily")
    built = _parse_build_time(daily["built"]) if daily else None
    age_days = (datetime.datetime.now(datetime.timezone.utc) - built).days if built else None
    return {
        "directory": str(db_dir),
        "available": "main" in found and "daily" in found,
        "databases": found,
        "daily_version": daily["version"] if daily else None,
        "built": built.isoformat() if built else None,
        "age_days": age_days,
        "stale": age_days is None or age_days > STALE_AFTER_DAYS,
        "signatures": sum(d["signatures"] for d in found.values()),
    }


def _record_start(source: str, actor: str | None) -> str:
    row = IntelUpdate(source=source, state="running", actor=actor)
    db.session.add(row)
    db.session.commit()
    return row.id


def _record_finish(row_id: str, state: str, message: str, version: str | None = None, detail: dict | None = None,
                   actor: str | None = None, label: str = "") -> None:
    row = db.session.get(IntelUpdate, row_id)
    if row is None:
        return
    before = IntelUpdate.query.filter(IntelUpdate.source == row.source, IntelUpdate.id != row.id).order_by(IntelUpdate.started_at.desc()).first()
    quiet = actor == AUTO and (state == "succeeded" or (before is not None and before.state == "failed"))
    row.state, row.message, row.version = state, message[:500], version
    row.detail = json.dumps(detail) if detail else None
    row.finished_at = utcnow()
    if not quiet:
        audit.record("ops", "intel_updated" if state == "succeeded" else "intel_update_failed",
                     f"{label} update {state}: {message}"[:500], ref_type="intel", ref_id=row.id, actor=actor,
                     level="info" if state == "succeeded" else "warning")
    db.session.commit()


def start_clamav_update(app, freshclam_path: str, actor: str | None) -> str | None:
    """Starts a signature download in the background. Returns the update id,
    or None if one is already running."""
    with _lock:
        if "clamav" in _running:
            return None
        _running.add("clamav")
    try:
        conf = write_freshclam_conf()
        row_id = _record_start("clamav", actor)
    except Exception:
        _running.discard("clamav")
        raise

    def worker():
        try:
            with app.app_context():
                try:
                    r = process.run([freshclam_path, f"--config-file={conf}", f"--datadir={clamav_db_dir()}", "--stdout"],
                                    key="vaoc-freshclam", timeout=FRESHCLAM_TIMEOUT)
                    out = (r.stdout + "\n" + r.stderr_tail).strip()
                    sig = clamav_signatures()
                    if r.succeeded and sig["available"]:
                        _record_finish(row_id, "succeeded",
                                       f"daily v{sig['daily_version']}, {sig['signatures']:,} signatures (built {sig['built']})",
                                       str(sig["daily_version"]), {"databases": sig["databases"]}, actor, "ClamAV signature")
                    else:
                        why = "timed out" if r.timed_out else out.splitlines()[-1] if out else f"exit {r.exit_code}"
                        _record_finish(row_id, "failed", why, None, {"output_tail": out[-2000:]}, actor, "ClamAV signature")
                except process.ToolFailed as exc:
                    _record_finish(row_id, "failed", str(exc), actor=actor, label="ClamAV signature")
        finally:
            _running.discard("clamav")

    threading.Thread(target=worker, name="vaoc-freshclam", daemon=True).start()
    return row_id


def start_kev_update(app, actor: str | None) -> str | None:
    """Starts a CISA KEV catalog download in the background. Returns the
    update id, or None if one is already running."""
    with _lock:
        if "cisa_kev" in _running:
            return None
        _running.add("cisa_kev")
    try:
        row_id = _record_start("cisa_kev", actor)
    except Exception:
        _running.discard("cisa_kev")
        raise

    def worker():
        try:
            with app.app_context():
                try:
                    raw = kev.fetch()
                    threats.safely(app)
                    data = kev.write(raw)
                    threats.safely(app)
                    count = len(data["vulnerabilities"])
                    _record_finish(row_id, "succeeded",
                                   f"catalog v{data.get('catalogVersion')}, {count:,} known exploited vulnerabilities",
                                   str(data.get("catalogVersion")), {"count": count}, actor, KEV_LABEL)
                except (kev.FetchError, ValueError) as exc:
                    _record_finish(row_id, "failed", str(exc), actor=actor, label=KEV_LABEL)
        finally:
            _running.discard("cisa_kev")

    threading.Thread(target=worker, name="vaoc-kev-update", daemon=True).start()
    return row_id


def start_epss_update(app, actor: str | None) -> str | None:
    """Starts an EPSS scores download in the background. Returns the update
    id, or None if one is already running."""
    with _lock:
        if "first_epss" in _running:
            return None
        _running.add("first_epss")
    try:
        row_id = _record_start("first_epss", actor)
    except Exception:
        _running.discard("first_epss")
        raise

    def worker():
        try:
            with app.app_context():
                try:
                    raw = epss.fetch()
                    threats.safely(app)
                    info = epss.write(raw)
                    threats.safely(app)
                    when = (info["score_date"] or "")[:10] or "unknown date"
                    _record_finish(row_id, "succeeded",
                                   f"scores for {when}, {info['count']:,} CVEs (model {info['model_version'] or 'unknown'})",
                                   info["score_date"], {"count": info["count"], "model_version": info["model_version"]},
                                   actor, EPSS_LABEL)
                except (epss.FetchError, ValueError) as exc:
                    _record_finish(row_id, "failed", str(exc), actor=actor, label=EPSS_LABEL)
        finally:
            _running.discard("first_epss")

    threading.Thread(target=worker, name="vaoc-epss-update", daemon=True).start()
    return row_id


# ── every day by itself ──────────────────────────────────────────────
LISTS = {"cisa_kev": (KEV_LABEL, kev, start_kev_update), "first_epss": (EPSS_LABEL, epss, start_epss_update)}


def settings_file():
    return app_config.CONFIG_DIR / "threats.json"


def auto_update() -> bool:
    try:
        return json.loads(settings_file().read_text(encoding="utf-8")).get("auto_update") is not False
    except FileNotFoundError:
        return True
    except (OSError, ValueError, AttributeError):
        log.warning("ignoring unreadable threat watch settings")
        return True


def set_auto_update(on: bool) -> None:
    settings_file().write_text(json.dumps({"auto_update": on}), encoding="utf-8")


def _latest(source: str, **by) -> IntelUpdate | None:
    return IntelUpdate.query.filter_by(source=source, **by).order_by(IntelUpdate.started_at.desc()).first()


def refresh_due(app, now: datetime.datetime | None = None) -> list[str]:
    """Starts the download of each list that is a day old. Returns which."""
    if not auto_update():
        return []
    now = (now or datetime.datetime.now(datetime.timezone.utc)).astimezone(datetime.timezone.utc).replace(tzinfo=None)
    started = []
    for source, (_, store, start_update) in LISTS.items():
        tried, worked = _latest(source), _latest(source, state="succeeded")
        if worked and store.path().exists() and now - worked.started_at < REFRESH_EVERY:
            continue
        if tried and tried.state != "succeeded" and now - tried.started_at < RETRY_AFTER:
            continue
        if start_update(app, AUTO):
            started.append(source)
    return started


def freshness() -> list[dict]:
    out = []
    for source, (label, store, _) in LISTS.items():
        tried, worked = _latest(source), _latest(source, state="succeeded")
        out.append({"source": source, "label": label, "available": store.status()["available"], "updating": is_running(source),
                    "updated_at": worked.to_dict()["finished_at"] if worked else None,
                    "problem": tried.message if tried and tried.state == "failed" else None})
    return out


def start(app) -> None:
    """The daily updates (started by run.py, not by tests)."""
    def loop():
        time.sleep(FIRST_CHECK)
        while True:
            try:
                with app.app_context():
                    refresh_due(app)
            except Exception:
                log.exception("threat list check failed")
            time.sleep(CHECK_EVERY)

    threading.Thread(target=loop, name="threat-watch", daemon=True).start()


def is_running(source: str) -> bool:
    return source in _running


def history(source: str | None = None, limit: int = 20) -> list[dict]:
    q = IntelUpdate.query
    if source:
        q = q.filter_by(source=source)
    return [r.to_dict() for r in q.order_by(IntelUpdate.started_at.desc()).limit(limit).all()]


def mark_interrupted() -> int:
    """Updates still 'running' were cut off when VISTA last stopped."""
    rows = IntelUpdate.query.filter_by(state="running").all()
    for r in rows:
        r.state, r.message, r.finished_at = "failed", "interrupted: VISTA stopped during the update", utcnow()
    if rows:
        db.session.commit()
    return len(rows)


def freshclam_for(clamscan_path: str | None) -> str | None:
    if not clamscan_path:
        return None
    candidate = os.path.join(os.path.dirname(clamscan_path), "freshclam.exe" if os.name == "nt" else "freshclam")
    return candidate if os.path.isfile(candidate) else None
