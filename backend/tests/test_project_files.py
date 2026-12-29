"""Passwords, keys and unsafe settings in a project folder: what Trivy reports
about them, what VISTA keeps of it, and when a re-test may call one fixed."""
import json
import os
import re

import pytest
from app.models import Finding, db
from app.scanning import process, project_files, trivy
from app.scanning.verify import retest
from test_trivy import _scan, project, trivy_run, vuln   # noqa: F401  (fixtures)

PLAIN = "hunter2-plain"      # what a quoted line around a problem can hold


def secret(rule="github-pat", title="GitHub Personal Access Token", line=2, severity="CRITICAL"):
    return {"RuleID": rule, "Category": "GitHub", "Severity": severity, "Title": title, "StartLine": line, "EndLine": line,
            "Match": f'password="{PLAIN}" TOKEN="****"', "Code": {"Lines": [{"Number": line, "Content": f"x = {PLAIN}"}]}}


def setting(check="DS-0002", title="Image user should not be 'root'", severity="HIGH", line=2, **over):
    return {"Type": "Dockerfile Security Check", "ID": check, "Title": title, "Description": "Running as root is risky.",
            "Message": f"RUN curl -u admin:{PLAIN} should not be used", "Resolution": "Add a USER line", "Severity": severity,
            "PrimaryURL": "https://avd.aquasec.com/misconfig/ds-0002", "Status": "FAIL",
            "CauseMetadata": {"StartLine": line, "EndLine": line, "Code": {"Lines": [{"Number": line, "Content": PLAIN}]}}, **over}


def report(secrets=None, settings=None, packages=(), file="config.py", setup="Dockerfile"):
    results = [{"Target": "package-lock.json", "Class": "lang-pkgs", "Type": "npm", "Vulnerabilities": list(packages)}]
    if settings is not None:
        results.append({"Target": setup, "Class": "config", "Type": "dockerfile", "Misconfigurations": settings})
    if secrets:
        results.append({"Target": file, "Class": "secret", "Secrets": secrets})
    return json.dumps({"SchemaVersion": 2, "Results": results})


def parse(folder="C:/p", **kw):
    return trivy.parse_report(report(**kw), folder)


# ── what is kept ─────────────────────────────────────────────────────
def test_no_value_or_quoted_line_is_ever_kept():
    found = parse(secrets=[secret(), secret("vista-password", "Password", 5, "MEDIUM")], settings=[setting()]).findings
    assert len(found) == 3 and PLAIN not in json.dumps([f.__dict__ for f in found])


def test_a_secret_names_its_file_and_lines_and_says_to_replace_it():
    r = parse(secrets=[secret(line=9), secret(line=2)])
    f, = r.findings
    assert f.title == "GitHub Personal Access Token in config.py" and f.severity == "critical" and f.cwe_ids == ["CWE-798"]
    assert "(lines 2, 9)" in f.description and "Replace the key" in f.remediation and "git history" in f.remediation
    assert r.files == {"package-lock.json"}          # a file with a secret is not a dependency file


def test_one_key_is_not_also_a_password():
    same = parse(secrets=[secret(line=2), secret("vista-password", "Password", 2, "MEDIUM")]).findings
    assert [f.title for f in same] == ["GitHub Personal Access Token in config.py"]
    # two of VISTA's rules can match one line: still one password
    twice = parse(secrets=[secret(f"vista-password{x}", "Password", 3, "MEDIUM") for x in ("-env", "-config")]).findings
    assert [(f.title, f.extracted) for f in twice] == [("Password in config.py", ["line 3"])]


def test_settings_keep_their_identity_across_releases_and_edits():
    def key(**kw):
        return parse(settings=[setting(**kw)]).findings[0].identity_key
    assert key() == key(check="DS002") == key(check="AVD-DS-0002", line=40) == "trivy:setting:DS-0002:Dockerfile"
    r = parse(settings=[setting(), setting("DS-0005", "ADD instead of COPY", Status="PASS")])
    f, = r.findings
    assert f.description.startswith("Unsafe setting in Dockerfile (line") and r.setup_files == {"Dockerfile"}
    assert f.remediation.startswith("Add a USER line (in Dockerfile")


def test_the_line_number_comes_from_trivys_cause():
    assert "(line 7)" in parse(settings=[setting(line=7)]).findings[0].description
    assert "(whole file)" in parse(settings=[setting(CauseMetadata={})]).findings[0].description


@pytest.mark.parametrize("rules, name, ignored", [
    (".env\n", ".env", True), ("*.env\n", "prod.env", True), (".env*\n!.env.example\n", ".env.example", False),
    ("# .env\n", ".env", False), ("node_modules/\n", ".env", False), ("/.env\n", ".env", True), ("/.env\n", "sub/.env", False),
])
def test_gitignore(tmp_path, rules, name, ignored):
    (tmp_path / ".gitignore").write_text(rules)
    assert project_files.left_out_of_git(str(tmp_path), name) is ignored


def test_an_env_file_kept_out_of_git_is_only_noted(tmp_path):
    (tmp_path / ".gitignore").write_text(".env\nconfig.py\n")
    assert parse(str(tmp_path), secrets=[secret()], file=".env").findings[0].severity == "info"
    assert parse(str(tmp_path), secrets=[secret()], file="config.py").findings[0].severity == "critical"
    assert parse(secrets=[secret()], file=".env").findings[0].severity == "critical"


# ── the password rules (Python reads these expressions as Go does) ───
def hits(file, text):
    out = []
    for rule in project_files.PASSWORD_RULES["rules"]:
        if "path" in rule and not re.search(rule["path"], file):
            continue
        if not any(k in text.lower() for k in rule["keywords"]):
            continue
        out += [m["secret"].strip(":@") for m in re.finditer(rule["regex"], text)
                if not any(re.search(a["regex"], m[0]) for a in rule["allow-rules"])]
    return sorted(set(out))


@pytest.mark.parametrize("file, text, found", [
    ("a.py", 'password = "Tr0ub4dor&3"', ["Tr0ub4dor&3"]),
    ("a.js", "{ passwd: 'MyPassword1' }", ["MyPassword1"]),
    (".env", "DB_PASSWORD=plainPw12\r\nNEXT=1", ["plainPw12"]),
    ("Dockerfile", "ENV API_PASSWORD=plainPw12", ["plainPw12"]),
    ("application.yml", "db:\n    password: plainPw12\n", ["plainPw12"]),
    ("a.py", 'url = "postgres://admin:S3cretPw9@db.local/x"', ["S3cretPw9"]),
    ("a.py", 'password = "changeme"', []), ("a.py", 'password = "${DB_PASS}"', []), ("a.py", 'password = "password"', []),
    ("a.py", 'label = {"password": "Password:"}', []), ("a.py", "password = getpass()", []), ("a.py", 'pwd = os.environ["PWD"]', []),
    ("a.html", '<input type="password" autocomplete="current-password">', []), ("a.yml", "password: ${DB_PASSWORD}", []),
    ("a.yml", "password: !vault x", []), ("a.yml", "password: {{ .Values.password }}", []), (".env", "PWD=/home/someone", []),
    (".env", "DB_PASSWORD=\nX=abcdefgh", []), ("a.py", "http://user:password@host/", []), ("a.ts", "password: string", []),
    ("a.md", "https://example.com:8080/path@2", []),
])
def test_password_rules(file, text, found):
    assert hits(file, text) == found


# ── whole scans ──────────────────────────────────────────────────────
def _findings(client, scan):
    return {f["title"]: f for f in client.get(f"/api/scans/{scan['id']}/findings").json}


def test_a_scan_stores_them_without_values_and_counts_a_setup_file_once(client, project, trivy_run):   # noqa: F811
    trivy_run["report"] = report(secrets=[secret()], settings=[setting(), setting("DS-0005", "ADD instead of COPY", "LOW"),
                                                               setting("DS-0010", "sudo in RUN", "HIGH")])
    scan, job = _scan(client, project)
    assert job["status"] == "completed" and job["findings_count"] == 4 and job["warning"] is None, job
    assert client.get(f"/api/scans/{scan['id']}").json["core_score"] == 100 - 40 - 25
    exported = [client.post(f"/api/scans/{scan['id']}/report?format={f}").data for f in ("json", "csv", "html", "sarif")]
    assert PLAIN not in json.dumps(_findings(client, scan)) and all(PLAIN.encode() not in e for e in exported)


def test_terraform_is_left_out_and_said_so(client, project, trivy_run):   # noqa: F811
    for path in ("main.tf", "node_modules/x.tf"):
        full = os.path.join(project["host"], path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "w").close()
    _, job = _scan(client, project)
    assert "1 Terraform file was not checked" in job["warning"]
    _, job = _scan(client, project, options={"trivy": {"settings": False}})
    assert job["warning"] is None and "misconfig" not in trivy_run["args"][trivy_run["args"].index("--scanners") + 1]
    assert "Helm chart" in project_files.setup_warning(project["host"], 'WARN [helm scanner] Skipping chart file_path="c"')


def _row(client, scan, title):
    return db.session.get(Finding, _findings(client, scan)[title]["id"])


def test_retest_of_a_secret(client, project, trivy_run):   # noqa: F811
    path = os.path.join(project["host"], "config.py")
    open(path, "w").close()
    trivy_run["report"] = report(secrets=[secret()])
    scan, _ = _scan(client, project)
    f = _row(client, scan, "GitHub Personal Access Token in config.py")
    assert len(retest(f, "trivy")) == 1 and trivy_run["args"][trivy_run["args"].index("--scanners") + 1] == "secret"
    trivy_run["report"] = report()
    assert retest(f, "trivy") == []                      # the file is there, without the key
    os.remove(path)
    assert retest(f, "trivy") == []                      # the file is gone, and the key with it
    trivy_run["report"] = report(secrets=[secret()], file="new/config.py")
    with pytest.raises(process.ToolFailed, match="is in new/config.py"):
        retest(f, "trivy")                               # only moved


def test_retest_of_a_setting_needs_the_file_to_be_checked(client, project, trivy_run):   # noqa: F811
    trivy_run["report"] = report(settings=[setting()])
    scan, _ = _scan(client, project)
    f = _row(client, scan, "Image user should not be 'root' (Dockerfile)")
    trivy_run["report"] = report(settings=[])
    assert retest(f, "trivy") == [] and trivy_run["args"][trivy_run["args"].index("--scanners") + 1] == "misconfig"
    trivy_run["report"] = report()
    with pytest.raises(process.ToolFailed, match="did not check Dockerfile"):
        retest(f, "trivy")


# ── translated labels ────────────────────────────────────────────────
@pytest.mark.parametrize("file, line, kept", [
    ("web/i18n/de_DE.json", '"LABEL_PASSWORD": "Passwort",', False),
    ("web/i18n/ja_JP.json", '"password": "パスワードを忘れた",', False),
    ("web/i18n/fr.json", '"password": "Mot-de-passe\\u00e9",', False),
    ("web/i18n/zh_TW.json", '"FORGOT_PASSWORD": "忘記你的密碼？",', False),
    ("config/locales/de.yml", "  password: Passwort", False),
    ("web/i18n/de_DE.json", '"password": "Sommer2024",', True),          # a digit: could be real
    ("web/i18n/de_DE.json", '"password": "geh#heim",', True),
    ("web/i18n/de_DE.json", '"password": "Passwort", "db_password": "tr0ub4dor"', True),
    ("src/config.json", '"password": "Passwort",', True),                # not a translation file
    ("i18n/setup.ts", 'const password = "geheimnis"', True),
])
def test_translated_labels_are_not_passwords(tmp_path, file, line, kept):
    path = tmp_path / file
    path.parent.mkdir(parents=True)
    path.write_text("first line\n" + line + "\n", encoding="utf-8")
    record = {"RuleID": "vista-password", "Severity": "MEDIUM", "Title": "Password", "StartLine": 2}
    assert bool(project_files.secrets([record], file, str(tmp_path))) is kept


def test_a_translation_file_that_cannot_be_read_keeps_its_finding(tmp_path):
    record = {"RuleID": "vista-password", "Severity": "MEDIUM", "Title": "Password", "StartLine": 2}
    assert project_files.secrets([record], "i18n/de.json", str(tmp_path))
