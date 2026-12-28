"""Outbound notifications: one webhook for new-finding, blind spot, accepted-risk
and threat watch alerts, and scheduled reports.

The webhook URL is a credential (anyone who has it can post), so like the AI
key it only comes from the environment or a .env file, as VISTA_WEBHOOK_URL.
It is never stored in settings, returned by the API, logged or put in an
error. notify.json holds only the switches.

Messages carry counts, the target, the report file name, and for blind spots
the area names and untested ports, for threats the CVE numbers. Finding titles
and evidence stay out: a scanned site can influence them, and they do not
belong in a chat channel. Report files are never attached.

Sending happens on its own thread and never raises into the caller. Failures
appear in the activity log; there is no retry.
"""
import json
import logging
import os
import threading
from urllib.parse import urlsplit

import requests

from . import audit
from . import config as app_config

log = logging.getLogger(__name__)

URL_VARIABLE = "VISTA_WEBHOOK_URL"
SEVERITIES = ("critical", "high", "medium", "low", "info")
DEFAULTS = {"enabled": False, "new_findings": True, "min_severity": "high", "reports": True, "blind_spots": True, "accepted_risks": True, "threats": True}
TIMEOUT = 10
MAX_TEXT = 1500


class SettingsError(ValueError):
    pass


class DeliveryError(Exception):
    """The message is safe to show: it never contains the URL."""


# ── settings ─────────────────────────────────────────────────────────
def _file():
    return app_config.CONFIG_DIR / "notify.json"


def validate(patch) -> dict:
    if not isinstance(patch, dict):
        raise SettingsError("settings must be an object")
    unknown = set(patch) - set(DEFAULTS)
    if unknown:
        raise SettingsError(f"unknown settings: {sorted(unknown)}. The webhook URL is set as {URL_VARIABLE} in the .env file")
    for name in ("enabled", "new_findings", "reports", "blind_spots", "accepted_risks", "threats"):
        if name in patch and not isinstance(patch[name], bool):
            raise SettingsError(f"{name} must be true or false")
    if "min_severity" in patch and patch["min_severity"] not in SEVERITIES:
        raise SettingsError(f"min_severity must be one of {list(SEVERITIES)}")
    return dict(patch)


def load() -> dict:
    try:
        saved = validate(json.loads(_file().read_text(encoding="utf-8")))
        # Settings saved before these alerts existed never agreed to send them.
        return {**DEFAULTS, "blind_spots": False, "accepted_risks": False, "threats": False, **saved}
    except FileNotFoundError:
        return dict(DEFAULTS)
    except (OSError, ValueError):
        log.warning("ignoring unreadable notification settings")
        return dict(DEFAULTS)


def save(patch: dict) -> dict:
    merged = {**load(), **validate(patch)}
    if merged["enabled"]:
        try:
            _url()
        except DeliveryError as exc:
            raise SettingsError(str(exc)) from None
    _file().write_text(json.dumps(merged, indent=2), encoding="utf-8")
    return merged


def _url() -> str:
    url = (os.environ.get(URL_VARIABLE) or "").strip()
    if not url:
        raise DeliveryError(f"no webhook is configured: set {URL_VARIABLE} in the .env file and restart VISTA")
    try:
        parts = urlsplit(url)
        valid = parts.scheme == "https" and parts.hostname and not parts.username and not parts.password
    except ValueError:
        valid = False
    if not valid:
        raise DeliveryError(f"{URL_VARIABLE} must be an https:// URL without a user name or password")
    return url


def public_view() -> dict:
    """Settings plus whether a usable URL is present - never the URL."""
    try:
        _url()
        problem = None
    except DeliveryError as exc:
        problem = str(exc)
    return {"settings": load(), "webhook": {"configured": problem is None, "problem": problem, "variable": URL_VARIABLE,
                                            "expected_path": str(app_config.USER_ENV_FILE)}}


# ── sending ──────────────────────────────────────────────────────────
def _body(url: str, event: str, text: str) -> dict:
    text = text[:MAX_TEXT]
    host = urlsplit(url).hostname or ""
    if host in ("discord.com", "discordapp.com") or host.endswith(".discord.com"):
        return {"content": text, "allowed_mentions": {"parse": []}}
    if host.endswith("slack.com") or host.endswith("slack-gov.com"):
        return {"text": text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")}
    return {"source": "vista", "event": event, "text": text}


def deliver(event: str, text: str) -> None:
    """Posts one message now. Raises DeliveryError."""
    url = _url()
    try:
        # A redirect could carry the message to another host, so none is followed.
        resp = requests.post(url, json=_body(url, event, text), timeout=TIMEOUT, allow_redirects=False)
    except requests.Timeout:
        raise DeliveryError(f"the webhook did not answer within {TIMEOUT} seconds") from None
    except requests.RequestException as exc:   # its text contains the URL
        raise DeliveryError(f"the webhook could not be reached ({type(exc).__name__})") from None
    if not 200 <= resp.status_code < 300:
        raise DeliveryError(f"the webhook answered with HTTP {resp.status_code}")


def _spawn(work) -> None:
    threading.Thread(target=work, name="notify", daemon=True).start()


def _send(app, event: str, text: str, kind: str, ref_id: str | None) -> None:
    def work():
        try:
            deliver(event, text)
            action, message, level = "notified", f"Webhook notification sent: {text}", "info"
        except DeliveryError as exc:
            action, message, level = "notify_failed", f"Webhook notification not sent: {exc}", "warning"
        except Exception as exc:
            log.error("webhook notification failed: %s", type(exc).__name__)
            action, message, level = "notify_failed", "Webhook notification not sent: unexpected error", "warning"
        with app.app_context():
            audit.record(kind, action, message, ref_type="scan" if ref_id else None, ref_id=ref_id, level=level, commit=True)
    _spawn(work)


def new_findings(app, text: str, by_severity: dict, scan_id: str) -> None:
    """After a re-scan found something new. Unclassified findings have no
    severity to compare, so they are sent only at the lowest threshold."""
    try:
        cfg = load()
        wanted = SEVERITIES[:SEVERITIES.index(cfg["min_severity"]) + 1]
        if cfg["min_severity"] == "info":
            wanted += ("unclassified",)
        if cfg["enabled"] and cfg["new_findings"] and any(by_severity.get(s) for s in wanted):
            _send(app, "new_findings", f"VISTA: {text}", "scan", scan_id)
    except Exception:
        log.exception("could not queue a new-findings notification")


def report(app, text: str, scan_id: str | None = None) -> None:
    try:
        cfg = load()
        if cfg["enabled"] and cfg["reports"]:
            _send(app, "report", f"VISTA: {text}", "report", scan_id)
    except Exception:
        log.exception("could not queue a report notification")


def blind_spots(app, text: str, scan_id: str | None = None) -> None:
    try:
        cfg = load()
        if cfg["enabled"] and cfg["blind_spots"]:
            _send(app, "blind_spots", f"VISTA: {text}", "scan", scan_id)
    except Exception:
        log.exception("could not queue a blind spot notification")


def reopened(app, text: str, scan_id: str | None = None) -> None:
    try:
        cfg = load()
        if cfg["enabled"] and cfg["accepted_risks"]:
            _send(app, "accepted_risks", f"VISTA: {text}", "finding", scan_id)
    except Exception:
        log.exception("could not queue an accepted-risk notification")


def threats(app, text: str) -> None:
    try:
        cfg = load()
        if cfg["enabled"] and cfg["threats"]:
            _send(app, "threats", f"VISTA: {text}", "finding", None)
    except Exception:
        log.exception("could not queue a threat notification")
