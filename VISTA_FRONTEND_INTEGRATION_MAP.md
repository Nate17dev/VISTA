# VISTA — Frontend Integration Map

How every screen reaches its data, from the click to the scanner and back. Written from an
audit of the code before the v2 redesign and kept current with it.

```
React renderer (src/)                 no Node, no token, no network
   │  window.vista.backend.request(method, path, body)
   ▼
Electron preload (electron/preload.ts) contextBridge, explicit surface only
   │  ipcRenderer.invoke('vista:api', …)
   ▼
Electron main (electron/main.ts, backend.ts)
   │  fromApp(): only VISTA's own window/frame
   │  isAllowedCall(): method + path + every query parameter allowlisted
   │  Authorization: Bearer <per-launch token, generated here>
   ▼
Flask backend (backend/app, 127.0.0.1 only)
   │  security.require_api_token on every /api request
   ├─ api/assets.py ........ targets + authorization gate
   ├─ api/scans.py ......... scan sessions → scanning/jobs.py (one job per scanner)
   ├─ scanning/*.py ........ nmap · nuclei · nikto · zap → ParsedFinding (base.py)
   ├─ cvss.py .............. CVSS 3.1 recomputed from every vector
   ├─ ai/service.py ........ NVIDIA NIM: analysis, remediation plans, analyst chat
   ├─ ai/plan_checks.py .... destructive-command / secret checks on every plan
   ├─ api/remediation.py ... propose → (modify) → approve → applied → re-test
   ├─ scanning/verify.py ... re-runs the reporting scanner; FIXED needs evidence
   ├─ reporting/*.py ....... PDF / JSON / CSV, remediation Markdown / patch
   └─ audit.py → events .... the activity log every screen reads
```

## The pipeline, stage by stage

| Stage | UI | API | Backend | Notes |
|---|---|---|---|---|
| Recon / target | Assets | `POST /api/assets`, `PUT /api/assets/:id/authorization` | `api/assets.py`, `security.normalize_target` | Unauthorized hosts cannot be scanned. |
| Destination policy | Settings → Security | `GET/PUT /api/settings/security` | `scanning/targets.check_destination` | Private/loopback refused unless listed as a lab target; cloud metadata always refused. |
| Automated scanning | Scans | `POST /api/scans` `{asset_id, target?, scanners, options, confirm_authorized: true}` | `scanning/jobs.py` | One job per scanner, own process, own output, max-concurrency slots. |
| Live progress | Scans → session | `GET /api/scans`, `GET /api/scans/:id` (adaptive poll 2.5 s) | job `status`, `progress` (nuclei `-stats`), `findings_count` | Real job state only; nothing is simulated. |
| Cancel | Scans | `DELETE /api/scans/:id`, `DELETE /api/scans/jobs/:id` | `jobs.cancel_*` → process-tree kill | |
| Finding normalization | Vulnerabilities | `GET /api/findings`, `GET /api/findings/:id` | `scanning/base.ParsedFinding`, per-scanner parsers | Severity, CVE/CWE, URL, template, raw evidence (capped). |
| AI analysis | AI Analyst | `GET/POST /api/findings/:id/analysis` | `ai/service.analyze_finding` | Schema-validated; evidence facts kept apart from interpretation. |
| CVSS | Vulnerabilities, AI Analyst | finding `cvss_*`, `ai_cvss_*` | `cvss.assess`, `cvss.base_score` | Scanner CVSS is never overwritten by an AI proposal. |
| Prioritization | Vulnerabilities → Priority queue, Dashboard | — | `src/lib/priority.ts` | CVSS base + environment + exposure + history; every factor shown. |
| Remediation plan | Remediation | `GET/POST /api/findings/:id/remediation` | `ai/service.propose_remediation`, `plan_checks` | AI RECOMMENDATION. |
| Human review | Remediation | `PUT /api/remediations/:id` (modify), `POST …/approve`, `POST …/reject` | `api/remediation.py` | Approve requires typed confirmation, a name, and acknowledgement of validation warnings. |
| Execution | Remediation | `POST /api/remediations/:id/applied` | — | Performed by a person through their change process. VISTA has no route that executes a plan. |
| Verification | Remediation, Vulnerabilities | `POST /api/findings/:id/verify` | `scanning/verify.py` | FIXED only when the reporting scanner completed and no longer reports it. |
| Rollback | Remediation | — | plan `rollback` field | Documented per plan; applied by the operator if verification fails. |
| Reporting | Reports | `POST /api/scans/:id/report?format=pdf\|json\|csv`, save via IPC | `reporting/*` | Saved through the OS dialog only; export is audited by the main process. |
| Audit | Activity | `GET /api/activity` | `audit.py` | Who did what, to which record, when. |

## Screens

| Route | Page | Reads | Writes |
|---|---|---|---|
| `/dashboard` | Command Center | scans, findings, assets, remediations, summary, tools, AI config, activity | — |
| `/scans?view=chamber\|radar\|history`, `/scans/:id` | Scanning | scans (+jobs), scanners, assets, scan findings, activity | start, cancel scan, cancel job |
| `/assets?view=galaxy\|city\|table\|risk` | Assets | assets, scans, current findings (`components/AssetSkyline.tsx` model) | register, authorize, revoke |
| `/vulnerabilities?view=wheel\|terrain\|table\|asset\|queue`, `/vulnerabilities/:id` (drawer) | Vulnerabilities | current findings, all findings, remediations (status), finding (evidence) | re-test |
| `/analyst/:id?view=scenario\|stack`, `?tab=briefings` | AI Analysis | findings, analysis, AI config | analyze, analyst briefings (chat) |
| `/remediation`, `/remediation/:id` | Remediation | findings, remediations, activity | propose, modify, approve, reject, applied, re-test, export |
| `/attack-surface` | Attack Surface | assets, scans, findings | — |
| `/reports?scan=&view=flat` | Reports | scans, scan findings, remediations, activity | generate, save |
| `/activity` | Activity | activity | CSV export (local) |
| `/tools` | Tools | scanners, tools health, database, logs | diagnostics, template update |
| `/settings/:section` | Settings | AI config, scanner settings, security settings | save each |

Legacy routes (`/overview`, `/scanner`, `/history`, `/analysis`, `/prioritization`) redirect.
`/pdf-scanner` and `/tools` are no longer in the sidebar (the approved references omit them); they keep their
routes and are reached from the command palette (Ctrl K) and Settings → Scanners.

### Reference views (design/references, design/VISTA_UI_SPEC.md)

| View | Data | Fields shown as "—" / not drawn because the backend lacks them |
|---|---|---|
| Vulnerabilities · Priority wheel (03) | `rank()` from `lib/priority.ts`; exposure from `lib/exposure.ts`; status = verify state, else a remediation plan exists | internet-facing flag, asset tier, blast radius |
| Vulnerabilities · Terrain (04) | x = `exposureScore`, y = CVSS, size = priority; "Has exploit" = CISA KEV match | EPSS (shown "—"), asset value |
| Assets · Galaxy (05) | groups from `roleOf` (host name, then ports); size = environment; colour = worst open finding; dashed = not scanned in 14 d | owner, business criticality, OS, dependencies |
| Assets · City (06) | subnet from the address scanners reported; height/colour = risk (top priority × 10); beacon = exposure signal | OS, owner, zone names, unregistered-host count |
| Reconnaissance (07) | recon range view + sweeps; Hilbert layout zoomed to 64 blocks; a block is in scope when any host is an authorized asset (`lib/recon.ts` `assetFor`, short names match) | zone names |
| Scanning · Chamber (08) / Radar (09) | running scans' jobs (`jobPercent`), findings by job, ops status for YARA/ClamAV, nine steps from `pipelineSteps()`; log = job start/finish + finding detection times | streamed log lines, pause |
| AI Analysis · Attack scenario (10) / Reasoning stack (11) | the stored analysis record: observed = `evidence_facts`, inferred = scenario sentences; C/I/A from the CVSS vector | per-claim citations, "speculative" label, Queued/Sent timestamps, blast radius |
| Activity (12) | audit log; arcs/FOLLOWS = previous event on the same ref_type+ref_id | cross-record `caused_by` |
| Reports · Deck (01) / Flat preview (02) | scan, its findings, analyses, plans; history = audit log `report` events | report ids, HTML, SARIF, schedules, audience, redaction |
| Settings (13/14) | AI config, scanner registry, ops status, database check, lab targets | masked key value, second provider, redacted-evidence mode, auto-verify |

## Data modes

- **live** — inside the desktop app with the backend running.
- **offline** — the backend is not reachable. Every screen says so; no figures are shown.
- **demo** — only when the operator explicitly opens the demo workspace from the offline screen.
  Data: `src/demo/reference.ts` (36 assets, 23 open findings 2/4/6/11, SC-0142 running on web-01 and
  api-02, 12 sample remediation plans - not AI output). The sidebar selector reads "Demo workspace" in
  amber and every visualization carries "illustrative demo workspace · not live data". Writes are
  refused and AI is reported unavailable.

## Scanner integration status (this machine, verified end to end)

| Scanner | State | Evidence |
|---|---|---|
| nmap 7.99 | Integrated, live-verified | Recon job completed in the e2e journey |
| Nuclei 3.11 | Integrated, live-verified | Job completed with its own `-stats` progress; a misconfiguration scan of a local server produced 10 normalized findings (title now includes the matcher, e.g. the missing header) |
| OWASP ZAP 2.17 (Java 21) | **New integration**, live-verified | Baseline scan of the disposable test server: 4 normalized findings (medium/low, CWE ids); failure path (connection refused → job *failed*), re-test (*still detected*), temp cleanup |
| Nikto | Integrated; *Not configured* here | `nikto.pl` missing on this machine (antivirus quarantine); shown as such, never run |
| ClamAV, YARA | Detection only | Shown as *Not configured*; VISTA does not scan with them |
| NVIDIA NIM | Integrated; no key on this machine | Unavailable path verified live. The full AI workflow (analysis, AI-proposed CVSS, briefing, plan → modify → approve → applied → **verified fixed**) verified live against a local OpenAI-compatible stub; a real NVIDIA call is not verified here |

## Audit findings that drove the redesign

1. `POST /api/scans` requires `confirm_authorized: true`; the renderer never sent it, so every scan
   started from the UI was rejected (400).
2. Approving a plan with validation warnings requires `acknowledge_warnings: true`; the renderer
   never sent it, so those plans could not be approved.
3. The backend returns scan status `partial` and severity `unclassified` (Nikto); the renderer's
   types had neither — `ScanStatusBadge` crashed on a partial scan and unclassified findings got a
   `NaN` priority.
4. Live progress read the legacy `scan.stage`, which job-based scans never set.
5. Lab/private targets need a lab-target allowlist; there was no UI for it.
6. Scanner registry, diagnostics, template updates, scanner paths, database/log views, JSON/CSV
   reports, plan validation, patches and plan export existed in the backend with no UI.
7. `src/legacy` (16.8k lines) was imported by nothing.
8. Socket.IO is registered but nothing emits to it, and the renderer must not hold the token, so
   live state reaches the UI by adaptive polling through the IPC proxy.
