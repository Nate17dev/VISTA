import os
import sys
import tempfile
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

_tmp_home = tempfile.mkdtemp(prefix="vista_test_home_")
os.environ["VISTA_HOME"] = _tmp_home
os.environ["VISTA_API_TOKEN"] = "test-token"
AUTH = {"Authorization": "Bearer test-token"}

from app import create_app  # noqa: E402
from app.models import db, Asset  # noqa: E402
from app.scanning import process  # noqa: E402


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


@pytest.fixture()
def fake_scanners(monkeypatch):
    """Scanner runners replaced with canned output, so the orchestrator can be
    exercised end to end without touching the network."""
    from app.scanning import orchestrator

    monkeypatch.setattr(orchestrator, "run_nmap", lambda target, path, scan_id=None: [
        {"port": 3389, "protocol": "tcp", "service": "ms-wbt-server", "product": "Microsoft Terminal Services"},
    ])
    monkeypatch.setattr(orchestrator, "run_nuclei", lambda target, path, scan_id=None: [
        {"identity_key": "nuclei:tls-weak:", "title": "Weak TLS <cipher>", "severity": "high",
         "port": 443, "source": "nuclei", "description": "Weak cipher suites offered."},
    ])
    monkeypatch.setattr(orchestrator, "run_nikto", lambda target, path, scan_id=None: [])
