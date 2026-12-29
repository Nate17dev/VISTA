"""AI provider settings.

Two kinds of configuration, deliberately kept apart:

* The API key. Read only from the environment - which includes
  %LOCALAPPDATA%\\VISTA\\config\\.env and backend/.env, loaded at startup by
  app.config. It is never written by VISTA, never stored in ai.json and never
  returned by the API; the console only learns whether one is present and
  which file it came from.
* Everything else (model, endpoint, timeout, ...). Non-secret, stored in
  config/ai.json and editable from Settings.
"""
import json
import logging
import os
import re
from pathlib import Path
from urllib.parse import urlparse

from dotenv import dotenv_values

from .. import config as app_config

log = logging.getLogger(__name__)

PROVIDER = "nvidia-nim"   # the default provider

# Every provider speaks the OpenAI-compatible chat-completions API. Each has
# its own key names (read from the environment only), default endpoint and
# model. `local_only`: the endpoint must be on this machine.
PROVIDERS: dict[str, dict] = {
    "nvidia-nim": {"label": "NVIDIA NIM", "base_url": "https://integrate.api.nvidia.com/v1",
                   "model": "meta/llama-3.1-8b-instruct", "keys": ("NVIDIA_API_KEY", "NIM_API_KEY", "NGC_API_KEY"),
                   "key_required": True, "local_only": False},
    "openai": {"label": "OpenAI", "base_url": "https://api.openai.com/v1", "model": "gpt-4o-mini",
               "keys": ("OPENAI_API_KEY",), "key_required": True, "local_only": False},
    "gemini": {"label": "Google Gemini", "base_url": "https://generativelanguage.googleapis.com/v1beta/openai",
               "model": "gemini-2.5-flash", "keys": ("GEMINI_API_KEY", "GOOGLE_API_KEY"),
               "key_required": True, "local_only": False,
               "hint": "Uses Gemini's OpenAI-compatible endpoint; a Google AI Studio API key"},
    "groq": {"label": "Groq", "base_url": "https://api.groq.com/openai/v1", "model": "openai/gpt-oss-120b",
             "keys": ("GROQ_API_KEY",), "key_required": True, "local_only": False,
             "hint": "Very fast open models, run on Groq's servers; a key from console.groq.com"},
    "local": {"label": "Local model server", "base_url": "http://localhost:11434/v1", "model": "llama3.1:8b",
              "keys": ("VISTA_LOCAL_AI_KEY",), "key_required": False, "local_only": True,
              "hint": "Ollama, LM Studio, llama.cpp or a NIM container on this machine"},
    "custom": {"label": "OpenAI-compatible endpoint", "base_url": None, "model": None,
               "keys": ("VISTA_AI_API_KEY",), "key_required": True, "local_only": False},
}
# Accepted names for the NVIDIA key, in order of preference (kept for callers).
KEY_NAMES = PROVIDERS[PROVIDER]["keys"]

DEFAULTS = {
    "provider": PROVIDER,
    "enabled": True,
    "base_url": PROVIDERS[PROVIDER]["base_url"],
    "model": PROVIDERS[PROVIDER]["model"],
    "timeout_seconds": 60,
    "temperature": 0.2,
    "max_tokens": 2048,
    # replace hostnames and IP addresses with placeholders before anything is sent to the model
    "redact_evidence": False,
    # if the configured model is retired/unknown but the provider is reachable,
    # pick a current model and retry once instead of failing the call
    "auto_fallback": True,
    # with an online provider: also analyse on this machine, and let the local
    # model answer alone when the online one cannot be reached
    "with_local": True,
    "local_model": PROVIDERS["local"]["model"],
    "local_base_url": PROVIDERS["local"]["base_url"],
}

# The two places an analysis can run. "main" is the chosen provider.
MAIN, LOCAL = "main", "local"
# Loading a local model from disk took 75 s on a laptop, before any answer.
LOCAL_TIMEOUT_SECONDS = 240

_MODEL = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._/:-]{0,127}$")
_LOCAL_HOSTS = {"localhost", "127.0.0.1", "::1"}
_SECRETISH = re.compile(r"key|token|secret|password|credential", re.I)


class SettingsError(ValueError):
    pass


def _settings_file() -> Path:
    return app_config.AI_SETTINGS_FILE


def _env_defaults(provider: str) -> dict:
    """Environment overrides for the defaults, so a .env can carry the whole
    provider configuration if preferred."""
    out = {}
    if provider != PROVIDER:
        return out
    if os.environ.get("NVIDIA_BASE_URL"):
        out["base_url"] = os.environ["NVIDIA_BASE_URL"]
    if os.environ.get("NVIDIA_MODEL"):
        out["model"] = os.environ["NVIDIA_MODEL"]
    return out


def _stored() -> dict:
    path = _settings_file()
    if not path.exists():
        return {}
    try:
        stored = json.loads(path.read_text(encoding="utf-8"))
        return stored if isinstance(stored, dict) else {}
    except (OSError, ValueError):
        log.warning("ignoring unreadable AI settings file %s", path.name)
        return {}


def load() -> dict:
    stored = _stored()
    provider = stored.get("provider") if stored.get("provider") in PROVIDERS else PROVIDER
    p = PROVIDERS[provider]
    settings = {**DEFAULTS, "provider": provider, "base_url": p["base_url"], "model": p["model"], **_env_defaults(provider)}
    try:
        settings.update(validate(stored, partial=True, provider=provider))
    except SettingsError:
        log.warning("ignoring invalid AI settings in %s", _settings_file().name)
    return settings


def engines(settings: dict | None = None) -> list[str]:
    """Where analyses run: the chosen provider and, unless that is already a
    model on this machine, the local one beside it."""
    settings = settings or load()
    if settings["with_local"] and not PROVIDERS[settings["provider"]]["local_only"]:
        return [MAIN, LOCAL]
    return [MAIN]


def for_engine(engine: str = MAIN) -> dict:
    settings = load()
    if engine == MAIN:
        return settings
    # Nothing leaves this machine, so there is nothing to redact.
    return {**settings, "provider": "local", "base_url": settings["local_base_url"], "model": settings["local_model"],
            "timeout_seconds": LOCAL_TIMEOUT_SECONDS, "redact_evidence": False}


def provider_info(provider: str | None = None) -> dict:
    return PROVIDERS[provider or load()["provider"]]


def validate(patch: dict, *, partial: bool, provider: str | None = None) -> dict:
    """Returns the cleaned subset of `patch`. Raises SettingsError on any
    invalid value, and on anything that looks like a credential: keys are
    configured in .env, never through the API."""
    if not isinstance(patch, dict):
        raise SettingsError("settings must be an object")
    for name in patch:
        # VISTA's own setting names are exempt (max_tokens contains "token");
        # anything else that looks like a credential is refused.
        if name not in DEFAULTS and _SECRETISH.search(str(name)):
            raise SettingsError("API keys are configured in the backend .env file, not through the console")
    unknown = set(patch) - set(DEFAULTS)
    if unknown and not partial:
        raise SettingsError(f"unknown settings: {sorted(unknown)}")

    out: dict = {}
    if "provider" in patch:
        if patch["provider"] not in PROVIDERS:
            raise SettingsError(f"provider must be one of {sorted(PROVIDERS)}")
        out["provider"] = patch["provider"]
    provider = out.get("provider") or provider or PROVIDER
    if "redact_evidence" in patch:
        if not isinstance(patch["redact_evidence"], bool):
            raise SettingsError("redact_evidence must be true or false")
        out["redact_evidence"] = patch["redact_evidence"]
    if "enabled" in patch:
        if not isinstance(patch["enabled"], bool):
            raise SettingsError("enabled must be true or false")
        out["enabled"] = patch["enabled"]
    if "auto_fallback" in patch:
        if not isinstance(patch["auto_fallback"], bool):
            raise SettingsError("auto_fallback must be true or false")
        out["auto_fallback"] = patch["auto_fallback"]
    if "with_local" in patch:
        if not isinstance(patch["with_local"], bool):
            raise SettingsError("with_local must be true or false")
        out["with_local"] = patch["with_local"]
    if "local_model" in patch:
        name = patch["local_model"]
        if not isinstance(name, str) or not _MODEL.match(name.strip()):
            raise SettingsError("local_model must be a model id such as llama3.1:8b")
        out["local_model"] = name.strip()
    if "local_base_url" in patch:
        out["local_base_url"] = _validate_base_url(patch["local_base_url"], local_only=True)
    if "base_url" in patch:
        out["base_url"] = _validate_base_url(patch["base_url"], local_only=PROVIDERS[provider]["local_only"])
    if "model" in patch:
        model = patch["model"]
        if not isinstance(model, str) or not _MODEL.match(model.strip()):
            raise SettingsError("model must be a model id such as meta/llama-3.1-8b-instruct")
        out["model"] = model.strip()
    if "timeout_seconds" in patch:
        out["timeout_seconds"] = _number(patch["timeout_seconds"], "timeout_seconds", 5, 120, integer=True)
    if "temperature" in patch:
        out["temperature"] = _number(patch["temperature"], "temperature", 0, 1)
    if "max_tokens" in patch:
        out["max_tokens"] = _number(patch["max_tokens"], "max_tokens", 256, 8192, integer=True)
    return out


def _number(value, name, low, high, *, integer=False):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise SettingsError(f"{name} must be a number")
    if not low <= value <= high:
        raise SettingsError(f"{name} must be between {low} and {high}")
    return int(value) if integer else float(value)


def _validate_base_url(value, *, local_only: bool = False) -> str:
    """The key is sent to this URL, so it must be HTTPS - plain HTTP is only
    accepted for a model server on this machine. A local provider must be on
    this machine whatever the scheme."""
    if not isinstance(value, str):
        raise SettingsError("base_url must be a string")
    url = value.strip().rstrip("/")
    parsed = urlparse(url)
    if local_only and parsed.hostname not in _LOCAL_HOSTS:
        raise SettingsError("a local model server must be on this machine (localhost, 127.0.0.1 or ::1)")
    if parsed.scheme == "http" and parsed.hostname in _LOCAL_HOSTS:
        pass
    elif parsed.scheme != "https" or not parsed.hostname:
        raise SettingsError("base_url must be an https:// URL (http:// is allowed only for localhost)")
    if parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise SettingsError("base_url must not contain credentials, a query or a fragment")
    return url


def save(patch: dict) -> dict:
    current = _stored()
    before = current.get("provider") if current.get("provider") in PROVIDERS else PROVIDER
    cleaned = validate(patch, partial=False, provider=before)
    after = cleaned.get("provider", before)
    if after != before:
        # another provider: its own endpoint and model, unless given in the same change
        for name in ("base_url", "model"):
            current.pop(name, None)
            if name not in cleaned and PROVIDERS[after][name] is None:
                raise SettingsError(f"{PROVIDERS[after]['label']} needs a {name.replace('_', ' ')}")
    current.update(cleaned)
    path = _settings_file()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(current, indent=2), encoding="utf-8")
    return load()


def api_key(provider: str | None = None) -> str | None:
    for name in provider_info(provider)["keys"]:
        value = (os.environ.get(name) or "").strip()
        if value:
            return value
    return None


def key_status() -> dict:
    """Whether a key is present and where it was found - never the key."""
    info = provider_info()
    for name in info["keys"]:
        if not (os.environ.get(name) or "").strip():
            continue
        if name in app_config.PROCESS_ENV_NAMES:
            return {"configured": True, "required": info["key_required"], "variable": name, "source": "process environment"}
        for label, path in (("user config", app_config.USER_ENV_FILE), ("backend/.env", app_config.DEV_ENV_FILE)):
            if path.exists() and (dotenv_values(path).get(name) or "").strip():
                return {"configured": True, "required": info["key_required"], "variable": name, "source": label, "path": str(path)}
        return {"configured": True, "required": info["key_required"], "variable": name, "source": "environment"}
    return {
        "configured": False,
        "required": info["key_required"],
        "variable": None,
        "source": None,
        "expected_path": str(app_config.USER_ENV_FILE),
        "accepted_names": list(info["keys"]),
    }


def public_view() -> dict:
    settings = load()
    providers = [{"id": pid, "label": p["label"], "key_names": list(p["keys"]), "key_required": p["key_required"],
                  "local_only": p["local_only"], "default_base_url": p["base_url"], "default_model": p["model"],
                  "hint": p.get("hint")} for pid, p in PROVIDERS.items()]
    running = [{"id": e, "label": PROVIDERS[s["provider"]]["label"], "model": s["model"],
                "on_this_machine": PROVIDERS[s["provider"]]["local_only"]}
               for e, s in ((e, for_engine(e)) for e in engines(settings))]
    return {"provider": settings["provider"], "providers": providers, "settings": settings, "key": key_status(),
            "engines": running}
