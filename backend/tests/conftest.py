import json
import os
import subprocess
import sys
import time
import tempfile
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

_tmp_home = tempfile.mkdtemp(prefix="vista_test_home_")
os.environ["VISTA_HOME"] = _tmp_home
os.environ["VISTA_API_TOKEN"] = "test-token"
# No test may reach the real AI provider: an empty key wins over any .env
# (load_dotenv never overrides a variable that is already set).
for _name in ("NVIDIA_API_KEY", "NIM_API_KEY", "NGC_API_KEY"):
    os.environ[_name] = ""
AUTH = {"Authorization": "Bearer test-token"}

from app import create_app  # noqa: E402
from app.models import db, Asset  # noqa: E402
from app.scanning import process  # noqa: E402


ORIGINAL_POPEN = subprocess.Popen


@pytest.fixture()
def real_processes(monkeypatch):
    """Lifts the no-process guard for tests that run harmless child
    processes (the Python interpreter itself) - never a scanner."""
    monkeypatch.setattr(process.subprocess, "Popen", ORIGINAL_POPEN)


@pytest.fixture(autouse=True)
def no_real_scanners(monkeypatch):
    """No test may launch a scanner. Anything that reaches Popen fails the
    test instead of sending traffic."""
    def refuse(*args, **kwargs):
        raise AssertionError(f"a test tried to launch a real process: {args[0] if args else kwargs}")
    monkeypatch.setattr(process.subprocess, "Popen", refuse)


@pytest.fixture()
def app():
    flask_app, socketio = create_app(static_folder=None)
    flask_app.config.update(TESTING=True)
    flask_app.extensions["socketio"] = socketio
    with flask_app.app_context():
        db.create_all()
        yield flask_app
        # Let background scan jobs and re-tests finish before the database goes.
        import threading
        from app.scanning import process
        for key in process.active_keys():
            process.cancel(key)
        for t in threading.enumerate():
            if t is not threading.current_thread() and t.name.startswith(("scan-job-", "verify-", "recon-")):
                t.join(timeout=10)
        db.session.remove()
        db.drop_all()
        db.engine.dispose()  # close pooled connections, including worker threads'


class _AuthedClient:
    """The Flask test client with the API token on every request."""

    def __init__(self, client):
        self._client = client

    def __getattr__(self, name):
        method = getattr(self._client, name)
        if name not in ("get", "post", "put", "patch", "delete"):
            return method

        def call(*args, **kwargs):
            kwargs["headers"] = {**AUTH, **kwargs.get("headers", {})}
            return method(*args, **kwargs)
        return call


@pytest.fixture()
def raw_client(app):
    return app.test_client()


@pytest.fixture()
def client(app):
    return _AuthedClient(app.test_client())


@pytest.fixture()
def authorized_asset(app):
    asset = Asset(host="127.0.0.1", name="loopback", environment="lab",
                  authorized=True, authorization_ref="TEST-001", authorized_by="tester")
    db.session.add(asset)
    db.session.commit()
    return asset


# ── AI provider fake ──────────────────────────────────────────────────
AI_KEY = "nvapi-test-secret-value"


class FakeResponse:
    def __init__(self, status=200, content=None, body=None):
        self.status_code = status
        self.ok = 200 <= status < 300
        self._body = body if body is not None else {
            "model": "nvidia/nemotron-3.5-lightning-30b-a3b",
            "choices": [{"message": {"content": content or ""}}],
        }

    def json(self):
        return self._body


@pytest.fixture()
def nim(monkeypatch):
    """Configures a key and captures every outgoing provider request. `models`
    is the list the provider's /models endpoint returns (for the picker and
    auto-fallback); `get_calls` records those lookups."""
    monkeypatch.setenv("NVIDIA_API_KEY", AI_KEY)
    from app.ai import nim_client

    monkeypatch.setattr(nim_client.time, "sleep", lambda s: None)
    calls = []
    responses = []
    get_calls = []
    nim_obj = type("Nim", (), {"calls": calls, "responses": responses, "get_calls": get_calls, "models": []})

    def fake_post(url, json=None, headers=None, timeout=None):
        calls.append({"url": url, "json": json, "headers": headers, "timeout": timeout})
        item = responses.pop(0) if responses else FakeResponse(content="{}")
        if isinstance(item, Exception):
            raise item
        return item

    def fake_get(url, headers=None, timeout=None):
        get_calls.append({"url": url, "headers": headers, "timeout": timeout})
        return FakeResponse(body={"data": [{"id": m} for m in nim_obj.models]})

    monkeypatch.setattr(nim_client.requests, "post", fake_post)
    monkeypatch.setattr(nim_client.requests, "get", fake_get)
    return nim_obj


@pytest.fixture(autouse=True)
def fresh_ai_settings(monkeypatch):
    """ai.json lives in the shared test home; no test may inherit another's."""
    from app import config as app_config

    # Most tests are about one provider; test_ai_local.py turns the second on.
    from app.ai import settings as ai_settings
    monkeypatch.setitem(ai_settings.DEFAULTS, "with_local", False)

    app_config.AI_SETTINGS_FILE.unlink(missing_ok=True)
    yield
    app_config.AI_SETTINGS_FILE.unlink(missing_ok=True)


@pytest.fixture(autouse=True)
def fresh_scanner_settings():
    """scanners.json and the registry cache must not leak between tests."""
    from app import config as app_config
    from app.scanning import registry

    path = app_config.CONFIG_DIR / "scanners.json"
    path.unlink(missing_ok=True)
    registry._cache.update(at=0.0, data=None)
    registry._last_diagnostics.clear()
    yield
    path.unlink(missing_ok=True)
    registry._cache.update(at=0.0, data=None)


NUCLEI_JSONL = "\n".join([
    '{"template-id":"tls-weak-cipher","info":{"name":"Weak TLS <cipher>","severity":"high","description":"Weak cipher suites offered.",'
    '"reference":["https://example.org/tls"],"tags":["ssl","tls"],"classification":{"cvss-metrics":"CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N","cvss-score":5.9,"cve-id":null}},'
    '"type":"ssl","host":"127.0.0.1","port":"443","matched-at":"127.0.0.1:443","timestamp":"2026-09-30T10:00:00Z"}',
])
NMAP_OUT = "PORT     STATE SERVICE       VERSION\n3389/tcp open  ms-wbt-server Microsoft Terminal Services\n"
# Real output of ZAP 2.17.0 against a disposable local test server.
FIXTURES = Path(__file__).parent / "fixtures"
ZAP_REPORT = (FIXTURES / "zap-2.17-traditional.json").read_text(encoding="utf-8")
ZAP_STDOUT = (FIXTURES / "zap-2.17-stdout.txt").read_text(encoding="utf-8")


class FakeScanners:
    """Scanner processes replaced with canned output. `outputs[name]` holds
    stdout, exit code, and flags: block (run until cancelled), timed_out,
    raise_ (exception), structured (Nikto's -o file contents)."""

    def __init__(self, tmp_path):
        self.calls: list[list[str]] = []
        self.started: dict[str, str] = {}
        self.envs: dict[str, dict | None] = {}   # the env each scanner was started with
        templates = tmp_path / "nuclei-templates"
        for d in ("http/cves", "http/misconfiguration", "http/exposures", "http/technologies", "network", "dns"):
            (templates / d).mkdir(parents=True, exist_ok=True)
        self.templates = str(templates)
        self.outputs = {
            "nuclei": {"stdout": NUCLEI_JSONL, "exit": 0},
            "nikto": {"stdout": "", "exit": 0, "structured": '{"host":"127.0.0.1","vulnerabilities":[]}'},
            "nmap": {"stdout": NMAP_OUT, "exit": 0},
            "zap": {"stdout": ZAP_STDOUT, "exit": 0, "structured": ZAP_REPORT},
        }
        self.available = {"nuclei": True, "nikto": True, "nmap": True, "zap": True}
        self.zap_plan = None

    def info(self, name):
        base = {"name": name, "label": name.capitalize(), "installed": self.available[name], "available": self.available[name],
                "health": "ready" if self.available[name] else "missing", "version": "1.0.0",
                "message": None if self.available[name] else f"{name} is not installed", "path": f"C:\\fake\\{name}.exe"}
        if name == "nuclei":
            base["templates"] = {"available": True, "directory": self.templates, "version": "10.4.8",
                                 "categories": {c: True for c in ("cve", "misconfiguration", "exposure", "technologies", "network", "dns", "http")}}
        if name == "nikto":
            base.update(path="C:\\fake\\nikto.pl", perl={"available": True, "path": "C:\\fake\\perl.exe"}, formats=["json", "csv"])
        if name == "zap":
            base.update(label="OWASP ZAP", path="C:\\fake\\zap-2.17.0.jar", version="2.17.0",
                        java={"available": True, "path": "C:\\fake\\java.exe", "version": "21"})
        return base

    def status(self, refresh=False):
        return {"checked_at": "2026-09-30T10:00:00Z", "scanners": [self.info(n) for n in ("nuclei", "nikto", "nmap", "zap")]}

    def run(self, args, *, key=None, timeout, on_line=None, on_stderr=None, capture=True, cwd=None, max_stdout_bytes=None, env=None):
        from app.scanning import process

        self.calls.append(list(args))
        if "-list" in args:  # Nuclei's target list is deleted after the run; keep what it held
            with open(args[args.index("-list") + 1], encoding="utf-8") as fh:
                self.nuclei_list = fh.read().split()
        name = ("zap" if "-autorun" in args else "nikto" if any(a.endswith("nikto.pl") for a in args)
                else "nmap" if args[0].endswith("nmap.exe") else "nuclei")
        spec = self.outputs[name]
        self.envs[name] = env
        if key:
            self.started[name] = key
        result = process.ProcessResult(args=list(args), started_at=process._now())
        if spec.get("raise_"):
            raise spec["raise_"]
        if spec.get("block"):
            deadline = time.time() + 5
            while not process.is_cancelled(key) and time.time() < deadline:
                time.sleep(0.02)
            result.cancelled, result.exit_code, result.ended_at = True, 1, process._now()
            return result
        if name == "nikto" and spec.get("structured") is not None and "-o" in args:
            with open(args[args.index("-o") + 1], "w", encoding="utf-8") as fh:
                fh.write(spec["structured"])
        if name == "zap":
            # Like ZAP: read the plan, write the report where its report job says.
            with open(args[args.index("-autorun") + 1], encoding="utf-8") as fh:
                self.zap_plan = json.load(fh)
            export = next((j["parameters"] for j in self.zap_plan["jobs"] if j["type"] == "export"), None)
            if export and spec.get("urls"):
                with open(export["fileName"], "w", encoding="utf-8") as fh:
                    fh.write(spec["urls"])
            report = next(j["parameters"] for j in self.zap_plan["jobs"] if j["type"] == "report")
            if spec.get("structured") is not None:
                path = os.path.join(report["reportDir"], report["reportFile"] + ".json")
                with open(path, "w", encoding="utf-8") as fh:
                    fh.write(spec["structured"])
        for line in spec["stdout"].splitlines(keepends=True):
            if on_line:
                on_line(line)
        for line in spec.get("stderr", "").splitlines(keepends=True):
            if on_stderr:
                on_stderr(line)
        result.exit_code = None if spec.get("timed_out") else spec["exit"]
        result.timed_out = bool(spec.get("timed_out"))
        result.stdout = spec["stdout"] if capture else ""
        result.stdout_bytes = len(spec["stdout"])
        result.stderr_tail = spec.get("stderr", "")
        result.ended_at = process._now()
        return result


@pytest.fixture()
def fake_scanners(monkeypatch, tmp_path):
    """Every scanner faked (registry and processes) and 127.0.0.1 allowed as
    a lab target, so scans run end to end without starting a process."""
    from app.scanning import discovery, process, registry, settings as scan_settings

    fake = FakeScanners(tmp_path)
    # Discovery reads robots.txt and the like from the target; tests never
    # touch the network, so by default the target publishes nothing.
    fake.published = {}
    monkeypatch.setattr(discovery, "_get", lambda url: fake.published.get(url))
    monkeypatch.setattr(registry, "status", fake.status)
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: fake.info(name))
    monkeypatch.setattr(process, "run", fake.run)
    scan_settings.update({"security": {"lab_targets": ["127.0.0.1"]}})
    return fake


def start_scan(client, **payload):
    body = {"target": "127.0.0.1", "confirm_authorized": True, **payload}
    return client.post("/api/scans", json=body)


def wait_for_scan(client, scan_id, timeout=8.0):
    deadline = time.time() + timeout
    while time.time() < deadline:
        current = client.get(f"/api/scans/{scan_id}").json
        if current["status"] not in ("pending", "running"):
            return current
        time.sleep(0.05)
    raise AssertionError("scan did not finish")
