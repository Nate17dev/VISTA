"""The deep nmap scan: its command, progress, flaws, fallback and re-test.

The port table and timing lines were captured from nmap 7.80; the flaw blocks
follow nmap's documented vulns library format."""
import json

import pytest

from app.models import Finding, ScanJob, db
from app.scanning import nmap, process
from app.scanning.verify import retest
from conftest import start_scan, wait_for_scan

DEEP = """Stats: 0:00:05 elapsed; 0 hosts completed (1 up), 1 undergoing SYN Stealth Scan
SYN Stealth Scan Timing: About 38.14% done; ETC: 16:06 (0:00:03 remaining)
Nmap scan report for 127.0.0.1
Host is up, received user-set (0.00s latency).
Not shown: 65590 closed ports
PORT      STATE         SERVICE       VERSION
445/tcp   open          microsoft-ds?
8443/tcp  open          ssl/https-alt
| ssl-cert: Subject: commonName=x
|_Not valid after:  2030-01-01T00:00:00
| ssl-poodle: 
|   VULNERABLE:
|   SSL POODLE information leak
|     State: VULNERABLE
|     IDs:  BID:70574  CVE:CVE-2014-3566
|     Disclosure date: 2014-10-14
|     References:
|_      https://www.openssl.org/~bodo/ssl-poodle.pdf
| ssl-heartbleed: 
|   NOT VULNERABLE:
|   The Heartbleed Bug
|_    State: NOT VULNERABLE
53306/tcp open          mysql         MySQL 5.7
161/udp   open|filtered snmp
Device type: general purpose
OS details: Microsoft Windows 10 1809 - 1909

Host script results:
| smb-vuln-ms17-010: 
|   VULNERABLE:
|   Remote Code Execution vulnerability in Microsoft SMBv1 servers (ms17-010)
|     State: LIKELY VULNERABLE
|     IDs:  CVE:CVE-2017-0143
|     Risk factor: HIGH
|_      A critical remote code execution vulnerability exists

Nmap done: 1 IP address (1 host up) scanned in 150.00 seconds
"""


def deep_scan(client, **over):
    r = start_scan(client, scanners=["nmap"], options={"nmap": {"depth": "deep", **over}})
    assert r.status_code in (200, 201, 202), r.json
    scan = wait_for_scan(client, r.json["id"])
    return scan, scan["jobs"][0]


def test_the_deep_command_covers_every_port_with_safe_checks_only():
    args = nmap.build_deep_command("nmap", "10.0.0.5")
    assert {"-sS", "-sU", "-O", "-sV"} <= set(args) and "T:1-65535" in args[args.index("-p") + 1] and args[-1] == "10.0.0.5"
    checks = args[args.index("--script") + 1]
    assert "and safe and not (" in checks and all(k in checks for k in ("external", "broadcast", "intrusive", "dos", "exploit", "brute"))
    # nothing that hides the scan or its sender
    assert not {"-D", "-S", "-f", "--spoof-mac", "--data-length", "-g", "--source-port"} & set(args)
    plain = nmap.build_deep_command("nmap", "10.0.0.5", raw=False)
    assert "-sT" in plain and not {"-sS", "-sU", "-O"} & set(plain)


@pytest.mark.parametrize("raw", [{"depth": "max"}, {"script": "vuln"}, {"timeout_seconds": 5}, {"timeout_seconds": True}, []])
def test_bad_options_are_refused(client, authorized_asset, fake_scanners, raw):
    if raw == []:
        assert nmap.parse_options(raw, {"scans": {"timeout_seconds": 1800}}).depth == "standard"
        return
    assert start_scan(client, scanners=["nmap"], options={"nmap": raw}).status_code == 400


def test_a_standard_scan_is_unchanged(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, scanners=["nmap"]).json["id"])
    assert scan["status"] == "completed" and fake_scanners.calls[-1][1:3] == ["-sV", "-Pn"] and len(fake_scanners.calls[-1]) == 4


def test_a_deep_scan_stores_ports_flaws_and_the_system(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nmap"]["stdout"] = DEEP
    scan, job = deep_scan(client)
    assert job["status"] == "completed" and "-sS" in fake_scanners.calls[-1] and not job["warning"]
    found = {f["title"]: f for f in client.get(f"/api/scans/{scan['id']}/findings").json}
    assert set(found) == {"MySQL database exposure", "SSL POODLE information leak",
                          "Remote Code Execution vulnerability in Microsoft SMBv1 servers (ms17-010)"}
    poodle = found["SSL POODLE information leak"]
    assert poodle["port"] == 8443 and poodle["cve_ids"] == ["CVE-2014-3566"]
    smb = found["Remote Code Execution vulnerability in Microsoft SMBv1 servers (ms17-010)"]
    assert smb["severity"] == "high" and smb["port"] is None and "check it by hand" in smb["description"]
    notes = json.loads(db.session.get(ScanJob, job["id"]).parse_notes)
    assert notes["depth"] == "deep" and "Windows 10" in notes["os"] and len(notes["open_ports"]) == 3


def test_without_raw_packets_it_falls_back_and_says_so(client, authorized_asset, fake_scanners, monkeypatch):
    base = process.run

    def run(args, **kwargs):
        refused = "-sS" in args
        fake_scanners.outputs["nmap"].update(stdout="" if refused else DEEP, exit=1 if refused else 0)
        result = base(args, **kwargs)
        if refused:
            result.stderr_tail = "You requested a scan type which requires root privileges.\nQUITTING!"
        return result
    monkeypatch.setattr(process, "run", run)
    _, job = deep_scan(client)
    assert job["status"] == "completed" and "ordinary connections" in job["warning"] and "-sT" in fake_scanners.calls[-1]


def test_another_failure_is_not_retried(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nmap"].update(stdout="Failed to resolve", exit=1)
    _, job = deep_scan(client)
    assert job["status"] == "failed" and len([c for c in fake_scanners.calls if "-sV" in c]) == 1


def test_a_target_cannot_fake_a_flaw_in_text_nmap_quotes():
    quoted = DEEP.replace("| ssl-poodle: ", "| fingerprint-strings: ")
    assert [f.title for f in nmap.check_findings(quoted)] == ["Remote Code Execution vulnerability in Microsoft SMBv1 servers (ms17-010)"]


def test_progress_is_nmaps_own():
    assert nmap.progress("SYN Stealth Scan Timing: About 38.14% done; ETC: 16:06 (0:00:03 remaining)") == {"phase": "All TCP ports", "percent": 38}
    assert nmap.progress("NSE Timing: About 100.00% done")["percent"] == 99
    assert nmap.progress("445/tcp open microsoft-ds") is None


def test_a_retest_looks_at_the_findings_own_port(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nmap"]["stdout"] = DEEP
    scan, _ = deep_scan(client)
    rows = {f.title: f for f in Finding.query.filter_by(scan_id=scan["id"])}
    mysql, poodle = rows["MySQL database exposure"], rows["SSL POODLE information leak"]
    assert any(r.identity_key == mysql.identity_key for r in retest(mysql, "nmap"))
    assert "53306" in fake_scanners.calls[-1]
    assert any(r.identity_key == poodle.identity_key for r in retest(poodle, "nmap"))
    assert fake_scanners.calls[-1][-3:-1] == ["--script", "ssl-poodle"] and "8443" in fake_scanners.calls[-1]
    fake_scanners.outputs["nmap"]["stdout"] = "8443/tcp open ssl/https-alt\n"       # the check ran and is silent: fixed
    assert not any(r.identity_key == poodle.identity_key for r in retest(poodle, "nmap"))
    fake_scanners.outputs["nmap"]["stdout"] = "8443/tcp filtered https-alt\n"       # it never ran: proves nothing
    with pytest.raises(process.ToolFailed, match="did not answer"):
        retest(poodle, "nmap")


@pytest.mark.parametrize("key", [None, "exposure:mysql:3306", "nmap-check:--script-args x:80:t", "nmap-check:../x:80:t"])
def test_only_a_plain_check_name_is_run_again(key):
    assert nmap.script_of(key) is None
