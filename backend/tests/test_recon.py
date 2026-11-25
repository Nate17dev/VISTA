import ipaddress
import json
import time

import pytest

from app.models import Event, ReconRange, ReconSweep, db
from app.scanning import process, recon, registry, settings as scan_settings


def host_xml(address, state="up", hostname=None, ports=(), os_name=None, accuracy=None):
    names = f'<hostnames><hostname name="{hostname}" type="PTR"/></hostnames>' if hostname else "<hostnames/>"
    port_xml = "".join(
        f'<port protocol="tcp" portid="{p["port"]}"><state state="{p.get("state", "open")}"/>'
        + (f'<service name="{p["service"]}"' + (f' product="{p["product"]}"' if p.get("product") else "")
           + (f' version="{p["version"]}"' if p.get("version") else "") + "/>" if p.get("service") else "")
        + "</port>"
        for p in ports)
    os_xml = f'<os><osmatch name="{os_name}" accuracy="{accuracy}"/></os>' if os_name else ""
    return (f'<host><status state="{state}" reason="syn-ack"/><address addr="{address}" addrtype="ipv4"/>'
            f'{names}<ports>{port_xml}</ports>{os_xml}</host>')


def nmap_xml(*hosts):
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE nmaprun>\n<nmaprun scanner="nmap" version="7.95">\n'
            '<taskprogress task="Ping Scan" time="1" percent="42.15" remaining="3"/>\n'
            + "\n".join(hosts) + '\n<runstats><finished time="1" exit="success"/></runstats></nmaprun>\n')


class FakeNmap:
    """nmap replaced by canned XML per stage, keyed by the stage's own flag."""

    def __init__(self):
        self.calls: list[list[str]] = []
        self.lists: dict[str, str] = {}
        self.outputs = {
            "-sn": {"stdout": nmap_xml(host_xml("10.20.0.5", hostname="web-01.lab"), host_xml("10.20.0.9"),
                                       host_xml("10.20.0.7", state="down"))},
            "-sT": {"stdout": nmap_xml(host_xml("10.20.0.5", ports=[{"port": 22, "service": "ssh"}, {"port": 443, "service": "https"}]),
                                       host_xml("10.20.0.9"))},
            "-sV": {"stdout": nmap_xml(host_xml("10.20.0.5", ports=[
                {"port": 22, "service": "ssh", "product": "OpenSSH", "version": "9.6"},
                {"port": 443, "service": "https", "product": "nginx", "version": "1.24"}]))},
            "-O": {"stdout": nmap_xml(host_xml("10.20.0.5", os_name="Linux 5.0 - 5.14", accuracy=98))},
        }

    def stage_of(self, args):
        return next(flag for flag in ("-sn", "-sT", "-sV", "-O") if flag in args)

    def run(self, args, *, key=None, timeout, on_line=None, on_stderr=None, capture=True, cwd=None, max_stdout_bytes=None):
        self.calls.append(list(args))
        flag = self.stage_of(args)
        if "-iL" in args:
            with open(args[args.index("-iL") + 1], encoding="ascii") as fh:
                self.lists[flag] = fh.read()
        spec = self.outputs[flag]
        result = process.ProcessResult(args=list(args), started_at=process._now())
        if spec.get("block"):
            deadline = time.time() + 5
            while not process.is_cancelled(key) and time.time() < deadline:
                time.sleep(0.02)
            result.cancelled, result.exit_code, result.ended_at = True, 1, process._now()
            return result
        for line in spec["stdout"].splitlines(keepends=True):
            if on_line:
                on_line(line)
        result.exit_code = spec.get("exit", 0)
        result.stdout = spec["stdout"]
        result.stderr_tail = spec.get("stderr", "")
        result.ended_at = process._now()
        return result


@pytest.fixture()
def fake_nmap(monkeypatch):
    fake = FakeNmap()
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: {
        "name": "nmap", "available": True, "path": "C:\\fake\\nmap.exe", "version": "7.95", "message": None})
    monkeypatch.setattr(process, "run", fake.run)
    scan_settings.update({"security": {"lab_targets": ["10.20.0.0/16"]}})
    yield fake
    scan_settings.update({"security": {"lab_targets": []}})


def add_range(client, cidr="10.20.0.0/16", authorized=True, **extra):
    body = {"cidr": cidr, "label": "lab", "environment": "lab", **extra}
    if authorized:
        body.update(authorized=True, authorization_ref="LAB-42", authorized_by="tester")
    return client.post("/api/recon/ranges", json=body)


def start_sweep(client, range_id, **payload):
    return client.post(f"/api/recon/ranges/{range_id}/sweeps", json={"confirm_authorized": True, "actor": "tester", **payload})


def wait_for_sweep(client, sweep_id, timeout=8.0):
    deadline = time.time() + timeout
    while time.time() < deadline:
        current = client.get(f"/api/recon/sweeps/{sweep_id}").json
        if current["status"] not in recon.SWEEP_ACTIVE:
            return current
        time.sleep(0.05)
    raise AssertionError("sweep did not finish")


def stage(sweep, name):
    return next(s for s in sweep["stages"] if s["name"] == name)


# ── validation and policy ────────────────────────────────────────────
@pytest.mark.parametrize("raw, expected", [
    ("10.0.0.5/24", "10.0.0.0/24"),
    ("  192.168.1.0/28 ", "192.168.1.0/28"),
    ("8.8.8.8", "8.8.8.8/32"),
    ("172.16.0.0/16", "172.16.0.0/16"),
])
def test_parse_cidr_normalizes(raw, expected):
    assert str(recon.parse_cidr(raw)) == expected


@pytest.mark.parametrize("raw, message", [
    ("", "required"),
    (None, "required"),
    ("10.0.0.0/33", "not a valid"),
    ("10.0.0.0/24; rm -rf /", "not a valid"),
    ("-sS 10.0.0.0/24", "not a valid"),
    ("fd00::/120", "IPv4"),
    ("10.0.0.0/15", "larger than a /16"),
    ("224.0.0.0/24", "multicast"),
    ("0.0.0.0/16", "this network"),
    ("240.1.0.0/16", "reserved"),
])
def test_parse_cidr_rejects(raw, message):
    with pytest.raises(recon.RangeError, match=message):
        recon.parse_cidr(raw)


def test_internal_range_needs_a_covering_lab_target():
    net = ipaddress.ip_network("10.20.0.0/16")
    with pytest.raises(recon.RangeRefused, match="private network"):
        recon.check_range(net, [])
    with pytest.raises(recon.RangeRefused):
        recon.check_range(net, ["10.20.4.0/24"])          # covers only part of it
    with pytest.raises(recon.RangeRefused):
        recon.check_range(net, ["lab.internal"])          # a hostname never covers a range
    recon.check_range(net, ["10.0.0.0/8"])
    recon.check_range(ipaddress.ip_network("10.20.4.0/24"), ["10.20.0.0/16"])


def test_public_range_needs_no_lab_listing_but_documentation_space_does():
    recon.check_range(ipaddress.ip_network("8.8.8.0/24"), [])
    with pytest.raises(recon.RangeRefused, match="documentation"):
        recon.check_range(ipaddress.ip_network("198.51.100.0/24"), [])


def test_metadata_addresses_are_always_excluded():
    assert recon.excluded(ipaddress.ip_network("169.254.169.0/24")) == ["169.254.169.254"]
    assert recon.excluded(ipaddress.ip_network("10.0.0.0/24")) == []


@pytest.mark.parametrize("raw, error", [
    ({"top_ports": 50}, "top_ports"),
    ({"top_ports": True}, "top_ports"),
    ({"os_detection": "yes"}, "os_detection"),
    ({"aggressive": True}, "unknown"),
    ("fast", "object"),
])
def test_parse_options_rejects(raw, error):
    with pytest.raises(recon.RangeError, match=error):
        recon.parse_options(raw)


def test_parse_options_defaults():
    assert recon.parse_options(None) == {"top_ports": 100, "os_detection": False}


# ── nmap XML ─────────────────────────────────────────────────────────
def test_parse_xml_reads_up_hosts_ports_services_and_os():
    text = nmap_xml(
        host_xml("10.0.0.1", hostname="gw.lab", ports=[{"port": 22, "service": "ssh", "product": "OpenSSH", "version": "9.6"},
                                                       {"port": 80, "state": "closed", "service": "http"}],
                 os_name="Linux 5.X", accuracy=96),
        host_xml("10.0.0.2", state="down"))
    hosts = recon.parse_xml(text)
    assert [h["address"] for h in hosts] == ["10.0.0.1"]
    assert hosts[0]["hostname"] == "gw.lab"
    assert hosts[0]["ports"] == [{"port": 22, "protocol": "tcp", "service": "ssh", "product": "OpenSSH", "version": "9.6"}]
    assert (hosts[0]["os_name"], hosts[0]["os_accuracy"]) == ("Linux 5.X", 96)


def test_parse_xml_with_no_hosts_up_is_an_empty_result():
    assert recon.parse_xml(nmap_xml()) == []


@pytest.mark.parametrize("text", ["", "Starting Nmap 7.95\n", "<nmaprun><host>", '<!DOCTYPE x [<!ENTITY a "b">]><nmaprun/>'])
def test_unreadable_xml_is_an_error_not_an_empty_result(text):
    with pytest.raises(ValueError):
        recon.parse_xml(text)


def test_progress_percent():
    assert recon.progress_percent('<taskprogress task="Ping Scan" time="1" percent="42.15" remaining="3"/>') == 42.1
    assert recon.progress_percent("<host>") is None


# ── ranges API ───────────────────────────────────────────────────────
def test_range_registration_normalizes_and_rejects_duplicates(client):
    created = add_range(client, cidr="10.20.3.7/16")
    assert created.status_code == 201
    assert created.json["cidr"] == "10.20.0.0/16"
    assert created.json["size"] == 65536
    assert created.json["policy"]["allowed"] is False      # internal and not a lab target yet
    assert add_range(client, cidr="10.20.0.0/16").status_code == 409
    assert add_range(client, cidr="10.0.0.0/8").status_code == 400
    events = Event.query.filter_by(kind="recon", action="range_registered").all()
    assert len(events) == 1 and "10.20.0.0/16" in events[0].message


def test_authorization_requires_a_reference_and_an_approver(client):
    assert client.post("/api/recon/ranges", json={"cidr": "10.20.0.0/24", "authorized": True}).status_code == 400
    rng = add_range(client, cidr="10.20.0.0/24", authorized=False).json
    assert rng["authorized"] is False
    bad = client.put(f"/api/recon/ranges/{rng['id']}/authorization", json={"authorized": True, "authorized_by": "x"})
    assert bad.status_code == 400
    good = client.put(f"/api/recon/ranges/{rng['id']}/authorization",
                      json={"authorized": True, "authorization_ref": "CHG-7", "authorized_by": "owner"})
    assert good.json["authorized"] is True and good.json["authorization_ref"] == "CHG-7"


def test_sweep_refusals(client, fake_nmap):
    unauthorized = add_range(client, cidr="10.20.1.0/24", authorized=False).json
    assert start_sweep(client, unauthorized["id"]).status_code == 403
    rng = add_range(client).json
    assert client.post(f"/api/recon/ranges/{rng['id']}/sweeps", json={}).status_code == 400   # not confirmed
    assert start_sweep(client, rng["id"], cidr="10.21.0.0/24").status_code == 400            # outside the range
    assert start_sweep(client, rng["id"], options={"top_ports": 7}).status_code == 400
    scan_settings.update({"security": {"lab_targets": []}})
    refused = start_sweep(client, rng["id"])
    assert refused.status_code == 403 and "lab target" in refused.json["error"]
    assert fake_nmap.calls == []


def test_one_active_sweep_per_range(client, fake_nmap):
    fake_nmap.outputs["-sn"]["block"] = True
    rng = add_range(client).json
    first = start_sweep(client, rng["id"])
    assert first.status_code == 202
    clash = start_sweep(client, rng["id"])
    assert clash.status_code == 409
    client.post(f"/api/recon/sweeps/{first.json['id']}/cancel")
    assert wait_for_sweep(client, first.json["id"])["status"] == "cancelled"


# ── a full sweep ─────────────────────────────────────────────────────
def test_full_sweep_runs_four_stages_and_stores_what_nmap_saw(client, fake_nmap):
    rng = add_range(client).json
    started = start_sweep(client, rng["id"], options={"top_ports": 1000, "os_detection": True})
    assert started.status_code == 202
    sweep = wait_for_sweep(client, started.json["id"])

    assert sweep["status"] == "completed", sweep
    assert [s["state"] for s in sweep["stages"]] == ["completed"] * 4
    assert sweep["hosts_up"] == 2 and sweep["open_ports"] == 2 and sweep["addresses"] == 65536
    web = next(h for h in sweep["hosts"] if h["address"] == "10.20.0.5")
    assert web["hostname"] == "web-01.lab"
    assert web["ports"] == [
        {"port": 22, "protocol": "tcp", "service": "ssh", "product": "OpenSSH", "version": "9.6"},
        {"port": 443, "protocol": "tcp", "service": "https", "product": "nginx", "version": "1.24"},
    ]
    assert (web["os_name"], web["os_accuracy"]) == ("Linux 5.0 - 5.14", 98)
    quiet = next(h for h in sweep["hosts"] if h["address"] == "10.20.0.9")
    assert quiet["ports"] == [] and quiet["os_name"] is None
    assert "10.20.0.7" not in {h["address"] for h in sweep["hosts"]}    # reported down

    discovery, ports, services, os_scan = fake_nmap.calls
    assert "-sn" in discovery and discovery[-1] == "10.20.0.0/16"
    assert ports[ports.index("--top-ports") + 1] == "1000" and "-sT" in ports
    assert fake_nmap.lists["-sT"].split() == ["10.20.0.5", "10.20.0.9"]
    assert fake_nmap.lists["-sV"].split() == ["10.20.0.5"]                # only hosts with open ports
    assert services[services.index("-p") + 1] == "22,443"
    assert "-O" in os_scan
    assert all(isinstance(a, str) and not a.startswith(";") for call in fake_nmap.calls for a in call)

    actions = [e.action for e in Event.query.filter_by(ref_id=sweep["id"]).order_by(Event.ts).all()]
    assert actions == ["sweep_started", "sweep_completed"]


def test_os_detection_is_skipped_unless_requested(client, fake_nmap):
    rng = add_range(client).json
    sweep = wait_for_sweep(client, start_sweep(client, rng["id"]).json["id"])
    assert sweep["status"] == "completed"
    assert stage(sweep, "os") == {**stage(sweep, "os"), "state": "skipped", "detail": "not requested"}
    assert not any("-O" in call for call in fake_nmap.calls)


def test_os_detection_without_privileges_is_skipped_with_nmaps_reason(client, fake_nmap):
    fake_nmap.outputs["-O"] = {"stdout": "", "exit": 1,
                               "stderr": "TCP/IP fingerprinting (for OS scan) requires root privileges.\nQUITTING!\n"}
    rng = add_range(client).json
    sweep = wait_for_sweep(client, start_sweep(client, rng["id"], options={"os_detection": True}).json["id"])
    assert sweep["status"] == "completed"
    os_stage = stage(sweep, "os")
    assert os_stage["state"] == "skipped" and "administrator" in os_stage["detail"] and "QUITTING" in os_stage["detail"]


def test_no_host_answering_completes_with_later_stages_skipped(client, fake_nmap):
    fake_nmap.outputs["-sn"] = {"stdout": nmap_xml(host_xml("10.20.0.7", state="down"))}
    rng = add_range(client).json
    sweep = wait_for_sweep(client, start_sweep(client, rng["id"]).json["id"])
    assert sweep["status"] == "completed" and sweep["hosts_up"] == 0
    assert [s["state"] for s in sweep["stages"]] == ["completed", "skipped", "skipped", "skipped"]
    assert len(fake_nmap.calls) == 1


def test_failed_discovery_fails_the_sweep(client, fake_nmap):
    fake_nmap.outputs["-sn"] = {"stdout": "", "exit": 2, "stderr": "nmap: something broke\n"}
    rng = add_range(client).json
    sweep = wait_for_sweep(client, start_sweep(client, rng["id"]).json["id"])
    assert sweep["status"] == "failed" and "code 2" in sweep["error"]
    assert stage(sweep, "discovery")["state"] == "failed"
    assert client.get(f"/api/recon/ranges/{rng['id']}").json["hosts"] == []


def test_unreadable_discovery_output_fails_instead_of_reporting_nothing(client, fake_nmap):
    fake_nmap.outputs["-sn"] = {"stdout": "<nmaprun><host><status state=\"up\"", "exit": 0}
    rng = add_range(client).json
    sweep = wait_for_sweep(client, start_sweep(client, rng["id"]).json["id"])
    assert sweep["status"] == "failed" and "could not be read" in sweep["error"]


def test_a_later_stage_failing_keeps_the_hosts_that_answered(client, fake_nmap):
    fake_nmap.outputs["-sV"] = {"stdout": "", "exit": 1, "stderr": "service scan failed\n"}
    rng = add_range(client).json
    sweep = wait_for_sweep(client, start_sweep(client, rng["id"]).json["id"])
    assert sweep["status"] == "partial"
    assert [s["state"] for s in sweep["stages"]] == ["completed", "completed", "failed", "skipped"]
    view = client.get(f"/api/recon/ranges/{rng['id']}").json
    assert [h["address"] for h in view["hosts"]] == ["10.20.0.5", "10.20.0.9"]


def test_cancelling_a_running_sweep(client, fake_nmap):
    fake_nmap.outputs["-sT"]["block"] = True
    rng = add_range(client).json
    sweep_id = start_sweep(client, rng["id"]).json["id"]
    deadline = time.time() + 5
    while time.time() < deadline and not any("-sT" in c for c in fake_nmap.calls):
        time.sleep(0.02)
    client.post(f"/api/recon/sweeps/{sweep_id}/cancel")
    sweep = wait_for_sweep(client, sweep_id)
    assert sweep["status"] == "cancelled"
    assert [s["state"] for s in sweep["stages"]] == ["completed", "cancelled", "cancelled", "cancelled"]
    # discovery finished before the cancel, so what answered still counts
    assert len(client.get(f"/api/recon/ranges/{rng['id']}").json["hosts"]) == 2


def test_block_sweep_and_metadata_exclusion(client, fake_nmap):
    scan_settings.update({"security": {"lab_targets": ["169.254.169.0/24"]}})
    rng = add_range(client, cidr="169.254.169.0/24").json
    sweep = wait_for_sweep(client, start_sweep(client, rng["id"]).json["id"])
    discovery = fake_nmap.calls[0]
    assert discovery[discovery.index("--exclude") + 1] == "169.254.169.254"
    assert sweep["addresses"] == 255


# ── the range's current picture ──────────────────────────────────────
def test_newer_sweep_hides_hosts_it_no_longer_saw_but_only_inside_its_block(client, fake_nmap, app):
    rng = add_range(client).json
    wait_for_sweep(client, start_sweep(client, rng["id"]).json["id"])
    fake_nmap.outputs["-sn"] = {"stdout": nmap_xml(host_xml("10.20.0.5", hostname="web-01.lab"))}
    # a newer sweep of just 10.20.0.0/29: .5 still up; .9 is outside it, so its older sighting stands
    wait_for_sweep(client, start_sweep(client, rng["id"], cidr="10.20.0.0/29").json["id"])
    view = client.get(f"/api/recon/ranges/{rng['id']}").json
    assert [h["address"] for h in view["hosts"]] == ["10.20.0.5", "10.20.0.9"]
    assert view["hosts"][0]["sweep_cidr"] == "10.20.0.0/29"
    assert view["hosts"][1]["sweep_cidr"] == "10.20.0.0/16"
    # a newer sweep of 10.20.0.8/29 where .9 no longer answers hides it
    fake_nmap.outputs["-sn"] = {"stdout": nmap_xml()}
    wait_for_sweep(client, start_sweep(client, rng["id"], cidr="10.20.0.8/29").json["id"])
    view = client.get(f"/api/recon/ranges/{rng['id']}").json
    assert [h["address"] for h in view["hosts"]] == ["10.20.0.5"]
    assert [s["cidr"] for s in view["swept"]] == ["10.20.0.8/29", "10.20.0.0/29", "10.20.0.0/16"]


def test_interrupted_sweeps_are_marked_at_startup(app):
    rng = ReconRange(cidr="10.20.0.0/24", label="lab", authorized=True, authorization_ref="X", authorized_by="y")
    db.session.add(rng)
    db.session.flush()
    stages = [{"name": n, "state": s, "started_at": None, "finished_at": None, "detail": None, "percent": None}
              for n, s in zip(recon.STAGES, ("completed", "running", "pending", "pending"))]
    running = ReconSweep(range_id=rng.id, cidr=rng.cidr, status="running", stages=json.dumps(stages))
    queued = ReconSweep(range_id=rng.id, cidr=rng.cidr, status="queued",
                        stages=json.dumps([{**s, "state": "pending"} for s in stages]))
    db.session.add_all([running, queued])
    db.session.commit()
    assert recon.recover_interrupted() == 2
    assert running.status == "partial" and queued.status == "failed"
    states = [s["state"] for s in json.loads(running.stages)]
    assert states == ["completed", "failed", "skipped", "skipped"]
    assert "interrupted" in running.error
