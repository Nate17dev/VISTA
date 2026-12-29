"""Backup and restore.

A backup is one zip file with a copy of the database, the settings and the
report files. Access keys and passwords (the .env file) are never in it.

Making one is safe while VISTA is in use: SQLite's own backup copies the
database as it was at one moment. The file is written under a temporary
name, read back and checked, and only then given its real name.

With a password set, the file is encrypted before any of it reaches the
backup folder (see sealed.py). The password itself is never kept: a key made
from it is, tied to this Windows account, so daily backups run by themselves.
If that key cannot be opened, the backup fails; it is never made unlocked.

Restoring happens in two steps, so a bad file can never cost anything:

  prepare()        unpacks into a folder of its own, checks every file against
                   its fingerprint, checks the database and brings that copy
                   up to this version. Nothing in use is touched.
  apply_pending()  runs when the backend starts, before the database is
                   opened, and swaps the prepared copy in. If that fails, the
                   current data goes back in place.

A backup may come from anywhere, so it is not trusted with anything that
could run a program or send a key somewhere: scanner program paths always
stay this computer's own, and so do the AI settings when it has any.
Scheduled scans come back paused, because permission may have been withdrawn
after the backup was made.
"""
import base64
import hashlib
import json
import logging
import os
import re
import secrets
import shutil
import sqlite3
import threading
import time
import uuid
import zipfile
import zlib
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path, PurePosixPath
from types import SimpleNamespace

from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.pool import NullPool

from . import audit
from . import config as app_config
from . import migrations, sealed
from .models import JOB_ACTIVE, ReconSweep, ScanJob, db

log = logging.getLogger(__name__)

FORMAT = 1
CONFIG_FILES = ("ai.json", "scanners.json", "notify.json", "progress.json", "tickets.json", "threats.json")
REPORT_TYPES = {".pdf", ".json", ".csv", ".html", ".sarif"}
DATABASE = "database/vista-core.db"
MANIFEST = "manifest.json"
COUNTED = ("assets", "scans", "findings", "remediations")
NEEDED_TABLES = {"assets", "scans", "findings", "events", "schema_version"}
MAX_FILES = 50_000
MAX_MANIFEST = 20_000_000
MAX_UNPACKED = 20 * 1024 ** 3
CHUNK = 1024 * 1024
CHECK_EVERY = 600
EVERY = timedelta(hours=24)
DEFAULTS = {"auto": True, "keep": 7, "folder": None, "lock": None}

# vista-backup-20261229-231500-a1b2c3.zip, vista-auto-..., vista-before-restore-...
# The last part names the computer's own VISTA, so two of them can share a folder.
_NAME = re.compile(r"vista-(backup|auto|before-restore)-(\d{8}-\d{6})-([0-9a-f]{6})(\.zip|\.vistabackup)")
_work = threading.Lock()
_file_lock = threading.Lock()


class BackupError(ValueError):
    """Something the person can act on. Safe to show."""


class PasswordNeeded(BackupError):
    """The file is locked, and the key on this computer does not open it."""


# ── settings ─────────────────────────────────────────────────────────
def _file() -> Path:
    return app_config.CONFIG_DIR / "backup.json"


def default_folder() -> Path:
    return app_config.VISTA_HOME / "backups"


def load() -> dict:
    try:
        saved = json.loads(_file().read_text(encoding="utf-8"))
    except FileNotFoundError:
        saved = {}
    except (OSError, ValueError):
        log.warning("ignoring unreadable backup settings")
        saved = {}
    return {**DEFAULTS, "last": None, "last_auto_at": None, "error": None, **(saved if isinstance(saved, dict) else {})}


def _save(**changes) -> dict:
    with _file_lock:
        merged = {**load(), **changes}
        if not merged.get("id"):
            merged["id"] = secrets.token_hex(3)
        tmp = _file().with_suffix(".tmp")
        tmp.write_text(json.dumps(merged, indent=2), encoding="utf-8")
        tmp.replace(_file())
        return merged


def folder() -> Path:
    chosen = load()["folder"]
    return Path(chosen) if chosen else default_folder()


def validate(patch) -> dict:
    if not isinstance(patch, dict):
        raise BackupError("settings must be an object")
    unknown = set(patch) - {"auto", "keep"}
    if unknown:
        raise BackupError(f"unknown settings: {sorted(unknown)}")
    if "auto" in patch and not isinstance(patch["auto"], bool):
        raise BackupError("auto must be true or false")
    if "keep" in patch and (isinstance(patch["keep"], bool) or not isinstance(patch["keep"], int) or not 1 <= patch["keep"] <= 90):
        raise BackupError("the number of automatic backups to keep must be between 1 and 90")
    return dict(patch)


def update(patch) -> dict:
    return _save(**validate(patch))


def set_folder(path) -> dict:
    """Only the desktop shell calls this, with a folder picked in the system's own dialog."""
    if path is None:
        return _save(folder=None, error=None)
    if not isinstance(path, str) or not os.path.isabs(path) or not os.path.isdir(path):
        raise BackupError("that folder does not exist")
    chosen = Path(path)
    probe = chosen / f".vista-{uuid.uuid4().hex}.tmp"
    try:
        probe.write_bytes(b"")
        probe.unlink()
    except OSError:
        raise BackupError("VISTA cannot write to that folder. Choose another one") from None
    return _save(folder=str(chosen), error=None)


# ── password ─────────────────────────────────────────────────────────
def set_password(password) -> dict:
    """Locks the backups made from now on; None leaves them open. Older files keep the password they had."""
    if password is None:
        return _save(lock=None, error=None)
    if not isinstance(password, str) or not sealed.MIN_PASSWORD <= len(password) <= sealed.MAX_PASSWORD or not password.strip():
        raise BackupError(f"the password must have at least {sealed.MIN_PASSWORD} characters")
    salt = os.urandom(16)
    try:
        key = sealed.protect(sealed.master_key(password, salt))
    except sealed.SealError as exc:
        raise BackupError(str(exc)) from exc
    return _save(lock={"salt": salt.hex(), "key": base64.b64encode(key).decode()}, error=None)


def _stored_key() -> tuple[bytes, bytes] | None:
    """The master key and its salt, or None when no password is set."""
    lock = load()["lock"]
    if lock is None:
        return None
    try:
        return sealed.unprotect(base64.b64decode(lock["key"], validate=True)), bytes.fromhex(lock["salt"])
    except (sealed.SealError, ValueError, KeyError, TypeError) as exc:
        log.warning("the stored backup key could not be opened: %s", type(exc).__name__)
        raise BackupError("Windows can no longer open the stored backup key. Set the backup password again") from exc


def _key_for(path: Path, password) -> bytes:
    salt = sealed.salt_of(path)
    if isinstance(password, str) and password:
        return sealed.master_key(password[:sealed.MAX_PASSWORD], salt)
    try:
        kept = _stored_key()
    except BackupError:
        kept = None
    if kept and kept[1] == salt:
        return kept[0]
    raise PasswordNeeded("this backup is locked. Enter the password it was made with")


@contextmanager
def _opened(path: Path, key: bytes | None):
    """The plain zip: the file itself, or an unlocked copy that exists only inside the `with`."""
    if key is None:
        yield path
        return
    plain = app_config.VISTA_HOME / "temp" / f"backup-{uuid.uuid4().hex}.zip"
    plain.parent.mkdir(parents=True, exist_ok=True)
    try:
        with plain.open("wb") as out:
            sealed.unseal(path, out, key)
        yield plain
    finally:
        plain.unlink(missing_ok=True)


# ── what is backed up ────────────────────────────────────────────────
def database_path() -> Path:
    url = make_url(app_config.Config.SQLALCHEMY_DATABASE_URI)
    if url.get_backend_name() != "sqlite" or not url.database or url.database == ":memory:":
        raise BackupError("backups cover only VISTA's own database file, and this one uses another database")
    return Path(url.database)


def _is_link(path: Path) -> bool:
    return path.is_symlink() or getattr(path, "is_junction", lambda: False)()


def _reports():
    root = app_config.REPORTS_DIR
    for base, folders, names in os.walk(root):
        folders[:] = [f for f in folders if not _is_link(Path(base) / f)]
        for name in names:
            path = Path(base) / name
            if path.suffix.lower() in REPORT_TYPES and not _is_link(path):
                yield path, "reports/" + path.relative_to(root).as_posix()


def _counts(path: Path) -> dict:
    con = _open(path)
    try:
        tables = {r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        return {t: con.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0] for t in COUNTED if t in tables}
    finally:
        con.close()


def _open(path: Path) -> sqlite3.Connection:
    con = sqlite3.connect(path, timeout=30)
    con.execute("PRAGMA trusted_schema=OFF")
    return con


def _schema(path: Path) -> int:
    con = _open(path)
    try:
        return int(con.execute("SELECT MAX(version) FROM schema_version").fetchone()[0] or 0)
    finally:
        con.close()


def _copy_database(target: Path) -> None:
    source, copy = _open(database_path()), sqlite3.connect(target)
    try:
        source.backup(copy)
        if copy.execute("PRAGMA quick_check").fetchone()[0] != "ok":
            raise BackupError("VISTA's database is damaged, so no backup was made. Restore an earlier one")
    finally:
        copy.close()
        source.close()


def _version() -> str | None:
    value = os.environ.get("VISTA_APP_VERSION", "")
    return value if re.fullmatch(r"\d+\.\d+\.\d+[\w.-]{0,20}", value) else None


def _add(archive: zipfile.ZipFile, path: Path, name: str) -> dict:
    digest, size = hashlib.sha256(), 0
    info = zipfile.ZipInfo.from_file(path, name, strict_timestamps=False)
    info.compress_type = zipfile.ZIP_DEFLATED
    with path.open("rb") as source, archive.open(info, "w", force_zip64=True) as out:
        while chunk := source.read(CHUNK):
            digest.update(chunk)
            size += len(chunk)
            out.write(chunk)
    return {"sha256": digest.hexdigest(), "size": size}


def create(kind: str = "backup", actor: str | None = None) -> dict:
    """Makes one backup in the chosen folder and returns its listing."""
    if not _work.acquire(blocking=False):
        raise BackupError("another backup or restore is running. Try again in a moment")
    try:
        return _create(kind, actor)
    except OSError as exc:
        log.warning("backup failed: %s", exc)
        raise BackupError(_disk_problem(exc)) from exc
    except sqlite3.Error as exc:
        log.warning("backup failed: %s", exc)
        raise BackupError("the database could not be read, so no backup was made") from exc
    finally:
        _work.release()


def _disk_problem(exc: OSError) -> str:
    if getattr(exc, "errno", None) == 28 or getattr(exc, "winerror", None) == 112:
        return "the disk is full"
    return "the backup folder could not be written to"


@contextmanager
def _sink(path: Path, lock: tuple[bytes, bytes] | None):
    with path.open("wb") as raw:
        if lock is None:
            yield raw
            return
        writer = sealed.Writer(raw, *lock)
        try:
            yield writer
            writer.finish()
        finally:
            writer.abandon()


def _create(kind: str, actor: str | None) -> dict:
    settings = load() if load().get("id") else _save()
    lock = _stored_key()
    target = folder()
    if settings["folder"] is None:
        target.mkdir(parents=True, exist_ok=True)
    elif not target.is_dir():
        raise BackupError(f"the backup folder is not there: {target}. Connect the drive, or choose another folder")
    while True:
        now = datetime.now().astimezone()
        name = f"vista-{kind}-{now:%Y%m%d-%H%M%S}-{settings['id']}{'.vistabackup' if lock else '.zip'}"
        final = target / name
        if not final.exists():
            break
        time.sleep(0.2)  # one was made this very second
    partial = target / (name + ".partial")
    snapshot = app_config.VISTA_HOME / "temp" / f"backup-{uuid.uuid4().hex}.db"
    snapshot.parent.mkdir(parents=True, exist_ok=True)
    try:
        _copy_database(snapshot)
        files = {}
        with _sink(partial, lock) as sink, zipfile.ZipFile(sink, "w", zipfile.ZIP_DEFLATED, allowZip64=True) as archive:
            files[DATABASE] = _add(archive, snapshot, DATABASE)
            for item in CONFIG_FILES:
                path = app_config.CONFIG_DIR / item
                if path.is_file():
                    files[f"config/{item}"] = _add(archive, path, f"config/{item}")
            for path, inside in _reports():
                try:
                    files[inside] = _add(archive, path, inside)
                except FileNotFoundError:
                    continue  # deleted since the folder was listed
            manifest = {"format": FORMAT, "created_at": now.astimezone(timezone.utc).isoformat(timespec="seconds"),
                        "kind": kind, "version": _version(), "schema": _schema(snapshot), "counts": _counts(snapshot),
                        "files": files}
            archive.writestr(MANIFEST, json.dumps(manifest, indent=1))
        with _opened(partial, lock and lock[0]) as plain:
            _read(plain)
        os.replace(partial, final)
    finally:
        partial.unlink(missing_ok=True)
        snapshot.unlink(missing_ok=True)
    entry = {"name": name, "kind": kind, "created_at": manifest["created_at"], "size": final.stat().st_size,
             "counts": manifest["counts"]}
    stamp = {"last_auto_at": manifest["created_at"]} if kind == "auto" else {}
    _save(last=entry, error=None, **stamp)
    audit.record("ops", "backup", f"Backup made: {name} ({entry['counts'].get('scans', 0)} scans, "
                 f"{entry['counts'].get('findings', 0)} findings)", actor=actor, commit=True)
    return entry


def listing() -> list[dict]:
    """The backups in the folder, newest first, from their names alone."""
    out, own = [], load().get("id")
    try:
        entries = list(os.scandir(folder()))
    except OSError:
        return []
    for entry in entries:
        match = _NAME.fullmatch(entry.name)
        try:
            if not match or not entry.is_file(follow_symlinks=False):
                continue
            made = datetime.strptime(match[2], "%Y%m%d-%H%M%S").astimezone(timezone.utc)
            out.append({"name": entry.name, "kind": match[1], "created_at": made.isoformat(), "size": entry.stat().st_size,
                        "this_computer": match[3] == own, "locked": match[4] != ".zip"})
        except (OSError, ValueError, OverflowError):
            continue
    return sorted(out, key=lambda b: (b["created_at"], b["name"]), reverse=True)


def prune() -> list[str]:
    """Removes the oldest automatic backups this VISTA made. Never one a person made."""
    settings, gone = load(), []
    for old in [b for b in listing() if b["kind"] == "auto" and b["this_computer"]][settings["keep"]:]:
        try:
            (folder() / old["name"]).unlink()
            gone.append(old["name"])
        except OSError as exc:
            log.warning("could not remove an old backup: %s", exc)
    return gone


def _same_drive(a: Path, b: Path) -> bool:
    return os.path.splitdrive(os.path.abspath(a))[0].lower() == os.path.splitdrive(os.path.abspath(b))[0].lower()


def view() -> dict:
    s = load()
    return {"auto": s["auto"], "keep": s["keep"], "locked": s["lock"] is not None, "folder": str(folder()), "is_default": s["folder"] is None,
            "available": s["folder"] is None or folder().is_dir(), "same_drive": _same_drive(folder(), app_config.VISTA_HOME),
            "backups": listing(), "last": s["last"], "error": s["error"], "keys_file": str(app_config.USER_ENV_FILE)}


# ── reading a backup that may be damaged or hostile ──────────────────
def _allowed(name: str) -> bool:
    if name == DATABASE or name in {f"config/{f}" for f in CONFIG_FILES}:
        return True
    if not name.startswith("reports/") or len(name) > 400 or re.search(r'[\x00-\x1f\\:*?"<>|]', name):
        return False
    parts = PurePosixPath(name).parts
    if "/".join(parts) != name or len(parts) > 6 or PurePosixPath(name).suffix.lower() not in REPORT_TYPES:
        return False
    return all(p not in (".", "..") and p == p.rstrip(" .") and not _RESERVED.match(p) for p in parts)


_RESERVED = re.compile(r"(con|prn|aux|nul|com\d|lpt\d)(\.|$)", re.I)


def _read(path: Path, into: Path | None = None) -> dict:
    """Checks every file against the manifest, unpacking them if `into` is given."""
    broken = BackupError("this file is damaged or is not a VISTA backup")
    try:
        with zipfile.ZipFile(path) as archive:
            infos = {i.filename: i for i in archive.infolist()}
            if MANIFEST not in infos or len(infos) != len(archive.infolist()) or len(infos) > MAX_FILES:
                raise broken
            if infos[MANIFEST].file_size > MAX_MANIFEST:
                raise broken
            manifest = json.loads(archive.read(MANIFEST))
            if not isinstance(manifest, dict) or not isinstance(manifest.get("files"), dict):
                raise broken
            if manifest.get("format") != FORMAT:
                raise BackupError("this backup was made by a newer VISTA. Update VISTA first")
            files = manifest["files"]
            if set(infos) != set(files) | {MANIFEST} or DATABASE not in files or not all(map(_allowed, files)):
                raise broken
            if len({f.lower() for f in files}) != len(files):
                raise broken
            total = sum(infos[f].file_size for f in files)
            if total > MAX_UNPACKED:
                raise BackupError("this backup is too large to restore")
            if into is not None and shutil.disk_usage(into).free < total * 2 + 50_000_000:
                raise BackupError("there is not enough free disk space to restore this backup")
            for name, expected in files.items():
                digest, size, out = hashlib.sha256(), 0, None
                if into is not None:
                    target = into / name
                    target.parent.mkdir(parents=True, exist_ok=True)
                    out = target.open("wb")
                try:
                    with archive.open(infos[name]) as source:
                        while chunk := source.read(CHUNK):
                            size += len(chunk)
                            if size > infos[name].file_size:
                                raise broken
                            digest.update(chunk)
                            if out:
                                out.write(chunk)
                finally:
                    if out:
                        out.close()
                if not isinstance(expected, dict) or digest.hexdigest() != expected.get("sha256"):
                    raise broken
            return manifest
    except BackupError:
        raise
    except FileNotFoundError:
        raise BackupError("that backup is no longer there") from None
    except (zipfile.BadZipFile, ValueError, KeyError, EOFError, RuntimeError, NotImplementedError, zlib.error) as exc:
        log.info("backup refused: %s", exc)
        raise broken from exc


def _check_database(path: Path) -> int:
    """Refuses a database VISTA could not have made; returns how many scheduled scans were paused."""
    wrong = BackupError("the database in this backup is damaged or is not VISTA's")
    try:
        con = _open(path)
        try:
            if con.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                raise wrong
            objects = con.execute("SELECT type, name, sql FROM sqlite_master").fetchall()
            tables = {n for t, n, _ in objects if t == "table"}
            # VISTA makes tables and indexes only. Anything else could run statements of its own.
            if any(t not in ("table", "index") or "create virtual" in (sql or "").lower() for t, _, sql in objects):
                raise wrong
            if not NEEDED_TABLES <= tables:
                raise wrong
            if int(con.execute("SELECT MAX(version) FROM schema_version").fetchone()[0] or 0) > migrations.LATEST:
                raise BackupError("this backup was made by a newer VISTA. Update VISTA first")
        finally:
            con.close()
        engine = create_engine(f"sqlite:///{path.as_posix()}", poolclass=NullPool)
        try:
            db.metadata.create_all(engine)
            migrations.upgrade(SimpleNamespace(engine=engine))
        finally:
            engine.dispose()
        con = _open(path)
        try:
            paused = con.execute("UPDATE scan_schedules SET enabled = 0, last_status = 'paused', last_detail = ? WHERE enabled = 1",
                                 ("Paused: restored from a backup. Confirm permission again to resume.",)).rowcount
            # Every column must be there, or the first screen that needs it would fail.
            for table in db.metadata.sorted_tables:
                have = {r[1] for r in con.execute(f'PRAGMA table_info("{table.name}")')}
                if not {c.name for c in table.columns} <= have:
                    raise wrong
            con.commit()
            return paused
        finally:
            con.close()
    except BackupError:
        raise
    except Exception as exc:
        log.info("database in backup refused: %s", exc)
        raise wrong from exc


# ── restore: prepare, confirm, apply ─────────────────────────────────
def _staging() -> Path:
    return app_config.VISTA_HOME / "restore"


def _marker() -> Path:
    return _staging() / "ready.json"


def prepare(path: Path, password: str | None = None) -> dict:
    """Unpacks and checks a backup beside the data in use, and says what is in it."""
    if not _work.acquire(blocking=False):
        raise BackupError("another backup or restore is running. Try again in a moment")
    try:
        database_path()
        shutil.rmtree(_staging(), ignore_errors=True)
        ticket = uuid.uuid4().hex
        place = _staging() / ticket
        place.mkdir(parents=True)
        try:
            key = _key_for(path, password) if sealed.is_sealed(path) else None
            with _opened(path, key) as plain:
                manifest = _read(plain, place)
            paused = _check_database(place / DATABASE)
            version = manifest.get("version")
            preview = {"id": ticket, "name": path.name, "created_at": str(manifest.get("created_at"))[:40],
                       "version": version[:40] if isinstance(version, str) else None,
                       "counts": _counts(place / DATABASE), "current": _counts(database_path()),
                       "reports": sum(f.startswith("reports/") for f in manifest["files"]), "paused": paused}
            (place / "preview.json").write_text(json.dumps(preview), encoding="utf-8")
            return preview
        except BaseException:
            shutil.rmtree(place, ignore_errors=True)
            raise
    except FileNotFoundError as exc:
        raise BackupError("that backup is no longer there") from exc
    except sealed.WrongKey as exc:
        raise PasswordNeeded("that password is not right") from exc
    except sealed.SealError as exc:
        raise BackupError("this file is damaged or is not a VISTA backup") from exc
    except OSError as exc:
        log.warning("could not prepare a restore: %s", exc)
        raise BackupError("the backup could not be read or unpacked") from exc
    finally:
        _work.release()


def prepare_named(name, password: str | None = None) -> dict:
    if not isinstance(name, str) or not _NAME.fullmatch(name):
        raise BackupError("choose a backup from the list")
    return prepare(folder() / name, password)


def _busy() -> bool:
    return bool(ScanJob.query.filter(ScanJob.status.in_(JOB_ACTIVE)).first()
                or ReconSweep.query.filter(ReconSweep.status.in_(("queued", "running"))).first())


def confirm(key, actor: str | None) -> dict:
    """Backs up what is here now, then marks the prepared copy for the next start."""
    if not isinstance(key, str) or not re.fullmatch(r"[0-9a-f]{32}", key):
        raise BackupError("prepare the backup again")
    try:
        preview = json.loads((_staging() / key / "preview.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise BackupError("prepare the backup again") from None
    if _busy():
        raise BackupError("a scan is running. Wait for it to finish, or stop it, then restore")
    safety = create("before-restore", actor)
    tmp = _marker().with_suffix(".tmp")
    tmp.write_text(json.dumps({"id": key, "name": preview["name"], "created_at": preview["created_at"], "actor": actor,
                               "safety": safety["name"], "paused": preview["paused"]}), encoding="utf-8")
    tmp.replace(_marker())
    return {"safety": safety["name"]}


def _move(source: Path, target: Path) -> None:
    """Windows can hold a file for a moment after its program ended."""
    for attempt in range(20):
        try:
            os.replace(source, target)
            return
        except PermissionError:
            if attempt == 19:
                raise
            time.sleep(0.25)


_SIDE = ("", "-journal", "-wal", "-shm")


def _swap(ready: Path, live: Path, kept: Path) -> None:
    """Puts the prepared database in place, or puts everything back."""
    moved = []
    try:
        for end in _SIDE:
            current = live.with_name(live.name + end)
            if current.exists():
                _move(current, kept.with_name(kept.name + end))
                moved.append(end)
        _move(ready, live)
    except OSError:
        for end in moved:
            _move(kept.with_name(kept.name + end), live.with_name(live.name + end))
        raise


def apply_pending() -> dict | None:
    """Run before the database is opened. Returns what was done, or None."""
    for left in (app_config.VISTA_HOME / "temp").glob("backup-*"):  # from a backup that was cut short
        left.unlink(missing_ok=True)
    if not _marker().is_file():
        shutil.rmtree(_staging(), ignore_errors=True)
        return None
    try:
        todo = json.loads(_marker().read_text(encoding="utf-8"))
        place = _staging() / todo["id"]
        ready, live = place / DATABASE, database_path()
        kept = live.with_name(f"before-restore-{todo['id']}")
        if ready.is_file():
            _swap(ready, live, kept)
        elif not (kept.exists() and live.exists()):  # both there: the power went after the swap
            raise OSError("the prepared copy is gone")
    except Exception as exc:
        log.exception("restore failed; the data that was here is still in use")
        result = {"ok": False, "problem": str(exc)[:200]}
    else:
        notes = _restore_settings(place / "config") + _restore_reports(place / "reports")
        for end in _SIDE:
            kept.with_name(kept.name + end).unlink(missing_ok=True)
        result = {**todo, "ok": True, "notes": notes}
    shutil.rmtree(_staging(), ignore_errors=True)
    return result


def _restore_settings(source: Path) -> list[str]:
    from .scanning import settings as scanner_settings
    notes = []
    for name in CONFIG_FILES:
        path, target = source / name, app_config.CONFIG_DIR / name
        if not path.is_file():
            continue
        try:
            value = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(value, dict):
                raise ValueError("not an object")
            if name == "scanners.json":
                # validate_defaults drops program paths: those stay this computer's own.
                scanner_settings.update(scanner_settings.validate_defaults(value))
                continue
            if name == "ai.json" and (target.exists() or not _plain_ai(value)):
                notes.append("AI settings were left as they are")
                continue
            tmp = target.with_suffix(".tmp")
            tmp.write_text(json.dumps(value, indent=2), encoding="utf-8")
            tmp.replace(target)
        except (OSError, ValueError) as exc:
            log.warning("setting %s was not restored: %s", name, exc)
            notes.append(f"{name} could not be restored")
    return notes


def _plain_ai(value: dict) -> bool:
    """True when it can only send to a provider's own address, so a key cannot be led elsewhere."""
    from .ai.settings import PROVIDERS
    known = PROVIDERS.get(value.get("provider"))
    return bool(known and known["base_url"] and value.get("base_url") in (None, known["base_url"])
                and value.get("local_base_url") in (None, PROVIDERS["local"]["base_url"]))


def _restore_reports(source: Path) -> list[str]:
    """Adds the reports back. Reports that are only here stay."""
    failed = 0
    for path in source.rglob("*") if source.is_dir() else ():
        if path.is_file():
            target = app_config.REPORTS_DIR / path.relative_to(source)
            try:
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, target)
            except OSError:
                failed += 1
    return [f"{failed} report files could not be restored"] if failed else []


def record_result(result: dict | None) -> None:
    """The activity log came from the backup too, so the restore is written into it afterwards."""
    if not result:
        return
    if not result["ok"]:
        _save(error="The restore did not finish. Your data was not changed")
        audit.record("ops", "restore_failed", f"Restore failed, nothing was changed: {result['problem']}", level="error", commit=True)
        return
    text = f"Restored from {result['name']}. The data before that is in {result['safety']}"
    if result["paused"]:
        text += f". Scheduled scans paused: {result['paused']}"
    audit.record("ops", "restore", ". ".join([text, *result["notes"]]), actor=result.get("actor"), commit=True)


# ── every day by itself ──────────────────────────────────────────────
def run_due(now: datetime | None = None) -> str | None:
    """One pass: 'made', 'failed', or None when nothing was due."""
    s, now = load(), now or datetime.now(timezone.utc)
    if not s["auto"]:
        return None
    try:
        last = datetime.fromisoformat(s["last_auto_at"])
        # A clock that was wrong once must not stop backups for years.
        if timedelta(0) <= now - last < EVERY:
            return None
    except (TypeError, ValueError):
        pass
    try:
        create("auto")
    except BackupError as exc:
        problem = str(exc)
        if problem != s["error"]:  # once, not every ten minutes
            audit.record("ops", "backup_failed", f"Automatic backup failed: {problem}", level="warning", commit=True)
        _save(error=problem)
        return "failed"
    prune()
    return "made"


def start(app) -> None:
    def loop():
        time.sleep(60)  # let VISTA finish starting
        while True:
            try:
                with app.app_context():
                    run_due()
                    db.session.remove()
            except Exception:
                log.exception("automatic backup failed")
            time.sleep(CHECK_EVERY)

    threading.Thread(target=loop, name="backups", daemon=True).start()
