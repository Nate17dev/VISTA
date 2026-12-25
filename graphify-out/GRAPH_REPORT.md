# Graph Report - VISTA_Core_Model_Final  (2026-12-25)

## Corpus Check
- 300 files · ~287,273 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3565 nodes · 10362 edges · 142 communities (128 shown, 14 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 381 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2e35530e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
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
- diagnose
- harness.py
- Recon.tsx
- ai/service.py
- types.ts
- pdf_report.py
- nim_client.py
- re
- backend.ts
- ops/service.py
- test_pdf_scanner.py
- start_template_update
- Assets.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- re
- adapter.ts
- test_discovery.py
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
- registry.py
- pdf-scanner.mjs
- surface.ts
- record
- test_recon.py
- reports.py
- test_kev.py
- _execute
- App.tsx
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- package.json
- targets.py
- priority.ts
- AssetGalaxy.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_nuclei.py
- Asset
- Reports.tsx
- journey.mjs
- scanning/settings.py
- pdf.py
- scripts
- json
- Analyst.tsx
- ReportSchedule
- Scheduled scans: design
- test_security.py
- compilerOptions
- console-logic.test.ts
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- ops.py
- PDF Security Scanner — Implementation & Test Report
- reporting/schedules.py
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- session.tsx
- cn
- SurfaceStack.tsx
- PriorityWheel.tsx
- VISTA — Environment Report
- ReasoningLayers.tsx
- options.py
- test_epss.py
- test_registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- test_report_schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- builder.py
- get
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- AssetCity.tsx
- scanning/schedules.py
- assets_import.py
- parse_stats
- pytest
- test_scan_delta.py
- Event
- Finding
- app/__init__.py
- VISTA — Initial Architecture Audit
- cn
- ai/settings.py
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- prettier@^3.9.8
- conftest.py
- test_api.py
- main.tsx
- @types/node@^22.7.4
- build_plan
- formats.py
- allowScripts
- VISTA-Review-Runbook.md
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (142 total, 14 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.10
Nodes (19): evaluate(), model_predict(), classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), load_dataset() (+11 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Sidebar.tsx"
Cohesion: 0.09
Nodes (46): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+38 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.14
Nodes (17): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), test_command_asks_for_json_stats() (+9 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.07
Nodes (66): useFinding(), useFindingRemediation(), EngineModel, cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), FindingFilter (+58 more)

### Community 6 - "bridge.ts"
Cohesion: 0.10
Nodes (24): TitleBar(), WindowButton(), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+16 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "TerrainView.tsx"
Cohesion: 0.24
Nodes (15): RingGauge(), tint(), FilterChip(), Gauge(), jitter(), PLOT, px(), py() (+7 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "diagnose"
Cohesion: 0.15
Nodes (15): _check(), _clean(), detect_all(), detect_nmap(), detect_nuclei(), diagnose(), last_diagnostics(), parse_nmap_version() (+7 more)

### Community 12 - "harness.py"
Cohesion: 0.10
Nodes (14): Analysis, RemediationPlan, Step, _Strict, _string_list(), severity_band(), build_finding(), predicted_band() (+6 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.11
Nodes (34): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor() (+26 more)

### Community 14 - "ai/service.py"
Cohesion: 0.15
Nodes (10): chat_system_prompt(), BadModelOutput, extract_json(), parse(), analyze_finding(), _call_structured(), chat(), propose_remediation() (+2 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (58): modeListeners, StartScanInput, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS, ChatReply (+50 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.16
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.11
Nodes (17): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), clean_chat_messages(), test_connection() (+9 more)

### Community 18 - "re"
Cohesion: 0.13
Nodes (18): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+10 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "ops/service.py"
Cohesion: 0.12
Nodes (21): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+13 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.12
Nodes (25): build_pdf(), finding_ids(), stream_obj(), test_api_csv_export_neutralizes_formulas(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete() (+17 more)

### Community 22 - "start_template_update"
Cohesion: 0.17
Nodes (12): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+4 more)

### Community 23 - "Assets.tsx"
Cohesion: 0.06
Nodes (62): ACTIVITY_POLL_MS, useActivity(), at(), EXTRA_NAV, NAV, NAV_ITEMS, NavGroup, navGroupFor() (+54 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (34): database_info(), _asset_lookup(), cancel_job(), cancel_scan(), _previous_scan(), scan_delta(), start_scan(), _summary() (+26 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (18): _texts(), validate_plan(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+10 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (43): start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download(), scan(), test_manual_scans_are_unchanged(), test_bad_finding_queries_are_rejected() (+35 more)

### Community 28 - "re"
Cohesion: 0.14
Nodes (17): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+9 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (29): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+21 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.07
Nodes (29): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+21 more)

### Community 31 - "useSession"
Cohesion: 0.08
Nodes (98): useLogs(), useScannerSettings(), useSecuritySettings(), useSession(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph() (+90 more)

### Community 32 - "Finding"
Cohesion: 0.20
Nodes (13): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+5 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (19): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+11 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (20): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+12 more)

### Community 36 - "Vulnerabilities.tsx"
Cohesion: 0.17
Nodes (23): Ranked, Remediation, AssetView(), FindingPanel(), Reason, whyItRanks(), FindingsTable(), QueueRow() (+15 more)

### Community 37 - "time"
Cohesion: 0.06
Nodes (32): tools_health(), _upsert_tool_status(), ToolStatus, forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+24 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.08
Nodes (26): ReconSweep, cancel(), check_range(), discovered(), _end(), excluded(), _fail(), _list_path() (+18 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "adapter.ts"
Cohesion: 0.09
Nodes (25): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+17 more)

### Community 42 - "Settings.tsx"
Cohesion: 0.07
Nodes (26): useDatabase(), useSummary(), useTools(), paths, EMPTY, entries, Entry, listeners (+18 more)

### Community 43 - "registry.py"
Cohesion: 0.11
Nodes (26): _browser_paths(), browser_version(), _bundled_driver(), detect_ajax(), detect_java(), detect_zap(), driver_version(), _env_path() (+18 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "surface.ts"
Cohesion: 0.23
Nodes (11): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+3 more)

### Community 46 - "record"
Cohesion: 0.10
Nodes (23): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+15 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (32): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+24 more)

### Community 48 - "reports.py"
Cohesion: 0.43
Nodes (5): download_report(), _format(), generate_report(), _path(), report_exported()

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (31): is_running(), worker(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+23 more)

### Community 50 - "_execute"
Cohesion: 0.09
Nodes (15): Diagnosis, _execute(), FindingSink, _store(), _temp_path(), unresponsive_hosts(), build_command(), log_tail() (+7 more)

### Community 51 - "App.tsx"
Cohesion: 0.12
Nodes (28): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+20 more)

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
Cohesion: 0.08
Nodes (24): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1 (+16 more)

### Community 56 - "package.json"
Cohesion: 0.12
Nodes (18): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, postcss@^8.4.47, recharts@^2.12.7, tsx@^4.23.15, license (+10 more)

### Community 57 - "targets.py"
Cohesion: 0.08
Nodes (28): _job_spec(), _lab_target(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port() (+20 more)

### Community 58 - "priority.ts"
Cohesion: 0.21
Nodes (14): toRows(), clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank() (+6 more)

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
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "test_nuclei.py"
Cohesion: 0.12
Nodes (16): dedupe(), _dict(), parse_line(), parse_output(), ParseStats, _event(), templates(), test_bad_lines_are_skipped_and_counted() (+8 more)

### Community 64 - "Asset"
Cohesion: 0.10
Nodes (13): Asset, _duration(), _iso(), _json_list(), ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing() (+5 more)

### Community 65 - "Reports.tsx"
Cohesion: 0.13
Nodes (25): useReportSchedules(), ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, emptyCounts(), severityCounts() (+17 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "scanning/settings.py"
Cohesion: 0.17
Nodes (13): put_scanner_settings(), put_security_settings(), _quarantine_folders(), invalidate(), _file(), _int(), load(), _merge() (+5 more)

### Community 68 - "pdf.py"
Cohesion: 0.14
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (34): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once() (+26 more)

### Community 71 - "Analyst.tsx"
Cohesion: 0.19
Nodes (22): Assistant(), Message, RobotFace(), SUGGESTIONS, useAnalysis(), AiProviderName(), inline(), RichText() (+14 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "Scheduled scans: design"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 74 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "console-logic.test.ts"
Cohesion: 0.16
Nodes (10): peek(), urlOnHost(), Call, calls, reply, asset(), finding(), job() (+2 more)

### Community 77 - "migrations.py"
Cohesion: 0.09
Nodes (23): _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+15 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.16
Nodes (24): firstWords(), scenarioSteps(), AXES, CiaTriangleGauge(), CiaValues, parseCiaFromVector(), point(), V2_SCALE (+16 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "ops.py"
Cohesion: 0.17
Nodes (14): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+6 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "reporting/schedules.py"
Cohesion: 0.17
Nodes (10): choices(), is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due() (+2 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.16
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "session.tsx"
Cohesion: 0.18
Nodes (16): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+8 more)

### Community 89 - "cn"
Cohesion: 0.06
Nodes (87): useScanDelta(), useScanFindings(), useScanSchedules(), CommandConsole(), DemoNote(), HudFrame(), byReported(), CARD (+79 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.17
Nodes (14): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+6 more)

### Community 91 - "PriorityWheel.tsx"
Cohesion: 0.20
Nodes (14): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "ReasoningLayers.tsx"
Cohesion: 0.18
Nodes (15): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt(), geometry(), LETTER (+7 more)

### Community 94 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 95 - "test_epss.py"
Cohesion: 0.08
Nodes (33): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+25 more)

### Community 96 - "test_registry.py"
Cohesion: 0.07
Nodes (35): detect_nikto(), detect_perl(), _file_readable(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version() (+27 more)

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

### Community 101 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "builder.py"
Cohesion: 0.19
Nodes (7): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 105 - "get"
Cohesion: 0.09
Nodes (26): build_component_report(), summary(), BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings() (+18 more)

### Community 111 - "AssetCity.tsx"
Cohesion: 0.33
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade(), Asset

### Community 112 - "scanning/schedules.py"
Cohesion: 0.07
Nodes (50): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+42 more)

### Community 113 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "pytest"
Cohesion: 0.10
Nodes (21): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+13 more)

### Community 117 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 118 - "Event"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 119 - "Finding"
Cohesion: 0.15
Nodes (18): _run_verification(), Finding, ParsedFinding, build_command(), exposure_findings(), parse_ports(), ToolFailed, _available() (+10 more)

### Community 121 - "app/__init__.py"
Cohesion: 0.07
Nodes (22): list_events(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging() (+14 more)

### Community 122 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 124 - "cn"
Cohesion: 0.06
Nodes (56): framer-motion, lucide-react, react, react-dom, react-router-dom, PipelineHero(), STAGES, SecurityScore() (+48 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.18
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

### Community 131 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 133 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "formats.py"
Cohesion: 0.20
Nodes (8): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), render(), included()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 144 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

### Community 147 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.380) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Settings.tsx`, `Remediation.tsx`?**
  _High betweenness centrality (0.379) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `app/__init__.py`, `ops.py`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Should `Sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09437386569872959 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._