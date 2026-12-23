# Graph Report - VISTA_Core_Model_Final  (2026-12-23)

## Corpus Check
- 293 files · ~284,335 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3516 nodes · 10229 edges · 145 communities (130 shown, 15 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 379 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c4633dcd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- Sidebar.tsx
- test_nuclei.py
- record
- Remediation.tsx
- bridge.ts
- nuclei.py
- test_soft404.py
- TerrainView.tsx
- VISTA — Security model
- registry.py
- Scans.tsx
- Recon.tsx
- ai/service.py
- types.ts
- pdf_report.py
- nim_client.py
- ScanningView.tsx
- backend.ts
- ops/service.py
- test_pdf_scanner.py
- start_template_update
- Activity.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- re
- adapter.ts
- discovery.py
- useSession
- Finding
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- Vulnerabilities.tsx
- time
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- adapter.ts
- Settings.tsx
- detect_ajax
- pdf-scanner.mjs
- surface.ts
- api/recon.py
- test_recon.py
- reports.py
- test_kev.py
- scans.py
- App.tsx
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- package.json
- scanning/settings.py
- priority.ts
- AssetGalaxy.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_scan_schedules.py
- Asset
- Reports.tsx
- journey.mjs
- load
- VISTA — Architecture
- scripts
- json
- Dashboard.tsx
- reporting/schedules.py
- prepare
- test_security.py
- compilerOptions
- _iso
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- same_origin
- PDF Security Scanner — Implementation & Test Report
- prepare
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- soft404.py
- ScanningView.tsx
- SurfaceStack.tsx
- parse_target
- VISTA — Environment Report
- ReasoningLayers.tsx
- options.py
- test_epss.py
- test_registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- mock/recon.ts
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- builder.py
- get
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- AssetCity.tsx
- scanning/schedules.py
- ServiceOrbit.tsx
- nuclei_candidates
- pytest
- models.py
- Event
- Finding
- app/__init__.py
- VISTA — Initial Architecture Audit
- cn
- ai/settings.py
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- CiaTriangleGauge.tsx
- FakeScanners
- test_api.py
- main.tsx
- CatchAll
- AttackScenario.tsx
- parse_robots
- build_plan
- formats.py
- allowScripts
- VISTA-Review-Runbook.md
- Badge.tsx
- author
- lib/recon.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 84 edges
3. `react` - 79 edges
4. `SkeletonRows()` - 73 edges
5. `useSession()` - 72 edges
6. `start_scan()` - 63 edges
7. `wait_for_scan()` - 61 edges
8. `Scan` - 58 edges
9. `errorMessage()` - 54 edges
10. `invalidate()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`

## Communities (145 total, 15 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.22
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (46): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd(), Result (+38 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.10
Nodes (23): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+15 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.12
Nodes (40): useAiConfig(), useAnalysis(), useFinding(), useFindingRemediation(), AiProviderName(), useAiProviderLabel(), cveUrl(), cweUrl() (+32 more)

### Community 6 - "bridge.ts"
Cohesion: 0.13
Nodes (17): SessionState, TitleBar(), WindowButton(), analyzePdf(), DataMode, request(), AppInfo, BackendResult (+9 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.28
Nodes (8): check(), Result, finding(), test_a_site_that_returns_404_for_unknown_paths_keeps_everything(), test_catch_all_hits_are_dropped_and_real_paths_kept(), test_only_the_targets_own_origin_is_fetched(), test_request_budget_keeps_the_rest_unchecked(), test_unreachable_target_keeps_every_finding()

### Community 9 - "TerrainView.tsx"
Cohesion: 0.17
Nodes (21): ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), tint(), SENSITIVE_PORTS, isExposed(), METRICS, vectorMetrics() (+13 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "registry.py"
Cohesion: 0.11
Nodes (28): browser_version(), _check(), _clean(), detect_all(), detect_java(), detect_nmap(), detect_nuclei(), detect_zap() (+20 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.14
Nodes (26): CommandConsole(), ScanPipeline(), STATE_STYLE, StateIcon(), SeverityStrip(), ACCENT_HEX, AI_HEX, bytes() (+18 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.15
Nodes (26): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort(), isWebPort() (+18 more)

### Community 14 - "ai/service.py"
Cohesion: 0.10
Nodes (14): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+6 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (57): modeListeners, StartScanInput, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+49 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.10
Nodes (16): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), clean_chat_messages(), test_connection() (+8 more)

### Community 18 - "ScanningView.tsx"
Cohesion: 0.10
Nodes (40): band(), DemoNote(), RingGauge(), formatClock(), jobDetail(), pipelineSteps(), AssetsPage(), CityDetail() (+32 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "ops/service.py"
Cohesion: 0.07
Nodes (36): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit() (+28 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "start_template_update"
Cohesion: 0.21
Nodes (10): start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update() (+2 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (18): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+10 more)

### Community 25 - "jobs.py"
Cohesion: 0.07
Nodes (29): Diagnosis, ParsedFinding, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute(), _finalize() (+21 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (18): _texts(), validate_plan(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+10 more)

### Community 27 - "start_scan"
Cohesion: 0.05
Nodes (53): severity_band(), start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_severity_bands(), jobs_findings() (+45 more)

### Community 28 - "re"
Cohesion: 0.07
Nodes (33): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), on_stderr() (+25 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (28): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+20 more)

### Community 30 - "discovery.py"
Cohesion: 0.12
Nodes (11): discover(), Discovery, _get(), _NoRedirect, openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds(), parse_sitemap() (+3 more)

### Community 31 - "useSession"
Cohesion: 0.09
Nodes (82): useScanSchedules(), useSecuritySettings(), LoginScreen(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR (+74 more)

### Community 32 - "Finding"
Cohesion: 0.11
Nodes (24): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+16 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (21): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+13 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.11
Nodes (21): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+13 more)

### Community 36 - "Vulnerabilities.tsx"
Cohesion: 0.16
Nodes (26): SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, Remediation, AssetView(), FindingPanel(), Reason (+18 more)

### Community 37 - "time"
Cohesion: 0.07
Nodes (27): _wait_for_zap(), active_keys(), forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options() (+19 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.12
Nodes (23): ReconHost, ReconSweep, utcnow(), cancel(), create(), discovered(), _end(), excluded() (+15 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "adapter.ts"
Cohesion: 0.12
Nodes (19): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), demoCounts, demoRequest() (+11 more)

### Community 42 - "Settings.tsx"
Cohesion: 0.11
Nodes (11): AIProviderId, Form, HEALTH, Preferences(), SafetyPanel(), scannerReady(), ScannersPanel(), SectionId (+3 more)

### Community 43 - "detect_ajax"
Cohesion: 0.13
Nodes (15): _browser_paths(), detect_ajax(), _env_path(), _existing(), _is_git_perl(), _major(), nmap_candidates(), perl_candidates() (+7 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "surface.ts"
Cohesion: 0.21
Nodes (12): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+4 more)

### Community 46 - "api/recon.py"
Cohesion: 0.24
Nodes (11): cancel_sweep(), create_range(), get_range(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+3 more)

### Community 47 - "test_recon.py"
Cohesion: 0.15
Nodes (27): parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage(), start_sweep() (+19 more)

### Community 48 - "reports.py"
Cohesion: 0.21
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (31): get_kev_status(), is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+23 more)

### Community 50 - "scans.py"
Cohesion: 0.24
Nodes (5): cancel_job(), cancel_scan(), _previous_scan(), scan_delta(), _summary()

### Community 51 - "App.tsx"
Cohesion: 0.17
Nodes (20): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, shouldBoot(), PdfScannerPage (+12 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 55 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1 (+15 more)

### Community 56 - "package.json"
Cohesion: 0.11
Nodes (17): description, cross-env@^7.0.3, postcss@^8.4.47, prettier@^3.9.8, tsx@^4.23.15, @vitejs/plugin-react@^4.3.2, license, main (+9 more)

### Community 57 - "scanning/settings.py"
Cohesion: 0.07
Nodes (23): _asset_lookup(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), _file(), _int() (+15 more)

### Community 58 - "priority.ts"
Cohesion: 0.12
Nodes (22): toRows(), clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank() (+14 more)

### Community 59 - "AssetGalaxy.tsx"
Cohesion: 0.12
Nodes (23): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+15 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 64 - "Asset"
Cohesion: 0.12
Nodes (15): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+7 more)

### Community 65 - "Reports.tsx"
Cohesion: 0.07
Nodes (51): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), useActivity(), useAdaptivePoll(), useAssets(), useDatabase() (+43 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "load"
Cohesion: 0.14
Nodes (11): put_scanner_settings(), _quarantine_folders(), detect_perl(), invalidate(), parse_perl_version(), load(), _merge(), cfg() (+3 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.05
Nodes (36): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post() (+28 more)

### Community 71 - "Dashboard.tsx"
Cohesion: 0.10
Nodes (67): isFinishedScan(), useCurrentFindings(), useFindings(), HudFrame(), paths, pipelineFor(), rank(), FindingsWorkspace() (+59 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.09
Nodes (32): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+24 more)

### Community 73 - "prepare"
Cohesion: 0.08
Nodes (20): start_scan(), create_session(), _job_spec(), prepare(), start(), SubmissionError, Target, target_url() (+12 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "_iso"
Cohesion: 0.19
Nodes (3): _duration(), _iso(), _json_list()

### Community 77 - "migrations.py"
Cohesion: 0.12
Nodes (19): _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+11 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (16): firstWords(), scenarioSteps(), parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+8 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "same_origin"
Cohesion: 0.18
Nodes (8): nuclei_bases(), origin_of(), same_origin(), nikto_origin(), test_default_ports_are_one_origin(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_unsafe_or_foreign_urls_are_refused(), test_nikto_origin()

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "prepare"
Cohesion: 0.12
Nodes (13): check_range(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+5 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.18
Nodes (5): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "soft404.py"
Cohesion: 0.23
Nodes (5): _probe_path(), same_page(), _shape(), test_a_catch_all_page_with_a_changing_nonce_still_matches(), test_probe_has_the_same_folder_extension_and_slash()

### Community 89 - "ScanningView.tsx"
Cohesion: 0.11
Nodes (33): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+25 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.20
Nodes (12): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+4 more)

### Community 91 - "parse_target"
Cohesion: 0.27
Nodes (14): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 94 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (30): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+22 more)

### Community 96 - "test_registry.py"
Cohesion: 0.08
Nodes (29): detect_nikto(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), perl_env(), validate_path(), _checkout() (+21 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "VISTA — Clean-Machine First-Run Test"
Cohesion: 0.18
Nodes (10): Confirm the box is actually clean (PowerShell), If the network is cut on first run (resilience check), Known / acceptable behaviours, Pass criteria — tick each, Pre-flight already verified on the dev machine (2026-12-19), Steps, Virtual-machine run (2026-12-23) — attempted, not completed, VISTA — Clean-Machine First-Run Test (+2 more)

### Community 101 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "builder.py"
Cohesion: 0.17
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 105 - "get"
Cohesion: 0.11
Nodes (21): get_analysis(), get_sweep(), _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners() (+13 more)

### Community 111 - "AssetCity.tsx"
Cohesion: 0.33
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade(), Asset

### Community 112 - "scanning/schedules.py"
Cohesion: 0.08
Nodes (32): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+24 more)

### Community 113 - "ServiceOrbit.tsx"
Cohesion: 0.18
Nodes (13): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+5 more)

### Community 114 - "nuclei_candidates"
Cohesion: 0.29
Nodes (4): _bundled_driver(), _home(), _nikto_roots(), nuclei_candidates()

### Community 115 - "pytest"
Cohesion: 0.12
Nodes (16): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+8 more)

### Community 117 - "models.py"
Cohesion: 0.11
Nodes (13): build_component_report(), summary(), Scan, ScanJob, _uuid(), recover_interrupted(), _scan(), test_delta_classifies_new_fixed_and_unchanged() (+5 more)

### Community 118 - "Event"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 119 - "Finding"
Cohesion: 0.11
Nodes (21): _run_verification(), Finding, run_tool(), ScanCancelled, ToolFailed, _available(), _nuclei_target(), _nuclei_template() (+13 more)

### Community 121 - "app/__init__.py"
Cohesion: 0.06
Nodes (28): list_events(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging() (+20 more)

### Community 122 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 124 - "cn"
Cohesion: 0.06
Nodes (50): framer-motion, lucide-react, react, react-dom, BootScreen(), EASE, mulberry32(), NetworkField() (+42 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.16
Nodes (13): _env_defaults(), key_status(), load(), _number(), public_view(), save(), _settings_file(), SettingsError (+5 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 129 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 130 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 133 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 135 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 143 - "Badge.tsx"
Cohesion: 0.07
Nodes (32): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, FindingSeed, Tier (+24 more)

### Community 144 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

### Community 147 - "lib/recon.ts"
Cohesion: 0.19
Nodes (14): assetFor(), Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr() (+6 more)

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.414) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11375661375661375 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `Reports.tsx`, `intel.py`, `Dashboard.tsx`?**
  _High betweenness centrality (0.413) - this node is a cross-community bridge._
- **Should `Sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06779661016949153 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`, `ops/service.py`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10160427807486631 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.11428571428571428 - nodes in this community are weakly interconnected._