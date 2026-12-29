"""Dependency scanning: folder assets, the Trivy command, its report, whole jobs.

The report is trimmed to Trivy's documented fields. Its shape, including that
clean files are still listed, was checked against a real Trivy 0.77.0 run."""
import json
import os

import pytest

from app import config as app_config
from app.models import Asset, Finding, db
from app.scanning import folders, process, registry, settings as scan_settings, trivy
from app.scanning.verify import retest
from app.utils.redaction import Redactor
from conftest import start_scan, wait_for_scan

DEFAULTS = scan_settings.DEFAULTS


def vuln(**over):
    return {"VulnerabilityID": "CVE-2021-44906", "PkgName": "minimist", "InstalledVersion": "1.2.5", "FixedVersion": "1.2.6",
            "Severity": "CRITICAL", "Title": "minimist: prototype pollution", "Description": "Minimist is vulnerable.",
            "CweIDs": ["CWE-1321"], "PrimaryURL": "https://avd.aquasec.com/nvd/cve-2021-44906",
            "References": ["https://example.test/advisory"],
            "CVSS": {"ghsa": {"V3Vector": "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H", "V3Score": 8.1},
                     "nvd": {"V3Vector": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", "V3Score": 9.8}}, **over}


def report(*vulns, target="package-lock.json"):
    return json.dumps({"SchemaVersion": 2, "ArtifactName": "x", "ArtifactType": "filesystem",
                       "Results": [{"Target": target, "Class": "lang-pkgs", "Type": "npm", "Vulnerabilities": list(vulns)}]})


EMPTY = json.dumps({"SchemaVersion": 2, "ArtifactName": "x", "ArtifactType": "filesystem"})


# ── folders ──────────────────────────────────────────────────────────
def test_folder_is_stored_with_forward_slashes_and_can_be_rechecked(tmp_path):
    stored = folders.canonical(f'"{tmp_path}"')
    assert "\\" not in stored and os.path.samefile(folders.check(stored), tmp_path)


@pytest.mark.parametrize("path", ["", None, 7, "relative/dir", "-x", "\\\\server\\share\\app", "//server/share/app",
                                  "\\\\?\\C:\\app", "C:\\a\x00b"])
def test_unsafe_paths_are_refused(app, path):
    with pytest.raises(folders.FolderRefused):
        folders.canonical(path)


def test_broad_and_private_folders_are_refused(app, tmp_path):
    home = os.path.expanduser("~")
    root = os.path.abspath(os.sep)
    for path in (root, home, os.path.dirname(home), str(app_config.VISTA_HOME)):
        os.makedirs(path, exist_ok=True)
        with pytest.raises(folders.FolderRefused):
            folders.canonical(path)
    with pytest.raises(folders.FolderMissing):
        folders.canonical(str(tmp_path / "gone"))
    (tmp_path / "file.txt").write_text("x")
    with pytest.raises(folders.FolderMissing):
        folders.canonical(str(tmp_path / "file.txt"))


@pytest.mark.parametrize("which", ["vista", "profile", "windows"])
def test_protected_folders_are_recognised_by_another_name(app, monkeypatch, tmp_path, which):
    """Windows may report them by a shortened name (RUNNER~1) or a link."""
    real_folder, alias = tmp_path / "long name", str(tmp_path / "LONGNA~1")
    (real_folder / "inside").mkdir(parents=True)
    real = os.path.realpath
    monkeypatch.setattr(os.path, "realpath", lambda p, **k: str(real_folder) if folders.same(p, alias) else real(p, **k))
    if which == "vista":
        monkeypatch.setattr(app_config, "VISTA_HOME", alias)
    elif which == "profile":
        monkeypatch.setattr(os.path, "expanduser", lambda p: alias)
    elif os.name != "nt":
        pytest.skip("Windows only")
    else:
        monkeypatch.setenv("SystemRoot", alias)
    with pytest.raises(folders.FolderRefused):
        folders.canonical(str(real_folder))


def test_network_paths_are_refused_before_they_are_opened(monkeypatch):
    monkeypatch.setattr(os.path, "realpath", lambda *a, **k: pytest.fail("the path was touched"))
    with pytest.raises(folders.FolderRefused):
        folders.canonical("\\\\attacker.example\\share")


def test_a_folder_that_now_resolves_elsewhere_is_refused(monkeypatch, tmp_path):
    a, b = tmp_path / "a", tmp_path / "b"
    a.mkdir(), b.mkdir()
    stored = folders.canonical(str(a))
    real = os.path.realpath
    monkeypatch.setattr(os.path, "realpath", lambda p, **k: str(b) if folders.same(p, stored) else real(p, **k))
    with pytest.raises(folders.FolderRefused, match="somewhere else"):
        folders.check(stored)


# ── version, options, command ────────────────────────────────────────
@pytest.mark.parametrize("version, bad", [("0.69.3", False), ("0.77.0", False), ("1.0.0", False), ("0.50.1", True),
                                          ("0.69.4", True), ("0.69.5", True), ("0.69.6", True)])
def test_compromised_and_old_releases_are_refused(version, bad):
    assert trivy.parse_version(f"Version: {version}\nVulnerability DB:\n  Version: 2") == version
    assert bool(trivy.version_problem(version)) == bad


def test_a_compromised_trivy_is_never_available(app, monkeypatch, tmp_path):
    exe = tmp_path / "trivy.exe"
    exe.write_text("")
    monkeypatch.setattr(registry, "trivy_candidates", lambda cfg: [str(exe)])
    monkeypatch.setattr(registry, "probe", lambda args, **k: (True, "Version: 0.69.4"))
    info = registry.detect_trivy(scan_settings.load())
    assert info["health"] == "blocked" and "compromised" in info["message"]
    with pytest.raises(scan_settings.SettingsError, match="compromised"):
        registry.validate_path("trivy", str(exe))
    assert registry.diagnose("trivy")["passed"] is False


@pytest.mark.parametrize("raw", [[], {"include_dev": 1}, {"secrets": "yes"}, {"timeout_seconds": 5}, {"timeout_seconds": True}, {"config": "x"}])
def test_invalid_options_are_rejected(raw):
    with pytest.raises(trivy.OptionError):
        trivy.parse_options(raw, DEFAULTS)


def test_command_and_environment():
    args = trivy.build_command("trivy", "/p/app", "/t", "/c", trivy.TrivyOptions())
    assert args[1] == "fs" and args[-1] == "/p/app"
    assert args[args.index("--scanners") + 1] == "vuln,secret,misconfig"
    only_packages = trivy.build_command("trivy", "/p/app", "/t", "/c", trivy.TrivyOptions(secrets=False, settings=False))
    assert only_packages[only_packages.index("--scanners") + 1] == "vuln"
    assert "terraform" not in args[args.index("--misconfig-scanners") + 1]      # checking it downloads from addresses in the files
    assert "--skip-check-update" in args and "/p/app/**/node_modules" in args
    assert "--offline-scan" in args and "--disable-telemetry" in args and "--include-dev-deps" not in args
    assert "--include-dev-deps" in trivy.build_command("trivy", "/p", "/t", "/c", trivy.TrivyOptions(include_dev=True))
    assert trivy.process_env({"TRIVY_IGNOREFILE": "x", "trivy_skip_dirs": "y", "PATH": "z"}) == {"PATH": "z"}


# ── parsing ──────────────────────────────────────────────────────────
def test_parse_a_vulnerability():
    r = trivy.parse_report(report(vuln()), "C:/p")
    f, = r.findings
    assert (f.severity, f.cve_ids, f.cvss_score) == ("critical", ["CVE-2021-44906"], 9.8)
    assert "Upgrade minimist to 1.2.6" in f.remediation and f.title == "minimist: prototype pollution" and r.files == {"package-lock.json"}
    assert f.port is None and f.references[0].startswith("https://avd")


def test_same_issue_keeps_its_identity_across_versions_but_not_across_files_or_projects():
    def one(text, folder="C:/p"):
        return trivy.parse_report(text, folder).findings[0].fingerprint
    base = one(report(vuln()))
    assert one(report(vuln(InstalledVersion="1.2.4"))) == base
    assert len({base, one(report(vuln(PkgName="other"))), one(report(vuln(), target="b/package-lock.json")),
                one(report(vuln()), "C:/q"), one(report(vuln(VulnerabilityID="CVE-2020-7598")))}) == 5


def test_two_copies_of_a_package_are_one_finding_naming_both():
    f, = trivy.parse_report(report(vuln(), vuln(InstalledVersion="0.0.8")), "C:/p").findings
    assert f.extracted[:2] == ["installed 1.2.5", "installed 0.0.8"]


def test_no_fix_and_advisories_without_a_cve():
    f, = trivy.parse_report(report(vuln(VulnerabilityID="GHSA-aaaa-bbbb-cccc", FixedVersion="", CVSS=None, Severity="UNKNOWN")),
                            "C:/p").findings
    assert f.cve_ids == [] and "No fixed version" in f.remediation and f.cvss_score is None


@pytest.mark.parametrize("text", ["", "{not json", "[]", "{}", '{"SchemaVersion": 2, "Results": "x"}'])
def test_unexpected_reports_are_errors(text):
    with pytest.raises(ValueError):
        trivy.parse_report(text, "C:/p")


def test_empty_report_shapes_are_clean():
    for text in (EMPTY, '{"SchemaVersion": 2, "Results": null}', report()):
        assert trivy.parse_report(text, "C:/p").findings == []


def test_dependency_lists_trivy_passed_over_are_named(tmp_path):
    def write(path, text):
        (tmp_path / path).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / path).write_text(text)
    write("package.json", '{"dependencies": {"a": "^1"}}')
    write("packages/ui/package.json", '{"dependencies": {"b": "^1"}}')     # covered by the root lock file
    write("node_modules/a/package.json", '{"dependencies": {"c": "^1"}}')
    write("tool/package.json", '{"name": "no-dependencies"}')
    write("api/requirements.txt", "# comment\nflask>=3\n")
    write("docs/requirements.txt", "# nothing here\n")
    assert trivy.unchecked_files(str(tmp_path), {"package-lock.json"}) == ["api/requirements.txt"]
    assert trivy.unchecked_files(str(tmp_path), {"package-lock.json", "api/requirements.txt"}) == []
    assert trivy.unchecked_files(str(tmp_path), {"api/requirements.txt"}) == ["package.json", "packages/ui/package.json"]
    assert "api/requirements.txt" in trivy.coverage_warning(trivy.Report(files={"package-lock.json"}), str(tmp_path))


# ── assets and permission ────────────────────────────────────────────
@pytest.fixture()
def project(client, tmp_path):
    folder = tmp_path / "my.app"
    folder.mkdir()
    (folder / "package-lock.json").write_text("{}")
    r = client.post("/api/assets", json={"kind": "folder", "path": str(folder), "environment": "lab", "authorized": True,
                                         "authorization_ref": "T-1", "authorized_by": "sam"})
    assert r.status_code == 201, r.json
    return r.json


def test_register_a_folder(client, project):
    assert project["kind"] == "folder" and project["name"] == "my.app" and "\\" not in project["host"]
    again = client.post("/api/assets", json={"kind": "folder", "path": project["host"], "environment": "lab"})
    assert again.status_code == 409
    assert client.post("/api/assets", json={"kind": "folder", "host": "h", "environment": "lab"}).status_code == 400
    assert client.post("/api/assets", json={"kind": "disk", "host": "h", "environment": "lab"}).status_code == 400


@pytest.fixture()
def trivy_run(fake_scanners, monkeypatch):
    """Adds Trivy to the faked scanners; the fake writes its report to --output."""
    spec = {"exit": 0, "report": report(vuln()), "args": None, "runs": 0, "kwargs": None, "cwd_files": None}
    base = fake_scanners.info
    info = {"name": "trivy", "label": "Trivy", "available": True, "version": "0.77.0", "path": "C:\\fake\\trivy.exe"}
    monkeypatch.setattr(registry, "get", lambda name, refresh=False: info if name == "trivy" else base(name))

    def run(args, **kwargs):
        spec.update(args=list(args), kwargs=kwargs, runs=spec["runs"] + 1, cwd_files=os.listdir(kwargs["cwd"]))
        if spec["report"] is not None:
            with open(args[args.index("--output") + 1], "w", encoding="utf-8") as fh:
                fh.write(spec["report"])
        result = process.ProcessResult(args=list(args), started_at=process._now())
        result.exit_code, result.ended_at = spec["exit"], process._now()
        return result
    monkeypatch.setattr(process, "run", run)
    return spec


def _submit(client, project, **over):
    return client.post("/api/scans", json={"asset_id": project["id"], "scanners": ["trivy"], "confirm_authorized": True, **over})


def _scan(client, project, **over):
    r = _submit(client, project, **over)
    assert r.status_code in (200, 201, 202), r.json
    scan = wait_for_scan(client, r.json["id"])
    return scan, scan["jobs"][0]


def test_folder_scan_stores_findings_with_their_fix(client, project, trivy_run, monkeypatch):
    monkeypatch.setenv("TRIVY_IGNOREFILE", "x")
    scan, job = _scan(client, project)
    assert job["status"] == "completed" and job["findings_count"] == 1, job
    f, = client.get(f"/api/scans/{scan['id']}/findings").json
    assert f["scanner"] == "trivy" and f["target"] == project["host"] and "minimist to 1.2.6" in f["remediation"]
    assert "minimist 1.2.5 in package-lock.json" in f["diagnosis"]
    assert [x["id"] for x in client.get("/api/findings?scanner=trivy").json] == [f["id"]]
    assert client.get("/api/findings?scanner=testssl").status_code == 200
    # run outside the project, without inherited options, and cleaned up
    assert trivy_run["cwd_files"] == ["password-rules.json"] and not os.path.exists(trivy_run["kwargs"]["cwd"])
    assert "TRIVY_IGNOREFILE" not in trivy_run["kwargs"]["env"]
    assert os.path.samefile(trivy_run["args"][-1], project["host"])
    for fmt in ("json", "csv", "html", "sarif", "pdf"):
        assert client.post(f"/api/scans/{scan['id']}/report?format={fmt}").status_code == 200


@pytest.mark.parametrize("over, status", [({"confirm_authorized": False}, None), ({"scanners": ["nmap"]}, 400),
                                          ({"scanners": ["trivy", "nmap"]}, 400), ({"target": "http://127.0.0.1/"}, 400)])
def test_refused_folder_scans_start_nothing(client, project, trivy_run, over, status):
    r = _submit(client, project, **over)
    assert r.status_code == status if status else r.status_code >= 400
    assert trivy_run["runs"] == 0


def test_an_unauthorized_folder_is_not_scanned(client, project, trivy_run):
    client.put(f"/api/assets/{project['id']}/authorization", json={"authorized": False})
    assert _submit(client, project).status_code == 403 and trivy_run["runs"] == 0


def test_hosts_cannot_be_scanned_with_trivy_and_paths_are_not_targets(client, authorized_asset, project, trivy_run):
    assert start_scan(client, scanners=["trivy"]).status_code == 400
    assert start_scan(client, target=project["host"], scanners=["nmap"]).status_code == 400
    assert trivy_run["runs"] == 0


def test_a_missing_folder_is_reported(client, project, trivy_run):
    os.remove(os.path.join(project["host"], "package-lock.json"))
    os.rmdir(project["host"])
    r = _submit(client, project)
    assert r.status_code == 409 and "no folder" in r.json["error"]


@pytest.mark.parametrize("exit_code, text", [(1, None), (0, None), (0, "{bad"), (0, "{}")])
def test_job_without_a_usable_report_fails(client, project, trivy_run, exit_code, text):
    trivy_run.update(exit=exit_code, report=text)
    _, job = _scan(client, project)
    assert job["status"] == "failed" and job["error"]


def test_a_project_with_nothing_to_read_is_flagged_not_called_clean(client, project, trivy_run):
    trivy_run["report"] = EMPTY
    _, job = _scan(client, project)
    assert job["status"] == "completed" and "no packages were checked" in job["warning"]


def test_left_out_development_packages_are_mentioned(tmp_path):
    log = "INFO Suppressing dependencies for development and testing. To display them, try the '--include-dev-deps' flag."
    clean = trivy.Report(files={"package-lock.json"})
    assert "Development packages were left out" in trivy.coverage_warning(clean, str(tmp_path), log)
    assert trivy.coverage_warning(clean, str(tmp_path)) is None


# ── re-test ──────────────────────────────────────────────────────────
def test_retest_needs_the_dependency_file_to_confirm_a_fix(client, project, trivy_run):
    scan, _ = _scan(client, project)
    f = db.session.get(Finding, client.get(f"/api/scans/{scan['id']}/findings").json[0]["id"])
    assert len(retest(f, "trivy")) == 1
    trivy_run["report"] = report()          # read, and nothing wrong with it
    assert retest(f, "trivy") == []
    trivy_run["report"] = EMPTY             # still on disk, but Trivy did not read it
    with pytest.raises(process.ToolFailed, match="did not check package-lock.json"):
        retest(f, "trivy")
    trivy_run["report"] = "{}"
    with pytest.raises(process.ToolFailed):
        retest(f, "trivy")


# ── schedules and privacy ────────────────────────────────────────────
def test_a_folder_scan_can_be_scheduled(client, project, trivy_run):
    r = client.post("/api/scans/schedules", json={"name": "deps", "asset_id": project["id"], "scanners": ["trivy"],
                                                  "cadence": "daily", "hour": 1, "confirm_authorized": True})
    assert r.status_code == 201, r.json
    run = client.post(f"/api/scans/schedules/{r.json['id']}/run", json={})
    assert run.status_code in (200, 202) and run.json["last_status"] == "started", run.json
    wait_for_scan(client, run.json["last_scan_id"])


def test_the_path_stays_out_of_alerts_and_ai_prompts(client, project, trivy_run):
    from app.ai.prompts import finding_context
    from app.models import Scan
    scan, _ = _scan(client, project)
    row = db.session.get(Scan, scan["id"])
    assert row.label == "my.app"
    assert project["host"] not in finding_context(row.findings[0])
    assert db.session.get(Asset, project["id"]).kind == "folder"


def test_redaction_covers_folder_paths():
    r = Redactor()
    r.learn_host("C:/Users/sam/my.app")
    assert r.text("Scan of C:/Users/sam/my.app done") == "Scan of host-1 done"


# ── installed packages, when there is no lock file ───────────────────
def installed_report(*vulns):
    return json.dumps({"SchemaVersion": 2, "ArtifactName": "x", "ArtifactType": "filesystem",
                       "Results": [{"Target": "Node.js", "Class": "lang-pkgs", "Type": "node-pkg", "Vulnerabilities": list(vulns)}]})


def _no_lock(folder, sub=""):
    where = os.path.join(folder, sub)
    os.makedirs(os.path.join(where, "node_modules", "minimist"))
    with open(os.path.join(where, "package.json"), "w") as fh:
        json.dump({"dependencies": {"minimist": "^1.2.0"}}, fh)


@pytest.fixture()
def two_runs(trivy_run, monkeypatch):
    """The first run finds no lock file; `installed` is what the second one says."""
    spec = {"installed": installed_report(vuln()), "commands": [], "exit": 0}
    base = process.run

    def run(args, **kwargs):
        second = args[1] == "rootfs"
        trivy_run.update(report=spec["installed"] if second else EMPTY, exit=spec["exit"] if second else 0)
        spec["commands"].append(list(args))
        return base(args, **kwargs)
    monkeypatch.setattr(process, "run", run)
    return spec


def test_installed_packages_are_checked_when_there_is_no_lock_file(client, project, two_runs):
    os.remove(os.path.join(project["host"], "package-lock.json"))
    _no_lock(project["host"])
    scan, job = _scan(client, project)
    assert job["status"] == "completed" and job["findings_count"] == 1, job
    assert "were checked instead" in job["warning"] and "Not checked" not in job["warning"]
    f, = client.get(f"/api/scans/{scan['id']}/findings").json
    assert "minimist 1.2.5 in node_modules is affected by" in f["description"] and "in package.json and install again" in f["remediation"]
    assert f["target"] == f["host"] == project["host"]
    assert os.path.samefile(two_runs["commands"][1][-1], os.path.join(project["host"], "node_modules"))
    finding = db.session.get(Finding, f["id"])
    assert len(retest(finding, "trivy")) == 1 and two_runs["commands"][-1][1] == "rootfs"
    two_runs["installed"] = installed_report()
    assert retest(finding, "trivy") == []
    two_runs["installed"] = EMPTY                     # nothing was read, which proves nothing
    with pytest.raises(process.ToolFailed):
        retest(finding, "trivy")
    os.rename(os.path.join(project["host"], "node_modules"), os.path.join(project["host"], "gone"))
    with pytest.raises(process.ToolFailed, match="not there any more"):
        retest(finding, "trivy")


@pytest.mark.parametrize("text, code", [(installed_report(), 1), ("{bad", 0), (EMPTY, 0)])
def test_installed_packages_that_could_not_be_checked_are_still_named(client, project, two_runs, text, code):
    os.remove(os.path.join(project["host"], "package-lock.json"))
    _no_lock(project["host"])
    two_runs.update(installed=text, exit=code)
    _, job = _scan(client, project)
    assert job["status"] == "completed" and "Not checked: package.json" in job["warning"]


def test_only_a_package_json_without_a_lock_file_needs_its_installed_packages(tmp_path):
    _no_lock(tmp_path)
    _no_lock(tmp_path, "web")
    folder = str(tmp_path)
    assert trivy.installed_folders(folder, set()) == ["node_modules", "web/node_modules"]
    assert trivy.installed_folders(folder, {"package-lock.json"}) == []
    # checking one folder says nothing about the other
    assert trivy.unchecked_files(folder, {"node_modules"}) == ["web/package.json"]


def test_a_node_modules_link_is_not_followed(tmp_path):
    outside, inside = tmp_path / "outside", tmp_path / "project"
    _no_lock(str(outside))
    inside.mkdir()
    (inside / "package.json").write_text('{"dependencies": {"a": "1"}}')
    try:
        os.symlink(outside / "node_modules", inside / "node_modules", target_is_directory=True)
    except OSError:
        if os.name != "nt":
            raise
        import _winapi
        _winapi.CreateJunction(str(outside / "node_modules"), str(inside / "node_modules"))
    assert trivy.installed_folders(str(inside), set()) == []
