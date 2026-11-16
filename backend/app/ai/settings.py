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

PROVIDER = "nvidia-nim"
# Accepted names for the key, in order of preference.
KEY_NAMES = ("NVIDIA_API_KEY", "NIM_API_KEY", "NGC_API_KEY")

DEFAULTS = {
    "enabled": True,
    "base_url": "https://integrate.api.nvidia.com/v1",
    "model": "meta/llama-3.3-70b-instruct",
    "timeout_seconds": 60,
    "temperature": 0.2,
    "max_tokens": 2048,
}

_MODEL = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._/:-]{0,127}$")
_LOCAL_HOSTS = {"localhost", "127.0.0.1", "::1"}
_SECRETISH = re.compile(r"key|token|secret|password|credential", re.I)


class SettingsError(ValueError):
    pass


def _settings_file() -> Path:
    return app_config.AI_SETTINGS_FILE


def _env_defaults() -> dict:
    """Environment overrides for the defaults, so a .env can carry the whole
    provider configuration if preferred."""
    out = {}
    if os.environ.get("NVIDIA_BASE_URL"):
        out["base_url"] = os.environ["NVIDIA_BASE_URL"]
    if os.environ.get("NVIDIA_MODEL"):
        out["model"] = os.environ["NVIDIA_MODEL"]
    return out


def load() -> dict:
    settings = {**DEFAULTS, **_env_defaults()}
    path = _settings_file()
    if path.exists():
        try:
            stored = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(stored, dict):
                settings.update(validate(stored, partial=True))
        except (OSError, ValueError, SettingsError):
            log.warning("ignoring unreadable AI settings file %s", path.name)
    return settings


def validate(patch: dict, *, partial: bool) -> dict:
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
    unknown = set(patch) - set(DEFAULTS) - {"provider"}
    if unknown and not partial:
        raise SettingsError(f"unknown settings: {sorted(unknown)}")

    out: dict = {}
    if "provider" in patch and patch["provider"] != PROVIDER:
        raise SettingsError(f"provider must be {PROVIDER}")
    if "enabled" in patch:
        if not isinstance(patch["enabled"], bool):
            raise SettingsError("enabled must be true or false")
        out["enabled"] = patch["enabled"]
    if "base_url" in patch:
        out["base_url"] = _validate_base_url(patch["base_url"])
    if "model" in patch:
        model = patch["model"]
        if not isinstance(model, str) or not _MODEL.match(model.strip()):
            raise SettingsError("model must be a model id such as meta/llama-3.3-70b-instruct")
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


def _validate_base_url(value) -> str:
    """The key is sent to this URL, so it must be HTTPS - plain HTTP is only
    accepted for a NIM container on this machine."""
    if not isinstance(value, str):
        raise SettingsError("base_url must be a string")
    url = value.strip().rstrip("/")
    parsed = urlparse(url)
    if parsed.scheme == "http" and parsed.hostname in _LOCAL_HOSTS:
        pass
    elif parsed.scheme != "https" or not parsed.hostname:
        raise SettingsError("base_url must be an https:// URL (http:// is allowed only for localhost)")
    if parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise SettingsError("base_url must not contain credentials, a query or a fragment")
    return url


def save(patch: dict) -> dict:
    cleaned = validate(patch, partial=False)
    path = _settings_file()
    current = {}
    if path.exists():
        try:
            current = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            current = {}
    current.update(cleaned)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(current, indent=2), encoding="utf-8")
    return load()


def api_key() -> str | None:
    for name in KEY_NAMES:
        value = (os.environ.get(name) or "").strip()
        if value:
            return value
    return None


def key_status() -> dict:
    """Whether a key is present and where it was found - never the key."""
    for name in KEY_NAMES:
        if not (os.environ.get(name) or "").strip():
            continue
        if name in app_config.PROCESS_ENV_NAMES:
            return {"configured": True, "variable": name, "source": "process environment"}
        for label, path in (("user config", app_config.USER_ENV_FILE), ("backend/.env", app_config.DEV_ENV_FILE)):
            if path.exists() and (dotenv_values(path).get(name) or "").strip():
                return {"configured": True, "variable": name, "source": label, "path": str(path)}
        return {"configured": True, "variable": name, "source": "environment"}
    return {
        "configured": False,
        "variable": None,
        "source": None,
        "expected_path": str(app_config.USER_ENV_FILE),
        "accepted_names": list(KEY_NAMES),
    }


def public_view() -> dict:
    return {"provider": PROVIDER, "settings": load(), "key": key_status()}
