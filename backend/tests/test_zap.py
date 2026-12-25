"""OWASP ZAP: parser, options, Automation Framework plan, command, progress,
detection, and the job / re-test paths.

The report and stdout fixtures are real ZAP 2.17.0 output captured against a
disposable local test server (scanner paths scrubbed)."""
import json
import time

import pytest

from conftest import ZAP_REPORT, ZAP_STDOUT, start_scan, wait_for_scan
from app.scanning import registry, settings as scan_settings, targets, zap


# ── parser ────────────────────────────────────────────────────────────
def test_parses_every_alert_of_the_real_report():
    findings = zap.parse_report(ZAP_REPORT)
    assert [f.title for f in findings] == [
        "Content Security Policy (CSP) Header Not Set",
        "Missing Anti-clickjacking Header",
        'Server Leaks Version Information via "Server" HTTP Response Header Field',
        "X-Content-Type-Options Header Missing",
    ]
    assert [f.severity for f in findings] == ["medium", "medium", "low", "low"]


def test_finding_fields_are_normalized():
    csp = zap.parse_report(ZAP_REPORT)[0]
    assert csp.scanner == "zap" and csp.identity_key == "zap:10038-1" and csp.template_id == "10038-1"
    assert csp.host == "127.0.0.1" and csp.port == 8099 and csp.protocol == "http"
    assert csp.url == "http://127.0.0.1:8099" and csp.method == "GET"
    assert csp.cwe_ids == ["CWE-693"] and "wasc:15" in csp.tags and "confidence:high" in csp.tags
    assert "http://127.0.0.1:8099/a.html" in csp.extracted and len(csp.extracted) == 5
    assert any(r.startswith("https://developer.mozilla.org") for r in csp.references)


def test_html_is_reduced_to_text_and_solution_kept():
    clickjacking = zap.parse_report(ZAP_REPORT)[1]
    assert "<p>" not in clickjacking.description and "Solution:" in clickjacking.description
    assert "frame-ancestors" in clickjacking.description


def test_no_cvss_or_critical_is_invented():
    for f in zap.parse_report(ZAP_REPORT):
        assert f.cvss_score is None and f.cvss_vector is None and f.severity != "critical"


def test_raw_alert_is_kept_as_evidence():
    f = zap.parse_report(ZAP_REPORT)[2]
    assert json.loads(f.evidence)["pluginid"] == "10036"


def test_false_positives_and_unknown_risks():
    report = json.loads(ZAP_REPORT)
    alerts = report["site"][0]["alerts"]
    alerts[0]["confidence"] = "0"
    alerts[1]["riskcode"] = "7"
    findings = zap.parse_report(json.dumps(report))
    assert len(findings) == 3 and findings[0].severity == "unclassified"


def test_fingerprint_is_stable_across_instance_order():
    report = json.loads(ZAP_REPORT)
    first = zap.parse_report(ZAP_REPORT)[0].fingerprint
    report["site"][0]["alerts"][0]["instances"].reverse()
    assert zap.parse_report(json.dumps(report))[0].fingerprint == first


@pytest.mark.parametrize("text", ['{"site": "x"}', "[]", "not json"])
def test_non_reports_are_rejected(text):
    with pytest.raises(ValueError):
        zap.parse_report(text)


# ── options, plan, command ───────────────────────────────────────────
DEFAULTS = {"zap": {"timeout_seconds": 1800}}


def test_defaults_are_baseline():
    opts = zap.parse_options(None, DEFAULTS)
    assert opts.mode == "baseline" and opts.timeout_seconds == 1800


@pytest.mark.parametrize("raw, message", [
    ({"mode": "attack"}, "baseline or active"),
    ({"spider_minutes": 0}, "between 1 and 60"),
    ({"active_minutes": True}, "whole number"),
    ({"timeout_seconds": 10}, "between 300"),
    ({"script": "x"}, "unsupported"),
    ("active", "must be an object"),
])
def test_invalid_options(raw, message):
    with pytest.raises(zap.OptionError, match=message):
        zap.parse_options(raw, DEFAULTS)


def test_baseline_plan_sends_no_attacks():
    plan = zap.build_plan("http://127.0.0.1:8099/", zap.parse_options(None, DEFAULTS), "C:/tmp", "report")
    assert [j["type"] for j in plan["jobs"]] == ["spider", "passiveScan-wait", "report"]
    assert plan["env"]["contexts"][0]["includePaths"] == ["\\Qhttp://127.0.0.1:8099\\E(?:[:/?#].*)?"]
    assert plan["env"]["parameters"]["failOnError"] is True


def test_active_plan_adds_the_active_scan_with_its_limit():
    opts = zap.parse_options({"mode": "active", "active_minutes": 7}, DEFAULTS)
    plan = zap.build_plan("https://app.lab/", opts, "C:/tmp", "report")
    active = next(j for j in plan["jobs"] if j["type"] == "activeScan")
    assert active["parameters"]["maxScanDurationInMins"] == 7
    assert plan["jobs"][-1]["type"] == "report"


def test_command_runs_the_jar_with_java_never_a_batch_file():
    args = zap.build_command("C:\\java.exe", "C:\\ZAP\\zap-2.17.0.jar", "C:\\home", "C:\\plan.yaml")
    assert args[:4] == ["C:\\java.exe", "-Xmx1g", "-jar", "C:\\ZAP\\zap-2.17.0.jar"]
    assert "-cmd" in args and "-silent" in args and args[args.index("-autorun") + 1] == "C:\\plan.yaml"
    assert not any(a.lower().endswith((".bat", ".sh")) for a in args)


def test_bare_hosts_become_http_urls():
    assert zap.target_url(targets.parse_target("10.0.0.5")) == "http://10.0.0.5/"
    assert zap.target_url(targets.parse_target("https://app.lab:8443/x")) == "https://app.lab:8443/x"


# ── progress and failures ────────────────────────────────────────────
def test_progress_from_real_output():
    plan = zap.build_plan("http://127.0.0.1:8099/", zap.parse_options(None, DEFAULTS), "C:/tmp", "report")
    p = zap.Progress(plan)
    snapshots = [s for s in (p.line(l) for l in ZAP_STDOUT.splitlines()) if s]
    assert snapshots[0] == {"phase": "spider", "jobs_done": 0, "jobs_total": 3, "percent": 0}
    assert snapshots[-1]["percent"] == 100 and snapshots[-1]["jobs_done"] == 3
    assert p.failed == []


def test_plan_failures_are_extracted():
    out = ("Job spider started\nJob spider failed to access URL http://127.0.0.1:8098/ : Connection refused\n"
           "Automation plan failures:\n\tJob spider failed to access URL http://127.0.0.1:8098/ : Connection refused\n")
    assert zap.plan_failures(out) == ["Job spider failed to access URL http://127.0.0.1:8098/ : Connection refused"]
    assert zap.plan_failures(ZAP_STDOUT) == []
    # stdout and the stderr tail are combined; the same message is reported once
    twice = out + "Job spider failed to access URL http://127.0.0.1:8098/ : Connection refused\n"
    assert len(zap.plan_failures(twice)) == 1


# ── detection ────────────────────────────────────────────────────────
@pytest.mark.parametrize("text, major", [
    ('openjdk version "21.0.12.1" 2026-08-18 LTS', 21),
    ('java version "1.8.0_401"', 8),
    ('openjdk version "17" 2021-09-14', 17),
    ("no java here", None),
])
def test_java_versions(text, major):
    assert registry.parse_java_major(text) == major


def test_jar_version_from_its_name():
    assert registry.zap_jar_version("C:\\ZAP\\zap-2.17.0.jar") == "2.17.0"
    assert registry.zap_jar_version("C:\\ZAP\\zap-extensions.jar") is None


def test_configured_jar_path_is_validated(tmp_path):
    jar = tmp_path / "zap-2.16.1.jar"
    jar.write_bytes(b"PK")
    assert registry.validate_path("zap", str(jar)) == str(jar)
    with pytest.raises(scan_settings.SettingsError, match="zap-2.17.0.jar"):
        registry.validate_path("zap", str(tmp_path / "evil.exe"))
    with pytest.raises(scan_settings.SettingsError, match="no file"):
        registry.validate_path("zap", str(tmp_path / "zap-9.9.9.jar"))


def test_old_java_is_reported(monkeypatch):
    monkeypatch.setattr(registry, "java_candidates", lambda cfg: ["C:\\old\\java.exe"])
    monkeypatch.setattr(registry, "probe", lambda args, **kw: (True, 'java version "1.8.0_401"'))
    info = registry.detect_java(scan_settings.load())
    assert not info["available"] and "too old" in info["message"]


# ── jobs and re-tests ────────────────────────────────────────────────
def test_zap_is_not_run_unless_requested(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client).json["id"])
    assert "zap" not in [j["scanner"] for j in scan["jobs"]]


def test_bad_zap_options_are_refused_before_a_scan_starts(client, authorized_asset, fake_scanners):
    resp = start_scan(client, scanners=["zap"], options={"zap": {"mode": "attack"}})
    assert resp.status_code == 400 and "baseline or active" in resp.json["error"]
    assert fake_scanners.calls == []


def test_zap_scanner_settings_validate_paths(client, monkeypatch):
    monkeypatch.setattr(registry, "validate_path", lambda kind, path, perl_path=None, bash_path=None: f"C:\\checked\\{kind}")
    body = client.put("/api/settings/scanners", json={"zap": {"path": "x", "java_path": "y", "timeout_seconds": 900}}).json
    assert body["zap"] == {"path": "C:\\checked\\zap", "java_path": "C:\\checked\\java", "timeout_seconds": 900}
    resp = client.put("/api/settings/scanners", json={"zap": {"timeout_seconds": 5}})
    assert resp.status_code == 400 and "between 300" in resp.json["error"]
    assert client.put("/api/settings/scanners", json={"zap": {"mode": "active"}}).status_code == 400


def test_zap_job_stores_findings_from_its_report(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"]).json["id"])
    job = scan["jobs"][0]
    assert job["status"] == "completed" and job["findings_count"] == 4 and job["parser"] == "json"
    assert job["progress"]["percent"] == 100
    args = fake_scanners.calls[-1]
    assert args[0] == "C:\\fake\\java.exe" and args[args.index("-jar") + 1] == "C:\\fake\\zap-2.17.0.jar"
    assert fake_scanners.zap_plan["jobs"][0]["parameters"]["url"] == "http://127.0.0.1:8099/"
    findings = client.get(f"/api/findings?scanner=zap&scan_id={scan['id']}").json
    assert {f["severity"] for f in findings} == {"medium", "low"}


def test_zap_failure_is_never_a_clean_scan(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["zap"] = {"stdout": "Job spider started\n", "exit": 1, "structured": None,
                                   "stderr": "Automation plan failures:\n\tJob spider failed to access URL: Connection refused\n"}
    scan = wait_for_scan(client, start_scan(client, scanners=["zap"]).json["id"])
    job = scan["jobs"][0]
    assert job["status"] == "failed" and "Connection refused" in job["error"]
    assert scan["status"] == "failed"


def _wait_verified(client, finding_id, timeout=8.0):
    deadline = time.time() + timeout
    while time.time() < deadline:
        status = client.get(f"/api/findings/{finding_id}").json["verify_status"]
        if status != "VERIFYING":
            return status
        time.sleep(0.05)
    raise AssertionError("verification did not finish")


def test_retest_uses_the_original_mode(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"],
                                            options={"zap": {"mode": "active", "active_minutes": 2}}).json["id"])
    finding = client.get(f"/api/scans/{scan['id']}/findings").json[0]
    fake_scanners.zap_plan = None
    assert client.post(f"/api/findings/{finding['id']}/verify", json={}).status_code == 202
    assert _wait_verified(client, finding["id"]) == "STILL_DETECTED"
    assert "activeScan" in [j["type"] for j in fake_scanners.zap_plan["jobs"]]


def test_retest_without_the_alert_is_fixed_and_a_failed_run_is_not(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"]).json["id"])
    first, second = client.get(f"/api/scans/{scan['id']}/findings").json[:2]
    report = json.loads(ZAP_REPORT)
    report["site"][0]["alerts"] = [a for a in report["site"][0]["alerts"] if f"zap:{a['alertRef']}" != first["fingerprint"]
                                   and a["alert"] != first["title"]]
    fake_scanners.outputs["zap"]["structured"] = json.dumps(report)
    client.post(f"/api/findings/{first['id']}/verify", json={})
    assert _wait_verified(client, first["id"]) == "FIXED"
    fake_scanners.outputs["zap"] = {"stdout": "", "exit": 1, "structured": None, "stderr": "Automation plan failures:\n\tx\n"}
    client.post(f"/api/findings/{second['id']}/verify", json={})
    assert _wait_verified(client, second["id"]) == "VERIFY_FAILED"


# ── AJAX spider ───────────────────────────────────────────────────────
def test_ajax_spider_is_off_by_default_and_validated():
    opts = zap.parse_options(None, DEFAULTS)
    assert opts.ajax_spider is False and opts.ajax_minutes == 5
    assert zap.parse_options({"ajax_spider": True, "ajax_minutes": 12}, DEFAULTS).ajax_minutes == 12
    for raw, message in (({"ajax_spider": "yes"}, "true or false"), ({"ajax_minutes": 0}, "between 1 and 60"),
                         ({"ajax_minutes": 61}, "between 1 and 60")):
        with pytest.raises(zap.OptionError, match=message):
            zap.parse_options(raw, DEFAULTS)


def test_ajax_spider_follows_links_only_inside_the_target():
    opts = zap.parse_options({"ajax_spider": True, "ajax_minutes": 4}, DEFAULTS)
    plan = zap.build_plan("http://127.0.0.1:3000/", opts, "C:/tmp", "report", ajax_browser="chrome-headless")
    assert [j["type"] for j in plan["jobs"]] == ["spider", "spiderAjax", "passiveScan-wait", "report"]
    p = plan["jobs"][1]["parameters"]
    assert p["browserId"] == "chrome-headless" and p["maxDuration"] == 4 and p["url"] == "http://127.0.0.1:3000/"
    assert p["clickDefaultElems"] is False and p["elements"] == ["a"]          # no buttons, no form submits
    assert p["randomInputs"] is False                                         # nothing typed into forms
    assert p["inScopeOnly"] is True and p["scopeCheck"] == "Strict" and p["context"] == "vista"
    with pytest.raises(zap.OptionError, match="needs a browser"):
        zap.build_plan("http://127.0.0.1:3000/", opts, "C:/tmp", "report")


def test_baseline_plan_without_ajax_is_unchanged():
    plan = zap.build_plan("http://127.0.0.1:3000/", zap.parse_options(None, DEFAULTS), "C:/tmp", "report",
                          ajax_browser="chrome-headless")
    assert "spiderAjax" not in [j["type"] for j in plan["jobs"]]


def test_command_points_zap_at_the_matched_driver_and_runs_offline():
    args = zap.build_command("C:\\java.exe", "C:\\ZAP\\zap-2.17.0.jar", "C:\\home", "C:\\plan.yaml",
                             browser="chrome-headless", driver="C:\\drivers\\chromedriver.exe")
    assert args[args.index("-config") + 1] == "selenium.chromeDriver=C:\\drivers\\chromedriver.exe"
    assert args.index("-config") < args.index("-autorun") and args[-1] == "C:\\plan.yaml"
    assert "-config" not in zap.build_command("C:\\java.exe", "C:\\z.jar", "C:\\home", "C:\\plan.yaml")
    env = zap.process_env({"PATH": "x"})
    assert env["SE_OFFLINE"] == "true" and env["SE_AVOID_STATS"] == "true" and env["PATH"] == "x"


def _fake_browsers(monkeypatch, *, chrome=None, edge=None, firefox=None, drivers=None):
    """Browsers as {path: version}; drivers as {path: version}."""
    installed = {"chrome-headless": chrome, "edge-headless": edge, "firefox-headless": firefox}
    drivers = drivers or {}
    monkeypatch.setattr(registry, "_browser_paths", lambda b: [b] if installed[b] else [])
    monkeypatch.setattr(registry, "_existing", lambda paths: [p for p in paths if p and (p in installed or p in drivers)])
    monkeypatch.setattr(registry, "browser_version", lambda path: installed[path])
    monkeypatch.setattr(registry, "driver_version", lambda path: drivers.get(path))
    monkeypatch.setattr(registry.shutil, "which", lambda name: name if name in drivers else None)
    monkeypatch.setattr(registry, "_bundled_driver", lambda jar, exe: f"bundled-{exe}" if f"bundled-{exe}" in drivers else None)


def test_ajax_needs_a_driver_of_the_browsers_major_version(monkeypatch):
    for var in ("VISTA_CHROMEDRIVER_PATH", "VISTA_EDGEDRIVER_PATH", "VISTA_GECKODRIVER_PATH"):
        monkeypatch.delenv(var, raising=False)
    # this machine: Chrome 159 with ZAP's bundled ChromeDriver 143, Edge without a driver
    _fake_browsers(monkeypatch, chrome="159.0.8154.59", edge="159.0.4402.55", drivers={"bundled-chromedriver": "143.0.7499.42"})
    info = registry.detect_ajax("C:\\ZAP\\zap-2.17.0.jar")
    assert info["available"] is False
    assert "Chrome 159.0.8154.59 needs chromedriver 159; found 143.0.7499.42" in info["message"]
    assert "Edge 159.0.4402.55 has no msedgedriver" in info["message"] and "VISTA_CHROMEDRIVER_PATH" in info["message"]


def test_ajax_uses_a_matching_driver_from_path(monkeypatch):
    monkeypatch.delenv("VISTA_CHROMEDRIVER_PATH", raising=False)
    _fake_browsers(monkeypatch, chrome="159.0.8154.59",
                   drivers={"bundled-chromedriver": "143.0.7499.42", "chromedriver": "159.0.8154.10"})
    info = registry.detect_ajax("C:\\ZAP\\zap-2.17.0.jar")
    assert info["available"] and info["browser"] == "chrome-headless" and info["driver"] == "chromedriver"
    assert info["driver_version"] == "159.0.8154.10"


def test_firefox_drivers_need_no_version_match(monkeypatch):
    _fake_browsers(monkeypatch, firefox="140.0", drivers={"bundled-geckodriver": "0.36.0"})
    info = registry.detect_ajax("C:\\ZAP\\zap-2.17.0.jar")
    assert info["available"] and info["browser"] == "firefox-headless" and info["driver"] == "bundled-geckodriver"


def test_no_browser_at_all(monkeypatch):
    _fake_browsers(monkeypatch)
    assert "No Chrome, Edge or Firefox was found" in registry.detect_ajax("C:\\ZAP\\zap.jar")["message"]


def _zap_with_ajax(monkeypatch, fake_scanners, ajax):
    original = fake_scanners.info
    monkeypatch.setattr(fake_scanners, "info", lambda name: {**original(name), **({"ajax_spider": ajax} if name == "zap" else {})})


def test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(client, authorized_asset, fake_scanners, monkeypatch):
    _zap_with_ajax(monkeypatch, fake_scanners, {"available": False, "message": "Chrome 159 needs chromedriver 159"})
    resp = start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"], options={"zap": {"ajax_spider": True}})
    assert resp.status_code == 409 and "chromedriver 159" in resp.json["error"]
    assert fake_scanners.calls == []
    ok = start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"])     # without it, ZAP still runs
    assert ok.status_code == 201
    wait_for_scan(client, ok.json["id"])


def test_zap_job_runs_the_ajax_spider_with_the_matched_browser(client, authorized_asset, fake_scanners, monkeypatch):
    _zap_with_ajax(monkeypatch, fake_scanners, {"available": True, "browser": "chrome-headless",
                                                "driver": "C:\\drivers\\chromedriver.exe", "driver_version": "159.0"})
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"],
                                            options={"zap": {"ajax_spider": True, "ajax_minutes": 3}}).json["id"])
    assert scan["jobs"][0]["status"] == "completed"
    ajax = next(j for j in fake_scanners.zap_plan["jobs"] if j["type"] == "spiderAjax")
    assert ajax["parameters"]["browserId"] == "chrome-headless" and ajax["parameters"]["maxDuration"] == 3
    args = fake_scanners.calls[-1]
    assert "selenium.chromeDriver=C:\\drivers\\chromedriver.exe" in args
    assert fake_scanners.envs["zap"]["SE_OFFLINE"] == "true"


def test_ajax_availability_that_changes_before_the_run_fails_the_job_without_traffic(client, authorized_asset, fake_scanners, monkeypatch):
    # Available when the scan is submitted; gone by the time the job starts (Chrome updated meanwhile).
    lookups = []
    original = fake_scanners.info

    def info(name):
        base = original(name)
        if name != "zap":
            return base
        lookups.append(name)
        ajax = ({"available": True, "browser": "chrome-headless", "driver": r"C:\d.exe"} if len(lookups) == 1
                else {"available": False, "message": "Chrome was updated: needs chromedriver 160"})
        return {**base, "ajax_spider": ajax}
    monkeypatch.setattr(fake_scanners, "info", info)
    resp = start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"], options={"zap": {"ajax_spider": True}})
    assert resp.status_code == 201
    job = wait_for_scan(client, resp.json["id"])["jobs"][0]
    assert job["status"] == "failed" and "chromedriver 160" in job["error"]
    assert fake_scanners.calls == [] and fake_scanners.published == {}   # ZAP never started


def test_zaps_log_is_kept_on_the_job(client, authorized_asset, fake_scanners):
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:8099/", scanners=["zap"]).json["id"])
    notes = scan["jobs"][0]["parse_notes"]
    assert "Job spider started" in notes["zap_log"]


def test_log_tail_keeps_the_end_and_drops_blank_lines():
    text = "\n".join(f"line {i}" for i in range(500)) + "\n\n   \n"
    tail = zap.log_tail(text)
    assert tail.splitlines()[0] == "line 300" and tail.splitlines()[-1] == "line 499"
    assert len(zap.log_tail("x" * 40000)) == zap.LOG_TAIL_CHARS

def test_plan_excludes_everything_off_the_target_site():
    # Found live: with includePaths alone, an active scan of one port attacked
    # another port of the same host that the site linked to.
    import re
    def excluded(target, url):
        plan = zap.build_plan(target, zap.ZapOptions(mode="active"), "C:/tmp", "report")
        return any(re.fullmatch(p, url, re.I) for p in plan["env"]["contexts"][0]["excludePaths"])
    site = "https://app.example.com"
    for url in ("", "/", "/a/b?c=d", "?q=1", "#x", ":443/a"):
        assert not excluded(site + "/start", site + url), url
    for url in ("https://app.example.com.evil.net/", "https://app.example.com:8443/", "http://app.example.com/",
                "https://appXexample.com/", "https://other.example.com/?u=https://app.example.com/"):
        assert excluded(site + "/start", url), url
    assert excluded("http://127.0.0.1:1809", "http://127.0.0.1:18090/ext")


def test_each_zap_gets_its_own_free_port():
    args = zap.build_command("java", "zap.jar", "home", "plan.yaml")
    assert 1024 < int(args[args.index("-port") + 1]) < 65536
