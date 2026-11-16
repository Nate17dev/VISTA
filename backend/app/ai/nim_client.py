"""NVIDIA NIM chat-completions client (OpenAI-compatible API).

Failures are typed so the console can say exactly why AI is unavailable. No
fallback text is ever produced here: a failed call is an error, not a
guess."""
import logging
import re
import time

import requests

from . import settings as ai_settings

log = logging.getLogger(__name__)

CONNECT_TIMEOUT = 10
RETRY_DELAY = 1.5
_RETRYABLE = {429, 500, 502, 503, 504}
_THINK = re.compile(r"<think>.*?</think>", re.S | re.I)


class AIError(Exception):
    """code is machine-readable; message is safe to show an operator."""

    STATUS = {
        "disabled": 503,
        "not_configured": 503,
        "auth_failed": 502,
        "model_not_found": 502,
        "rate_limited": 503,
        "timeout": 504,
        "unavailable": 502,
        "bad_response": 502,
    }

    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message

    @property
    def http_status(self) -> int:
        return self.STATUS.get(self.code, 502)

    def to_dict(self) -> dict:
        return {"error": self.message, "code": self.code, "ai_unavailable": True}


def ensure_available() -> tuple[dict, str]:
    settings = ai_settings.load()
    if not settings["enabled"]:
        raise AIError("disabled", "AI analysis is turned off in Settings")
    key = ai_settings.api_key()
    if not key:
        raise AIError(
            "not_configured",
            "No NVIDIA API key is configured. Add NVIDIA_API_KEY to the backend .env file and restart VISTA.",
        )
    return settings, key


def chat(messages: list[dict], *, max_tokens: int | None = None, temperature: float | None = None) -> dict:
    """Returns {"content", "model", "latency_ms"}. Raises AIError."""
    settings, key = ensure_available()
    url = f"{settings['base_url']}/chat/completions"
    body = {
        "model": settings["model"],
        "messages": messages,
        "temperature": settings["temperature"] if temperature is None else temperature,
        "max_tokens": max_tokens or settings["max_tokens"],
        "stream": False,
    }
    headers = {"Authorization": f"Bearer {key}", "Accept": "application/json"}
    timeout = (CONNECT_TIMEOUT, settings["timeout_seconds"])

    started = time.monotonic()
    for attempt in (1, 2):
        try:
            resp = requests.post(url, json=body, headers=headers, timeout=timeout)
        except requests.Timeout:
            # A read timeout is not retried: the operator already waited the
            # full configured time once.
            raise AIError("timeout", f"The AI provider did not respond within {settings['timeout_seconds']}s") from None
        except requests.RequestException as exc:
            if attempt == 1:
                time.sleep(RETRY_DELAY)
                continue
            log.warning("NIM unreachable: %s", type(exc).__name__)
            raise AIError("unavailable", "The AI provider could not be reached. Check the network connection.") from None

        if resp.status_code in _RETRYABLE and attempt == 1:
            time.sleep(RETRY_DELAY)
            continue
        break

    latency_ms = int((time.monotonic() - started) * 1000)
    log.info("NIM call model=%s status=%s latency_ms=%s", settings["model"], resp.status_code, latency_ms)
    _raise_for_status(resp, settings["model"])

    try:
        data = resp.json()
        content = data["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError):
        raise AIError("bad_response", "The AI provider returned a response VISTA could not read") from None
    if not isinstance(content, str) or not content.strip():
        raise AIError("bad_response", "The AI provider returned an empty response")
    return {"content": _THINK.sub("", content).strip(), "model": data.get("model") or settings["model"], "latency_ms": latency_ms}


def _raise_for_status(resp, model: str) -> None:
    if resp.ok:
        return
    status = resp.status_code
    if status in (401, 403):
        raise AIError("auth_failed", "The NVIDIA API rejected the configured key (unauthorized)")
    if status == 404:
        raise AIError("model_not_found", f"The model '{model}' was not found at the configured endpoint")
    if status == 429:
        raise AIError("rate_limited", "The NVIDIA API rate limit was reached. Try again shortly.")
    if status == 422 or status == 400:
        raise AIError("bad_response", f"The AI provider rejected the request (HTTP {status})")
    raise AIError("unavailable", f"The AI provider returned HTTP {status}")
