"""Trivy: a project folder's dependencies, leaked passwords and keys, and
unsafe settings.

Trivy looks the packages in lock and manifest files up in its vulnerability
database. The other two checks are in project_files.py.

- Trivy downloads its database when it is missing or old; the project's files
  and package list are not uploaded.
- `--offline-scan` is always set, so a pom.xml in the scanned project cannot
  make Trivy contact the repositories it names. Some indirect Java
  dependencies may be missed because of it.
- `--skip-check-update` keeps the setup file checks to the ones built into
  Trivy, and Terraform is left out, because both would download.
- Installed packages (node_modules and the like) are skipped: the lock files
  say what is installed, and the rest is other people's code. Only when a
  package.json has no lock file is the node_modules folder next to it looked
  up instead, in a second run (`installed_folders`).
- It runs in an empty folder and without inherited TRIVY_* variables, so
  neither the scanned project nor the environment can add an ignore list or
  change the options. A `trivy:ignore` comment in a setup file still counts:
  the project's own authors put it there.
"""
import json
import os
import re
from dataclasses import dataclass, field

from . import project_files
from .base import ParsedFinding, as_text, cap_evidence, find_cves, find_cwes, normalize_severity

# Known-safe floor and the releases replaced with credential-stealing builds
# in March 2026 (GHSA-69fq-xp46-6x23, CVE-2026-33634).
MIN_VERSION = (0, 69, 2)
MALICIOUS = {(0, 69, 4), (0, 69, 5), (0, 69, 6)}
_VERSION = re.compile(r"^Version:\s*v?(\d+\.\d+\.\d+)", re.I | re.M)


class OptionError(ValueError):
    pass


@dataclass
class TrivyOptions:
    include_dev: bool = False
    secrets: bool = True       # passwords and keys left in files
    settings: bool = True      # Docker, Kubernetes and similar setup files
    timeout_seconds: int = 900

    def to_dict(self) -> dict:
        return dict(self.__dict__)


def parse_version(text: str) -> str | None:
    m = _VERSION.search(text or "")
    return m.group(1) if m else None


def version_problem(version: str) -> str | None:
    """Why this release must not be used, or None."""
    parts = tuple(int(x) for x in version.split("."))
    if parts in MALICIOUS:
        return (f"Trivy {version} was a compromised release that steals credentials (CVE-2026-33634). Remove it, treat "
                "the credentials on this computer as exposed, and install the current release.")
    if parts < MIN_VERSION:
        return f"Trivy {version} is too old; install {'.'.join(map(str, MIN_VERSION))} or later (not 0.69.4 to 0.69.6)."
    return None


def parse_options(raw, defaults: dict) -> TrivyOptions:
    if raw is None:
        raw = {}
    if not isinstance(raw, dict):
        raise OptionError("trivy options must be an object")
    unknown = set(raw) - set(TrivyOptions.__dataclass_fields__)
    if unknown:
        raise OptionError(f"unsupported trivy options: {sorted(unknown)}")
    opts = TrivyOptions(timeout_seconds=defaults["trivy"]["timeout_seconds"])
    for name in ("include_dev", "secrets", "settings"):
        if name in raw:
            if not isinstance(raw[name], bool):
                raise OptionError(f"{name} must be true or false")
            setattr(opts, name, raw[name])
    if "timeout_seconds" in raw:
        value = raw["timeout_seconds"]
        if isinstance(value, bool) or not isinstance(value, int) or not 60 <= value <= 6 * 3600:
            raise OptionError("timeout_seconds must be a whole number between 60 and 21600")
        opts.timeout_seconds = value
    return opts


def build_command(path: str, folder: str, run_dir: str, cache_dir: str, opts: TrivyOptions, only: str | None = None) -> list[str]:
    """`folder` is an absolute path that folders.check() returned. The report
    goes to report.json in `run_dir`, which also needs project_files.write_rules.
    `only` names the single check a re-test needs."""
    checks = [only] if only else ["vuln", *(["secret"] if opts.secrets else []), *(["misconfig"] if opts.settings else [])]
    return [path, "fs", "--scanners", ",".join(checks), "--format", "json", "--output", os.path.join(run_dir, "report.json"),
            "--cache-dir", cache_dir, "--timeout", f"{opts.timeout_seconds}s", "--exit-code", "0",
            "--no-progress", "--offline-scan", "--disable-telemetry", "--skip-version-check", "--skip-check-update",
            "--secret-config", os.path.join(run_dir, "password-rules.json"), "--misconfig-scanners", project_files.SETUP_TYPES,
            *project_files.skip_args(folder), *(["--include-dev-deps"] if opts.include_dev else []), folder]


def build_installed_command(path: str, node_modules: str, output: str, cache_dir: str, opts: TrivyOptions) -> list[str]:
    """Looks up the packages that are installed, not the ones a file lists."""
    return [path, "rootfs", "--scanners", "vuln", "--pkg-types", "library", "--format", "json", "--output", output,
            "--cache-dir", cache_dir, "--timeout", f"{opts.timeout_seconds}s", "--exit-code", "0",
            "--no-progress", "--offline-scan", "--disable-telemetry", "--skip-version-check", node_modules]


def check_for(identity_key: str) -> str:
    """The one Trivy check that can find this finding again."""
    return ("secret" if identity_key.startswith(project_files.SECRET)
            else "misconfig" if identity_key.startswith(project_files.SETTING) else "vuln")


def process_env(env: dict) -> dict:
    return {k: v for k, v in env.items() if not k.upper().startswith("TRIVY_")}


# ── parsing ──────────────────────────────────────────────────────────
@dataclass
class Report:
    findings: list[ParsedFinding] = field(default_factory=list)
    files: set[str] = field(default_factory=set)         # dependency files Trivy read
    setup_files: set[str] = field(default_factory=set)   # Docker, Kubernetes and similar files it read


_CVSS_SOURCES = ("nvd", "ghsa", "redhat")


def _cvss(record: dict) -> tuple[str | None, float | None]:
    scores = record.get("CVSS")
    if not isinstance(scores, dict):
        return None, None
    order = [s for s in _CVSS_SOURCES if s in scores] + sorted(s for s in scores if s not in _CVSS_SOURCES)
    for prefix in ("V3", "V40"):
        for source in order:
            entry = scores[source] if isinstance(scores[source], dict) else {}
            vector, score = entry.get(f"{prefix}Vector"), entry.get(f"{prefix}Score")
            if isinstance(vector, str) and vector:
                return vector, float(score) if isinstance(score, (int, float)) and not isinstance(score, bool) else None
    return None, None


def _strings(value, limit: int) -> list[str]:
    return [v for v in value if isinstance(v, str)][:limit] if isinstance(value, list) else []


def _finding(record: dict, file: str, ecosystem: str | None, folder: str, installed_in: str | None = None) -> ParsedFinding | None:
    vuln_id, package = as_text(record.get("VulnerabilityID"), 60), as_text(record.get("PkgName"), 200)
    if not vuln_id or not package:
        return None
    installed = as_text(record.get("InstalledVersion"), 100) or "unknown version"
    fixed = as_text(record.get("FixedVersion"), 200)
    summary = as_text(record.get("Title"), 300) or ""
    while summary.lower().startswith(f"{package.lower()}: "):   # advisories often repeat the name
        summary = summary[len(package) + 2:]
    vector, score = _cvss(record)
    url = as_text(record.get("PrimaryURL"), 500)
    references = list(dict.fromkeys(([url] if url else []) + _strings(record.get("References"), 20)))
    if fixed:
        choice = f"one of these versions: {fixed}" if "," in fixed else fixed
        remediation = (f"Upgrade {package} to {choice} in {_manifest(installed_in)} and install again, then re-test this finding. "
                       f"If another package brings {package} in, update that package instead." if installed_in else
                       f"Upgrade {package} to {choice} (in {file}), then re-test this finding.")
    else:
        remediation = (f"No fixed version of {package} is listed yet. Check whether the affected feature is used, consider an "
                       "alternative package, and scan again later.")
    return ParsedFinding(
        scanner="trivy",
        title=f"{package}: {summary or vuln_id}"[:255],
        severity=normalize_severity(record.get("Severity")),
        # The version is left out: an upgrade that is still vulnerable is the same issue.
        identity_key=f"trivy:{vuln_id}:{package}:{file}",
        description=(f"{package} {installed} in {file} is affected by {vuln_id}."
                     + (f"\n\n{as_text(record.get('Description'), 3500)}" if as_text(record.get("Description")) else "")),
        host=folder,
        service=ecosystem,
        cve_ids=find_cves(vuln_id),
        cwe_ids=find_cwes(*_strings(record.get("CweIDs"), 20)),
        references=references,
        tags=["dependency"],
        extracted=[f"installed {installed}", f"fixed in {fixed}" if fixed else "no fix listed"],
        cvss_vector=vector,
        cvss_score=score,
        evidence=cap_evidence(json.dumps(record, ensure_ascii=False)),
        remediation=remediation,
    )


def parse_report(text: str, folder: str, installed_in: str | None = None) -> Report:
    """Trivy's JSON report. Raises ValueError for anything else, so an
    unexpected format is never mistaken for a clean project. `installed_in` is
    the node_modules folder that build_installed_command looked at."""
    data = json.loads(text)
    if not isinstance(data, dict) or "SchemaVersion" not in data:
        raise ValueError("not a Trivy report")
    results = data.get("Results") or []
    if not isinstance(results, list):
        raise ValueError("unexpected Results in the Trivy report")
    report, seen = Report(), {}
    for result in results:
        if not isinstance(result, dict):
            continue
        file = (as_text(result.get("Target"), 250) or "unknown file").replace("\\", "/")
        if result.get("Class") == "secret":
            report.findings += project_files.secrets(result.get("Secrets"), file, folder)
            continue
        if result.get("Class") == "config":
            report.setup_files.add(file)
            report.findings += project_files.settings(result.get("Misconfigurations"), file, folder)
            continue
        if installed_in:   # Trivy calls all npm packages together "Node.js"
            file = installed_in if result.get("Type") == "node-pkg" else f"{installed_in}/{file}"
        report.files.add(file)
        for record in result.get("Vulnerabilities") or []:
            f = _finding(record, file, as_text(result.get("Type"), 100), folder, installed_in) if isinstance(record, dict) else None
            if f is None:
                continue
            first = seen.get(f.identity_key)
            if first is None:
                seen[f.identity_key] = f
                report.findings.append(f)
            elif f.extracted[0] not in first.extracted:   # another copy of the package
                first.extracted.insert(1, f.extracted[0])
    return report


_SKIP_DIRS = {"node_modules", "venv", "env", "site-packages", "vendor", "dist", "build", "__pycache__"}
_MAX_DIRS = 20_000


def _declares_packages(path: str, name: str) -> bool:
    try:
        with open(path, encoding="utf-8-sig", errors="replace") as fh:
            text = fh.read(1_000_000)
        if name == "package.json":
            data = json.loads(text)
            return bool(isinstance(data, dict) and data.get("dependencies"))
        return any(line.strip() and not line.strip().startswith(("#", "-")) for line in text.splitlines())
    except (OSError, ValueError):
        return False


def unchecked_files(folder: str, files: set[str]) -> list[str]:
    """Dependency lists Trivy passed over without saying so: a requirements.txt
    with no exact versions, or a package.json with no lock file. Trivy lists
    every file it did check, vulnerable or not."""
    checked_dirs = {f.rpartition("/")[0] for f in files if not f.endswith("requirements.txt") and not installed_part(f)}
    missed = []
    for count, (root, dirs, names) in enumerate(os.walk(folder)):
        if count >= _MAX_DIRS:
            break
        dirs[:] = sorted(d for d in dirs if d not in _SKIP_DIRS and not d.startswith("."))
        rel = os.path.relpath(root, folder).replace("\\", "/")
        rel = "" if rel == "." else rel
        for name in ("package.json", "requirements.txt"):
            if name not in names or not _declares_packages(os.path.join(root, name), name):
                continue
            path = f"{rel}/{name}" if rel else name
            if name == "requirements.txt":
                covered = path in files
            else:   # a workspace's lock file sits in a parent folder
                parts = rel.split("/") if rel else []
                covered = any("/".join(parts[:i]) in checked_dirs for i in range(len(parts) + 1))
            if not covered and not (name == "package.json" and (f"{rel}/node_modules" if rel else "node_modules") in files):
                missed.append(path)
    return missed


_MAX_INSTALLED = 10


def installed_part(file: str) -> str | None:
    """The node_modules folder a finding's file is in, if it is in one."""
    parts = file.split("/")
    return "/".join(parts[:parts.index("node_modules") + 1]) if "node_modules" in parts else None


def _manifest(node_modules: str) -> str:
    return node_modules.removesuffix("node_modules") + "package.json"


def installed_folders(folder: str, files: set[str]) -> list[str]:
    """The node_modules folders next to a package.json that has no lock file.
    A link is left alone: it can lead out of the project."""
    found = []
    for path in unchecked_files(folder, files):
        if path.rpartition("/")[2] != "package.json":
            continue
        rel = path.removesuffix("package.json") + "node_modules"
        full = os.path.join(folder, *rel.split("/"))
        if os.path.isdir(full) and os.path.normcase(os.path.realpath(full)) == os.path.normcase(
                os.path.join(os.path.realpath(folder), *rel.split("/"))):
            found.append(rel)
    return found[:_MAX_INSTALLED]


def coverage_warning(report: Report, folder: str, log: str = "") -> str | None:
    """What this scan did not look at, so "no findings" is not read as "safe"."""
    parts = [_unread_warning(report, folder)]
    installed = sorted(_manifest(f) for f in report.files if f.rpartition("/")[2] == "node_modules")
    if installed:
        parts.append(f"No lock file for {', '.join(installed[:5])}{f' and {len(installed) - 5} more' if len(installed) > 5 else ''}, so the "
                     "packages installed in node_modules were checked instead, development packages included. "
                     "A new install can bring other versions; a lock file prevents that.")
    if "Suppressing dependencies for development" in log:
        parts.append("Development packages were left out. Electron and bundled web apps often list packages they ship "
                     "there; scan again with development dependencies included to check them.")
    return " ".join(p for p in parts if p) or None


def _unread_warning(report: Report, folder: str) -> str | None:
    missed = unchecked_files(folder, report.files)
    if missed:
        more = f" and {len(missed) - 5} more" if len(missed) > 5 else ""
        return (f"Not checked: {', '.join(missed[:5])}{more}. Trivy needs exact versions: a lock file, or package==1.2.3 "
                "lines in requirements.txt.")
    if not report.files:
        return ("Trivy found no dependency files it can read (such as package-lock.json or requirements.txt with exact "
                "versions), so no packages were checked.")
    return None
