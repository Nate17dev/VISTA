"""Request authentication and scan-target validation.

Two rules every scan path must pass through:

1. Every /api request carries the per-launch API token. The desktop shell
   generates it and hands it to the backend through VISTA_API_TOKEN, so no
   other local process (or web page) can drive the scanners.
2. A target is only ever a bare hostname or IP address. Anything else -
   whitespace, URLs, option-looking values such as "-iL file" - is rejected
   before it can reach a scanner command line.
"""
import hmac
import ipaddress
import re

from flask import current_app, jsonify, request

_HOST_LABEL = re.compile(r"^(?!-)[a-z0-9-]{1,63}(?<!-)$")


class InvalidTarget(ValueError):
    pass


def normalize_target(raw) -> str:
    """Return the canonical form of a scan target or raise InvalidTarget."""
    if not isinstance(raw, str):
        raise InvalidTarget("target must be a string")
    target = raw.strip().lower()
    if not target or len(target) > 253:
        raise InvalidTarget("target must be 1-253 characters")
    if target.startswith("-"):
        raise InvalidTarget("target must not start with '-'")

    try:
        return str(ipaddress.ip_address(target))
    except ValueError:
        pass

    labels = target.rstrip(".").split(".")
    if not all(_HOST_LABEL.match(label) for label in labels):
        raise InvalidTarget("target must be a hostname or an IP address")
    if labels[-1].isdigit():
        raise InvalidTarget("target looks like a malformed IP address")
    return ".".join(labels)


def ensure_safe_argument(target: str) -> str:
    """Defence in depth for the scanner runners: never hand a scanner a value
    that normalize_target would not have produced."""
    if normalize_target(target) != target:
        raise InvalidTarget("target was not normalized before reaching a scanner")
    return target


def token_is_valid(presented) -> bool:
    expected = current_app.config.get("API_TOKEN") or ""
    return bool(expected) and isinstance(presented, str) and hmac.compare_digest(presented, expected)


def require_api_token():
    """before_request hook: reject unauthenticated /api calls."""
    if not request.path.startswith("/api/"):
        return None
    header = request.headers.get("Authorization", "")
    presented = header[7:] if header.startswith("Bearer ") else None
    if not token_is_valid(presented):
        return jsonify({"error": "unauthorized"}), 401
    return None
