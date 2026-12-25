"""OWASP ZAP: option validation, Automation Framework plans, command
construction and report parsing.

ZAP runs headless through its Automation Framework (`-cmd -autorun plan`).
VISTA writes the plan itself - JSON, which is valid YAML - into a per-job
folder in its own temp directory, and starts the ZAP jar with `java -jar`
directly. zap.bat is never used: passing arguments through a batch file is
an argument-injection risk on Windows.

Two modes are offered and nothing else:
  baseline  spider + passive scan. Reads responses; sends no attack payloads.
  active    baseline + ZAP's active scan rules. Sends attack payloads to the
            target - only for systems the operator may actively test.

The AJAX spider (opt-in, either mode) drives a headless browser to find
pages a single-page app builds with JavaScript. It follows links only: it
clicks no buttons and types nothing into forms, so it cannot submit,
delete or buy anything. It stays inside the target's origin (strict scope)
and needs a browser whose driver matches it (registry.detect_ajax); ZAP
runs with Selenium's offline mode, so it never downloads a driver.

The parser reads ZAP's `traditional-json` report. One finding per alert per
site; every affected URL is kept in `extracted` and the raw alert as
evidence. Alerts ZAP itself marks as false positives (confidence 0) are
dropped. ZAP reports no CVSS and has no "critical" risk, so none is
inferred.
"""
import html
import json
import re
import socket
from dataclasses import dataclass

from . import logins
from .base import ParsedFinding, as_port, as_text, cap_evidence, find_cves

MODES = ("baseline", "active")
RISK = {"3": "high", "2": "medium", "1": "low", "0": "info"}
CONFIDENCE = {"0": "false positive", "1": "low", "2": "medium", "3": "high", "4": "confirmed"}
_TAG = re.compile(r"<[^>]+>")
_URL = re.compile(r"https?://[^\s<>\"']+", re.I)
_JOB = re.compile(r"^Job (\S+) (started|finished|failed)\b")


class OptionError(ValueError):
    pass


@dataclass
class ZapOptions:
    mode: str = "baseline"
    spider_minutes: int = 3
    active_minutes: int = 10
    timeout_seconds: int = 1800
    ajax_spider: bool = False
    ajax_minutes: int = 5
    login: str | None = None       # name of a site login (logins.py)

    def to_dict(self) -> dict:
        return dict(self.__dict__)


LIMITS = {"spider_minutes": (1, 60), "active_minutes": (1, 120), "timeout_seconds": (300, 6 * 3600), "ajax_minutes": (1, 60)}


def parse_options(raw, defaults: dict) -> ZapOptions:
    if raw is None:
        raw = {}
    if not isinstance(raw, dict):
        raise OptionError("zap options must be an object")
    unknown = set(raw) - set(ZapOptions.__dataclass_fields__)
    if unknown:
        raise OptionError(f"unsupported ZAP options: {sorted(unknown)}")
    opts = ZapOptions(timeout_seconds=defaults["zap"]["timeout_seconds"])
    if "mode" in raw:
        if raw["mode"] not in MODES:
            raise OptionError("mode must be baseline or active")
        opts.mode = raw["mode"]
    if "ajax_spider" in raw:
        if not isinstance(raw["ajax_spider"], bool):
            raise OptionError("ajax_spider must be true or false")
        opts.ajax_spider = raw["ajax_spider"]
    if raw.get("login") is not None:
        if not isinstance(raw["login"], str):
            raise OptionError("login must be the name of a site login")
        opts.login = raw["login"].lower()
        if opts.ajax_spider:
            # Not shown yet that its browser sends the login to the target only.
            raise OptionError("the AJAX spider cannot be used with a site login")
    for name, (low, high) in LIMITS.items():
        if name in raw:
            value = raw[name]
            if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
                raise OptionError(f"{name} must be a whole number between {low} and {high}")
            setattr(opts, name, value)
    return opts


def target_url(target) -> str:
    """ZAP needs a URL. A bare host is tested over plain HTTP on port 80."""
    return target.url or f"http://{f'[{target.host}]' if ':' in target.host else target.host}/"


def origin(url: str) -> str:
    m = re.match(r"^(https?://[^/?#]+)", url, re.I)
    return m.group(1) if m else url


def outside(site: str) -> str:
    """A pattern for every URL that is not on `site`, for the context's
    excludePaths. ZAP's includePaths alone do not keep it on one site: its
    spider follows links to other ports of the same host, and the active scan
    then attacks them."""
    default = {"http": 80, "https": 443}[site.split(":", 1)[0].lower()]
    return rf"(?!{re.escape(site)}(?::{default})?(?:[/?#]|$)).*"


def free_port() -> int:
    """A free local port for ZAP's own proxy. Its default (8080) is often
    taken, by another scan or a development server, and ZAP then cannot start."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def ajax_job(url: str, opts: ZapOptions, browser: str) -> dict:
    """The AJAX spider: links only, no form input, strict scope, one browser."""
    return {"type": "spiderAjax", "parameters": {
        "context": "vista", "url": url, "maxDuration": opts.ajax_minutes, "browserId": browser,
        "numberOfBrowsers": 1, "maxCrawlDepth": 10, "inScopeOnly": True, "scopeCheck": "Strict",
        "clickDefaultElems": False, "elements": ["a"], "clickElemsOnce": True, "randomInputs": False,
    }}


def build_plan(url: str, opts: ZapOptions, report_dir: str, report_file: str, seeds: list[str] | None = None,
               openapi_file: str | None = None, urls_file: str | None = None, ajax_browser: str | None = None) -> dict:
    """The Automation Framework plan. `url` has passed target validation, so
    it contains no backslash and cannot end the \\Q...\\E literal early.

    `seeds` are extra same-origin URLs found by discovery; ZAP requests them
    first so the active scan covers them. `openapi_file` is an OpenAPI
    document saved by discovery; ZAP imports it with every request sent to
    the target's origin, whatever servers the document lists. `urls_file`
    receives the URLs ZAP found, for Nuclei. `ajax_browser` (a ZAP browser id
    such as chrome-headless) is required when opts.ajax_spider is set.

    With opts.login set the scan is signed in: links that sign out or delete
    are left alone, and a baseline scan submits no forms."""
    if opts.ajax_spider and not ajax_browser:
        raise OptionError("the AJAX spider needs a browser")
    site = origin(url)
    jobs = []
    if seeds:
        jobs.append({"type": "requestor", "parameters": {},
                     "requests": [{"url": s, "method": "GET"} for s in seeds]})
    if openapi_file:
        jobs.append({"type": "openapi", "parameters": {"context": "vista", "apiFile": openapi_file, "targetUrl": site}})
    spider = {"context": "vista", "url": url, "maxDuration": opts.spider_minutes,
              "parseRobotsTxt": True, "parseSitemapXml": True}
    if opts.login and opts.mode == "baseline":
        spider.update(processForm=False, postForm=False)
    jobs.append({"type": "spider", "parameters": spider})
    if opts.ajax_spider:
        jobs.append(ajax_job(url, opts, ajax_browser))
    jobs.append({"type": "passiveScan-wait", "parameters": {"maxDuration": 5}})
    if opts.mode == "active":
        jobs.append({"type": "activeScan", "parameters": {"context": "vista", "maxScanDurationInMins": opts.active_minutes}})
    if urls_file:
        jobs.append({"type": "export", "parameters": {"context": "vista", "type": "url", "source": "all",
                                                      "fileName": urls_file}})
    jobs.append({"type": "report", "parameters": {"template": "traditional-json", "reportDir": report_dir,
                                                  "reportFile": report_file}})
    return {
        "env": {
            "contexts": [{"name": "vista", "urls": [url], "includePaths": [f"\\Q{site}\\E(?:[:/?#].*)?"],
                          "excludePaths": [outside(site)] + ([logins.BLOCKED_PATTERN] if opts.login else [])}],
            "parameters": {"failOnError": True, "failOnWarning": False, "progressToStdout": True},
        },
        "jobs": jobs,
    }


DRIVER_KEYS = {"chrome-headless": "selenium.chromeDriver", "edge-headless": "selenium.edgeDriver",
               "firefox-headless": "selenium.firefoxDriver"}


def build_command(java_path: str, jar_path: str, home_dir: str, plan_path: str,
                  browser: str | None = None, driver: str | None = None) -> list[str]:
    """`-silent` stops ZAP making unsolicited requests (update checks,
    telemetry); `-dir` keeps its state out of the operator's own ZAP profile.
    `driver` points ZAP's Selenium add-on at the WebDriver VISTA matched to
    `browser` for the AJAX spider."""
    args = [java_path, "-Xmx1g", "-jar", jar_path, "-cmd", "-silent", "-dir", home_dir, "-port", str(free_port())]
    if browser and driver:
        args += ["-config", f"{DRIVER_KEYS[browser]}={driver}"]
    return args + ["-autorun", plan_path]


LOG_TAIL_LINES = 200
LOG_TAIL_CHARS = 16000


def log_tail(stdout: str) -> str:
    """The end of ZAP's own log (which plan jobs ran, how many URLs each
    found, warnings), kept on the job so a run can be explained afterwards."""
    lines = [line.rstrip() for line in stdout.splitlines() if line.strip()]
    return "\n".join(lines[-LOG_TAIL_LINES:])[-LOG_TAIL_CHARS:]


def process_env(base: dict, login: logins.Login | None = None) -> dict:
    """ZAP's environment: Selenium Manager offline (it would otherwise
    download a browser driver when none matches) and without usage stats. The
    only login ZAP can see is the scan's own."""
    env = {k: v for k, v in base.items() if not k.upper().startswith("ZAP_AUTH_")}
    return {**env, "SE_OFFLINE": "true", "SE_AVOID_STATS": "true", **(login.zap_env() if login else {})}


# ── progress ─────────────────────────────────────────────────────────
class Progress:
    """Turns 'Job <name> started/finished' lines into progress stats."""

    def __init__(self, plan: dict):
        self.names = [j["type"] for j in plan["jobs"]]
        self.done: list[str] = []
        self.phase: str | None = None
        self.failed: list[str] = []

    def line(self, text: str) -> dict | None:
        m = _JOB.match((text or "").strip())
        if not m or m.group(1) not in self.names:
            return None
        name, event = m.group(1), m.group(2)
        if event == "started":
            self.phase = name
        elif event == "finished" and name not in self.done:
            self.done.append(name)
        else:
            self.failed.append(name)
        return self.stats()

    def stats(self) -> dict:
        total = len(self.names)
        return {"phase": self.phase, "jobs_done": len(self.done), "jobs_total": total,
                "percent": round(100 * len(self.done) / total) if total else None}


def plan_failures(output: str) -> list[str]:
    """The messages ZAP lists after 'Automation plan failures:'."""
    lines = (output or "").splitlines()
    for i, line in enumerate(lines):
        if line.strip().startswith("Automation plan failures"):
            # stdout and stderr are read together, so a message can appear twice.
            return list(dict.fromkeys(l.strip() for l in lines[i + 1:] if l.strip()))[:10]
    return []


# ── parsing ──────────────────────────────────────────────────────────
def _text(value, limit: int = 4000) -> str | None:
    if not isinstance(value, str):
        return None
    paragraphs = re.split(r"</p>\s*<p>|<br\s*/?>", value)
    text = "\n".join(html.unescape(_TAG.sub("", p)).strip() for p in paragraphs)
    return as_text(text.strip(), limit)


def parse_report(text: str) -> list[ParsedFinding]:
    """Raises ValueError if `text` is not a ZAP traditional-json report."""
    data = json.loads(text)
    if not isinstance(data, dict) or not isinstance(data.get("site"), list):
        raise ValueError("not a ZAP report")
    findings: list[ParsedFinding] = []
    for site in data["site"]:
        if not isinstance(site, dict):
            continue
        name = as_text(site.get("@name"), 500)
        for alert in site.get("alerts") or []:
            if not isinstance(alert, dict):
                continue
            confidence = str(alert.get("confidence", ""))
            if confidence == "0":
                continue  # ZAP itself marked it a false positive
            title = as_text(alert.get("alert") or alert.get("name"), 255)
            if not title:
                continue
            ref = as_text(alert.get("alertRef") or alert.get("pluginid"), 60)
            instances = [i for i in alert.get("instances") or [] if isinstance(i, dict)]
            uris = list(dict.fromkeys(u for u in (as_text(i.get("uri"), 2000) for i in instances) if u))
            refs = _URL.findall(alert.get("reference") or "")
            cwe = str(alert.get("cweid") or "")
            description = "\n\n".join(p for p in (
                _text(alert.get("desc")),
                f"Solution:\n{_text(alert.get('solution'))}" if _text(alert.get("solution")) else None,
                _text(alert.get("otherinfo")),
            ) if p)
            findings.append(ParsedFinding(
                scanner="zap",
                title=title,
                severity=RISK.get(str(alert.get("riskcode", "")), "unclassified"),
                identity_key=f"zap:{ref}",
                description=description or title,
                host=as_text(site.get("@host"), 500),
                port=as_port(site.get("@port")),
                protocol="https" if str(site.get("@ssl")).lower() == "true" else "http",
                url=name,
                method=as_text(instances[0].get("method"), 16) if instances else None,
                template_id=ref,
                scanner_ref=f"plugin {alert.get('pluginid')}" if alert.get("pluginid") else None,
                cve_ids=find_cves(alert.get("reference"), alert.get("otherinfo")),
                cwe_ids=[f"CWE-{cwe}"] if cwe.isdigit() and cwe != "0" else [],
                references=refs[:20],
                tags=[t for t in (f"confidence:{CONFIDENCE.get(confidence, confidence)}",
                                  f"wasc:{alert.get('wascid')}" if str(alert.get("wascid") or "") not in ("", "0") else None) if t],
                extracted=uris[:50],
                evidence=cap_evidence(json.dumps(alert, ensure_ascii=False)),
            ))
    return findings
