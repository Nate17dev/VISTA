# VISTA — Architecture

```
┌──────────────────────────── Electron desktop shell ────────────────────────────┐
│ main process (electron/main.ts, backend.ts, store.ts)                           │
│   • spawns the Python backend with a per-launch API token                       │
│   • vista:api IPC proxy - sender check + method/path/query allowlist            │
│   • report / plan downloads → OS save dialog → audited export                    │
│   • window chrome, preferences (userData), single instance                       │
│                                                                                  │
│ preload (electron/preload.ts) - contextBridge: window.vista = {window, prefs,   │
│                                  app, backend.{request,status,saveReport,…}}     │
│                                                                                  │
│ renderer (src/, React 18 + Vite, sandboxed, CSP 'self')                          │
│   App → BootScreen → LoginScreen (operator gate) → Shell → 11 lazy pages        │
└───────────────────────────────────────┬──────────────────────────────────────────┘
                                        │ HTTP 127.0.0.1, Bearer token
┌───────────────────────────────────────▼──────────────────────────────────────────┐
│ Flask backend (backend/app)                                                     │
│   api/        assets scans findings reports remediation ai scanners activity …  │
│   scanning/   targets (validation + destination policy) · registry (detection) │
│               jobs (sessions, one thread + process per scanner, slots)          │
│               nmap · nuclei · nikto · zap (option allowlists, parsers)          │
│               base.ParsedFinding (normalization) · verify (re-tests)            │
│               process (argv only, tree kill, caps, cancellation)                │
│   ai/         nim_client · prompts (fenced untrusted data) · schemas (pydantic) │
│               service · plan_checks (dangerous-command validation)              │
│   cvss.py     CVSS 3.1 calculator - every vector recomputed                     │
│   reporting/  builder (one model) → PDF (ReportLab) · JSON · CSV                │
│   audit.py → events      migrations.py (versioned, additive)                    │
│   SQLite: %LOCALAPPDATA%\VISTA\database\vista-core.db                           │
└───────────────┬───────────────────────────────┬──────────────────────────────────┘
                │ argv, no shell                │ HTTPS
        nmap · nuclei · perl+nikto ·     NVIDIA NIM (OpenAI-compatible chat API)
        java -jar zap-x.y.z.jar
```

## The pipeline in code

| Stage | Where |
|---|---|
| Recon / target | `api/assets.py`, `security.normalize_target`, `scanning/targets.py` |
| Automated scanning | `scanning/jobs.py` → `nmap.py`, `nuclei.py`, `nikto.py`, `zap.py` via `process.run` |
| Finding normalization | each parser → `base.ParsedFinding` (severity map, CVE/CWE extraction, fingerprint, capped raw evidence) → `jobs._store` |
| AI analysis | `ai/service.analyze_finding` (schema `Analysis`) |
| CVSS | `cvss.assess` (scanner), `ai_cvss_*` (AI proposal, kept apart) |
| Prioritization | `src/lib/priority.ts` (CVSS + environment + exposure + history, every factor returned) |
| Remediation | `ai/service.propose_remediation` → `plan_checks.validate_plan` → `api/remediation.py` (modify / approve / reject / applied) |
| Verification | `scanning/verify.py` via `api/findings.begin_verification` |
| Reporting | `reporting/builder.py` → `pdf_report.py` / JSON / CSV |
| Audit | `audit.record` everywhere → `events` → `/api/activity` |

## Renderer structure

```
src/
  App.tsx                 routes (lazy pages, legacy redirects), boot → login → shell
  app/                    Shell, Sidebar (drawer < lg), TopBar, CommandPalette, Assistant,
                          Intro (cinematic landing), session (operator, prefs, data mode), data hooks
  pages/                  Dashboard, Scans (+ scans/LaunchScan), Assets, Vulnerabilities
                          (+ vulnerabilities/PriorityView), Analyst, Remediation (+ remediation/PlanEditor),
                          AttackSurface, Reports, Activity, Tools, Settings (+ settings/ScannerSettings)
  components/             SecurityScore, SeverityCard, SeverityStrip, StatusIndicator, ScanPipeline,
                          ActivityTimeline, CommandConsole, VulnerabilityDetails, RichText,
                          NetworkField, PipelineHero
  ui/                     Button, Badge (severity/scan/job/verify/outcome), Card, Dialog (focus trap),
                          Drawer, Field, Layout, Feedback (loading/empty/error/offline/AI unavailable),
                          Toast, Charts, VirtualList, ErrorBoundary, VistaMark
  lib/                    api (transport + data modes), query (shared cache, prefix invalidation),
                          types (backend shapes), priority, findings, pipeline, surface, targets, format
  demo/                   sample workspace - only when the operator opens it
tests/                    node:test suites + e2e/journey.mjs (Playwright-driven Electron)
```

### Data flow

- `lib/query.ts` is a small shared cache keyed by API path. Every screen reading `/api/scans`
  shares one request; a mutation calls `invalidate('/api/scans', …)` and every reader refreshes.
- Polling is adaptive: scans every 2.5 s while any is active (20 s otherwise), findings and
  remediations every 3 s only while a re-test runs, the scanner registry only while a template
  update runs. Live state is the jobs' real status and the scanners' own progress figures.
- Socket.IO is registered in the backend but unused: pushing would require the renderer to hold
  the token. Polling through the IPC proxy keeps the token in the main process.

### Data modes

`lib/api.ts` has three: **live** (desktop + backend), **offline** (no backend - every call fails
with the reason, screens show the offline state), **demo** (only after the operator opens the
sample workspace; read-only, never simulates AI).

## Design system

Tailwind tokens in `tailwind.config.cjs`: a warm charcoal surface family, one accent (security
orange `#f0682a`), a separate violet reserved for AI-generated content, conventional severity
colours tuned so *high* (amber) is not the accent, and `unclassified` for scanners that report no
severity. Geist and Geist Mono are bundled (CSP allows only `'self'` fonts). Motion is Framer
Motion and honours both `prefers-reduced-motion` and Settings → Preferences.

## Performance

- Every page is its own lazy chunk; the demo dataset loads only when opened.
- The vulnerability register is windowed (`ui/VirtualList`) - only visible rows render.
- The priority queue caps the table at 500 rows (with a notice); the attack surface folds busy
  ports into "+N more" and memoizes node lookups.
- Findings arrive in batches and are stored in small transactions; scanner output is capped
  (50 MB stdout, 16 KB evidence per finding).
