"""VAOC: state derivation, self-test logic, Defender lookup, intelligence
updates, monitor, repairs and API. No real scanner is launched (conftest
blocks Popen); process output is simulated where a verifier needs it."""
import json
import os
import time
import urllib.request

import pytest

from app import config as app_config
from app.models import ToolHealthCheck, db
from app.ops import defender, intel, service, verify
from app.ops.selftest_server import SelfTestServer
from app.scanning import process


def fake_result(stdout="", exit_code=0, stderr=""):
    r = process.ProcessResult(args=[])
    r.stdout, r.exit_code, r.stderr_tail = stdout, exit_code, stderr
    return r


def found(installed=True, path="C:/tools/x.exe", version="1.0", message=None, info=None):
    return {"installed": installed, "path": path if installed else None, "version": version if installed else None,
            "message": message, "info": info or {}}


# ── self-test server ─────────────────────────────────────────────────

def test_selftest_server_serves_token_and_counts_hits():
    with SelfTestServer() as srv:
        with urllib.request.urlopen(srv.url, timeout=5) as resp:
            body = resp.read().decode()
            assert resp.headers["X-Vista-Selftest"] == srv.token
        assert srv.token in body and srv.hits == 1
        assert srv.url.startswith("http://127.0.0.1:")


def test_nuclei_template_matches_only_the_run_token():
    tpl = verify._nuclei_template("vista-abc123")
    assert "id: vista-vaoc-selftest" in tpl and '"vista-abc123"' in tpl
    assert '"{{BaseURL}}/vaoc-selftest"' in tpl and "severity: info" in tpl


# ── Defender ─────────────────────────────────────────────────────────

DEFENDER_JSON = json.dumps({
    "detections": [
        {"ThreatID": 2147794255, "InitialDetectionTime": "/Date(1795583252000)/", "ActionSuccess": True,
         "Resources": ["file:_C:\\Tools\\nikto\\program\\nikto.pl"]},
        {"ThreatID": 1, "InitialDetectionTime": "/Date(1700000000000)/", "Resources": "file:_C:\\Users\\x\\Downloads\\a.exe"},
    ],
    "threats": [{"ThreatID": 2147794255, "ThreatName": "HackTool:Perl/NiktoSanner.A"}],
})


def test_defender_parse_and_match():
    items = defender.parse(DEFENDER_JSON)
    assert len(items) == 2 and items[1]["resources"] == ["C:\\Users\\x\\Downloads\\a.exe"]
    hits = defender.matching(items, [r"C:\Tools\nikto"])
    assert len(hits) == 1 and hits[0]["threat_name"] == "HackTool:Perl/NiktoSanner.A"
    assert hits[0]["detected_at"].startswith("2026-")
    assert defender.matching(items, []) == [] and defender.parse("not json") == []


def test_quarantined_tool_is_unavailable_not_missing(monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(installed=False, message="nikto.pl missing"))
    o = verify.verify("nikto", defender_items=defender.parse(DEFENDER_JSON))
    assert o.state == "unavailable"
    assert "Defender" in o.message and "will not bypass" in o.message


def test_missing_tool_without_detection_is_not_installed(monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(installed=False, message="not found"))
    o = verify.verify("nikto", defender_items=[])
    assert o.state == "not_installed" and o.message == "not found"


# ── verifiers (simulated process output) ─────────────────────────────

def test_yara_ready_only_when_positive_matches_and_negative_does_not(monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(path="yara64", version="4.6.0"))
    calls = []

    def run(args, **kw):
        calls.append(args)
        return fake_result(f"vista_vaoc_selftest {args[-1]}\n" if args[-1].endswith("positive.bin") else "")
    monkeypatch.setattr(process, "run", run)
    o = verify.verify("yara")
    assert o.state == "ready", o.checks
    assert len(calls) == 2

    monkeypatch.setattr(process, "run", lambda args, **kw: fake_result(""))  # never matches
    o = verify.verify("yara")
    assert o.state == "failed" and "positive" in o.message


def test_nmap_requires_vista_to_parse_the_selftest_port(monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(path="nmap", version="7.80"))
    seen = {}

    def run(args, **kw):
        port = args[args.index("-p") + 1]
        seen["args"] = args
        return fake_result(f"PORT STATE SERVICE\n{port}/tcp open  http VistaSelfTest\n")
    monkeypatch.setattr(process, "run", run)
    o = verify.verify("nmap")
    # The fake never contacted the server, so "reached the server" fails: a
    # pass requires real traffic, not just parseable text.
    assert o.state == "failed" and "reached" in o.message
    assert seen["args"][1:4] == ["-sV", "-Pn", "--version-light"] and seen["args"][-1] == "127.0.0.1"
    assert any(c["name"] == "VISTA parsed the open self-test port" and c["ok"] for c in o.checks)


def test_crashing_verifier_becomes_a_failed_check(monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found())
    monkeypatch.setattr(verify, "_VERIFIERS", {**verify._VERIFIERS, "yara": lambda o, info: 1 / 0})
    o = verify.verify("yara")
    assert o.state == "failed" and "ZeroDivisionError" in o.message


def test_clamav_without_signatures_is_configuration_required(monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(path="clamscan", version="ClamAV 1.5.4"))
    monkeypatch.setattr(intel, "clamav_signatures", lambda: {"available": False})
    o = verify.verify("clamav")
    assert o.state == "configuration_required" and "Update signatures" in o.message


# ── state derivation ─────────────────────────────────────────────────

def _row(**kw):
    base = dict(tool="nmap", state="ready", path="C:/nmap.exe", version="7.80", message="ok")
    return ToolHealthCheck(**{**base, **kw})


@pytest.mark.parametrize("detected,last,expected", [
    (found(installed=False), None, "not_installed"),
    (found(path="C:/nmap.exe", version="7.80"), None, "not_tested"),
    (found(path="C:/nmap.exe", version="7.80"), _row(), "ready"),
    (found(path="C:/nmap.exe", version="7.95"), _row(), "not_tested"),          # upgraded since the pass
    (found(path="D:/other/nmap.exe", version="7.80"), _row(), "not_tested"),     # different binary
    (found(installed=False), _row(state="unavailable"), "unavailable"),
    (found(path="C:/nmap.exe", version="7.80"), _row(state="failed"), "failed"),
])
def test_effective_state(detected, last, expected):
    assert service.effective_state(detected, last)[0] == expected


# ── intelligence ─────────────────────────────────────────────────────

def test_cvd_header_and_signature_freshness(app):
    db_dir = intel.clamav_db_dir()
    db_dir.mkdir(parents=True, exist_ok=True)
    now = time.strftime("%d %b %Y %H-%M +0000", time.gmtime())
    (db_dir / "main.cvd").write_bytes(b"ClamAV-VDB:16 Sep 2021 08-32 -0400:62:6647427:90:sig:x:y:z".ljust(512, b" "))
    (db_dir / "daily.cld").write_bytes(f"ClamAV-VDB:{now}:27830:2075000:90:sig".encode().ljust(512, b" "))
    try:
        s = intel.clamav_signatures()
        assert s["available"] and s["daily_version"] == 27830 and s["signatures"] == 6647427 + 2075000
        assert s["age_days"] == 0 and s["stale"] is False
        assert intel.parse_cvd_header(b"MZ not a database") is None
    finally:
        for f in db_dir.iterdir():
            f.unlink()


def test_freshclam_conf_is_vista_owned_idempotent_and_backed_up(app):
    conf = intel.write_freshclam_conf()
    text = open(conf, encoding="utf-8").read()
    assert str(app_config.VISTA_HOME) in conf
    assert "DatabaseMirror database.clamav.net" in text and str(intel.clamav_db_dir()) in text
    intel.write_freshclam_conf()
    home = intel.clamav_home()
    assert not list(home.glob("freshclam.conf.bak-*"))           # unchanged -> no backup
    with open(conf, "w", encoding="utf-8") as fh:
        fh.write("operator edit\n")
    intel.write_freshclam_conf()
    backups = list(home.glob("freshclam.conf.bak-*"))
    assert len(backups) == 1 and backups[0].read_text() == "operator edit\n"
    for b in backups:
        b.unlink()


def test_clamav_update_records_success_and_failure(app, monkeypatch):
    monkeypatch.setattr(process, "run", lambda args, **kw: fake_result("ClamAV update process started\nDatabase updated"))
    monkeypatch.setattr(intel, "clamav_signatures", lambda: {"available": True, "daily_version": 27830, "signatures": 10,
                                                            "built": "2026-11-25T00:00:00+00:00", "databases": {}})
    rid = intel.start_clamav_update(app, "freshclam.exe", "op")
    for _ in range(100):
        if not intel.is_running("clamav"):
            break
        time.sleep(0.05)
    db.session.expire_all()
    rows = intel.history("clamav")
    assert rows[0]["id"] == rid and rows[0]["state"] == "succeeded" and rows[0]["version"] == "27830"

    monkeypatch.setattr(process, "run", lambda args, **kw: fake_result("", exit_code=1, stderr="Can't connect to mirror"))
    monkeypatch.setattr(intel, "clamav_signatures", lambda: {"available": False})
    intel.start_clamav_update(app, "freshclam.exe", "op")
    for _ in range(100):
        if not intel.is_running("clamav"):
            break
        time.sleep(0.05)
    db.session.expire_all()
    latest = intel.history("clamav")[0]
    assert latest["state"] == "failed" and "mirror" in latest["message"]


# ── monitor ──────────────────────────────────────────────────────────

def test_monitor_records_a_tool_that_disappeared(app, monkeypatch):
    db.session.add(_row(tool="nuclei", path="C:/n.exe", version="3.1"))
    db.session.commit()
    present = {"nuclei": False}
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(installed=present.get(tool, False)))
    monkeypatch.setattr(service.registry, "invalidate", lambda: None)
    notes = service.monitor_once()
    assert "nuclei disappeared" in notes
    assert service.latest("nuclei").state == "not_installed" and service.latest("nuclei").trigger == "monitor"
    assert service.monitor_once() == []                       # recorded once, not every pass
    present["nuclei"] = True
    assert "nuclei appeared" in service.monitor_once()
    assert service.latest("nuclei").state == "not_tested"


# ── API ──────────────────────────────────────────────────────────────

@pytest.fixture()
def fake_detect(monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(installed=tool != "nikto", path=f"C:/{tool}.exe"))


def test_api_requires_token(app):
    raw = app.test_client()
    assert raw.get("/api/ops/status").status_code == 401
    assert raw.post("/api/ops/tools/nmap/verify").status_code == 401


def test_api_status_never_claims_ready_without_a_check(client, fake_detect):
    data = client.get("/api/ops/status").get_json()
    states = {t["name"]: t["state"] for t in data["tools"]}
    assert states["nikto"] == "not_installed"
    assert all(s == "not_tested" for n, s in states.items() if n != "nikto")
    assert data["ready"] == 0 and data["total"] == len(verify.TOOLS)


def test_api_verify_persists_history_and_audits(client, fake_detect, monkeypatch):
    def slow_verify(tool):
        time.sleep(0.3)
        return verify.Outcome(tool=tool, state="ready", message="Functional self-test passed", path=f"C:/{tool}.exe",
                              version="1.0", checks=[{"name": "x", "ok": True, "level": "ok", "detail": None}])
    monkeypatch.setattr(verify, "verify", slow_verify)
    r = client.post("/api/ops/tools/nmap/verify", json={"actor": "analyst"})
    assert r.status_code == 202
    assert client.post("/api/ops/tools/nmap/verify").status_code == 409     # one at a time
    assert next(t for t in client.get("/api/ops/status").get_json()["tools"] if t["name"] == "nmap")["state"] == "running"
    for _ in range(100):
        if not service.is_running("nmap"):
            break
        time.sleep(0.05)
    hist = client.get("/api/ops/tools/nmap/history").get_json()
    assert hist[0]["state"] == "ready" and hist[0]["actor"] == "analyst" and hist[0]["checks"][0]["name"] == "x"
    tools = client.get("/api/ops/status").get_json()["tools"]
    assert next(t for t in tools if t["name"] == "nmap")["state"] == "ready"
    events = client.get("/api/activity?kind=ops").get_json()
    assert any("Nmap: ready" in e["message"] for e in events)


def test_api_validation(client, fake_detect):
    assert client.post("/api/ops/tools/openvas/verify").status_code == 404
    assert client.get("/api/ops/tools/openvas/history").status_code == 404
    assert client.get("/api/ops/tools/nmap/history?limit=x").status_code == 400
    assert client.post("/api/ops/repairs/format-c").status_code == 404
    assert client.get("/api/ops/intel/history?source=web").status_code == 400


def test_api_clamav_update_needs_freshclam(client, monkeypatch):
    monkeypatch.setattr(verify, "detect", lambda tool, refresh=False: found(installed=False))
    assert client.post("/api/ops/intel/clamav/update").status_code == 409


def test_api_repair_directories_recreates_and_audits(client):
    temp = app_config.VISTA_HOME / "temp"
    if temp.exists():
        import shutil
        shutil.rmtree(temp)
    r = client.post("/api/ops/repairs/directories", json={"actor": "analyst"}).get_json()
    assert r["ok"] and "created temp" in r["changes"] and temp.is_dir()
    assert client.post("/api/ops/repairs/directories").get_json()["changes"] == []   # idempotent
    events = client.get("/api/activity?kind=ops").get_json()
    assert any(e["message"].startswith("Repair 'directories'") for e in events)


def test_api_environment(client):
    env = client.get("/api/ops/environment").get_json()
    assert env["cpu_count"] >= 1 and env["disk"]["free"] > 0
    assert env["directories"]["database"]["writable"] is True
    if os.name == "nt":
        assert env["memory"]["total"] > 0
