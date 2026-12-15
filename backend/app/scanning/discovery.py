"""Seed discovery for web scans: robots.txt, sitemaps and OpenAPI documents.

A single-page app links only to its scripts, so a link-following crawler
finds almost nothing to test. Before ZAP and Nuclei run, VISTA reads the
files a site publishes about itself and hands what they list to the
scanners as extra starting points.

Scope rules, enforced here and nowhere relaxed:
  * Only the scan target's own origin (scheme, host and port) is ever
    requested, and only URLs on that origin are kept. Redirects are not
    followed, so a 30x cannot lead discovery anywhere else.
  * Plain GET requests, no proxy, a short timeout, a byte cap per response,
    and a fixed number of requests in total.
  * An OpenAPI document's own `servers` entries are ignored: ZAP is told to
    send every API request to the target origin.

Discovery never fails a scan. Anything it cannot read is skipped, and the
reason is recorded.
"""
from __future__ import annotations

import json
import re
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field

TIMEOUT = 8
MAX_BYTES = 1024 * 1024           # per response
MAX_SITEMAPS = 3
MAX_SEEDS = 200
MAX_URL = 2048
USER_AGENT = "VISTA-discovery"

# Where OpenAPI/Swagger documents are commonly published.
OPENAPI_PATHS = (
    "/openapi.json", "/openapi.yaml", "/swagger.json", "/swagger.yaml",
    "/v3/api-docs", "/v2/api-docs", "/api/openapi.json", "/api/swagger.json",
    "/swagger/v1/swagger.json", "/api-docs/swagger.json", "/api-docs/",
)
# swagger-ui-express (common in Node apps) embeds the document in this script,
# which its Swagger UI page loads.
_SWAGGER_UI_INIT = re.compile(r"""<script[^>]+src\s*=\s*["']([^"'<>]*swagger-ui-init\.js)["']""", re.I)

_ROBOTS_LINE = re.compile(r"^\s*(allow|disallow|sitemap)\s*:\s*(\S+)", re.I)
_LOC = re.compile(r"<loc>\s*([^<\s]+)\s*</loc>", re.I)


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):  # noqa: D401 - never follow
        return None


_opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), _NoRedirect)


@dataclass
class Discovery:
    origin: str
    seeds: list[str] = field(default_factory=list)
    openapi_url: str | None = None      # where the document was found
    openapi_doc: dict | None = None     # the parsed document
    notes: list[str] = field(default_factory=list)

    def summary(self) -> dict:
        return {"seeds": len(self.seeds), "openapi": self.openapi_url, "notes": self.notes[:10]}


def origin_of(url: str) -> str | None:
    try:
        p = urllib.parse.urlsplit(url)
        port = p.port
    except ValueError:
        return None
    if p.scheme not in ("http", "https") or not p.hostname:
        return None
    host = f"[{p.hostname}]" if ":" in p.hostname else p.hostname
    default = {"http": 80, "https": 443}[p.scheme]
    return f"{p.scheme}://{host}" + (f":{port}" if port and port != default else "")


def same_origin(url: str, origin: str) -> str | None:
    """`url` normalized (no fragment) if it is on `origin`, else None."""
    if not isinstance(url, str) or len(url) > MAX_URL or any(c in url for c in "\r\n\t \\"):
        return None
    if origin_of(url) != origin:
        return None
    p = urllib.parse.urlsplit(url)
    return urllib.parse.urlunsplit((p.scheme, p.netloc, p.path or "/", p.query, ""))


def _get(url: str) -> tuple[int, str, str] | None:
    """(status, content type, body) or None. Body is capped at MAX_BYTES."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "*/*"})
    try:
        with _opener.open(req, timeout=TIMEOUT) as resp:
            body = resp.read(MAX_BYTES + 1)
            if len(body) > MAX_BYTES:
                return None
            return resp.status, resp.headers.get("Content-Type", ""), body.decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        return exc.code, "", ""
    except (urllib.error.URLError, OSError, ValueError):
        return None


def parse_robots(text: str, origin: str) -> tuple[list[str], list[str]]:
    """(paths as URLs, sitemap URLs) on `origin`. Wildcard rules are cut at
    the first wildcard, since the part before it is a real path."""
    paths, sitemaps = [], []
    for line in (text or "").splitlines()[:2000]:
        m = _ROBOTS_LINE.match(line.split("#", 1)[0])
        if not m:
            continue
        kind, value = m.group(1).lower(), m.group(2)
        if kind == "sitemap":
            url = same_origin(value, origin)
            if url:
                sitemaps.append(url)
            continue
        value = re.split(r"[*$]", value, maxsplit=1)[0]
        if value.startswith("/") and value != "/":
            url = same_origin(origin + value, origin)
            if url:
                paths.append(url)
    return paths, sitemaps


def parse_sitemap(text: str, origin: str) -> list[str]:
    """<loc> entries on `origin`. Read with a regular expression, not an XML
    parser, so no entity in the file is ever expanded."""
    out = []
    for raw in _LOC.findall(text or "")[: MAX_SEEDS * 2]:
        url = same_origin(raw.replace("&amp;", "&"), origin)
        if url:
            out.append(url)
    return out


def _openapi_from_text(text: str) -> dict | None:
    try:
        doc = json.loads(text)
    except ValueError:
        return None   # YAML documents are not parsed: no YAML library is bundled
    if isinstance(doc, dict) and ("openapi" in doc or "swagger" in doc) and isinstance(doc.get("paths"), dict):
        return doc
    return None


def openapi_from_swagger_ui_init(text: str) -> dict | None:
    """The `swaggerDoc` object swagger-ui-express writes into its init script."""
    m = re.search(r'"swaggerDoc"\s*:\s*', text or "")
    if not m:
        return None
    try:
        doc, _ = json.JSONDecoder().raw_decode(text, m.end())
    except ValueError:
        return None
    if isinstance(doc, dict) and ("openapi" in doc or "swagger" in doc) and isinstance(doc.get("paths"), dict):
        return doc
    return None


def openapi_seeds(doc: dict, origin: str) -> list[str]:
    """One URL per documented path without parameters, on `origin`. The
    document's own `servers`/`basePath` prefix is kept as a path only."""
    prefix = ""
    servers = doc.get("servers")
    if isinstance(servers, list) and servers and isinstance(servers[0], dict):
        prefix = urllib.parse.urlsplit(str(servers[0].get("url", ""))).path
    elif isinstance(doc.get("basePath"), str):
        prefix = doc["basePath"]
    prefix = prefix.rstrip("/")
    out = []
    for path in list(doc.get("paths") or {})[:MAX_SEEDS]:
        if isinstance(path, str) and path.startswith("/") and "{" not in path:
            url = same_origin(origin + prefix + path, origin)
            if url:
                out.append(url)
    return out


def discover(target_url: str) -> Discovery:
    origin = origin_of(target_url)
    if not origin:
        return Discovery(origin="", notes=["target is not an http(s) URL"])
    found = Discovery(origin=origin)
    seen: set[str] = set()

    def add(urls):
        for u in urls:
            if u not in seen and len(found.seeds) < MAX_SEEDS:
                seen.add(u)
                found.seeds.append(u)

    robots = _get(origin + "/robots.txt")
    if robots is None:
        found.notes.append("target did not answer; discovery skipped")
        return found
    sitemaps = [origin + "/sitemap.xml"]
    if robots and robots[0] == 200:
        paths, listed = parse_robots(robots[2], origin)
        add(paths)
        sitemaps = list(dict.fromkeys(listed + sitemaps))
        found.notes.append(f"robots.txt: {len(paths)} paths, {len(listed)} sitemaps")
    for url in sitemaps[:MAX_SITEMAPS]:
        got = _get(url)
        if got and got[0] == 200:
            locs = parse_sitemap(got[2], origin)
            add(locs)
            found.notes.append(f"{urllib.parse.urlsplit(url).path}: {len(locs)} URLs")

    for path in OPENAPI_PATHS:
        url = origin + path
        got = _get(url)
        if not got or got[0] != 200:
            continue
        doc = _openapi_from_text(got[2])
        if doc is None:
            m = _SWAGGER_UI_INIT.search(got[2])
            init_url = same_origin(urllib.parse.urljoin(url, m.group(1)), origin) if m else None
            init = _get(init_url) if init_url else None
            doc = openapi_from_swagger_ui_init(init[2]) if init and init[0] == 200 else None
            if doc is not None:
                url = init_url
        if doc is not None:
            found.openapi_url, found.openapi_doc = url, doc
            api = openapi_seeds(doc, origin)
            add(api)
            found.notes.append(f"OpenAPI document at {urllib.parse.urlsplit(url).path}: {len(doc['paths'])} paths")
            break
    return found


def nuclei_bases(target_url: str, urls: list[str], limit: int = 40) -> list[str]:
    """Distinct base URLs for Nuclei, the target first: each URL's path
    without its query string (Nuclei templates add their own paths to the
    base they are given). Anything that looks like a file is skipped."""
    origin = origin_of(target_url)
    out: list[str] = []
    first = same_origin(target_url, origin) if origin else None
    if first:
        out.append(first)
    for url in urls:
        clean = same_origin(url, origin) if origin else None
        if not clean:
            continue
        path = urllib.parse.urlsplit(clean).path
        # Files are not bases: templates add paths to a base, and many servers
        # answer /file.md/anything with the file itself, which reads as a hit.
        if "." in path.rstrip("/").rsplit("/", 1)[-1]:
            continue
        base = origin + path
        if base not in out:
            out.append(base)
        if len(out) >= limit:
            break
    return out
