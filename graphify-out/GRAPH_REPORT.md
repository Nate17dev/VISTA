# Graph Report - VISTA_Core_Model_Final  (2026-12-17)

## Corpus Check
- 292 files · ~282,617 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .csv 5, (none) 3, .pptx 2)

## Summary
- 3477 nodes · 10231 edges · 138 communities (126 shown, 12 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 394 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e1bd2e4e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- ReasoningLayers.tsx
- test_nuclei.py
- record
- Remediation.tsx
- targets.py
- nuclei.py
- test_soft404.py
- reports.py
- VISTA — Security model
- registry.py
- Dashboard.tsx
- Recon.tsx
- ai/service.py
- types.ts
- pdf_report.py
- nim_client.py
- app/__init__.py
- backend.ts
- ops.py
- PdfScanner.tsx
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
- pdf.py
- App.tsx
- intel.py
- test_vaoc.py
- models.py
- Reports.tsx
- scanning/recon.py
- ScanSchedule
- VISTA UI Specification — 14 approved references
- get
- test_pdf_scanner.py
- test_verification.py
- pdf-scanner.mjs
- ServiceOrbit.tsx
- Scan
- test_recon.py
- prepare
- test_kev.py
- Asset
- ops/service.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- reporting/schedules.py
- time
- Severity
- build_command
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_scan_schedules.py
- api/recon.py
- AssetSkyline.tsx
- journey.mjs
- Assets.tsx
- VISTA — Architecture
- scripts
- json
- format.ts
- ReportSchedule
- prepare
- test_security.py
- compilerOptions
- assets_import.py
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- epss.py
- PDF Security Scanner — Implementation & Test Report
- adapter.ts
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- scheduling.py
- ScanningView.tsx
- SurfaceStack.tsx
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- nim_client.py
- test_epss.py
- test_registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- test_local_setup.py
- mock/recon.ts
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- tools.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- _job_spec
- scanning/schedules.py
- Analyst.tsx
- test_discovery.py
- pytest
- _Stage
- test_assets.py
- upgrade
- parse_stats
- conftest.py
- AssetCity.tsx
- AttackScenario.tsx
- cn
- ai/settings.py
- fetch
- VISTA accuracy run 1: OWASP Juice Shop
- worker
- RangeRefused
- build_command
- FakeNmap
- run_tool
- _internal
- test_zap.py
- formats.py
- VISTA-Review-Runbook.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 89 edges
3. `react` - 79 edges
4. `SkeletonRows()` - 77 edges
5. `useSession()` - 72 edges
6. `start_scan()` - 63 edges
7. `wait_for_scan()` - 61 edges
8. `Scan` - 60 edges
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (138 total, 12 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.10
Nodes (24): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _run_verification() (+16 more)

### Community 1 - "local_setup.py"
Cohesion: 0.22
Nodes (8): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching()

### Community 2 - "ReasoningLayers.tsx"
Cohesion: 0.15
Nodes (16): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB, geometry() (+8 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.08
Nodes (29): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+21 more)

### Community 4 - "record"
Cohesion: 0.08
Nodes (30): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+22 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.06
Nodes (72): useAnalysis(), useFinding(), useFindingRemediation(), HudFrame(), ChamberTarget, cveUrl(), cweUrl(), Field() (+64 more)

### Community 6 - "targets.py"
Cohesion: 0.22
Nodes (7): _asset_lookup(), _port(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected(), test_valid_targets_normalize()

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (34): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+26 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "reports.py"
Cohesion: 0.13
Nodes (13): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render() (+5 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "registry.py"
Cohesion: 0.08
Nodes (44): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+36 more)

### Community 12 - "Dashboard.tsx"
Cohesion: 0.07
Nodes (60): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+52 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.11
Nodes (38): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor() (+30 more)

### Community 14 - "ai/service.py"
Cohesion: 0.12
Nodes (13): chat_system_prompt(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict (+5 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (57): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+49 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.16
Nodes (10): AIError, clean_chat_messages(), _ai_error(), chat(), get_analysis(), get_config(), list_models(), local_setup_run() (+2 more)

### Community 18 - "app/__init__.py"
Cohesion: 0.09
Nodes (19): build_component_report(), summary(), Config, create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging() (+11 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (43): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+35 more)

### Community 20 - "ops.py"
Cohesion: 0.16
Nodes (17): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit() (+9 more)

### Community 21 - "PdfScanner.tsx"
Cohesion: 0.07
Nodes (36): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+28 more)

### Community 22 - "start_template_update"
Cohesion: 0.10
Nodes (19): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+11 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.14
Nodes (29): ACTIVITY_POLL_MS, eventLink(), buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor() (+21 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.14
Nodes (18): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+10 more)

### Community 25 - "jobs.py"
Cohesion: 0.09
Nodes (24): database_info(), Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute() (+16 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.07
Nodes (20): _texts(), validate_plan(), list_events(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), finding(), no_verification_thread() (+12 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (43): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories() (+35 more)

### Community 28 - "re"
Cohesion: 0.11
Nodes (17): _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string(), NotAPdf (+9 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (27): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+19 more)

### Community 30 - "discovery.py"
Cohesion: 0.09
Nodes (20): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+12 more)

### Community 31 - "useSession"
Cohesion: 0.08
Nodes (114): useSecuritySettings(), useSession(), CommandConsole(), SeverityStrip(), HealthOrb(), StatusIndicator(), api, errorMessage() (+106 more)

### Community 32 - "pdf.py"
Cohesion: 0.20
Nodes (7): create_analysis(), _emit(), list_analyses(), sanitize_filename(), PdfAnalysis, test_api_csv_export_neutralizes_formulas(), test_filename_sanitization()

### Community 33 - "App.tsx"
Cohesion: 0.07
Nodes (46): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+38 more)

### Community 34 - "intel.py"
Cohesion: 0.14
Nodes (16): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_start() (+8 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (25): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+17 more)

### Community 36 - "models.py"
Cohesion: 0.10
Nodes (10): _duration(), _iso(), _json_list(), ToolHealthCheck, _uuid(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline() (+2 more)

### Community 37 - "Reports.tsx"
Cohesion: 0.14
Nodes (25): useReportSchedules(), useScanFindings(), DemoNote(), SeverityDonut(), emptyCounts(), severityCounts(), Actions, DeckView() (+17 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.18
Nodes (18): ReconSweep, cancel(), create(), discovered(), _end(), excluded(), _fail(), _list_path() (+10 more)

### Community 39 - "ScanSchedule"
Cohesion: 0.22
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "get"
Cohesion: 0.10
Nodes (26): get_sweep(), _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+18 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.14
Nodes (25): analyze(), build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete() (+17 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (19): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+11 more)

### Community 46 - "Scan"
Cohesion: 0.10
Nodes (15): cancel_job(), cancel_scan(), get_scan(), list_scans(), _previous_scan(), scan_delta(), start_scan(), _summary() (+7 more)

### Community 47 - "test_recon.py"
Cohesion: 0.22
Nodes (24): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+16 more)

### Community 48 - "prepare"
Cohesion: 0.18
Nodes (11): check_range(), parse_cidr(), parse_options(), policy(), prepare(), test_internal_range_needs_a_covering_lab_target(), test_parse_cidr_normalizes(), test_parse_cidr_rejects() (+3 more)

### Community 49 - "test_kev.py"
Cohesion: 0.11
Nodes (28): get_kev_status(), is_running(), home(), invalidate(), _load(), lookup(), matches(), parse() (+20 more)

### Community 50 - "Asset"
Cohesion: 0.19
Nodes (9): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+1 more)

### Community 51 - "ops/service.py"
Cohesion: 0.16
Nodes (8): _vista_home(), _dir_status(), effective_state(), environment(), _memory(), repair(), required_dirs(), test_effective_state()

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (27): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, ANALYSIS (+19 more)

### Community 54 - "test_reports.py"
Cohesion: 0.21
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+6 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (60): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+52 more)

### Community 56 - "reporting/schedules.py"
Cohesion: 0.16
Nodes (11): is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug() (+3 more)

### Community 57 - "time"
Cohesion: 0.08
Nodes (24): active_keys(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run(), get_cached() (+16 more)

### Community 58 - "Severity"
Cohesion: 0.14
Nodes (24): FindingSeed, compare(), cvssOf(), facetCounts(), FindingFilter, FindingState, haystack(), matches() (+16 more)

### Community 59 - "build_command"
Cohesion: 0.19
Nodes (9): build_command(), NiktoOptions, OptionError, parse_options(), test_command_uses_perl_and_allowlisted_flags(), test_defaults_prefer_json_when_supported(), test_invalid_options_are_rejected(), test_ssl_modes() (+1 more)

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
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 64 - "api/recon.py"
Cohesion: 0.24
Nodes (11): cancel_sweep(), create_range(), get_range(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+3 more)

### Community 65 - "AssetSkyline.tsx"
Cohesion: 0.12
Nodes (22): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+14 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Assets.tsx"
Cohesion: 0.22
Nodes (17): groupOf(), band(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets(), Filter (+9 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (28): analysis_messages(), finding_context(), remediation_messages(), analyze_finding(), AIAnalysis, FakeResponse, test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+20 more)

### Community 71 - "format.ts"
Cohesion: 0.05
Nodes (92): react-router-dom, arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge() (+84 more)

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

### Community 76 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.25
Nodes (17): firstWords(), scenarioSteps(), parseCiaFromVector(), Analysis, evidenceOf(), Facts(), FindingTitle(), ImpactRings() (+9 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "epss.py"
Cohesion: 0.12
Nodes (12): delete_analysis(), export_analysis(), _get(), get_analysis(), build(), _cell(), _count(), _cvss_band() (+4 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "adapter.ts"
Cohesion: 0.18
Nodes (13): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+5 more)

### Community 85 - "main.ts"
Cohesion: 0.14
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 89 - "ScanningView.tsx"
Cohesion: 0.07
Nodes (45): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+37 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.20
Nodes (12): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+4 more)

### Community 91 - "parse_target"
Cohesion: 0.25
Nodes (15): _allowed_by_lab(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 94 - "nim_client.py"
Cohesion: 0.22
Nodes (7): available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), test_connection()

### Community 95 - "test_epss.py"
Cohesion: 0.10
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 96 - "test_registry.py"
Cohesion: 0.06
Nodes (33): nikto_candidates(), nikto_output_formats(), nikto_script_in(), perl_env(), validate_path(), cfg(), _checkout(), fake_probe() (+25 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 101 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (18): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller(), Emit (+10 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 105 - "tools.py"
Cohesion: 0.26
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 111 - "_job_spec"
Cohesion: 0.21
Nodes (5): _job_spec(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls()

### Community 112 - "scanning/schedules.py"
Cohesion: 0.18
Nodes (13): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+5 more)

### Community 113 - "Analyst.tsx"
Cohesion: 0.11
Nodes (34): Assistant(), Message, RobotFace(), SUGGESTIONS, useActivity(), at(), EXTRA_NAV, NAV (+26 more)

### Community 114 - "test_discovery.py"
Cohesion: 0.18
Nodes (6): jobs_findings(), _Site, test_default_ports_are_one_origin(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(), test_unsafe_or_foreign_urls_are_refused()

### Community 115 - "pytest"
Cohesion: 0.12
Nodes (19): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+11 more)

### Community 116 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 117 - "test_assets.py"
Cohesion: 0.20
Nodes (8): ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap(), test_owner_and_os_are_stored_and_edited()

### Community 118 - "upgrade"
Cohesion: 0.22
Nodes (8): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "conftest.py"
Cohesion: 0.09
Nodes (13): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+5 more)

### Community 122 - "AssetCity.tsx"
Cohesion: 0.33
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade(), Asset

### Community 123 - "AttackScenario.tsx"
Cohesion: 0.43
Nodes (6): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt()

### Community 124 - "cn"
Cohesion: 0.05
Nodes (68): framer-motion, lucide-react, react, react-dom, useScanSchedules(), ActivityTimeline(), KIND_ICON, tone() (+60 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.16
Nodes (14): api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view(), save() (+6 more)

### Community 126 - "fetch"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, worker(), boom()

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "worker"
Cohesion: 0.33
Nodes (4): worker(), fetch(), FetchError, boom()

### Community 130 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file()

### Community 132 - "run_tool"
Cohesion: 0.40
Nodes (3): run_tool(), ScanCancelled, test_runner_refuses_an_unnormalized_target()

### Community 137 - "test_zap.py"
Cohesion: 0.07
Nodes (35): ajax_job(), build_plan(), log_tail(), OptionError, origin(), parse_options(), parse_report(), Progress (+27 more)

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.396) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.10128205128205128 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Dashboard.tsx`?**
  _High betweenness centrality (0.395) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08048780487804878 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`, `ops.py`, `record`?**
  _High betweenness centrality (0.203) - this node is a cross-community bridge._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.08078431372549019 - nodes in this community are weakly interconnected._
- **Should `Remediation.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06358024691358025 - nodes in this community are weakly interconnected._