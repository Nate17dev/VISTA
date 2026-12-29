"""Re-tests: does a specific finding still reproduce?

"Fixed" requires positive evidence - the scanner that reported the finding
ran to completion and no longer reports it. Anything that prevents a clean
run (scanner missing, refused destination, timeout, non-zero exit) raises
process.ToolFailed, which the caller records as VERIFY_FAILED.
"""
import json
import os
import re
import shutil
from urllib.parse import urlsplit

from .. import config as app_config
from ..models import Finding, ScanJob, db
from . import folders, logins, nikto, nmap, nuclei, process, project_files, registry, settings as scan_settings, targets, trivy, zap
from .base import ParsedFinding

RETEST_TIMEOUT = 900


def _available(name: str) -> dict:
    info = registry.get(name) or {}
    if not info.get("available"):
        raise process.ToolFailed(f"{name} is not available: {info.get('message') or 'not installed'}")
    return info


def _run(args: list[str], key: str, timeout: int, cwd: str | None = None, env: dict | None = None) -> process.ProcessResult:
    result = process.run(args, key=key, timeout=timeout, cwd=cwd, env=env)
    if result.cancelled:
        raise process.ToolFailed("the re-test was cancelled")
    if result.timed_out:
        raise process.ToolFailed(f"{os.path.basename(args[0])} timed out after {timeout}s")
    if result.exit_code != 0:
        raise process.ToolFailed(f"{os.path.basename(args[0])} exited with code {result.exit_code}")
    return result


def _login(config: dict, target: str) -> logins.Login | None:
    """The login the original scan used, checked to work now. Without it a
    finding behind a sign-in cannot reappear and would read as fixed."""
    if not config.get("login"):
        return None
    try:
        login = logins.for_target(config["login"], target)
        logins.check(login)
    except logins.LoginError as exc:
        raise process.ToolFailed(str(exc)) from None
    return login


def _still_signed_in(login: logins.Login | None) -> None:
    if login:
        try:
            logins.check(login)
        except logins.LoginError as exc:
            raise process.ToolFailed(f"the login stopped working during the re-test: {exc}") from None


def _nuclei_template(finding: Finding) -> str | None:
    if finding.template_id:
        return finding.template_id
    m = re.match(r"^nuclei:([^:]+):", finding.identity_key or "")
    return m.group(1) if m else None


def _nuclei_target(finding: Finding) -> str:
    """What Nuclei was originally given - never the matched URL. Templates
    append their own paths to the target, so re-testing against the matched
    URL (e.g. .../.git/config) would request .../.git/config/.git/config,
    find nothing, and wrongly report the issue as fixed."""
    job = db.session.get(ScanJob, finding.job_id) if finding.job_id else None
    if job and job.scanner == "nuclei":
        return job.target
    if finding.url and finding.url.lower().startswith(("http://", "https://")):
        parts = urlsplit(finding.url)
        return f"{parts.scheme}://{parts.netloc}"
    return finding.scan.requested_target or finding.scan.target


def _zap_job(finding: Finding) -> ScanJob | None:
    job = db.session.get(ScanJob, finding.job_id) if finding.job_id else None
    return job if job and job.scanner == "zap" else None


def _retest_zap(finding: Finding, key: str) -> list[ParsedFinding]:
    """Re-runs ZAP the way the original job ran it. An alert raised by the
    active scan cannot reappear in a passive-only run, so re-testing it that
    way would report a fix that never happened."""
    job = _zap_job(finding)
    if not job:
        # Without the original job VISTA cannot know whether the alert came
        # from the active scan, so any re-run could miss it.
        raise process.ToolFailed("the original ZAP job is not recorded, so it cannot be re-run the same way")
    info = _available("zap")
    config = json.loads(job.config or "{}")
    opts = zap.ZapOptions(**{k: v for k, v in config.items() if k in zap.ZapOptions.__dataclass_fields__})
    login = _login(config, job.target)
    ajax = (info.get("ajax_spider") or {}) if opts.ajax_spider else {}
    if opts.ajax_spider and not ajax.get("available"):
        raise process.ToolFailed(ajax.get("message") or "the AJAX spider is unavailable on this machine")
    folder = os.path.join(str(app_config.VISTA_HOME / "temp"), f"zap-{key}")
    os.makedirs(folder, exist_ok=True)
    try:
        plan = zap.build_plan(job.target, opts, folder.replace("\\", "/"), "report", ajax_browser=ajax.get("browser"))
        plan_path = os.path.join(folder, "plan.yaml")
        with open(plan_path, "w", encoding="utf-8") as fh:
            json.dump(plan, fh)
        args = zap.build_command((info.get("java") or {}).get("path"), info["path"], os.path.join(folder, "home"), plan_path,
                                 browser=ajax.get("browser"), driver=ajax.get("driver"))
        _run(args, key, opts.timeout_seconds, cwd=os.path.dirname(info["path"]), env=zap.process_env(dict(os.environ), login))
        _still_signed_in(login)
        report = os.path.join(folder, "report.json")
        if not os.path.exists(report):
            raise process.ToolFailed("ZAP finished without writing a report")
        with open(report, encoding="utf-8", errors="replace") as fh:
            try:
                return zap.parse_report(login.scrub(fh.read()) if login else fh.read())
            except ValueError as exc:
                raise process.ToolFailed(f"the ZAP report could not be read: {exc}") from None
    finally:
        shutil.rmtree(folder, ignore_errors=True)


def _retest_trivy(finding: Finding, key: str) -> list[ParsedFinding]:
    job = db.session.get(ScanJob, finding.job_id) if finding.job_id else None
    asset = finding.scan.asset
    if not job or not asset or asset.kind != folders.KIND or asset.host != job.target:
        raise process.ToolFailed("the original folder scan is not recorded, so it cannot be re-run")
    try:
        folder = folders.check(job.target)
    except targets.InvalidTarget as exc:
        raise process.ToolFailed(f"folder refused: {exc}") from None
    info = _available("trivy")
    config = json.loads(job.config or "{}")
    opts = trivy.TrivyOptions(**{k: v for k, v in config.items() if k in trivy.TrivyOptions.__dataclass_fields__})
    run_dir = os.path.join(str(app_config.VISTA_HOME / "temp"), f"trivy-{key}")
    os.makedirs(run_dir, exist_ok=True)
    check = trivy.check_for(finding.identity_key)
    # the file is last in the key; a Maven package name contains a colon itself
    file = finding.identity_key.rsplit(":", 1)[-1]
    installed = trivy.installed_part(file) if check == "vuln" else None
    cache = str(app_config.VISTA_HOME / "trivy-cache")
    if installed and not os.path.isdir(os.path.join(folder, *installed.split("/"))):
        raise process.ToolFailed(f"{installed} is not there any more, so the fix cannot be confirmed. Install the packages, or scan the folder again")
    try:
        out = os.path.join(run_dir, "report.json")
        project_files.write_rules(run_dir)
        _run(trivy.build_installed_command(info["path"], os.path.join(folder, *installed.split("/")), out, cache, opts) if installed
             else trivy.build_command(info["path"], folder, run_dir, cache, opts, only=check), key,
             opts.timeout_seconds + 60, cwd=run_dir, env=trivy.process_env(dict(os.environ)))
        try:
            with open(out, encoding="utf-8", errors="replace") as fh:
                report = trivy.parse_report(fh.read(), job.target, installed_in=installed)
        except (OSError, ValueError) as exc:
            raise process.ToolFailed(f"the Trivy report could not be read ({type(exc).__name__})") from None
    finally:
        shutil.rmtree(run_dir, ignore_errors=True)
    if still_detected(finding, report.findings):
        return report.findings
    if check == "secret":        # Trivy lists only the files that have one, so look at the file itself
        path = os.path.join(folder, *file.split("/"))
        if os.path.exists(path):
            try:
                with open(path, "rb") as fh:
                    fh.read(1)
            except OSError:
                raise process.ToolFailed(f"{file} could not be read, so the fix cannot be confirmed") from None
        else:
            rule = finding.identity_key.rsplit(":", 1)[0] + ":"
            moved = next((f.identity_key[len(rule):] for f in report.findings if f.identity_key.startswith(rule)), None)
            if moved:
                raise process.ToolFailed(f"{file} is gone, but the same kind of secret is in {moved}. Scan the folder again to see what is left")
    elif file not in (report.setup_files if check == "misconfig" else report.files):
        why = "missing, or no longer a setup file" if check == "misconfig" else "missing, or without exact versions"
        raise process.ToolFailed(f"Trivy did not check {file} this time ({why}), so the fix cannot be confirmed")
    return report.findings


def retest(finding: Finding, scanner: str) -> list[ParsedFinding] | None:
    """What `scanner` reports now for this finding's target, or None if the
    scanner cannot re-test (unknown source)."""
    if scanner == "trivy":
        return _retest_trivy(finding, f"verify-{finding.id}")
    if scanner not in ("nuclei", "nikto", "nmap", "zap"):
        return None
    cfg = scan_settings.load()
    host = finding.scan.target
    if scanner == "nuclei":
        raw = _nuclei_target(finding)
    elif scanner == "zap":
        job = _zap_job(finding)
        raw = job.target if job else (finding.scan.requested_target or host)
    else:
        raw = host
    try:
        target = targets.parse_target(raw)
        targets.check_destination(target, cfg["security"]["lab_targets"])
    except targets.InvalidTarget as exc:
        raise process.ToolFailed(f"destination refused: {exc}") from None
    key = f"verify-{finding.id}"

    if scanner == "zap":
        return _retest_zap(finding, key)

    if scanner == "nuclei":
        info = _available("nuclei")
        template = _nuclei_template(finding)
        if not template:
            raise process.ToolFailed("this finding has no Nuclei template id to re-test")
        opts = nuclei.NucleiOptions(severities=list(scan_settings.SEVERITIES), rate_limit=cfg["scans"]["nuclei_rate_limit"])
        job = db.session.get(ScanJob, finding.job_id) if finding.job_id else None
        login = _login(json.loads(job.config or "{}") if job else {}, target.for_scanner())
        login_file = logins.write_nuclei_file(login, key) if login else None
        try:
            args = nuclei.build_command(info["path"], target.for_scanner(), opts, None, template_id=template, login_file=login_file)
            result = _run(args, key, RETEST_TIMEOUT)
        except nuclei.OptionError as exc:
            raise process.ToolFailed(str(exc)) from None
        finally:
            logins.remove_file(login_file)
        _still_signed_in(login)
        skipped = nuclei.unresponsive_hosts(result.stderr_tail)
        if skipped:
            # No findings from a host Nuclei gave up on is not evidence of a fix.
            raise process.ToolFailed(f"the target stopped responding during the re-test ({', '.join(skipped)})")
        stats = nuclei.last_stats(result.stderr_tail)
        if stats and stats.get("errors"):
            # A failed request cannot show the issue - so it cannot show it is gone either.
            raise process.ToolFailed(f"{stats['errors']} of {stats['requests']} re-test requests failed; "
                                     "the result would not be reliable")
        found, _ = nuclei.parse_output(login.scrub(result.stdout) if login else result.stdout)
        return found

    if scanner == "nikto":
        info = _available("nikto")
        port = finding.port or cfg["nikto"]["default_port"]
        opts = nikto.NiktoOptions(format=(info.get("formats") or ["csv"])[0], timeout_seconds=cfg["nikto"]["timeout_seconds"])
        folder = app_config.VISTA_HOME / "temp"
        folder.mkdir(parents=True, exist_ok=True)
        out = str(folder / f"nikto-{key}.{opts.format}")
        args = nikto.build_command((info.get("perl") or {}).get("path"), info["path"], host, port,
                                   True if port == 443 else None, opts, out)
        try:
            result = _run(args, key, opts.timeout_seconds + 120, cwd=os.path.dirname(info["path"]))
            structured = open(out, encoding="utf-8", errors="replace").read() if os.path.exists(out) else None
        finally:
            if os.path.exists(out):
                os.remove(out)
        found, _ = nikto.parse_output(structured, opts.format, result.stdout)
        return found

    info = _available("nmap")
    script = nmap.script_of(finding.identity_key)
    out = _run(nmap.build_retest_command(info["path"], host, finding.port, finding.protocol, script) if finding.port or script
               else nmap.build_command(info["path"], host), key, RETEST_TIMEOUT).stdout
    ports = nmap.parse_ports(out)
    if script and not ports:   # the check never ran, which is not the same as passing it
        raise process.ToolFailed("the port did not answer, so the check could not run and the fix cannot be confirmed")
    return nmap.exposure_findings(ports, host) + nmap.check_findings(out, host)


def still_detected(finding: Finding, results: list[ParsedFinding]) -> bool:
    return any(r.identity_key == finding.identity_key or (finding.fingerprint and r.fingerprint == finding.fingerprint)
               for r in results)
