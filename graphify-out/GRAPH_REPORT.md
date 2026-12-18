# Graph Report - VISTA_Core_Model_Final  (2026-12-18)

## Corpus Check
- 292 files · ~283,217 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .csv 5, (none) 3, .pptx 2)

## Summary
- 3488 nodes · 10230 edges · 151 communities (138 shown, 13 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 381 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `70f79aed`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- Sidebar.tsx
- test_nuclei.py
- record
- Remediation.tsx
- session.tsx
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
- parse_output
- time
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- adapter.ts
- test_pdf_scanner.py
- test_zap.py
- pdf-scanner.mjs
- surface.ts
- prompts.py
- test_recon.py
- reports.py
- test_kev.py
- Scan
- App.tsx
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
- Reports.tsx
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
- ops.py
- PDF Security Scanner — Implementation & Test Report
- prepare
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- parse_stats
- ScanningView.tsx
- SurfaceStack.tsx
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- ScanSchedule
- test_epss.py
- test_registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- scheduling.py
- mock/recon.ts
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- builder.py
- get
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- normalize_target
- scanning/schedules.py
- ServiceOrbit.tsx
- _job_spec
- pytest
- models.py
- Event
- re
- conftest.py
- test_assets.py
- format.ts
- ai/settings.py
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- targets.py
- VISTA — Backend API
- test_api.py
- main.tsx
- VISTA
- VISTA — Setup, configuration and troubleshooting
- query.ts
- build_plan
- formats.py
- allowScripts
- VISTA-Review-Runbook.md
- upgrade
- Severity
- author
- worker
- build_command
- VISTA — Frontend Integration Map
- fetch
- _Site
- NetworkField.tsx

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
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py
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

## Communities (151 total, 13 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.13
Nodes (16): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+8 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (68): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan() (+60 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.09
Nodes (25): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag() (+17 more)

### Community 4 - "record"
Cohesion: 0.14
Nodes (18): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+10 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.12
Nodes (41): useAnalysis(), useFinding(), useFindingRemediation(), AiProviderName(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails() (+33 more)

### Community 6 - "session.tsx"
Cohesion: 0.09
Nodes (30): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+22 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "TerrainView.tsx"
Cohesion: 0.14
Nodes (24): ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, tint(), Ranked, SENSITIVE_PORTS, Finding, FindingPanel(), Reason (+16 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "registry.py"
Cohesion: 0.07
Nodes (46): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+38 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.08
Nodes (40): ScanPipeline(), STATE_STYLE, StateIcon(), SeverityStrip(), Icon(), NODE, SAY, StageTrack() (+32 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.10
Nodes (38): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block (+30 more)

### Community 14 - "ai/service.py"
Cohesion: 0.09
Nodes (15): _texts(), validate_plan(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step (+7 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (57): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+49 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.11
Nodes (16): AIError, available_models(), chat(), _pick_fallback_model(), _raise_for_status(), test_connection(), _ai_error(), chat() (+8 more)

### Community 18 - "models.py"
Cohesion: 0.13
Nodes (12): list_events(), build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), require_api_token() (+4 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "ops/service.py"
Cohesion: 0.10
Nodes (21): Config, configure_logging(), ToolHealthCheck, _dir_status(), effective_state(), environment(), latest(), _memory() (+13 more)

### Community 21 - "re"
Cohesion: 0.12
Nodes (18): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+10 more)

### Community 22 - "start_template_update"
Cohesion: 0.10
Nodes (19): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+11 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.13
Nodes (19): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+11 more)

### Community 25 - "jobs.py"
Cohesion: 0.08
Nodes (25): database_info(), Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute() (+17 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (13): Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+5 more)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (30): start_scan(), wait_for_scan(), jobs_findings(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(), test_unsafe_or_foreign_urls_are_refused() (+22 more)

### Community 28 - "re"
Cohesion: 0.14
Nodes (17): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+9 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (32): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+24 more)

### Community 30 - "discovery.py"
Cohesion: 0.09
Nodes (21): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+13 more)

### Community 31 - "useSession"
Cohesion: 0.07
Nodes (109): useDatabase(), useSecuritySettings(), LoginScreen(), useSession(), CommandConsole(), HealthOrb(), StatusIndicator(), api (+101 more)

### Community 32 - "PriorityWheel.tsx"
Cohesion: 0.36
Nodes (9): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+1 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (20): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time(), parse_cvd_header() (+12 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (23): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+15 more)

### Community 36 - "parse_output"
Cohesion: 0.29
Nodes (4): parse_output(), ParseStats, test_bad_lines_are_skipped_and_counted(), test_empty_output_parses_to_nothing()

### Community 37 - "time"
Cohesion: 0.08
Nodes (24): active_keys(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run(), get_cached() (+16 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.12
Nodes (24): cancel_sweep(), ReconHost, ReconSweep, utcnow(), cancel(), create(), discovered(), _end() (+16 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "adapter.ts"
Cohesion: 0.20
Nodes (12): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, DEMO_SCANS (+4 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (24): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_clean_pdf_scores_clean() (+16 more)

### Community 43 - "test_zap.py"
Cohesion: 0.11
Nodes (22): parse_report(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized(), test_fingerprint_is_stable_across_instance_order(), test_html_is_reduced_to_text_and_solution_kept(), test_invalid_options() (+14 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "surface.ts"
Cohesion: 0.13
Nodes (23): clamp(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor, KEV_DELTA (+15 more)

### Community 46 - "prompts.py"
Cohesion: 0.28
Nodes (6): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), chat(), workspace_summary()

### Community 47 - "test_recon.py"
Cohesion: 0.15
Nodes (27): parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage(), start_sweep() (+19 more)

### Community 48 - "reports.py"
Cohesion: 0.13
Nodes (13): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render() (+5 more)

### Community 49 - "test_kev.py"
Cohesion: 0.11
Nodes (28): get_kev_status(), is_running(), home(), invalidate(), _load(), lookup(), matches(), parse() (+20 more)

### Community 50 - "Scan"
Cohesion: 0.12
Nodes (13): _known_hosts(), _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), _previous_scan(), scan_delta() (+5 more)

### Community 51 - "App.tsx"
Cohesion: 0.17
Nodes (21): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), shouldBoot() (+13 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (16): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+8 more)

### Community 55 - "devDependencies"
Cohesion: 0.06
Nodes (41): description, devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0 (+33 more)

### Community 56 - "reporting/schedules.py"
Cohesion: 0.18
Nodes (10): is_due(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug(), start() (+2 more)

### Community 57 - "assets_import.py"
Cohesion: 0.27
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 58 - "console-logic.test.ts"
Cohesion: 0.10
Nodes (23): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+15 more)

### Community 59 - "AssetGalaxy.tsx"
Cohesion: 0.09
Nodes (33): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+25 more)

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

### Community 64 - "api/recon.py"
Cohesion: 0.10
Nodes (21): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+13 more)

### Community 65 - "Reports.tsx"
Cohesion: 0.17
Nodes (16): Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView(), FORMAT_TONE, historyOf(), HistoryRow (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "tools.py"
Cohesion: 0.23
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 68 - "VISTA — Architecture"
Cohesion: 0.25
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (30): FakeResponse, nim(), fake_get(), fake_post(), finding(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+22 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.09
Nodes (65): band(), DemoNote(), RingGauge(), cn(), rank(), Remediation, AssetsPage(), CityDetail() (+57 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "prepare"
Cohesion: 0.15
Nodes (12): prepare(), API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size (+4 more)

### Community 74 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "pdf.py"
Cohesion: 0.14
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.12
Nodes (31): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+23 more)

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
Cohesion: 0.14
Nodes (17): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit() (+9 more)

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
Cohesion: 0.21
Nodes (4): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (54): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+46 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.12
Nodes (22): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), ease() (+14 more)

### Community 91 - "parse_target"
Cohesion: 0.27
Nodes (14): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 94 - "ScanSchedule"
Cohesion: 0.22
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 95 - "test_epss.py"
Cohesion: 0.11
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 96 - "test_registry.py"
Cohesion: 0.06
Nodes (36): detect_nikto(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), perl_env(), validate_path(), cfg() (+28 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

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
Cohesion: 0.18
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 105 - "get"
Cohesion: 0.11
Nodes (24): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+16 more)

### Community 111 - "normalize_target"
Cohesion: 0.17
Nodes (9): run_tool(), ScanCancelled, _port(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected(), test_runner_refuses_an_unnormalized_target() (+1 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.15
Nodes (15): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+7 more)

### Community 113 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 114 - "_job_spec"
Cohesion: 0.21
Nodes (5): _job_spec(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls()

### Community 115 - "pytest"
Cohesion: 0.13
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+9 more)

### Community 117 - "models.py"
Cohesion: 0.12
Nodes (9): _duration(), _iso(), _json_list(), _uuid(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan() (+1 more)

### Community 118 - "Event"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 119 - "re"
Cohesion: 0.15
Nodes (13): ParsedFinding, build_command(), exposure_findings(), parse_ports(), ToolFailed, _available(), _nuclei_target(), _nuclei_template() (+5 more)

### Community 121 - "conftest.py"
Cohesion: 0.09
Nodes (11): _vista_home(), _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings() (+3 more)

### Community 122 - "test_assets.py"
Cohesion: 0.24
Nodes (6): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited()

### Community 124 - "format.ts"
Cohesion: 0.04
Nodes (76): framer-motion, lucide-react, react, react-dom, Assistant(), Message, RobotFace(), SUGGESTIONS (+68 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.16
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 129 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 130 - "targets.py"
Cohesion: 0.29
Nodes (3): _allowed_by_lab(), _internal(), resolve()

### Community 131 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 133 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 135 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 136 - "query.ts"
Cohesion: 0.22
Nodes (9): EMPTY, entries, Entry, listeners, load(), notify(), QueryResult, register() (+1 more)

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 142 - "upgrade"
Cohesion: 0.22
Nodes (8): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 143 - "Severity"
Cohesion: 0.28
Nodes (8): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SurfaceNode, Severity, LogLine

### Community 144 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

### Community 145 - "worker"
Cohesion: 0.33
Nodes (4): worker(), fetch(), FetchError, boom()

### Community 146 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file()

### Community 147 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 148 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 150 - "NetworkField.tsx"
Cohesion: 0.67
Nodes (3): mulberry32(), NetworkField(), Node

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.415) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.13230769230769232 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Sidebar.tsx`, `Vulnerabilities.tsx`?**
  _High betweenness centrality (0.412) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops.py`, `test_vaoc.py`, `ops/service.py`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Should `Sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07459207459207459 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09009009009009009 - nodes in this community are weakly interconnected._