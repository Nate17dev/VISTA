"""Site logins: scanning a web application as a signed-in user.

A login is one HTTP request header (a session cookie, a bearer token, an API
key) for one site. The header is a credential, so like the AI key and the
webhook URL it only comes from the environment or a .env file:

  VISTA_LOGIN_STAGING_URL=https://staging.example.com/account
  VISTA_LOGIN_STAGING_HEADER=Cookie: session=...

The URL is a page that opens only when signed in. Its origin is the one site
the login may be used on, and requesting it with and without the header shows
whether the login works. VISTA checks that before and after every signed-in
scan: scanners that were silently signed out would report a clean result.

Only names, origins and problems are ever shown. The header is never stored,
returned by the API, logged or put on a command line, and it is removed from
scanner output before anything is parsed (Login.scrub), because a site can
echo it into a page.
"""
import base64
import html
import json
import logging
import os
import re
import shutil
import ssl
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field

from .. import config as app_config
from . import discovery

log = logging.getLogger(__name__)

PREFIX = "VISTA_LOGIN_"
SCANNERS = ("nuclei", "zap")      # the scanners that can use a login
HIDDEN = "[login hidden]"
TIMEOUT = 6                       # per request; a check makes two within the console's 15 s
MIN_SECRET = 6                    # shorter pieces would blank out ordinary text
_VARIABLE = re.compile(r"^VISTA_LOGIN_([A-Z0-9][A-Z0-9_]{0,39})_(URL|HEADER)$")
_HEADER_NAME = re.compile(r"^[A-Za-z0-9!#$%&'*+.^_`|~-]{1,100}$")
_FORBIDDEN_HEADERS = {"host", "content-length", "content-type", "transfer-encoding", "connection", "upgrade", "te",
                      "trailer", "expect", "user-agent"}
_SCHEMES = {"bearer", "basic", "token", "digest", "negotiate"}

# Links a signed-in crawler must not follow: they end the session or destroy data.
BLOCKED_PATTERN = (r"(?i)(?:https?://[^/?#]+)?(?=[/?]).*[/?&=_.-](?:log[-_]?(?:out|off)|sign[-_]?(?:out|off)|delete|remove|destroy|deactivate"
                   r"|revoke|unsubscribe).*")
_BLOCKED = re.compile(BLOCKED_PATTERN)


class LoginError(ValueError):
    """The message is safe to show: it never contains the header value."""


def _variants(secret: str) -> set[str]:
    """The secret as it can appear in a report: plain, and as escaped by URLs,
    JSON (Go escapes & < > too) and HTML."""
    quoted = json.dumps(secret)[1:-1]
    go = quoted.replace("&", "\\u0026").replace("<", "\\u003c").replace(">", "\\u003e")
    return {secret, urllib.parse.quote(secret, safe=""), urllib.parse.quote(secret), quoted, go, html.escape(secret)}


@dataclass(frozen=True)
class Login:
    name: str
    url: str
    origin: str
    header: str
    value: str = field(repr=False)

    def _pieces(self) -> set[str]:
        """The header value and each part of it that is a secret by itself."""
        found = {self.value}
        cookie = self.header.lower() == "cookie"
        for part in re.split(r"[;\s]+" if cookie else r"[;,\s]+", self.value):
            found.add(part.split("=", 1)[-1].strip('"') if cookie else part)
        words = self.value.split(None, 1)
        if len(words) == 2 and words[0].lower() in _SCHEMES:
            found.add(words[1])
            if words[0].lower() == "basic":
                try:
                    pair = base64.b64decode(words[1], validate=True).decode("utf-8")
                    found |= {pair, pair.split(":", 1)[-1]}
                except ValueError:
                    pass
        return {p for p in found if len(p) >= MIN_SECRET and p.lower() not in _SCHEMES}

    def scrub(self, text: str) -> str:
        """`text` without the login's secrets, in any usual encoding."""
        if not text:
            return text
        for secret in sorted({v for p in self._pieces() for v in _variants(p)}, key=len, reverse=True):
            text = text.replace(secret, HIDDEN)
        return text

    @property
    def host(self) -> str:
        return urllib.parse.urlsplit(self.origin).hostname or ""

    def nuclei_secrets(self) -> dict:
        """A Nuclei secrets file. The domain includes the port, so another
        service on the same host never receives the header."""
        parts = urllib.parse.urlsplit(self.origin)
        domains = [parts.netloc]
        if parts.port is None:
            domains.append(f"{parts.netloc}:{443 if parts.scheme == 'https' else 80}")
        return {"static": [{"type": "header", "domains": domains, "headers": [{"key": self.header, "value": self.value}]}]}

    def zap_env(self) -> dict:
        """ZAP adds the header itself. It matches the site by host name only;
        the plan's excludePaths keep ZAP on this exact origin."""
        return {"ZAP_AUTH_HEADER": self.header, "ZAP_AUTH_HEADER_VALUE": self.value, "ZAP_AUTH_HEADER_SITE": self.host}


# ── configuration ────────────────────────────────────────────────────
def _parse(name: str, url: str | None, header: str | None) -> Login:
    if not url:
        raise LoginError(f"{PREFIX}{name}_URL is missing")
    if not header:
        raise LoginError(f"{PREFIX}{name}_HEADER is missing")
    url = url.strip()
    origin = discovery.origin_of(url)
    if not origin or "@" in urllib.parse.urlsplit(url).netloc or not discovery.same_origin(url, origin):
        raise LoginError(f"{PREFIX}{name}_URL must be a plain http(s) URL of a page that needs the login")
    key, colon, value = header.partition(":")
    key, value = key.strip(), value.strip()
    if not colon or not _HEADER_NAME.match(key) or not value:
        raise LoginError(f"{PREFIX}{name}_HEADER must look like “Cookie: session=…” or “Authorization: Bearer …”")
    if key.lower() in _FORBIDDEN_HEADERS:
        raise LoginError(f"{PREFIX}{name}_HEADER cannot be the {key} header")
    if len(value) > 8192 or not value.isascii() or not value.isprintable():
        raise LoginError(f"{PREFIX}{name}_HEADER must be one line of plain text, at most 8192 characters")
    if len(value) < MIN_SECRET:
        raise LoginError(f"{PREFIX}{name}_HEADER is too short to be a login")
    return Login(name=name.lower(), url=url, origin=origin, header=key, value=value)


def _names() -> list[str]:
    return sorted({m.group(1) for m in map(_VARIABLE.match, os.environ) if m})


def get(name) -> Login:
    upper = name.upper() if isinstance(name, str) else ""
    if upper not in _names():
        raise LoginError("this login is not configured; add it to the .env file and restart VISTA")
    return _parse(upper, os.environ.get(f"{PREFIX}{upper}_URL"), os.environ.get(f"{PREFIX}{upper}_HEADER"))


def for_target(name, target: str) -> Login:
    """The login, if it belongs to the site `target` is on."""
    login = get(name)
    if discovery.origin_of(target) != login.origin:
        raise LoginError(f"the login “{login.name}” is only for {login.origin}; enter a URL on that site as the target")
    return login


def public_view() -> dict:
    rows = []
    for name in _names():
        try:
            login = get(name)
            rows.append({"name": login.name, "origin": login.origin, "host": login.host, "check_url": login.url,
                         "header": login.header, "encrypted": login.origin.startswith("https:"), "problem": None})
        except LoginError as exc:
            rows.append({"name": name.lower(), "origin": None, "host": None, "check_url": None, "header": None,
                         "encrypted": None, "problem": str(exc)})
    return {"logins": rows, "expected_path": str(app_config.USER_ENV_FILE), "scanners": list(SCANNERS)}


def without_secrets(env: dict) -> dict:
    """An environment for child processes: no program VISTA starts inherits a
    login, a ticket key or the webhook. ZAP receives the login it needs under
    ZAP's own variable names."""
    return {k: v for k, v in env.items() if not k.upper().startswith((PREFIX, "VISTA_GITHUB_", "VISTA_JIRA_", "VISTA_WEBHOOK_"))}


# ── checking ─────────────────────────────────────────────────────────
def _status(url: str, headers: dict) -> int:
    """The HTTP status of one GET. Redirects are not followed: a redirect to
    a sign-in page must read as "not signed in", and never carry the header on."""
    req = urllib.request.Request(url, headers={"User-Agent": discovery.USER_AGENT, "Accept": "*/*", **headers})
    try:
        with discovery._opener.open(req, timeout=TIMEOUT) as resp:
            return resp.status
    except urllib.error.HTTPError as exc:
        return exc.code
    except (urllib.error.URLError, OSError, ValueError) as exc:
        if isinstance(getattr(exc, "reason", exc), ssl.SSLError):
            raise LoginError("its certificate is not trusted by this computer, so the login was not sent") from None
        raise LoginError("the site did not answer") from None


def check(login: Login) -> None:
    """Raises LoginError unless the login's page opens with the header and
    does not open without it."""
    try:
        signed_out = _status(login.url, {})
        signed_in = _status(login.url, {login.header: login.value})
    except LoginError as exc:
        raise LoginError(f"the login “{login.name}” could not be checked: {exc}") from None
    if not 200 <= signed_in < 300:
        raise LoginError(f"the login “{login.name}” does not work (its page answered {signed_in}); it may have expired")
    if 200 <= signed_out < 300:
        raise LoginError(f"the page for the login “{login.name}” also opens without signing in, so VISTA cannot tell "
                         "whether the login works; choose a page that needs it")


# ── what a signed-in scan leaves alone ───────────────────────────────
def allowed(url: str) -> bool:
    return not _BLOCKED.match(url)


def safe_openapi(doc: dict, active: bool) -> dict:
    """An API document for a signed-in scan. Importing it sends every request
    it lists, which signed in could change or delete data: a baseline scan
    keeps only reads, and no scan keeps blocked paths."""
    paths = {}
    for path, item in (doc.get("paths") or {}).items():
        if not isinstance(path, str) or not isinstance(item, dict) or not allowed(path):
            continue
        dropped = {"delete"} if active else {"post", "put", "patch", "delete"}
        paths[path] = {k: v for k, v in item.items() if str(k).lower() not in dropped}
    return {**doc, "paths": paths}


# ── files ────────────────────────────────────────────────────────────
def write_nuclei_file(login: Login, key: str) -> str:
    folder = app_config.VISTA_HOME / "temp"
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"nuclei-login-{key}.json"
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        json.dump(login.nuclei_secrets(), fh)
    return str(path)


def remove_file(path: str | None) -> None:
    if path:
        try:
            os.remove(path)
        except FileNotFoundError:
            pass
        except OSError:
            log.warning("a temporary login file could not be deleted; it is removed at the next start")


def clean_leftovers() -> None:
    """At startup: scans cut short by a crash can leave a login in VISTA's
    temp folder (Nuclei's file, or ZAP's recorded session)."""
    folder = app_config.VISTA_HOME / "temp"
    for path in folder.glob("nuclei-login-*.json"):
        remove_file(str(path))
    for path in folder.glob("zap-*"):
        if path.is_dir() and not path.name.startswith("zap-webdriver"):
            shutil.rmtree(path, ignore_errors=True)
