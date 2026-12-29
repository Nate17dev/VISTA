"""Scanner registry: where each scanner is, whether it works, what it offers.

Detection only ever *runs* a candidate with a version flag, and only after
finding it at a configured path, on PATH or in a well-known install
location. Nothing is downloaded or installed. Results are cached because
probing starts processes; callers ask for a refresh explicitly.
"""
import glob
import logging
import os
import re
import shutil
import sys
import threading
import time
from pathlib import Path

from .. import audit, config as app_config
from . import process, settings as scan_settings, trivy as trivy_scanner

log = logging.getLogger(__name__)

_WINDOWS = sys.platform == "win32"
_ANSI = re.compile(r"\x1b\[[0-9;]*m")
PROBE_TIMEOUT = 30
CACHE_SECONDS = 300

EXPECTED_NAMES = {
    "nuclei": {"nuclei.exe", "nuclei"},
    "nmap": {"nmap.exe", "nmap"},
    "perl": {"perl.exe", "perl"},
    "nikto": {"nikto.pl", "nikto"},
    "java": {"java.exe", "java"},
    "testssl": {"testssl.sh", "testssl"},
    "bash": {"bash.exe", "bash"},
    "trivy": {"trivy.exe", "trivy"},
}

_cache: dict = {"at": 0.0, "data": None}
_cache_lock = threading.Lock()
_template_update = {"state": "idle", "started_at": None, "finished_at": None, "message": None}


# ── helpers ──────────────────────────────────────────────────────────
def _clean(text: str) -> str:
    return _ANSI.sub("", text or "")


def probe(args: list[str], timeout: int = PROBE_TIMEOUT, cwd: str | None = None, env: dict | None = None) -> tuple[bool, str]:
    """Runs a harmless informational command; returns (ran_ok, combined output)."""
    try:
        result = process.run(args, timeout=timeout, cwd=cwd, env=env)
    except process.ToolFailed as exc:
        return False, str(exc)
    except Exception as exc:  # detection must never take the API down
        return False, f"{type(exc).__name__}: {exc}"
    output = _clean(result.stdout + "\n" + result.stderr_tail).strip()
    if result.timed_out:
        return False, f"timed out after {timeout}s"
    return result.exit_code == 0, output


def _home() -> Path:
    return Path(os.environ.get("USERPROFILE") or Path.home())


def _existing(paths) -> list[str]:
    seen, out = set(), []
    for p in paths:
        if not p:
            continue
        p = os.path.normpath(os.path.expandvars(str(p)))
        key = p.lower() if _WINDOWS else p
        if key not in seen and os.path.isfile(p):
            seen.add(key)
            out.append(p)
    return out


def _env_path(var: str) -> str | None:
    value = os.environ.get(var)
    if not value or os.path.basename(value) == value:  # a bare name like "nuclei"
        return shutil.which(value) if value else None
    return value


def _is_git_perl(path: str) -> bool:
    return bool(re.search(r"[\\/]git[\\/](usr[\\/])?bin[\\/]perl(\.exe)?$", path, re.I))


def _file_readable(path: str) -> tuple[bool, str | None]:
    """Antivirus quarantine shows up as a file that exists but cannot be read."""
    try:
        with open(path, "rb") as fh:
            fh.read(64)
        return True, None
    except OSError as exc:
        if getattr(exc, "winerror", None) == 225 or "virus" in str(exc).lower():
            return False, ("Windows blocked reading this file as potentially unwanted software. Security scanners are "
                           "often flagged this way; allowing it is your decision, in Windows Security → Protection history.")
        return False, f"cannot be read: {exc.strerror or exc}"


# ── candidates ───────────────────────────────────────────────────────
def nuclei_candidates(cfg: dict) -> list[str]:
    if _WINDOWS:
        tools = r"C:\Tools"
        extra = [os.path.join(tools, "nuclei.exe"), *sorted(glob.glob(os.path.join(tools, "*", "nuclei.exe"))),
                 str(_home() / "go" / "bin" / "nuclei.exe"),
                 os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "nuclei", "nuclei.exe"),
                 r"C:\Program Files\nuclei\nuclei.exe", str(_home() / "scoop" / "shims" / "nuclei.exe"),
                 r"C:\ProgramData\chocolatey\bin\nuclei.exe"]
    else:
        extra = [str(_home() / "go" / "bin" / "nuclei"), "/usr/local/bin/nuclei", "/usr/bin/nuclei"]
    return _existing([cfg["nuclei"].get("path"), _env_path("VISTA_NUCLEI_PATH"), shutil.which("nuclei"), *extra])


def nmap_candidates(cfg: dict) -> list[str]:
    extra = [r"C:\Program Files (x86)\Nmap\nmap.exe", r"C:\Program Files\Nmap\nmap.exe"] if _WINDOWS else ["/usr/bin/nmap", "/usr/local/bin/nmap"]
    return _existing([cfg["nmap"].get("path"), _env_path("VISTA_NMAP_PATH"), shutil.which("nmap"), *extra])


def _perl_extra() -> list[str]:
    """Where Perl is usually installed when it is not on PATH. A packaged app
    started from Finder or a desktop launcher gets a minimal PATH, so the
    common package-manager locations are listed explicitly."""
    if _WINDOWS:
        return [r"C:\Strawberry\perl\bin\perl.exe", r"C:\Program Files\Strawberry\perl\bin\perl.exe",
                os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "Strawberry", "perl", "bin", "perl.exe"),
                r"C:\Perl64\bin\perl.exe", r"C:\Perl\bin\perl.exe"]
    return ["/usr/bin/perl", "/usr/local/bin/perl", "/opt/homebrew/bin/perl"]


def perl_env(perl_path: str | None) -> dict | None:
    r"""The environment to run Perl (and Nikto) with, or None to inherit VISTA's.

    Strawberry Perl keeps the DLLs its modules load (libssl, libcrypto for
    Net::SSLeay) in its c\bin folder, next to perl\bin. Its installer adds
    that folder to the system PATH, but VISTA started from an older shell or
    a desktop launcher may not have it, and then Nikto cannot test HTTPS.
    Adds the install's own perl\site\bin, perl\bin and c\bin folders that
    exist and are not on PATH yet, ahead of the rest.
    """
    if not perl_path:
        return None
    bin_dir = os.path.dirname(os.path.abspath(perl_path))
    perl_dir = os.path.dirname(bin_dir)
    if os.path.basename(bin_dir).lower() != "bin" or os.path.basename(perl_dir).lower() != "perl":
        return None   # not a Strawberry layout
    root = os.path.dirname(perl_dir)
    current = os.environ.get("PATH", "")
    have = {os.path.normcase(os.path.normpath(p)) for p in current.split(os.pathsep) if p}
    extra = [d for d in (os.path.join(perl_dir, "site", "bin"), bin_dir, os.path.join(root, "c", "bin"))
             if os.path.isdir(d) and os.path.normcase(os.path.normpath(d)) not in have]
    if not extra:
        return None
    env = dict(os.environ)
    env["PATH"] = os.pathsep.join([*extra, current] if current else extra)
    return env


def perl_candidates(cfg: dict) -> tuple[list[str], list[str]]:
    """Returns (usable candidates, skipped Git-for-Windows perls)."""
    found = _existing([cfg["nikto"].get("perl_path"), _env_path("VISTA_PERL_PATH"), *_perl_extra(), shutil.which("perl")])
    configured = cfg["nikto"].get("perl_path")
    skipped = [p for p in found if _is_git_perl(p) and p != configured]
    return [p for p in found if p not in skipped], skipped


def nikto_script_in(path: str | None) -> str | None:
    """A configured Nikto path may be the script, a launcher, or the install
    folder (the checkout root or its program/ folder)."""
    if not path:
        return None
    path = os.path.normpath(os.path.expandvars(os.path.expanduser(str(path))))
    if os.path.isdir(path):
        for inner in (os.path.join(path, "program", "nikto.pl"), os.path.join(path, "nikto.pl")):
            if os.path.isfile(inner):
                return inner
        return None
    return path


def _nikto_roots() -> list[str]:
    """Folders a Nikto checkout or download usually lands in, per platform."""
    home = str(_home())
    if _WINDOWS:
        local = os.environ.get("LOCALAPPDATA", "")
        bases = [r"C:\Tools", os.path.join(home, "Tools"), home, os.path.join(home, "Downloads"),
                 os.path.join(local, "Programs") if local else "", r"C:\Program Files", "C:\\"]
    else:
        bases = [home, os.path.join(home, "tools"), os.path.join(home, "Tools"), "/opt", "/usr/local/share", "/usr/share"]
    return sorted({r for b in bases if b for r in glob.glob(os.path.join(b, "nikto*")) if os.path.isdir(r)})


def nikto_candidates(cfg: dict) -> tuple[list[str], list[str]]:
    """Returns (existing scripts, install folders whose nikto.pl is missing)."""
    roots = _nikto_roots()
    in_roots = [nikto_script_in(r) for r in roots]
    # package-manager launchers (Kali/Debian, Homebrew on Intel and Apple Silicon)
    launchers = [] if _WINDOWS else ["/usr/bin/nikto", "/usr/local/bin/nikto", "/opt/homebrew/bin/nikto"]
    env = os.environ.get("VISTA_NIKTO_PATH")
    env = env if env and os.path.basename(env) != env else None
    found = _existing([nikto_script_in(cfg["nikto"].get("script_path")), nikto_script_in(env),
                       shutil.which("nikto.pl"), shutil.which("nikto"), *launchers, *in_roots])
    # a checkout whose program/ folder survived but nikto.pl did not: antivirus usually removed it
    missing = [os.path.join(r, "program") for r in roots
               if os.path.isdir(os.path.join(r, "program")) and not os.path.exists(os.path.join(r, "program", "nikto.pl"))]
    return found, missing


# ── Bash interpreter (for testssl.sh) ────────────────────────────────
def _bash_extra() -> list[str]:
    """Where a usable Bash is normally found when it is not on PATH. On
    Windows this is Git for Windows, WSL, Cygwin or MSYS2; a packaged app
    started from a desktop launcher gets a minimal PATH, so the common
    locations are listed explicitly."""
    if _WINDOWS:
        pf, pf86 = (os.environ.get("ProgramFiles", r"C:\Program Files"),
                    os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"))
        local = os.environ.get("LOCALAPPDATA", "")
        return [os.path.join(pf, "Git", "bin", "bash.exe"), os.path.join(pf, "Git", "usr", "bin", "bash.exe"),
                os.path.join(pf86, "Git", "bin", "bash.exe"),
                os.path.join(local, "Programs", "Git", "bin", "bash.exe") if local else "",
                os.path.join(os.environ.get("SystemRoot", r"C:\Windows"), "System32", "bash.exe"),  # WSL launcher
                r"C:\cygwin64\bin\bash.exe", r"C:\msys64\usr\bin\bash.exe"]
    return ["/bin/bash", "/usr/bin/bash", "/usr/local/bin/bash", "/opt/homebrew/bin/bash"]


def _has_hexdump(bash_path: str) -> bool:
    return os.path.isfile(os.path.join(os.path.dirname(bash_path), "hexdump.exe"))


def bash_candidates(cfg: dict) -> list[str]:
    """A Bash the user chose comes first. Of the ones found on Windows, those
    that come with hexdump go first: testssl.sh stops without it, and Git for
    Windows does not include it (MSYS2 does)."""
    chosen = [cfg["testssl"].get("bash_path"), _env_path("VISTA_BASH_PATH")]
    found = _existing([shutil.which("bash"), *_bash_extra()])
    if _WINDOWS:
        found.sort(key=lambda p: not _has_hexdump(p))
    return _existing([*chosen, *found])


# testssl.sh waits for each reply with "ps <pid>", which on MSYS2 and Cygwin
# succeeds even when that process has ended. Every connection then waited its
# full limit (10 s), and some checks gave wrong results. MSYS2 also has no
# pkill, which testssl.sh uses once to end its own 30-second watchdog. Bash
# reads this file before the script, so testssl.sh stays as it was downloaded.
_PS_FIX = """ps() {
  if [[ $# -eq 1 && $1 =~ ^[0-9]+$ ]]; then kill -0 "$1" 2>/dev/null; else command ps "$@"; fi
}
type -P pkill >/dev/null || pkill() {
  if [[ $1 == -HUP && $2 == -P && $3 =~ ^[0-9]+$ ]]; then kill -HUP "$3" 2>/dev/null; else return 1; fi
}
"""


def _ps_fix_file() -> str | None:
    path = app_config.VISTA_HOME / "temp" / "bash-ps-fix.sh"
    try:
        if not path.is_file() or path.read_bytes() != _PS_FIX.encode():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(_PS_FIX.encode())
    except OSError:
        return None   # testssl.sh still works, only slowly
    return path.as_posix()


def bash_env(bash_path: str | None) -> dict | None:
    """The environment to run testssl.sh with, or None to inherit VISTA's.

    On Windows, MSYS2's and Cygwin's bash.exe do not add their own folder to
    PATH, so a script started from VISTA would not find grep, awk or hexdump.
    That folder goes first, so tools of two different installs never mix."""
    if not _WINDOWS or not bash_path:
        return None
    folder = os.path.dirname(os.path.abspath(bash_path))
    if not os.path.isfile(os.path.join(folder, "grep.exe")):
        return None   # Git's bin\bash.exe sets PATH itself; WSL has its own
    current = os.environ.get("PATH", "")
    env = {**os.environ, "PATH": os.pathsep.join([folder, current] if current else [folder])}
    fix = _ps_fix_file()
    return {**env, "BASH_ENV": fix} if fix else env


# ── testssl.sh script ─────────────────────────────────────────────────
def testssl_script_in(path: str | None) -> str | None:
    """A configured testssl path may be the script itself or the install
    folder of a testssl.sh checkout."""
    if not path:
        return None
    path = os.path.normpath(os.path.expandvars(os.path.expanduser(str(path))))
    if os.path.isdir(path):
        inner = os.path.join(path, "testssl.sh")
        return inner if os.path.isfile(inner) else None
    return path


def _testssl_roots() -> list[str]:
    """Folders a testssl.sh checkout or download usually lands in."""
    home = str(_home())
    if _WINDOWS:
        local = os.environ.get("LOCALAPPDATA", "")
        bases = [r"C:\Tools", os.path.join(home, "Tools"), home, os.path.join(home, "Downloads"),
                 os.path.join(local, "Programs") if local else "", r"C:\Program Files", "C:\\"]
    else:
        bases = [home, os.path.join(home, "tools"), os.path.join(home, "Tools"), "/opt", "/usr/local/share",
                 "/usr/share", "/usr/local/bin"]
    return sorted({r for b in bases if b for r in glob.glob(os.path.join(b, "testssl*")) if os.path.isdir(r)})


def testssl_candidates(cfg: dict) -> list[str]:
    in_roots = [testssl_script_in(r) for r in _testssl_roots()]
    launchers = [] if _WINDOWS else ["/usr/bin/testssl", "/usr/local/bin/testssl", "/opt/homebrew/bin/testssl.sh"]
    env = os.environ.get("VISTA_TESTSSL_PATH")
    env = env if env and os.path.basename(env) != env else None
    return _existing([testssl_script_in(cfg["testssl"].get("script_path")), testssl_script_in(env),
                      shutil.which("testssl.sh"), shutil.which("testssl"), *launchers, *in_roots])


# ── individual scanners ──────────────────────────────────────────────
_NUCLEI_VERSION = re.compile(r"Nuclei Engine Version:\s*v?([\d.]+)", re.I)
_TEMPLATES_VERSION = re.compile(r"nuclei-templates version:\s*v?([\d.]+)\s*\(([^)]+)\)", re.I)
_NMAP_VERSION = re.compile(r"Nmap version\s+([\d.]+\w*)", re.I)
_PERL_VERSION = re.compile(r"\(v(\d+\.\d+\.\d+)\)")
_NIKTO_VERSION = re.compile(r"Nikto\s+(?:Version\s+|v)?(\d+\.\d+\.\d+)", re.I)
_TESTSSL_VERSION = re.compile(r"testssl(?:\.sh)?\s+v?(\d+\.\d+[\w.]*)", re.I)
_BASH_VERSION = re.compile(r"bash,?\s+version\s+(\d+\.\d+(?:\.\d+)?)", re.I)


def parse_nuclei_version(text: str) -> str | None:
    m = _NUCLEI_VERSION.search(_clean(text))
    return m.group(1) if m else None


def parse_templates_version(text: str) -> tuple[str | None, str | None]:
    m = _TEMPLATES_VERSION.search(_clean(text))
    return (m.group(1), m.group(2).strip()) if m else (None, None)


def parse_nmap_version(text: str) -> str | None:
    m = _NMAP_VERSION.search(text or "")
    return m.group(1) if m else None


def parse_perl_version(text: str) -> str | None:
    m = _PERL_VERSION.search(text or "")
    return m.group(1) if m else None


def parse_nikto_version(text: str) -> str | None:
    m = _NIKTO_VERSION.search(text or "")
    return m.group(1) if m else None


def parse_testssl_version(text: str) -> str | None:
    m = _TESTSSL_VERSION.search(_clean(text))
    return m.group(1) if m else None


def parse_bash_version(text: str) -> str | None:
    m = _BASH_VERSION.search(text or "")
    return m.group(1) if m else None


def _templates_info(nuclei_path: str) -> dict:
    ok, out = probe([nuclei_path, "-templates-version", "-duc"])
    version, directory = parse_templates_version(out)
    directory = directory or str(_home() / "nuclei-templates")
    exists = os.path.isdir(directory)
    categories = {name: any(os.path.isdir(os.path.join(directory, d)) for d in dirs)
                  for name, dirs in scan_settings.NUCLEI_CATEGORIES.items()} if exists else {}
    last_updated = None
    for marker in ("templates-checksum.txt", ".checksum", "TEMPLATES-STATS.json"):
        p = os.path.join(directory, marker)
        if os.path.exists(p):
            last_updated = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(os.path.getmtime(p)))
            break
    available = exists and any(categories.values())
    return {
        "available": available,
        "version": version,
        "directory": directory if exists else None,
        "last_updated": last_updated,
        "categories": categories,
        "update": dict(_template_update),
        "message": None if available else (
            "Nuclei templates are not installed. Use 'Update templates' (downloads from ProjectDiscovery's GitHub), "
            "or run: nuclei -update-templates"),
    }


def detect_nuclei(cfg: dict) -> dict:
    info = {"name": "nuclei", "label": "Nuclei", "installed": False, "path": None, "version": None,
            "health": "missing", "message": None, "templates": None}
    candidates = nuclei_candidates(cfg)
    if not candidates:
        info["message"] = ("Nuclei was not found on PATH or in common locations (e.g. C:\\Tools). Download it from "
                           "https://github.com/projectdiscovery/nuclei/releases, then set its path in Settings → Scanners.")
        return info
    for path in candidates:
        ok, out = probe([path, "-version", "-duc"])
        version = parse_nuclei_version(out)
        if version:
            info.update(installed=True, path=path, version=version)
            break
    else:
        info.update(path=candidates[0], health="error",
                    message=f"Found {candidates[0]} but it did not report a Nuclei version. Is it the Nuclei executable?")
        return info
    info["templates"] = _templates_info(info["path"])
    info["health"] = "ready" if info["templates"]["available"] else "degraded"
    info["message"] = info["templates"]["message"]
    return info


def detect_nmap(cfg: dict) -> dict:
    info = {"name": "nmap", "label": "nmap", "installed": False, "path": None, "version": None,
            "health": "missing", "message": None}
    for path in nmap_candidates(cfg):
        ok, out = probe([path, "-V"])
        version = parse_nmap_version(out)
        if version:
            info.update(installed=True, path=path, version=version, health="ready")
            return info
    info["message"] = "nmap was not found. Install it from https://nmap.org/download.html or set its path in Settings → Scanners."
    return info


def trivy_candidates(cfg: dict) -> list[str]:
    if _WINDOWS:
        extra = [r"C:\Tools\trivy.exe", *sorted(glob.glob(r"C:\Tools\*\trivy.exe")), str(_home() / "scoop" / "shims" / "trivy.exe"),
                 r"C:\ProgramData\chocolatey\bin\trivy.exe"]
    else:
        extra = ["/usr/local/bin/trivy", "/usr/bin/trivy", "/opt/homebrew/bin/trivy"]
    return _existing([cfg["trivy"].get("path"), _env_path("VISTA_TRIVY_PATH"), shutil.which("trivy"), *extra])


def detect_trivy(cfg: dict) -> dict:
    info = {"name": "trivy", "label": "Trivy", "installed": False, "path": None, "version": None,
            "health": "missing", "message": None}
    for path in trivy_candidates(cfg):
        ok, out = probe([path, "--version"])
        version = trivy_scanner.parse_version(out)
        if version:
            problem = trivy_scanner.version_problem(version)
            info.update(installed=True, path=path, version=version, health="blocked" if problem else "ready", message=problem)
            return info
    info["message"] = ("Trivy was not found. Download it from https://github.com/aquasecurity/trivy/releases, "
                       "then set its path in Settings → Scanners.")
    return info


def detect_perl(cfg: dict) -> dict:
    info = {"available": False, "path": None, "version": None, "skipped": [], "message": None}
    candidates, skipped = perl_candidates(cfg)
    info["skipped"] = skipped
    for path in candidates:
        ok, out = probe([path, "-v"])
        version = parse_perl_version(out)
        if ok and version:
            info.update(available=True, path=path, version=version)
            return info
    info["message"] = ("Perl was not found. Nikto needs a Windows Perl such as Strawberry Perl (https://strawberryperl.com). "
                       + ("Git's bundled Perl was skipped: it cannot run Nikto reliably. " if skipped else ""))
    return info


def nikto_output_formats(version: str | None) -> list[str]:
    """JSON output arrived in Nikto 2.5; older versions give CSV."""
    if version:
        try:
            if tuple(int(x) for x in version.split(".")[:2]) >= (2, 5):
                return ["json", "csv"]
        except ValueError:
            pass
    return ["csv"]


if _WINDOWS:
    NIKTO_INSTALL_HINT = ("Nikto was not found. Install Strawberry Perl (https://strawberryperl.com), download Nikto from "
                          "https://github.com/sullo/nikto, then set its folder (or program\\nikto.pl) in Settings → Scanners.")
elif sys.platform == "darwin":
    NIKTO_INSTALL_HINT = ("Nikto was not found. Install it with Homebrew (brew install nikto), or download it from "
                          "https://github.com/sullo/nikto and set its folder in Settings → Scanners.")
else:
    NIKTO_INSTALL_HINT = ("Nikto was not found. Install it from your package manager (e.g. sudo apt install nikto), or "
                          "download it from https://github.com/sullo/nikto and set its folder in Settings → Scanners.")


def detect_nikto(cfg: dict) -> dict:
    perl = detect_perl(cfg)
    info = {"name": "nikto", "label": "Nikto", "installed": False, "path": None, "version": None,
            "health": "missing", "message": None, "perl": perl, "formats": [], "ssl_support": None}
    scripts, missing_folders = nikto_candidates(cfg)
    if not scripts:
        hint = (f" A Nikto folder exists at {missing_folders[0]} but nikto.pl is missing - it may have been "
                "quarantined by antivirus." if missing_folders else "")
        info["message"] = NIKTO_INSTALL_HINT + hint
        return info
    script = scripts[0]
    info["path"] = script
    readable, why = _file_readable(script)
    if not readable:
        info.update(health="blocked", message=why)
        return info
    if not perl["available"] and script.endswith(".pl"):
        info.update(health="error", message=perl["message"])
        return info
    args = [perl["path"], script, "-Version"] if script.endswith(".pl") else [script, "-Version"]
    ok, out = probe(args, cwd=os.path.dirname(script), env=perl_env(perl["path"]) if perl["available"] else None)
    version = parse_nikto_version(out)
    if not version:
        info.update(health="error", message=f"Nikto did not report its version: {out[-300:] or 'no output'}")
        return info
    info.update(installed=True, version=version, formats=nikto_output_formats(version), health="ready")
    if perl["available"]:
        ssl_ok, _ = probe([perl["path"], "-MNet::SSLeay", "-e", "print 1"], env=perl_env(perl["path"]))
        info["ssl_support"] = ssl_ok
        if not ssl_ok:
            info.update(health="degraded", message="Perl module Net::SSLeay is missing: Nikto cannot test HTTPS targets. "
                                                   "Strawberry Perl includes it; with another Perl run: cpan Net::SSLeay")
    return info


# ── Bash and testssl.sh ───────────────────────────────────────────────
def detect_bash(cfg: dict) -> dict:
    info = {"available": False, "path": None, "version": None, "message": None}
    for path in bash_candidates(cfg):
        ok, out = probe([path, "--version"])
        version = parse_bash_version(out)
        if ok and version:
            info.update(available=True, path=path, version=version)
            return info
    info["message"] = ("Bash was not found. testssl.sh runs under Bash; on Windows install MSYS2 "
                       "(https://www.msys2.org), then set its path in Settings → Scanners.")
    return info


if _WINDOWS:
    TESTSSL_INSTALL_HINT = ("testssl.sh was not found. Install MSYS2 (https://www.msys2.org) for Bash, download testssl.sh from "
                            "https://github.com/drwetter/testssl.sh, then set its folder (or testssl.sh) in Settings → Scanners.")
elif sys.platform == "darwin":
    TESTSSL_INSTALL_HINT = ("testssl.sh was not found. Install it with Homebrew (brew install testssl), or download it from "
                            "https://github.com/drwetter/testssl.sh and set its folder in Settings → Scanners.")
else:
    TESTSSL_INSTALL_HINT = ("testssl.sh was not found. Install it from your package manager (e.g. sudo apt install testssl.sh), "
                            "or download it from https://github.com/drwetter/testssl.sh and set its folder in Settings → Scanners.")


# Asking testssl.sh itself takes over 40 seconds on Windows: at every start it
# tries ten connections to a closed port, and Windows retries each for seconds.
_TESTSSL_NEEDS = "for t in hexdump openssl awk grep sed; do type -p $t >/dev/null || echo missing $t; done; echo checked"
_TESTSSL_SCRIPT_VERSION = re.compile(r'^declare -r VERSION="(\d+\.\d+[\w.]*)"', re.M)


def testssl_script_version(script: str) -> str | None:
    """The version written near the top of testssl.sh, without running it."""
    try:
        with open(script, encoding="utf-8", errors="replace") as fh:
            found = _TESTSSL_SCRIPT_VERSION.search(fh.read(65536))
    except OSError:
        return None
    return found.group(1) if found else None


def detect_testssl(cfg: dict) -> dict:
    bash = detect_bash(cfg)
    info = {"name": "testssl", "label": "testssl.sh", "installed": False, "path": None, "version": None,
            "health": "missing", "message": None, "bash": bash}
    scripts = testssl_candidates(cfg)
    if not scripts:
        info["message"] = TESTSSL_INSTALL_HINT
        return info
    script = scripts[0]
    info["path"] = script
    readable, why = _file_readable(script)
    if not readable:
        info.update(health="blocked", message=why)
        return info
    needs_bash = script.lower().endswith(".sh")
    if needs_bash and not bash["available"]:
        info.update(health="error", message=bash["message"])
        return info
    env = bash_env(bash["path"]) if needs_bash else None
    version = testssl_script_version(script) if needs_bash else None
    if version:
        ok, out = probe([bash["path"], "-c", _TESTSSL_NEEDS], cwd=os.path.dirname(script), env=env)
        if not ok or "missing" in out:
            version = None
    else:
        args = [bash["path"], script, "--version"] if needs_bash else [script, "--version"]
        ok, out = probe(args, cwd=os.path.dirname(script), env=env)
        version = parse_testssl_version(out)
    if not version and ("install hexdump" in out or "missing hexdump" in out):
        info.update(health="error", message="testssl.sh needs hexdump, which this Bash does not have (Git for Windows "
                    "leaves it out). Install MSYS2 (https://www.msys2.org); VISTA then finds its Bash by itself."
                    if _WINDOWS else "testssl.sh needs hexdump. Install it from your package manager.")
        return info
    if not version:
        info.update(health="error", message=f"testssl.sh did not report its version: {out[-300:] or 'no output'}")
        return info
    info.update(installed=True, version=version, health="ready")
    return info


_ZAP_JAR = re.compile(r"^zap-(\d+\.\d+\.\d+)\.jar$", re.I)
_JAVA_VERSION = re.compile(r'version "(\d+)(?:\.(\d+))?')
ZAP_MIN_JAVA = 17


def parse_java_major(text: str) -> int | None:
    m = _JAVA_VERSION.search(text or "")
    if not m:
        return None
    major = int(m.group(1))
    return int(m.group(2) or 0) if major == 1 else major   # "1.8.0" is Java 8


def zap_jar_version(path: str) -> str | None:
    m = _ZAP_JAR.match(os.path.basename(path or ""))
    return m.group(1) if m else None


def _version_key(path: str) -> tuple:
    return tuple(int(x) for x in (zap_jar_version(path) or "0.0.0").split("."))


def zap_candidates(cfg: dict) -> list[str]:
    """ZAP jars, newest first. A configured path or VISTA_ZAP_PATH may be the
    jar itself or the install folder."""
    if _WINDOWS:
        folders = [r"C:\Program Files\ZAP\Zed Attack Proxy", r"C:\Program Files (x86)\ZAP\Zed Attack Proxy",
                   os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "ZAP", "Zed Attack Proxy")]
    else:
        folders = ["/usr/share/zaproxy", "/opt/zaproxy", "/Applications/ZAP.app/Contents/Java"]
    jars: list[str] = []
    for configured in (cfg["zap"].get("path"), os.environ.get("VISTA_ZAP_PATH")):
        if configured and os.path.isdir(configured):
            folders.insert(0, configured)
        elif configured:
            jars.append(configured)
    for folder in folders:
        jars += sorted(glob.glob(os.path.join(folder, "zap-*.jar")), key=_version_key, reverse=True)
    return [p for p in _existing(jars) if zap_jar_version(p)]


def java_candidates(cfg: dict) -> list[str]:
    exe = "java.exe" if _WINDOWS else "java"
    home = os.environ.get("JAVA_HOME")
    return _existing([cfg["zap"].get("java_path"), _env_path("VISTA_JAVA_PATH"),
                      os.path.join(home, "bin", exe) if home else None, shutil.which("java")])


def detect_java(cfg: dict) -> dict:
    info = {"available": False, "path": None, "version": None, "message": None}
    for path in java_candidates(cfg):
        ok, out = probe([path, "-version"])
        major = parse_java_major(out)
        if major is None:
            continue
        info.update(path=path, version=str(major))
        if major >= ZAP_MIN_JAVA:
            info["available"] = True
            return info
        info["message"] = f"Java {major} at {path} is too old: ZAP needs Java {ZAP_MIN_JAVA} or later."
        return info
    info["message"] = (f"Java was not found. ZAP needs Java {ZAP_MIN_JAVA}+ (for example Eclipse Temurin from "
                       "https://adoptium.net), on PATH, in JAVA_HOME, or set in Settings → Scanners.")
    return info


# ── AJAX spider: a headless browser and a driver that matches it ─────
# (ZAP browser id, driver executable, env var for an explicit driver, whether the
#  driver must match the browser's major version)
AJAX_BROWSERS = (
    ("chrome-headless", "chromedriver", "VISTA_CHROMEDRIVER_PATH", True),
    ("edge-headless", "msedgedriver", "VISTA_EDGEDRIVER_PATH", True),
    ("firefox-headless", "geckodriver", "VISTA_GECKODRIVER_PATH", False),
)
_MAJOR = re.compile(r"(\d+)\.\d+")
DRIVER_SOURCE = "https://googlechromelabs.github.io/chrome-for-testing/"


def _browser_paths(browser: str) -> list[str]:
    if _WINDOWS:
        pf, pf86, local = (os.environ.get("ProgramFiles", r"C:\Program Files"),
                           os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"), os.environ.get("LOCALAPPDATA", ""))
        return {
            "chrome-headless": [os.path.join(b, "Google", "Chrome", "Application", "chrome.exe") for b in (pf, pf86, local) if b],
            "edge-headless": [os.path.join(b, "Microsoft", "Edge", "Application", "msedge.exe") for b in (pf86, pf) if b],
            "firefox-headless": [os.path.join(b, "Mozilla Firefox", "firefox.exe") for b in (pf, pf86) if b],
        }[browser]
    names = {"chrome-headless": ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"],
             "edge-headless": ["microsoft-edge", "microsoft-edge-stable"], "firefox-headless": ["firefox"]}[browser]
    mac = {"chrome-headless": "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
           "edge-headless": "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
           "firefox-headless": "/Applications/Firefox.app/Contents/MacOS/firefox"}[browser]
    return [*(shutil.which(n) for n in names), mac]


def browser_version(path: str) -> str | None:
    """On Windows Chrome and Edge keep a folder named after their version
    next to the executable; elsewhere the browser prints it."""
    if _WINDOWS:
        folder = os.path.dirname(path)
        versions = [d for d in os.listdir(folder) if re.fullmatch(r"\d+\.\d+\.\d+\.\d+", d) and os.path.isdir(os.path.join(folder, d))]
        if versions:
            return max(versions, key=lambda v: tuple(int(x) for x in v.split(".")))
        if not path.lower().endswith("firefox.exe"):
            return None
    ok, out = probe([path, "--version"])
    m = re.search(r"(\d+\.\d+(?:\.\d+)*)", out) if ok else None
    return m.group(1) if m else None


def _bundled_driver(jar: str, exe: str) -> str | None:
    """The driver ZAP bundles in its webdriver add-on, extracted once into
    VISTA's temp folder (ZAP itself unpacks it into its own home)."""
    import platform
    import zipfile
    from .. import config as app_config
    suffix = ".exe" if _WINDOWS else ""
    plugin = os.path.join(os.path.dirname(jar), "plugin")
    addons = sorted(glob.glob(os.path.join(plugin, "webdriver" + ("windows" if _WINDOWS else "macos" if sys.platform == "darwin" else "linux") + "-*.zap")))
    if not addons:
        return None
    addon = addons[-1]
    want = "arm64" if platform.machine().lower() in ("arm64", "aarch64") else "64"
    try:
        with zipfile.ZipFile(addon) as z:
            names = [n for n in z.namelist() if n.endswith("/" + exe + suffix)]
            name = next((n for n in names if f"/{want}/" in n), None) or (names[0] if names else None)
            if not name:
                return None
            dest_dir = os.path.join(str(app_config.VISTA_HOME / "temp"), "zap-webdriver", os.path.splitext(os.path.basename(addon))[0])
            dest = os.path.join(dest_dir, os.path.normpath(name))
            if not os.path.isfile(dest):
                z.extract(name, dest_dir)
                if not _WINDOWS:
                    os.chmod(dest, 0o755)
            return dest
    except (OSError, zipfile.BadZipFile):
        return None


def driver_version(path: str) -> str | None:
    ok, out = probe([path, "--version"])
    m = re.search(r"(?:ChromeDriver|WebDriver|geckodriver)\s+(\d+\.\d+(?:\.\d+)*)", out) if ok else None
    return m.group(1) if m else None


def _major(version: str | None) -> int | None:
    m = _MAJOR.match(version or "")
    return int(m.group(1)) if m else None


def detect_ajax(jar: str) -> dict:
    """Which browser the AJAX spider can use. A driver must exist and, for
    Chrome and Edge, share the browser's major version: a mismatched driver
    fails, and ZAP is never allowed to download one."""
    info = {"available": False, "browser": None, "browser_version": None, "driver": None, "driver_version": None,
            "message": None}
    notes = []
    for browser, exe, env, must_match in AJAX_BROWSERS:
        found = _existing(_browser_paths(browser))
        if not found:
            continue
        version = browser_version(found[0])
        drivers = _existing([_env_path(env), shutil.which(exe), _bundled_driver(jar, exe)])
        label = {"chrome-headless": "Chrome", "edge-headless": "Edge", "firefox-headless": "Firefox"}[browser]
        if not drivers:
            notes.append(f"{label} {version or ''} has no {exe} (set {env})".replace("  ", " "))
            continue
        seen = []
        for d in drivers:
            dv = driver_version(d)
            seen.append(dv or "unknown")
            if dv and (not must_match or (_major(dv) is not None and _major(dv) == _major(version))):
                info.update(available=True, browser=browser, browser_version=version, driver=d, driver_version=dv)
                return info
        notes.append(f"{label} {version or 'unknown version'} needs {exe} {_major(version) or ''}; found {', '.join(seen)}")
    info["message"] = ("The AJAX spider needs a browser and a driver of the same version. "
                       + ("; ".join(notes) + ". " if notes else "No Chrome, Edge or Firefox was found. ")
                       + f"Put a matching chromedriver on PATH or set VISTA_CHROMEDRIVER_PATH ({DRIVER_SOURCE}).")
    return info


def detect_zap(cfg: dict) -> dict:
    java = detect_java(cfg)
    info = {"name": "zap", "label": "OWASP ZAP", "installed": False, "path": None, "version": None,
            "health": "missing", "message": None, "java": java}
    jars = zap_candidates(cfg)
    if not jars:
        info["message"] = ("OWASP ZAP was not found. Install it from https://www.zaproxy.org/download/ or set the path "
                           "to its zap-<version>.jar in Settings → Scanners.")
        return info
    jar = jars[0]
    info.update(path=jar, version=zap_jar_version(jar))
    readable, why = _file_readable(jar)
    if not readable:
        info.update(health="blocked", message=why)
        return info
    if not java["available"]:
        info.update(health="error", message=java["message"])
        return info
    info.update(installed=True, health="ready")
    try:
        info["ajax_spider"] = detect_ajax(jar)
    except Exception as exc:  # detection must never take the API down
        info["ajax_spider"] = {"available": False, "message": f"AJAX spider check failed: {exc}"[:300]}
    return info


# ── registry ─────────────────────────────────────────────────────────
NUCLEI_OPTIONS = {
    "severities": scan_settings.SEVERITIES,
    "categories": list(scan_settings.NUCLEI_CATEGORIES),
    "rate_limit": {"min": 1, "max": 150, "default": 50},
    "timeout_seconds": {"min": 60, "max": 6 * 3600},
    "request_timeout": {"min": 2, "max": 60, "default": 10},
    "always_excluded_tags": scan_settings.NUCLEI_ALWAYS_EXCLUDED_TAGS,
}
NIKTO_OPTIONS = {"ssl": ["auto", "force", "disable"], "port": {"min": 1, "max": 65535}, "timeout_seconds": {"min": 60, "max": 6 * 3600}}
TESTSSL_OPTIONS = {"port": {"min": 1, "max": 65535}, "timeout_seconds": {"min": 60, "max": 6 * 3600}}


ZAP_OPTIONS = {
    "mode": ["baseline", "active"],
    "spider_minutes": {"min": 1, "max": 60, "default": 3},
    "active_minutes": {"min": 1, "max": 120, "default": 10},
    "timeout_seconds": {"min": 300, "max": 6 * 3600},
    "ajax_spider": {"default": False},
    "ajax_minutes": {"min": 1, "max": 60, "default": 5},
}


def detect_all() -> dict:
    cfg = scan_settings.load()
    nuclei, nikto, nmap, zap = detect_nuclei(cfg), detect_nikto(cfg), detect_nmap(cfg), detect_zap(cfg)
    testssl, trivy = detect_testssl(cfg), detect_trivy(cfg)
    nuclei["options"] = NUCLEI_OPTIONS
    nikto["options"] = {**NIKTO_OPTIONS, "formats": nikto["formats"] or ["csv"]}
    nmap["options"] = {"depth": ["standard", "deep"], "timeout_seconds": {"min": 60, "max": 6 * 3600}}
    zap["options"] = ZAP_OPTIONS
    testssl["options"] = TESTSSL_OPTIONS
    trivy["options"] = {"include_dev": [False, True], "timeout_seconds": {"min": 60, "max": 6 * 3600}}
    checked = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    for s in (nuclei, nikto, nmap, zap, testssl, trivy):
        s["checked_at"] = checked
        s["available"] = s["health"] in ("ready", "degraded")
    return {"scanners": [nuclei, nikto, nmap, zap, testssl, trivy], "checked_at": checked}


def status(refresh: bool = False) -> dict:
    with _cache_lock:
        fresh = _cache["data"] is not None and time.time() - _cache["at"] < CACHE_SECONDS
        data = _cache["data"] if fresh and not refresh else None
    if data is None:
        # Probing every scanner can take tens of seconds; do it without
        # holding the lock so other callers can still read the stale cache.
        data = detect_all()
        with _cache_lock:
            _cache["data"] = data
            _cache["at"] = time.time()
    # template update state changes independently of the cache
    for s in data["scanners"]:
        if s["name"] == "nuclei" and s.get("templates"):
            s["templates"]["update"] = dict(_template_update)
    return data


def get(name: str, refresh: bool = False) -> dict | None:
    return next((s for s in status(refresh)["scanners"] if s["name"] == name), None)


def invalidate() -> None:
    with _cache_lock:
        _cache["at"] = 0.0


# ── configured paths ─────────────────────────────────────────────────
SIGNATURES = {
    "nuclei": (["-version", "-duc"], parse_nuclei_version),
    "nmap": (["-V"], parse_nmap_version),
    "perl": (["-v"], parse_perl_version),
    "java": (["-version"], parse_java_major),
    "bash": (["--version"], parse_bash_version),
    "trivy": (["--version"], trivy_scanner.parse_version),
}


def validate_path(kind: str, path: str, perl_path: str | None = None, bash_path: str | None = None) -> str:
    """Returns the normalized path if it is the real tool, else raises
    SettingsError. The file must exist, have the expected name and answer a
    version probe with the tool's own signature."""
    if not isinstance(path, str) or not path.strip():
        raise scan_settings.SettingsError("path is required")
    p = os.path.normpath(path.strip().strip('"'))
    if not os.path.isabs(p):
        raise scan_settings.SettingsError("use a full path, e.g. " + (r"C:\Tools\nuclei.exe" if _WINDOWS else "/usr/local/bin/nuclei"))
    if kind == "zap":
        # The jar is not executed here: the name and readability are the check,
        # and Java (validated separately) is what runs it.
        if not zap_jar_version(p):
            raise scan_settings.SettingsError("expected ZAP's jar, named like zap-2.17.0.jar")
        if not os.path.isfile(p):
            raise scan_settings.SettingsError("no file exists at that path")
        readable, why = _file_readable(p)
        if not readable:
            raise scan_settings.SettingsError(why)
        return p
    if kind == "nikto" and os.path.isdir(p):
        # the install folder is accepted; the script inside it is what gets stored
        script = nikto_script_in(p)
        if not script:
            raise scan_settings.SettingsError("that folder has no nikto.pl (in it or in its program folder); "
                                              "if it was there before, antivirus may have removed it")
        p = script
    if kind == "testssl" and os.path.isdir(p):
        # the install folder is accepted; testssl.sh inside it is what gets stored
        script = testssl_script_in(p)
        if not script:
            raise scan_settings.SettingsError("that folder has no testssl.sh")
        p = script
    if os.path.basename(p).lower() not in EXPECTED_NAMES[kind]:
        raise scan_settings.SettingsError(f"expected a file named {' or '.join(sorted(EXPECTED_NAMES[kind]))}")
    if not os.path.isfile(p):
        raise scan_settings.SettingsError("no file exists at that path")
    if kind == "nikto":
        readable, why = _file_readable(p)
        if not readable:
            raise scan_settings.SettingsError(why)
        if p.endswith(".pl"):
            if not perl_path:
                raise scan_settings.SettingsError("configure Perl first: Nikto runs under Perl")
            args = [perl_path, p, "-Version"]
        else:
            args = [p, "-Version"]
        ok, out = probe(args, cwd=os.path.dirname(p))
        if not parse_nikto_version(out):
            raise scan_settings.SettingsError("that file did not identify itself as Nikto")
        return p
    if kind == "testssl":
        readable, why = _file_readable(p)
        if not readable:
            raise scan_settings.SettingsError(why)
        if p.lower().endswith(".sh"):
            if not bash_path:
                raise scan_settings.SettingsError("configure Bash first: testssl.sh runs under Bash")
            args = [bash_path, p, "--version"]
        else:
            args = [p, "--version"]
        ok, out = probe(args, cwd=os.path.dirname(p))
        if not parse_testssl_version(out):
            raise scan_settings.SettingsError("that file did not identify itself as testssl.sh")
        return p
    flags, parser = SIGNATURES[kind]
    ok, out = probe([p, *flags])
    if not parser(out):
        raise scan_settings.SettingsError(f"that file did not identify itself as {kind}")
    if kind == "trivy" and (problem := trivy_scanner.version_problem(parser(out))):
        raise scan_settings.SettingsError(problem)
    return p


# ── diagnostics ──────────────────────────────────────────────────────
def _check(name: str, ok: bool, detail: str | None = None, level: str | None = None) -> dict:
    return {"name": name, "ok": ok, "level": level or ("ok" if ok else "error"), "detail": detail}


def diagnose(name: str) -> dict:
    """Runs the scanner's own offline self-checks. No network traffic."""
    cfg = scan_settings.load()
    started = time.time()
    checks: list[dict] = []
    if name == "nuclei":
        info = detect_nuclei(cfg)
        checks.append(_check("Executable found", bool(info["path"]), info["path"] or info["message"]))
        checks.append(_check("Reports a version", bool(info["version"]), f"v{info['version']}" if info["version"] else None))
        t = info.get("templates") or {}
        checks.append(_check("Templates installed", bool(t.get("available")),
                             f"v{t.get('version')} in {t.get('directory')}" if t.get("available") else t.get("message")))
        if t.get("available"):
            missing = [c for c, present in t["categories"].items() if not present]
            checks.append(_check("Template categories", not missing,
                                 "all present" if not missing else f"missing: {', '.join(missing)}",
                                 None if not missing else "warning"))
            probe_dir = os.path.join(t["directory"], "http", "technologies")
            if os.path.isdir(probe_dir):
                ok, out = probe([info["path"], "-tl", "-t", probe_dir, "-duc", "-silent", "-nc"], timeout=90)
                count = sum(1 for line in out.splitlines() if line.strip().endswith(".yaml"))
                checks.append(_check("Engine loads templates", ok and count > 0,
                                     f"{count} technology templates loaded" if count else out[-300:] or "nothing loaded"))
    elif name == "nikto":
        info = detect_nikto(cfg)
        perl = info["perl"]
        checks.append(_check("Perl available", perl["available"],
                             f"v{perl['version']} at {perl['path']}" if perl["available"] else perl["message"]))
        checks.append(_check("Nikto script found", bool(info["path"]), info["path"] or info["message"]))
        if info["path"]:
            readable, why = _file_readable(info["path"])
            checks.append(_check("Script readable", readable, why))
        checks.append(_check("Nikto runs and reports a version", bool(info["version"]),
                             f"v{info['version']}" if info["version"] else info["message"]))
        if info["ssl_support"] is not None:
            checks.append(_check("HTTPS support (Net::SSLeay)", info["ssl_support"],
                                 None if info["ssl_support"] else "HTTPS targets cannot be tested", None if info["ssl_support"] else "warning"))
        if info["version"]:
            checks.append(_check("Structured output", "json" in info["formats"],
                                 ", ".join(info["formats"]) + " supported", None if "json" in info["formats"] else "warning"))
    elif name == "nmap":
        info = detect_nmap(cfg)
        checks.append(_check("Executable found", bool(info["path"]), info["path"] or info["message"]))
        checks.append(_check("Reports a version", bool(info["version"]), info["version"] and f"v{info['version']}"))
    elif name == "zap":
        info = detect_zap(cfg)
        java = info["java"]
        checks.append(_check("ZAP jar found", bool(info["path"]), info["path"] or info["message"]))
        if info["path"]:
            readable, why = _file_readable(info["path"])
            checks.append(_check("Jar readable", readable, why))
        checks.append(_check(f"Java {ZAP_MIN_JAVA}+ available", java["available"],
                             f"Java {java['version']} at {java['path']}" if java["available"] else java["message"]))
    elif name == "testssl":
        info = detect_testssl(cfg)
        bash = info["bash"]
        checks.append(_check("Bash available", bash["available"],
                             f"v{bash['version']} at {bash['path']}" if bash["available"] else bash["message"]))
        checks.append(_check("testssl.sh found", bool(info["path"]), info["path"] or info["message"]))
        if info["path"]:
            readable, why = _file_readable(info["path"])
            checks.append(_check("Script readable", readable, why))
        checks.append(_check("testssl.sh runs and reports a version", bool(info["version"]),
                             f"v{info['version']}" if info["version"] else info["message"]))
    elif name == "trivy":
        info = detect_trivy(cfg)
        checks.append(_check("Executable found", bool(info["path"]), info["path"] or info["message"]))
        checks.append(_check("Safe, supported version", info["health"] == "ready",
                             f"v{info['version']}" if info["health"] == "ready" else info["message"]))
    else:
        raise KeyError(name)
    invalidate()
    passed = all(c["ok"] or c["level"] == "warning" for c in checks)
    result = {"scanner": name, "passed": passed, "checks": checks,
              "duration_seconds": round(time.time() - started, 1),
              "ran_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    _last_diagnostics[name] = result
    return result


_last_diagnostics: dict[str, dict] = {}


def last_diagnostics(name: str) -> dict | None:
    return _last_diagnostics.get(name)


# ── template update (operator-initiated only) ────────────────────────
# `-duc` (disable-update-check) must never be combined with `-update-templates`:
# nuclei treats it as "skip template update work entirely", so the update
# silently no-ops (exits 0 almost instantly, nothing downloaded) - confirmed
# by running both forms directly. That alone explained templates never
# installing. The watchdog below is a separate, second safety net: if the
# subprocess itself ever stalls before `process.run`'s own 900s timeout can
# even start counting (e.g. Windows holding a newly-seen executable for a
# cloud reputation check before CreateProcess returns), VISTA's own state
# must still stop reporting "running" forever.
TEMPLATE_UPDATE_TIMEOUT = 900
TEMPLATE_UPDATE_WATCHDOG_GRACE = 60


def start_template_update(app, actor: str | None) -> bool:
    """Starts `nuclei -update-templates` in the background. Returns False if
    an update is already running. Never called automatically."""
    if _template_update["state"] == "running":
        return False
    nuclei = get("nuclei")
    if not nuclei or not nuclei.get("installed"):
        raise scan_settings.SettingsError("Nuclei is not installed")
    generation = _template_update.get("generation", 0) + 1
    started_monotonic = time.monotonic()
    _template_update.update(state="running", started_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                            finished_at=None, message=None, generation=generation)

    def finish(state: str, message: str) -> None:
        # Never clobber a later update (or a result the watchdog already forced).
        if _template_update.get("generation") != generation or _template_update["state"] != "running":
            return
        _template_update.update(state=state, message=message, finished_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()))
        process.forget("nuclei-template-update")
        invalidate()
        with app.app_context():
            audit.record("settings", "templates_updated" if state == "succeeded" else "templates_update_failed",
                         f"Nuclei template update {state}: {message}",
                         actor=actor, level="info" if state == "succeeded" else "warning", commit=True)

    def watchdog():
        ceiling = TEMPLATE_UPDATE_TIMEOUT + TEMPLATE_UPDATE_WATCHDOG_GRACE
        while True:
            remaining = ceiling - (time.monotonic() - started_monotonic)
            if remaining <= 0:
                break
            time.sleep(min(remaining, 5))
            if _template_update.get("generation") != generation or _template_update["state"] != "running":
                return
        process.cancel("nuclei-template-update")  # kills the subprocess if one was ever actually started
        finish("failed", "Template update did not finish in time and was stopped. This can happen if Windows "
                          "held the nuclei executable for a security check before it could even start, or if "
                          "network access to GitHub stalled. Try again, or run 'nuclei -update-templates' directly "
                          "in a terminal to see the underlying error.")

    def worker(path: str):
        try:
            result = process.run([path, "-update-templates", "-nc"], key="nuclei-template-update", timeout=TEMPLATE_UPDATE_TIMEOUT)
            text = _clean(result.stdout + "\n" + result.stderr_tail).strip()
            ok = result.succeeded
            finish("succeeded" if ok else "failed",
                   (text.splitlines() or ["done"])[-1][:300] if ok else (text[-300:] or "update failed"))
        except process.ToolFailed as exc:
            finish("failed", str(exc))

    threading.Thread(target=worker, args=(nuclei["path"],), daemon=True).start()
    threading.Thread(target=watchdog, daemon=True).start()
    return True


def template_update_state() -> dict:
    return dict(_template_update)
