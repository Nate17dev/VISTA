# UI Implementation Matrix

Maps every one of the 14 reference images to a VISTA page, the React component(s) it needs, its real data
source, and status. Status values: `planned`, `in_progress`, `implemented`, `deferred` (with a reason — never
silently dropped). This file is updated as Phase 2/3 proceeds; see `UI_VISUAL_QA_REPORT.md` for the
screenshot evidence behind each `implemented` row.

| # | Reference image(s) | VISTA page | New/changed component | Data source (real) | Status |
|---|---|---|---|---|---|
| 1 | `Activity.jpeg` | Activity (`pages/Activity.tsx`) | `CausalityGraph.tsx` (new) | `GET /api/activity` (`Event.ref_id`/`ref_type` grouping) | implemented |
| 2 | `Assest.jpeg` | Assets (`pages/Assets.tsx`) | `AssetSkyline.tsx` (new, 2D skyline SVG) | `GET /api/assets`, `/api/findings` (current, for risk/severity) | implemented |
| 3 | `vista-preview-06-assets.png` | Assets (`pages/Assets.tsx`) | Folded into `AssetSkyline.tsx` as a "Galaxy" (group by inferred role) toggle; no dependency edges (VISTA has no flow data) | same as #2 | implemented |
| 4 | `Scanning.jpeg` | Scan Center (`pages/Scans.tsx`) | `ScanRadar.tsx` (new), on the live-scan card and scan detail | `Scan.jobs[]` (`progress`, `findings_count`, `status`) via `useScans`/live polling | implemented |
| 5 | `scanning 02.jpeg` | Scan Center (`pages/Scans.tsx`) | Concept folded into `ScanRadar.tsx` (its "state not a timer" rule applied; chamber/beam visual not separately built) | same as #4 | deferred — radar (#4) chosen as the single live-scan visualization; building both would duplicate one data story in two bespoke renderers for no added real information |
| 6 | `Vulnerabilities.jpeg` | Vulnerabilities (`pages/Vulnerabilities.tsx`) | `VulnerabilityTerrain.tsx` (new, `recharts` `ScatterChart`) | `useCurrentFindings`/`useFindings` (cvss_score, environment, verify_status) | implemented |
| 7 | `vista-preview-07-vulnerabilities_1.png` | Vulnerabilities (`pages/Vulnerabilities.tsx`) | `PriorityWheel.tsx` (new, hand-rolled SVG radial bars) | same as #6, ranked via existing `lib/priority.ts` | implemented |
| 8 | `AI analysis.jpeg` | AI Analyst (`pages/Analyst.tsx`) | `CiaTriangleGauge.tsx` + `EvidenceLedger.tsx` (scanner fact vs AI inference badges) in `AnalysisBody`; full 3-layer stack diagram **not** built (see #9) | `Analysis.analysis` (`evidence_facts`, `evidence_conclusive`, stored CVSS vector C/I/A) | implemented (triangle + ledger; only visible with a real AI analysis — the sample workspace has none); stack diagram deferred into #9's decision |
| 9 | `AI analysi.jpeg` | AI Analyst (`pages/Analyst.tsx`) | `AttackChain.tsx` (new) — **requires a backend schema change**: `ai/schemas.py Analysis` gains an optional `attack_steps: list[{title, detail, evidence_ref, inferred: bool}]`; prompt updated to ask for it when applicable | NVIDIA NIM response, schema-validated like every other AI field; renders only when the model actually returns steps — never a fixed 4-step placeholder | deferred — real schema/prompt change with its own tests, scoped as a follow-up so it isn't rushed into the same pass as pure frontend work |
| 10 | `Settings.jpeg` | Settings → AI provider (`pages/Settings.tsx`) | `ServiceOrbit.tsx` (new); renders even when the AI config can't load | `GET /api/scanners` (scanner health), backend bridge state, `GET /api/ai/config`, session data mode (demo-isolation node) | implemented |
| 11 | `vista-preview-03-settings.png` | same as #10 | same component | same | implemented (treated as one reference with #10) |
| 12 | `vista-premium-08-reports-v3.png` | Reports (`pages/Reports.tsx`) | `SeverityDonut.tsx` (new, `recharts` nested `PieChart`; inner ring = target) | the selected scan's findings (severity counts per target) | implemented |
| 13 | `vista-preview-08-reports_1.png` | Reports (`pages/Reports.tsx`) | — | — | deferred — bespoke multi-card exploded-deck layout; the donut (#12) already visualizes the report, see analysis doc #13 for the full reasoning |
| 14 | `vista-preview-05-reconnaissance.png` | **New page**: Reconnaissance (`pages/Recon.tsx`, `/recon`) | `AddressSpaceMap.tsx` (isometric Hilbert-curve block map), `lib/recon.ts`; backend `scanning/recon.py`, `api/recon.py`, models `ReconRange`/`ReconSweep`/`ReconHost` | `/api/recon/*`: operator-registered IPv4 ranges with their own recorded authorization; 4-stage nmap sweeps (-sn, -sT, -sV, opt-in -O) gated by the same lab-target policy as scans | implemented — 45 backend tests (`tests/test_recon.py`) + a real-nmap Electron E2E (`tests/e2e/recon.mjs`, loopback only). Minimap from the reference not built: the main map already shows the whole range (≤256 blocks) |

## QA status

Column added once a row reaches `implemented`: screenshot taken, compared against the reference, defects
logged and fixed, re-screenshotted. Tracked per-row in `UI_VISUAL_QA_REPORT.md`, not duplicated here.

## Why four rows are `deferred` rather than built now

Per the brief's own Phase 3 instruction ("review until all 14 references have been reviewed and their
applicable concepts implemented **or documented as deliberately deferred**"), each deferred row above is
deferred for a stated, concrete reason — never because it was skipped:

- **#5** (scan chamber) — true duplicate of #4's data story; building it too would be decoration, not new
  capability.
- **#9's backend half** (structured attack-chain steps) — needs an AI schema/prompt change with its own
  tests; shipping it inside the same pass as pure frontend restyling risks an under-tested AI-facing change.
- **#13** (exploded report deck) — materially larger bespoke layout than the donut, which already satisfies
  "visualize the report" from real data.
- **#14** (Reconnaissance) — an entirely new backend feature (range-level discovery + range-level
  authorization), not a UI task. Building it against invented host data would contradict this project's own
  "every finding/asset shown must be real" rule.
