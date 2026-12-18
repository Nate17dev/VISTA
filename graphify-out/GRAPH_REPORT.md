# Graph Report - VISTA_Core_Model_Final  (2026-12-18)

## Corpus Check
- 292 files · ~283,057 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .csv 5, (none) 3, .pptx 2)

## Summary
- 3485 nodes · 10225 edges · 141 communities (128 shown, 13 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 381 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25cccffe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- Sidebar.tsx
- test_nuclei.py
- record
- Remediation.tsx
- ServiceOrbit.tsx
- nuclei.py
- test_soft404.py
- reports.py
- VISTA — Security model
- registry.py
- Scans.tsx
- Recon.tsx
- ai/service.py
- types.ts
- pdf_report.py
- nim_client.py
- models.py
- backend.ts
- ops/service.py
- re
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
- PriorityWheel.tsx
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- test_nuclei.py
- time
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- adapter.ts
- test_pdf_scanner.py
- pipeline.ts
- pdf-scanner.mjs
- surface.ts
- nim_client.py
- test_recon.py
- reports.py
- test_kev.py
- build_command
- package.json
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- reporting/schedules.py
- assets_import.py
- console-logic.test.ts
- AssetGalaxy.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_scan_schedules.py
- api/recon.py
- format.ts
- journey.mjs
- tools.py
- VISTA — Architecture
- scripts
- json
- Vulnerabilities.tsx
- ReportSchedule
- prepare
- test_security.py
- compilerOptions
- pdf.py
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- ScanChamber.tsx
- PDF Security Scanner — Implementation & Test Report
- ReasoningLayers.tsx
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- parse_stats
- ScanningView.tsx
- SurfaceStack.tsx
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- AttackScenario.tsx
- test_epss.py
- test_registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- findings.ts
- mock/recon.ts
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- AssetCity.tsx
- get
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- CiaTriangleGauge.tsx
- scanning/schedules.py
- Analyst.tsx
- test_scan_delta.py
- pytest
- models.py
- Event
- _execute
- conftest.py
- react
- ai/settings.py
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA — Backend API
- main.tsx
- VISTA
- VISTA — Setup, configuration and troubleshooting
- build_plan
- formats.py
- allowScripts
- VISTA-Review-Runbook.md
- Configuration
- author
- prettier@^3.9.8
- @types/node@^22.7.4

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 89 edges
3. `react` - 79 edges
4. `SkeletonRows()` - 77 edges
5. `useSession()` - 72 edges
6. `start_scan()` - 63 edges
7. `wait_for_scan()` - 61 edges
8. `Scan` - 59 edges
9. `errorMessage()` - 54 edges
10. `invalidate()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `Why not bundle it in the installer?` --references--> `ensureLocalAi()`  [INFERRED]
  build-resources/ollama/README.md → electron/localAi.ts
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (141 total, 13 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.08
Nodes (29): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _run_verification() (+21 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Sidebar.tsx"
Cohesion: 0.05
Nodes (76): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, Assistant(), RobotFace(), CommandPalette(), Kbd(), Result (+68 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.14
Nodes (17): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), test_command_asks_for_json_stats() (+9 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.08
Nodes (57): useFindingRemediation(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), SCANNER_LABEL, EPSS_ELEVATED, EPSS_HIGH (+49 more)

### Community 6 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (21): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+13 more)

### Community 7 - "nuclei.py"
Cohesion: 0.14
Nodes (16): failures(), _is_fail(), parse_csv(), parse_json(), parse_output(), parse_text(), test_a_normal_run_reports_no_failures(), test_csv_output_both_layouts() (+8 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "reports.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "registry.py"
Cohesion: 0.07
Nodes (49): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+41 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.14
Nodes (27): CommandConsole(), HudFrame(), ScanPipeline(), STATE_STYLE, StateIcon(), SeverityStrip(), Icon(), NODE (+19 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.10
Nodes (39): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block (+31 more)

### Community 14 - "ai/service.py"
Cohesion: 0.11
Nodes (12): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+4 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (59): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+51 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.14
Nodes (11): AIError, clean_chat_messages(), test_connection(), _ai_error(), chat(), get_analysis(), get_config(), list_models() (+3 more)

### Community 18 - "models.py"
Cohesion: 0.13
Nodes (11): build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), require_api_token(), token_is_valid() (+3 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "ops/service.py"
Cohesion: 0.08
Nodes (33): _actor(), get_environment(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit(), post_clamav_update() (+25 more)

### Community 21 - "re"
Cohesion: 0.12
Nodes (17): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+9 more)

### Community 22 - "start_template_update"
Cohesion: 0.10
Nodes (19): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+11 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.07
Nodes (51): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, ACTIVITY_POLL_MS, BootScreen() (+43 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.14
Nodes (18): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+10 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (35): database_info(), cancel_job(), cancel_scan(), get_scan(), list_scans(), _previous_scan(), scan_delta(), start_scan() (+27 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+8 more)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (35): start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan(), test_bad_finding_queries_are_rejected(), test_concurrency_limit_queues_extra_jobs(), test_destination_policy_applies_to_scans() (+27 more)

### Community 28 - "re"
Cohesion: 0.14
Nodes (19): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+11 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (29): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+21 more)

### Community 30 - "discovery.py"
Cohesion: 0.06
Nodes (29): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+21 more)

### Community 31 - "useSession"
Cohesion: 0.07
Nodes (119): useDatabase(), useSecuritySettings(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR, THEME_KEY (+111 more)

### Community 32 - "PriorityWheel.tsx"
Cohesion: 0.36
Nodes (9): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+1 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.10
Nodes (25): Config, IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted() (+17 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (21): detections(), matching(), parse(), _ps_date(), _quarantine_folders(), verify(), fake_detect(), fake_result() (+13 more)

### Community 36 - "test_nuclei.py"
Cohesion: 0.12
Nodes (16): dedupe(), _dict(), parse_line(), parse_output(), ParseStats, _event(), templates(), test_bad_lines_are_skipped_and_counted() (+8 more)

### Community 37 - "time"
Cohesion: 0.08
Nodes (25): active_keys(), cancel(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run() (+17 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.10
Nodes (24): ReconHost, ReconSweep, utcnow(), cancel(), discovered(), _end(), excluded(), _fail() (+16 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "adapter.ts"
Cohesion: 0.11
Nodes (21): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), demoCounts, demoRequest() (+13 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.12
Nodes (25): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_clean_pdf_scores_clean() (+17 more)

### Community 43 - "pipeline.ts"
Cohesion: 0.21
Nodes (19): engineModels(), arcPath(), polar(), RadarScope(), RingModel, ScanRadar(), jobDetail(), jobPercent() (+11 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "surface.ts"
Cohesion: 0.15
Nodes (16): toRows(), clamp(), prioritize(), round1(), SEVERITY_ORDER, tierFor(), ATTACK_SEVERITIES, buildSurface() (+8 more)

### Community 46 - "nim_client.py"
Cohesion: 0.12
Nodes (14): available_models(), chat(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), redactor_for(), analysis_messages(), chat_system_prompt() (+6 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+25 more)

### Community 48 - "reports.py"
Cohesion: 0.21
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

### Community 49 - "test_kev.py"
Cohesion: 0.07
Nodes (43): get_epss_status(), get_kev_status(), is_running(), worker(), fetch(), FetchError, home(), invalidate() (+35 more)

### Community 50 - "build_command"
Cohesion: 0.19
Nodes (9): build_command(), NiktoOptions, OptionError, parse_options(), test_command_uses_perl_and_allowlisted_flags(), test_defaults_prefer_json_when_supported(), test_invalid_options_are_rejected(), test_ssl_modes() (+1 more)

### Community 51 - "package.json"
Cohesion: 0.12
Nodes (18): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, postcss@^8.4.47, recharts@^2.12.7, tsx@^4.23.15, license (+10 more)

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

### Community 56 - "reporting/schedules.py"
Cohesion: 0.15
Nodes (15): download(), list_schedules(), ReportSchedule, is_due(), latest_slot(), newest_scan(), next_slot(), output_dir() (+7 more)

### Community 57 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 58 - "console-logic.test.ts"
Cohesion: 0.16
Nodes (11): SEVERITY_BASE, peek(), urlOnHost(), Call, calls, reply, asset(), finding() (+3 more)

### Community 59 - "AssetGalaxy.tsx"
Cohesion: 0.11
Nodes (26): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+18 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "test_scan_schedules.py"
Cohesion: 0.24
Nodes (19): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+11 more)

### Community 64 - "api/recon.py"
Cohesion: 0.10
Nodes (24): list_events(), _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details() (+16 more)

### Community 65 - "format.ts"
Cohesion: 0.06
Nodes (67): framer-motion, react-router-dom, isFinishedScan(), useRemediations(), useScanners(), SecurityScore(), TONE, ASSET_HEX (+59 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "tools.py"
Cohesion: 0.26
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 68 - "VISTA — Architecture"
Cohesion: 0.25
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (25): FakeResponse, nim(), fake_get(), fake_post(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_cvss_metric_guidance() (+17 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.07
Nodes (69): DemoNote(), RingGauge(), ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, cn(), tint(), currentFindings(), ENVIRONMENT_DELTA (+61 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.26
Nodes (7): _actor(), create_schedule(), delete_schedule(), run_now(), update_schedule(), _when(), validate()

### Community 73 - "prepare"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "pdf.py"
Cohesion: 0.08
Nodes (19): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+11 more)

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.24
Nodes (18): firstWords(), scenarioSteps(), parseCiaFromVector(), formatClock(), Analysis, evidenceOf(), Facts(), FindingTitle() (+10 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "ScanChamber.tsx"
Cohesion: 0.27
Nodes (11): byReported(), CARD, ENGINE_TONE, EngineState, engineStatusText(), laneX(), laneY(), ORCH (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (4): redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 89 - "ScanningView.tsx"
Cohesion: 0.17
Nodes (22): findingTag(), currentStep(), EngineCard(), engineDetail(), EnginesPanel(), ipOf(), Legend(), LogLine (+14 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.17
Nodes (14): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+6 more)

### Community 91 - "parse_target"
Cohesion: 0.07
Nodes (34): _asset_lookup(), _job_spec(), check_range(), policy(), prepare(), _lab_target(), _allowed_by_lab(), check_destination() (+26 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.23
Nodes (13): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+5 more)

### Community 94 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 96 - "test_registry.py"
Cohesion: 0.06
Nodes (32): nikto_output_formats(), perl_env(), validate_path(), cfg(), _checkout(), fake_probe(), probe(), _reset_template_update() (+24 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "findings.ts"
Cohesion: 0.15
Nodes (17): EngineModel, compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack() (+9 more)

### Community 101 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "AssetCity.tsx"
Cohesion: 0.36
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, band(), shade()

### Community 105 - "get"
Cohesion: 0.09
Nodes (22): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_security_settings(), redact() (+14 more)

### Community 111 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 112 - "scanning/schedules.py"
Cohesion: 0.08
Nodes (34): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+26 more)

### Community 113 - "Analyst.tsx"
Cohesion: 0.21
Nodes (20): useAiConfig(), AiProviderName(), useAiProviderLabel(), inline(), RichText(), AnalystPage(), Briefing, Briefings() (+12 more)

### Community 114 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 115 - "pytest"
Cohesion: 0.08
Nodes (28): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+20 more)

### Community 117 - "models.py"
Cohesion: 0.18
Nodes (4): _duration(), _iso(), _json_list(), _uuid()

### Community 118 - "Event"
Cohesion: 0.12
Nodes (23): Event, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited(), test_upgrade_adds_owner_and_os_and_keeps_assets() (+15 more)

### Community 119 - "_execute"
Cohesion: 0.08
Nodes (17): _execute(), on_line(), FindingSink, _temp_path(), build_command(), exposure_findings(), parse_ports(), unresponsive_hosts() (+9 more)

### Community 121 - "conftest.py"
Cohesion: 0.06
Nodes (12): _vista_home(), _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings() (+4 more)

### Community 124 - "react"
Cohesion: 0.07
Nodes (35): lucide-react, react, react-dom, Message, SUGGESTIONS, EASE, LoginScreen(), mulberry32() (+27 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.16
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 131 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 133 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 135 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 142 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

### Community 144 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `test_kev.py`, `useSession`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.07712765957446809 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Sidebar.tsx`, `Remediation.tsx`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Should `Sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04664224664224664 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._