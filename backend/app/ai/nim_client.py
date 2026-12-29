"""Chat-completions client for the configured AI provider (NVIDIA NIM by
default; every supported provider speaks the OpenAI-compatible API).

With redact_evidence on, hostnames and IP addresses VISTA knows about (and
any address in the text) leave this machine only as placeholders such as
REDACTED-HOST-1; the reply is mapped back before anyone reads it.

Failures are typed so the console can say exactly why AI is unavailable. No
fallback text is ever produced here: a failed call is an error, not a
guess."""
import logging
import re
import time

import requests

from . import settings as ai_settings
from ..utils.redaction import Redactor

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
        "model_retired": 502,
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


def ensure_available(engine: str = ai_settings.MAIN) -> tuple[dict, str | None]:
    settings = ai_settings.for_engine(engine)
    info = ai_settings.provider_info(settings["provider"])
    if not settings["enabled"]:
        raise AIError("disabled", "AI analysis is turned off in Settings")
    if not settings.get("base_url") or not settings.get("model"):
        raise AIError("not_configured", f"{info['label']} needs an endpoint and a model in Settings → AI provider.")
    key = ai_settings.api_key(settings["provider"])
    if not key and info["key_required"]:
        raise AIError(
            "not_configured",
            f"No {info['label']} API key is configured. Add {info['keys'][0]} to the backend .env file and restart VISTA.",
        )
    return settings, key


_NON_CHAT = ("embed", "rerank", "reward", "guard", "ocr", "whisper", "orpheus")


def available_models(settings: dict | None = None, key: str | None = None) -> list[str]:
    """Model ids the configured provider currently serves (its /models list).

    Returns [] on any failure - this is advisory (used for the Settings picker
    and for auto-fallback), never a hard error that would take AI offline."""
    if settings is None:
        settings, key = ensure_available()
    url = f"{settings['base_url']}/models"
    headers = {"Accept": "application/json", **({"Authorization": f"Bearer {key}"} if key else {})}
    try:
        resp = requests.get(url, headers=headers, timeout=(CONNECT_TIMEOUT, settings["timeout_seconds"]))
    except requests.RequestException:
        return []
    if not resp.ok:
        return []
    try:
        data = resp.json()
    except ValueError:
        return []
    items = data.get("data") if isinstance(data, dict) else data
    out: list[str] = []
    if isinstance(items, list):
        for it in items:
            mid = it.get("id") if isinstance(it, dict) else (it if isinstance(it, str) else None)
            if isinstance(mid, str) and mid.strip():
                out.append(mid.strip())
    return out


def _pick_fallback_model(models: list[str], failed_model: str) -> str | None:
    """Choose a current chat model to replace one the provider no longer serves.
    Skips embedding/rerank/guard models; prefers an instruct/chat model."""
    cands = [m for m in models if m and m != failed_model and not any(x in m.lower() for x in _NON_CHAT)]
    if not cands:
        return None
    for m in cands:
        low = m.lower()
        if "instruct" in low or "chat" in low or low.endswith("-it") or "-it-" in low:
            return m
    return cands[0]


def _known_hosts() -> list[str]:
    """Names and addresses VISTA holds, so a bare mention of one is redacted too."""
    try:
        from ..models import Asset, Scan
        hosts = [a.host for a in Asset.query.with_entities(Asset.host).all()]
        hosts += [a.name for a in Asset.query.with_entities(Asset.name).all() if a.name and any(c in a.name for c in ".-0123456789")]
        hosts += [t for (t,) in Scan.query.with_entities(Scan.requested_target).distinct().all() if t]
        hosts += [t for (t,) in Scan.query.with_entities(Scan.target).distinct().all() if t]
        return hosts
    except Exception:  # outside an app context (tests of the client alone)
        return []


def redactor_for(messages: list[dict]) -> tuple[Redactor, list[dict]]:
    r = Redactor(token="REDACTED-{KIND}-{n}")
    for h in _known_hosts():
        r.learn_host(h)
    return r, [{**m, "content": r.text(m["content"]) if isinstance(m.get("content"), str) else m.get("content")} for m in messages]


def _unreachable(info: dict) -> AIError:
    if info["local_only"]:
        return AIError("unavailable", "The AI model on this computer could not be reached. Start Ollama (or your local model server) and try again.")
    return AIError("unavailable", "The AI provider could not be reached. Check the network connection.")


def chat(messages: list[dict], *, max_tokens: int | None = None, temperature: float | None = None,
         engine: str = ai_settings.MAIN) -> dict:
    """Returns {"content", "model", "latency_ms"}. Raises AIError."""
    settings, key = ensure_available(engine)
    info = ai_settings.provider_info(settings["provider"])
    label = info["label"]
    redactor = None
    if settings.get("redact_evidence"):
        redactor, messages = redactor_for(messages)
    url = f"{settings['base_url']}/chat/completions"
    body = {
        "model": settings["model"],
        "messages": messages,
        "temperature": settings["temperature"] if temperature is None else temperature,
        "max_tokens": max_tokens or settings["max_tokens"],
        "stream": False,
    }
    headers = {"Accept": "application/json", **({"Authorization": f"Bearer {key}"} if key else {})}
    timeout = (CONNECT_TIMEOUT, settings["timeout_seconds"])

    started = time.monotonic()
    fell_back = None
    for attempt in (1, 2):
        try:
            resp = requests.post(url, json=body, headers=headers, timeout=timeout)
        except requests.ConnectTimeout:
            # Never connected (a network with no way out), unlike a slow answer.
            if attempt == 1:
                time.sleep(RETRY_DELAY)
                continue
            raise _unreachable(info) from None
        except requests.Timeout:
            # A read timeout is not retried: the operator already waited the
            # full configured time once.
            raise AIError("timeout", f"The AI provider did not respond within {settings['timeout_seconds']}s") from None
        except requests.RequestException as exc:
            if attempt == 1:
                time.sleep(RETRY_DELAY)
                continue
            log.warning("AI provider unreachable: %s", type(exc).__name__)
            raise _unreachable(info) from None

        if resp.status_code in _RETRYABLE and attempt == 1:
            time.sleep(RETRY_DELAY)
            continue
        break

    # The provider is reachable but the configured model is gone (retired=410,
    # not served=404). Rather than fail, pick a current model and try once more
    # so a stale default never silently takes AI offline.
    if resp.status_code in (404, 410) and settings.get("auto_fallback", True):
        replacement = _pick_fallback_model(available_models(settings, key), body["model"])
        if replacement:
            log.warning("AI model %s unavailable (HTTP %s); falling back to %s", body["model"], resp.status_code, replacement)
            failed_model = body["model"]
            body["model"] = replacement
            try:
                alt = requests.post(url, json=body, headers=headers, timeout=timeout)
            except requests.RequestException:
                alt = None
            if alt is not None:
                resp = alt
                if alt.ok:
                    fell_back = {"from": failed_model, "to": replacement}

    latency_ms = int((time.monotonic() - started) * 1000)
    log.info("AI call provider=%s model=%s status=%s latency_ms=%s redacted=%s fallback=%s", settings["provider"],
             body["model"], resp.status_code, latency_ms, bool(redactor), bool(fell_back))
    _raise_for_status(resp, body["model"], label)

    try:
        data = resp.json()
        choice = data["choices"][0]
        message = choice["message"]
        content = message.get("content")
    except (ValueError, KeyError, IndexError, TypeError):
        raise AIError("bad_response", "The AI provider returned a response VISTA could not read") from None
    # Reasoning models (the nemotron "thinking" family and similar) sometimes
    # leave `content` empty and carry the answer in `reasoning_content`. Use
    # that instead of mistaking a reasoning model for a failed call; extract_json
    # still finds the JSON object inside the reasoning text.
    if not (isinstance(content, str) and content.strip()):
        reasoning = message.get("reasoning_content")
        if isinstance(reasoning, str) and reasoning.strip():
            content = reasoning
    if not isinstance(content, str) or not content.strip():
        if choice.get("finish_reason") == "length":
            raise AIError("bad_response", "The AI response was cut off before any text was returned - the model "
                          "used the whole token budget before answering. Raise max_tokens in Settings \u2192 AI, "
                          "or choose a non-reasoning model.")
        raise AIError("bad_response", "The AI provider returned an empty response")
    content = _THINK.sub("", content).strip()
    if not content:
        # The whole reply was a <think> block with no answer after it.
        raise AIError("bad_response", "The AI provider returned an empty response")
    if redactor:
        content = redactor.restore(content)
    return {"content": content, "model": data.get("model") or body["model"], "latency_ms": latency_ms,
            "provider": settings["provider"], "redacted": len(redactor.originals) if redactor else 0,
            "fallback": fell_back}


def _raise_for_status(resp, model: str, label: str = "NVIDIA") -> None:
    if resp.ok:
        return
    status = resp.status_code
    if status in (401, 403):
        raise AIError("auth_failed", f"The {label} API rejected the configured key (unauthorized)")
    if status == 404:
        raise AIError("model_not_found", f"The model '{model}' was not found at the configured endpoint")
    if status == 410:
        raise AIError("model_retired", f"The model '{model}' has been retired by the provider. "
                      "Choose a current model in Settings → AI.")
    if status == 429:
        raise AIError("rate_limited", f"The {label} API rate limit was reached. Try again shortly.")
    if status == 422 or status == 400:
        raise AIError("bad_response", f"The AI provider rejected the request (HTTP {status})")
    raise AIError("unavailable", f"The AI provider returned HTTP {status}")
