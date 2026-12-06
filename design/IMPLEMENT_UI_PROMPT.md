# Claude Code master prompt — implement the 14 VISTA UI references

Run this from `D:\VISTA_Core_Model_Final` in Claude Code.

```text
You are implementing VISTA's approved UI design exactly. Work in D:\VISTA_Core_Model_Final.

INPUTS (read first, in this order)
1. design/VISTA_UI_SPEC.md — the per-screen specification. It is the contract.
2. design/references/ — the 14 approved reference images (view every one).
3. design/references-1600/ — the same images at 1600x1000 for screenshot comparison.
4. The existing code: src/app/*, src/pages/*, src/components/*, src/ui/*, src/lib/*, src/demo/*, tailwind.config.cjs, src/styles.css.

NON-NEGOTIABLE RULES
- Match the references exactly: layout, panel positions and proportions, copy text, labels, chip/button text, colours, legends, visual encodings. Do not redesign, do not "improve", do not add panels that aren't drawn.
- Preserve working code. Reuse and extend existing components (PriorityWheel, VulnerabilityTerrain, AssetCity, AddressSpaceMap, ScanChamber, ScanRadar, AttackScenario, CiaTriangleGauge, CausalityGraph, ServiceOrbit, HudFrame, ui/*). Only rewrite a component when it cannot reach the reference by extension, and say why.
- Real data only. Live workspace renders backend data through the existing hooks (src/app/data.ts, src/lib/api.ts). Reference numbers exist ONLY in the demo workspace (src/demo/mock/*). Never hard-code a reference value into a live view.
- If a reference shows a field the backend does not provide (EPSS, asset owner, business criticality, audit-event caused_by, SARIF export, scheduled reports), render "—"/disabled with a tooltip in live mode and list it in the report. Do not fabricate it. Only add backend fields with a model change + tests, and ask me first before any DB migration.
- The "illustrative demo workspace · not live data" footer appears only in the demo workspace.
- AI content: observed / inferred / speculative labels must come from analysis grounding data. Remediation stays advisory. Never auto-apply changes.
- Never weaken Electron security (contextIsolation, IPC allowlist, CSP). API keys never reach the renderer.
- Never bypass or disable Windows Defender or antivirus; Nikto stays quarantined if Defender quarantines it.
- Sidebar: match the references. Remove "PDF Scanner" and "Tools" from the sidebar only; keep their routes, add them to the Command Palette, and add a "Tools & diagnostics" link in Settings → Scanners. Do not delete these pages.
- Pages with no reference (Dashboard, Attack Surface, Remediation, PDF Scanner, Tools): touch only shared shell/panel styling.

VIEW VARIANTS (two references for one page = two switchable views, both kept)
- Reports: Exploded deck (default) ↔ Flat preview (the "Flat preview" chip).
- Vulnerabilities: Priority wheel (default) ↔ Terrain (chips "Terrain | Table | By asset").
- Assets: Galaxy (default, chips "Role | Subnet | Owner | Exposure") ↔ City (chips "City | Table | By risk").
- Scanning: Scan chamber (default) ↔ Radar.
- AI Analysis: Attack scenario (default) ↔ Reasoning stack.
- Settings: one design (13 and 14 are the same).
Persist the chosen view in the URL query (existing pattern: ?view= / ?viz=).

SKILLS / TOOLS
- List installed skills/plugins first (/plugin, project and user skills). Use frontend-design and the playwright plugin if installed; if not, continue without them and say so.
- Use playwright-core (already installed) for screenshots. If you need @playwright/test, ask me before installing.

ORDER OF WORK (one page at a time; finish, verify, then move on)
0. Shell: TitleBar, Sidebar (groups, step numbers, badges, active bar, AI-provider card, user row), TopBar (breadcrumb, search with Ctrl K cap, bell, page buttons), page header + chips, panel styles. Add any colour tokens to tailwind.config.cjs instead of hard-coding hex in components.
1. Vulnerabilities (03, 04)   2. Assets (05, 06)   3. Reconnaissance (07)
4. Scanning (08, 09)          5. AI Analysis (10, 11)   6. Activity (12)
7. Reports (01, 02)           8. Settings (13/14)
Make sure the demo dataset reproduces the reference numbers (36 assets, 23 findings = 2/4/6/11, 2 running scans, 12 remediations, RP-0010, RC-0088). Keep it at 23 findings; the Terrain reference's "148" conflicts — report it, don't create a second dataset.

VISUAL QA AFTER EACH PAGE
- Start the renderer (npm run dev or vite on :5273), switch to the demo workspace, open the page at a 1600x1000 viewport, deviceScaleFactor 1.
- Save screenshots to test-results/ui/<NN-name>.png for every view.
- Compare against design/references-1600/<NN-name>.png: produce a side-by-side image and a pixel-diff image in test-results/ui/diff/. Write per-page notes: what matches, what still differs (position, size, colour, copy). Fix differences and re-shoot until only data-driven differences remain.
- Also screenshot the same page in the live workspace to confirm no demo numbers leak and empty/loading/error states look right.
- Check reduced-motion mode still renders correctly.

TESTS AFTER EACH PAGE
- npm run typecheck
- npm test           (frontend/shell tests — report the count; baseline was 178, re-verify)
- npm run test:backend (only if backend touched — baseline was 475, re-verify)
- Run the matching existing E2E script in tests/e2e/ if one covers the page.
Do not continue to the next page with failing tests. Do not delete or weaken tests to make them pass.

DELIVERABLES
- Code changes, page by page, with small reviewable commits on a new branch "ui/reference-implementation" (create it; do not commit to main; do not push).
- test-results/ui/ screenshots + diffs.
- docs: update VISTA_FRONTEND_INTEGRATION_MAP.md with new views and data sources.
- Final report, honest and specific:
  * per page: implemented / partially implemented / blocked, with remaining visual differences
  * every field shown as "—" because the backend lacks it
  * test results with real counts
  * anything you could not verify
Stop and ask me before: DB migrations, new dependencies, deleting files, or changing Electron security settings.
```
