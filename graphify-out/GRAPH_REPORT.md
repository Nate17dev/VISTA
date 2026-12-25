# Graph Report - VISTA_Core_Model_Final  (2026-12-25)

## Corpus Check
- 306 files · ~289,218 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3651 nodes · 10520 edges · 158 communities (139 shown, 19 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 358 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8285dd1e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- Analyst.tsx
- test_nuclei.py
- record
- Remediation.tsx
- bridge.ts
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- schemas.py
- Recon.tsx
- test_scan_schedules.py
- types.ts
- pdf_report.py
- nim_client.py
- re
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- Dashboard.tsx
- App.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- re
- adapter.ts
- discovery.py
- Button
- Analyst.tsx
- test_registry.py
- intel.py
- test_vaoc.py
- time
- process.py
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- adapter.ts
- Scans.tsx
- re
- pdf-scanner.mjs
- ServiceOrbit.tsx
- record
- test_recon.py
- reports.py
- test_kev.py
- detect_ajax
- ai/settings.py
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- Severity
- scanning/settings.py
- app/__init__.py
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- pipeline.ts
- Asset
- format.ts
- journey.mjs
- get
- pdf.py
- scripts
- json
- models.py
- ReportSchedule
- scans.py
- test_security.py
- compilerOptions
- priority.ts
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- session.tsx
- ops.py
- PDF Security Scanner — Implementation & Test Report
- VISTA — Setup, configuration and troubleshooting
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- start_template_update
- ScanningView.tsx
- surface.ts
- PriorityWheel.tsx
- VISTA — Environment Report
- Scan
- delta.py
- test_epss.py
- registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- test_report_schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- builder.py
- findings.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- _Stage
- scanning/schedules.py
- assets_import.py
- parse_stats
- pytest
- diagnose
- Event
- Finding
- utcnow
- VISTA — Initial Architecture Audit
- cn
- nim_client.py
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA — Backend API
- The pipeline in code
- conftest.py
- ScanChamber.tsx
- main.tsx
- VISTA
- lib/recon.ts
- perl_env
- build_plan
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- allowScripts
- VISTA-Review-Runbook.md
- detect_nikto
- package.json
- pytest
- load
- mock/recon.ts
- probe
- test_unterminated_objects_parse_in_linear_time
- FakeScanners
- put_scanner_settings
- logging
- Configuration

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 84 edges
3. `react` - 79 edges
4. `SkeletonRows()` - 73 edges
5. `useSession()` - 72 edges
6. `start_scan()` - 69 edges
7. `wait_for_scan()` - 67 edges
8. `errorMessage()` - 54 edges
9. `record()` - 53 edges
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
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`

## Communities (158 total, 19 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.08
Nodes (28): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+20 more)

### Community 1 - "local_setup.py"
Cohesion: 0.10
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Analyst.tsx"
Cohesion: 0.05
Nodes (53): useDatabase(), useSecuritySettings(), at(), EXTRA_NAV, NAV, NAV_ITEMS, NavGroup, navGroupFor() (+45 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.09
Nodes (25): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag() (+17 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.07
Nodes (56): react-router-dom, useAnalysis(), useFinding(), useFindingRemediation(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails() (+48 more)

### Community 6 - "bridge.ts"
Cohesion: 0.19
Nodes (11): TitleBar(), WindowButton(), AppInfo, BackendResult, BackendState, Bridge, DesktopPrefs, HttpMethod (+3 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.07
Nodes (67): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, useAssets(), useCurrentFindings() (+59 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "schemas.py"
Cohesion: 0.15
Nodes (8): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list()

### Community 13 - "Recon.tsx"
Cohesion: 0.15
Nodes (27): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), isDbPort() (+19 more)

### Community 14 - "test_scan_schedules.py"
Cohesion: 0.24
Nodes (19): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+11 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (58): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+50 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.09
Nodes (19): AIError, _texts(), validate_plan(), chat_system_prompt(), analyze_finding(), _call_structured(), chat(), clean_chat_messages() (+11 more)

### Community 18 - "re"
Cohesion: 0.13
Nodes (18): analyze(), _Budget, _decode_name(), _describe_attachment(), _finding(), _inflate(), NotAPdf, _Obj (+10 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.13
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 22 - "Dashboard.tsx"
Cohesion: 0.09
Nodes (72): isFinishedScan(), useScanners(), HudFrame(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator() (+64 more)

### Community 23 - "App.tsx"
Cohesion: 0.05
Nodes (72): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, ACTIVITY_POLL_MS, BootScreen() (+64 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.13
Nodes (19): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+11 more)

### Community 25 - "jobs.py"
Cohesion: 0.08
Nodes (21): cancel_job(), cancel_scan(), generate_diagnosis(), _alert_new_findings(), cancel_job(), cancel_session(), _execute(), _finalize() (+13 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (15): Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+7 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (42): start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan(), test_executive_summary_says_when_scanners_failed(), test_report_rules(), _scan_events() (+34 more)

### Community 28 - "re"
Cohesion: 0.09
Nodes (27): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+19 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (27): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+19 more)

### Community 30 - "discovery.py"
Cohesion: 0.09
Nodes (20): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+12 more)

### Community 31 - "Button"
Cohesion: 0.15
Nodes (48): useSession(), api, errorMessage(), invalidate(), urlOnHost(), ScanSchedule, ScheduleCadence, AssetRow() (+40 more)

### Community 32 - "Analyst.tsx"
Cohesion: 0.17
Nodes (24): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), AiProviderName(), useAiProviderLabel(), inline() (+16 more)

### Community 33 - "test_registry.py"
Cohesion: 0.13
Nodes (18): detect_nuclei(), nikto_candidates(), nikto_script_in(), validate_path(), _checkout(), test_configured_nikto_folder_is_used(), test_git_for_windows_perl_is_recognized(), test_missing_nuclei_explains_how_to_install() (+10 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (18): IntelUpdate, fetch(), clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header() (+10 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (25): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+17 more)

### Community 36 - "time"
Cohesion: 0.16
Nodes (16): cancel(), forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading() (+8 more)

### Community 37 - "process.py"
Cohesion: 0.09
Nodes (14): _acquire(), active_keys(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), run() (+6 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.09
Nodes (30): ReconHost, ReconSweep, cancel(), check_range(), create(), current_view(), discovered(), _end() (+22 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "adapter.ts"
Cohesion: 0.20
Nodes (12): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, DEMO_REMEDIATIONS (+4 more)

### Community 42 - "Scans.tsx"
Cohesion: 0.10
Nodes (43): isActiveScan(), useActivity(), useAdaptivePoll(), useFindings(), useLogs(), useReconRange(), useRemediations(), useReportSchedules() (+35 more)

### Community 43 - "re"
Cohesion: 0.25
Nodes (3): _classify_url(), _literal_string(), _string_after()

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.21
Nodes (11): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+3 more)

### Community 46 - "record"
Cohesion: 0.13
Nodes (18): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+10 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (31): parse_options(), parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+23 more)

### Community 48 - "reports.py"
Cohesion: 0.15
Nodes (12): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render(), apply() (+4 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "detect_ajax"
Cohesion: 0.27
Nodes (8): _browser_paths(), detect_ajax(), _major(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_firefox_drivers_need_no_version_match(), test_no_browser_at_all()

### Community 51 - "ai/settings.py"
Cohesion: 0.17
Nodes (13): _env_defaults(), key_status(), load(), _number(), public_view(), save(), _settings_file(), SettingsError (+5 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.20
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents(), test_options_are_recorded_in_the_audit_log() (+6 more)

### Community 55 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, autoprefixer@^10.4.20, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1, react-router-dom@^6.26.2 (+15 more)

### Community 56 - "Severity"
Cohesion: 0.13
Nodes (21): FindingSeed, compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack() (+13 more)

### Community 57 - "scanning/settings.py"
Cohesion: 0.09
Nodes (30): _file(), _int(), _lab_target(), SettingsError, validate_defaults(), _write(), _allowed_by_lab(), check_destination() (+22 more)

### Community 58 - "app/__init__.py"
Cohesion: 0.13
Nodes (14): list_events(), Config, create_app(), handle_404(), serve_spa(), _serve_spa(), require_api_token(), token_is_valid() (+6 more)

### Community 59 - "Assets.tsx"
Cohesion: 0.09
Nodes (32): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+24 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "pipeline.ts"
Cohesion: 0.21
Nodes (19): EngineModel, engineModels(), arcPath(), polar(), RadarScope(), RingModel, ScanRadar(), jobDetail() (+11 more)

### Community 64 - "Asset"
Cohesion: 0.26
Nodes (7): Asset, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited()

### Community 65 - "format.ts"
Cohesion: 0.08
Nodes (38): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SPECTRUM, ACCENT_HEX, AI_HEX (+30 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "get"
Cohesion: 0.15
Nodes (17): build_component_report(), summary(), get_sweep(), _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings() (+9 more)

### Community 68 - "pdf.py"
Cohesion: 0.15
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (34): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once() (+26 more)

### Community 71 - "models.py"
Cohesion: 0.09
Nodes (10): tools_health(), _upsert_tool_status(), Diagnosis, _duration(), _iso(), _json_list(), ToolStatus, _uuid() (+2 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.12
Nodes (22): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+14 more)

### Community 73 - "scans.py"
Cohesion: 0.07
Nodes (22): _asset_lookup(), get_scan(), list_scans(), start_scan(), create_session(), _job_spec(), prepare(), SubmissionError (+14 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "priority.ts"
Cohesion: 0.12
Nodes (22): toRows(), clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank() (+14 more)

### Community 77 - "migrations.py"
Cohesion: 0.11
Nodes (21): _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+13 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.07
Nodes (52): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+44 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "session.tsx"
Cohesion: 0.15
Nodes (18): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+10 more)

### Community 82 - "ops.py"
Cohesion: 0.16
Nodes (17): _actor(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status(), _limit() (+9 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.21
Nodes (4): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.17
Nodes (12): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+4 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.16
Nodes (23): ENGINE_TONE, findingTag(), currentStep(), Step, EngineCard(), engineDetail(), EnginesPanel(), ipOf() (+15 more)

### Community 90 - "surface.ts"
Cohesion: 0.21
Nodes (12): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+4 more)

### Community 91 - "PriorityWheel.tsx"
Cohesion: 0.20
Nodes (14): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "Scan"
Cohesion: 0.17
Nodes (10): Scan, finding(), test_upgrade_moves_ai_cvss_out_of_scanner_columns(), scan(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan() (+2 more)

### Community 94 - "delta.py"
Cohesion: 0.17
Nodes (8): scan_delta(), alert_message(), compute(), new_by_severity(), previous_scan(), summary(), test_alert_message_orders_severities_worst_first(), test_alert_message_singular()

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (29): best(), _connect(), _decompress(), FetchError, home(), parse(), path(), scores() (+21 more)

### Community 96 - "registry.py"
Cohesion: 0.15
Nodes (17): _bundled_driver(), _clean(), detect_nmap(), _env_path(), _existing(), _home(), _is_git_perl(), java_candidates() (+9 more)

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
Cohesion: 0.25
Nodes (13): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+5 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "builder.py"
Cohesion: 0.11
Nodes (15): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), to_json() (+7 more)

### Community 105 - "findings.py"
Cohesion: 0.22
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 111 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 112 - "scanning/schedules.py"
Cohesion: 0.06
Nodes (41): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+33 more)

### Community 113 - "assets_import.py"
Cohesion: 0.27
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "pytest"
Cohesion: 0.13
Nodes (16): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+8 more)

### Community 117 - "diagnose"
Cohesion: 0.19
Nodes (10): _check(), detect_zap(), diagnose(), _file_readable(), last_diagnostics(), _version_key(), zap_candidates(), zap_jar_version() (+2 more)

### Community 118 - "Event"
Cohesion: 0.19
Nodes (16): ScanJob, reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template() (+8 more)

### Community 119 - "Finding"
Cohesion: 0.12
Nodes (20): _run_verification(), Finding, ParsedFinding, _store(), build_command(), exposure_findings(), parse_ports(), ToolFailed (+12 more)

### Community 121 - "utcnow"
Cohesion: 0.12
Nodes (18): get_environment(), ToolHealthCheck, utcnow(), mark_interrupted(), _dir_status(), effective_state(), environment(), latest() (+10 more)

### Community 122 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 124 - "cn"
Cohesion: 0.08
Nodes (44): framer-motion, lucide-react, react, PipelineHero(), STAGES, ScanPipeline(), STATE_STYLE, StateIcon() (+36 more)

### Community 125 - "nim_client.py"
Cohesion: 0.19
Nodes (9): available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), api_key(), provider_info() (+1 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 129 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.07
Nodes (10): _vista_home(), _AuthedClient, authorized_asset(), client(), fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners(), raw_client() (+2 more)

### Community 132 - "ScanChamber.tsx"
Cohesion: 0.26
Nodes (12): byReported(), CARD, ChamberTarget, EngineState, engineStatusText(), laneX(), laneY(), ORCH (+4 more)

### Community 133 - "main.tsx"
Cohesion: 0.15
Nodes (12): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, react-dom@^18.3.1, @fontsource-variable/geist, @fontsource-variable/geist-mono (+4 more)

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 135 - "lib/recon.ts"
Cohesion: 0.23
Nodes (12): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+4 more)

### Community 136 - "perl_env"
Cohesion: 0.18
Nodes (9): perl_env(), fake_probe(), probe(), _strawberry(), test_nikto_detection_runs_with_the_strawberry_path(), test_perl_env_ignores_perls_that_are_not_strawberry(), test_perl_env_leaves_path_alone_when_strawberry_is_already_on_it(), test_perl_env_puts_strawberry_c_bin_on_path() (+1 more)

### Community 137 - "build_plan"
Cohesion: 0.09
Nodes (22): ajax_job(), build_command(), build_plan(), log_tail(), OptionError, origin(), parse_options(), process_env() (+14 more)

### Community 139 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 142 - "detect_nikto"
Cohesion: 0.22
Nodes (7): detect_nikto(), nikto_output_formats(), parse_nikto_version(), test_antivirus_blocked_nikto_is_reported(), test_nikto_formats_follow_version(), test_nikto_without_ssl_module_is_degraded(), test_quarantined_nikto_folder_gets_a_hint()

### Community 144 - "package.json"
Cohesion: 0.10
Nodes (20): author, email, name, description, concurrently@^9.0.1, postcss@^8.4.47, prettier@^3.9.8, recharts@^2.12.7 (+12 more)

### Community 145 - "pytest"
Cohesion: 0.16
Nodes (9): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found() (+1 more)

### Community 146 - "load"
Cohesion: 0.25
Nodes (6): _quarantine_folders(), detect_all(), load(), _merge(), cfg(), _reset_template_update()

### Community 147 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 148 - "probe"
Cohesion: 0.25
Nodes (6): browser_version(), detect_java(), driver_version(), parse_java_major(), probe(), test_old_java_is_reported()

### Community 152 - "put_scanner_settings"
Cohesion: 0.33
Nodes (5): put_scanner_settings(), detect_perl(), invalidate(), parse_perl_version(), test_perl_detection_skips_git_perl()

### Community 154 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

## Knowledge Gaps
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Dashboard.tsx`?**
  _High betweenness centrality (0.409) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.0792156862745098 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Dashboard.tsx` to `intel.py`, `Scans.tsx`, `Button`?**
  _High betweenness centrality (0.408) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops.py`, `test_vaoc.py`, `time`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Should `Analyst.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04887078859681599 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09009009009009009 - nodes in this community are weakly interconnected._