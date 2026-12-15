"""Catch-all ("soft 404") check for path findings.

Many web apps, single-page apps above all, answer every unknown address with
the same page and status 200. Scanners that look for files by requesting them
(Nikto) then report files that do not exist. After such a scanner finishes,
VISTA fetches each reported path once, and an address that cannot exist in
the same folder with the same extension. If both answers have the same
status and practically the same body, the path is the site's catch-all page
and the finding is dropped.

Only a positive match drops a finding. The root page, findings without a
path, anything that cannot be fetched, and anything past the request or time
budget are kept. Requests go through discovery's fetch: the target's own
origin only, no proxy, no redirects, capped response size.
"""
import difflib
import posixpath
import secrets
import time
from dataclasses import dataclass, field

from . import discovery

MAX_CHECKS = 300          # findings fetched per job
BUDGET_SECONDS = 90       # wall time for the whole check
SIMILARITY = 0.98         # bodies this alike are "the same page" (allows a changing nonce or timestamp)


@dataclass
class Result:
    kept: list = field(default_factory=list)
    dropped: list = field(default_factory=list)   # (finding, reason)
    unchecked: int = 0

    def summary(self) -> dict:
        urls = [f.url for f, _ in self.dropped]
        return {"dropped": len(self.dropped), "unchecked": self.unchecked, "examples": urls[:20]}


def _probe_path(path: str) -> str:
    """A path that cannot exist, shaped like `path`: same folder, same
    extension, and a trailing slash if `path` has one."""
    folder, name = posixpath.split(path.rstrip("/") or "/")
    ext = posixpath.splitext(name)[1] if not path.endswith("/") else ""
    probe = posixpath.join(folder or "/", f"vista-{secrets.token_hex(8)}{ext}")
    return probe + "/" if path.endswith("/") else probe


def _shape(path: str) -> tuple[str, str, bool]:
    folder, name = posixpath.split(path.rstrip("/") or "/")
    return folder, posixpath.splitext(name)[1].lower(), path.endswith("/")


def same_page(a: tuple | None, b: tuple | None) -> bool:
    """True if two responses (status, content type, body) are the same page."""
    if not a or not b or a[0] != b[0] or a[0] >= 300:
        return False
    if a[2] == b[2]:
        return True
    if not a[2] or not b[2]:
        return False
    m = difflib.SequenceMatcher(None, a[2], b[2], autojunk=False)
    return m.real_quick_ratio() >= SIMILARITY and m.quick_ratio() >= SIMILARITY and m.ratio() >= SIMILARITY


def check(findings: list, origin: str | None) -> Result:
    """Splits `findings` (each with a `.url` path) into kept and dropped."""
    result = Result()
    if not origin:
        result.kept = list(findings)
        return result
    started = time.monotonic()
    baselines: dict = {}
    pages: dict = {}
    checks = 0
    for f in findings:
        path = getattr(f, "url", None)
        if not isinstance(path, str) or not path.startswith("/") or path == "/":
            result.kept.append(f)
            continue
        url = discovery.same_origin(origin + path, origin)
        if not url:
            result.kept.append(f)
            continue
        if path not in pages:
            if checks >= MAX_CHECKS or time.monotonic() - started > BUDGET_SECONDS:
                result.unchecked += 1
                result.kept.append(f)
                continue
            checks += 1
            pages[path] = discovery._get(url)
        shape = _shape(path)
        if shape not in baselines:
            probe = discovery.same_origin(origin + _probe_path(path), origin)
            baselines[shape] = discovery._get(probe) if probe else None
        if same_page(pages[path], baselines[shape]):
            result.dropped.append((f, "same page as a non-existent address"))
        else:
            result.kept.append(f)
    return result


def nikto_origin(host: str, port, use_ssl) -> str | None:
    """The origin Nikto tested. Nikto tries HTTP first unless told to use SSL."""
    if not host:
        return None
    scheme = "https" if use_ssl else "http"
    h = f"[{host}]" if ":" in host and not host.startswith("[") else host
    return discovery.origin_of(f"{scheme}://{h}:{int(port)}/") if port else discovery.origin_of(f"{scheme}://{h}/")
