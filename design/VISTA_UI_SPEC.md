# VISTA UI Specification — 14 approved references

Source of truth: `design/references/*` (originals) and `design/references-1600/*` (same images normalised to 1600×1000 for screenshot diffing).
All references are 16:10. Target window for visual QA: **1600×1000 CSS px, deviceScaleFactor 1** (PNG originals are the same layout at 1920×1200 @2x).

Rule: **implement the layout, hierarchy, copy, colours and visual encodings exactly as drawn. Do not redesign.**
Rule: **numbers in the references are demo-workspace data.** Live workspace renders real backend data in the same layout. Never hard-code a reference number into a live view.

---

## 0. Global shell (identical on every reference)

### Title bar (height ≈ 28px)
- Left: `VISTA` (semibold, white) + `Vulnerability Intelligence and Security Testing Assistant` (muted).
- Right: Windows min / max / close glyphs. Thin bottom border.

### Sidebar (width ≈ 197px @1600)
1. Logo block: hex-shield "V" mark (cyan stroke) + `VISTA` (wide letter-spacing, bold) / `Core Model · Intelligence` (muted, small). Divider below.
2. Workspace selector pill: green dot + `Live workspace` + chevron. (Demo workspace shows its own label.)
3. Groups — uppercase, letter-spaced, muted label left, step number right:
   - `OVERVIEW` — Dashboard
   - `DISCOVER 01` — Reconnaissance · Assets `[36]` · Attack Surface
   - `SCAN 02` — Scanning `[2 running]` (cyan-tinted pill)
   - `ANALYZE 03` — Vulnerabilities `[23]` (red-tinted pill) · AI Analysis
   - `REMEDIATE 04` — Remediation `[12]`
   - `REPORT 05` — Reports · Activity
   - `SYSTEM` — Settings
   - Badges come from live counts (`BadgeKey`), not constants.
4. Active item: subtle filled row + 2px cyan bar on the far-left edge, icon + label brighten.
5. Bottom card: green dot `AI provider` … `NVIDIA NIM` / `Connected · checked 2 min ago` (real provider status + relative time).
6. User row: round avatar `N`, `Neo` / `Security analyst` (operator from session).

**Deviation to resolve:** current `nav.tsx` also lists **PDF Scanner** (Analyze) and **Tools** (System), which the references don't show. Decision: remove them from the sidebar to match the references exactly, **keep both routes working**, and make them reachable from the Command Palette (Ctrl K) and from Settings → Scanners (“Tools & diagnostics” link). Nothing is deleted.

### Top bar (per page)
- Breadcrumb `Group / Page` (group muted, page white).
- Right cluster: search field `Search assets, CVEs, scans, reports...` with `Ctrl K` key-cap → bell icon button (red dot when unread) → page-specific secondary button(s) → page-specific primary button (solid blue `#2f6fed`-ish, white text, soft glow).

### Page header
- H1 (≈22px semibold) + one-line muted subtitle (` · `-separated facts).
- Right: chip row (outlined pills; active chip has cyan border + cyan text).

### Panel language
- Panels: deep navy `≈#0b1424` fill, 1px border `rgba(120,150,200,.14)`, radius ≈10px, inner padding ≈16px.
- Panel title: uppercase micro-label, letter-spaced, muted (`PRIORITY WHEEL`, `ASSET GALAXY`…) + one muted line explaining the encoding.
- Bottom-right of every visualization: monospace muted `illustrative demo workspace · not live data` — **render only in the demo workspace**. Live workspace shows nothing there (or the data source/timestamp).
- Right detail panel (≈350px) with red 1px border when the selected item is critical; two buttons pinned at the bottom: primary (solid blue) left, secondary (outlined) right.
- Tables: uppercase micro-label headers, 1px row separators, monospace for IDs/IPs/scores, status as small outlined pill right-aligned.
- Severity colours: Critical `#f0506e` · High `#f08a3c` · Medium `#e6c040` · Low `#3d8bfd`/`#4a90e2` · Info grey · OK/verified `#2ecc8f` · AI/inference violet `#8b7bff`.
- Background: near-black navy with faint star/dot field inside visualization panels.

---

## 1. Reports — two views (`01`, `02`)
Breadcrumb `Report / Reports`.

### View A — Exploded deck (`01`, default)
- Top bar: `Schedule` (secondary) · `Generate report` (primary).
- Header subtitle: `Every section shows which scan, finding or analysis it was built from · AI text is always labelled`. Chips: `Draft · RP-0010` (cyan), `6 sections`, `History 9`.
- Main panel `REPORT DECK · RP-0010` / `Pages pulled apart so each section's data source is visible`. Toggle chips top-right: `Exploded` (active) · `Flat preview` · `Sources`.
- Left source cards (outlined, colour-coded, monospace sub-line): `Scan SC-0142 / 5 engines · 64 ports` (cyan) · `Findings / 23 normalized` (red) · `AI analyses / 3 · NVIDIA NIM` (violet, dashed connector) · `Audit log / 4 verified fixes` (green).
- Curved connector lines from each source to the pages it feeds.
- Six perspective-skewed pages in a row with coloured top edges and titles: `COVER`, `EXECUTIVE SUMMARY` (23 open / 2 critical + bar chart), `SCOPE & METHOD` (engine checklist; `YARA · not run`, `ClamAV · not run`), `FINDINGS` (red frame, rows with CVSS), `AI ANALYSIS` (violet, `AI-generated` tag, `Claims ↔ evidence`), `REMEDIATION` (green; ✓ verified / ✗ verify failed / … planned).
- Labels under pages; selected page label red + callout `Section 4 · Findings / 23 rows ← scan SC-0142`.
- Right panel `REPORT SETTINGS`: segmented `PDF | HTML | JSON`; `AUDIENCE` segmented `Executive | Executive + technical`; toggles `Include AI analysis`, `Redact hostnames and IPs`, `List engines that did not run`, `Attach scanner evidence` (each with muted sub-line); provenance box `Built from SC-0142 · 23 findings · 3 AI analyses · 4 verified fixes / Generated only from records that exist in the workspace.`; buttons `Generate PDF` / `Preview`.
- Bottom `Report history` table: REPORT · CONTENTS · GENERATED · BY · SOURCE SCAN · ACTIONS (`Open` `Download`), `↓ Download all` top-right.

### View B — Flat preview (`02`, reached via `Flat preview` chip)
- Top bar: `Export CSV` · `Generate report`. Subtitle `Security assessment reports · PDF, JSON, CSV and SARIF · generated from stored scan data`. Chips `Weekly` (active) · `On demand`.
- Left `Report history` list with `All | PDF` segmented; cards: title, `date · N pages/findings/rows`, format tag (PDF red, JSON blue, CSV green, SARIF amber).
- Centre `PDF preview` tag + title; white first page rendered in light theme with stacked fading pages behind (perspective). Page: `VISTA · CORE MODEL`, `Security Assessment`, KPI boxes (Risk score / Open findings / Verified fixed), `SEVERITY BREAKDOWN` bars, `TOP FINDINGS`.
- Right: `SEVERITY → ASSET` sunburst donut with centre total; `EXPORT FORMAT` 4 buttons PDF/JSON/CSV/SARIF; `SECTIONS` toggles; `Download PDF` full-width primary.
- **Backend check:** SARIF export and scheduled (“Weekly”) reports must exist in the backend before the buttons are enabled; otherwise render disabled with a tooltip “not available yet”.

## 2. Vulnerabilities — two views (`03`, `04`)
Breadcrumb `Analyze / Vulnerabilities`.

### View A — Priority wheel (`03`)
- Top bar: `Export` · `Plan remediation`. Subtitle `23 open findings ranked by VISTA priority · CVSS from scanner evidence · exposure and asset tier raise the rank`. Chips `All 23` · `Critical 2` · `High 4` · `Medium 6` · `Low 11`.
- Panel `PRIORITY WHEEL` / `Clockwise from the top = highest priority first · spoke length = CVSS`. Radial bars around a centre dial (`23 / open findings`, dotted ring), scale ticks 2–10, segmented outer ring with status arcs, outer dots (internet-facing), `#1…#6` labels, callout box for #1 (`#1 Log4Shell RCE / CVSS 10.0 · web-01`).
- `TOP OF THE QUEUE` list: rank, title, `asset · exposure`, coloured bar, score.
- Footnote: `rank = CVSS × exposure × asset tier (weights are configurable in Settings)`.
- Legend row: severities + `outer dots = internet-facing · inner dots = asset tier · arc = status`.
- Right panel: `CRITICAL · 10.0` tag, `rank #1 of 23`, title, `CVE · asset:port`, `CVSS V3.1 VECTOR` 4×2 grid (AV/AC/PR/UI/S/C/I/A), `WHY IT RANKS FIRST` 4 cards with coloured left bar, buttons `Open AI analysis` / `Plan fix`.
- Bottom table: RANK · FINDING (severity dot) · ASSET · CVSS · EXPOSURE · STATUS.

### View B — Terrain (`04`, chip `Terrain` in `Terrain | Table | By asset`)
- Top bar: `Filters` · `Export`. Subtitle `148 findings · each bubble is a finding: x = reachability, y = CVSS, size = asset value · top-right is fix-first`.
- Filter chips row: severity count chips (coloured fills) + `CVSS ≥ 7` · `Exposed only` · `Has exploit`.
- Scatter plot: x isolated·internal → internet-reachable, y 0–10, glow bubbles, red-shaded `FIX FIRST · P1 ZONE` top-right with dashed border, labels for P1/P2 items, cluster ellipses bottom-left.
- Table: RANK (P1/P2/P3) · FINDING + grey CVE · ASSET · SCANNER · CVSS bar · SEVERITY pill · STATUS.
- Right panel: `P1 · CRITICAL` + `VULN-0042`, title, three ring gauges `CVSS` `EPSS` `PRIORITY`, `CVSS VECTOR BREAKDOWN`, `SCANNER EVIDENCE · NUCLEI` code block, `✦ AI analysis available` box, buttons `✦ AI analysis` / `Plan fix`.
- **Data check:** EPSS is not a field in the current API. In live mode show `EPSS —` (“not available”) unless an EPSS source is added. Never invent EPSS.

## 3. Assets — two views (`05`, `06`)
Breadcrumb `Discover / Assets`.

### View A — Galaxy (`05`)
- Top bar: `Import` · `+ Add asset`. Subtitle `36 assets · grouped by role · colour = worst open finding · faded = not scanned in 14 days`. Chips `All 36` · `Internet-facing 7` · `Unscanned 3` · `Critical tier 8`.
- Panel `ASSET GALAXY` / `Sphere size = business criticality · ring = worst open severity · drag to orbit`. Group-by chips `Role | Subnet | Owner | Exposure`. Glowing 3D-shaded spheres in dashed elliptical clusters with nebula glows; cluster labels (`WEB TIER / 9 assets` …); dependency lines; name tags on key assets. Dashed hollow = not scanned.
- Right panel: `CRITICAL OPEN` + `Internet-facing`, `web-01`, `IP · fqdn · OS`, 4 severity count tiles, `OPEN SERVICES` mono chips, `SCAN HISTORY` area sparkline, criticality/owner/last scan/depends on, `Scan now` / `Open findings`.
- Table `Assets in view` with filter input: ASSET · ADDRESS · ROLE · WORST FINDING · FINDINGS · LAST SCAN.

### View B — City (`06`, chips `City | Table | By risk`)
- Top bar: `Export` · `+ Register asset`. Subtitle `36 registered · 9 internet-facing · towers are assets: height = risk score, glowing beacon = internet-facing`.
- KPI row inside panel: `36 assets` · `9 internet-facing` · `52 avg risk` · `5 unregistered`.
- Isometric subnet platforms (DMZ, INTERNAL, MGMT, DATA) with striped coloured towers, beacon rings on internet-facing, callout `web-01 · risk 84 / 2 crit · 3 high · 4 med`, legend `≥75 · 60–74 · 40–59 · <40`, `16 of 36 shown`.
- Table: ASSET · ADDRESS · TYPE · EXPOSURE pill · CRIT/HIGH/MED · RISK bar + number.
- Right panel: `SELECTED ASSET`, ring gauge risk, `WHY THIS SCORE` 4 bars, metadata, `Lab scope` pill, `SERVICES & EXPOSURE` rows, `LINKED VULNERABILITIES · 9`, `Scan asset` / `View on graph`.
- **Data check:** owner, business criticality, asset value are not guaranteed backend fields. Show `—` when absent; add fields only through the backend model + migration.

## 4. Reconnaissance (`07`)
- Breadcrumb `Discover / Reconnaissance`; top bar `Export hosts` · `New reconnaissance`. Subtitle `Host & service discovery · RC-0088 completed 6 min ago · illustrative demo workspace`. Chips `4 ranges` (cyan) · `10.0.0.0/16` · `+ add range`.
- Panel `ADDRESS-SPACE MAP · 10.0.0.0/16` / `zoom: blocks 0–63 of 256 /24s on a Hilbert curve · neighbours stay neighbours · height = open ports`. Isometric grid plane with Hilbert path, extruded cyan blocks (authorized) / amber (outside scope), labelled callouts `10.0.x.0/24 / N hosts · N ports`, `sweep start` dot, KPI tiles top-right (`18 hosts up` `64 open ports` `27 services` `5 need auth` amber), minimap `WHOLE 10.0.0.0/16` with dashed zoom window, legend.
- Right `SELECTED BLOCK` (`authorized` tag), CIDR, description, host cards with left colour bar and `authorized`/`unverified` status, `Scan block` / `Authorize new`.
- Stage strip: Host discovery `nmap -sn` → Port scan `nmap -sS` → Service / version `nmap -sV` → OS fingerprint `nmap -O`, ✓ circles, duration right.
- Table `Discovered hosts` with segmented `All 18 | Web | Database | Unverified 5`: ADDRESS · HOSTNAME · OS GUESS · OPEN PORTS · SERVICES · STATUS pill.
- Must respect scope: “Scan block” only for authorized ranges; out-of-scope opens authorization flow, never scans.

## 5. Scanning — two views (`08`, `09`)
Breadcrumb `Scan / Scanning`; top bar `Pause` · `Stop all` · `▶ Launch scan`. Chips `Running 2` (cyan) · `Queued 2` · `History`.

### View A — Scan chamber (`08`)
- Subtitle `SC-0142 · web-01, api-02 · lanes, beams and pillars reflect job state, not a timer`.
- Panel `SCAN CHAMBER` / `One lane per engine · beam head = reported progress · pillars = findings`; status `● RUNNING  Stage 2 of 9 · Scan  started 21:44 · elapsed 07:48`.
- Left `VISTA orchestrator` ring icon; engine labels with % (Nmap/Nikto 100%, Nuclei 68%, OWASP ZAP 35%, YARA/ClamAV `unavailable` with ⊘ icon); perspective lanes converging to target planes (`web-01`, `api-02` with finding tags); severity pillars with diamond heads; CVE callout.
- Pipeline strip 1–9: Recon ✓ → Scan (active, `2 of 6 engines running`) → Normalize → AI analysis → CVSS → Prioritize → Remediate → Verify → Report.
- Bottom three panels: `Engines` (progress bars + detail), `Live scanner log` (`All | Nuclei | ZAP` filter; mono lines coloured by engine/severity), `Targets & queue` (target cards, queued rows, `FINDINGS SO FAR` severity bar).

### View B — Radar (`09`)
- Subtitle `… every ring, blip and stage reflects job state, not a timer`.
- Left radar: one concentric ring per engine (green = done, cyan = running, dashed = unavailable), sweep line, finding blips in severity colours, port dots, target labels top. Legend `rings = engines · blips = findings (severity colors) · dots = open ports · dashed = unavailable`.
- Right: `Pipeline · stage 2 of 9` stepper; 2×3 engine cards with ring %; two target cards.
- Bottom: wide `Live scanner log` + `QUEUE` panel.
- All progress values come from job status events (Socket.IO); never animate a fake timer.

## 6. AI Analysis — two views (`10`, `11`)
Breadcrumb `Analyze / AI Analysis`; top bar `↻ Re-run` · `Add to report`. Chips `✦ Llama 3.1 Nemotron 70B` · `response 6.2 s`.

### View A — Attack scenario (`10`)
- Subtitle `VULN-0042 · NVIDIA NIM · every step is tethered to the scanner evidence it came from`.
- Header row: `✦ Attack scenario` tag, `CRITICAL · 10.0`, title, CVE, asset.
- Gradient path (violet→red) from `Internet` through 4 numbered nodes (Initial access, Code execution, Lateral movement, Impact) with description under each; dashed tethers down to `SCANNER EVIDENCE USED` cards.
- Bottom: `✦ EXPLANATION` with `EVIDENCE REFERENCED` rows and `Not claimed:` box; `POTENTIAL IMPACT` three ring gauges C/I/A + facts; `✦ RECOMMENDATION` text + mini blast-radius graph + `Plan remediation`.

### View B — Reasoning stack (`11`)
- Subtitle `… every claim is tethered to scanner evidence or labelled as inference`.
- Three stacked isometric planes: `L1 · SCANNER EVIDENCE` (cyan), `L2 · AI REASONING` (violet), `L3 · IMPACT` (CIA triangle). Line styles: solid = observed, dashed violet = AI inference, dotted orange = speculative; tags `scanner fact`, `AI inference`, `speculative`.
- Right card `SELECTED · STEP 2 OF 4` with `EVIDENCE BEHIND IT` (cyan = scanner, violet = inference/not observed) and provider timings.
- Bottom: `✦ CLAIMS ↔ EVIDENCE` table with `observed`/`inferred`/`speculative` pills; `POTENTIAL IMPACT` triangle + numbers; `✦ RECOMMENDATION` + `ANALYSIS RUN` checklist with timestamps (Queued, Sent to NIM, Response received, Parsed & schema-checked, Grounding check) + `Plan remediation`.
- **Hard rule:** observed vs inferred vs speculative labels must come from the analysis record's grounding data, never from styling choices. Remediation is advisory: “VISTA will not apply the change.”

## 7. Activity (`12`)
- Breadcrumb `Report / Activity`; top bar `Export CSV` · `Pause live`. Subtitle `Audit trail as a causal graph · arcs connect an event to the event that caused it`. Chips `● Live · polls every 5 s` · `last event 12 s ago`.
- Panel `CAUSALITY ARCS` / time range; filter chips `All 20 · Findings 2 · AI 2 · Remediation 4 · Failures 1`. Glowing arcs above a time axis; event nodes with labels; `NOW` marker; swim-lanes Scan/Findings/AI/Remediation/Reports with coloured blocks; brushed selection window with handles.
- Right: `✓ VERIFIED` tag, time, `#A-30418`, title, description, `CAUSAL CHAIN · 7 EVENTS` timeline, actor/source box (`audit log · immutable record`), `Open finding` / `Open scan`.
- Filter bar (search + Category/Severity/Actor/Status/Time dropdowns + `chain A · 7 events selected` + `Clear`).
- Table: TIME · CATEGORY (dot) · EVENT · ACTOR · CAUSED BY (`← …`) · STATUS pill.
- **Data check:** “caused by” requires a parent-event link in the audit log. If absent, add `caused_by` to the backend model; do not infer links in the UI.

## 8. Settings (`13`, `14` — same design)
- Breadcrumb `System / Settings`; top bar `Reset section` · `Save changes`. Subtitle `Providers, scanners, scope and safety · every status below is a real check result, not a label`. Chips `All checks ran 2 min ago` · `↻ Re-check`.
- Left section nav (General, AI provider [active], Scanners [amber dot], Targets & scope, Safety, Data & demo workspace, Appearance, About) + dashed `Secrets` note box.
- Centre `SERVICE ORBIT` / `Rings = trust distance · node colour = last check result`: VISTA core centre; nodes Nmap, Nuclei, OWASP ZAP, Nikto, Flask backend, IPC allowlist, Local database, ClamAV (amber), YARA (dashed, unavailable), NVIDIA NIM (violet, external, dashed link); `🔒 Demo workspace / isolated · no link to live data` with red ✕ break. Legend Ready / Needs attention / Unavailable / External AI.
- Right `✦ AI PROVIDER` panel: provider tabs, masked API key + `Replace`, note `Stored in the main process · never sent to the UI`, model select, base URL, max tokens `1k | 2k | 4k`, request timeout slider, `Send redacted evidence only` toggle, `Test connection` / `View last result`, last-check line.
- Bottom three panels: `Scanners` (name · version · path/detail · status), `Authorized targets` (removable rows + add input + `Scans refuse targets outside this list.`), `Safety & workspace` toggles.
- **Security:** the API key must never be sent to the renderer; the masked value is produced in the main process.

---

## 9. Implementation map (existing code → reference)
| Reference | Route | Existing pieces to reuse |
|---|---|---|
| 01/02 Reports | `/reports` | `pages/Reports.tsx`, `HudFrame` |
| 03/04 Vulnerabilities | `/vulnerabilities` | `PriorityWheel`, `VulnerabilityTerrain`, `VulnerabilityDetails`, `PriorityView`, `lib/priority.ts` |
| 05/06 Assets | `/assets` | `AssetCity`, `AssetSkyline`, `pages/Assets.tsx` (galaxy view to add) |
| 07 Recon | `/recon` | `pages/Recon.tsx`, `AddressSpaceMap` |
| 08/09 Scanning | `/scans` | `ScanChamber`, `ScanRadar`, `ScanPipeline`, `PipelineHero` |
| 10/11 AI Analysis | `/analyst` | `AttackScenario`, `CiaTriangleGauge`, `pages/Analyst.tsx` |
| 12 Activity | `/activity` | `CausalityGraph`, `ActivityTimeline` |
| 13/14 Settings | `/settings` | `ServiceOrbit`, `pages/settings/ScannerSettings.tsx` |
| Shell | all | `app/Sidebar.tsx`, `app/TopBar.tsx`, `app/TitleBar.tsx`, `app/nav.tsx` |

Pages without a reference (Dashboard, Attack Surface, Remediation, PDF Scanner, Tools): **do not change** except shared shell/panel styling.

## 10. Demo-workspace dataset
The references' numbers must be reproducible in the **demo workspace only** (`src/demo/mock/*`): 36 assets, 23 open findings (2 crit / 4 high / 6 med / 11 low), 2 running scans (SC-0142 on web-01 + api-02), 12 remediations, RP-0010 draft, RC-0088 recon. The Terrain reference shows 148 findings — that conflicts with 23; keep the demo dataset at **23** and let Terrain render whatever the dataset holds. Report this conflict rather than faking two datasets.
