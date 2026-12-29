"""Scan sessions and jobs: submission, execution, cancellation, recovery.

A session (models.Scan) is one target, one recorded permission, and one job
(models.ScanJob) per selected scanner. Jobs run in background threads, at
most `scans.max_concurrent` at a time; each has its own process, output and
result, keyed by its own id, so concurrent scans never share output.

Before a job starts, authorization and the destination policy are checked
again. A job ends in exactly one terminal state: completed, failed,
cancelled or timed_out. A non-zero exit is never reported as completed.
"""
import json
import logging
import os
import shutil
import threading
import time

from flask import current_app

from .. import audit, decisions, notify
from .. import config as app_config
from ..cvss import assess
from ..models import JOB_ACTIVE, Diagnosis, Finding, Scan, ScanJob, db, utcnow
from . import correlate, coverage_alerts, delta, discovery, folders, logins, nikto, nmap, nuclei, process, project_files, registry, settings as scan_settings, soft404, targets, testssl, trivy, zap
from .base import ParsedFinding
from .diagnoses import generate_diagnosis

log = logging.getLogger(__name__)

SCANNERS = ("nuclei", "nikto", "nmap", "zap", "testssl", "trivy")
FOLDER_SCANNERS = ("trivy",)   # these take a project folder, all others a network target
# What runs when a request names no scanners. ZAP and testssl are opt-in:
# ZAP's spider and passive scan take minutes (and its active mode sends attack
# payloads), and testssl needs its own binary, which is not always installed.
DEFAULT_SCANNERS = ("nuclei", "nikto", "nmap")
SEVERITY_WEIGHT = {"critical": 40, "high": 25, "medium": 10, "low": 4, "info": 1, "unclassified": 1}
MAX_STRUCTURED_BYTES = 50 * 1024 * 1024
MAX_SHARED_URLS = 5000   # URLs ZAP hands to Nuclei in the same session
# Nuclei's second pass: the paths discovery and ZAP found, tested only with
# the path-oriented templates. The full template set on every path would be
# hundreds of thousands of requests.
PATH_PASS_CATEGORIES = ("exposure", "misconfiguration")
PATH_PASS_MAX_URLS = 15

_slots = threading.Condition()
_active = [0]
_finalize_lock = threading.Lock()


class SubmissionError(ValueError):
    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


# ── submission ───────────────────────────────────────────────────────
def prepare(payload: dict, asset_lookup) -> dict:
    """Validates a scan request. Returns everything needed to create the
    session, or raises SubmissionError. `asset_lookup(asset_id, host)`
    returns the registered asset or None."""
    raw_target = payload.get("target")
    asset = asset_lookup(payload.get("asset_id"), None) if payload.get("asset_id") else None
    if raw_target is None and asset is not None:
        raw_target = asset.host
    folder = asset is not None and asset.kind == folders.KIND
    if folder and raw_target not in (None, asset.host):
        raise SubmissionError("a project folder is scanned as a whole; leave the target empty")
    try:
        target = folders.FolderTarget(asset.host) if folder else targets.parse_target(raw_target)
    except targets.InvalidTarget as exc:
        raise SubmissionError(str(exc)) from None
    if asset is None:
        asset = asset_lookup(None, target.host)
    if asset is None:
        raise SubmissionError("target is not a registered asset; register and authorize it first", 403)
    if target.host != asset.host:
        raise SubmissionError(f"the target host {target.host} does not match the selected asset {asset.host}")
    if not asset.authorized:
        raise SubmissionError("asset is not authorized for scanning", 403)
    if payload.get("confirm_authorized") is not True:
        raise SubmissionError("confirm that you have permission to scan this target (confirm_authorized: true)")

    cfg = scan_settings.load()
    try:
        if folder:
            folders.check(asset.host)
            resolved = []
        else:
            resolved = targets.check_destination(target, cfg["security"]["lab_targets"])
    except folders.FolderMissing as exc:
        raise SubmissionError(str(exc), 409) from None
    except targets.InvalidTarget as exc:
        raise SubmissionError(str(exc), 403) from None

    scanners = payload.get("scanners")
    if scanners is None:
        scanners = [s for s in (FOLDER_SCANNERS if folder else DEFAULT_SCANNERS) if (registry.get(s) or {}).get("available")]
    if not isinstance(scanners, list) or not scanners or any(s not in SCANNERS for s in scanners):
        raise SubmissionError(f"scanners must be a non-empty list from {list(SCANNERS)}")
    scanners = [s for s in SCANNERS if s in scanners]
    if any((s in FOLDER_SCANNERS) != folder for s in scanners):
        raise SubmissionError(f"a project folder can only be scanned with {', '.join(FOLDER_SCANNERS)}" if folder else
                              f"{', '.join(FOLDER_SCANNERS)} scans project folders, not hosts; register the folder as an asset")

    options = payload.get("options") or {}
    if not isinstance(options, dict) or set(options) - set(SCANNERS):
        raise SubmissionError("options must be an object keyed by scanner name")

    jobs = []
    for name in scanners:
        info = registry.get(name) or {}
        if not info.get("available"):
            raise SubmissionError(f"{info.get('label', name)} is unavailable: {info.get('message') or 'not installed'}", 409)
        try:
            jobs.append(_job_spec(name, target, options.get(name), cfg, info))
        except (nuclei.OptionError, nikto.OptionError, zap.OptionError, testssl.OptionError,
                trivy.OptionError, nmap.OptionError, logins.LoginError) as exc:
            raise SubmissionError(str(exc)) from None
    return {"asset": asset, "target": target, "resolved": resolved, "jobs": jobs}


def _job_spec(name: str, target: targets.Target, raw_options, cfg: dict, info: dict) -> dict:
    if name == "nuclei":
        opts = nuclei.parse_options(raw_options, cfg)
        nuclei.template_paths(opts, (info.get("templates") or {}).get("directory"))  # validates categories now
        if opts.login:
            logins.for_target(opts.login, target.for_scanner())
        return {"scanner": "nuclei", "target": target.for_scanner(), "config": opts.to_dict()}
    if name == "nikto":
        opts = nikto.parse_options(raw_options, cfg, info.get("formats") or ["csv"])
        port = opts.port or target.effective_port or cfg["nikto"]["default_port"]
        use_ssl = {"force": True, "disable": False}.get(opts.ssl, True if target.scheme == "https" else (False if target.scheme == "http" else None))
        config = {**opts.to_dict(), "port": port, "use_ssl": use_ssl}
        return {"scanner": "nikto", "target": target.host, "config": config}
    if name == "testssl":
        opts = testssl.parse_options(raw_options, cfg)
        port = opts.port or target.effective_port or cfg["testssl"]["default_port"]
        return {"scanner": "testssl", "target": target.host, "config": {**opts.to_dict(), "port": port}}
    if name == "trivy":
        return {"scanner": "trivy", "target": target.host, "config": trivy.parse_options(raw_options, cfg).to_dict()}
    if name == "zap":
        opts = zap.parse_options(raw_options, cfg)
        ajax = info.get("ajax_spider") or {}
        if opts.ajax_spider and not ajax.get("available"):
            raise SubmissionError(ajax.get("message") or "the AJAX spider is unavailable on this machine", 409)
        if opts.login:
            logins.for_target(opts.login, zap.target_url(target))
        return {"scanner": "zap", "target": zap.target_url(target), "config": opts.to_dict()}
    return {"scanner": "nmap", "target": target.host, "config": nmap.parse_options(raw_options, cfg).to_dict()}


def create_session(prepared: dict, requested: str | None, actor: str | None, schedule=None) -> Scan:
    """`schedule` (a ScanSchedule) marks a scan its schedule started: the
    scan records the schedule and the standing permission behind it."""
    asset, target = prepared["asset"], prepared["target"]
    active = (ScanJob.query.join(Scan).filter(Scan.asset_id == asset.id, ScanJob.status.in_(JOB_ACTIVE)).all())
    clash = sorted({j.scanner for j in active} & {spec["scanner"] for spec in prepared["jobs"]})
    if clash:
        raise SubmissionError(f"{', '.join(clash)} is already scanning {asset.host}; wait for it or cancel it", 409)
    confirmed_by, confirmed_at, permission = actor, utcnow(), f"permission confirmed by {actor or 'operator'}"
    if schedule is not None:
        when = schedule.confirmed_at.strftime("%d %b %Y") if schedule.confirmed_at else "an unknown date"
        confirmed_by = f"schedule “{schedule.name}” (confirmed by {schedule.confirmed_by or 'operator'} on {when})"[:120]
        confirmed_at = schedule.confirmed_at or confirmed_at
        permission = (f"started by schedule “{schedule.name}”; standing permission confirmed by "
                      f"{schedule.confirmed_by or 'operator'} on {when}")
    scan = Scan(asset_id=asset.id, target=asset.host, requested_target=(requested or target.for_scanner())[:2048],
                status="pending", confirmed_by=confirmed_by, confirmed_at=confirmed_at,
                resolved_ips=",".join(prepared["resolved"])[:500], schedule_id=schedule.id if schedule is not None else None)
    db.session.add(scan)
    db.session.flush()
    for spec in prepared["jobs"]:
        db.session.add(ScanJob(scan_id=scan.id, scanner=spec["scanner"], target=spec["target"],
                               config=json.dumps(spec["config"]), requested_by=actor))
    used = sorted({spec["config"]["login"] for spec in prepared["jobs"] if spec["config"].get("login")})
    signed_in = f", signed in with {' and '.join(f'“{n}”' for n in used)}" if used else ""
    audit.record("scan", "started",
                 f"Scan of {target.for_scanner()} started with {', '.join(s['scanner'] for s in prepared['jobs'])}{signed_in}; "
                 f"{permission} (authorization {asset.authorization_ref})",
                 ref_type="scan", ref_id=scan.id, actor=actor)
    db.session.commit()
    return scan


def start(app, scan: Scan) -> None:
    has_zap = any(j.scanner == "zap" for j in scan.jobs)
    for job in scan.jobs:
        after_zap = has_zap and job.scanner == "nuclei"
        threading.Thread(target=_worker, args=(app, job.id, after_zap), name=f"scan-job-{job.id[:8]}",
                         daemon=True).start()


# ── execution ────────────────────────────────────────────────────────
def _acquire(job_id: str) -> bool:
    """Waits for a free slot. False if the job was cancelled while queued."""
    with _slots:
        while True:
            if process.is_cancelled(job_id):
                return False
            if _active[0] < scan_settings.load()["scans"]["max_concurrent"]:
                _active[0] += 1
                return True
            _slots.wait(timeout=1.0)


def _release() -> None:
    with _slots:
        _active[0] = max(0, _active[0] - 1)
        _slots.notify_all()


def _scan_dir(scan_id: str) -> str:
    """Files shared between the jobs of one session (ZAP's URLs for Nuclei)."""
    return os.path.join(str(app_config.VISTA_HOME / "temp"), f"scan-{scan_id}")


def _wait_for_zap(app, job_id: str) -> None:
    """A Nuclei job in a session that also runs ZAP starts once ZAP has ended,
    so it can test the URLs ZAP found. It holds no slot while it waits, so it
    can never block ZAP from starting."""
    while not process.is_cancelled(job_id):
        with app.app_context():
            job = db.session.get(ScanJob, job_id)
            if not job or job.scanner != "nuclei":
                return
            zap_jobs = [j for j in job.scan.jobs if j.scanner == "zap"]
            if not zap_jobs or all(j.status not in JOB_ACTIVE for j in zap_jobs):
                return
        time.sleep(2)


def _worker(app, job_id: str, after_zap: bool = False) -> None:
    if after_zap:
        _wait_for_zap(app, job_id)
    got_slot = _acquire(job_id)
    try:
        if got_slot:
            _execute(app, job_id)
        else:
            with app.app_context():
                job = db.session.get(ScanJob, job_id)
                if job and job.status in JOB_ACTIVE:
                    _finish(job, "cancelled", error=None)
    except Exception:
        log.exception("scan job %s crashed", job_id)
        with app.app_context():
            db.session.rollback()
            job = db.session.get(ScanJob, job_id)
            if job and job.status in JOB_ACTIVE:
                _finish(job, "failed", error="unexpected error while running the scanner - see backend.log")
    finally:
        if got_slot:
            _release()
        process.forget(job_id)
        with app.app_context():
            job = db.session.get(ScanJob, job_id)
            if job:
                finalize_session(job.scan_id)


def _check_installed(info: dict, folder: str, host: str, run_dir: str, opts, key: str, deadline: float) -> tuple[list[trivy.Report], bool]:
    """(reports, cancelled) for the node_modules folders whose package.json has
    no lock file. One that cannot be checked is left out here, so the warning
    still names it."""
    try:
        with open(os.path.join(run_dir, "report.json"), encoding="utf-8", errors="replace") as fh:
            files = trivy.parse_report(fh.read(), folder).files
    except (OSError, ValueError):
        return [], False   # the job itself reports this
    reports = []
    for n, rel in enumerate(trivy.installed_folders(folder, files)):
        remaining = deadline - time.monotonic()
        if remaining < 10:
            break
        output = os.path.join(run_dir, f"installed-{n}.json")
        try:
            result = process.run(trivy.build_installed_command(info["path"], os.path.join(folder, *rel.split("/")), output,
                                                               str(app_config.VISTA_HOME / "trivy-cache"), opts),
                                 key=key, timeout=remaining, cwd=run_dir, env=trivy.process_env(dict(os.environ)))
            if result.cancelled:
                return reports, True
            if result.timed_out or result.exit_code or os.path.getsize(output) > MAX_STRUCTURED_BYTES:
                continue
            with open(output, encoding="utf-8", errors="replace") as fh:
                reports.append(trivy.parse_report(fh.read(), host, installed_in=rel))
        except (process.ToolFailed, OSError, ValueError) as exc:
            log.warning("job %s: installed packages were not checked (%s)", key, type(exc).__name__)
    return reports, False


def _finish(job: ScanJob, status: str, error: str | None) -> None:
    job.status = status
    job.error = error[:1000] if error else None
    job.finished_at = job.finished_at or utcnow()
    label = {"completed": "completed", "failed": "failed", "cancelled": "was cancelled", "timed_out": "timed out"}[status]
    level = {"completed": "info", "cancelled": "warning"}.get(status, "error")
    message = f"{job.scanner} scan of {job.target} {label}"
    if status == "completed":
        message += f": {job.findings_count or 0} findings"
    elif error:
        message += f": {error}"
    audit.record("scan", f"job_{status}", message, ref_type="scan", ref_id=job.scan_id, actor=job.requested_by, level=level)
    db.session.commit()


class FindingSink:
    """Stores findings as a scanner reports them, in small batches, from
    whichever thread is reading its output."""

    def __init__(self, app, job_id: str, scan_id: str):
        self.app, self.job_id, self.scan_id = app, job_id, scan_id
        self._lock = threading.Lock()
        self._buffer: list[ParsedFinding] = []
        self._seen: set[str] = set()
        self._last = time.monotonic()
        self.stored = 0

    def add(self, finding: ParsedFinding | None) -> None:
        if finding is None:
            return
        with self._lock:
            if finding.fingerprint in self._seen:
                return
            self._seen.add(finding.fingerprint)
            self._buffer.append(finding)
            due = len(self._buffer) >= 10 or time.monotonic() - self._last > 2
        if due:
            self.flush()

    def flush(self) -> None:
        with self._lock:
            batch, self._buffer = self._buffer, []
            self._last = time.monotonic()
            if not batch:
                return
            with self.app.app_context():
                try:
                    for pf in batch:
                        _store(pf, self.scan_id, self.job_id)
                    job = db.session.get(ScanJob, self.job_id)
                    self.stored += len(batch)
                    job.findings_count = self.stored
                    db.session.commit()
                except Exception:
                    db.session.rollback()
                    log.exception("could not store %d findings for job %s", len(batch), self.job_id)
                    raise


def _store(pf: ParsedFinding, scan_id: str, job_id: str) -> None:
    cv = assess(pf.cvss_vector, pf.cvss_score)
    finding = Finding(
        scan_id=scan_id, job_id=job_id, identity_key=pf.identity_key[:512], fingerprint=pf.fingerprint,
        scanner=pf.scanner, sources=pf.scanner, title=pf.title[:255], severity=pf.severity, port=pf.port,
        service=pf.service, description=pf.description or "", host=pf.host, ip=pf.ip, protocol=pf.protocol,
        url=(pf.url or None) and pf.url[:2048], method=pf.method, template_id=pf.template_id,
        matcher_name=pf.matcher_name, scanner_ref=pf.scanner_ref,
        cve_ids=json.dumps(pf.cve_ids) if pf.cve_ids else None, cwe_ids=json.dumps(pf.cwe_ids) if pf.cwe_ids else None,
        references=json.dumps(pf.references) if pf.references else None, tags=json.dumps(pf.tags) if pf.tags else None,
        extracted=json.dumps(pf.extracted) if pf.extracted else None, evidence=pf.evidence,
        cvss_score=cv["score"], cvss_vector=cv["vector"], cvss_version=cv["version"], cvss_verified=cv["verified"],
        cvss_note=cv["note"], cvss_source="scanner" if cv["score"] is not None or cv["vector"] else None,
    )
    db.session.add(finding)
    db.session.flush()
    diag = generate_diagnosis({"title": pf.title, "sources": [pf.scanner], "port": pf.port,
                               "severity": pf.severity if pf.severity != "unclassified" else "info"})
    if pf.remediation:   # the port-based wording does not fit a finding that knows its own fix
        diag = {"text": (pf.description or pf.title).split("\n")[0], "remediation": pf.remediation}
    db.session.add(Diagnosis(finding_id=finding.id, text=diag["text"], remediation=diag["remediation"]))


class ProgressRecorder:
    """Keeps the scanner's own statistics and stores them every few seconds
    (not on every line) so the console can show real progress."""

    def __init__(self, app, job_id: str):
        self.app, self.job_id = app, job_id
        self.latest: dict | None = None
        self._saved = 0.0

    def update(self, stats: dict) -> None:
        self.latest = stats
        if time.monotonic() - self._saved < 3:
            return
        self._saved = time.monotonic()
        with self.app.app_context():
            try:
                job = db.session.get(ScanJob, self.job_id)
                job.progress = json.dumps(stats)
                db.session.commit()
            except Exception:
                db.session.rollback()
                log.warning("could not store progress for job %s", self.job_id)


def _temp_path(job_id: str, ext: str, prefix: str = "nikto") -> str:
    folder = app_config.VISTA_HOME / "temp"
    folder.mkdir(parents=True, exist_ok=True)
    return str(folder / f"{prefix}-{job_id}.{ext}")


def _read_shared_urls(scan_id: str) -> list[str]:
    path = os.path.join(_scan_dir(scan_id), "zap-urls.txt")
    try:
        with open(path, encoding="utf-8", errors="replace") as fh:
            return [line.strip() for line in fh.read(8 * 1024 * 1024).splitlines()[:MAX_SHARED_URLS] if line.strip()]
    except OSError:
        return []


def _share_zap_urls(scan_id: str, target: str, export_file: str) -> int:
    """Keeps the same-origin URLs from ZAP's export for the session's Nuclei job."""
    origin = discovery.origin_of(target)
    if not origin or not os.path.exists(export_file) or os.path.getsize(export_file) > MAX_STRUCTURED_BYTES:
        return 0
    with open(export_file, encoding="utf-8", errors="replace") as fh:
        urls = list(dict.fromkeys(u for u in (discovery.same_origin(line.strip(), origin) for line in fh) if u))
    urls = urls[:MAX_SHARED_URLS]
    os.makedirs(_scan_dir(scan_id), exist_ok=True)
    with open(os.path.join(_scan_dir(scan_id), "zap-urls.txt"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(urls) + ("\n" if urls else ""))
    return len(urls)


def _execute(app, job_id: str) -> None:
    with app.app_context():
        job = db.session.get(ScanJob, job_id)
        if not job or job.status != "queued":
            return
        job.status, job.started_at = "initializing", utcnow()
        db.session.commit()
        host = job.target
        scanner = job.scanner   # plain values only past this context: ORM objects detach

        scan = job.scan
        asset = scan.asset
        if not asset or not asset.authorized:
            return _finish(job, "failed", "the asset is no longer authorized for scanning")
        cfg = scan_settings.load()
        try:
            if job.scanner in FOLDER_SCANNERS:
                if asset.kind != folders.KIND or job.target != asset.host:
                    raise folders.FolderRefused("the target is not the registered folder")
                folder_path = folders.check(job.target)   # again: the folder may have been replaced
            else:
                target = targets.parse_target(job.target)
                targets.check_destination(target, cfg["security"]["lab_targets"])  # again: DNS may have changed
        except targets.InvalidTarget as exc:
            return _finish(job, "failed", f"destination refused at start: {exc}")
        info = registry.get(job.scanner) or {}
        if not info.get("available"):
            return _finish(job, "failed", f"{job.scanner} is unavailable: {info.get('message') or 'not installed'}")
        job.scanner_version = info.get("version")
        config = json.loads(job.config or "{}")
        sink = FindingSink(app, job.id, scan.id)
        login = login_file = None
        if config.get("login"):
            try:
                login = logins.for_target(config["login"], job.target)
                logins.check(login)
            except logins.LoginError as exc:
                return _finish(job, "failed", f"not started: {exc}")
        # Everything a scanner reports passes through here before it is parsed or stored.
        scrub = login.scrub if login else str

        if job.scanner == "nuclei":
            opts = nuclei.NucleiOptions(**{k: v for k, v in config.items() if k in nuclei.NucleiOptions.__dataclass_fields__})
            target_list, discovered = None, None
            if discovery.origin_of(job.target):
                found = discovery.discover(job.target)
                shared = _read_shared_urls(scan.id)
                urls = found.seeds + shared
                if login:
                    urls = [u for u in urls if logins.allowed(u)]
                bases = discovery.nuclei_bases(job.target, urls)
                discovered = {**found.summary(), "zap_urls": len(shared), "nuclei_targets": len(bases)}
                extra = bases[1:PATH_PASS_MAX_URLS + 1]
                path_cats = [c for c in PATH_PASS_CATEGORIES if not opts.categories or c in opts.categories]
                discovered["nuclei_targets"] = 1 + (len(extra) if path_cats else 0)
                if extra and path_cats:
                    target_list = _temp_path(job.id, "txt", prefix="nuclei-targets")
                    with open(target_list, "w", encoding="utf-8") as fh:
                        fh.write("\n".join(extra) + "\n")
            templates_dir = (info.get("templates") or {}).get("directory")
            path_args = None
            try:
                if login:
                    login_file = logins.write_nuclei_file(login, job.id)
                # Pass 1: the target with everything selected, as always.
                args = nuclei.build_command(info["path"], job.target, opts, templates_dir, login_file=login_file)
                # Pass 2: the discovered paths, path-oriented templates only.
                if target_list:
                    path_opts = nuclei.NucleiOptions(**{**opts.to_dict(), "categories": path_cats})
                    path_args = nuclei.build_command(info["path"], job.target, path_opts, templates_dir,
                                                     target_list=target_list, login_file=login_file)
            except (nuclei.OptionError, OSError) as exc:
                if target_list:
                    os.remove(target_list)
                logins.remove_file(login_file)
                return _finish(job, "failed", str(exc))
            timeout = opts.timeout_seconds
            stats = nuclei.ParseStats()
            on_line = lambda line: sink.add(nuclei.parse_line(scrub(line), stats))  # noqa: E731
            job.parser = "jsonl"
        elif job.scanner == "nikto":
            discovered = None
            opts = nikto.NiktoOptions(**{k: v for k, v in config.items() if k in nikto.NiktoOptions.__dataclass_fields__})
            output_file = _temp_path(job.id, opts.format)
            args = nikto.build_command((info.get("perl") or {}).get("path"), info["path"], job.target, config["port"],
                                       config.get("use_ssl"), opts, output_file)
            timeout = opts.timeout_seconds + 120   # Nikto enforces -maxtime itself; this is the backstop
            live = [0]

            def on_line(line):  # live count only; stored findings come from the structured file
                if nikto.parse_text_line(line):
                    live[0] += 1
            stats = None
        elif job.scanner == "testssl":
            discovered = None
            opts = testssl.TestsslOptions(**{k: v for k, v in config.items() if k in testssl.TestsslOptions.__dataclass_fields__})
            output_file = _temp_path(job.id, "json", prefix="testssl")
            args = testssl.build_command((info.get("bash") or {}).get("path"), info["path"], job.target,
                                         config["port"], output_file, opts)
            timeout = opts.timeout_seconds + 120   # testssl has no single time cap; this is the backstop
            on_line = None   # findings come from the structured JSON file written at the end
            stats = None
            job.parser = "json"
        elif job.scanner == "trivy":
            discovered = None
            opts = trivy.TrivyOptions(**{k: v for k, v in config.items() if k in trivy.TrivyOptions.__dataclass_fields__})
            run_dir = os.path.join(str(app_config.VISTA_HOME / "temp"), f"trivy-{job.id}")   # empty: see trivy.py
            os.makedirs(run_dir, exist_ok=True)
            output_file = os.path.join(run_dir, "report.json")
            project_files.write_rules(run_dir)
            args = trivy.build_command(info["path"], folder_path, run_dir, str(app_config.VISTA_HOME / "trivy-cache"), opts)
            timeout = opts.timeout_seconds + 60   # Trivy enforces its own limit; this is the backstop
            on_line, stats = None, None
            job.parser = "json"
        elif job.scanner == "zap":
            opts = zap.ZapOptions(**{k: v for k, v in config.items() if k in zap.ZapOptions.__dataclass_fields__})
            java = (info.get("java") or {}).get("path")
            ajax = (info.get("ajax_spider") or {}) if opts.ajax_spider else {}
            if opts.ajax_spider and not ajax.get("available"):
                return _finish(job, "failed", ajax.get("message") or "the AJAX spider is unavailable on this machine")
            zap_dir = os.path.join(str(app_config.VISTA_HOME / "temp"), f"zap-{job.id}")
            os.makedirs(zap_dir, exist_ok=True)
            found = discovery.discover(job.target)
            if login:
                found.seeds = [u for u in found.seeds if logins.allowed(u)]
                if found.openapi_doc is not None:
                    found.openapi_doc = logins.safe_openapi(found.openapi_doc, active=opts.mode == "active")
            discovered = found.summary()
            openapi_file = None
            if found.openapi_doc is not None:
                openapi_file = os.path.join(zap_dir, "openapi.json").replace("\\", "/")
                with open(openapi_file, "w", encoding="utf-8") as fh:
                    json.dump(found.openapi_doc, fh)
            share = any(j.scanner == "nuclei" for j in scan.jobs)
            urls_file = os.path.join(zap_dir, "urls.txt").replace("\\", "/") if share else None
            plan = zap.build_plan(job.target, opts, zap_dir.replace("\\", "/"), "report", seeds=found.seeds,
                                  openapi_file=openapi_file, urls_file=urls_file, ajax_browser=ajax.get("browser"))
            plan_path = os.path.join(zap_dir, "plan.yaml")
            with open(plan_path, "w", encoding="utf-8") as fh:
                json.dump(plan, fh)   # JSON is valid YAML
            output_file = os.path.join(zap_dir, "report.json")
            args = zap.build_command(java, info["path"], os.path.join(zap_dir, "home"), plan_path,
                                     browser=ajax.get("browser"), driver=ajax.get("driver"))
            # The plan's own limits stop ZAP; this is the backstop.
            timeout = opts.timeout_seconds
            zap_progress = zap.Progress(plan)

            def on_line(line):
                stats_now = zap_progress.line(line)
                if stats_now:
                    progress.update(stats_now)
            stats = None
            job.parser = "json"
        else:
            discovered = None
            deep = config.get("depth") == "deep"
            args = (nmap.build_deep_command if deep else nmap.build_command)(info["path"], job.target)
            timeout = config.get("timeout_seconds", 1800)

            def on_line(line):
                stats_now = nmap.progress(line)
                if stats_now:
                    progress.update(stats_now)
            stats = None
            job.parser = "text"

        job.status = "running"
        if scan.status == "pending":
            scan.status = "running"
        db.session.commit()
        log.info("job %s: %s started against %s", job.id, job.scanner, job.target)

    stderr_lines: list[str] = []
    progress = ProgressRecorder(app, job_id)

    def on_stderr(line: str) -> None:
        line = scrub(line)
        stats = nuclei.parse_stats(line)
        if stats:
            progress.update(stats)
        elif len(stderr_lines) < 5000:
            stderr_lines.append(line)

    try:
        began = time.monotonic()
        result = process.run(args, key=job_id, timeout=timeout, on_line=on_line,
                             on_stderr=on_stderr if scanner == "nuclei" else None,
                             capture=scanner != "nuclei",
                             cwd=(run_dir if scanner == "trivy" else
                                  os.path.dirname(info["path"]) if scanner in ("nikto", "zap", "testssl") else None),
                             env=(registry.perl_env((info.get("perl") or {}).get("path")) if scanner == "nikto"
                                  else registry.bash_env((info.get("bash") or {}).get("path")) if scanner == "testssl"
                                  else zap.process_env(dict(os.environ), login) if scanner == "zap"
                                  else trivy.process_env(dict(os.environ)) if scanner == "trivy" else None))
        if scanner == "nuclei" and path_args and not (result.cancelled or result.timed_out) and result.exit_code == 0:
            remaining = timeout - (time.monotonic() - began)
            if remaining < 30:
                result.timed_out = True   # no time left for the discovered paths
            else:
                second = process.run(path_args, key=job_id, timeout=remaining, on_line=on_line,
                                     on_stderr=on_stderr, capture=False)
                result.exit_code = second.exit_code
                result.timed_out, result.cancelled = second.timed_out, second.cancelled
                result.stdout_bytes += second.stdout_bytes
                result.stdout_truncated = result.stdout_truncated or second.stdout_truncated
                result.errors += second.errors
                result.stderr_tail = (result.stderr_tail + second.stderr_tail)[-process.STDERR_TAIL_CHARS:]
                result.ended_at = second.ended_at
        raw_missing = (scanner == "nmap" and deep and result.exit_code != 0 and not (result.cancelled or result.timed_out)
                       and nmap.raw_refused(f"{result.stdout}\n{result.stderr_tail}"))
        if raw_missing:
            result = process.run(nmap.build_deep_command(info["path"], host, raw=False), key=job_id,
                                 timeout=max(60, timeout - (time.monotonic() - began)), on_line=on_line)
        installed = []
        if scanner == "trivy" and result.exit_code == 0 and not (result.cancelled or result.timed_out):
            installed, stopped = _check_installed(info, folder_path, host, run_dir, opts, job_id, began + timeout)
            result.cancelled = result.cancelled or stopped
    except process.ToolFailed as exc:
        if scanner == "zap":
            shutil.rmtree(zap_dir, ignore_errors=True)
        if scanner == "trivy":
            shutil.rmtree(run_dir, ignore_errors=True)
        with app.app_context():
            return _finish(db.session.get(ScanJob, job_id), "failed", str(exc))
    finally:
        if scanner == "nuclei" and target_list:
            try:
                os.remove(target_list)
            except OSError:
                pass
        logins.remove_file(login_file)
    sink.flush()
    result.stdout, result.stderr_tail = scrub(result.stdout), scrub(result.stderr_tail)
    login_lost = None
    if login and not (result.cancelled or result.timed_out):
        try:
            logins.check(login)
        except logins.LoginError as exc:
            login_lost = str(exc)

    with app.app_context():
        job = db.session.get(ScanJob, job_id)
        job.exit_code = result.exit_code
        job.finished_at = utcnow()
        job.output_bytes = result.stdout_bytes
        job.output_truncated = result.stdout_truncated
        job.stderr_tail = result.stderr_tail[-8000:] or None
        notes = {}
        if stats is not None:
            notes.update(stats.to_dict())
        if discovered:
            notes["discovery"] = discovered

        if job.scanner == "nikto":
            structured = None
            if os.path.exists(output_file):
                try:
                    if os.path.getsize(output_file) <= MAX_STRUCTURED_BYTES:
                        with open(output_file, encoding="utf-8", errors="replace") as fh:
                            structured = fh.read()
                    else:
                        notes["structured_output"] = "too large; plain-text output parsed instead"
                finally:
                    try:
                        os.remove(output_file)
                    except OSError:
                        pass
            findings, used = nikto.parse_output(structured, opts.format, result.stdout)
            nikto_failures = nikto.failures(structured, opts.format, result.stdout)
            if findings and not (nikto_failures or result.cancelled or result.timed_out):
                checked = soft404.check(findings, soft404.nikto_origin(job.target, config["port"], config.get("use_ssl")))
                findings = checked.kept
                if checked.dropped or checked.unchecked:
                    notes["soft_404"] = checked.summary()
            job.parser = used
            db.session.commit()
            for f in findings:
                sink.add(f)
            sink.flush()
        elif job.scanner == "testssl":
            structured = None
            if os.path.exists(output_file):
                try:
                    if os.path.getsize(output_file) <= MAX_STRUCTURED_BYTES:
                        with open(output_file, encoding="utf-8", errors="replace") as fh:
                            structured = fh.read()
                    else:
                        notes["structured_output"] = "too large to parse"
                finally:
                    try:
                        os.remove(output_file)
                    except OSError:
                        pass
            if structured and structured.strip():
                try:
                    for f in testssl.parse_json(structured, stopped=result.timed_out or result.cancelled):
                        sink.add(f)
                except ValueError as exc:
                    notes["report_error"] = f"testssl output could not be read: {exc}"[:300]
            elif "structured_output" not in notes:
                notes["report_error"] = "testssl wrote no report"
            sink.flush()
            if result.exit_code and testssl.finished(result.exit_code):
                notes["ambiguous_checks"] = result.exit_code
        elif job.scanner == "trivy":
            checked = None
            try:
                if not os.path.exists(output_file):
                    notes["report_error"] = "Trivy wrote no report"
                elif os.path.getsize(output_file) > MAX_STRUCTURED_BYTES:
                    notes["report_error"] = "the Trivy report is too large to parse"
                else:
                    with open(output_file, encoding="utf-8", errors="replace") as fh:
                        checked = trivy.parse_report(fh.read(), job.target)
                    for extra in installed:
                        checked.files |= extra.files
                        checked.findings += extra.findings
                    for f in checked.findings:
                        sink.add(f)
            except ValueError as exc:
                notes["report_error"] = f"the Trivy report could not be read: {exc}"[:300]
            finally:
                shutil.rmtree(run_dir, ignore_errors=True)
            sink.flush()
            if checked is not None:
                notes["dependency_files"] = sorted(checked.files)[:50]
                tail = result.stderr_tail or ""
                warnings = {"dependencies": trivy.coverage_warning(checked, folder_path, tail),
                            "settings": project_files.setup_warning(folder_path, tail) if json.loads(job.config or "{}").get("settings") else None}
                notes["setup_files"] = sorted(checked.setup_files)[:50]
                notes["warnings"] = {k: v for k, v in warnings.items() if v}
                job.warning = " ".join(notes["warnings"].values()) or None
        elif job.scanner == "zap":
            zap_failures = zap.plan_failures(result.stdout + "\n" + result.stderr_tail)
            if result.stdout.strip():
                notes["zap_log"] = zap.log_tail(result.stdout)
            try:
                if os.path.exists(output_file) and os.path.getsize(output_file) <= MAX_STRUCTURED_BYTES:
                    with open(output_file, encoding="utf-8", errors="replace") as fh:
                        for f in zap.parse_report(scrub(fh.read())):
                            sink.add(f)
                elif os.path.exists(output_file):
                    notes["structured_output"] = "ZAP report too large to parse"
            except ValueError as exc:
                notes["report_error"] = f"ZAP report could not be read: {exc}"[:300]
            finally:
                if urls_file:
                    try:
                        notes["discovery"] = {**(notes.get("discovery") or {}),
                                              "zap_urls_shared": _share_zap_urls(job.scan_id, job.target, urls_file)}
                    except OSError:
                        log.warning("could not share ZAP's URLs for scan %s", job.scan_id)
                shutil.rmtree(zap_dir, ignore_errors=True)
            sink.flush()
            if zap_progress.failed:
                notes["failed_jobs"] = zap_progress.failed
        elif job.scanner == "nmap":
            ports = nmap.parse_ports(result.stdout)
            # coverage.py compares these with what the other scanners tested
            notes["open_ports"] = [{"port": p["port"], "service": p["service"]} for p in ports[:200]]
            scan = job.scan
            scan.open_ports = max(scan.open_ports or 0, len(ports))
            db.session.commit()
            for f in nmap.exposure_findings(ports, job.target) + nmap.check_findings(result.stdout, job.target):
                sink.add(f)
            if deep:
                notes["depth"] = "deep" if not raw_missing else "deep, without raw packets"
                notes["os"] = nmap.os_guess(result.stdout)
            sink.flush()

        job = db.session.get(ScanJob, job_id)
        job.findings_count = sink.stored
        if progress.latest:
            job.progress = json.dumps(progress.latest)
            job.warning = nuclei.error_warning(progress.latest)
        if raw_missing:
            job.warning = ("Raw packets are not available here, so ordinary connections were used: all TCP ports were checked, but UDP "
                           "ports and the operating system were not. On Windows, installing Npcap makes them available.")
        if result.errors:
            notes["callback_errors"] = result.errors
        if result.stdout_truncated:
            notes["truncated"] = f"output beyond {process.MAX_STDOUT_BYTES // (1024 * 1024)} MB was not parsed"
        job.parse_notes = json.dumps(notes) if notes else None

        if result.cancelled:
            return _finish(job, "cancelled", None)
        if result.timed_out:
            kept = scanner == "testssl" and sink.stored
            return _finish(job, "timed_out", f"stopped after {int(timeout)}s"
                           + (f"; {sink.stored} results from the checks it had finished were kept, the rest were not tested" if kept else ""))
        skipped = nuclei.unresponsive_hosts("".join(stderr_lines)) if scanner == "nuclei" else []
        if skipped:
            return _finish(job, "failed", f"Nuclei stopped testing {', '.join(skipped)} because it stopped responding "
                                          "(repeated connection errors). The results are incomplete"
                                          + (f"; {sink.stored} findings were recorded before that" if sink.stored else "")
                                          + ". Try again with a lower rate limit or concurrency.")
        if scanner == "nikto" and nikto_failures:
            return _finish(job, "failed", f"Nikto could not test the target: {'; '.join(nikto_failures)}"[:900]
                           + (f" ({sink.stored} findings were recorded before that)" if sink.stored else ""))
        if scanner == "zap" and (result.exit_code != 0 or "report_error" in notes):
            reason = "; ".join(zap_failures) or notes.get("report_error") or f"ZAP exited with code {result.exit_code}"
            return _finish(job, "failed", f"ZAP could not complete the scan: {reason}"[:900]
                           + (f" ({sink.stored} findings were recorded before that)" if sink.stored else ""))
        if scanner == "trivy" and result.exit_code == 0 and "report_error" in notes:
            return _finish(job, "failed", notes["report_error"])
        if scanner == "testssl" and testssl.finished(result.exit_code):
            unread = notes.get("report_error") or notes.get("structured_output")
            if unread:
                return _finish(job, "failed", f"no usable testssl results: {unread}")
            return _finish(job, "completed", None)
        if login_lost and result.exit_code == 0:
            return _finish(job, "failed", f"the login stopped working during the scan, so the results are incomplete: {login_lost}"
                           + (f" ({sink.stored} findings were recorded)" if sink.stored else ""))
        if result.exit_code != 0:
            tail = (result.stderr_tail.strip().splitlines() or [""])[-1][:300]
            return _finish(job, "failed", f"{job.scanner} exited with code {result.exit_code}"
                                          + (f": {tail}" if tail else "")
                                          + (f" ({sink.stored} findings were parsed before it failed)" if sink.stored else ""))
        return _finish(job, "completed", None)


# ── session state ────────────────────────────────────────────────────
def finalize_session(scan_id: str) -> None:
    """Derives the session's status from its jobs; scores it once every job
    has ended. Serialized: two jobs ending together must not both finalize."""
    with _finalize_lock:
        _finalize(scan_id)


def score_of(scan: Scan, table: dict) -> float:
    """100 minus a weight per issue from the scanners that completed. An issue
    several scanners confirm costs its highest severity, once, and so do the
    unsafe settings of one setup file; a false alarm costs nothing."""
    ids = {j.id for j in scan.jobs if j.status == "completed"}
    counted = [f for f in scan.findings if (f.job_id in ids or not scan.jobs)
               and getattr(decisions.for_finding(f, table), "kind", None) != decisions.FALSE_ALARM]
    weights = [max(SEVERITY_WEIGHT.get(f.severity, 1) for f in g) for g in correlate.issues(counted)]
    return max(0.0, round(100 - sum(weights), 1))


def _finalize(scan_id: str) -> None:
    scan = db.session.get(Scan, scan_id)
    if not scan or not scan.jobs:
        return
    statuses = [j.status for j in scan.jobs]
    if any(s in JOB_ACTIVE for s in statuses):
        if any(s in ("initializing", "running") for s in statuses) or any(s != "queued" for s in statuses):
            scan.status = "running"
        db.session.commit()
        return
    if scan.finished_at is not None and scan.status not in ("pending", "running"):
        return  # already finalized
    completed = [j for j in scan.jobs if j.status == "completed"]
    if len(completed) == len(statuses):
        scan.status = "completed"
    elif all(s == "cancelled" for s in statuses):
        scan.status = "cancelled"
    elif completed:
        scan.status = "partial"
    else:
        scan.status = "failed"
    failed = [f"{j.scanner}: {j.error or j.status}" for j in scan.jobs if j.status != "completed"]
    scan.error = "; ".join(failed)[:500] or None
    scan.finished_at = utcnow()
    shutil.rmtree(_scan_dir(scan_id), ignore_errors=True)
    if completed:
        ids = {j.id for j in completed}
        correlate.apply([f for f in scan.findings if f.job_id in ids])
        scan.core_score = score_of(scan, decisions.current())
    audit.record("scan", scan.status,
                 f"Scan of {scan.requested_target or scan.target} {scan.status}: {len(scan.findings)} findings"
                 + (f", score {scan.core_score}" if scan.core_score is not None else "")
                 + (f" ({scan.error})" if scan.error else ""),
                 ref_type="scan", ref_id=scan.id, level="info" if scan.status == "completed" else "warning")
    alert = _alert_new_findings(scan) if scan.status in ("completed", "partial") else None
    db.session.commit()
    if alert:
        notify.new_findings(current_app._get_current_object(), *alert, scan.id)
    decisions.after_scan(current_app._get_current_object(), scan)
    coverage_alerts.after_scan(current_app._get_current_object(), scan)


def _alert_new_findings(scan: Scan) -> tuple[str, dict] | None:
    """When a re-scan of an asset turns up findings that were not in the
    previous scan, record an alert. The first scan of an asset (no previous
    scan) is a baseline and raises no alert. Alerting never breaks finalize.
    Returns the alert text and its counts by severity, or None."""
    try:
        d = delta.compute(scan)
        # Something already decided on is not news when it turns up again.
        table = decisions.current()
        decided = {f.id for f in scan.findings if decisions.for_finding(f, table)}
        d["new"] = [f for f in d["new"] if f["id"] not in decided]
        d["counts"]["new"] = len(d["new"])
        if d["baseline"] or not d["counts"]["new"]:
            return None
        text = delta.alert_message(d, scan.label)
        audit.record("scan", "new_findings", text, ref_type="scan", ref_id=scan.id, level="warning")
        return text, delta.new_by_severity(d)
    except Exception:
        log.exception("new-finding alert failed for scan %s", scan.id)
        return None


def cancel_job(job: ScanJob) -> ScanJob:
    if job.status not in JOB_ACTIVE:
        return job
    process.cancel(job.id)
    if job.status == "queued":
        _finish(job, "cancelled", None)
        finalize_session(job.scan_id)
        with _slots:
            _slots.notify_all()
    return job


def cancel_session(scan: Scan) -> Scan:
    if scan.jobs:
        for job in scan.jobs:
            cancel_job(job)
    elif scan.status in ("pending", "running"):   # a session from before scan jobs
        scan.status, scan.stage, scan.finished_at = "cancelled", None, utcnow()
        audit.record("scan", "cancelled", f"Scan of {scan.target} cancelled", ref_type="scan", ref_id=scan.id,
                     level="warning")
        db.session.commit()
        process.cancel(scan.id)
    return scan


def recover_interrupted() -> int:
    """At startup: anything still marked active was interrupted when VISTA
    stopped. It is marked failed - never re-run automatically."""
    logins.clean_leftovers()
    jobs = ScanJob.query.filter(ScanJob.status.in_(JOB_ACTIVE)).all()
    for job in jobs:
        job.status, job.finished_at = "failed", utcnow()
        job.error = "interrupted: VISTA stopped before this scan finished"
    legacy = Scan.query.filter(Scan.status.in_(("pending", "running"))).all()
    db.session.commit()
    for scan in legacy:
        if scan.jobs:
            scan.finished_at = None
            finalize_session(scan.id)
        else:
            scan.status, scan.finished_at = "failed", utcnow()
            scan.error = "interrupted: VISTA stopped before this scan finished"
    # A re-test cut short proves nothing, and would otherwise block the next one.
    Finding.query.filter_by(verify_status="VERIFYING").update({"verify_status": "VERIFY_FAILED"})
    if jobs or legacy:
        audit.record("scan", "recovered", f"{len(jobs)} scan job(s) interrupted by a restart were marked failed",
                     level="warning")
    db.session.commit()
    return len(jobs)
