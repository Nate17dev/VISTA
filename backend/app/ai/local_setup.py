"""Self-provisioning local AI.

So VISTA's AI works on a fresh install with no manual Settings: detect a local
Ollama, make sure the bundled model is present (pull it if not), and point
VISTA at it. This is what lets "whoever installs VISTA" get a working,
offline AI automatically, and what lets the app recover on its own if the
model is ever missing.

Nothing here reaches the public internet except Ollama's own model download,
and nothing here is required for VISTA to run - a failure just leaves AI in
its previous state, reported, never guessed around.
"""
import logging

import requests

from . import settings as ai_settings

log = logging.getLogger(__name__)

# The model VISTA ships with. llama3.1:8b reasons well enough for the CVSS and
# analysis work (runs on a GPU or a capable CPU); a weaker machine can be
# pointed at a smaller model (e.g. llama3.2:3b) in Settings.
DEFAULT_LOCAL_MODEL = "llama3.1:8b"
OLLAMA_HOST = "http://localhost:11434"          # Ollama's native API
OLLAMA_OPENAI_BASE = "http://localhost:11434/v1"  # the OpenAI-compatible base VISTA speaks
_STATUS_TIMEOUT = (4, 10)


def _same_model(a: str, b: str) -> bool:
    """`llama3.2:3b` and a bare `llama3.2` name the same model family."""
    return a == b or a.split(":")[0] == b.split(":")[0]


def ollama_status(host: str = OLLAMA_HOST) -> dict:
    """Is a local Ollama reachable, and which models does it hold?

    Never raises: an unreachable Ollama is a normal state, reported as
    running=False, not an error that would break the caller."""
    try:
        resp = requests.get(f"{host}/api/tags", timeout=_STATUS_TIMEOUT)
        resp.raise_for_status()
        data = resp.json()
    except (requests.RequestException, ValueError):
        return {"running": False, "models": []}
    models = [m["name"] for m in data.get("models", []) if isinstance(m, dict) and isinstance(m.get("name"), str)]
    return {"running": True, "models": models}


def has_model(name: str, status: dict | None = None) -> bool:
    status = status or ollama_status()
    return status["running"] and any(_same_model(m, name) for m in status["models"])


def pull_model(name: str = DEFAULT_LOCAL_MODEL, host: str = OLLAMA_HOST, on_progress=None) -> bool:
    """Download a model into Ollama (blocking). Streams status lines to
    `on_progress`. Returns True on success, False (logged) on any failure."""
    try:
        with requests.post(f"{host}/api/pull", json={"name": name, "stream": True},
                           stream=True, timeout=(5, None)) as resp:
            resp.raise_for_status()
            for raw in resp.iter_lines():
                if raw and on_progress:
                    on_progress(raw.decode("utf-8", "replace"))
        return has_model(name, ollama_status(host))
    except requests.RequestException as exc:
        log.warning("ollama pull of %s failed: %s", name, type(exc).__name__)
        return False


def auto_configure(model: str = DEFAULT_LOCAL_MODEL, host_openai_base: str = OLLAMA_OPENAI_BASE,
                   status: dict | None = None) -> dict | None:
    """Point VISTA at the local Ollama and a served model. Prefers `model` when
    present, else the first model Ollama holds. Returns the saved settings, or
    None if no local model is available to use."""
    status = status or ollama_status()
    if not status["running"]:
        return None
    target = model if has_model(model, status) else (status["models"][0] if status["models"] else None)
    if not target:
        return None
    return ai_settings.save({"provider": "local", "base_url": host_openai_base, "model": target, "enabled": True})


def ensure(model: str = DEFAULT_LOCAL_MODEL, host: str = OLLAMA_HOST, on_progress=None) -> dict:
    """First-run / self-heal entry point: make the local model usable and
    select it. Returns a report the UI can show; it never raises.

    - ollama not running        -> {"ok": False, "reason": "ollama_unreachable"}
    - model missing             -> pull it, then configure
    - model present             -> just configure
    """
    status = ollama_status(host)
    if not status["running"]:
        return {"ok": False, "reason": "ollama_unreachable", "models": []}
    if not has_model(model, status):
        if not pull_model(model, host, on_progress):
            # pull failed, but another model may already be usable
            if not status["models"]:
                return {"ok": False, "reason": "pull_failed", "models": []}
        status = ollama_status(host)
    saved = auto_configure(model, status=status)
    if not saved:
        return {"ok": False, "reason": "no_model", "models": status["models"]}
    return {"ok": True, "provider": "local", "model": saved["model"], "models": status["models"]}
