"""Functional self-tests: each one makes a tool do real work and checks the
result through VISTA's own parser, so a pass proves the whole integration
(executable -> arguments -> output -> parsing) and not just that a file
exists.

Targets are only ever VISTA-owned: the loopback SelfTestServer, or
synthetic files in VISTA's own temp folder. Nothing touches the network
beyond 127.0.0.1, and nothing destructive is run.

States (VAOC vocabulary):
  ready          functional self-test passed
  degraded       works, but something the operator should know about
  failed         installed, but the self-test did not pass
  not_installed  not found
  unavailable    present but blocked (e.g. quarantined by antivirus)
  configuration_required  installed, needs setup VISTA can do (e.g. signatures)
  not_tested     installed, never verified (or changed since)
"""
from __future__ import annotations

import json
import os
import shutil
import tempfile
import time
from dataclasses import dataclass, field

from .. import config as app_config
from ..scanning import nikto, nmap, nuclei, process, registry, zap
from ..scanning import settings as scan_settings
from . import defender
from .selftest_server import SelfTestServer

TOOLS = ("nmap", "nuclei", "zap", "nikto", "yara", "clamav")
LABELS = {"nmap": "Nmap", "nuclei": "Nuclei", "zap": "OWASP ZAP", "nikto": "Nikto", "yara": "YARA", "clamav": "ClamAV"}
STATES = ("ready", "degraded", "failed", "configuration_required", "not_installed", "unavailable", "not_tested", "running")


@dataclass
class Outcome:
    tool: str
    state: str
    message: str
    path: str | None = None
    version: str | None = None
    checks: list[dict] = field(default_factory=list)
    duration_seconds: float = 0.0

    def check(self, name: str, ok: bool, detail: str | None = None, level: str | None = None) -> bool:
        self.checks.append({"name": name, "ok": ok, "level": level or ("ok" if ok else "error"),
                            "detail": (detail or "")[:500] or None})
        return ok


def _workdir(tool: str) -> str:
    base = app_config.VISTA_HOME / "temp" / "vaoc"
    base.mkdir(parents=True, exist_ok=True)
    return tempfile.mkdtemp(prefix=f"{tool}-", dir=str(base))


def _tail(result: process.ProcessResult, n: int = 300) -> str:
    return (result.stderr_tail or result.stdout or "")[-n:].strip()


# ── auxiliary tool discovery (YARA, ClamAV) ─────────────────────────

def _which(*names: str) -> str | None:
    for name in names:
        if not name:
            continue
        if os.path.isabs(name) and os.path.isfile(name):
            return name
        found = shutil.which(name)
        if found:
            return found
    return None


def find_yara() -> str | None:
    return _which(os.environ.get("VISTA_YARA_PATH", ""), "yara64", "yara")


def find_clamscan() -> str | None:
    return _which(os.environ.get("VISTA_CLAMSCAN_PATH", ""), "clamscan",
                  r"C:\Program Files\ClamAV\clamscan.exe" if os.name == "nt" else "")


_aux_cache: dict[str, tuple[float, dict]] = {}
AUX_CACHE_SECONDS = 120


def detect(tool: str, refresh: bool = False) -> dict:
    """Presence check (no functional test): path, version, installed.
    Cached - status polling must not launch processes every few seconds;
    self-tests and the monitor pass refresh=True."""
    if tool in ("nmap", "nuclei", "zap", "nikto"):
        info = registry.get(tool, refresh=refresh) or {}
        return {"installed": bool(info.get("installed")), "path": info.get("path"), "version": info.get("version"),
                "message": info.get("message"), "info": info}
    cached = _aux_cache.get(tool)
    if cached and not refresh and time.monotonic() - cached[0] < AUX_CACHE_SECONDS:
        return cached[1]
    result = _detect_aux(tool)
    _aux_cache[tool] = (time.monotonic(), result)
    return result


def _detect_aux(tool: str) -> dict:
    path = find_yara() if tool == "yara" else find_clamscan()
    if not path:
        return {"installed": False, "path": None, "version": None, "message": f"{LABELS[tool]} was not found", "info": {}}
    try:
        r = process.run([path, "-v" if tool == "yara" else "-V"], timeout=20)
        version = (r.stdout.strip().splitlines() or [""])[0][:100] or None
    except process.ToolFailed as exc:
        return {"installed": True, "path": path, "version": None, "message": str(exc), "info": {}}
    return {"installed": True, "path": path, "version": version, "message": None, "info": {}}


# ── per-tool self-tests ──────────────────────────────────────────────

def _verify_nmap(o: Outcome, info: dict) -> None:
    with SelfTestServer() as srv:
        # VISTA's real argument shape (-sV -Pn) narrowed to the one port VISTA
        # owns. --version-light: full -sV probing of an unrecognised service
        # took 154 s here; the light set finishes in ~13 s and still parses.
        args = nmap.build_command(o.path, "127.0.0.1")
        args[-1:-1] = ["--version-light", "-p", str(srv.port)]
        r = process.run(args, timeout=180)
        if not o.check("Scan ran to completion", r.succeeded, f"exit {r.exit_code}, {r.duration_seconds}s" if r.succeeded else _tail(r)):
            return
        ports = nmap.parse_ports(r.stdout)
        found = [p for p in ports if p["port"] == srv.port]
        o.check("VISTA parsed the open self-test port", bool(found),
                f"{found[0]['port']}/{found[0]['protocol']} {found[0]['service']} {found[0]['product']}".strip() if found
                else f"parsed ports: {ports or 'none'}")
        o.check("Scanner reached the self-test server", srv.hits > 0, f"{srv.hits} request(s)")


def _nuclei_template(token: str) -> str:
    # A VISTA-owned, inert template: one GET to the self-test server, matched
    # on the per-run token. Proves request, matcher and JSON output all work.
    return f"""id: vista-vaoc-selftest

info:
  name: VISTA VAOC self-test
  author: vista
  severity: info
  description: Matches only VISTA's own loopback self-test server.

http:
  - method: GET
    path:
      - "{{{{BaseURL}}}}/vaoc-selftest"
    matchers:
      - type: word
        part: header
        words:
          - "{token}"
"""


def _verify_nuclei(o: Outcome, info: dict) -> None:
    t = info.get("templates") or {}
    o.check("Template library installed", bool(t.get("available")),
            f"v{t.get('version')}" if t.get("available") else t.get("message"),
            None if t.get("available") else "warning")
    work = _workdir("nuclei")
    try:
        with SelfTestServer() as srv:
            tpl = os.path.join(work, "vista-vaoc-selftest.yaml")
            with open(tpl, "w", encoding="utf-8") as fh:
                fh.write(_nuclei_template(srv.token))
            args = [o.path, "-u", srv.url.rstrip("/"), "-t", tpl, "-jsonl", "-duc", "-silent", "-nc",
                    "-no-interactsh", "-timeout", "10", "-retries", "0"]
            r = process.run(args, timeout=180, cwd=work)
            if not o.check("Engine ran to completion", r.exit_code == 0 and not r.timed_out,
                           f"exit {r.exit_code}, {r.duration_seconds}s" if r.exit_code == 0 else _tail(r)):
                return
            parsed = [f for f in (nuclei.parse_line(line) for line in r.stdout.splitlines()) if f]
            hit = [f for f in parsed if "vista-vaoc-selftest" in (f.template_id or "")]
            o.check("VISTA parsed the self-test match", bool(hit),
                    f"template {hit[0].template_id} matched" if hit else f"{len(parsed)} result(s); output: {r.stdout[-200:] or _tail(r)}")
            o.check("Scanner reached the self-test server", srv.hits > 0, f"{srv.hits} request(s)")
    finally:
        shutil.rmtree(work, ignore_errors=True)
    if o.state == "ready" and not t.get("available"):
        o.state = "degraded"


def _verify_zap(o: Outcome, info: dict) -> None:
    java = (info.get("java") or {}).get("path")
    if not o.check("Java runtime", bool(java), (info.get("java") or {}).get("message")):
        return
    work = _workdir("zap")
    try:
        with SelfTestServer() as srv:
            opts = zap.ZapOptions(mode="baseline", spider_minutes=1, timeout_seconds=600)
            plan = zap.build_plan(srv.url, opts, work.replace("\\", "/"), "report")
            plan_path = os.path.join(work, "plan.yaml")
            with open(plan_path, "w", encoding="utf-8") as fh:
                json.dump(plan, fh)
            r = process.run(zap.build_command(java, o.path, os.path.join(work, "home"), plan_path), timeout=600)
            failures = zap.plan_failures(r.stdout + "\n" + r.stderr_tail)
            if not o.check("Automation plan completed", r.succeeded and not failures,
                           f"{r.duration_seconds}s" if r.succeeded and not failures else "; ".join(failures)[:300] or _tail(r)):
                return
            report = os.path.join(work, "report.json")
            findings = []
            if os.path.exists(report):
                with open(report, encoding="utf-8", errors="replace") as fh:
                    findings = zap.parse_report(fh.read())
            o.check("VISTA parsed passive-scan alerts", bool(findings),
                    f"{len(findings)} alert(s), e.g. {findings[0].title}" if findings else "report missing or empty")
            o.check("Scanner reached the self-test server", srv.hits > 0, f"{srv.hits} request(s)")
    finally:
        shutil.rmtree(work, ignore_errors=True)


def _verify_nikto(o: Outcome, info: dict) -> None:
    work = _workdir("nikto")
    try:
        with SelfTestServer() as srv:
            fmt = "json" if "json" in (info.get("formats") or []) else "csv"
            opts = nikto.NiktoOptions(timeout_seconds=120, request_timeout=5, format=fmt)
            out = os.path.join(work, f"report.{fmt}")
            args = nikto.build_command((info.get("perl") or {}).get("path"), o.path, "127.0.0.1", srv.port, False, opts, out)
            r = process.run(args, timeout=300)
            o.check("Scan ran to completion", r.exit_code is not None and not r.timed_out, f"exit {r.exit_code}" if not r.timed_out else "timed out")
            structured = open(out, encoding="utf-8", errors="replace").read() if os.path.exists(out) else None
            findings, used = nikto.parse_output(structured, fmt, r.stdout)
            o.check("VISTA parsed Nikto output", bool(findings), f"{len(findings)} item(s) via {used}" if findings else _tail(r))
            o.check("Scanner reached the self-test server", srv.hits > 0, f"{srv.hits} request(s)")
    finally:
        shutil.rmtree(work, ignore_errors=True)


def _verify_yara(o: Outcome, info: dict) -> None:
    work = _workdir("yara")
    try:
        token = "vista-" + os.urandom(8).hex()
        rule = os.path.join(work, "selftest.yar")
        pos, neg = os.path.join(work, "positive.bin"), os.path.join(work, "negative.bin")
        with open(rule, "w", encoding="ascii") as fh:
            fh.write(f'rule vista_vaoc_selftest {{ strings: $t = "{token}" condition: $t }}\n')
        with open(pos, "wb") as fh:
            fh.write(b"synthetic sample " + token.encode() + b" end")
        with open(neg, "wb") as fh:
            fh.write(b"synthetic sample without the marker")
        r1 = process.run([o.path, rule, pos], timeout=60)
        if not o.check("Rule compiled and scan ran", r1.exit_code == 0, _tail(r1) if r1.exit_code else None):
            return
        o.check("Matches the positive sample", "vista_vaoc_selftest" in r1.stdout, r1.stdout.strip()[:200] or "no match")
        r2 = process.run([o.path, rule, neg], timeout=60)
        o.check("Does not match the negative sample", r2.exit_code == 0 and "vista_vaoc_selftest" not in r2.stdout,
                r2.stdout.strip()[:200] or None)
    finally:
        shutil.rmtree(work, ignore_errors=True)


def _verify_clamav(o: Outcome, info: dict) -> None:
    # VISTA scans with its own signature copy (see ops.intel). A benign file
    # must scan clean. No malware - not even EICAR - is ever written.
    from . import intel
    sig = intel.clamav_signatures()
    if not sig["available"]:
        o.check("Signature database", False,
                "VISTA has no ClamAV signatures yet - run 'Update signatures' (official ClamAV mirror, no admin rights needed)")
        o.state = "configuration_required"
        return
    o.check("Signature database", True, f"daily v{sig['daily_version']}, {sig['signatures']:,} signatures")
    o.check("Signatures fresh", not sig["stale"],
            f"built {sig['built']} ({sig['age_days']} days ago)", None if not sig["stale"] else "warning")
    work = _workdir("clamav")
    try:
        sample = os.path.join(work, "benign.txt")
        with open(sample, "w", encoding="ascii") as fh:
            fh.write("VISTA ClamAV self-test: harmless text.\n")
        r = process.run([o.path, "--no-summary", f"--database={sig['directory']}", sample], timeout=600)
        o.check("Engine loads signatures and scans", r.exit_code == 0 and "OK" in r.stdout,
                "benign file scanned: OK" if r.exit_code == 0 else _tail(r))
    finally:
        shutil.rmtree(work, ignore_errors=True)


_VERIFIERS = {"nmap": _verify_nmap, "nuclei": _verify_nuclei, "zap": _verify_zap,
              "nikto": _verify_nikto, "yara": _verify_yara, "clamav": _verify_clamav}

# Folders a quarantine would live under, for the Defender lookup.
_QUARANTINE_HINTS = {"nikto": [r"C:\Tools\nikto"], "nuclei": [r"C:\Tools\nuclei"], "nmap": [r"C:\Program Files (x86)\Nmap"],
                     "zap": [r"C:\Program Files\ZAP"], "yara": [], "clamav": [r"C:\Program Files\ClamAV"]}


def _quarantine_folders(tool: str, info: dict) -> list[str]:
    folders = list(_QUARANTINE_HINTS.get(tool, []))
    if info.get("path"):
        folders.append(os.path.dirname(info["path"]))
    if tool == "nikto":
        configured = scan_settings.load()["nikto"].get("script_path")
        if configured:
            folders.append(os.path.dirname(configured))
    return [f for f in folders if f]


def verify(tool: str, defender_items: list[dict] | None = None) -> Outcome:
    if tool not in _VERIFIERS:
        raise KeyError(tool)
    started = time.monotonic()
    found = detect(tool, refresh=True)
    o = Outcome(tool=tool, state="ready", message="", path=found["path"], version=found["version"])
    if not found["installed"]:
        items = defender_items if defender_items is not None else defender.detections()
        hits = defender.matching(items, _quarantine_folders(tool, found["info"]))
        if hits:
            h = hits[0]
            o.state = "unavailable"
            o.message = (f"Quarantined by Microsoft Defender ({h.get('threat_name') or 'threat ' + str(h['threat_id'])}"
                         f"{', ' + h['detected_at'][:19].replace('T', ' ') if h.get('detected_at') else ''}). "
                         "Restoring it is the machine owner's decision: Windows Security -> Protection history. "
                         "VISTA will not bypass antivirus.")
            o.check("Files present", False, "; ".join(h["resources"][:3]))
            o.check("Antivirus quarantine", False, o.message)
        else:
            o.state = "not_installed"
            o.message = found["message"] or f"{LABELS[tool]} was not found"
            o.check("Installed", False, o.message)
        o.duration_seconds = round(time.monotonic() - started, 1)
        return o
    o.check("Executable found", True, found["path"])
    o.check("Reports a version", bool(found["version"]), found["version"], None if found["version"] else "warning")
    try:
        _VERIFIERS[tool](o, found["info"])
    except process.ToolFailed as exc:
        o.check("Process started", False, str(exc))
    except Exception as exc:  # a self-test bug must surface as a failed check, not a crash
        o.check("Self-test", False, f"{type(exc).__name__}: {exc}")
    errors = [c for c in o.checks if not c["ok"] and c["level"] == "error"]
    warnings = [c for c in o.checks if not c["ok"] and c["level"] == "warning"]
    if o.state == "configuration_required":
        o.message = next((c["detail"] for c in errors), "Configuration required")
    elif errors:
        o.state = "failed"
        o.message = f"{errors[0]['name']}: {errors[0]['detail'] or 'failed'}"
    elif warnings or o.state == "degraded":
        o.state = "degraded"
        o.message = f"Works, with warnings: {', '.join(c['name'] for c in warnings)}" if warnings else "Works, with warnings"
    else:
        o.state = "ready"
        o.message = "Functional self-test passed"
    o.duration_seconds = round(time.monotonic() - started, 1)
    return o
