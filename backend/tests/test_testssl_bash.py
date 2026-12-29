"""Finding a Bash that can run testssl.sh, and the PATH it is started with."""
import os

from app.scanning import registry, testssl


def _bash(folder, *tools):
    folder.mkdir(parents=True)
    for name in ("bash", *tools):
        (folder / f"{name}.exe").write_text("")
    return str(folder / "bash.exe")


def _setup(monkeypatch, *found):
    monkeypatch.setattr(registry, "_WINDOWS", True)
    monkeypatch.setattr(registry, "_bash_extra", lambda: list(found))
    monkeypatch.setattr(registry.shutil, "which", lambda name: None)
    monkeypatch.delenv("VISTA_BASH_PATH", raising=False)


def test_a_bash_with_hexdump_is_preferred_over_git_for_windows(monkeypatch, tmp_path):
    git, msys = _bash(tmp_path / "git", "grep"), _bash(tmp_path / "msys", "grep", "hexdump")
    _setup(monkeypatch, git, msys)
    assert registry.bash_candidates({"testssl": {}}) == [msys, git]


def test_the_bash_the_user_chose_still_comes_first(monkeypatch, tmp_path):
    git, msys = _bash(tmp_path / "git", "grep"), _bash(tmp_path / "msys", "grep", "hexdump")
    _setup(monkeypatch, git, msys)
    assert registry.bash_candidates({"testssl": {"bash_path": git}}) == [git, msys]


def test_the_bash_folder_goes_first_on_path(monkeypatch, tmp_path):
    monkeypatch.setattr(registry, "_WINDOWS", True)
    monkeypatch.setenv("PATH", "elsewhere")
    env = registry.bash_env(_bash(tmp_path / "msys", "grep"))
    assert env["PATH"].split(os.pathsep) == [str(tmp_path / "msys"), "elsewhere"]
    # Bash loads a "ps" that tells ended processes from running ones
    fix = open(env["BASH_ENV"], "rb").read()
    assert b"kill -0" in fix and b"\r" not in fix and "\\" not in env["BASH_ENV"]


def test_other_shells_keep_the_environment_as_it_is(monkeypatch, tmp_path):
    monkeypatch.setattr(registry, "_WINDOWS", True)
    assert registry.bash_env(_bash(tmp_path / "gitbin")) is None
    assert registry.bash_env(None) is None
    monkeypatch.setattr(registry, "_WINDOWS", False)
    assert registry.bash_env(_bash(tmp_path / "linux", "grep")) is None


def _detect(monkeypatch, tmp_path, answer):
    script = tmp_path / "testssl.sh"
    script.write_text('#!/usr/bin/env bash\ndeclare -r VERSION="3.2.5"\n')
    _setup(monkeypatch, _bash(tmp_path / "msys", "grep"))
    monkeypatch.setattr(registry, "testssl_candidates", lambda cfg: [str(script)])
    asked = []

    def probe(args, **kw):
        asked.append(args[1:])
        return True, "GNU bash, version 5.3.15" if args[1] == "--version" else answer
    monkeypatch.setattr(registry, "probe", probe)
    return registry.detect_testssl({"testssl": {}}), asked


def test_the_version_is_read_without_starting_the_slow_script(monkeypatch, tmp_path):
    info, asked = _detect(monkeypatch, tmp_path, "checked")
    assert (info["installed"], info["version"], info["health"]) == (True, "3.2.5", "ready")
    assert not any("testssl.sh" in part for args in asked for part in args)


def test_a_script_whose_tools_are_missing_is_not_ready(monkeypatch, tmp_path):
    info, _ = _detect(monkeypatch, tmp_path, "missing hexdump\nchecked")
    assert not info["installed"] and "MSYS2" in info["message"]


def test_a_missing_hexdump_is_explained(monkeypatch, tmp_path):
    script = tmp_path / "testssl.sh"
    script.write_text("#!/usr/bin/env bash")
    git = _bash(tmp_path / "git", "grep")
    _setup(monkeypatch, git)
    monkeypatch.setattr(registry, "testssl_candidates", lambda cfg: [str(script)])
    monkeypatch.setattr(registry, "probe", lambda args, **kw: (
        (True, "GNU bash, version 5.3.15") if len(args) == 2 else
        (False, "Fatal error: You need to install hexdump for this program to work")))
    info = registry.detect_testssl({"testssl": {}})
    assert info["health"] == "error" and "MSYS2" in info["message"] and not info["installed"]


def test_a_windows_report_path_has_no_backslashes_for_testssl_to_misread():
    opts = testssl.TestsslOptions()
    args = testssl.build_command("bash", "testssl.sh", "example.test", 443, r"C:\Users\me\Temp\claude\testssl-1.json", opts)
    assert args[args.index("--jsonfile") + 1] == "C:/Users/me/Temp/claude/testssl-1.json"
    args = testssl.build_command("bash", "testssl.sh", "example.test", 443, "/tmp/odd\\name.json", opts)
    assert args[args.index("--jsonfile") + 1] == "/tmp/odd\\name.json"
