"""A finding as a ticket in GitHub or Jira Cloud, and a re-test when it is closed.

A ticket names a weakness and where it is, so:

  * nothing is sent until a person has read the text and pressed Create, and
    raw scanner output is never part of the draft;
  * a public GitHub repository is refused, on every ticket: an issue there
    would publish the weakness. Jira does not say who can see a project, so
    the app reminds the person to check;
  * the access keys come only from the environment or a .env file, like the AI
    key. They are never stored in settings, returned, logged, put in an error
    or handed to a scanner. tickets.json holds only where tickets go.

Requests go to api.github.com and <name>.atlassian.net and nowhere else, and
redirects are not followed. Creating is never retried: after a timeout the
ticket may exist.

A closed ticket is a claim, not a fix. VISTA tests the findings again (if the
asset is still authorized) and the result is the finding's own status.
"""
import json
import logging
import os
import re
import threading
import time
from datetime import timedelta
from urllib.parse import quote, urlsplit

import requests

from . import audit, decisions
from . import config as app_config
from .models import Finding, Remediation, Ticket, TicketFinding, db, utcnow
from .ops import kev

log = logging.getLogger(__name__)

GITHUB_TOKEN, JIRA_TOKEN, JIRA_EMAIL = "VISTA_GITHUB_TOKEN", "VISTA_JIRA_TOKEN", "VISTA_JIRA_EMAIL"
PULL_TOKEN = "VISTA_GITHUB_PR_TOKEN"      # writes code, so it is a key of its own (pulls.py)
_KEYS = {"github": [GITHUB_TOKEN], "jira": [JIRA_EMAIL, JIRA_TOKEN], "pull": [PULL_TOKEN]}
NAMES = {"github": "GitHub", "jira": "Jira"}
DEFAULTS = {"github_repo": "", "jira_site": "", "jira_project": "", "jira_type": "Task", "retest": True, "pulls": False}
_VALID = {"github_repo": re.compile(r"[A-Za-z0-9][A-Za-z0-9-]{0,38}/(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}"),
          "jira_site": re.compile(r"[a-z0-9][a-z0-9-]{0,62}\.atlassian\.net"),
          "jira_project": re.compile(r"[A-Z][A-Z0-9_]{1,19}"),
          "jira_type": re.compile(r"[^\x00-\x1f]{1,60}")}
_HINT = {"github_repo": "must look like owner/repository", "jira_site": "must look like yourteam.atlassian.net",
         "jira_project": "must be the project's short key, such as SEC", "jira_type": "must be a Jira issue type, such as Task"}
TIMEOUT = 10
MAX_TITLE, MAX_BODY, MAX_FINDINGS = 200, 20000, 50
CHECK_EVERY = 15 * 60
WATCH_CLOSED_DAYS = 30        # a ticket that is opened again is noticed for this long
MAX_PER_PASS = 100
_creating = threading.Lock()
_started = threading.Event()


class TicketError(ValueError):
    """Something the person can correct before anything is sent."""


class ServiceError(Exception):
    """The service refused or did not answer. Never contains a key."""


class _Refused(ServiceError):
    """The key was refused, so asking about other tickets is pointless."""


# ── settings ─────────────────────────────────────────────────────────
def _file():
    return app_config.CONFIG_DIR / "tickets.json"


def validate(patch) -> dict:
    if not isinstance(patch, dict):
        raise TicketError("settings must be an object")
    unknown = set(patch) - set(DEFAULTS)
    if unknown:
        raise TicketError(f"unknown settings: {sorted(unknown)}. Access keys are set in the .env file")
    out = {}
    for name, value in patch.items():
        if name in ("retest", "pulls"):
            if not isinstance(value, bool):
                raise TicketError(f"{name} must be true or false")
        else:
            if not isinstance(value, str):
                raise TicketError(f"{name} must be text")
            value = value.strip()
            if name == "jira_site":
                value = value.lower().removeprefix("https://").rstrip("/")
            if name == "github_repo":
                value = value.removeprefix("https://github.com/").rstrip("/")
            if name == "jira_type":
                value = value or DEFAULTS[name]
            if value and not _VALID[name].fullmatch(value):
                raise TicketError(f"{name} {_HINT[name]}")
        out[name] = value
    return out


def load() -> dict:
    try:
        return {**DEFAULTS, **validate(json.loads(_file().read_text(encoding="utf-8")))}
    except FileNotFoundError:
        return dict(DEFAULTS)
    except (OSError, ValueError):
        log.warning("ignoring unreadable ticket settings")
        return dict(DEFAULTS)


def save(patch: dict) -> dict:
    merged = {**load(), **validate(patch)}
    _file().write_text(json.dumps(merged, indent=2), encoding="utf-8")
    return merged


def _env(name: str) -> str:
    return (os.environ.get(name) or "").strip()


def _missing(provider: str, cfg: dict) -> str | None:
    keys = _KEYS[provider]
    unset = [k for k in keys if not _env(k)]
    if unset:
        return f"set {' and '.join(unset)} in the .env file and restart VISTA"
    if any(ord(c) < 33 or ord(c) > 126 for k in keys for c in _env(k)):
        return f"{' or '.join(keys)} contains a character that cannot be sent"
    if provider == "github" and not cfg["github_repo"]:
        return "choose a repository"
    if provider == "jira" and not (cfg["jira_site"] and cfg["jira_project"]):
        return "choose a site and a project"
    return None


def pulls_problem() -> str | None:
    cfg = load()
    return _missing("pull", cfg) if cfg["pulls"] else "switch them on in Settings, Tickets"


def _place(provider: str, cfg: dict) -> str:
    return cfg["github_repo"] if provider == "github" else f"{cfg['jira_site']} {cfg['jira_project']}".strip()


def public_view() -> dict:
    """Where tickets go and what is missing - never a key."""
    cfg = load()
    return {"settings": cfg, "pulls": {"problem": pulls_problem(), "key_problem": _missing("pull", cfg), "variable": PULL_TOKEN}, "expected_path": str(app_config.USER_ENV_FILE),
            "providers": [{"id": p, "name": name, "place": _place(p, cfg), "problem": _missing(p, cfg)} for p, name in NAMES.items()]}


# ── the two services ─────────────────────────────────────────────────
def _call(provider: str, method: str, url: str, body: dict | None = None, token: str = GITHUB_TOKEN, raw: bool = False, maybe: str | None = None):
    name = NAMES[provider]

    def sign(request):
        # An auth callable, because requests would otherwise prefer a login
        # from the user's .netrc over a header set here.
        if provider == "github":
            request.headers["Authorization"] = f"Bearer {_env(token)}"
        else:
            request = requests.auth.HTTPBasicAuth(_env(JIRA_EMAIL), _env(JIRA_TOKEN))(request)
        return request

    headers = {"User-Agent": "VISTA", "Accept": f"application/vnd.github{'.raw' if raw else ''}+json" if provider == "github" else "application/json"}
    if provider == "github":
        headers["X-GitHub-Api-Version"] = "2022-11-28"
    if maybe is None:
        maybe = " The ticket may have been created: look there before trying again." if method == "POST" else ""
    try:
        resp = requests.request(method, url, json=body, headers=headers, auth=sign, timeout=TIMEOUT, allow_redirects=False)
    except requests.ConnectTimeout:
        raise ServiceError(f"{name} did not answer within {TIMEOUT} seconds.") from None
    except requests.Timeout:
        raise ServiceError(f"{name} did not answer within {TIMEOUT} seconds.{maybe}") from None
    except requests.RequestException as exc:
        raise ServiceError(f"{name} could not be reached ({type(exc).__name__}).{maybe}") from None
    if raw and resp.status_code == 200:
        return resp.content
    try:
        data = resp.json()
    except ValueError:
        data = None
    data = data if isinstance(data, dict) else {}
    if 200 <= resp.status_code < 300:
        return data
    if resp.status_code == 401:
        raise _Refused(f"{name} refused the access key. It may be wrong or expired.")
    if resp.status_code in (403, 429):
        raise _Refused(f"{name} did not allow this. The access key may lack permission, or too many requests were made.")
    if resp.status_code in (301, 302, 307, 308):
        raise ServiceError(f"{name} says this has moved. Update the ticket settings.")
    if resp.status_code in (404, 410):
        raise ServiceError(f"{name} did not find it. It may be deleted, or the access key cannot see it.")
    raise ServiceError(f"{name} answered with HTTP {resp.status_code}{_reason(data)}.")


def _reason(data: dict) -> str:
    """Why the service said no, such as a field its project requires."""
    errors = data.get("errors")
    parts = [str(m) for m in data.get("errorMessages") or []] if isinstance(data.get("errorMessages"), list) else []
    if isinstance(errors, dict):
        parts += [f"{k}: {v}" for k, v in errors.items()]
    elif isinstance(data.get("message"), str):
        parts.append(data["message"])
    text = " ".join("; ".join(parts).split())[:300].rstrip(".")
    return f": {text}" if text else ""


def _github_repo(repo: str) -> None:
    data = _call("github", "GET", f"https://api.github.com/repos/{repo}")
    if data.get("private") is not True:
        raise ServiceError(f"{repo} is public. A ticket there would publish the weakness, so VISTA does not create it. Choose a private repository.")
    if data.get("has_issues") is False:
        raise ServiceError(f"Issues are switched off in {repo}.")


def _ready(provider) -> dict:
    if provider not in NAMES:
        raise TicketError(f"provider must be one of {list(NAMES)}")
    cfg = load()
    problem = _missing(provider, cfg)
    if problem:
        raise TicketError(f"{NAMES[provider]} is not set up: {problem}")
    return cfg


def test(provider) -> str:
    """Reads the repository or project. It creates nothing, so it cannot
    promise that the key may create tickets."""
    cfg = _ready(provider)
    if provider == "github":
        _github_repo(cfg["github_repo"])
        return f"{cfg['github_repo']} can be reached and is private."
    data = _call("jira", "GET", f"https://{cfg['jira_site']}/rest/api/3/project/{cfg['jira_project']}")
    types = [t.get("name") for t in data.get("issueTypes") or [] if isinstance(t, dict) and not t.get("subtask")]
    if types and cfg["jira_type"] not in types:
        raise ServiceError(f"The project has no issue type “{cfg['jira_type']}”. It has: {', '.join(map(str, types[:12]))}.")
    return f"Project {cfg['jira_project']} can be reached."


_MD = re.compile(r"([\\`*_{}\[\]<>#|~])")


def _markdown(text: str) -> str:
    """Plain text that GitHub shows as written: text from a scan must not
    become links, images or HTML. A line with @ becomes code, so it notifies
    nobody and can still be copied (package@1.2.3)."""
    out = []
    for line in text.split("\n"):
        if "@" in line:
            fence = "`" * (max(map(len, re.findall(r"`+", line)), default=0) + 1)
            out.append(f"{fence} {line.strip()} {fence}")
        else:
            out.append(_MD.sub(r"\\\1", line))
    return "\n".join(out)


def _document(text: str) -> dict:
    """Jira's document format; its text nodes are never read as markup."""
    paragraphs = []
    for block in re.split(r"\n\s*\n", text):
        nodes = []
        for line in filter(str.strip, block.split("\n")):
            nodes += ([{"type": "hardBreak"}] if nodes else []) + [{"type": "text", "text": line}]
        if nodes:
            paragraphs.append({"type": "paragraph", "content": nodes})
    return {"type": "doc", "version": 1, "content": paragraphs}


def _send(provider: str, cfg: dict, title: str, body: str) -> tuple[str, str]:
    """Creates the ticket. Returns (place, reference)."""
    if provider == "github":
        repo = cfg["github_repo"]
        _github_repo(repo)
        ref = _call("github", "POST", f"https://api.github.com/repos/{repo}/issues", {"title": title, "body": _markdown(body)}).get("number")
        place, valid = repo, isinstance(ref, int)
    else:
        ref = _call("jira", "POST", f"https://{cfg['jira_site']}/rest/api/3/issue", {"fields": {
            "project": {"key": cfg["jira_project"]}, "issuetype": {"name": cfg["jira_type"]},
            "summary": title, "description": _document(body)}}).get("key")
        place, valid = cfg["jira_site"], isinstance(ref, str) and re.fullmatch(r"[A-Z][A-Z0-9_]*-\d+", ref)
    if not valid:
        raise ServiceError(f"{NAMES[provider]} gave an answer VISTA does not understand. The ticket may have been created: look there before trying again.")
    return place, str(ref)


def _is_closed(row: Ticket) -> bool:
    if row.provider == "pull":
        data = _call("github", "GET", f"https://api.github.com/repos/{row.place}/pulls/{row.ref}", token=PULL_TOKEN)
        if data.get("state") in ("open", "closed"):
            row.merged = data.get("merged") is True
            return data["state"] == "closed"
        raise ServiceError("GitHub gave an answer VISTA does not understand.")
    if row.provider == "github":
        state = _call("github", "GET", f"https://api.github.com/repos/{row.place}/issues/{row.ref}").get("state")
        if state in ("open", "closed"):
            return state == "closed"
    else:
        fields = _call("jira", "GET", f"https://{row.place}/rest/api/3/issue/{quote(row.ref)}?fields=status").get("fields") or {}
        category = ((fields.get("status") or {}).get("statusCategory") or {}).get("key")
        if category:
            return category == "done"
    raise ServiceError(f"{NAMES[row.provider]} gave an answer VISTA does not understand.")


# ── writing one ──────────────────────────────────────────────────────
def _same_target(findings: list[Finding]) -> None:
    if len({f.scan.target for f in findings}) != 1:
        raise TicketError("one ticket covers one target")


def _where(f: Finding) -> str:
    parts = [f.scan.label + (f":{f.port}" if f.port else "")]
    try:
        url = urlsplit(f.url or "")
        if url.scheme in ("http", "https") and len(url.path) > 1:
            parts.append(url.path)          # never the query: it can hold a session or a password
    except ValueError:
        pass
    return " ".join(parts)


def draft(findings: list[Finding]) -> dict:
    """The text to review. findings[0] is the one the person chose."""
    _same_target(findings)
    f, others = findings[0], findings[1:]
    lines = [f"{f.title}", "", f"Where: {_where(f)}", f"Severity: {f.severity.capitalize()}"]
    if f.cvss_score is not None:
        lines.append(f"CVSS: {f.cvss_score:g}")
    cves = json.loads(f.cve_ids) if f.cve_ids else []
    if cves:
        lines.append(f"CVE: {', '.join(cves[:20])}")
    if any(kev.lookup(c) for c in cves):
        lines.append("Attackers already use this flaw (CISA's list of known exploited vulnerabilities).")
    if f.diagnosis and f.diagnosis.text:
        lines += ["", "What it means", f.diagnosis.text.strip()]
    plan = Remediation.query.filter(Remediation.finding_id == f.id, Remediation.status.in_(("approved", "applied"))) \
        .order_by(Remediation.created_at.desc()).first()
    if plan:
        lines += ["", f"What to do (drafted by AI, approved by {plan.approved_by or 'a person'})"]
        for i, step in enumerate(json.loads(plan.plan).get("steps") or [], 1):
            lines += [f"{i}. {step.get('title', '')}", *[str(step[k]).strip() for k in ("detail", "command") if step.get(k)]]
    elif f.diagnosis and f.diagnosis.remediation:
        lines += ["", "What to do", f.diagnosis.remediation.strip()]
    if others:
        lines += ["", "The same fix also clears", *[f"- {o.title} ({o.severity}, {_where(o)})" for o in others]]
    if load()["retest"]:
        lines += ["", "When it is fixed, close this ticket. VISTA then tests again."]
    label, target = f.scan.label, f.scan.target
    title, body = f"[{f.severity.capitalize()}] {f.title} ({label})", "\n".join(lines)
    if f.scan.asset and f.scan.asset.kind == "folder":     # a path on this computer stays here
        for path in {target, target.replace("\\", "/")}:
            title, body = title.replace(path, label), body.replace(path, label)
    return {"title": " ".join(title.split())[:MAX_TITLE], "body": body[:MAX_BODY]}


def _text(value, name: str, limit: int) -> str:
    if not isinstance(value, str) or not value.strip():
        raise TicketError(f"{name} is required")
    if len(value.strip()) > limit:
        raise TicketError(f"{name} is too long (at most {limit} characters)")
    return value.strip()


def of(findings: list[Finding]) -> list[Ticket]:
    """The tickets about these findings, newest first."""
    keys = {decisions.key_of(f.scan.target if f.scan else None, f) for f in findings}
    links = TicketFinding.query.filter(TicketFinding.target.in_({t for t, _ in keys}), TicketFinding.finding_key.in_({k for _, k in keys})).all()
    ids = {link.ticket_id for link in links if (link.target, link.finding_key) in keys}
    return Ticket.query.filter(Ticket.id.in_(ids)).order_by(Ticket.created_at.desc()).all() if ids else []


def create(findings: list[Finding], payload: dict) -> Ticket:
    _same_target(findings)
    provider = payload.get("provider")
    cfg = _ready(provider)
    title = " ".join(_text(payload.get("title"), "a title", MAX_TITLE).split())
    body = _text(payload.get("body"), "a text", MAX_BODY).replace("\r\n", "\n")
    actor = _text(payload.get("actor"), "who creates it", 120)
    if not _creating.acquire(blocking=False):
        raise TicketError("another ticket is being created")
    try:
        existing = next((t for t in of(findings) if t.state == "open" and t.provider != "pull"), None)
        if existing:
            raise TicketError(f"there is already an open ticket: {existing.name}")
        place, ref = _send(provider, cfg, title, body)
        row = Ticket(provider=provider, place=place, ref=ref, title=title, created_by=actor, checked_at=utcnow())
        db.session.add(row)
        db.session.flush()
        for target, key in {decisions.key_of(f.scan.target, f) for f in findings}:
            db.session.add(TicketFinding(ticket_id=row.id, target=target, finding_key=key))
        audit.record("finding", "ticket_created", f"Ticket {row.name} created for {findings[0].title}", ref_type="finding", ref_id=findings[0].id, actor=actor)
        db.session.commit()
        return row
    finally:
        _creating.release()


# ── following it ─────────────────────────────────────────────────────
def _current(row: Ticket) -> list[Finding]:
    ids = [decisions._latest_id(link) for link in row.findings]
    return Finding.query.filter(Finding.id.in_([i for i in ids if i])).all()


def _retest(app, row: Ticket) -> None:
    """Tests the ticket's findings again, one after another."""
    from .api.findings import _run_verification, begin_verification
    waiting, refused = [], None
    for f in _current(row):
        if f.verify_status in ("FIXED", "VERIFYING"):
            continue
        _, error = begin_verification(f, f"{row.noun} {row.name}", start=False)
        if error:
            refused = error
        else:
            waiting.append(f.id)
    if refused:
        audit.record("verification", "ticket_retest", f"{row.noun.capitalize()} {row.name} was closed, but not everything was tested again: {refused}",
                     level="warning", commit=True)
    if waiting:
        threading.Thread(target=lambda: [_run_verification(app, i) for i in waiting], name="ticket-retest", daemon=True).start()


def check(app, row: Ticket) -> None:
    """Asks the service whether the ticket is closed. Raises ServiceError."""
    row.checked_at = utcnow()
    try:
        closed = _is_closed(row)
    except ServiceError as exc:
        if row.problem != str(exc):         # said once, not every quarter of an hour
            audit.record("finding", "ticket_check", f"{row.noun.capitalize()} {row.name} could not be checked: {exc}", level="warning")
        row.problem = str(exc)[:500]
        db.session.commit()
        raise
    row.problem = None
    if closed == (row.state == "closed"):
        db.session.commit()
        _after_merge(app, row)
        return
    row.state, row.closed_at = ("closed", utcnow()) if closed else ("open", None)
    first = next(iter(_current(row)), None)
    audit.record("finding", "ticket_closed" if closed else "ticket_reopened", f"{row.noun.capitalize()} {row.name} was {'merged' if row.merged else 'closed' if closed else 'opened again'}: {row.title}",
                 ref_type="finding", ref_id=first.id if first else None)
    db.session.commit()
    if row.provider == "pull":
        _after_merge(app, row)
    elif closed and load()["retest"]:
        _retest(app, row)


def _after_merge(app, row: Ticket) -> None:
    """Tests again once the merged change has reached the scanned folder."""
    from . import pulls
    if row.provider != "pull" or not row.merged or row.retested or not pulls.arrived(row):
        return
    row.retested = True
    db.session.commit()
    if load()["retest"]:
        _retest(app, row)


def run_due(app) -> int:
    """One pass over the tickets worth asking about. Returns how many answered."""
    rows = Ticket.query.filter(db.or_(Ticket.state == "open", Ticket.closed_at > utcnow() - timedelta(days=WATCH_CLOSED_DAYS))) \
        .order_by(Ticket.checked_at).limit(MAX_PER_PASS).all()
    refused, answered = set(), 0
    for row in rows:
        if row.provider in refused or any(not _env(k) for k in _KEYS[row.provider]):
            continue
        try:
            check(app, row)
            answered += 1
        except _Refused:
            refused.add(row.provider)
        except ServiceError:
            pass
    return answered


def start(app) -> None:
    """The background check (started by run.py, not by tests)."""
    if _started.is_set():
        return
    _started.set()

    def loop():
        time.sleep(30)
        while True:
            try:
                with app.app_context():
                    run_due(app)
                    db.session.remove()
            except Exception:
                log.exception("ticket check failed")
            time.sleep(CHECK_EVERY)

    threading.Thread(target=loop, name="tickets", daemon=True).start()
