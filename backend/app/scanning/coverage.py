"""Blind spots: what VISTA has not checked on an asset.

A scan that reports nothing is only good news about what it looked at. This
module turns the facts each scan job already records (its status, options,
warnings and notes) into a list of areas per asset, each with a state and the
gaps behind it. Nothing is estimated: an area without a record is "not
checked", and what VISTA cannot know is "unknown", never "fine".

States:
  checked         a scan covered it in the last MAX_AGE_DAYS and recorded no gap
  partial         a scan covered it, with the gaps listed
  outdated        the newest usable scan is older than MAX_AGE_DAYS
  not_checked     no scan has covered it
  unknown         VISTA has no record that settles it (not counted)
  not_applicable  a recorded fact says there is nothing to check (not counted)
"""
import json
from collections import defaultdict
from datetime import datetime, timezone
from urllib.parse import urlsplit

from ..models import Asset, Scan, ScanJob, _iso
from . import folders, logins

MAX_AGE_DAYS = 30
COUNTED = ("checked", "partial", "outdated", "not_checked")
WEB_SCANNERS = ("nuclei", "nikto", "zap")
SERIOUS = ("critical", "high", "medium", "low")

HOST_AREAS = (
    ("services", "Open ports and services", "nmap"),
    ("vulnerabilities", "Known vulnerabilities", "nuclei"),
    ("web_server", "Web server setup", "nikto"),
    ("web_app", "Web application", "zap"),
    ("encryption", "Encryption (TLS)", "testssl"),
)
FOLDER_AREAS = (
    ("dependencies", "Project dependencies", "trivy"),
    ("secrets", "Passwords and keys", "trivy"),
    ("settings", "Setup files", "trivy"),
)


def _load(text) -> dict:
    try:
        value = json.loads(text) if text else {}
    except ValueError:
        return {}
    return value if isinstance(value, dict) else {}


def _naive(value: datetime | None) -> datetime | None:
    """SQLite returns naive UTC datetimes; new values are aware."""
    return value.astimezone(timezone.utc).replace(tzinfo=None) if value is not None and value.tzinfo else value


def _when(job) -> datetime:
    return _naive(job.finished_at or job.started_at or job.created_at) or datetime.min


def _gap(text: str, detail: str | None = None) -> dict:
    """`text` is VISTA's own wording. `detail` is recorded scanner output,
    which can name paths, so an executive report leaves it out."""
    return {"text": text, "detail": detail}


# ── one job ──────────────────────────────────────────────────────────
def _inspect(job, key: str | None = None) -> tuple[list[dict], list[str], dict]:
    """The gaps, notes and suggested options one finished job leaves in area
    `key`. That matters for Trivy, where one job looks at three areas."""
    config, recorded = _load(job.config), _load(job.parse_notes)
    gaps, notes, options = [], [], {}
    if job.status == "timed_out":
        gaps.append(_gap("The scan ran out of time before it finished.", job.error))
    by_area = recorded.get("warnings")
    warning = (by_area.get(key) if isinstance(by_area, dict) else job.warning if key != "secrets" else None) if job.scanner == "trivy" else job.warning
    if warning:
        gaps.append(_gap("The scanner could not check everything.", warning))
    if job.output_truncated or "truncated" in recorded:
        gaps.append(_gap("The output was too large, so the end of it was not read."))
    if recorded.get("callback_errors"):
        gaps.append(_gap("Some of the scanner's results could not be read."))
    if job.scanner == "nuclei":
        chosen = config.get("severities")
        missing = [s for s in SERIOUS if s not in chosen] if chosen else []
        if missing:
            gaps.append(_gap(f"Checks rated {', '.join(missing)} were switched off."))
            options["all_severities"] = True
        if config.get("categories") or config.get("tags"):
            gaps.append(_gap("Only some kinds of check were chosen."))
        if config.get("exclude_ids"):
            n = len(config["exclude_ids"])
            notes.append(f"{n} check{'s were' if n != 1 else ' was'} left out on purpose.")
        if "interactsh" in config and not config["interactsh"]:
            notes.append("Flaws that only show when the server contacts another machine (such as blind SSRF) were not looked for.")
    elif job.scanner == "zap":
        if config.get("mode", "baseline") != "active":
            gaps.append(_gap("ZAP only watched normal traffic. It did not try attacks such as SQL injection."))
            options["zap_mode"] = "active"
        if recorded.get("failed_jobs"):
            gaps.append(_gap("Some of ZAP's steps failed.", _short(recorded["failed_jobs"])))
        if not config.get("ajax_spider"):
            notes.append("Pages that only open through JavaScript may have been missed.")
    elif job.scanner == "nmap":
        if recorded.get("open_ports") == []:
            gaps.append(_gap("nmap found no open ports. The host may have been off or blocking the scan."))
        notes.append("nmap checks the 1,000 most common TCP ports, not every port and not UDP.")
    elif job.scanner == "testssl" and recorded.get("ambiguous_checks"):
        notes.append("Some encryption checks gave no clear answer.")
    elif key == "secrets":
        notes.append("Looks for keys with a known format and for plain passwords. Test and example files, installed packages "
                     "and older versions in git are not searched.")
    elif key == "settings":
        if recorded.get("setup_files") == []:
            notes.append("No Docker, Kubernetes, Helm, CloudFormation or Azure files were found.")
    elif job.scanner == "trivy" and not config.get("include_dev") and "evelopment packages" in (warning or ""):
        options["include_dev"] = True
    return gaps, notes, options


def _short(value) -> str:
    return (", ".join(map(str, value)) if isinstance(value, (list, tuple)) else str(value))[:300]


def _best(jobs, now: datetime, max_age: int | None, key: str | None = None):
    """The job that says most about an area: a fresh one with the fewest gaps,
    else the newest. Scans that failed or were cancelled say nothing."""
    usable = sorted((j for j in jobs if j.status in ("completed", "timed_out")), key=_when, reverse=True)
    if not usable:
        return None
    fresh = [j for j in usable if max_age is None or (now - _when(j)).days < max_age]
    return min(fresh, key=lambda j: len(_inspect(j, key)[0])) if fresh else usable[0]


def _best_per_port(jobs, now: datetime, max_age: int | None, key: str | None = None) -> list:
    """The best job for each port the fresh ones covered, so a thorough scan of
    one web server never hides a light scan of another. Newest first; with
    nothing fresh, just the newest usable job."""
    overall = _best(jobs, now, max_age, key)
    if overall is None or (max_age is not None and (now - _when(overall)).days >= max_age):
        return [overall] if overall else []
    fresh = [j for j in jobs if max_age is None or (now - _when(j)).days < max_age]
    ports = set().union(*(_tested_ports(j) for j in fresh if j.status in ("completed", "timed_out")))
    picked = {id(j): j for j in (_best([j for j in fresh if p in _tested_ports(j)], now, max_age) for p in ports)} or {id(overall): overall}
    return sorted(picked.values(), key=_when, reverse=True)


# ── ports ────────────────────────────────────────────────────────────
def _open_ports(jobs, now, max_age) -> list[dict] | None:
    """What the newest fresh nmap run found, or None when that is not
    recorded (no such run, or one from before VISTA kept the list)."""
    runs = [j for j in jobs if j.scanner == "nmap" and j.status == "completed"
            and (max_age is None or (now - _when(j)).days < max_age)]
    if not runs:
        return None
    ports = _load(max(runs, key=_when).parse_notes).get("open_ports")
    if not isinstance(ports, list) or not ports:      # no open port at all proves nothing: the host may be off
        return None
    return ports if all(isinstance(p, dict) and isinstance(p.get("port"), int) for p in ports) else None


def _is_web(service: str) -> bool:
    return "http" in service


def _is_tls(service: str) -> bool:
    return service.startswith("ssl/") or "https" in service


def _tested_ports(job) -> set[int]:
    """The ports a web or TLS scan was pointed at."""
    config = _load(job.config)
    if job.scanner in ("nmap", "trivy"):
        return set()
    if job.scanner in ("nikto", "testssl"):
        return {config["port"]} if isinstance(config.get("port"), int) else set()
    if "://" not in job.target:       # Nuclei tries both schemes on a bare host
        return {80, 443}
    try:
        parts = urlsplit(job.target)
        return {parts.port or (443 if parts.scheme == "https" else 80)}
    except ValueError:
        return set()


def _untested(ports, jobs, scanners, wanted, now, max_age) -> list[int]:
    tested = set()
    for j in jobs:
        if j.scanner in scanners and j.status == "completed" and (max_age is None or (now - _when(j)).days < max_age):
            tested |= _tested_ports(j)
    return sorted({p["port"] for p in ports if wanted(str(p.get("service") or ""))} - tested)


def _covers(job, key: str) -> bool:
    """Whether the job looked at this area at all. Folder scans from before the
    checks for secrets and settings existed have no such option on record."""
    return key not in ("secrets", "settings") or _load(job.config).get(key) is True


# ── areas ────────────────────────────────────────────────────────────
def _area(key, label, scanner, jobs, now, max_age) -> dict:
    mine = [j for j in jobs if j.scanner == scanner and _covers(j, key)]
    area = {"id": key, "label": label, "scanner": scanner, "state": "not_checked", "gaps": [], "notes": [],
            "checked_at": None, "scan_id": None, "untested_ports": None, "fix": {"scanners": [scanner], "target": None, "options": {}}}
    chosen = _best_per_port(mine, now, max_age, key)
    newest = max(mine, key=_when, default=None)
    failed = newest is not None and newest not in chosen and newest.status in ("failed", "cancelled")
    if not chosen:
        if failed:
            who = "This scanner" if max_age is None else "The last scan"
            area["gaps"].append(_gap(f"{who} was cancelled." if newest.status == "cancelled" else f"{who} failed.", newest.error))
            area["scan_id"] = newest.scan_id
        else:
            area["gaps"].append(_gap("No scan has looked at this yet." if max_age is not None else "This scan did not look at this."))
        return area
    seen = [(job, *_inspect(job, key)) for job in chosen]
    job, _, _, options = next((row for row in seen if row[1]), seen[0])     # the one whose gaps to close first
    for other, gaps, notes, _ in seen:
        where = f"On {_ports_text(sorted(_tested_ports(other)))}: " if len(seen) > 1 else ""
        area["gaps"] += [_gap(where + g["text"], g["detail"]) for g in gaps]
        area["notes"] += [n for n in notes if n not in area["notes"]]
    area.update(checked_at=_iso(job.finished_at), scan_id=job.scan_id, state="partial" if area["gaps"] else "checked")
    area["fix"]["options"] = options
    if "://" in job.target:
        area["fix"]["target"] = job.target
    age = (now - _when(job)).days
    if max_age is not None and age >= max_age:
        area["state"] = "outdated"
        area["gaps"].insert(0, _gap(f"The last usable scan was {age} days ago."))
    elif max_age is not None:
        covered = set().union(*map(_tested_ports, chosen))
        old = set().union(*(_tested_ports(j) for j in mine if j.status in ("completed", "timed_out"))) - covered
        if old:
            area["notes"].append(f"The scan of {_ports_text(sorted(old))} is out of date.")
    if key == "settings" and area["state"] == "partial" and job.status == "completed":
        area["fix"] = None        # VISTA leaves Terraform out on purpose: another scan would not change that
    if failed:
        area["notes"].append("A newer scan was cancelled." if newest.status == "cancelled" else "A newer scan failed.")
    return area


def _ports_text(ports) -> str:
    shown = ", ".join(map(str, ports[:5])) + (f" and {len(ports) - 5} more" if len(ports) > 5 else "")
    return f"port{'s' if len(ports) != 1 else ''} {shown}"


def _apply_ports(areas: dict, host: str, jobs, now, max_age) -> None:
    """What nmap found decides what the other scanners should have looked at."""
    ports = _open_ports(jobs, now, max_age)
    if ports is None:
        return
    services = [str(p.get("service") or "") for p in ports]
    if not any(map(_is_web, services)):
        for key in ("web_server", "web_app"):
            _not_applicable(areas[key], "nmap found no web server on the ports it checked.")
    if not any(map(_is_tls, services)):
        _not_applicable(areas["encryption"], "nmap found no encrypted service on the ports it checked.")
    missed = _untested(ports, jobs, WEB_SCANNERS, _is_web, now, max_age)
    areas["web_app"]["untested_ports"] = missed
    if missed and areas["web_app"]["state"] != "not_applicable":
        tls = {p["port"] for p in ports if _is_tls(str(p.get("service") or ""))}
        first = missed[0]
        shown = f"[{host}]" if ":" in host else host
        _add_gap(areas["web_app"], f"nmap found a web server on {_ports_text(missed)} that no web scan has tested.",
                 f"{'https' if first in tls else 'http'}://{shown}:{first}/")
    missed = _untested(ports, jobs, ("testssl",), _is_tls, now, max_age)
    if areas["encryption"]["state"] in ("checked", "partial"):
        areas["encryption"]["untested_ports"] = missed
    if missed and areas["encryption"]["state"] in ("checked", "partial"):
        shown = f"[{host}]" if ":" in host else host
        _add_gap(areas["encryption"], f"Encryption on {_ports_text(missed)} has not been tested.", f"https://{shown}:{missed[0]}/")


def _not_applicable(area: dict, why: str) -> None:
    """Only for an area no scan has covered: a scan that did run is the better
    record. One that failed is expected when there is nothing there to test."""
    if area["state"] == "not_checked":
        area.update(state="not_applicable", gaps=[], notes=[why], fix=None)


def _add_gap(area: dict, text: str, target: str) -> None:
    area["gaps"].append(_gap(text))
    area["fix"]["target"] = target
    if area["state"] == "checked":
        area["state"] = "partial"


def _signed_in(host: str, jobs, now, max_age, known_hosts) -> dict:
    """Pages behind a sign-in. VISTA cannot tell whether a site has any, so
    without a login on record this is unknown rather than a gap."""
    used = [j for j in jobs if j.scanner in logins.SCANNERS and _load(j.config).get("login")]
    area = _area("signed_in", "Pages behind a sign-in", "zap", [], now, max_age)
    area["scanner"] = None
    if used:
        job = _best(used, now, max_age)
        newest = max(used, key=_when)
        source = job or newest
        inner = _area("signed_in", area["label"], source.scanner, [j for j in used if j.scanner == source.scanner], now, max_age)
        # The scanner's own gaps are listed in its own area; here only whether a signed-in scan worked.
        if inner["state"] == "partial":
            if job.status == "completed":
                inner.update(state="checked", gaps=[])
            inner["fix"]["options"] = {}
        inner["scanner"] = None
        inner["fix"]["options"]["login"] = True
        return inner
    if host in known_hosts:
        area["gaps"] = [_gap("A login is set up for this site, but no scan has used it.")]
        area["fix"].update(scanners=["nuclei", "zap"], options={"login": True})
        return area
    area.update(state="unknown", gaps=[], fix={"scanners": [], "target": None, "options": {"login": True}},
                notes=["No scan has signed in. If this site has a sign-in, the pages behind it are unchecked."])
    return area


def _login_hosts() -> set[str]:
    return {row["host"] for row in logins.public_view()["logins"] if row["host"]}


def evaluate(asset_kind: str, host: str, jobs, now: datetime, max_age: int | None = MAX_AGE_DAYS, known_hosts=frozenset()) -> dict:
    """{areas, counts} for these jobs. `max_age` None judges one scan by itself."""
    now = _naive(now)
    if asset_kind == folders.KIND:
        areas = [_area(k, label, s, jobs, now, max_age) for k, label, s in FOLDER_AREAS]
    else:
        by_key = {k: _area(k, label, s, jobs, now, max_age) for k, label, s in HOST_AREAS}
        _apply_ports(by_key, host, jobs, now, max_age)
        areas = [*by_key.values(), _signed_in(host, jobs, now, max_age, known_hosts)]
    counts = {state: sum(a["state"] == state for a in areas) for state in (*COUNTED, "unknown", "not_applicable")}
    return {"areas": areas, "counts": {**counts, "total": sum(counts[s] for s in COUNTED)}}


# ── entry points ─────────────────────────────────────────────────────
def for_assets(now: datetime | None = None, asset_id: str | None = None) -> list[dict]:
    """Every registered asset (or just one), the ones with the most unchecked areas first."""
    now = now or datetime.now(timezone.utc)
    by_asset = defaultdict(list)
    rows = (ScanJob.query.join(Scan).with_entities(ScanJob, Scan.asset_id)
            .filter(ScanJob.status.in_(("completed", "timed_out", "failed", "cancelled"))))
    assets = Asset.query.order_by(Asset.created_at.desc())
    if asset_id:
        rows, assets = rows.filter(Scan.asset_id == asset_id), assets.filter(Asset.id == asset_id)
    for job, owner in rows:
        by_asset[owner].append(job)
    known = _login_hosts()
    out = []
    for asset in assets:
        result = evaluate(asset.kind or "host", asset.host, by_asset.get(asset.id, []), now, known_hosts=known)
        out.append({"asset": {"id": asset.id, "name": asset.name, "host": asset.host, "kind": asset.kind or "host",
                              "environment": asset.environment, "authorized": bool(asset.authorized)}, **result})
    return sorted(out, key=lambda r: (r["counts"]["checked"] - r["counts"]["total"], -r["counts"]["not_checked"]))


def for_scan(scan: Scan) -> dict | None:
    """What one scan left unchecked. None for scans from before jobs were
    recorded, whose coverage is not known."""
    if not scan.jobs:
        return None
    kind = (scan.asset.kind if scan.asset else None) or "host"
    known = _login_hosts() if kind == "host" else frozenset()
    return evaluate(kind, scan.target, scan.jobs, datetime.now(timezone.utc), max_age=None, known_hosts=known)


def sentence(result: dict) -> str:
    """One line for a report, stating the count rather than a made-up score."""
    c = result["counts"]
    text = f"It fully checked {c['checked']} of {c['total']} areas"
    parts = [f"{c[k]} {word}" for k, word in (("partial", "partly checked"), ("not_checked", "not checked")) if c[k]]
    return text + (f" ({', '.join(parts)}), so no finding in the others does not mean they are safe." if parts else ".")
