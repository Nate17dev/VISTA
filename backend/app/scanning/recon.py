"""Reconnaissance: sweeps of an authorized address range.

A sweep runs nmap in up to four stages, each its own process:

1. host discovery  (-sn) over the whole block
2. port scan       (-sT --top-ports N) of the hosts that answered
3. service/version (-sV) on the ports found open
4. OS fingerprint  (-O), only when asked for. It needs administrator rights
   and Npcap; without them nmap refuses, and the stage is recorded as skipped
   with nmap's own reason - never as "no OS found".

Policy, checked when a range is added, when a sweep is requested, and again
when it starts:

* IPv4 only, no larger than a /16.
* The range has a recorded authorization, and the operator confirms
  permission for each sweep.
* A range overlapping internal space (private, loopback, link-local, CGNAT,
  documentation) must lie entirely inside a lab target from Settings ->
  Security - the same rule single-host scans follow.
* "This network", multicast and reserved space is never swept, and cloud
  metadata addresses are always excluded from the probe list.

Hosts found by a sweep are observations, not assets: scanning one for
vulnerabilities still needs it registered and authorized as an asset.
"""
import ipaddress
import json
import logging
import os
import re
import threading
import time
import xml.etree.ElementTree as ET

from .. import audit
from .. import config as app_config
from ..models import ReconHost, ReconRange, ReconSweep, db, utcnow
from . import jobs, process, registry, settings as scan_settings
from .targets import METADATA_ADDRESSES

log = logging.getLogger(__name__)

MIN_PREFIX = 16                  # a /16 is 65,536 addresses: the largest sweep VISTA runs
TOP_PORTS = (100, 1000)
SWEEP_ACTIVE = ("queued", "running")
STAGES = ("discovery", "ports", "services", "os")

NEVER = [
    ("'this network'", ipaddress.ip_network("0.0.0.0/8")),
    ("multicast", ipaddress.ip_network("224.0.0.0/4")),
    ("reserved", ipaddress.ip_network("240.0.0.0/4")),
]
INTERNAL = [
    ("private network", ipaddress.ip_network("10.0.0.0/8")),
    ("carrier-grade NAT", ipaddress.ip_network("100.64.0.0/10")),
    ("loopback", ipaddress.ip_network("127.0.0.0/8")),
    ("link-local", ipaddress.ip_network("169.254.0.0/16")),
    ("private network", ipaddress.ip_network("172.16.0.0/12")),
    ("reserved", ipaddress.ip_network("192.0.0.0/24")),
    ("documentation", ipaddress.ip_network("192.0.2.0/24")),
    ("private network", ipaddress.ip_network("192.168.0.0/16")),
    ("benchmarking", ipaddress.ip_network("198.18.0.0/15")),
    ("documentation", ipaddress.ip_network("198.51.100.0/24")),
    ("documentation", ipaddress.ip_network("203.0.113.0/24")),
]

_PROGRESS = re.compile(r'<taskprogress[^>]*\bpercent="([\d.]+)"')


class RangeError(ValueError):
    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


class RangeRefused(RangeError):
    """Well formed, but VISTA will not send traffic there."""

    def __init__(self, message: str):
        super().__init__(message, 403)


# ── validation and policy ────────────────────────────────────────────
def parse_cidr(raw) -> ipaddress.IPv4Network:
    if not isinstance(raw, str) or not raw.strip():
        raise RangeError("cidr is required, for example 10.0.0.0/24")
    value = raw.strip()
    try:
        net = ipaddress.ip_network(value, strict=False)
    except ValueError:
        raise RangeError(f"{value[:60]} is not a valid IPv4 range, for example 10.0.0.0/24") from None
    if net.version != 4:
        raise RangeError("only IPv4 ranges can be swept")
    if net.prefixlen < MIN_PREFIX:
        raise RangeError(f"ranges larger than a /{MIN_PREFIX} ({2 ** (32 - MIN_PREFIX):,} addresses) are not swept; "
                         "split it into smaller ranges")
    for reason, never in NEVER:
        if net.overlaps(never):
            raise RangeError(f"{net} overlaps {reason} space ({never}), which is never swept")
    return net


def check_range(net: ipaddress.IPv4Network, lab_targets: list[str]) -> None:
    """Raises RangeRefused unless VISTA may send traffic to every address in
    `net`. Internal space must sit entirely inside a listed lab network."""
    labs = []
    for entry in lab_targets:
        try:
            lab = ipaddress.ip_network(entry, strict=False)
        except ValueError:
            continue   # a lab hostname covers that host, not a range
        if lab.version == 4:
            labs.append(lab)
    for reason, internal in INTERNAL:
        if net.overlaps(internal) and not any(net.subnet_of(lab) for lab in labs):
            raise RangeRefused(
                f"{net} includes {reason} addresses ({internal}). Internal ranges are swept only when the whole "
                "range is listed as a lab target in Settings → Security.")


def excluded(net: ipaddress.IPv4Network) -> list[str]:
    """Addresses inside `net` that are never probed."""
    return sorted(str(ip) for ip in METADATA_ADDRESSES if ip.version == 4 and ip in net)


def policy(net_text: str, lab_targets: list[str]) -> dict:
    try:
        check_range(ipaddress.ip_network(net_text), lab_targets)
    except RangeRefused as exc:
        return {"allowed": False, "reason": str(exc)}
    return {"allowed": True, "reason": None}


def parse_options(raw) -> dict:
    raw = raw or {}
    if not isinstance(raw, dict):
        raise RangeError("options must be an object")
    unknown = set(raw) - {"top_ports", "os_detection"}
    if unknown:
        raise RangeError(f"unknown sweep options: {', '.join(sorted(unknown))}")
    top = raw.get("top_ports", TOP_PORTS[0])
    if top not in TOP_PORTS or isinstance(top, bool):
        raise RangeError(f"top_ports must be one of {list(TOP_PORTS)}")
    os_detection = raw.get("os_detection", False)
    if not isinstance(os_detection, bool):
        raise RangeError("os_detection must be true or false")
    return {"top_ports": top, "os_detection": os_detection}


# ── nmap output ──────────────────────────────────────────────────────
def parse_xml(text: str) -> list[dict]:
    """Hosts that were up, from nmap's -oX output. Raises ValueError when
    the document is missing or unreadable - an empty result must mean
    "nothing answered", never "the output could not be read"."""
    if not text or "<nmaprun" not in text:
        raise ValueError("nmap produced no XML output")
    if "<!ENTITY" in text:
        raise ValueError("nmap output contained an entity declaration and was not parsed")
    try:
        root = ET.fromstring(text[text.find("<nmaprun"):])
    except ET.ParseError as exc:
        raise ValueError(f"nmap's XML output could not be read ({exc})") from None
    hosts = []
    for host in root.iter("host"):
        status = host.find("status")
        if status is None or status.get("state") != "up":
            continue
        entry = {"address": None, "hostname": None, "mac": None, "vendor": None, "ports": [], "os_name": None,
                 "os_accuracy": None}
        for addr in host.findall("address"):
            if addr.get("addrtype") == "ipv4":
                entry["address"] = addr.get("addr")
            elif addr.get("addrtype") == "mac":
                entry["mac"] = addr.get("addr")
                entry["vendor"] = addr.get("vendor")
        if not entry["address"]:
            continue
        name = host.find("hostnames/hostname")
        if name is not None and name.get("name"):
            entry["hostname"] = name.get("name")[:253]
        for port in host.findall("ports/port"):
            state = port.find("state")
            if state is None or state.get("state") != "open":
                continue
            service = port.find("service")
            entry["ports"].append({
                "port": int(port.get("portid")),
                "protocol": port.get("protocol"),
                "service": service.get("name") if service is not None else None,
                "product": (service.get("product") if service is not None else None) or None,
                "version": (service.get("version") if service is not None else None) or None,
            })
        match = host.find("os/osmatch")
        if match is not None:
            entry["os_name"] = (match.get("name") or "")[:200] or None
            accuracy = match.get("accuracy")
            entry["os_accuracy"] = int(accuracy) if accuracy and accuracy.isdigit() else None
        hosts.append(entry)
    return hosts


def progress_percent(line: str) -> float | None:
    m = _PROGRESS.search(line)
    return round(float(m.group(1)), 1) if m else None


def _os_refused(result) -> str | None:
    """nmap's own reason for refusing OS detection, if it did."""
    text = f"{result.stdout}\n{result.stderr_tail}"
    for needle in ("requires root privileges", "requires administrator", "QUITTING", "npcap", "winpcap"):
        if needle.lower() in text.lower():
            lines = [ln.strip() for ln in result.stderr_tail.splitlines() if ln.strip()]
            return (lines[-1] if lines else "nmap refused OS detection")[:300]
    return None


# ── submission ───────────────────────────────────────────────────────
def prepare(rng: ReconRange, payload: dict) -> tuple[ipaddress.IPv4Network, dict]:
    """Validates a sweep request. Returns (block, options) or raises RangeError."""
    if not rng.authorized:
        raise RangeError("this range is not authorized for sweeping", 403)
    if payload.get("confirm_authorized") is not True:
        raise RangeError("confirm that you have permission to sweep this range (confirm_authorized: true)")
    whole = ipaddress.ip_network(rng.cidr)
    block = parse_cidr(payload["cidr"]) if payload.get("cidr") else whole
    if not block.subnet_of(whole):
        raise RangeError(f"{block} is not inside the authorized range {whole}")
    check_range(block, scan_settings.load()["security"]["lab_targets"])
    options = parse_options(payload.get("options"))
    info = registry.get("nmap") or {}
    if not info.get("available"):
        raise RangeError(f"nmap is unavailable: {info.get('message') or 'not installed'}", 409)
    if any(s.status in SWEEP_ACTIVE for s in rng.sweeps):
        raise RangeError(f"a sweep of {rng.cidr} is already running; wait for it or cancel it", 409)
    return block, options


def create(rng: ReconRange, block, options: dict, actor: str | None) -> ReconSweep:
    stages = [{"name": name, "state": "pending", "started_at": None, "finished_at": None, "detail": None,
               "percent": None} for name in STAGES]
    sweep = ReconSweep(range_id=rng.id, cidr=str(block), status="queued", options=json.dumps(options),
                       stages=json.dumps(stages), requested_by=actor,
                       addresses=block.num_addresses - len(excluded(block)))
    db.session.add(sweep)
    db.session.flush()
    audit.record("recon", "sweep_started",
                 f"Sweep of {block} started (top {options['top_ports']} ports"
                 f"{', OS detection' if options['os_detection'] else ''}); permission confirmed by "
                 f"{actor or 'operator'} (authorization {rng.authorization_ref})",
                 ref_type="recon_sweep", ref_id=sweep.id, actor=actor)
    db.session.commit()
    return sweep


def start(app, sweep: ReconSweep) -> None:
    threading.Thread(target=_worker, args=(app, sweep.id), name=f"recon-{sweep.id[:8]}", daemon=True).start()


def cancel(sweep: ReconSweep) -> ReconSweep:
    if sweep.status not in SWEEP_ACTIVE:
        return sweep
    process.cancel(sweep.id)
    if sweep.status == "queued":
        _end(sweep, "cancelled", None)
    return sweep


# ── execution ────────────────────────────────────────────────────────
def _worker(app, sweep_id: str) -> None:
    got_slot = jobs._acquire(sweep_id)    # shares the scanner concurrency limit with scan jobs
    try:
        if got_slot:
            _run(app, sweep_id)
        else:
            with app.app_context():
                sweep = db.session.get(ReconSweep, sweep_id)
                if sweep and sweep.status in SWEEP_ACTIVE:
                    _end(sweep, "cancelled", None)
    except Exception:
        log.exception("recon sweep %s crashed", sweep_id)
        with app.app_context():
            db.session.rollback()
            sweep = db.session.get(ReconSweep, sweep_id)
            if sweep and sweep.status in SWEEP_ACTIVE:
                _end(sweep, "failed", "unexpected error while sweeping - see backend.log")
    finally:
        if got_slot:
            jobs._release()
        process.forget(sweep_id)
        for stage in STAGES:
            try:
                os.remove(_list_path(sweep_id, stage))
            except OSError:
                pass


def _list_path(sweep_id: str, stage: str) -> str:
    folder = app_config.VISTA_HOME / "temp"
    folder.mkdir(parents=True, exist_ok=True)
    return str(folder / f"recon-{sweep_id}-{stage}.txt")


def _write_list(sweep_id: str, stage: str, addresses: list[str]) -> str:
    path = _list_path(sweep_id, stage)
    with open(path, "w", encoding="ascii") as fh:
        fh.write("\n".join(addresses) + "\n")
    return path


def _set_stage(sweep: ReconSweep, name: str, **fields) -> None:
    stages = json.loads(sweep.stages or "[]")
    for stage in stages:
        if stage["name"] == name:
            stage.update(fields)
    sweep.stages = json.dumps(stages)


def _skip_remaining(sweep: ReconSweep, detail: str, state: str = "skipped") -> None:
    stages = json.loads(sweep.stages or "[]")
    for stage in stages:
        if stage["state"] in ("pending", "running"):
            stage.update(state=state, detail=detail, finished_at=stage["finished_at"] or utcnow().isoformat())
    sweep.stages = json.dumps(stages)


def _end(sweep: ReconSweep, status: str, error: str | None) -> None:
    sweep.status = status
    sweep.error = error[:1000] if error else None
    sweep.finished_at = sweep.finished_at or utcnow()
    if status != "completed":
        _skip_remaining(sweep, "sweep cancelled" if status == "cancelled" else "an earlier stage did not complete",
                        state="cancelled" if status == "cancelled" else "skipped")
    label = {"completed": "completed", "partial": "partially completed", "failed": "failed",
             "cancelled": "was cancelled", "timed_out": "timed out"}[status]
    message = f"Sweep of {sweep.cidr} {label}: {sweep.hosts_up or 0} hosts up, {sweep.open_ports or 0} open ports"
    if error:
        message += f" ({error})"
    audit.record("recon", f"sweep_{status}", message, ref_type="recon_sweep", ref_id=sweep.id,
                 actor=sweep.requested_by, level="info" if status == "completed" else "warning" if status in ("partial", "cancelled") else "error")
    db.session.commit()


class _Stage:
    """Runs one nmap stage: records its start, live percent and outcome."""

    def __init__(self, app, sweep_id: str, name: str):
        self.app, self.sweep_id, self.name = app, sweep_id, name
        self._saved = 0.0

    def _update(self, **fields) -> None:
        with self.app.app_context():
            sweep = db.session.get(ReconSweep, self.sweep_id)
            _set_stage(sweep, self.name, **fields)
            db.session.commit()

    def on_line(self, line: str) -> None:
        percent = progress_percent(line)
        if percent is None or time.monotonic() - self._saved < 3:
            return
        self._saved = time.monotonic()
        try:
            self._update(percent=percent)
        except Exception:
            log.warning("could not store progress for sweep %s", self.sweep_id)

    def run(self, args: list[str], timeout: int):
        """Returns (hosts, None, result) on success or (None, (status, error), result) on failure."""
        self._update(state="running", started_at=utcnow().isoformat(), percent=0)
        try:
            result = process.run(args, key=self.sweep_id, timeout=timeout, on_line=self.on_line)
        except process.ToolFailed as exc:
            return None, ("failed", str(exc)), None
        if result.cancelled:
            return None, ("cancelled", None), result
        if result.timed_out:
            return None, ("timed_out", f"{self.name} stage stopped after {timeout}s"), result
        if result.exit_code != 0:
            tail = (result.stderr_tail.strip().splitlines() or [""])[-1][:300]
            return None, ("failed", f"nmap exited with code {result.exit_code}" + (f": {tail}" if tail else "")), result
        try:
            return parse_xml(result.stdout), None, result
        except ValueError as exc:
            return None, ("failed", str(exc)), result

    def finish(self, state: str, detail: str | None) -> None:
        self._update(state=state, detail=detail, finished_at=utcnow().isoformat(), percent=100 if state == "completed" else None)


def _fail(app, sweep_id: str, stage: str, outcome: tuple[str, str | None], discovered: bool) -> None:
    status, error = outcome
    with app.app_context():
        sweep = db.session.get(ReconSweep, sweep_id)
        state = "cancelled" if status == "cancelled" else "failed"
        _set_stage(sweep, stage, state=state, detail=error, finished_at=utcnow().isoformat(), percent=None)
        if status in ("failed", "timed_out") and discovered:
            status = "partial"   # hosts that answered are still a real observation
        _end(sweep, status, error)


def _run(app, sweep_id: str) -> None:
    with app.app_context():
        sweep = db.session.get(ReconSweep, sweep_id)
        if not sweep or sweep.status != "queued":
            return
        rng = sweep.range
        if not rng or not rng.authorized:
            return _end(sweep, "failed", "the range is no longer authorized for sweeping")
        cfg = scan_settings.load()
        block = ipaddress.ip_network(sweep.cidr)
        try:
            check_range(block, cfg["security"]["lab_targets"])   # again: settings may have changed
        except RangeRefused as exc:
            return _end(sweep, "failed", f"range refused at start: {exc}")
        info = registry.get("nmap") or {}
        if not info.get("available"):
            return _end(sweep, "failed", f"nmap is unavailable: {info.get('message') or 'not installed'}")
        nmap_path = info["path"]
        options = json.loads(sweep.options or "{}")
        sweep.scanner_version = info.get("version")
        sweep.status = "running"
        db.session.commit()
    timeout = int(cfg["scans"]["timeout_seconds"])
    common = ["-T4", "--stats-every", "5s", "-oX", "-"]

    # 1. host discovery
    stage = _Stage(app, sweep_id, "discovery")
    skip = excluded(block)
    hosts, failed, _ = stage.run([nmap_path, "-sn", *common, *(["--exclude", ",".join(skip)] if skip else []), str(block)], timeout)
    if failed:
        return _fail(app, sweep_id, "discovery", failed, discovered=False)
    hosts = [h for h in hosts if ipaddress.ip_address(h["address"]) in block and h["address"] not in skip]
    with app.app_context():
        sweep = db.session.get(ReconSweep, sweep_id)
        for h in hosts:
            db.session.add(ReconHost(sweep_id=sweep_id, address=h["address"], hostname=h["hostname"], mac=h["mac"],
                                     vendor=h["vendor"]))
        sweep.hosts_up = len(hosts)
        db.session.commit()
    probed = block.num_addresses - len(skip)
    stage.finish("completed", f"{len(hosts)} of {probed:,} {'address' if probed == 1 else 'addresses'} answered")
    if not hosts:
        with app.app_context():
            sweep = db.session.get(ReconSweep, sweep_id)
            _skip_remaining(sweep, "no host answered")
            _end(sweep, "completed", None)
        return
    if process.is_cancelled(sweep_id):
        return _fail(app, sweep_id, "ports", ("cancelled", None), discovered=True)

    # 2. port scan of the hosts that answered
    stage = _Stage(app, sweep_id, "ports")
    path = _write_list(sweep_id, "ports", [h["address"] for h in hosts])
    found, failed, _ = stage.run([nmap_path, "-sT", "-Pn", "--top-ports", str(options["top_ports"]), "--open", *common,
                                  "-iL", path], timeout)
    if failed:
        return _fail(app, sweep_id, "ports", failed, discovered=True)
    ports_by_host = {h["address"]: h["ports"] for h in found if h["ports"]}
    total = sum(len(p) for p in ports_by_host.values())
    with app.app_context():
        sweep = db.session.get(ReconSweep, sweep_id)
        for record in sweep.hosts:
            record.ports = json.dumps(ports_by_host.get(record.address, []))
        sweep.open_ports = total
        db.session.commit()
    stage.finish("completed", f"{total} open {'port' if total == 1 else 'ports'} on {len(ports_by_host)} "
                              f"{'host' if len(ports_by_host) == 1 else 'hosts'} (top {options['top_ports']} TCP ports)")
    if not ports_by_host:
        with app.app_context():
            sweep = db.session.get(ReconSweep, sweep_id)
            _skip_remaining(sweep, "no open ports to identify")
            _end(sweep, "completed", None)
        return
    if process.is_cancelled(sweep_id):
        return _fail(app, sweep_id, "services", ("cancelled", None), discovered=True)

    # 3. service and version detection on the ports found open
    stage = _Stage(app, sweep_id, "services")
    port_list = ",".join(str(p) for p in sorted({p["port"] for ports in ports_by_host.values() for p in ports}))
    path = _write_list(sweep_id, "services", sorted(ports_by_host, key=ipaddress.ip_address))
    found, failed, _ = stage.run([nmap_path, "-sV", "-Pn", "-p", port_list, "--open", *common, "-iL", path], timeout)
    if failed:
        return _fail(app, sweep_id, "services", failed, discovered=True)
    services = {h["address"]: {(p["port"], p["protocol"]): p for p in h["ports"]} for h in found}
    identified = 0
    with app.app_context():
        sweep = db.session.get(ReconSweep, sweep_id)
        for record in sweep.hosts:
            merged = []
            for p in json.loads(record.ports or "[]"):
                seen = services.get(record.address, {}).get((p["port"], p["protocol"]))
                if seen:
                    p = {**p, "service": seen["service"] or p["service"], "product": seen["product"], "version": seen["version"]}
                    identified += 1 if seen["product"] else 0
                merged.append(p)
            record.ports = json.dumps(merged)
        db.session.commit()
    stage.finish("completed", f"{identified} of {total} open ports identified by product")
    if process.is_cancelled(sweep_id):
        return _fail(app, sweep_id, "os", ("cancelled", None), discovered=True)

    # 4. OS fingerprint (opt-in)
    stage = _Stage(app, sweep_id, "os")
    if not options.get("os_detection"):
        stage.finish("skipped", "not requested")
    else:
        found, failed, result = stage.run([nmap_path, "-O", "-Pn", "--osscan-limit", "-p", port_list, *common,
                                           "-iL", path], timeout)
        refused = _os_refused(result) if failed and result is not None and failed[0] == "failed" else None
        if refused:
            stage.finish("skipped", f"OS detection needs administrator rights and Npcap: {refused}")
        elif failed:
            return _fail(app, sweep_id, "os", failed, discovered=True)
        else:
            guesses = {h["address"]: h for h in found if h["os_name"]}
            with app.app_context():
                sweep = db.session.get(ReconSweep, sweep_id)
                for record in sweep.hosts:
                    if record.address in guesses:
                        record.os_name = guesses[record.address]["os_name"]
                        record.os_accuracy = guesses[record.address]["os_accuracy"]
                db.session.commit()
            stage.finish("completed", f"OS guessed for {len(guesses)} of {len(ports_by_host)} hosts")
    with app.app_context():
        _end(db.session.get(ReconSweep, sweep_id), "completed", None)


# ── the current picture of a range ───────────────────────────────────
def discovered(sweep: ReconSweep) -> bool:
    """Host discovery finished, so the sweep's host list is a real observation
    of its block - even if a later stage failed or the sweep was cancelled."""
    return any(s["name"] == "discovery" and s["state"] == "completed" for s in json.loads(sweep.stages or "[]"))


def current_view(rng: ReconRange) -> dict:
    """Each address as the newest sweep that discovered its block last saw
    it. A newer sweep that covered an address and found nothing hides an
    older sighting: the host did not answer the last time anyone looked."""
    finished = [s for s in rng.sweeps if s.status not in SWEEP_ACTIVE and discovered(s)]   # newest first
    covered: list[ipaddress.IPv4Network] = []
    seen: set[str] = set()
    hosts = []
    for sweep in finished:
        for host in sweep.hosts:
            ip = ipaddress.ip_address(host.address)
            if host.address in seen or any(ip in net for net in covered):
                continue
            seen.add(host.address)
            hosts.append({**host.to_dict(), "sweep_cidr": sweep.cidr})
        covered.append(ipaddress.ip_network(sweep.cidr))
    hosts.sort(key=lambda h: ipaddress.ip_address(h["address"]))
    swept = [{"cidr": s.cidr, "finished_at": s.to_dict()["finished_at"], "sweep_id": s.id} for s in finished]
    return {"hosts": hosts, "swept": swept}


def recover_interrupted() -> int:
    """At startup: a sweep still marked active was interrupted when VISTA
    stopped. It is marked failed (or partial, if discovery finished) - never
    re-run automatically."""
    sweeps = ReconSweep.query.filter(ReconSweep.status.in_(SWEEP_ACTIVE)).all()
    for sweep in sweeps:
        stages = json.loads(sweep.stages or "[]")
        current = next((s["name"] for s in stages if s["state"] == "running"), None) \
            or next((s["name"] for s in stages if s["state"] == "pending"), None)
        if current:
            _set_stage(sweep, current, state="failed", detail="interrupted", finished_at=utcnow().isoformat())
        _end(sweep, "partial" if discovered(sweep) else "failed", "interrupted: VISTA stopped before this sweep finished")
    return len(sweeps)
