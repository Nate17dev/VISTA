# VISTA UI reference implementation — final report

Branch `ui/reference-implementation` (not pushed). Spec: `design/VISTA_UI_SPEC.md`. References: `design/references-1600/`.
Screenshots, side-by-sides and per-page notes: `test-results/ui/` (`diff/*-side-by-side.png`, `NOTES-*.md`).
Portable build: `release/VISTA.exe` (96.7 MB, x64, unsigned).

## 1. Status by page

Pixel difference = share of pixels differing by more than 32/255 from the reference, at 1600×1000 @1x in the demo workspace. Most of what remains comes from data or from refusing to invent fields (section 2), not from layout.

| # | Page / view | Status | Pixel diff | Remaining visual differences |
|---|---|---|---|---|
| 0 | Shell (title bar, sidebar, top bar, header, panels) | Implemented | — | Demo workspace shows an amber "Demo workspace" selector instead of the live one. AI-provider card shows real state ("Configured", "Needs an API key", "Not used in demo workspace"), not "Connected". The floating assistant button is removed (Ctrl+J / Ctrl K still open it). |
| 03 | Vulnerabilities · Priority wheel | Implemented | 8.4% | Rank order is VISTA's real priority formula, so #3–#8 differ. Exposure reads HTTP-reachable / Sensitive port / Low signal. Why-it-ranks cards are the real factors. Added view chips (Wheel / Terrain / Table / By asset) in the panel header. |
| 04 | Vulnerabilities · Terrain | Implemented | 7.0% | 23 findings, not 148 (spec conflict, kept at 23). x = exposure score, which takes few values, so bubbles bunch into columns. "No AI analysis yet" in the demo. |
| 05 | Assets · Galaxy | Implemented | 7.2% | Chips Exposed / Unscanned / Production. Sphere size = environment. No dependency lines. Scan history shows one scan per asset in the demo. |
| 06 | Assets · City | Implemented | 10.2% | Only assets with a reported address are placed (13 of 36). Plates labelled by CIDR only. Risk saturates at 100 for production criticals, so more red towers. KPI 4 is "not authorized". |
| 07 | Reconnaissance | Implemented | 7.5% | Flat isometric columns rather than the reference's perspective plane; smaller map. `nmap -sT` (what VISTA runs). Services KPI 28, not 27. |
| 08 | Scanning · Chamber | Implemented | 10.1% | Chamber artwork less expansive (lanes start further right, less glow). Run is two scan records (SC-0141, SC-0142). Log built from job and finding times. "2 of 3 engines" (YARA/ClamAV not counted). |
| 09 | Scanning · Radar | Implemented | 7.2% | Sweep line points at the furthest reported progress; ring order is the scanner order. |
| 10 | AI Analysis · Attack scenario | Implemented (verified on a live home with a stored analysis) | — (demo shows "Not analysed yet") | Step titles are the model's own first words, not phase names. Tethers meet the path, not a node. Impact rings show High/Low/None. No blast-radius graph. |
| 11 | AI Analysis · Reasoning stack | Implemented (as 10) | — | No "speculative" label. Analysis-run checklist lists only what the record proves. Fact risers go to the reasoning plane, not to a step. |
| 12 | Activity | Implemented | 7.6% | Arcs and the FOLLOWS column join events on the same record only (no cross-record "caused by" in the log). Real 15 s polling. No time-range dropdown. Fewer, longer-spaced arcs in the demo. |
| 01 | Reports · Exploded deck | Implemented, one gap | 7.4% | **No curved connectors from source cards to pages.** Draft id is the scan id. History ids are audit-event ids. |
| 02 | Reports · Flat preview | Implemented | 22.3% | Mostly the large light page and its stack sitting differently. KPI 1 is the scan's core score. |
| 13/14 | Settings | Implemented | 5.5% / 5.4% | Five real sections, not eight. API key never shown, even masked. Extra "Enable AI features" switch. Model is a free-text id. |

No page is blocked. Pages without a reference (Dashboard, Attack Surface, Remediation, PDF Scanner, Tools) only received shared shell and panel styling.

## 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn)

| Where | Field / feature | How it is shown |
|---|---|---|
| Vulnerabilities, Terrain | EPSS | "—" ring, tooltip "no EPSS source" |
| Vulnerabilities, Assets | Internet-facing flag, asset tier, asset value, blast radius | Real exposure signal instead; tier/value/blast radius not drawn |
| Assets | Owner, OS, business criticality, dependencies, zone names, unregistered-host count | "—" with "not stored yet" tooltip, or not drawn; criticality = declared environment |
| Assets | Import | Disabled, "not available yet" |
| Scanning | Pause; streamed scanner log | Pause disabled; log assembled from job and finding records |
| AI Analysis | Per-claim citations, "speculative" label, Queued / Sent timestamps, structured attack phases | Not drawn; steps are the model's own sentences |
| AI Analysis | Per-analysis "Add to report" | Links to Reports (every stored analysis is included) |
| Activity | `caused_by` between events | FOLLOWS = previous event on the same record |
| Reports | Report ids (RP-xxxx), HTML, SARIF, scheduled/weekly reports, audience, redaction, section choice, Download all | Scan id / event id; options disabled "not available yet"; always-on content shown on and locked |
| Settings | Masked key value, second AI provider, redacted-evidence mode, auto-verify after fix | Key source shown instead; others disabled "not available yet" |

## 3. Tests (real counts)

- `npm run typecheck`: passes.
- `npm test`: **193 passed, 0 failed.** It was 190 when this work started (the prompt's baseline of 178 is out of date); +3 new tests in `tests/pipeline-steps.test.ts`.
- `npm run test:backend`: not run. The backend was not changed.
- Recon E2E (`tests/e2e/recon.mjs`): **11/11** passed, including a real nmap sweep.
- Full journey (`tests/e2e/journey.mjs`, 26 steps), recent runs:
  - Before this work: 25/26. The AI-stub step was already failing because the page text it waited for had been removed earlier.
  - That AI-stub step now passes.
  - Best run after the changes: **24/26**. Both failures were outside the UI work: the scan step hit the loopback problem below, and the second was the route check still expecting the old "AI Security Analyst" heading, updated afterwards.
  - Other runs: 16–22/26. Every failure cascaded from the backend becoming unreachable during the scan step.
  - **Final run after the Settings fix: 25/26, with 0 console errors and 0 page errors.** Every page step passes (routes, vulnerabilities, AI analysis, remediation, reports, activity, settings, responsive, keyboard, security). The one failure is "scans: live progress": its first status poll hit the loopback timeout below, and later steps recovered. The single overflow is the pre-existing phone-width Scanning view.
- Visual QA: 42 screenshots (demo, live, reduced motion) and 15 side-by-sides.

## 4. Changes outside the brief, and why

- **Typecheck repair:** the uncommitted in-progress work failed typecheck in 5 files (Activity, Assets, Recon, Settings, ScanChamber). Minimal fixes first; each page was then redone in its own step.
- **Demo workspace:**
  - Rebuilt as `src/demo/reference.ts`: 36 assets, 23 open findings (2/4/6/11), SC-0141/0142 running, SC-0143/0144 queued, 12 sample remediation plans (labelled "not AI output"), RC-0088 recon.
  - Remediation, verification and report events are shaped like the real audit log.
  - The old mock files were deleted.
- **Sidebar:**
  - PDF Scanner and Tools left the sidebar. Their routes still work, both are in Ctrl K, and Settings → Scanners links to Tools.
  - The "N running" badge counts running scans only (queued scans no longer included).
- **Matching rules:**
  - A recon block is "in scope" when any of its hosts is an authorized asset.
  - Discovered hosts match assets registered by short name (`web-01.lab.internal` → `web-01`).
  - Asset roles are inferred from the host name before open ports.
- **Navigation and URLs:**
  - Vulnerabilities: in-page selection is `?selected=`; `/vulnerabilities/:id` still opens the drawer (Re-test depends on it).
  - Each page has its views in `?view=`.
- **Journey copy updates:** the journey now expects "Add asset", "Scanning", "AI Analysis" and "Evidence referenced"; the recon test accepts "New reconnaissance". No check was weakened.
- **New QA tools:**
  - `tests/e2e/ui-reference.mjs` (screenshots and diffs).
  - `tests/e2e/ui-ai-shots.mjs` + `seed_ai_qa.py` (throwaway live home with one schema-validated analysis; refuses any non-temp home).
- **Docs:** `VISTA_FRONTEND_INTEGRATION_MAP.md` lists every new view, its data source and the missing fields.

## 5. Decisions that need your approval (not done)

1. **`caused_by` on audit events.** Needs a backend model change and a DB migration (the prompt asks for approval first). Without it, Activity cannot draw the reference's cross-record arcs.
2. **Illustrative AI analyses in the demo workspace.** The demo is AI-free by design, and a test enforces that AI calls are refused. With 2–3 stored, labelled analyses, references 10/11 would show in the demo. That needs one test to pick a different finding.
3. **An EPSS source** (for example the FIRST.org API), so Terrain can show real EPSS.
4. **Report ids, HTML/SARIF export, schedules, redaction:** backend features, not UI.

## 6. Not verified / known issues

- **Local connection timeouts on this machine.** During scans, connections to 127.0.0.1 intermittently time out, and the app's own backend becomes unreachable for a while.
  - The last-good commit shows the same failure, and so does a bare Node test, so the cause is the machine or network stack, not VISTA.
  - This is why full-journey results vary between runs. No firewall or antivirus setting was changed.
- **AI Analysis filled views** were verified on a seeded live home, not by running a real NVIDIA NIM model.
- **`release/VISTA.exe`** (the portable launcher) was not attached to by the test tool. It unpacks and starts the same app, and that unpacked app (`release/win-unpacked/VISTA.exe`) was launched: the backend reported ready and answered requests.
- **Unsigned exe:** Windows SmartScreen will warn on first run. Building it needed a manual workaround: electron-builder's winCodeSign helper cannot be unpacked without Developer Mode.
- **Phone-width Scanning overflow:** the 54 px horizontal overflow at phone width predates this work and is unchanged.
