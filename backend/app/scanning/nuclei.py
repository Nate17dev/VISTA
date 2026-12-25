"""Nuclei: option validation, command construction and JSONL parsing.

Only options from a fixed allowlist reach the command line, each validated
here. Template selection is by category name (mapped to directories inside
the installed templates) - never a path from the request. Templates tagged
dos / intrusive / fuzz / bruteforce are always excluded, update checks are
disabled during scans, and interactsh (out-of-band callbacks to third-party
servers) is off unless the operator enables it for the scan.
"""
import json
import os
import re
from dataclasses import dataclass, field

from . import settings as scan_settings
from .base import (ParsedFinding, as_list, as_port, as_text, cap_evidence, find_cves, find_cwes,
                   normalize_severity)

_EXCLUDE_ID = re.compile(r"^[a-z0-9][a-z0-9_.-]{0,99}$", re.I)


class OptionError(ValueError):
    pass


@dataclass
class NucleiOptions:
    severities: list[str] = field(default_factory=lambda: ["critical", "high", "medium", "low"])
    categories: list[str] = field(default_factory=list)      # empty = all installed templates
    tags: list[str] = field(default_factory=list)
    exclude_ids: list[str] = field(default_factory=list)
    rate_limit: int = 50
    request_timeout: int = 10
    timeout_seconds: int = 1800
    interactsh: bool = False
    concurrency: int = 10          # templates in parallel (Nuclei's own default is 25)
    login: str | None = None       # name of a site login (logins.py)

    def to_dict(self) -> dict:
        return dict(self.__dict__)


def parse_options(raw, defaults: dict) -> NucleiOptions:
    """Validates a request's Nuclei options against the allowlist."""
    if raw is None:
        raw = {}
    if not isinstance(raw, dict):
        raise OptionError("nuclei options must be an object")
    unknown = set(raw) - set(NucleiOptions.__dataclass_fields__)
    if unknown:
        raise OptionError(f"unsupported Nuclei options: {sorted(unknown)}")
    scans = defaults["scans"]
    opts = NucleiOptions(severities=list(scans["default_severities"]), rate_limit=scans["nuclei_rate_limit"],
                         timeout_seconds=scans["timeout_seconds"])

    if "severities" in raw:
        sev = raw["severities"]
        if not isinstance(sev, list) or not sev or any(s not in scan_settings.SEVERITIES for s in sev):
            raise OptionError(f"severities must be a non-empty subset of {scan_settings.SEVERITIES}")
        opts.severities = [s for s in scan_settings.SEVERITIES if s in sev]
    if "categories" in raw:
        cats = raw["categories"]
        if not isinstance(cats, list) or any(c not in scan_settings.NUCLEI_CATEGORIES for c in cats):
            raise OptionError(f"categories must be from {sorted(scan_settings.NUCLEI_CATEGORIES)}")
        opts.categories = sorted(set(cats))
    if "tags" in raw:
        tags = raw["tags"]
        if not isinstance(tags, list) or len(tags) > 20 or not all(scan_settings.valid_tag(t) for t in tags):
            raise OptionError("tags must be up to 20 simple words (letters, digits, - _ .)")
        blocked = sorted(set(t.lower() for t in tags) & set(scan_settings.NUCLEI_ALWAYS_EXCLUDED_TAGS))
        if blocked:
            raise OptionError(f"these tags are never run by VISTA: {', '.join(blocked)}")
        opts.tags = sorted(set(t.lower() for t in tags))
    if "exclude_ids" in raw:
        ids = raw["exclude_ids"]
        if not isinstance(ids, list) or len(ids) > 100 or not all(isinstance(i, str) and _EXCLUDE_ID.match(i) for i in ids):
            raise OptionError("excluded templates must be up to 100 template ids")
        opts.exclude_ids = sorted(set(ids))
    for name, low, high in (("rate_limit", 1, 150), ("request_timeout", 2, 60), ("timeout_seconds", 60, 6 * 3600),
                            ("concurrency", 1, 25)):
        if name in raw:
            value = raw[name]
            if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
                raise OptionError(f"{name} must be a whole number between {low} and {high}")
            setattr(opts, name, value)
    if "interactsh" in raw:
        if not isinstance(raw["interactsh"], bool):
            raise OptionError("interactsh must be true or false")
        opts.interactsh = raw["interactsh"]
    if raw.get("login") is not None:
        if not isinstance(raw["login"], str):
            raise OptionError("login must be the name of a site login")
        opts.login = raw["login"].lower()
    return opts


def template_paths(opts: NucleiOptions, templates_dir: str | None) -> list[str]:
    """Resolves selected categories to directories that exist in the
    installed templates. Raises OptionError if none of a category's
    directories are installed."""
    if not opts.categories:
        return []
    if not templates_dir or not os.path.isdir(templates_dir):
        raise OptionError("Nuclei templates are not installed")
    paths = []
    for category in opts.categories:
        present = [os.path.join(templates_dir, *d.split("/")) for d in scan_settings.NUCLEI_CATEGORIES[category]]
        present = [p for p in present if os.path.isdir(p)]
        if not present:
            raise OptionError(f"the '{category}' templates are not installed")
        paths.extend(present)
    # "http" contains the http/* categories; drop paths nested inside another selected path
    paths = sorted(set(paths))
    return [p for p in paths if not any(p != q and p.startswith(q + os.sep) for q in paths)]


def build_command(nuclei_path: str, target: str, opts: NucleiOptions, templates_dir: str | None,
                  template_id: str | None = None, target_list: str | None = None, login_file: str | None = None) -> list[str]:
    """The complete argument list. `target` has already passed validation.
    `target_list` is a file of same-origin URLs written by VISTA (the target
    and what discovery and ZAP found); when given, Nuclei tests each of them.
    `login_file` is a secrets file for a signed-in scan. Redirects are then not
    followed, because Nuclei carries the login along to other ports of the host
    (found in a live test), and responses are left out of the evidence, because
    a signed-in page can hold personal data."""
    # Not -silent: Nuclei reports on stderr when it gives up on an
    # unresponsive host, and that must never read as a clean result.
    where = ["-list", target_list] if target_list else ["-target", target]
    args = [nuclei_path, *where, "-jsonl", "-no-color", "-duc", "-omit-template",
            "-concurrency", str(opts.concurrency),
            # JSON statistics on stderr: real progress and request-error counts.
            "-stats", "-stats-json", "-stats-interval", "5",
            "-rate-limit", str(opts.rate_limit), "-timeout", str(opts.request_timeout), "-retries", "1",
            "-exclude-tags", ",".join(scan_settings.NUCLEI_ALWAYS_EXCLUDED_TAGS)]
    if not opts.interactsh:
        args.append("-no-interactsh")
    if login_file:
        args += ["-secret-file", login_file, "-disable-redirects", "-omit-raw"]
    if template_id:  # a re-test of one specific finding
        if not _EXCLUDE_ID.match(template_id):  # -id accepts wildcards; only a plain id is allowed
            raise OptionError("invalid template id for re-test")
        args += ["-id", template_id]
    else:
        args += ["-severity", ",".join(opts.severities)]
        for path in template_paths(opts, templates_dir):
            args += ["-t", path]
        if opts.tags:
            args += ["-tags", ",".join(opts.tags)]
        if opts.exclude_ids:
            args += ["-exclude-id", ",".join(opts.exclude_ids)]
    return args


# ── JSONL parsing ────────────────────────────────────────────────────
class ParseStats:
    def __init__(self):
        self.records = 0
        self.skipped = 0
        self.errors: list[str] = []

    def skip(self, why: str) -> None:
        self.skipped += 1
        if len(self.errors) < 10:
            self.errors.append(why)

    def to_dict(self) -> dict:
        return {"records": self.records, "skipped": self.skipped, "errors": self.errors}


def _dict(value) -> dict:
    return value if isinstance(value, dict) else {}


_UNRESPONSIVE = re.compile(r"Skipped (\S+) from target list as found unresponsive (\d+) times", re.I)


def parse_stats(line: str) -> dict | None:
    """One -stats-json line from stderr, with numbers as numbers."""
    text = (line or "").strip()
    if not text.startswith("{") or '"requests"' not in text:
        return None
    try:
        raw = json.loads(text)
    except json.JSONDecodeError:
        return None
    if not isinstance(raw, dict):
        return None

    def num(key):
        try:
            return int(float(raw.get(key)))
        except (TypeError, ValueError):
            return None
    stats = {k: num(k) for k in ("percent", "requests", "total", "errors", "matched", "templates", "hosts")}
    return stats if stats["requests"] is not None else None


def last_stats(stderr_text: str) -> dict | None:
    found = None
    for line in (stderr_text or "").splitlines():
        found = parse_stats(line) or found
    return found


def error_warning(stats: dict | None) -> str | None:
    """A plain statement when requests failed - their checks could not report."""
    if not stats or not stats.get("errors"):
        return None
    total = stats.get("requests") or 0
    share = f" ({round(100 * stats['errors'] / total)}%)" if total else ""
    return (f"{stats['errors']} of {total} requests failed{share}. Checks whose requests failed could not report "
            "findings, so the results may be incomplete.")


def unresponsive_hosts(stderr_text: str) -> list[str]:
    """Hosts Nuclei stopped testing because they kept failing. Their absence
    of findings means nothing."""
    hosts: list[str] = []
    for host, _count in _UNRESPONSIVE.findall(re.sub(r"\[[0-9;]*m", "", stderr_text or "")):
        if host not in hosts:
            hosts.append(host)
    return hosts


def parse_line(line: str, stats: ParseStats | None = None) -> ParsedFinding | None:
    """One JSONL record -> ParsedFinding, or None (and a stats note) for
    anything that is not a usable finding record."""
    stats = stats or ParseStats()
    text = line.strip() if isinstance(line, str) else ""
    if not text:
        return None
    if not text.startswith("{"):
        stats.skip("non-JSON line")
        return None
    try:
        evt = json.loads(text)
    except json.JSONDecodeError:
        stats.skip("invalid JSON")
        return None
    if not isinstance(evt, dict):
        stats.skip("JSON value is not an object")
        return None
    template_id = as_text(evt.get("template-id") or evt.get("templateID"), 200)
    info = _dict(evt.get("info"))
    if not template_id and not info:
        stats.skip("record without template-id/info")
        return None

    classification = _dict(info.get("classification"))
    matched = as_text(evt.get("matched-at") or evt.get("matched"), 2000)
    host = as_text(evt.get("host"), 500)
    name = as_text(info.get("name"), 255) or template_id or "Nuclei finding"
    matcher = as_text(evt.get("matcher-name") or evt.get("matcher_name"), 200)
    description = as_text(info.get("description"), 4000)
    cves = [c.upper() for c in as_list(classification.get("cve-id")) if c.upper().startswith("CVE-")]
    cves = cves or find_cves(name, template_id)
    score = classification.get("cvss-score")
    try:
        score = float(score) if score is not None and not isinstance(score, bool) else None
    except (TypeError, ValueError):
        score = None

    port = as_port(evt.get("port"))
    url = None
    if matched and re.match(r"^https?://", matched, re.I):
        url = matched
        if port is None:
            m = re.match(r"^https?://[^/]*:(\d{1,5})", matched, re.I)
            port = as_port(m.group(1)) if m else ({"http": 80, "https": 443}.get(matched.split(":")[0].lower()))
    elif matched and port is None and ":" in matched:
        port = as_port(matched.rsplit(":", 1)[-1])

    stats.records += 1
    # One template can match several things (e.g. each missing header); the
    # matcher is what tells those findings apart, so it belongs in the title.
    title = f"{name}: {matcher}" if matcher and matcher.lower() not in name.lower() else name
    return ParsedFinding(
        scanner="nuclei",
        title=title[:255],
        severity=normalize_severity(info.get("severity")),
        identity_key=f"nuclei:{template_id}:{matcher or ''}",
        description=description,
        host=host,
        ip=as_text(evt.get("ip"), 64),
        port=port,
        protocol=as_text(evt.get("type"), 20),
        url=url or matched,
        template_id=template_id,
        matcher_name=matcher,
        cve_ids=cves,
        cwe_ids=[c.upper() for c in as_list(classification.get("cwe-id"))] or find_cwes(description),
        references=[r for r in as_list(info.get("reference"), 20) if r],
        tags=as_list(info.get("tags"), 30),
        extracted=as_list(evt.get("extracted-results"), 20),
        cvss_vector=as_text(classification.get("cvss-metrics"), 200),
        cvss_score=score,
        timestamp=as_text(evt.get("timestamp"), 64),
        evidence=cap_evidence(text),
    )


def parse_output(text: str) -> tuple[list[ParsedFinding], ParseStats]:
    stats = ParseStats()
    findings = [f for f in (parse_line(line, stats) for line in (text or "").splitlines()) if f]
    return findings, stats
