# VISTA

**AI-powered automated vulnerability analysis, prioritization and remediation.**

*Think. Detect. Remediate.* — from automated scanning to intelligent vulnerability analysis.

```
RECON → SCAN → NORMALIZE → AI ANALYSIS → CVSS PRIORITIZATION → REMEDIATION → VERIFICATION → REPORT
```

VISTA is a Windows desktop console for **authorized** security testing. It scans hosts you are
permitted to test with nmap, Nuclei, Nikto and OWASP ZAP; normalizes every scanner's output into
one finding model; explains findings with NVIDIA NIM; ranks them by remediation priority; drafts
fixes that a person reviews, edits, approves and applies; and re-scans to prove each fix held.

```
Electron shell ── IPC allowlist ──▶ Flask backend (127.0.0.1, per-launch token)
   │                                   ├── scanners: nmap · Nuclei · Nikto · OWASP ZAP (installed separately)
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
| `npm run dist` | Installer and portable exe in `release/` |

## The console

| Section | Route | |
|---|---|---|
| Dashboard | `/dashboard` | Security score, open findings by severity, live operational status (scans, assets, engines, AI, remediation, verification), the latest scan's pipeline, fix-first list, audit timeline |
| Scans | `/scans`, `/scans/:id` | Launch scans (scanner selection, options, per-scan permission confirmation); live per-scanner progress; history; each job's status, errors, parse notes and output |
| Assets | `/assets` | Register, authorize, revoke; open findings and last scan per host |
| Attack Surface | `/attack-surface` | Internet → domain → host → port/service → technology/vulnerability graph with potential exposure paths and an inspector |
| Vulnerabilities | `/vulnerabilities[/:id]` | Windowed register with search, severity/scanner/asset/status facets and sorting; full detail with evidence, CVE/CWE, CVSS provenance and the priority working; priority queue and matrix |
| AI Analyst | `/analyst[/:id]` | Per-finding NIM analysis (evidence facts kept apart from interpretation) and analyst briefings (executive summary, fix-first rationale, correlation, CVSS explanation, verification review) |
| Remediation | `/remediation[/:id]` | AI recommendation → modify → approve (warnings acknowledged) → applied by a person → verified, with the audit history |
| Reports | `/reports` | PDF, JSON or CSV per scan, saved through the OS dialog |
| Activity | `/activity` | The audit timeline, filterable, CSV export |
| Tools | `/tools` | Scanner health, versions, diagnostics, Nuclei template updates, ClamAV/YARA detection, database, backend log |
| Settings | `/settings/:section` | AI provider, scanner paths and limits, lab-target policy, preferences |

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
detected after a fix, +0.3 when several scanners agree. P1 ≥ 9, P2 ≥ 7, P3 ≥ 4. Every factor is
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
