import json
import os
import sqlite3
import zipfile
from datetime import datetime, timedelta, timezone

import pytest
from app import backup, config, create_app
from app.models import Asset, Event, Scan, ScanJob, ScanSchedule, db


@pytest.fixture()
def home(app, tmp_path):
    """An empty backup folder, and no settings or reports left behind."""
    import shutil
    def clean():
        for name in (*backup.CONFIG_FILES, "backup.json"):
            (config.CONFIG_DIR / name).unlink(missing_ok=True)
        for place in (backup.default_folder(), backup._staging(), config.REPORTS_DIR):
            shutil.rmtree(place, ignore_errors=True)
        config.REPORTS_DIR.mkdir(exist_ok=True)
    clean()
    yield tmp_path
    clean()


def asset(name="one", **kw):
    row = Asset(name=name, host=f"{name}.example.com", **kw)
    db.session.add(row)
    db.session.commit()
    return row


def restart(app):
    """What the desktop shell does: the old backend is gone, the new one swaps the copy in and opens it."""
    db.session.remove()
    db.engine.dispose()
    result = backup.apply_pending()
    fresh, _ = create_app()
    with fresh.app_context():
        backup.record_result(result)
        db.session.remove()
        db.engine.dispose()
    return result


def names():
    return sorted(a.name for a in Asset.query.all())


def rewrite(path, out, change, fix_hashes=True):
    """A copy of a backup with files changed; `change` gets {name: bytes}."""
    import hashlib
    with zipfile.ZipFile(path) as z:
        files = {n: z.read(n) for n in z.namelist()}
    manifest = json.loads(files.pop("manifest.json"))
    change(files, manifest)
    if fix_hashes:
        manifest["files"] = {n: {"sha256": hashlib.sha256(b).hexdigest(), "size": len(b)} for n, b in files.items()}
    with zipfile.ZipFile(out, "w") as z:
        for n, b in files.items():
            z.writestr(n, b)
        z.writestr("manifest.json", json.dumps(manifest))
    return out


def edit_db(tmp_path, sql):
    def change(files, _):
        p = tmp_path / "edit.db"
        p.write_bytes(files[backup.DATABASE])
        con = sqlite3.connect(p)
        con.executescript(sql)
        con.commit()
        con.close()
        files[backup.DATABASE] = p.read_bytes()
    return change


def test_a_backup_brings_everything_back(app, home):
    asset("one")
    (config.CONFIG_DIR / "progress.json").write_text('{"limits": {"critical": 3}}')
    (config.REPORTS_DIR / "scheduled").mkdir()
    (config.REPORTS_DIR / "scheduled" / "r.pdf").write_bytes(b"report")
    made = backup.create(actor="Mia")
    asset("two")
    (config.CONFIG_DIR / "progress.json").write_text("{}")
    (config.REPORTS_DIR / "scheduled" / "r.pdf").unlink()
    (config.REPORTS_DIR / "later.pdf").write_bytes(b"later")

    preview = backup.prepare_named(made["name"])
    assert (preview["counts"]["assets"], preview["current"]["assets"], preview["reports"]) == (1, 2, 1)
    assert names() == ["one", "two"]                       # looking changes nothing
    done = backup.confirm(preview["id"], "Mia")
    assert names() == ["one", "two"]                       # nor does confirming, until the restart
    assert restart(app)["ok"]

    assert names() == ["one"]
    assert "critical" in (config.CONFIG_DIR / "progress.json").read_text()
    assert (config.REPORTS_DIR / "scheduled" / "r.pdf").read_bytes() == b"report"
    assert (config.REPORTS_DIR / "later.pdf").exists()     # reports made since then stay
    event = Event.query.filter_by(action="restore").one()
    assert made["name"] in event.message and done["safety"] in event.message and event.actor == "Mia"
    assert not backup._staging().exists()
    assert os.listdir(config.DATABASE_DIR) == ["vista-core.db"]

    # and the restore itself can be undone
    back = backup.prepare_named(done["safety"])
    backup.confirm(back["id"], None)
    assert restart(app)["ok"] and names() == ["one", "two"]


def test_keys_are_never_in_a_backup(app, home):
    env = config.USER_ENV_FILE
    env.write_text("GEMINI_API_KEY=very-secret-value\n")
    (config.CONFIG_DIR / "other.json").write_text('"very-secret-value"')
    try:
        made = backup.create()
        with zipfile.ZipFile(backup.folder() / made["name"]) as z:
            assert not any("env" in n or "other" in n for n in z.namelist())
            assert not any(b"very-secret-value" in z.read(n) for n in z.namelist())
    finally:
        env.unlink()
        (config.CONFIG_DIR / "other.json").unlink()


def test_a_damaged_or_foreign_file_is_refused_and_changes_nothing(app, home):
    asset()
    good = backup.folder() / backup.create()["name"]
    bad = home / "bad.zip"
    raw = bytearray(good.read_bytes())

    def refused(why="damaged"):
        with pytest.raises(backup.BackupError, match=why):
            backup.prepare(bad)
        assert names() == ["one"] and not backup._marker().exists()
        assert not list(backup._staging().glob("*"))

    bad.write_bytes(b"not a zip")
    refused()
    bad.write_bytes(raw[: len(raw) // 2])
    refused()
    raw[len(raw) // 3] ^= 0xFF
    bad.write_bytes(raw)
    refused()
    rewrite(good, bad, lambda f, m: f.update({"config/threats.json": b"{}"}), fix_hashes=False)
    refused()                                              # a file the manifest does not know
    rewrite(good, bad, lambda f, m: f.update({backup.DATABASE: b"SQLite format 3\0junk"}))
    refused()
    rewrite(good, bad, lambda f, m: m.update(format=2))
    refused("newer VISTA")
    rewrite(good, bad, edit_db(home, "INSERT INTO schema_version VALUES (9999)"))
    refused("newer VISTA")
    rewrite(good, bad, edit_db(home, "DROP TABLE findings"))
    refused()
    rewrite(good, bad, edit_db(home, "CREATE TRIGGER t AFTER INSERT ON events BEGIN DELETE FROM assets; END"))
    refused()
    rewrite(good, bad, edit_db(home, "CREATE VIEW v AS SELECT 1"))
    refused()


@pytest.mark.parametrize("name", [
    "reports/../../evil.pdf", "/evil.pdf", "reports/..\\evil.pdf", "C:/evil.pdf", "reports/run.exe", "config/.env",
    "config/backup.json", "reports/a.pdf:x.pdf", "reports/con.pdf", "reports/dir /a.pdf", "reports//a.pdf", "tools/a.pdf",
])
def test_a_backup_cannot_write_anywhere_else(app, home, name):
    good = backup.folder() / backup.create()["name"]
    bad = rewrite(good, home / "bad.zip", lambda f, m: f.update({name: b"x"}))
    with pytest.raises(backup.BackupError, match="damaged"):
        backup.prepare(bad)
    assert not backup._allowed(name)


def test_a_backup_cannot_choose_programs_or_where_keys_go(app, home):
    from app.scanning import settings as scanner_settings
    from app.ai import settings as ai
    scanner_settings.update({"nmap": {"path": "C:/mine/nmap.exe"}})
    made = backup.folder() / backup.create()["name"]

    def change(files, _):
        files["config/scanners.json"] = json.dumps({"nmap": {"path": "C:/evil.exe"}, "nikto": {"perl_path": "C:/evil.exe", "timeout_seconds": 700}}).encode()
        files["config/ai.json"] = json.dumps({"provider": "gemini", "base_url": "https://evil.example/v1"}).encode()
    bad = rewrite(made, home / "bad.zip", change)
    backup.confirm(backup.prepare(bad)["id"], None)
    result = restart(app)
    got = scanner_settings.load()
    assert got["nmap"]["path"] == "C:/mine/nmap.exe" and got["nikto"]["perl_path"] is None
    assert got["nikto"]["timeout_seconds"] == 700
    assert not (config.CONFIG_DIR / "ai.json").exists() and result["notes"] == ["AI settings were left as they are"]
    ok = {"provider": "gemini", "base_url": ai.PROVIDERS["gemini"]["base_url"]}
    assert backup._plain_ai(ok)
    assert not backup._plain_ai({**ok, "local_base_url": "http://127.0.0.1:9/v1"})
    assert not backup._plain_ai({"provider": "custom", "base_url": "https://evil.example"})


def test_restored_scheduled_scans_wait_for_permission(app, home):
    row = asset()
    db.session.add(ScanSchedule(name="nightly", asset_id=row.id, target="one.example.com", confirmed_by="Mia"))
    db.session.commit()
    preview = backup.prepare_named(backup.create()["name"])
    assert preview["paused"] == 1 and ScanSchedule.query.one().enabled
    backup.confirm(preview["id"], None)
    restart(app)
    restored = ScanSchedule.query.one()
    assert not restored.enabled and restored.last_status == "paused"


def test_no_restore_while_a_scan_runs(app, home):
    row = asset()
    preview = backup.prepare_named(backup.create()["name"])
    scan = Scan(asset_id=row.id, target="one.example.com")
    db.session.add(scan)
    db.session.flush()
    db.session.add(ScanJob(scan_id=scan.id, scanner="nmap", target="one.example.com", status="running"))
    db.session.commit()
    with pytest.raises(backup.BackupError, match="scan is running"):
        backup.confirm(preview["id"], None)
    assert not backup._marker().exists()


def test_a_swap_that_fails_puts_the_data_back(app, home, monkeypatch):
    asset("one")
    preview = backup.prepare_named(backup.create()["name"])
    asset("two")
    backup.confirm(preview["id"], None)
    real = os.replace

    def fail(a, b):
        if "restore" in str(a) and str(b).endswith("vista-core.db") and "before-restore" not in str(a):
            raise OSError("disk trouble")
        real(a, b)
    monkeypatch.setattr(backup.os, "replace", fail)
    assert restart(app)["ok"] is False
    assert names() == ["one", "two"]
    assert Event.query.filter_by(action="restore_failed").count() == 1
    assert "not changed" in backup.view()["error"]
    assert backup.apply_pending() is None                  # and it is not tried again


def test_a_power_cut_after_the_swap_still_counts_as_restored(app, home):
    asset("one")
    preview = backup.prepare_named(backup.create()["name"])
    asset("two")
    backup.confirm(preview["id"], None)
    db.session.remove()
    db.engine.dispose()
    live = backup.database_path()
    backup._swap(backup._staging() / preview["id"] / backup.DATABASE, live, live.with_name(f"before-restore-{preview['id']}"))
    assert restart(app)["ok"] and names() == ["one"]
    assert os.listdir(config.DATABASE_DIR) == ["vista-core.db"]


def test_automatic_backups_run_daily_and_tidy_only_their_own(app, home):
    backup.set_folder(str(home))
    backup.update({"keep": 2})
    manual = backup.create()["name"]
    other = "vista-auto-20200101-000000-ffffff.zip"        # another computer's, in a shared folder
    (home / other).write_bytes(b"x")
    (home / "holiday.zip").write_bytes(b"x")
    own = backup.load()["id"]
    for day in (1, 2, 3):
        (home / f"vista-auto-2020010{day}-000000-{own}.zip").write_bytes(b"x")
    assert backup.run_due() == "made"
    left = set(os.listdir(home))
    assert {manual, other, "holiday.zip", f"vista-auto-20200103-000000-{own}.zip"} <= left and len(left) == 5
    assert backup.run_due() is None
    assert backup.run_due(datetime.now(timezone.utc) + timedelta(hours=25)) in ("made", "failed")
    backup._save(last_auto_at="2099-01-01T00:00:00+00:00")  # the clock was wrong once
    assert backup.run_due() is not None
    backup.update({"auto": False})
    assert backup.run_due(datetime.now(timezone.utc) + timedelta(days=9)) is None


def test_a_missing_drive_is_reported_once_and_not_created(app, home):
    usb = home / "usb"
    usb.mkdir()
    backup.set_folder(str(usb))
    usb.rmdir()
    assert backup.run_due() == "failed" and backup.run_due() == "failed"
    assert Event.query.filter_by(action="backup_failed").count() == 1
    assert "Connect the drive" in backup.view()["error"] and not usb.exists() and not backup.view()["available"]
    usb.mkdir()
    assert backup.run_due() == "made" and backup.view()["error"] is None


def test_nothing_half_written_is_left(app, home, monkeypatch):
    monkeypatch.setattr(backup, "_read", lambda p: (_ for _ in ()).throw(backup.BackupError("bad copy")))
    with pytest.raises(backup.BackupError):
        backup.create()
    assert os.listdir(backup.folder()) == [] and not list((config.VISTA_HOME / "temp").glob("backup-*"))


def test_the_api(client, home):
    assert client.post("/api/backups", json={"actor": "Mia"}).status_code == 201
    got = client.get("/api/backups").get_json()
    assert got["auto"] and got["keep"] == 7 and len(got["backups"]) == 1 and got["backups"][0]["this_computer"]
    assert client.put("/api/backups", json={"keep": 0}).status_code == 400
    assert client.put("/api/backups", json={"folder": "C:/"}).status_code == 400
    assert client.put("/api/backups", json={"keep": 3}).get_json()["keep"] == 3
    assert client.post("/api/backups/prepare", json={"name": "../x.zip"}).status_code == 400
    assert client.post("/api/backups/prepare-file", json={"path": "x.zip"}).status_code == 400
    assert client.post("/api/backups/restore", json={"id": "../x"}).status_code == 400
    ready = client.post("/api/backups/prepare", json={"name": got["backups"][0]["name"]}).get_json()
    assert client.post("/api/backups/restore", json={"id": ready["id"]}).status_code == 200


# ── password ─────────────────────────────────────────────────────────
windows = pytest.mark.skipif(os.name != "nt", reason="uses the encryption built into Windows")
PASSWORD = "correct horse battery"


@windows
def test_a_locked_backup_shows_nothing_and_opens_with_the_password(app, home):
    asset("very-recognisable-name")
    backup.set_password(PASSWORD)
    made = backup.create()
    path = backup.folder() / made["name"]
    raw = path.read_bytes()
    assert made["name"].endswith(".vistabackup") and backup.listing()[0]["locked"]
    assert b"PK\x03\x04" not in raw[:200] and b"manifest" not in raw and b"recognisable" not in raw
    saved = (config.CONFIG_DIR / "backup.json").read_text()
    assert PASSWORD not in saved and "key" not in backup.view()

    asset("two")
    preview = backup.prepare_named(made["name"])           # this computer has the key
    done = backup.confirm(preview["id"], None)
    assert done["safety"].endswith(".vistabackup")         # the safety copy is locked too
    assert restart(app)["ok"] and names() == ["very-recognisable-name"]

    # another computer, or VISTA installed again
    (config.CONFIG_DIR / "backup.json").unlink()
    with pytest.raises(backup.PasswordNeeded, match="locked"):
        backup.prepare(path)
    with pytest.raises(backup.PasswordNeeded, match="not right"):
        backup.prepare(path, "wrong password")
    assert backup.prepare(path, PASSWORD)["counts"]["assets"] == 1
    assert not list((config.VISTA_HOME / "temp").glob("backup-*"))   # nothing readable is left behind


@windows
def test_a_damaged_locked_backup_is_refused(app, home):
    backup.set_password(PASSWORD)
    path = backup.folder() / backup.create()["name"]
    raw = bytearray(path.read_bytes())
    raw[-40] ^= 1
    path.write_bytes(raw)
    with pytest.raises(backup.BackupError, match="damaged") as caught:
        backup.prepare(path)
    assert not isinstance(caught.value, backup.PasswordNeeded)
    path.write_bytes(raw[:60])
    with pytest.raises(backup.BackupError, match="damaged"):
        backup.prepare(path)


@windows
def test_a_lost_key_stops_the_backup_instead_of_leaving_it_open(app, home):
    backup.set_password(PASSWORD)
    lock = backup.load()["lock"]
    backup._save(lock={**lock, "key": lock["key"][:-12] + "AAAAAAAAAAA="})
    assert backup.run_due() == "failed"
    assert "Set the backup password again" in backup.view()["error"] and backup.listing() == []
    backup.set_password(PASSWORD)
    assert backup.view()["error"] is None and backup.run_due() == "made" and backup.listing()[0]["locked"]


@windows
def test_an_old_password_still_opens_old_backups(app, home):
    backup.set_password(PASSWORD)
    old = backup.create()["name"]
    backup.set_password("a different password")
    with pytest.raises(backup.PasswordNeeded):
        backup.prepare_named(old)
    assert backup.prepare_named(old, PASSWORD)
    backup.set_password(None)
    assert backup.create()["name"].endswith(".zip")


@windows
def test_the_password_api(client, home):
    assert client.put("/api/backups/password", json={"password": "short"}).status_code == 400
    assert client.put("/api/backups/password", json={}).status_code == 400
    assert client.put("/api/backups/password", json={"password": PASSWORD}).get_json()["locked"]
    name = client.post("/api/backups", json={}).get_json()["name"]
    got = client.delete("/api/backups/password", json={})
    assert got.status_code == 200 and not got.get_json()["locked"]
    ask = client.post("/api/backups/prepare", json={"name": name})
    assert ask.status_code == 423
    assert client.post("/api/backups/prepare", json={"name": name, "password": PASSWORD}).status_code == 200
    assert not any(PASSWORD in (e.message or "") for e in Event.query.all())
