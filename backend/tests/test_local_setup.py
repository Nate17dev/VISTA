"""Self-provisioning local AI: detect Ollama, pull the shipped model if it is
missing, and select the local provider automatically - so AI works on a fresh
install with no manual Settings, and recovers on its own."""
import requests

from app.ai import local_setup


# ── status ─────────────────────────────────────────────────────────────
def test_status_reports_ollama_absent(client, monkeypatch):
    monkeypatch.setattr(local_setup, "ollama_status", lambda host=local_setup.OLLAMA_HOST: {"running": False, "models": []})
    body = client.get("/api/ai/local/status").json
    assert body["running"] is False and body["has_default"] is False
    assert body["default_model"] == local_setup.DEFAULT_LOCAL_MODEL


def test_status_lists_served_models(client, monkeypatch):
    monkeypatch.setattr(local_setup, "ollama_status",
                        lambda host=local_setup.OLLAMA_HOST: {"running": True, "models": [local_setup.DEFAULT_LOCAL_MODEL, "qwen2.5:7b"]})
    body = client.get("/api/ai/local/status").json
    assert body["running"] is True and body["has_default"] is True
    assert "qwen2.5:7b" in body["models"]


def test_ollama_status_never_raises_when_unreachable(monkeypatch):
    def boom(*a, **k):
        raise requests.ConnectionError()
    monkeypatch.setattr(local_setup.requests, "get", boom)
    assert local_setup.ollama_status() == {"running": False, "models": []}


def test_model_family_matching(client):
    present = {"running": True, "models": ["llama3.2:3b"]}
    assert local_setup.has_model("llama3.2:3b", present)
    assert local_setup.has_model("llama3.2", present)          # bare family name
    assert not local_setup.has_model("qwen2.5", present)


# ── setup / self-heal ──────────────────────────────────────────────────
def test_setup_selects_local_when_model_already_present(client, monkeypatch):
    monkeypatch.setattr(local_setup, "ollama_status",
                        lambda host=local_setup.OLLAMA_HOST: {"running": True, "models": [local_setup.DEFAULT_LOCAL_MODEL]})
    resp = client.post("/api/ai/local/setup", json={})
    assert resp.status_code == 200 and resp.json["ok"] is True
    assert resp.json["provider"] == "local" and resp.json["model"] == local_setup.DEFAULT_LOCAL_MODEL
    cfg = client.get("/api/ai/config").json["settings"]
    assert cfg["provider"] == "local" and cfg["model"] == local_setup.DEFAULT_LOCAL_MODEL
    assert cfg["base_url"] == "http://localhost:11434/v1" and cfg["enabled"] is True


def test_setup_pulls_the_model_when_missing_then_configures(client, monkeypatch):
    seq = iter([{"running": True, "models": []},                            # before pull
                {"running": True, "models": [local_setup.DEFAULT_LOCAL_MODEL]}])  # after pull
    monkeypatch.setattr(local_setup, "ollama_status", lambda host=local_setup.OLLAMA_HOST: next(seq))
    pulled = {}

    def fake_pull(name=local_setup.DEFAULT_LOCAL_MODEL, host=local_setup.OLLAMA_HOST, on_progress=None):
        pulled["name"] = name
        return True
    monkeypatch.setattr(local_setup, "pull_model", fake_pull)
    resp = client.post("/api/ai/local/setup", json={})
    assert resp.status_code == 200 and resp.json["ok"] is True
    assert pulled["name"] == local_setup.DEFAULT_LOCAL_MODEL
    assert client.get("/api/ai/config").json["settings"]["model"] == local_setup.DEFAULT_LOCAL_MODEL


def test_setup_reports_when_ollama_is_not_running(client, monkeypatch):
    monkeypatch.setattr(local_setup, "ollama_status", lambda host=local_setup.OLLAMA_HOST: {"running": False, "models": []})
    resp = client.post("/api/ai/local/setup", json={})
    assert resp.status_code == 503
    assert resp.json["ok"] is False and resp.json["reason"] == "ollama_unreachable"


def test_setup_falls_back_to_a_served_model_when_default_is_gone(client, monkeypatch):
    # default could not be pulled, but another model is already there
    monkeypatch.setattr(local_setup, "ollama_status",
                        lambda host=local_setup.OLLAMA_HOST: {"running": True, "models": ["qwen2.5:7b"]})
    monkeypatch.setattr(local_setup, "pull_model",
                        lambda name=local_setup.DEFAULT_LOCAL_MODEL, host=local_setup.OLLAMA_HOST, on_progress=None: False)
    resp = client.post("/api/ai/local/setup", json={})
    assert resp.status_code == 200 and resp.json["ok"] is True
    assert resp.json["model"] == "qwen2.5:7b"   # used what was available
