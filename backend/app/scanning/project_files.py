"""Passwords and keys left in a project's files, and unsafe settings in its
setup files (Docker, Kubernetes, Helm, CloudFormation, Azure), from Trivy.

A value is never kept. Trivy masks the keys it recognises, but it also quotes
whole lines around a problem, and those can hold a password it did not
recognise. So VISTA stores the rule, the file and the line numbers, and only
the fixed text of the rule: no quoted line and no message.

Trivy knows keys with a fixed format (cloud keys, tokens, private keys).
PASSWORD_RULES adds ordinary passwords, which can only be guessed at: they are
rated medium, and well-known example values are left out. So are the labels in
translation files, where the value is only the word for it (see _only_labels).
"""
import fnmatch
import json
import os
import re
import unicodedata

from .base import ParsedFinding, as_text, normalize_severity

SECRET, SETTING = "trivy:secret:", "trivy:setting:"
SETUP_TYPES = "dockerfile,kubernetes,helm,cloudformation,azure-arm"   # not terraform: see terraform_files()
INSTALLED = ("node_modules", "site-packages", ".venv", "venv", "__pycache__", ".pytest_cache")   # packages and caches, not the project
_LINES_SHOWN = 10

# ── rules for ordinary passwords (Trivy's own rule format, Go regular expressions) ──
_WORD = r"(?:password|passwd|pwd)"
_KEYWORDS = ["password", "passwd", "pwd"]
_EXAMPLE = r"change.?me|example|placeholder|dummy|redacted|your[-_]"
# Tested by Trivy against the whole match: a known example word anywhere, or a
# value that is a word like "required", a path, or read from somewhere else.
_NOT_A_PASSWORD = (r"(?i)" + _EXAMPLE + r"""|[:=>][ \t]*["']?(?:password\W*|passwd|secret|string|required|optional|undefined|"""
                   r"""(?:current|new)-password|x+|\*+|[$%<{\[(/~.\\!&*][^"']*|[^"']*(?:\(|\{\{|\$\{)[^"']*)["' \t\r]*$""")
_NOT_A_URL_PASSWORD = r"(?i)" + _EXAMPLE + r"|:(?:password|passwd|pass|pwd|secret|x+|\*+)@"


def _rule(name: str, regex: str, keywords: list[str], skip: str, **extra) -> dict:
    return {"id": f"vista-{name}", "category": "Password", "title": "Password", "severity": "MEDIUM", "keywords": keywords,
            "regex": regex, "secret-group-name": "secret",
            "allow-rules": [{"id": "vista-example", "description": "example values", "regex": skip}], **extra}


PASSWORD_RULES = {"rules": [
    _rule("password", r"(?i)" + _WORD + r"""["']?\s*(?:=>|:=|=|:)\s*["'](?P<secret>[^"'\s]{6,128})["']""", _KEYWORDS, _NOT_A_PASSWORD),
    _rule("password-env", r"(?m)^[ \t]*(?:export[ \t]+|ENV[ \t]+|ARG[ \t]+)?[A-Z0-9_]*(?:PASSWORD|PASSWD|PWD)[ \t]*=[ \t]*"
          r"""(?P<secret>[^\s"'#]{6,128})[ \t]*\r?$""", _KEYWORDS, _NOT_A_PASSWORD),
    _rule("password-config", r"(?im)^[ \t]*[a-z0-9_.-]*" + _WORD + r"""[ \t]*[:=][ \t]*(?P<secret>[^\s"'#]{6,128})[ \t]*\r?$""",
          _KEYWORDS, _NOT_A_PASSWORD, path=r"(?i)\.(?:ya?ml|properties|ini|conf|cfg|toml)$"),
    _rule("password-url", r"""[a-zA-Z][a-zA-Z0-9+.-]{1,20}://[^\s:/@"'<>{}$]{1,64}(?P<secret>:[^\s:/@"'<>{}$%*]{4,128}@)[A-Za-z0-9]""",
          ["://"], _NOT_A_URL_PASSWORD),
]}


_TRANSLATIONS = re.compile(r"(?i)(?:^|/)(?:i18n|l10n|locales?|translations?|lang|languages?)/(?:.*/)?[^/]+\.(?:json|ya?ml|properties|arb)$")
_MAX_TRANSLATION = 5_000_000


def _is_label(value: str) -> bool:
    """Only letters, of any alphabet, and ordinary punctuation."""
    def ordinary(c: str) -> bool:
        kind = unicodedata.category(c)[0]
        return kind in "LM" or c in ".,:;!?-()'" or (kind == "P" and not c.isascii())   # such as a full-width question mark

    if "\\" in value:     # \u00e9 in a JSON file
        try:
            value = json.loads(f'"{value}"')
        except ValueError:
            return False
    return bool(value) and all(map(ordinary, value))


def _only_labels(folder: str, file: str, lines: list[int]) -> set[int]:
    """The lines of a translation file where "password" is a word on the screen
    and its value the translation. The value is read here to tell, and not
    kept. Anything with a digit or a symbol in it stays a finding."""
    if not lines or not _TRANSLATIONS.search(file):
        return set()
    try:
        path = os.path.join(folder, *file.split("/"))
        if os.path.getsize(path) > _MAX_TRANSLATION:
            return set()
        with open(path, encoding="utf-8-sig", errors="replace", newline="") as fh:
            text = fh.read().split("\n")
    except OSError:
        return set()
    out = set()
    for n in lines:
        values = [m["secret"] for rule in PASSWORD_RULES["rules"] if rule["id"] != "vista-password-url"
                  for m in re.finditer(rule["regex"], text[n - 1])] if n <= len(text) else []
        if values and all(map(_is_label, values)):
            out.add(n)
    return out


def write_rules(run_dir: str) -> str:
    path = os.path.join(run_dir, "password-rules.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(PASSWORD_RULES, fh)
    return path


def skip_args(folder: str) -> list[str]:
    """Absolute, because Trivy reads a relative one from its own empty folder."""
    return [a for name in INSTALLED for a in ("--skip-dirs", f"{folder.rstrip('/' + os.sep)}/**/{name}".replace("\\", "/"))]


# ── findings ─────────────────────────────────────────────────────────
def _line(record: dict) -> int | None:
    cause = record.get("CauseMetadata")
    value = (cause if isinstance(cause, dict) else record).get("StartLine")
    return value if isinstance(value, int) and not isinstance(value, bool) and value > 0 else None


def _where(lines: list[int]) -> str:
    if not lines:
        return "whole file"
    shown = ", ".join(map(str, lines[:_LINES_SHOWN])) + (f" and {len(lines) - _LINES_SHOWN} more" if len(lines) > _LINES_SHOWN else "")
    return f"line{'s' if len(lines) != 1 else ''} {shown}"


def _collect(records, key, usable=lambda r: True) -> dict[str, tuple[dict, list[int]]]:
    """One entry per rule, with every line it was found on."""
    out: dict[str, tuple[dict, list[int]]] = {}
    for record in records if isinstance(records, list) else []:
        name = key(record) if isinstance(record, dict) and usable(record) else None
        if name:
            _, lines = out.setdefault(name, (record, []))
            line = _line(record)
            if line and line not in lines:
                lines.append(line)
    return {name: (record, sorted(lines)) for name, (record, lines) in out.items()}


def left_out_of_git(folder: str, file: str) -> bool:
    """Whether a .gitignore plainly names this file. Read as text: running git
    in a folder that is being checked could run commands from its settings."""
    parts = file.split("/")
    ignored = False
    for depth in range(len(parts)):
        try:
            with open(os.path.join(folder, *parts[:depth], ".gitignore"), encoding="utf-8", errors="replace") as fh:
                rules = [r.strip() for r in fh.read(200_000).splitlines()]
        except OSError:
            continue
        rel = "/".join(parts[depth:])
        for rule in rules:
            name = rule.lstrip("!").lstrip("/")
            if not name or rule.startswith("#") or name.endswith("/"):
                continue
            anchored = "/" in rule.lstrip("!")
            if fnmatch.fnmatchcase(rel if anchored else parts[-1], name):
                ignored = not rule.startswith("!")
    return ignored


def _kind(record: dict) -> str | None:
    rule = as_text(record.get("RuleID"), 80)
    if not rule or not rule.startswith("vista-password"):
        return rule
    return "password-url" if rule.endswith("-url") else "password"


def secrets(records, file: str, folder: str) -> list[ParsedFinding]:
    found = _collect(records, _kind)
    known = {line for name, (_, lines) in found.items() if not name.startswith("password") for line in lines}
    out = []
    for name, (record, lines) in found.items():
        guess = name.startswith("password")
        if guess and lines:      # `password = "ghp_…"` is one key, not a key and a password
            skip = known | (_only_labels(folder, file, lines) if name == "password" else set())
            lines = [n for n in lines if n not in skip]
            if not lines:
                continue
        what = ("Password in an address" if name.endswith("-url") else "Password") if guess else as_text(record.get("Title"), 120) or name
        env_file = os.path.basename(file).startswith(".env") or file.endswith(".env")
        private = env_file and left_out_of_git(folder, file)
        text = (f"{'What looks like a password' if guess else what} is written in {file} ({_where(lines)}). "
                "Anyone who gets the file can use it. VISTA does not keep the value.")
        if private:
            text += (" A .gitignore keeps this file out of git, which is where such values belong, so this is only a risk "
                     "if the file was shared or committed before.")
            remedy = f"Check that {file} was never shared or committed. If it was, replace the {'password' if guess else 'key'}."
        else:
            remedy = (f"Replace the {'password' if guess else 'key'} where it was issued first: old copies can remain in git history and "
                      f"backups. Then keep the new one out of {file}, for example in an environment variable, and re-test this finding.")
        out.append(ParsedFinding(
            scanner="trivy", title=f"{what} in {file}"[:255], severity="info" if private else normalize_severity(record.get("Severity")),
            identity_key=f"{SECRET}{name}:{file}",       # without the line: it moves when the file is edited
            description=text, host=folder, cwe_ids=["CWE-798"], tags=["secret"], extracted=[_where(lines)],
            evidence=json.dumps({"rule": name, "file": file, "lines": lines[:200], "value": "not kept"}, ensure_ascii=False),
            remediation=remedy))
    return out


_CHECK_ID = re.compile(r"^(?:AVD-)?([A-Za-z]+)-?0*(\d+)$")


def _check_id(record: dict) -> str | None:
    """DS002, DS-0002 and AVD-DS-0002 are one check, named by different releases."""
    raw = as_text(record.get("ID"), 60) or as_text(record.get("AVDID"), 60)
    m = _CHECK_ID.match(raw or "")
    return f"{m[1].upper()}-{int(m[2]):04d}" if m else raw


def settings(records, file: str, folder: str) -> list[ParsedFinding]:
    out = []
    for check, (record, lines) in _collect(records, _check_id, lambda r: r.get("Status", "FAIL") == "FAIL").items():
        title = as_text(record.get("Title"), 180) or check
        advice = (as_text(record.get("Resolution"), 600) or "Change this setting").rstrip(". ")
        url = as_text(record.get("PrimaryURL"), 500)
        about = as_text(record.get("Description"), 2000)
        out.append(ParsedFinding(
            scanner="trivy", title=f"{title} ({file})"[:255], severity=normalize_severity(record.get("Severity")),
            identity_key=f"{SETTING}{check}:{file}",
            # analysis/fixes.py and src/lib/simulate.ts read the file name from this sentence
            description=f"Unsafe setting in {file} ({_where(lines)}): {title}." + (f"\n\n{about}" if about else ""),
            host=folder, references=[url] if url else [], tags=["setting"], extracted=[check, _where(lines)],
            evidence=json.dumps({"check": check, "title": title, "severity": record.get("Severity"), "file": file, "lines": lines[:200]},
                                ensure_ascii=False),
            remediation=f"{advice} (in {file}, {_where(lines)}), then re-test this finding."))
    return out


# ── what was not looked at ───────────────────────────────────────────
def terraform_files(folder: str, limit: int = 20_000) -> int:
    """How many Terraform files the project has. VISTA leaves them out: to check
    them, Trivy downloads the modules they name, from any address they name."""
    found = 0
    for count, (_, dirs, names) in enumerate(os.walk(folder)):
        if count >= limit:
            break
        dirs[:] = [d for d in dirs if d not in INSTALLED and not d.startswith(".")]
        found += sum(n.endswith((".tf", ".tf.json")) for n in names)
    return found


def setup_warning(folder: str, log: str = "") -> str | None:
    parts = []
    n = terraform_files(folder)
    if n:
        parts.append(f"{n} Terraform file{'s were' if n != 1 else ' was'} not checked, because checking "
                     f"{'them' if n != 1 else 'it'} can download from any address written inside.")
    if "Skipping chart" in log:
        parts.append("A Helm chart was not checked, because a chart it depends on is not in the folder.")
    return " ".join(parts) or None
