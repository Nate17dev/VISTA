"""A pull request that updates one weak package in one file.

Two steps, so nothing is sent unseen: prepare() reads the file from GitHub and
works out the edit; create() sends exactly what prepare() showed. VISTA writes
one new branch and one pull request. It never touches the default branch,
never merges, and never edits the folder on this computer.

An edit is made only where it can be made reliably:

  * requirements.txt: a line that pins the package as name==version;
  * package-lock.json: npm itself works out the new lock file, in an empty
    folder that holds only copies of the two files, with scripts switched off.

Anything else is refused with the reason. The result is checked against every
finding it should clear before it is offered.

Off until someone switches it on, with a key of its own (it can write code).
"""
import difflib
import hashlib
import json
import os
import re
import shutil
import threading
import time
import uuid
from dataclasses import dataclass, field
from urllib.parse import quote

from . import audit, decisions, tickets
from . import config as app_config
from .models import Finding, Ticket, TicketFinding, db, utcnow
from .scanning import folders, process
from .security import InvalidTarget
from .tickets import ServiceError, TicketError

PROVIDER = "pull"
API = "https://api.github.com/repos"
NPM_TIMEOUT = 60
KEEP_SECONDS = 30 * 60          # how long a prepared change can still be sent
MAX_KEPT = 10
_kept: dict[str, "Change"] = {}
_lock = threading.Lock()

_VERSION = re.compile(r"\d{1,9}(?:\.\d{1,9}){0,4}")
_NPM_NAME = re.compile(r"(?:@[a-z0-9~-][a-z0-9._~-]*/)?[a-z0-9~-][a-z0-9._~-]*")


@dataclass
class Change:
    repo: str
    public: bool
    base: str
    commit: str
    tree: str
    package: str
    file: str                    # inside the scanned folder
    version: str
    finding_ids: list[str]
    files: dict[str, str]        # path in the repository -> new text
    diff: str
    also: list[str]
    title: str
    body: str
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    made: float = field(default_factory=time.monotonic)

    def to_dict(self) -> dict:
        return {k: getattr(self, k) for k in ("id", "repo", "public", "base", "package", "file", "version", "diff", "also", "title", "body")} \
            | {"files": sorted(self.files), "findings": len(self.finding_ids)}


# ── which version ────────────────────────────────────────────────────
def _parts(version: str) -> tuple[int, ...] | None:
    return tuple(map(int, version.split("."))) if _VERSION.fullmatch(version) else None


def _full(v: tuple[int, ...]) -> tuple[int, ...]:
    return v + (0,) * (5 - len(v))


def clears(version: str, fixes: list[str]) -> bool:
    """Whether `version` has the fix. Projects repair several release lines
    (1.5.2 and 2.0.1), so 2.0.0 is newer than 1.5.2 and still weak."""
    v, known = _parts(version), [_parts(f) for f in fixes]
    if v is None or not known or None in known:
        return False
    v, known = _full(v), sorted(_full(f) for f in known)
    minor, major = [f for f in known if f[:2] == v[:2]], [f for f in known if f[0] == v[0]]
    return v >= (minor or major or known)[-1 if not minor else 0]


def choose(installed: set[str], fixes: list[list[str]]) -> str:
    """The smallest listed version that clears every finding."""
    current = [_parts(i) for i in installed]
    if None in current or any(_parts(f) is None for each in fixes for f in each):
        raise TicketError("the versions are not plain numbers, so VISTA cannot choose one safely")
    newest = max(map(_full, current))
    options = sorted({f for each in fixes for f in each if _full(_parts(f)) > newest}, key=lambda f: _full(_parts(f)))
    for option in options:
        if all(clears(option, each) for each in fixes):
            return option
    raise TicketError("no single version is listed that clears all of these findings")


def _what(findings: list[Finding]) -> tuple[str, str, set[str], list[list[str]]]:
    """(package, file, installed versions, the fixed versions of each finding)."""
    found, installed, fixes = set(), set(), []
    for f in findings:
        parts = (f.identity_key or "").split(":", 2)
        if f.scanner != "trivy" or len(parts) != 3 or parts[1] in ("secret", "setting") or ":" not in parts[2]:
            raise TicketError("a pull request can only update a weak package")
        found.add(tuple(parts[2].rsplit(":", 1)))
        facts = json.loads(f.extracted or "[]")
        have = next((x[10:] for x in facts if x.startswith("installed ")), None)
        fixed = next((x[9:] for x in facts if x.startswith("fixed in ")), None)
        if not have or not fixed:
            raise TicketError("no fixed version is listed yet")
        installed.add(have)
        fixes.append([v.strip() for v in fixed.split(",") if v.strip()])
    if len(found) != 1:
        raise TicketError("one pull request updates one package in one file")
    (package, file), = found
    return package, file, installed, fixes


# ── the edits ────────────────────────────────────────────────────────
def _plain_name(name: str) -> str:
    return re.sub(r"[-_.]+", "-", name).lower()


def edit_requirements(text: str, package: str, version: str, fixes: list[list[str]]) -> str:
    pin = re.compile(r"^(\s*)([A-Za-z0-9][A-Za-z0-9._-]*)(\s*(?:\[[^\]]*\])?\s*==\s*)([^\s;#,\\]+)(.*)$", re.S)
    lines, changed = text.splitlines(keepends=True), 0
    for i, line in enumerate(lines):
        m = pin.match(line)
        if not m or _plain_name(m[2]) != _plain_name(package):
            continue
        if "--hash" in line or m[5].strip().startswith("\\"):
            raise TicketError("the file pins packages by hash, which VISTA cannot work out. Update it with the tool that wrote it")
        if m[5].lstrip().startswith(","):
            raise TicketError(f"the line for {package} has several conditions, so change it by hand")
        if all(clears(m[4], each) for each in fixes):
            continue
        lines[i], changed = m[1] + m[2] + m[3] + version + m[5], changed + 1
    if not changed:
        raise TicketError(f"{package} is already updated on GitHub, or is not pinned there as {package}==version")
    return "".join(lines)


def _installed_in(lock: dict, package: str | None = None) -> dict[str, str]:
    """Where each package sits in a lock file, and its version."""
    return {where: str(entry["version"]) for where, entry in lock.get("packages", {}).items()
            if where and isinstance(entry, dict) and entry.get("version")
            and (package is None or (entry.get("name") or where.rpartition("node_modules/")[2]) == package)}


def _json(text: str, name: str) -> dict:
    try:
        data = json.loads(text)
    except ValueError:
        data = None
    if not isinstance(data, dict):
        raise TicketError(f"{name} on GitHub could not be read")
    return data


def _npm() -> list[str]:
    """npm started through node: npm.cmd would pass its arguments through a shell."""
    node = shutil.which("node")
    if node:
        home = os.path.dirname(os.path.realpath(node))
        for cli in (os.path.join(home, "node_modules", "npm", "bin", "npm-cli.js"), os.path.join(home, "..", "lib", "node_modules", "npm", "bin", "npm-cli.js")):
            if os.path.isfile(cli):
                return [node, os.path.normpath(cli)]
    raise TicketError("npm is needed to update package-lock.json and was not found on this computer")


def _npm_error(text: str) -> str:
    codes = re.findall(r"npm (?:error|ERR!) code (\w+)", text)
    if codes == ["ERESOLVE"]:
        return "another package does not accept the new version (ERESOLVE)"
    return f"npm stopped with {codes[0]}" if codes else "npm stopped with an error"


def edit_npm(manifest: str, lock_text: str, package: str, version: str, fixes: list[list[str]]) -> tuple[str, str]:
    """(package.json, package-lock.json) as npm writes them."""
    if not _NPM_NAME.fullmatch(package):
        raise TicketError("the package name is unusual, so change it by hand")
    project, lock = _json(manifest, "package.json"), _json(lock_text, "package-lock.json")
    if not isinstance(lock.get("packages"), dict):
        raise TicketError("package-lock.json has an old format. Run npm install once with a current npm, then try again")
    if project.get("workspaces"):
        raise TicketError("the project has several packages in one (workspaces), so update it by hand")
    declared = {name: spec for kind in ("dependencies", "devDependencies", "optionalDependencies") for name, spec in (project.get(kind) or {}).items()}
    if any(not isinstance(s, str) or re.search(r"[/:]", s.removeprefix("npm:@").removeprefix("npm:")) for s in declared.values()) \
            or any(isinstance(e, dict) and (e.get("link") or not str(e.get("resolved", "https:")).startswith("https:")) for e in lock["packages"].values()):
        raise TicketError("the project uses packages from a folder or a git address, so update it by hand")
    npm = _npm()
    run_dir = os.path.join(str(app_config.VISTA_HOME / "temp"), f"npm-{uuid.uuid4().hex[:12]}")
    os.makedirs(run_dir)
    names = ("package.json", "package-lock.json")
    try:
        for name, text in zip(names, (manifest, lock_text)):
            with open(os.path.join(run_dir, name), "w", encoding="utf-8", newline="") as fh:
                fh.write(text)
        common = ["--package-lock-only", "--ignore-scripts", "--no-audit", "--no-fund", "--no-update-notifier", "--fetch-retries=1"]
        steps = [["update", package, *common]]
        if package in declared:
            exact = ["--save-exact"] if _VERSION.fullmatch(declared[package]) else []
            steps.insert(0, ["install", f"{package}@{version}", *common, *exact])
        for step in steps:
            try:
                result = process.run([*npm, *step], timeout=NPM_TIMEOUT, cwd=run_dir)
            except process.ToolFailed as exc:
                raise ServiceError(f"npm could not work out the update: {exc}") from None
            if not result.succeeded:
                why = "it took too long" if result.timed_out else _npm_error(result.stderr_tail)
                raise ServiceError(f"npm could not work out the update: {why}. Nothing was changed")
            out = []
            for name in names:
                with open(os.path.join(run_dir, name), encoding="utf-8", newline="") as fh:
                    out.append(fh.read())
            now = _installed_in(_json(out[1], "package-lock.json"), package)
            if all(clears(v, each) for v in now.values() for each in fixes):
                return out[0], out[1]
    finally:
        shutil.rmtree(run_dir, ignore_errors=True)
    raise TicketError(f"another package still needs an old {package}, so an update alone does not clear this. Update that package first")


# ── GitHub ───────────────────────────────────────────────────────────
def _github(method: str, path: str, body: dict | None = None, raw: bool = False, maybe: str = ""):
    return tickets._call("github", method, f"{API}/{path}", body, token=tickets.PULL_TOKEN, raw=raw, maybe=maybe)


def _git_place(folder: str) -> tuple[str | None, str]:
    """(owner/repository or None, the folder's place inside it), read from the
    project's own .git/config. Only the name is used, never a login in the address."""
    root = folder
    for _ in range(12):
        config = os.path.join(root, ".git", "config")
        if os.path.isfile(config):
            try:
                with open(config, encoding="utf-8", errors="replace") as fh:
                    text = fh.read(200_000)
            except OSError:
                break
            m = re.search(r'^\[remote "origin"\][^\[]*?^\s*url\s*=\s*\S*?github\.com[:/]([^/\s]+/[^/\s]+?)(?:\.git)?/?\s*$', text, re.M | re.S)
            repo = m[1] if m and tickets._VALID["github_repo"].fullmatch(m[1]) else None
            inside = os.path.relpath(folder, root).replace("\\", "/")
            return repo, "" if inside == "." else inside + "/"
        parent = os.path.dirname(root)
        if parent == root:
            break
        root = parent
    return None, ""


def _folder(findings: list[Finding]) -> str:
    tickets._same_target(findings)
    asset = findings[0].scan.asset
    if not asset or asset.kind != folders.KIND:
        raise TicketError("a pull request can only update a weak package in a project folder")
    if not asset.authorized:
        raise TicketError("the folder is no longer authorized")
    try:
        return folders.check(asset.host)
    except InvalidTarget as exc:
        raise TicketError(f"the folder cannot be read: {exc}") from None


def _ready() -> None:
    problem = tickets.pulls_problem()
    if problem:
        raise TicketError(f"pull requests are not set up: {problem}")


def suggest(findings: list[Finding]) -> dict:
    """What a pull request would be about, before anything is asked of GitHub."""
    package, file, installed, fixes = _what(findings)
    repo, inside = _git_place(_folder(findings))
    return {"repo": repo, "package": package, "file": inside + file, "installed": sorted(installed), "version": choose(installed, fixes)}


def _read(repo: str, path: str, commit: str) -> str:
    try:
        return _github("GET", f"{repo}/contents/{quote(path)}?ref={commit}", raw=True).decode("utf-8")
    except UnicodeDecodeError:
        raise TicketError(f"{path} on GitHub is not plain text") from None


def _describe(findings: list[Finding], package: str, installed: set[str], version: str, path: str) -> tuple[str, str]:
    cves = sorted({c for f in findings for c in json.loads(f.cve_ids or "[]")})
    lines = [f"Updates {package} from {', '.join(sorted(installed))} to {version} in {path}.", ""]
    lines += ["This clears:", *[f"- {c}" for c in cves]] if cves else [f"This clears {len(findings)} known weakness{'es' if len(findings) > 1 else ''}."]
    lines += ["", "Prepared by VISTA and approved by a person. Your own tests have not been run on it by VISTA: check them before merging."]
    return f"Update {package} to {version}", "\n".join(lines)


def prepare(findings: list[Finding], repo) -> Change:
    """Works out the change against GitHub's current files. Writes nothing there."""
    _ready()
    package, file, installed, fixes = _what(findings)
    _, inside = _git_place(_folder(findings))
    version = choose(installed, fixes)
    if not isinstance(repo, str) or not tickets._VALID["github_repo"].fullmatch(repo.strip()):
        raise TicketError("the repository must look like owner/repository")
    repo, path = repo.strip(), inside + file
    name = file.rpartition("/")[2]
    if name not in ("requirements.txt", "package-lock.json"):
        raise TicketError(f"VISTA can update requirements.txt and package-lock.json, not {name}. Update {package} to {version} by hand")
    about = _github("GET", repo)
    if about.get("archived"):
        raise TicketError(f"{repo} is archived, so it cannot be changed")
    base = about.get("default_branch")
    commit = ((_github("GET", f"{repo}/git/ref/heads/{quote(str(base))}").get("object")) or {}).get("sha")
    tree = ((_github("GET", f"{repo}/git/commits/{commit}").get("tree")) or {}).get("sha") if commit else None
    if not base or not tree:
        raise ServiceError("GitHub gave an answer VISTA does not understand.")
    also = []
    if name == "requirements.txt":
        old = {path: _read(repo, path, commit)}
        new = {path: edit_requirements(old[path], package, version, fixes)}
        shown = [path]
    else:
        manifest = path[:-len(name)] + "package.json"
        old = {p: _read(repo, p, commit) for p in (manifest, path)}
        before = _installed_in(_json(old[path], path))
        if all(clears(v, each) for w, v in _installed_in(_json(old[path], path), package).items() for each in fixes):
            raise TicketError(f"{package} is already updated on GitHub. Bring the folder on this computer up to date, then scan it again")
        new = dict(zip((manifest, path), edit_npm(old[manifest], old[path], package, version, fixes)))
        after = _installed_in(_json(new[path], path))
        also = [f"{w.rpartition('node_modules/')[2]} {before.get(w, 'added')} \u2192 {after.get(w, 'removed')}"
                for w in sorted(before.keys() | after.keys()) if before.get(w) != after.get(w)]
        shown = [manifest]
        version = next(iter(sorted(set(_installed_in(_json(new[path], path), package).values()), reverse=True)), version)
    files = {p: t for p, t in new.items() if t != old[p]}
    diff = "\n".join(line for p in shown for line in difflib.unified_diff(old[p].splitlines(), new[p].splitlines(), p, p, lineterm="", n=2))
    title, body = _describe(findings, package, installed, version, path)
    change = Change(repo=repo, public=about.get("private") is not True, base=base, commit=commit, tree=tree, package=package, file=file, version=version,
                    finding_ids=[f.id for f in findings], files=files, diff=diff, also=also, title=title, body=body)
    with _lock:
        for key in [k for k, c in _kept.items() if time.monotonic() - c.made > KEEP_SECONDS]:
            del _kept[key]
        while len(_kept) >= MAX_KEPT:
            del _kept[next(iter(_kept))]
        _kept[change.id] = change
    return change


def local_hash(folder: str, file: str) -> str | None:
    try:
        with open(os.path.join(folder, *file.split("/")), "rb") as fh:
            return hashlib.sha256(fh.read()).hexdigest()
    except OSError:
        return None


def create(change_id, title, body, actor) -> Ticket:
    """Sends a prepared change: one commit on a new branch, and the pull request."""
    _ready()
    title = " ".join(tickets._text(title, "a title", tickets.MAX_TITLE).split())
    body = tickets._text(body, "a text", tickets.MAX_BODY).replace("\r\n", "\n")
    actor = tickets._text(actor, "who approves it", 120)
    with _lock:
        change = _kept.get(change_id) if isinstance(change_id, str) else None
        if not change or time.monotonic() - change.made > KEEP_SECONDS:
            raise TicketError("this change is no longer kept. Prepare it again")
        findings = Finding.query.filter(Finding.id.in_(change.finding_ids)).all()
        if len(findings) != len(change.finding_ids):
            raise TicketError("the findings are no longer there. Prepare the change again")
        folder = _folder(findings)
        existing = next((t for t in tickets.of(findings) if t.provider == PROVIDER and t.state == "open"), None)
        if existing:
            raise TicketError(f"there is already an open pull request: {existing.name}")
        del _kept[change_id]          # one approval sends it once
    repo = change.repo
    tree = _github("POST", f"{repo}/git/trees", {"base_tree": change.tree, "tree": [
        {"path": p, "mode": "100644", "type": "blob", "content": t} for p, t in sorted(change.files.items())]}).get("sha")
    commit = _github("POST", f"{repo}/git/commits", {"message": title, "tree": tree, "parents": [change.commit]}).get("sha")
    if not tree or not commit:
        raise ServiceError("GitHub gave an answer VISTA does not understand. No branch was made.")
    branch = f"vista/update-{re.sub(r'[^A-Za-z0-9]+', '-', change.package).strip('-')[:60]}-{change.version}-{change.id[:6]}"
    _github("POST", f"{repo}/git/refs", {"ref": f"refs/heads/{branch}", "sha": commit}, maybe=f" The branch {branch} may exist.")
    left = f" The branch {branch} is on GitHub; look there before trying again."
    try:
        number = _github("POST", f"{repo}/pulls", {"title": title, "body": tickets._markdown(body), "head": branch, "base": change.base}).get("number")
    except ServiceError as exc:
        raise type(exc)(f"{exc}{left}") from None
    if not isinstance(number, int):
        raise ServiceError(f"GitHub gave an answer VISTA does not understand.{left}")
    row = Ticket(provider=PROVIDER, place=repo, ref=str(number), title=title, created_by=actor, checked_at=utcnow(), file=change.file,
                 file_hash=local_hash(folder, change.file))
    db.session.add(row)
    db.session.flush()
    for target, key in {decisions.key_of(f.scan.target, f) for f in findings}:
        db.session.add(TicketFinding(ticket_id=row.id, target=target, finding_key=key))
    audit.record("remediation", "pull_request", f"Pull request {row.name} created: {title}", ref_type="finding", ref_id=findings[0].id, actor=actor)
    db.session.commit()
    return row


def arrived(row: Ticket) -> bool:
    """Whether the merged change has reached the folder on this computer: VISTA
    scans that folder, so testing earlier would only find the old file."""
    now = local_hash(row.findings[0].target, row.file) if row.findings and row.file else None
    return now is not None and now != row.file_hash
