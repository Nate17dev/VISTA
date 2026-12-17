# Graph Report - VISTA_Core_Model_Final  (2026-12-17)

## Corpus Check
- 290 files · ~280,806 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 5, (none) 2, .pptx 2)

## Summary
- 3500 nodes · 10001 edges · 148 communities (124 shown, 24 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 315 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3ecbac1c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- AnalysisViews.tsx
- test_nuclei.py
- record
- test_registry.py
- security.py
- test_nikto.py
- test_soft404.py
- reports.py
- VISTA — Security model
- registry.py
- cn
- Recon.tsx
- ai/service.py
- types.ts
- pdf_report.py
- nim_client.py
- app/__init__.py
- backend.ts
- get
- session.tsx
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
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- models.py
- findings.py
- scanning/recon.py
- priority.ts
- VISTA UI Specification — 14 approved references
- scanning/settings.py
- test_pdf_scanner.py
- test_verification.py
- scans.py
- DemoNote
- Scan
- test_recon.py
- test_kev.py
- Asset
- VISTA — Setup, configuration and troubleshooting
- build
- pdf-scanner.mjs
- test_reports.py
- package.json
- Assets.tsx
- time
- RegisterView.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- targets.py
- ScanSchedule
- AssetSkyline.tsx
- journey.mjs
- Charts.tsx
- VISTA — Architecture
- scripts
- json
- Vulnerabilities.tsx
- ReportSchedule
- prepare
- test_security.py
- compilerOptions
- assets_import.py
- migrations.py
- nuclei.py
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- epss.py
- PDF Security Scanner — Implementation & Test Report
- Reports.tsx
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- Scans.tsx
- ScanningView.tsx
- targets.py
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- test_epss.py
- scanning/settings.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- README.md
- mock/recon.ts
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scheduling.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- test_scan_schedules.py
- scanning/schedules.py
- Analyst.tsx
- pytest
- tools_health
- test_assets.py
- VISTA — Initial Architecture Audit
- parse_stats
- test_api.py
- conftest.py
- VISTA — Backend API
- Event
- cn
- VISTA accuracy run 1: OWASP Juice Shop
- parametrize
- VISTA
- options.py
- test_zap.py
- _execute
- formats.py
- nim
- VISTA-Review-Runbook.md
- _Site
- test_full_settings_form_saves_and_is_used
- parse_output

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 79 edges
3. `useSession()` - 72 edges
4. `Button` - 67 edges
5. `start_scan()` - 63 edges
6. `wait_for_scan()` - 61 edges
7. `SkeletonRows()` - 60 edges
8. `errorMessage()` - 54 edges
9. `invalidate()` - 53 edges
10. `record()` - 52 edges

## Surprising Connections (you probably didn't know these)
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (148 total, 24 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.17
Nodes (12): ParsedFinding, build_command(), exposure_findings(), ToolFailed, _available(), _nuclei_target(), _nuclei_template(), retest() (+4 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.07
Nodes (53): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+45 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.11
Nodes (22): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), test_nuclei_takes_a_list_instead_of_one_target(), _event() (+14 more)

### Community 4 - "record"
Cohesion: 0.08
Nodes (28): begin_verification(), _run_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation() (+20 more)

### Community 5 - "test_registry.py"
Cohesion: 0.07
Nodes (33): detect_nikto(), detect_nuclei(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), perl_env(), validate_path(), cfg() (+25 more)

### Community 6 - "security.py"
Cohesion: 0.24
Nodes (4): require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 7 - "test_nikto.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "reports.py"
Cohesion: 0.21
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "registry.py"
Cohesion: 0.09
Nodes (36): _browser_paths(), browser_version(), _bundled_driver(), _clean(), detect_ajax(), detect_all(), detect_java(), detect_nmap() (+28 more)

### Community 12 - "cn"
Cohesion: 0.08
Nodes (75): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useAdaptivePoll() (+67 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.14
Nodes (27): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort() (+19 more)

### Community 14 - "ai/service.py"
Cohesion: 0.09
Nodes (18): _texts(), validate_plan(), chat_system_prompt(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan (+10 more)

### Community 15 - "types.ts"
Cohesion: 0.04
Nodes (72): SessionState, DataMode, modeListeners, StartScanInput, AppInfo, BackendResult, BackendState, BackendStatus (+64 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.07
Nodes (29): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), test_connection() (+21 more)

### Community 18 - "app/__init__.py"
Cohesion: 0.07
Nodes (22): list_events(), build_component_report(), summary(), Config, _vista_home(), create_app(), handle_404(), serve_spa() (+14 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "get"
Cohesion: 0.10
Nodes (30): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+22 more)

### Community 21 - "session.tsx"
Cohesion: 0.10
Nodes (24): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+16 more)

### Community 22 - "start_template_update"
Cohesion: 0.15
Nodes (13): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+5 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.12
Nodes (18): Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), _finalize(), finalize_session(), _finish(), _read_shared_urls() (+10 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (12): finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_invalid_edits_are_refused(), test_invalid_plan_from_model_is_rejected(), test_markdown_export_neutralizes_model_markup() (+4 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (45): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download() (+37 more)

### Community 28 - "re"
Cohesion: 0.12
Nodes (15): _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string(), NotAPdf (+7 more)

### Community 29 - "adapter.ts"
Cohesion: 0.07
Nodes (40): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+32 more)

### Community 30 - "discovery.py"
Cohesion: 0.08
Nodes (28): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+20 more)

### Community 31 - "useSession"
Cohesion: 0.10
Nodes (68): useSecuritySettings(), useSession(), analyzePdf(), errorMessage(), paths, bridge(), invalidate(), AssetRow() (+60 more)

### Community 32 - "pdf.py"
Cohesion: 0.15
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (18): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_start() (+10 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.11
Nodes (22): matching(), verify(), fake_detect(), fake_result(), found(), _row(), test_api_clamav_update_needs_freshclam(), test_api_verify_persists_history_and_audits() (+14 more)

### Community 36 - "models.py"
Cohesion: 0.16
Nodes (7): AIAnalysis, _duration(), _iso(), _json_list(), ReconHost, _uuid(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap()

### Community 37 - "findings.py"
Cohesion: 0.18
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.07
Nodes (34): analysis_messages(), finding_context(), remediation_messages(), cancel_sweep(), start_sweep(), ReconSweep, cancel(), check_range() (+26 more)

### Community 39 - "priority.ts"
Cohesion: 0.09
Nodes (32): clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+24 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "scanning/settings.py"
Cohesion: 0.22
Nodes (9): _file(), _int(), _lab_target(), SettingsError, update(), valid_tag(), validate_defaults(), _write() (+1 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (27): analyze(), risk_score(), build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads() (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.20
Nodes (16): ScanJob, test_jobs_interrupted_by_a_restart_are_marked_failed(), reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected() (+8 more)

### Community 44 - "scans.py"
Cohesion: 0.15
Nodes (9): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), _previous_scan(), scan_delta(), start_scan() (+1 more)

### Community 45 - "DemoNote"
Cohesion: 0.24
Nodes (10): DemoNote(), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+2 more)

### Community 46 - "Scan"
Cohesion: 0.16
Nodes (9): Scan, _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline(), findings(), make_finding() (+1 more)

### Community 47 - "test_recon.py"
Cohesion: 0.11
Nodes (34): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+26 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (30): is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+22 more)

### Community 50 - "Asset"
Cohesion: 0.14
Nodes (17): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+9 more)

### Community 51 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "pdf-scanner.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.20
Nodes (14): generate(), generate_with(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents(), test_options_are_recorded_in_the_audit_log() (+6 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (58): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+50 more)

### Community 56 - "Assets.tsx"
Cohesion: 0.16
Nodes (24): AssetCity(), iso(), Placed, Plate, pts(), groupOf(), band(), shade() (+16 more)

### Community 57 - "time"
Cohesion: 0.08
Nodes (24): active_keys(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run(), get_cached() (+16 more)

### Community 58 - "RegisterView.tsx"
Cohesion: 0.06
Nodes (49): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, FindingSeed, compare(), cvssOf() (+41 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "targets.py"
Cohesion: 0.29
Nodes (3): _allowed_by_lab(), _internal(), resolve()

### Community 64 - "ScanSchedule"
Cohesion: 0.28
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 65 - "AssetSkyline.tsx"
Cohesion: 0.10
Nodes (26): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+18 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Charts.tsx"
Cohesion: 0.29
Nodes (9): ActiveDot(), AXIS, ChartTooltip(), EASE, GRID, MatrixPoint, ScoreTrend(), SeverityBars() (+1 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (18): FakeResponse, finding(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_cached_analysis_is_reused_unless_refreshed(), test_chat_is_grounded_in_workspace_data() (+10 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.08
Nodes (57): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+49 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.13
Nodes (20): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+12 more)

### Community 73 - "prepare"
Cohesion: 0.09
Nodes (17): _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls(), API, Data: migration 8 (needs approval) (+9 more)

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

### Community 78 - "nuclei.py"
Cohesion: 0.12
Nodes (23): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+15 more)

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
Cohesion: 0.10
Nodes (14): _decompress(), fetch(), FetchError, parse(), build(), _cell(), _count(), _cvss_band() (+6 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Reports.tsx"
Cohesion: 0.12
Nodes (30): isFinishedScan(), useActivity(), useReportSchedules(), api, formatDateTime(), ScoreChart(), PlanHistory(), Actions (+22 more)

### Community 85 - "main.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "Scans.tsx"
Cohesion: 0.04
Nodes (80): useAnalysis(), useDatabase(), useFinding(), useFindingRemediation(), useLogs(), useScanDelta(), useScanFindings(), useScanners() (+72 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (54): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+46 more)

### Community 90 - "targets.py"
Cohesion: 0.15
Nodes (10): run_tool(), ScanCancelled, _port(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected(), test_runner_refuses_an_unnormalized_target() (+2 more)

### Community 91 - "parse_target"
Cohesion: 0.27
Nodes (14): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 95 - "test_epss.py"
Cohesion: 0.12
Nodes (25): best(), _connect(), home(), path(), scores(), status(), write(), history() (+17 more)

### Community 96 - "scanning/settings.py"
Cohesion: 0.09
Nodes (23): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+15 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "README.md"
Cohesion: 0.22
Nodes (4): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), VISTA — Frontend Integration Map

### Community 101 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^32.1.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 105 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 111 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.18
Nodes (13): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+5 more)

### Community 113 - "Analyst.tsx"
Cohesion: 0.06
Nodes (59): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), at(), EXTRA_NAV (+51 more)

### Community 115 - "pytest"
Cohesion: 0.11
Nodes (21): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+13 more)

### Community 116 - "tools_health"
Cohesion: 0.19
Nodes (6): tools_health(), _upsert_tool_status(), ToolStatus, status(), detect_all(), detect_tool()

### Community 117 - "test_assets.py"
Cohesion: 0.21
Nodes (7): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited(), test_upgrade_adds_owner_and_os_and_keeps_assets()

### Community 118 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 122 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 123 - "Event"
Cohesion: 0.29
Nodes (5): Event, test_activity_filters_and_limits(), test_full_flow_triggers_verification(), test_plan_with_warnings_needs_acknowledgement(), 1. `Activity.jpeg` — Activity / Audit

### Community 124 - "cn"
Cohesion: 0.05
Nodes (58): framer-motion, lucide-react, react, react-dom, ActivityPage, AnalystPage, App(), AssetsPage (+50 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 134 - "parametrize"
Cohesion: 0.29
Nodes (6): test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys(), test_provider_failures_are_typed(), test_invalid_options(), test_java_versions(), test_non_reports_are_rejected()

### Community 135 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 136 - "options.py"
Cohesion: 0.23
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 137 - "test_zap.py"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 138 - "_execute"
Cohesion: 0.08
Nodes (15): _execute(), FindingSink, ProgressRecorder, _temp_path(), parse_ports(), unresponsive_hosts(), build_command(), log_tail() (+7 more)

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "nim"
Cohesion: 0.50
Nodes (3): nim(), fake_get(), fake_post()

### Community 145 - "parse_output"
Cohesion: 0.29
Nodes (4): parse_output(), ParseStats, test_bad_lines_are_skipped_and_counted(), test_empty_output_parses_to_nothing()

## Knowledge Gaps
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.398) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11375661375661375 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `Scans.tsx`, `intel.py`, `Reports.tsx`?**
  _High betweenness centrality (0.397) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06557377049180328 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `app/__init__.py`, `test_vaoc.py`, `get`?**
  _High betweenness centrality (0.201) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10606060606060606 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.08163265306122448 - nodes in this community are weakly interconnected._