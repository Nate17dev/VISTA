# VISTA PHOENIX — Session 3 Report (2026-11-25)

## Scope this session

Priority 2 ("audit and complete the backend architecture") and, after a scoping decision with the project
owner, part of Priority 6 (UI reference screenshots). Nothing from prior sessions was redone or overwritten;
the PDF scanner and VAOC work from sessions 1-2 were re-verified, not rebuilt (see "Regression checks" below).

## Priority 6 scoping decision

The 14 images in `C:\Users\mugil\Downloads\Vista Reference` were inspected (all of them, not assumed). They are
fully bespoke concept visualizations per page - a 3D isometric "asset city," a radar/orbit-ring live-scan
view, a causality-arc graph for Activity, a claims/evidence triangle diagram for AI Analysis, a radial
"priority wheel" for Vulnerabilities, an orbital service map for Settings, an "exploded 3D report deck" - built
on fictional demo data, several explicitly labelled "illustrative demo workspace - not live data." None of
these visualizations exist in the codebase; building all of them is a multi-week, multi-page custom-chart
effort, and the app is already mid-way through its own HUD-style evolution (see `git log`: "Reimagine Dashboard
posture section as a HUD-style intelligence readout", "Extend the HUD instrument framing to each module's
flagship panel"). Given the size and direction of that decision, it was put to the project owner rather than
assumed; the answer was to **continue the existing HUD direction** - use the references for color/typography/
framing cues, not to build the bespoke diagrams. What follows is that work.

## HUD framing extended to the remaining pages

`HudFrame` (corner brackets + a small uppercase designation tag on the flagship panel of a page) already
covered Dashboard, Attack Surface, PDF Scanner, Remediation, Reports, the Tools/VAOC Operations Center and the
Vulnerabilities priority queue. It did not yet cover: Activity, Assets, Scan Center/Scan detail, AI Analyst,
Settings (AI provider, Scanners), or the Vulnerabilities register. Added this session, to the one or two
flagship panels per page (never every card - that was already the established rule):

| Page | Panel | Designation |
|---|---|---|
| Activity | The audit-trail panel | (brackets only - see bug below) |
| Assets | Asset inventory | "Inventory" |
| Scan Center | The live-scan card (shown while a scan runs) | "Live scan" |
| Scan detail | Scanner jobs | "Engines" |
| AI Analyst | The finding-analysis panel | "Analysis" |
| Settings → AI provider | NVIDIA NIM card | "AI provider" |
| Settings → Scanners | Scanner executables | "Scanner paths" |
| Vulnerabilities | Finding register | (brackets only - see bug below) |

**Bug found and fixed in the same pass**: on Activity and the Vulnerabilities register, the designation tag
visually collided with a bordered control (the filter/segmented row, the search input) sitting flush at the
same top-left corner - the tag's small text was cut by the control's own background. Confirmed by screenshotting
the running app, not assumed. Fixed by dropping the designation text on those two panels (corner brackets only);
every other designation was likewise verified by screenshot to render cleanly. This is the same "verify in the
real app, not just by reading code" discipline the PDF scanner session used to catch the missing-allowlist bug.

## Backend architecture audit (read-only pass)

## Backend architecture audit (read-only pass)

Read in full: `models.py`, `scanning/jobs.py`, `scanning/registry.py`, `ai/service.py`, `api/ai.py`,
`api/remediation.py`, `reporting/builder.py`, `ops/service.py`, `ops/intel.py`, `cvss.py`, `api/findings.py`.

Finding: the backend is substantially more complete than the session-2 report assumed. Scan orchestration
(`scanning/jobs.py`) runs each scanner as its own threaded job with a concurrency semaphore, per-job
cancellation, crash containment, and startup recovery of interrupted jobs (`recover_interrupted`). Persistence
(`models.py`) has 12 tables covering assets, scans, jobs, findings, diagnoses, AI analyses, remediations, audit
events, PDF analyses and VAOC tool/intel history, each with a real `to_dict()` contract the API and reports
both use. AI analysis and remediation (`ai/service.py`, `api/remediation.py`) have a real provider call, schema
validation of the response, a proposed → approved → applied → verified state machine gated by explicit
`confirm: true` + a named person at every forward transition, and plan edits that are re-validated and keep
the AI's original proposal. Reporting (`reporting/builder.py`) composes one data model for PDF/JSON/CSV with a
rule-based (not AI) executive summary and a per-record audit timeline.

**The one concrete gap found**: "vulnerability intelligence" did not exist. `utils/nvd_cache.py` is a generic
TTL cache with no caller anywhere in the codebase, and `Config.NVD_CACHE_SECONDS` is read by nothing. CISA's
Known Exploited Vulnerabilities (KEV) catalog - the de-facto standard for "is this CVE actually being
exploited" - was entirely absent, with no backend module, no API, and no UI.

## Built this session: CISA KEV catalog integration

Follows the existing VAOC intelligence pattern (`ops/intel.py`'s ClamAV signatures) exactly: operator-initiated
download into VISTA's own folder, persisted update history, never automatic, audited.

* `backend/app/ops/kev.py` (new): downloads CISA's public JSON feed (no API key) via stdlib `urllib` only - no
  new dependency. Network (`fetch`) and validation (`parse`) are kept apart so tests never touch the network.
  Validates the catalog shape before writing (atomic replace via a temp file); a bad payload is rejected and
  nothing already stored is touched. `matches(cve_ids)` looks up every CVE a finding already carries - it
  never adds, removes or reclassifies a finding, only flags a CVE that is already there.
* `backend/app/ops/intel.py`: `start_kev_update()` - same background-thread/one-at-a-time/audit pattern as
  `start_clamav_update`.
* `backend/app/api/ops.py`: `GET /api/ops/intel/kev` (status), `POST /api/ops/intel/kev/update` (202, download),
  `GET /api/ops/intel/history?source=cisa_kev`; KEV status also folded into `GET /api/ops/status` under `"kev"`.
* `backend/app/api/findings.py`: every finding response (`/api/findings`, `/api/findings/<id>`,
  `/api/scans/<id>/findings`) now carries `kev_matches: []` - populated only when the catalog is downloaded
  and the finding's own CVE IDs match it.
* `backend/app/reporting/builder.py`: reports carry a `kev_summary` (catalog status + count matched) and each
  matched finding carries its `kev` entry; the plain-language executive summary states the count and flags it
  for prioritization; CSV gained a `cisa_kev` column.
* Frontend: `KevCard` in `pages/tools/OperationsCenter.tsx` (download/update button, catalog version, staleness)
  on the Tools page; a `KEV` badge on the Vulnerabilities register row; a red "actively exploited" banner with
  CISA's required-action due date on the finding detail panel. Electron IPC allowlist (`electron/backend.ts`)
  updated for the two new routes - the PDF scanner session found a missing-allowlist bug the same way, so this
  was checked deliberately rather than assumed.

Nothing was invented: a finding's severity, CVSS and status are completely unaffected by a KEV match - it is
presented as its own, clearly-labelled fact ("CISA's KEV catalog lists this CVE"), never blended into VISTA's
own scoring.

## Tests (all executed 2026-11-25, this session)

| Suite | Result |
|---|---|
| Backend pytest | **475 passed** (462 baseline + 13 new in `tests/test_kev.py`: parsing/validation, case-insensitive matching and de-duplication, staleness, the update workflow's success/failure/concurrency, all 3 new API routes, and enrichment of findings and all 3 report formats) |
| Frontend/shell `npm test` | **178 passed** (175 baseline + 3 new electron-guards cases for the KEV routes) |
| `npm run build` (typecheck + renderer + electron) | succeeded |
| E2E in the real Electron app, real tools (`node tests/e2e/vaoc.mjs`) | **10/10 passed, 0 renderer errors** - re-run after adding the KEV card; confirms it renders with no layout overflow and the allowlist still refuses non-listed routes |
| E2E in the real Electron app (`node tests/e2e/pdf-scanner.mjs`) | **12/12 passed, 0 renderer errors** - re-run to confirm session 1-2's PDF scanner work is untouched |
| Real network fetch of the live CISA feed (manual `curl`, not part of the test suite) | HTTP 200, 1,795 entries, confirms the feed is reachable and the shape `kev.parse()` expects is correct |
| Visual check of every new HUD panel, real app, real screenshots (not assumed from code) | 7 pages screenshotted (Activity, Assets, Scans, Vulnerabilities, Settings → AI provider, Settings → Scanners, AI Analyst); found and fixed the designation-tag collision above; re-screenshotted after the fix to confirm |
| Both E2E suites re-run again after the HUD changes | **10/10 (vaoc.mjs) and 12/12 (pdf-scanner.mjs), 0 renderer errors** |

## Known limitations of this increment

* Full NVD integration (per-CVE description/CVSS/CPE lookup) is still not built - it needs an API key
  (`NVD_CACHE_SECONDS`/`nvd_cache.py` exist for this but nothing calls them) and NVD's public rate limit (5
  req/30s without a key) makes per-finding lookup impractical without a key and a request queue. Scoped out of
  this session; CISA KEV needed neither and covers the "actively exploited" use case directly.
  Deciding whether to add it is a product call (an API key is a secret VISTA would need to store), so it was
  left for the user to decide rather than built speculatively.
* The KEV catalog is operator-downloaded, like ClamAV signatures and Nuclei templates - it is not fetched
  automatically on a schedule. This matches the project's existing "VISTA never reaches the network on its
  own" posture; an automatic refresh would be a product decision, not a bug.
* The packaged installer (`npm run dist`) was not rebuilt this session (unchanged from session 2).

## Regression checks (nothing from earlier sessions was redone)

Backend pytest and the PDF-scanner and VAOC E2E suites were re-run in full against the current tree (which
still has sessions 1-2's uncommitted changes) before and after this session's edits; all passed both times.
No prior file was reverted; `git status` confirms every file this session touched is additive to what was
already modified/untracked at the start.

## Updated VISTA PHOENIX completion status

| Priority | Status |
|---|---|
| 1 - PDF Scanner | Done (sessions 1-2); re-verified this session, no changes needed or made |
| 2 - Backend architecture audit | **Audited this session.** Scan orchestration, persistence, API coverage, AI analysis, remediation, verification, reporting: already solid, confirmed by reading the code, not just running tests. Vulnerability intelligence: CISA KEV done this session; full NVD sync still open (see limitations) |
| 3 - VAOC | Partial (session 2): detection, diagnostics, operator-initiated updates (ClamAV, Nuclei templates, now CISA KEV), safe repairs, monitor. No install workflow for missing tools (needs owner approval to add software - correctly left undone) |
| 4 - Verify every scanner individually | Done (session 2): Nuclei/Nmap/ZAP/YARA/ClamAV functionally verified; Nikto correctly reported unavailable (Defender quarantine), not bypassed |
| 5 - Real-time monitoring/health/intel/notifications | Partial: VAOC monitor (10 min interval) + persisted history done (session 2); intel sources now 3 (ClamAV, Nuclei, CISA KEV); renderer still polls IPC rather than using a Socket.IO client (unchanged from session 2) |
| 6 - UI reference screenshots | **Inspected and scoped this session** (all 14 images reviewed - not assumed). Project owner chose "continue the current HUD direction" over a full bespoke recreation. HUD corner-bracket framing extended from 7 to 14 flagship panels across Activity, Assets, Scan Center/detail, AI Analyst and Settings, verified by real-app screenshot (one visual bug found and fixed). The literal bespoke visualizations in the references (3D asset city, radar scan rings, causality-arc graph, priority wheel, claims/evidence triangle, orbital service map, exploded report deck) were deliberately **not** built - that was the scoping decision, not an oversight |
| 7 - Full integration/security/regression/performance/packaging | Partial: regression suites and 2 real-app E2E journeys pass; no dedicated performance test; installer not rebuilt |

## Next highest-priority task

**Priority 7**: the packaged installer (`npm run dist`) has not been rebuilt since before the PDF scanner was
added (session 1), so it has never been verified to contain the CISA KEV routes, the PDF scanner, or any HUD
styling from this session. Build it, install it, and smoke-test the packaged app the way session 1's PyInstaller
rebuild was smoke-tested for the backend alone - this is the largest remaining gap in "production verification."

Second priority: a dedicated performance/load pass (concurrent scans at the configured limit, large finding
sets rendering in the Vulnerabilities register, the PDF scanner's decompression-bomb limits under real load)
has not been done in any session.
