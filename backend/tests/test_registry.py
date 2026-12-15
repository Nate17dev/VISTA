"""Scanner detection, version parsing, path validation and diagnostics.
Version strings are the ones the real tools print (captured from Nuclei
3.11.1, Strawberry Perl 5.42, nmap 7.9x and Nikto's documented output)."""
import os
import threading
import time

import pytest

from app.scanning import process, registry, settings as scan_settings

NUCLEI_VERSION_OUT = ("[\x1b[34mINF\x1b[0m] Nuclei Engine Version: v3.11.1\n"
                      "[\x1b[34mINF\x1b[0m] Nuclei Config Directory: C:\\Users\\x\\AppData\\Roaming\\nuclei\n")
TEMPLATES_OUT = "[\x1b[34mINF\x1b[0m] Public nuclei-templates version: v10.4.8 (C:\\Users\\x\\nuclei-templates)\n"
PERL_OUT = "\nThis is perl 5, version 42, subversion 3 (v5.42.3) built for MSWin32-x64-multi-thread\n"


@pytest.mark.parametrize("parser, text, expected", [
    (registry.parse_nuclei_version, NUCLEI_VERSION_OUT, "3.11.1"),
    (registry.parse_nuclei_version, "garbage", None),
    (registry.parse_templates_version, TEMPLATES_OUT, ("10.4.8", "C:\\Users\\x\\nuclei-templates")),
    (registry.parse_templates_version, "no templates", (None, None)),
    (registry.parse_nmap_version, "Nmap version 7.95 ( https://nmap.org )\nPlatform: i686-pc-windows-windows", "7.95"),
    (registry.parse_perl_version, PERL_OUT, "5.42.3"),
    (registry.parse_nikto_version, "Nikto 2.5.0 (LW 2.5)", "2.5.0"),
    (registry.parse_nikto_version, "Nikto Version 2.1.6", "2.1.6"),
    (registry.parse_nikto_version, "Can't open perl script", None),
])
def test_version_parsing(parser, text, expected):
    assert parser(text) == expected


def test_nikto_formats_follow_version():
    assert registry.nikto_output_formats("2.5.0") == ["json", "csv"]
    assert registry.nikto_output_formats("2.1.6") == ["csv"]
    assert registry.nikto_output_formats(None) == ["csv"]


def test_git_for_windows_perl_is_recognized():
    assert registry._is_git_perl(r"C:\Program Files\Git\usr\bin\perl.exe")
    assert registry._is_git_perl(r"C:\Program Files\Git\bin\perl.exe")
    assert not registry._is_git_perl(r"C:\Strawberry\perl\bin\perl.exe")


# ── detection with faked probes ───────────────────────────────────────
@pytest.fixture()
def cfg():
    return scan_settings.load()


@pytest.fixture()
def fake_probe(monkeypatch):
    outputs = {}

    def probe(args, timeout=30, cwd=None, env=None):
        for flag, (ok, text) in outputs.items():
            if flag in args:
                return ok, text
        return False, "unexpected probe"
    monkeypatch.setattr(registry, "probe", probe)
    return outputs


def test_missing_nuclei_explains_how_to_install(monkeypatch, cfg):
    monkeypatch.setattr(registry, "nuclei_candidates", lambda c: [])
    info = registry.detect_nuclei(cfg)
    assert info["health"] == "missing" and not info["installed"]
    assert "C:\\Tools" in info["message"] and "releases" in info["message"]


def test_nuclei_with_templates_is_ready(monkeypatch, cfg, fake_probe, tmp_path):
    (tmp_path / "http" / "cves").mkdir(parents=True)
    (tmp_path / "templates-checksum.txt").write_text("x")
    monkeypatch.setattr(registry, "nuclei_candidates", lambda c: [r"C:\Tools\nuclei\nuclei.exe"])
    fake_probe["-version"] = (True, NUCLEI_VERSION_OUT)
    fake_probe["-templates-version"] = (True, f"Public nuclei-templates version: v10.4.8 ({tmp_path})")
    info = registry.detect_nuclei(cfg)
    assert info["health"] == "ready" and info["version"] == "3.11.1"
    t = info["templates"]
    assert t["available"] and t["version"] == "10.4.8" and t["last_updated"]
    assert t["categories"]["cve"] and not t["categories"]["dns"]


def test_nuclei_without_templates_is_degraded_with_instructions(monkeypatch, cfg, fake_probe, tmp_path):
    monkeypatch.setattr(registry, "nuclei_candidates", lambda c: [r"C:\Tools\nuclei.exe"])
    monkeypatch.setattr(registry, "_home", lambda: tmp_path)
    fake_probe["-version"] = (True, NUCLEI_VERSION_OUT)
    fake_probe["-templates-version"] = (False, "templates not installed")
    info = registry.detect_nuclei(cfg)
    assert info["health"] == "degraded" and "-update-templates" in info["message"]


def test_wrong_binary_is_an_error_not_ready(monkeypatch, cfg, fake_probe):
    monkeypatch.setattr(registry, "nuclei_candidates", lambda c: [r"C:\Tools\nuclei.exe"])
    fake_probe["-version"] = (True, "some other program 1.0")
    info = registry.detect_nuclei(cfg)
    assert info["health"] == "error" and not info["installed"]


def test_perl_detection_skips_git_perl(monkeypatch, cfg, fake_probe):
    git_perl = r"C:\Program Files\Git\usr\bin\perl.exe"
    monkeypatch.setattr(registry, "_existing", lambda paths: [p for p in paths if p == git_perl])
    monkeypatch.setattr(registry.shutil, "which", lambda name: git_perl if name == "perl" else None)
    fake_probe["-v"] = (True, PERL_OUT)
    info = registry.detect_perl(cfg)
    assert not info["available"] and info["skipped"] == [git_perl]
    assert "Strawberry" in info["message"] and "Git" in info["message"]


def test_antivirus_blocked_nikto_is_reported(monkeypatch, cfg, tmp_path):
    script = tmp_path / "nikto.pl"
    script.write_text("# nikto")
    monkeypatch.setattr(registry, "nikto_candidates", lambda c: ([str(script)], []))
    monkeypatch.setattr(registry, "detect_perl", lambda c: {"available": True, "path": "perl.exe", "version": "5.42.3",
                                                            "skipped": [], "message": None})

    def blocked(path, mode="r"):
        err = OSError(22, "Operation did not complete successfully because the file contains a virus")
        err.winerror = 225
        raise err
    monkeypatch.setattr(registry, "open", blocked, raising=False)
    info = registry.detect_nikto(cfg)
    assert info["health"] == "blocked" and "potentially unwanted software" in info["message"]
    assert "Protection history" in info["message"]


def test_quarantined_nikto_folder_gets_a_hint(monkeypatch, cfg):
    monkeypatch.setattr(registry, "nikto_candidates", lambda c: ([], [r"C:\Tools\nikto-main\program"]))
    monkeypatch.setattr(registry, "detect_perl", lambda c: {"available": True, "path": "perl.exe", "version": "5.42.3",
                                                            "skipped": [], "message": None})
    info = registry.detect_nikto(cfg)
    assert info["health"] == "missing" and "quarantined" in info["message"] and "nikto-main" in info["message"]


def test_nikto_without_ssl_module_is_degraded(monkeypatch, cfg, fake_probe, tmp_path):
    script = tmp_path / "nikto.pl"
    script.write_text("# nikto")
    monkeypatch.setattr(registry, "nikto_candidates", lambda c: ([str(script)], []))
    monkeypatch.setattr(registry, "detect_perl", lambda c: {"available": True, "path": "perl.exe", "version": "5.42.3",
                                                            "skipped": [], "message": None})
    fake_probe["-Version"] = (True, "Nikto 2.5.0")
    fake_probe["-MNet::SSLeay"] = (False, "Can't locate Net/SSLeay.pm")
    info = registry.detect_nikto(cfg)
    assert info["installed"] and info["health"] == "degraded" and info["formats"] == ["json", "csv"]
    assert "Net::SSLeay" in info["message"]


# ── configured paths ──────────────────────────────────────────────────
def test_path_validation(monkeypatch, tmp_path, fake_probe):
    exe = tmp_path / "nuclei.exe"
    exe.write_text("")
    with pytest.raises(scan_settings.SettingsError, match="full path"):
        registry.validate_path("nuclei", "nuclei.exe")
    with pytest.raises(scan_settings.SettingsError, match="expected a file named"):
        registry.validate_path("nuclei", str(tmp_path / "calc.exe"))
    with pytest.raises(scan_settings.SettingsError, match="no file exists"):
        registry.validate_path("nuclei", str(tmp_path / "sub" / "nuclei.exe"))
    fake_probe["-version"] = (True, "not nuclei")
    with pytest.raises(scan_settings.SettingsError, match="did not identify itself"):
        registry.validate_path("nuclei", str(exe))
    fake_probe["-version"] = (True, NUCLEI_VERSION_OUT)
    assert registry.validate_path("nuclei", f'"{exe}"') == os.path.normpath(str(exe))


def test_nikto_path_requires_perl(tmp_path):
    script = tmp_path / "nikto.pl"
    script.write_text("")
    with pytest.raises(scan_settings.SettingsError, match="Perl"):
        registry.validate_path("nikto", str(script), perl_path=None)


def test_diagnostics_report_each_check(monkeypatch):
    monkeypatch.setattr(registry, "detect_nmap", lambda c: {"path": r"C:\nmap\nmap.exe", "version": "7.95", "message": None})
    result = registry.diagnose("nmap")
    assert result["passed"] and [c["name"] for c in result["checks"]] == ["Executable found", "Reports a version"]
    assert registry.last_diagnostics("nmap") == result
    with pytest.raises(KeyError):
        registry.diagnose("openvas")


# ── template update ──────────────────────────────────────────────────
@pytest.fixture(autouse=True)
def _reset_template_update():
    """`_template_update` is module-level state shared across tests."""
    registry._template_update.update(state="idle", started_at=None, finished_at=None, message=None, generation=0)
    yield
    registry._template_update.update(state="idle", started_at=None, finished_at=None, message=None, generation=0)


def _wait_for(predicate, timeout=5.0):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if predicate():
            return True
        time.sleep(0.01)
    return False


def test_template_update_never_passes_duc_with_update_templates(monkeypatch, app):
    """-duc (disable-update-check) silently no-ops -update-templates in this
    nuclei version (confirmed by running both forms directly) - regression
    guard so the flag never comes back."""
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: {"installed": True, "path": "nuclei.exe"})
    seen_args = []

    def fake_run(args, **kwargs):
        seen_args.append(args)
        return process.ProcessResult(args=args, exit_code=0)
    monkeypatch.setattr(process, "run", fake_run)

    assert registry.start_template_update(app, actor="tester")
    assert _wait_for(lambda: registry.template_update_state()["state"] != "running")
    assert seen_args and "-duc" not in seen_args[0]
    assert "-update-templates" in seen_args[0]


def test_template_update_rejects_concurrent_start(monkeypatch, app):
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: {"installed": True, "path": "nuclei.exe"})
    monkeypatch.setattr(process, "run", lambda args, **kwargs: (time.sleep(1), process.ProcessResult(args=args, exit_code=0))[1])
    assert registry.start_template_update(app, actor="a")
    assert registry.start_template_update(app, actor="b") is False


def test_template_update_watchdog_forces_failed_state_if_worker_never_finishes(monkeypatch, app):
    """Simulates the exact symptom reported live: the worker thread never
    reaches `process.run`'s own timeout handling at all (e.g. stuck before
    the subprocess is even created) - VISTA must still stop reporting
    'running' instead of hanging the UI forever."""
    monkeypatch.setattr(registry, "TEMPLATE_UPDATE_TIMEOUT", 0.2)
    monkeypatch.setattr(registry, "TEMPLATE_UPDATE_WATCHDOG_GRACE", 0.1)
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: {"installed": True, "path": "nuclei.exe"})
    stuck = threading.Event()
    monkeypatch.setattr(process, "run", lambda args, **kwargs: stuck.wait(30) and process.ProcessResult(args=args, exit_code=0))
    monkeypatch.setattr(process, "cancel", lambda key: None)

    assert registry.start_template_update(app, actor="tester")
    assert registry.template_update_state()["state"] == "running"
    assert _wait_for(lambda: registry.template_update_state()["state"] == "failed", timeout=3.0)
    assert "did not finish in time" in registry.template_update_state()["message"]
    stuck.set()  # let the leaked worker thread exit so it doesn't outlive the test


def test_template_update_watchdog_does_not_clobber_a_finished_update(monkeypatch, app):
    """A slow watchdog tick firing just after the worker already reported a
    result must not overwrite that result with a spurious failure."""
    monkeypatch.setattr(registry, "TEMPLATE_UPDATE_TIMEOUT", 3600)
    monkeypatch.setattr(registry, "TEMPLATE_UPDATE_WATCHDOG_GRACE", 3600)
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: {"installed": True, "path": "nuclei.exe"})
    monkeypatch.setattr(process, "run", lambda args, **kwargs: process.ProcessResult(args=args, exit_code=0))

    assert registry.start_template_update(app, actor="tester")
    assert _wait_for(lambda: registry.template_update_state()["state"] == "succeeded")
    # give the (long-sleeping) watchdog no chance to run again in this test's lifetime
    assert registry.template_update_state()["state"] == "succeeded"


# ── Nikto discovery on every platform ────────────────────────────────
def _checkout(root, with_script=True):
    (root / "program").mkdir(parents=True)
    if with_script:
        (root / "program" / "nikto.pl").write_text("")
    return root


def test_nikto_folder_resolves_to_its_script(tmp_path):
    root = _checkout(tmp_path / "nikto-2.5.0")
    script = str(root / "program" / "nikto.pl")
    assert registry.nikto_script_in(str(root)) == script                 # checkout root
    assert registry.nikto_script_in(str(root / "program")) == script     # its program folder
    assert registry.nikto_script_in(script) == script                    # the script itself
    assert registry.nikto_script_in(str(tmp_path / "empty")) == str(tmp_path / "empty")  # not a folder: unchanged
    assert registry.nikto_script_in(None) is None


def test_nikto_found_in_a_common_folder_and_removed_script_reported(monkeypatch, cfg, tmp_path):
    good = _checkout(tmp_path / "nikto")
    gone = _checkout(tmp_path / "nikto-main", with_script=False)
    monkeypatch.setattr(registry, "_nikto_roots", lambda: [str(good), str(gone)])
    monkeypatch.setattr(registry.shutil, "which", lambda name: None)
    monkeypatch.delenv("VISTA_NIKTO_PATH", raising=False)
    cfg["nikto"]["script_path"] = None
    found, missing = registry.nikto_candidates(cfg)
    assert os.path.normpath(str(good / "program" / "nikto.pl")) in found
    assert missing == [os.path.join(str(gone), "program")]


def test_configured_nikto_folder_is_used(monkeypatch, cfg, tmp_path):
    root = _checkout(tmp_path / "somewhere" / "nikto")
    monkeypatch.setattr(registry, "_nikto_roots", lambda: [])
    monkeypatch.setattr(registry.shutil, "which", lambda name: None)
    cfg["nikto"]["script_path"] = str(root)
    found, _ = registry.nikto_candidates(cfg)
    assert found and found[0] == os.path.normpath(str(root / "program" / "nikto.pl"))


def test_settings_accept_a_nikto_folder(monkeypatch, tmp_path):
    root = _checkout(tmp_path / "nikto")
    monkeypatch.setattr(registry, "probe", lambda args, timeout=30, cwd=None: (True, "Nikto 2.5.0 (LW 2.5)"))
    stored = registry.validate_path("nikto", str(root), perl_path=r"C:\Strawberry\perl\bin\perl.exe")
    assert stored == os.path.normpath(str(root / "program" / "nikto.pl"))


def test_settings_reject_a_folder_without_nikto(tmp_path):
    root = _checkout(tmp_path / "nikto", with_script=False)
    with pytest.raises(scan_settings.SettingsError, match="antivirus may have removed it"):
        registry.validate_path("nikto", str(root), perl_path="perl")


def test_install_hint_names_this_platform():
    hint = registry.NIKTO_INSTALL_HINT
    assert "github.com/sullo/nikto" in hint
    assert ("Strawberry Perl" in hint) if registry._WINDOWS else ("brew" in hint or "package manager" in hint)


def test_install_hint_is_one_line():
    assert "\n" not in registry.NIKTO_INSTALL_HINT


# ── Strawberry Perl's DLL folder on Nikto's PATH ─────────────────────
def _strawberry(root):
    for d in ("perl/bin", "perl/site/bin", "c/bin"):
        (root / d).mkdir(parents=True, exist_ok=True)
    perl = root / "perl" / "bin" / "perl.exe"
    perl.write_text("")
    return perl


def test_perl_env_puts_strawberry_c_bin_on_path(monkeypatch, tmp_path):
    perl = _strawberry(tmp_path / "Strawberry")
    monkeypatch.setenv("PATH", os.pathsep.join(["/usr/bin", "/somewhere/else"]))
    env = registry.perl_env(str(perl))
    parts = env["PATH"].split(os.pathsep)
    c_bin = str(tmp_path / "Strawberry" / "c" / "bin")
    assert c_bin in parts and parts.index(c_bin) < parts.index("/usr/bin")
    assert str(perl.parent) in parts and str(tmp_path / "Strawberry" / "perl" / "site" / "bin") in parts
    assert parts[-2:] == ["/usr/bin", "/somewhere/else"]   # the rest of PATH is kept, in order


def test_perl_env_leaves_path_alone_when_strawberry_is_already_on_it(monkeypatch, tmp_path):
    perl = _strawberry(tmp_path / "Strawberry")
    root = tmp_path / "Strawberry"
    monkeypatch.setenv("PATH", os.pathsep.join([str(root / "perl" / "site" / "bin"), str(root / "perl" / "bin"), str(root / "c" / "bin")]))
    assert registry.perl_env(str(perl)) is None


@pytest.mark.parametrize("path", [None, "", "/usr/bin/perl"])
def test_perl_env_ignores_perls_that_are_not_strawberry(path):
    assert registry.perl_env(path) is None


def test_process_run_passes_the_given_environment(real_processes):
    import sys
    env = dict(os.environ, VISTA_TEST_MARKER="strawberry")
    result = process.run([sys.executable, "-c", "import os; print(os.environ.get('VISTA_TEST_MARKER'))"], timeout=30, env=env)
    assert result.exit_code == 0 and result.stdout.strip() == "strawberry"


def test_nikto_detection_runs_with_the_strawberry_path(monkeypatch, cfg, tmp_path):
    perl = _strawberry(tmp_path / "Strawberry")
    script = tmp_path / "nikto.pl"
    script.write_text("# nikto")
    monkeypatch.setenv("PATH", "/usr/bin")
    monkeypatch.setattr(registry, "nikto_candidates", lambda c: ([str(script)], []))
    monkeypatch.setattr(registry, "detect_perl", lambda c: {"available": True, "path": str(perl), "version": "5.42.3",
                                                            "skipped": [], "message": None})
    envs = {}

    def probe(args, timeout=registry.PROBE_TIMEOUT, cwd=None, env=None):
        envs[args[1]] = env
        return True, "Nikto 2.6.1"
    monkeypatch.setattr(registry, "probe", probe)
    info = registry.detect_nikto(cfg)
    c_bin = str(tmp_path / "Strawberry" / "c" / "bin")
    assert info["health"] == "ready" and info["ssl_support"] is True
    assert c_bin in envs["-MNet::SSLeay"]["PATH"].split(os.pathsep)   # the HTTPS check sees Strawberry's DLLs
    assert c_bin in envs[str(script)]["PATH"].split(os.pathsep)       # and so does the -Version run
