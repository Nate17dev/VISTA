# VISTA

**AI-powered automated vulnerability analysis, prioritization and remediation.**

*Think. Detect. Remediate.* — from automated scanning to intelligent vulnerability analysis.

```
RECON → SCAN → NORMALIZE → AI ANALYSIS → CVSS PRIORITIZATION → REMEDIATION → VERIFICATION → REPORT
```

VISTA is a Windows desktop console for **authorized** security testing. It scans hosts you are
permitted to test with nmap, Nuclei, Nikto, OWASP ZAP and testssl.sh, and checks project folders
for vulnerable dependencies, leaked keys and unsafe settings with Trivy; normalizes every scanner's output into one finding model; explains findings with NVIDIA NIM; ranks them by remediation priority; drafts
fixes that a person reviews, edits, approves and applies; and re-scans to prove each fix held.

## What sets it apart

- **Blind Spots**: what has *not* been checked on each asset, such as a web server on port 8080 that
  no scan has tested, an area last scanned 47 days ago, or a scan where 12% of requests failed.
  Every gap comes from recorded scan facts and links to a pre-filled scan. "0 findings" is never
  presented as "safe".
- **Fix Simulator**: tick the fixes you could make and see what the security scores and P1-P4 counts
  would become. Findings are grouped by the change that clears them, so one package upgrade that
  removes six flaws is one item.
- **Attack Paths**: findings that are worse together, such as a script flaw plus a session cookie that
  scripts can read, with the fewest fixes that break each path. Paths come from fixed rules on what
  scanners recorded, are labelled possible rather than proven, and are never tried.
- **Deep network scan** (chosen per scan): Nmap checks all 65,535 TCP ports with raw packets, common UDP ports and the
  operating system, and runs its safe checks for known flaws. Raw packets need Npcap on Windows; without it VISTA uses
  ordinary connections and says what was left out.
- **Packages without a lock file**: when a `package.json` has no lock file, the packages installed next to it in
  `node_modules` are checked instead, and the scan says so
- **Leaked passwords and unsafe settings**: a project folder scan also looks for passwords and keys left in files
  and for unsafe settings in Docker, Kubernetes, Helm, CloudFormation and Azure files. VISTA keeps the file and
  line, never the value. It does not search git history, test files or installed packages, and leaves Terraform out.
- **Fix pull requests** (off until you switch them on): updates a weak package in `requirements.txt` or
  `package-lock.json` on a new branch, after you approve the exact change. VISTA never merges, and tests again once
  the merged change is in your folder. Key: `VISTA_GITHUB_PR_TOKEN` in the `.env` file. For `package-lock.json`, npm
  must be installed and asks its package registry.
- **Tickets**: turns a fix into a GitHub or Jira Cloud issue after you have read the text, and tests the finding
  again when the issue is closed. Public repositories are refused. Access keys come only from the `.env` file:
  `VISTA_GITHUB_TOKEN`, or `VISTA_JIRA_EMAIL` and `VISTA_JIRA_TOKEN`.
- **Security standards**: each finding is linked to OWASP Top 10:2025, by the weakness types OWASP lists, and to the
  PCI DSS v4.0.1 requirements a scan can speak to; shown on the finding and as a report section. It is not a
  compliance result.
- **Backup and restore**: scans, findings, fix plans, reports and settings in one file, made daily and whenever you
  ask, in a folder you choose. A restore checks the file on a separate copy, backs up what you have now, and only
  then swaps it in. Set a password to encrypt them (AES-256-GCM); without one they are readable by anyone who has
  the file. A forgotten password cannot be recovered. Access keys (the `.env` file) are never in a backup.
- **Progress over time**: score per week, fixed against new findings, how long fixes take, what is overdue and
  what keeps coming back; also a report section. A finding counts as fixed only when a re-test, or a later scan
  that looked at least as widely, no longer finds it.
- **Threat watch**: VISTA downloads CISA's list of attacked flaws and FIRST's EPSS scores once a day and
  tells you when a flaw it already found starts being attacked, without a new scan. Both lists are
  downloaded whole, so nothing about your findings is sent. It can be switched off under Tools.
- **Accepted risks and false alarms**: take a finding off the to-do lists with a reason and a name, and
  for an accepted risk an end date. It holds for later scans, and opens again with an alert when the
  date passes or the finding gets worse. Accepted risks still count in the security score.
- **Signed-in scanning**: Nuclei and ZAP can scan as a signed-in user. VISTA checks that the login
  works before and after the scan, and never stores, shows or logs it.
- **Changes since the last scan**: what is new, fixed or still present, with optional webhook alerts
  for new findings.

```
Electron shell ── IPC allowlist ──▶ Flask backend (127.0.0.1, per-launch token)
   │                                   ├── scanners: nmap · Nuclei · Nikto · ZAP · testssl.sh · Trivy (installed separately)
   └── React renderer                  ├── SQLite: %LOCALAPPDATA%\VISTA\database\vista-core.db
                                       └── NVIDIA NIM (only if an API key is configured)
```

## Quick start

```powershell
npm install
cd backend; python -m venv .venv; .venv\Scripts\pip install -r requirements.txt; cd ..
npm start
```

Then: **Assets → Register asset** (with its authorization reference) → **Scans → New scan** →
**Vulnerabilities** → **AI Analyst** / **Remediation** → **Reports**.

Full setup, every environment variable and troubleshooting: [VISTA_SETUP.md](VISTA_SETUP.md).

| Command | |
|---|---|
| `npm run dev` | Vite + Electron with hot reload (the shell starts the backend) |
| `npm start` | Build, then open the app |
| `npm test` | Renderer and shell tests |
| `npm run test:backend` | Backend tests (pytest) |
| `npm run test:e2e` | The real app end to end, against a disposable local server only |
| *(automatic)* | Both test suites run on GitHub for every push to `main` and every pull request |
| `npm run dist` | Installer and portable exe in `release/` |

## The console

| Section | Route | |
|---|---|---|
| Dashboard | `/dashboard` | Security score, open findings by severity, live operational status (scans, assets, engines, AI, remediation, verification), the latest scan's pipeline, fix-first list, audit timeline |
| Scans | `/scans`, `/scans/:id` | Launch scans (scanner selection, options, per-scan permission confirmation); live per-scanner progress; history; each job's status, errors, parse notes and output |
| Blind Spots | `/blind-spots` | What has not been checked on each asset, why, and a scan that closes the gap |
| Progress | `/progress` | Whether your targets are getting safer, and what is overdue |
| Assets | `/assets` | Register, authorize, revoke hosts and project folders; open findings and last scan |
| Attack Surface | `/attack-surface` | Internet → domain → host → port/service → technology/vulnerability graph with potential exposure paths and an inspector |
| Vulnerabilities | `/vulnerabilities[/:id]` | Windowed register with search, severity/scanner/asset/status facets and sorting; full detail with evidence, CVE/CWE, CVSS provenance and the priority working; priority queue and matrix |
| AI Analyst | `/analyst[/:id]` | Per-finding NIM analysis (evidence facts kept apart from interpretation) and analyst briefings (executive summary, fix-first rationale, correlation, CVSS explanation, verification review) |
| Remediation | `/remediation[/:id]` | AI recommendation → modify → approve (warnings acknowledged) → applied by a person → verified, with the audit history |
| Attack Paths | `/attack-paths` | Combinations of findings on one host, why they matter, and what breaks them |
| Fix Simulator | `/fix-simulator` | What fixing something would change, before anyone changes it |
| Reports | `/reports` | PDF, HTML, JSON, CSV or SARIF per scan, with attack paths, what to fix first and what the scan left unchecked; scheduled reports |
| Activity | `/activity` | The audit timeline, filterable, CSV export |
| Tools | `/tools` | Scanner health, versions, diagnostics, Nuclei template updates, ClamAV/YARA detection, database, backend log |
| Settings | `/settings/:section` | AI provider, scanner paths and limits, lab-target policy, site logins, notifications, tickets, backups, preferences |

Shortcuts: **Ctrl+K** search, **Ctrl+B** collapse the sidebar, **Ctrl+J** the AI analyst panel.

## Principles

- **Authorized testing only.** An asset needs a recorded authorization; every scan needs the
  operator's confirmation; internal addresses need an explicit lab-target entry; cloud metadata
  is never scanned.
- **Real data only.** Unavailable scanners say *Not configured*; an empty workspace says *Awaiting
  scan*; with the backend down the console says *offline*. Sample data appears only when the
  operator opens the sample workspace, and stays bannered.
- **AI is labelled, validated and never acted on alone.** VISTA has no route that executes a
  remediation plan; a person approves it, applies it, and VISTA verifies it.
- **"Fixed" requires evidence** — the reporting scanner re-ran to completion and no longer finds it.

Details: [VISTA_SECURITY.md](VISTA_SECURITY.md).

## CVSS and priority

CVSS comes from the scanner where one is reported (Nuclei; every vector is recomputed by VISTA's
CVSS 3.1 calculator), otherwise from AI analysis (marked ✦, never overwriting a scanner score).
Priority starts from that base — or the severity band's midpoint when unscored — and adds:
production +1.0 / lab −1.0, +0.5 for exposed remote-access and database ports, +0.5 if still
detected after a fix, +0.3 when several scanners agree, +1.5 when the CVE is on CISA's Known
Exploited list, and +0.5 or +1.0 for a raised EPSS exploit likelihood. P1 ≥ 9, P2 ≥ 7, P3 ≥ 4. Every factor is
shown next to the score.

## Documentation

| | |
|---|---|
| [VISTA_SETUP.md](VISTA_SETUP.md) | Install, run, configure (NVIDIA NIM, scanners, lab targets), troubleshoot |
| [VISTA_ARCHITECTURE.md](VISTA_ARCHITECTURE.md) | Components, code layout, data flow, design system, performance |
| [VISTA_API_DOCUMENTATION.md](VISTA_API_DOCUMENTATION.md) | Every backend endpoint and its rules |
| [VISTA_SECURITY.md](VISTA_SECURITY.md) | Threat model and each control |
| [VISTA_FRONTEND_INTEGRATION_MAP.md](VISTA_FRONTEND_INTEGRATION_MAP.md) | Screen → API → backend → scanner, stage by stage |

## Legal note

VISTA is designed for **authorized** security testing. Scanning a system without the owner's
documented permission is unlawful in most jurisdictions. The authorization gate is a deliberate
part of the product, not a formality — do not remove it.
