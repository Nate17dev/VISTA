# Graph Report - VISTA_Core_Model_Final  (2026-12-25)

## Corpus Check
- 308 files · ~291,622 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3704 nodes · 10578 edges · 162 communities (139 shown, 23 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 352 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a5e19db2`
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
- useSession
- Activity.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- nuclei.py
- adapter.ts
- discovery.py
- Button
- record
- test_registry.py
- intel.py
- test_vaoc.py
- test_testssl.py
- process.py
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- adapter.ts
- Scans.tsx
- prepare
- pdf-scanner.mjs
- ServiceOrbit.tsx
- Asset
- test_recon.py
- reports.py
- test_kev.py
- test_zap.py
- ai/settings.py
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- Badge.tsx
- scanning/settings.py
- app/__init__.py
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- api/recon.py
- Asset
- Reports.tsx
- journey.mjs
- scanning/settings.py
- pdf.py
- scripts
- json
- _iso
- ReportSchedule
- prepare
- test_security.py
- compilerOptions
- priority.ts
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- PdfScanner.tsx
- Severity
- PDF Security Scanner — Implementation & Test Report
- VISTA — Setup, configuration and troubleshooting
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- start_template_update
- ScanningView.tsx
- SurfaceStack.tsx
- PriorityWheel.tsx
- VISTA — Environment Report
- models.py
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
- reporting/schedules.py
- scanning/schedules.py
- assets_import.py
- _execute
- VISTA — Frontend Integration Map
- time
- Event
- Finding
- get
- VISTA — Initial Architecture Audit
- cn
- ThreatGlobe.tsx
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA — Backend API
- The pipeline in code
- conftest.py
- test_cvss_activity.py
- main.tsx
- VISTA
- lib/recon.ts
- scheduling.py
- build_plan
- generate.py
- allowScripts
- VISTA-Review-Runbook.md
- VistaRequest
- package.json
- options.py
- test_api.py
- mock/recon.ts
- probe
- Scan
- _job_spec
- author
- prettier@^3.9.8
- @types/node@^22.7.4

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 79 edges
3. `Button` - 75 edges
4. `useSession()` - 72 edges
5. `start_scan()` - 69 edges
6. `wait_for_scan()` - 67 edges
7. `SkeletonRows()` - 65 edges
8. `errorMessage()` - 54 edges
9. `invalidate()` - 53 edges
10. `record()` - 53 edges

## Surprising Connections (you probably didn't know these)
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`

## Communities (162 total, 23 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.08
Nodes (26): build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix(), format_report() (+18 more)

### Community 1 - "local_setup.py"
Cohesion: 0.10
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Analyst.tsx"
Cohesion: 0.06
Nodes (61): Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd(), Result, useAiConfig() (+53 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (18): begin_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation() (+10 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.09
Nodes (57): react-router-dom, useFinding(), useFindingRemediation(), ActivityTimeline(), KIND_ICON, tone(), cveUrl(), cweUrl() (+49 more)

### Community 6 - "bridge.ts"
Cohesion: 0.17
Nodes (12): SessionState, DataMode, AppInfo, BackendResult, BackendState, BackendStatus, Bridge, DesktopPrefs (+4 more)

### Community 7 - "nuclei.py"
Cohesion: 0.11
Nodes (17): build_command(), NiktoOptions, OptionError, parse_options(), test_a_normal_run_reports_no_failures(), test_command_uses_perl_and_allowlisted_flags(), test_csv_output_both_layouts(), test_defaults_prefer_json_when_supported() (+9 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.11
Nodes (43): RingGauge(), SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, tint(), Ranked, Remediation (+35 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "schemas.py"
Cohesion: 0.09
Nodes (17): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+9 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.13
Nodes (30): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor() (+22 more)

### Community 14 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (53): modeListeners, StartScanInput, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS, ChatReply (+45 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.07
Nodes (25): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _texts(), validate_plan() (+17 more)

### Community 18 - "re"
Cohesion: 0.10
Nodes (17): _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string(), NotAPdf (+9 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.13
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.14
Nodes (25): analyze(), build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete() (+17 more)

### Community 22 - "useSession"
Cohesion: 0.04
Nodes (89): useDatabase(), useLogs(), useReportSchedules(), useScannerSettings(), useScanSchedules(), useSecuritySettings(), useSummary(), useTools() (+81 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.07
Nodes (27): cancel_job(), cancel_scan(), start_scan(), assess(), version_of(), Diagnosis, generate_diagnosis(), _acquire() (+19 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (13): Event, finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused() (+5 more)

### Community 27 - "start_scan"
Cohesion: 0.08
Nodes (27): start_scan(), wait_for_scan(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download() (+19 more)

### Community 28 - "nuclei.py"
Cohesion: 0.13
Nodes (22): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+14 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (28): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+20 more)

### Community 30 - "discovery.py"
Cohesion: 0.07
Nodes (26): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+18 more)

### Community 31 - "Button"
Cohesion: 0.14
Nodes (40): groupOf(), band(), SeverityStrip(), ReportOptions, ScheduleCadence, AssetsPage(), CityDetail(), CityPanel() (+32 more)

### Community 32 - "record"
Cohesion: 0.15
Nodes (13): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+5 more)

### Community 33 - "test_registry.py"
Cohesion: 0.07
Nodes (35): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+27 more)

### Community 34 - "intel.py"
Cohesion: 0.08
Nodes (27): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time(), parse_cvd_header() (+19 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.13
Nodes (16): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file(), test_debug_rows_are_not_findings() (+8 more)

### Community 37 - "process.py"
Cohesion: 0.06
Nodes (31): tools_health(), _upsert_tool_status(), ToolStatus, active_keys(), forget(), is_cancelled(), kill_all(), kill_tree() (+23 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.11
Nodes (24): ReconHost, ReconSweep, utcnow(), cancel(), create(), discovered(), _end(), excluded() (+16 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): @vitejs/plugin-react@^4.3.2, @vitejs/plugin-react, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "adapter.ts"
Cohesion: 0.18
Nodes (13): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+5 more)

### Community 42 - "Scans.tsx"
Cohesion: 0.11
Nodes (61): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAssets() (+53 more)

### Community 43 - "prepare"
Cohesion: 0.12
Nodes (13): check_range(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+5 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 46 - "Asset"
Cohesion: 0.19
Nodes (9): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+1 more)

### Community 47 - "test_recon.py"
Cohesion: 0.15
Nodes (27): parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+19 more)

### Community 48 - "reports.py"
Cohesion: 0.29
Nodes (7): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render()

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (33): get_kev_status(), is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate() (+25 more)

### Community 50 - "test_zap.py"
Cohesion: 0.08
Nodes (27): _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized() (+19 more)

### Community 51 - "ai/settings.py"
Cohesion: 0.17
Nodes (14): api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view(), save() (+6 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.21
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+6 more)

### Community 55 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1 (+16 more)

### Community 56 - "Badge.tsx"
Cohesion: 0.11
Nodes (19): FindingSeed, FindingFilter, Tier, CvssSource, JobStatus, RemediationOutcome, ScannerName, ScanStatus (+11 more)

### Community 57 - "scanning/settings.py"
Cohesion: 0.12
Nodes (23): _asset_lookup(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+15 more)

### Community 58 - "app/__init__.py"
Cohesion: 0.07
Nodes (22): get_scan(), list_scans(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa() (+14 more)

### Community 59 - "Assets.tsx"
Cohesion: 0.09
Nodes (31): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+23 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "api/recon.py"
Cohesion: 0.24
Nodes (11): cancel_sweep(), create_range(), get_range(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+3 more)

### Community 64 - "Asset"
Cohesion: 0.21
Nodes (7): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited(), test_upgrade_adds_owner_and_os_and_keeps_assets()

### Community 65 - "Reports.tsx"
Cohesion: 0.16
Nodes (17): DemoNote(), Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView(), FORMAT_TONE, historyOf() (+9 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "scanning/settings.py"
Cohesion: 0.10
Nodes (25): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+17 more)

### Community 68 - "pdf.py"
Cohesion: 0.14
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), sanitize_filename(), PdfAnalysis (+3 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (36): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once() (+28 more)

### Community 71 - "_iso"
Cohesion: 0.21
Nodes (3): _duration(), _iso(), _json_list()

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "prepare"
Cohesion: 0.15
Nodes (12): prepare(), API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size (+4 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "priority.ts"
Cohesion: 0.07
Nodes (45): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), Row, SortKey (+37 more)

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

### Community 81 - "PdfScanner.tsx"
Cohesion: 0.07
Nodes (49): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, LoginScreen(), shouldBoot() (+41 more)

### Community 82 - "Severity"
Cohesion: 0.15
Nodes (16): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SurfaceNode, Severity, LogLine (+8 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.16
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.17
Nodes (12): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+4 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (52): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+44 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.12
Nodes (22): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), ease() (+14 more)

### Community 91 - "PriorityWheel.tsx"
Cohesion: 0.20
Nodes (15): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+7 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "models.py"
Cohesion: 0.15
Nodes (8): build_component_report(), summary(), _uuid(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 94 - "delta.py"
Cohesion: 0.16
Nodes (11): alert_message(), compute(), new_by_severity(), previous_scan(), summary(), _scan_events(), test_alert_message_orders_severities_worst_first(), test_alert_message_singular() (+3 more)

### Community 95 - "test_epss.py"
Cohesion: 0.08
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 96 - "registry.py"
Cohesion: 0.11
Nodes (26): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), detect_ajax(), detect_bash(), detect_java() (+18 more)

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

### Community 105 - "findings.py"
Cohesion: 0.24
Nodes (8): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev()

### Community 111 - "reporting/schedules.py"
Cohesion: 0.19
Nodes (9): is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug() (+1 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.20
Nodes (14): ScanSchedule, asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause() (+6 more)

### Community 113 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 114 - "_execute"
Cohesion: 0.06
Nodes (20): _execute(), on_line(), on_stderr(), FindingSink, ProgressRecorder, _temp_path(), error_warning(), last_stats() (+12 more)

### Community 115 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 117 - "time"
Cohesion: 0.12
Nodes (18): repair(), _check(), detect_all(), detect_nmap(), detect_testssl(), detect_zap(), diagnose(), _file_readable() (+10 more)

### Community 118 - "Event"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 119 - "Finding"
Cohesion: 0.15
Nodes (16): _run_verification(), Finding, ScanJob, build_command(), exposure_findings(), parse_ports(), ToolFailed, _available() (+8 more)

### Community 121 - "get"
Cohesion: 0.07
Nodes (37): list_events(), _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status() (+29 more)

### Community 122 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 124 - "cn"
Cohesion: 0.06
Nodes (50): framer-motion, lucide-react, react, react-dom, BootScreen(), EASE, mulberry32(), NetworkField() (+42 more)

### Community 125 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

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
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 132 - "test_cvss_activity.py"
Cohesion: 0.16
Nodes (13): severity_band(), current_version(), upgrade(), test_activity_filters_and_limits(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_severity_bands() (+5 more)

### Community 133 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 135 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 136 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "generate.py"
Cohesion: 0.23
Nodes (7): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 144 - "package.json"
Cohesion: 0.12
Nodes (18): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, postcss@^8.4.47, recharts@^2.12.7, tsx@^4.23.15, license (+10 more)

### Community 145 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 147 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 148 - "probe"
Cohesion: 0.24
Nodes (10): _clean(), detect_nuclei(), parse_nuclei_version(), parse_templates_version(), probe(), _templates_info(), test_missing_nuclei_explains_how_to_install(), test_nuclei_with_templates_is_ready() (+2 more)

### Community 149 - "Scan"
Cohesion: 0.28
Nodes (6): Scan, finding(), scan(), findings(), make_finding(), make()

### Community 151 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 152 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `test_kev.py`, `useSession`?**
  _High betweenness centrality (0.408) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.08081632653061224 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Scans.tsx`, `Remediation.tsx`, `Button`?**
  _High betweenness centrality (0.404) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `get`, `app/__init__.py`, `test_vaoc.py`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Should `Analyst.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06070175438596491 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07092198581560284 - nodes in this community are weakly interconnected._