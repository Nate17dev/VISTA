# VISTA — Setup, configuration and troubleshooting

## Requirements

| | Version | Notes |
|---|---|---|
| Windows | 10 / 11 | The desktop shell and scanner detection target Windows; the backend also runs on Linux/macOS |
| Node.js | 20+ | Renderer, Electron shell, tests |
| Python | 3.11+ | Backend (`backend/.venv`) |
| nmap | 7.x | Recon. <https://nmap.org/download.html> |
| Nuclei | 3.x | Plus its templates (`nuclei -update-templates`, or **Tools → Update templates**) |
| Nikto | 2.5+ | Needs a Windows Perl, e.g. Strawberry Perl (Git's bundled Perl is skipped: it cannot run Nikto reliably) |
| OWASP ZAP | 2.15+ | Needs **Java 17+** (e.g. Eclipse Temurin). VISTA runs `zap-<version>.jar` with `java -jar` |

No scanner is bundled or downloaded by VISTA. Any subset works: unavailable scanners are shown
as *Not configured* and cannot be selected.

## Install

```powershell
cd "D:\Vista Core Model"
npm install
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
cd ..
```

## Run

| Command | What it does |
|---|---|
| `npm run dev` | Vite + Electron with hot reload. The shell starts the backend itself. |
| `npm start` | Production build, then open the desktop app |
| `npm run build` | Typecheck + renderer bundle + Electron main process |
| `npm run dist` | NSIS installer and portable exe in `release/` (the packaged build does not bundle the Python backend yet) |

The backend is started and stopped by the desktop shell — there is nothing else to run.
To run it alone for development: `cd backend; .venv\Scripts\python run.py` (it prints
`VISTA_READY port=N`; every `/api` call then needs `Authorization: Bearer $env:VISTA_API_TOKEN`).

## Tests

| Command | Scope |
|---|---|
| `npm test` | Renderer and shell: API contracts, IPC allowlist, priority, register filters, pipeline states, attack surface, data modes |
| `npm run test:backend` | Backend (pytest): scanners and parsers (incl. real ZAP 2.17 output), targets/SSRF policy, jobs, verification, AI schemas, remediation workflow, reports, security |
| `npm run test:e2e` | Builds, then drives the real desktop app end to end with an isolated data folder, scanning only a disposable server it starts on `127.0.0.1:8099`. AI runs against a local OpenAI-compatible stub on `127.0.0.1:8097` (VISTA's self-hosted-NIM path), so the analysis, approval and verified-fix workflow is exercised without an NVIDIA key; nothing is sent to NVIDIA. Screenshots and `summary.json` land in `test-results/e2e/` |

## Configuration

Settings live under `%LOCALAPPDATA%\VISTA` (override with `VISTA_HOME`):

```
config\.env            secrets and paths (you create it)
config\ai.json         AI provider settings (Settings → AI provider)
config\scanners.json   scanner paths, limits, lab targets (Settings → Scanners / Security)
database\vista-core.db SQLite
logs\backend.log       (Tools shows the tail, credentials redacted)
reports\               generated reports
```

### Environment variables (`config\.env` or the process environment)

| Variable | Purpose |
|---|---|
| `NVIDIA_API_KEY` (or `NIM_API_KEY`, `NGC_API_KEY`) | Enables AI analysis, remediation plans and the analyst. Read only by the backend; never shown or returned. |
| `VISTA_NMAP_PATH`, `VISTA_NUCLEI_PATH`, `VISTA_NIKTO_PATH`, `VISTA_PERL_PATH` | Scanner paths if not on PATH / in a common location |
| `VISTA_ZAP_PATH` | ZAP's jar or install folder |
| `VISTA_JAVA_PATH` | Java for ZAP (otherwise `JAVA_HOME`, then PATH) |
| `VISTA_CLAMSCAN_PATH`, `VISTA_YARA_PATH` | Detection only — VISTA does not scan with them |
| `VISTA_HOME` | Data folder (default `%LOCALAPPDATA%\VISTA`) |
| `VISTA_USER_DATA` | Separate desktop-shell profile (preferences, remembered operator) — used by the e2e tests |
| `VISTA_DATABASE_URL` | Alternative SQLAlchemy URL |

Paths set in **Settings → Scanners** take precedence and are saved only after VISTA has run the
tool and it identified itself.

### NVIDIA NIM

1. Create `%LOCALAPPDATA%\VISTA\config\.env` with `NVIDIA_API_KEY=nvapi-…`.
2. Restart VISTA. **Settings → AI provider** shows *API key configured* and lets you pick the model
   (default `meta/llama-3.3-70b-instruct`), endpoint (`http://localhost` allowed for a self-hosted
   NIM), timeout, temperature and max tokens. **Test connection** sends one tiny request.

Without a key every AI surface says *AI analysis unavailable* and why; nothing is generated in its place.

### Scanning lab or internal hosts

Private, loopback and link-local addresses are refused by default. Add the host, IP or CIDR range
in **Settings → Security** (nothing broader than /8; cloud metadata addresses stay refused).

## First scan

1. **Assets → Register asset**: host, environment, and the authorization reference and approver.
2. **Scans → New scan**: choose the asset (optionally a URL on it), the scanners and options, and
   confirm you have permission. ZAP is opt-in; *Active* mode sends attack payloads.
3. Watch the job progress; findings arrive as each scanner reports.
4. **Vulnerabilities** → open a finding → **Analyze with AI**, **Remediation**, **Re-test**.

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Banner: *Backend offline* | `backend\.venv` missing or the backend failed to start. The banner shows the reason; `logs\backend.log` has details. |
| Scan refused: *… internal/loopback … lab target* | Add the address under Settings → Security. |
| Scan refused: *asset is not authorized* | Authorize it on the Assets page. |
| Nikto *Not configured*, folder exists | `nikto.pl` was removed by antivirus. Restore it from Windows Security → Protection history (your decision), or reinstall. |
| Nikto *Degraded*: no HTTPS | Perl lacks `Net::SSLeay`; Strawberry Perl includes it. |
| Nuclei *Degraded* | Templates missing: Tools → Update templates (needs internet) |
| ZAP *Unavailable*: Java | Install Java 17+ or set the Java path in Settings → Scanners |
| ZAP job failed: *Connection refused* | The target URL is not serving HTTP. ZAP needs a web app; for a bare host it uses `http://host/`. |
| Nuclei warning: *N of M requests failed* | Some checks could not run; results may be incomplete. Lower the rate limit. |
| Re-test *Verify failed* | The scanner could not complete (missing, timed out, target unreachable) — this is never reported as fixed. |
| AI *unavailable* | No key, AI disabled, or provider error — the message says which. |
