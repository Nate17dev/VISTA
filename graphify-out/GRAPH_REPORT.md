# Graph Report - VISTA_Core_Model_Final  (2026-12-25)

## Corpus Check
- 310 files · ~292,502 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3742 nodes · 10633 edges · 150 communities (124 shown, 26 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 353 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `79065329`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- test_local_setup.py
- Analyst.tsx
- test_nuclei.py
- record
- Remediation.tsx
- time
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
- SkeletonRows
- build_command
- test_registry.py
- intel.py
- test_vaoc.py
- test_testssl.py
- process.py
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- scans.py
- Scans.tsx
- ScanJob
- pdf-scanner.mjs
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- models.py
- test_recon.py
- options.py
- test_kev.py
- test_zap.py
- ai/settings.py
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- Badge.tsx
- test_security.py
- app/__init__.py
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- Configuration
- log_tail
- Reports.tsx
- journey.mjs
- scanning/settings.py
- pdf.py
- scripts
- json
- plan_failures
- reporting/schedules.py
- prepare
- test_unterminated_objects_parse_in_linear_time
- compilerOptions
- priority.ts
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- App.tsx
- Severity
- PDF Security Scanner — Implementation & Test Report
- VISTA — Setup, configuration and troubleshooting
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- start_template_update
- ScanningView.tsx
- VISTA — Environment Report
- ops/service.py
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
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- scanning/schedules.py
- assets_import.py
- nuclei.py
- cvss.py
- diagnose
- Event
- Finding
- ops.py
- cn
- ThreatGlobe.tsx
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA — Backend API
- The pipeline in code
- conftest.py
- main.tsx
- VISTA
- build_plan
- allowScripts
- VISTA-Review-Runbook.md
- VistaRequest
- package.json
- test_api.py
- mock/recon.ts
- Scan
- author
- prettier@^3.9.8
- @types/node@^22.7.4

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 79 edges
3. `Button` - 73 edges
4. `useSession()` - 72 edges
5. `start_scan()` - 71 edges
6. `wait_for_scan()` - 69 edges
7. `SkeletonRows()` - 65 edges
8. `errorMessage()` - 54 edges
9. `_execute()` - 53 edges
10. `invalidate()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py
- `The pipeline in code` --references--> `_store()`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/jobs.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`

## Communities (150 total, 26 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.08
Nodes (28): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+20 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.17
Nodes (3): test_model_family_matching(), test_ollama_status_never_raises_when_unreachable(), test_setup_pulls_the_model_when_missing_then_configures()

### Community 2 - "Analyst.tsx"
Cohesion: 0.07
Nodes (44): Assistant(), Message, RobotFace(), SUGGESTIONS, useActivity(), at(), EXTRA_NAV, NAV (+36 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.13
Nodes (15): dedupe(), parse_line(), parse_output(), ParseStats, _event(), templates(), test_bad_lines_are_skipped_and_counted(), test_duplicates_share_a_fingerprint_and_are_removed() (+7 more)

### Community 4 - "record"
Cohesion: 0.09
Nodes (25): propose_remediation(), begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation() (+17 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.13
Nodes (35): AiProviderName(), AnalystPage(), Briefing, Briefings(), BRIEFS, FindingAnalysis(), FindingPicker(), FindingsWorkspace() (+27 more)

### Community 6 - "time"
Cohesion: 0.14
Nodes (19): forget(), detect_all(), status(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs() (+11 more)

### Community 7 - "nuclei.py"
Cohesion: 0.09
Nodes (23): on_line(), build_command(), failures(), NiktoOptions, OptionError, parse_options(), parse_text(), parse_text_line() (+15 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.08
Nodes (57): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+49 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "schemas.py"
Cohesion: 0.10
Nodes (14): chat_system_prompt(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict (+6 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.08
Nodes (65): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, band(), DemoNote(), plural() (+57 more)

### Community 14 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 15 - "types.ts"
Cohesion: 0.04
Nodes (75): readLocal(), readSessionOperator(), SessionProvider(), SessionState, writeLocal(), demoCounts, DataMode, getMode() (+67 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.08
Nodes (21): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), AIError, available_models() (+13 more)

### Community 18 - "re"
Cohesion: 0.12
Nodes (21): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+13 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.15
Nodes (21): build_pdf(), finding_ids(), stream_obj(), test_api_csv_export_neutralizes_formulas(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete() (+13 more)

### Community 22 - "useSession"
Cohesion: 0.04
Nodes (70): useAdaptivePoll(), useAiConfig(), useAnalysis(), useDatabase(), useFinding(), useFindingRemediation(), useLogs(), useReconRange() (+62 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.13
Nodes (18): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+10 more)

### Community 25 - "jobs.py"
Cohesion: 0.09
Nodes (18): Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), _execute(), finalize_session(), FindingSink, _finish() (+10 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (18): _texts(), validate_plan(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+10 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (36): start_scan(), wait_for_scan(), jobs_findings(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found() (+28 more)

### Community 28 - "nuclei.py"
Cohesion: 0.16
Nodes (16): as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding, _finding() (+8 more)

### Community 29 - "adapter.ts"
Cohesion: 0.06
Nodes (44): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, demoScanSchedules() (+36 more)

### Community 30 - "discovery.py"
Cohesion: 0.09
Nodes (21): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+13 more)

### Community 31 - "SkeletonRows"
Cohesion: 0.15
Nodes (36): analyzePdf(), errorMessage(), bytes(), RecentActivity(), AnalysisPanel(), FindingRow(), HistoryRow(), Meta() (+28 more)

### Community 32 - "build_command"
Cohesion: 0.14
Nodes (17): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), test_command_asks_for_json_stats() (+9 more)

### Community 33 - "test_registry.py"
Cohesion: 0.06
Nodes (41): detect_nikto(), detect_nuclei(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nuclei_version() (+33 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (18): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+10 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.07
Nodes (30): ToolHealthCheck, detections(), matching(), parse(), _ps_date(), effective_state(), is_running(), latest() (+22 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "process.py"
Cohesion: 0.09
Nodes (13): tools_health(), _upsert_tool_status(), ToolStatus, active_keys(), cancel(), is_cancelled(), kill_all(), kill_tree() (+5 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.08
Nodes (28): cancel_sweep(), start_sweep(), ReconSweep, cancel(), check_range(), create(), discovered(), _end() (+20 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "scans.py"
Cohesion: 0.11
Nodes (12): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), scan_delta(), start_scan(), create_session() (+4 more)

### Community 42 - "Scans.tsx"
Cohesion: 0.08
Nodes (72): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan() (+64 more)

### Community 43 - "ScanJob"
Cohesion: 0.16
Nodes (12): ScanJob, apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate() (+4 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "models.py"
Cohesion: 0.06
Nodes (38): list_events(), get_analysis(), get_config(), _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets() (+30 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+25 more)

### Community 48 - "options.py"
Cohesion: 0.14
Nodes (12): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render(), apply() (+4 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "test_zap.py"
Cohesion: 0.08
Nodes (30): build_command(), parse_report(), process_env(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts() (+22 more)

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
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 55 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1 (+16 more)

### Community 56 - "Badge.tsx"
Cohesion: 0.14
Nodes (13): Tier, CvssSource, RemediationOutcome, ScanStatus, JOB_STATUS, OUTCOME, SCAN_STATUS, SEVERITY_CLASS (+5 more)

### Community 57 - "test_security.py"
Cohesion: 0.05
Nodes (38): _job_spec(), run_tool(), ScanCancelled, _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target() (+30 more)

### Community 58 - "app/__init__.py"
Cohesion: 0.12
Nodes (11): build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), recover_interrupted(), require_api_token() (+3 more)

### Community 59 - "Assets.tsx"
Cohesion: 0.10
Nodes (26): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+18 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.08
Nodes (26): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+18 more)

### Community 63 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

### Community 65 - "Reports.tsx"
Cohesion: 0.09
Nodes (42): useReportSchedules(), useScanSchedules(), StatusIndicator(), formatDateTime(), SEVERITIES, timeAgo(), ReportFormat, ReportOptions (+34 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "scanning/settings.py"
Cohesion: 0.10
Nodes (25): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+17 more)

### Community 68 - "pdf.py"
Cohesion: 0.16
Nodes (9): create_analysis(), delete_analysis(), _emit(), _get(), get_analysis(), list_analyses(), sanitize_filename(), PdfAnalysis (+1 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (34): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once() (+26 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.11
Nodes (22): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+14 more)

### Community 73 - "prepare"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "priority.ts"
Cohesion: 0.07
Nodes (49): Placed, AssetModel, ChamberTarget, compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState (+41 more)

### Community 77 - "migrations.py"
Cohesion: 0.10
Nodes (22): _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+14 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.07
Nodes (53): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+45 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "App.tsx"
Cohesion: 0.15
Nodes (22): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, shouldBoot(), PdfScannerPage (+14 more)

### Community 82 - "Severity"
Cohesion: 0.16
Nodes (16): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, Severity, LogLine, ActiveDot() (+8 more)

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
Cohesion: 0.16
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.09
Nodes (21): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+13 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (53): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+45 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "ops/service.py"
Cohesion: 0.12
Nodes (14): Config, _vista_home(), configure_logging(), _dir_status(), environment(), _memory(), repair(), required_dirs() (+6 more)

### Community 94 - "delta.py"
Cohesion: 0.19
Nodes (7): alert_message(), compute(), new_by_severity(), previous_scan(), summary(), test_alert_message_orders_severities_worst_first(), test_alert_message_singular()

### Community 95 - "test_epss.py"
Cohesion: 0.08
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 96 - "registry.py"
Cohesion: 0.09
Nodes (34): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _clean(), detect_ajax(), detect_bash() (+26 more)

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
Cohesion: 0.11
Nodes (15): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), to_json() (+7 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.08
Nodes (34): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+26 more)

### Community 113 - "assets_import.py"
Cohesion: 0.24
Nodes (6): export_analysis(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 114 - "nuclei.py"
Cohesion: 0.14
Nodes (10): as_list(), on_stderr(), _dict(), error_warning(), last_stats(), parse_stats(), unresponsive_hosts(), test_error_warning_wording() (+2 more)

### Community 115 - "cvss.py"
Cohesion: 0.12
Nodes (16): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+8 more)

### Community 117 - "diagnose"
Cohesion: 0.21
Nodes (9): _check(), detect_zap(), diagnose(), _file_readable(), invalidate(), _version_key(), zap_candidates(), zap_jar_version() (+1 more)

### Community 118 - "Event"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 119 - "Finding"
Cohesion: 0.10
Nodes (24): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _run_verification() (+16 more)

### Community 121 - "ops.py"
Cohesion: 0.15
Nodes (16): _actor(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status(), _limit() (+8 more)

### Community 124 - "cn"
Cohesion: 0.05
Nodes (64): framer-motion, lucide-react, react, react-dom, BootScreen(), EASE, LoginScreen(), AssetCity() (+56 more)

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
Cohesion: 0.25
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 133 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 144 - "package.json"
Cohesion: 0.12
Nodes (18): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, postcss@^8.4.47, recharts@^2.12.7, tsx@^4.23.15, license (+10 more)

### Community 147 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 149 - "Scan"
Cohesion: 0.14
Nodes (11): Scan, finding(), scan(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline() (+3 more)

### Community 152 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

## Knowledge Gaps
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `SkeletonRows`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.08081632653061224 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `SkeletonRows` to `Reports.tsx`, `intel.py`, `Analyst.tsx`, `Scans.tsx`, `Recon.tsx`, `useSession`?**
  _High betweenness centrality (0.407) - this node is a cross-community bridge._
- **Should `Analyst.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07207792207792207 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops.py`, `ops/service.py`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12681159420289856 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.09191919191919191 - nodes in this community are weakly interconnected._