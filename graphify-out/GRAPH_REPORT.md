# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 317 files · ~299,654 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3847 nodes · 11247 edges · 151 communities (138 shown, 13 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 425 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `255684d5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- local_setup.py
- Dashboard.tsx
- Recon.tsx
- Activity.tsx
- test_zap.py
- process.py
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Button
- adapter.ts
- ai/service.py
- pdf_report.py
- remediation.py
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- ScanChamber.tsx
- ops/verify.py
- Scan
- test_remediation.py
- start_scan
- nuclei.py
- adapter.ts
- test_discovery.py
- ServiceOrbit.tsx
- build_command
- registry.py
- intel.py
- test_vaoc.py
- test_testssl.py
- config.py
- ai/settings.py
- ThreatGlobe.tsx
- VISTA UI Specification — 14 approved references
- notify.py
- vite
- test_verification.py
- get
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- reporting/schedules.py
- test_kev.py
- Asset
- time
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- test_correlate.py
- test_security.py
- folders.py
- AssetCity.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- Reports.tsx
- test_discovery.py
- journey.mjs
- mock/recon.ts
- test_epss.py
- scripts
- test_ai.py
- test_notify.py
- ReportSchedule
- coverage_warning
- pdf-scanner.mjs
- compilerOptions
- cn
- findings.ts
- package.json
- Test results (actual, this session)
- vaoc.mjs
- Remediation.tsx
- ReasoningLayers.tsx
- PDF Security Scanner — Implementation & Test Report
- lib/recon.ts
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- ProcessResult
- Scans.tsx
- app/__init__.py
- AIAnalysis
- VISTA — Environment Report
- surface.ts
- test_trivy.py
- soft404.py
- AnalysisViews.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- reporting/schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- findings.py
- generate.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- SurfaceStack.tsx
- _execute
- cvss.py
- ai/settings.py
- VISTA — Setup, configuration and troubleshooting
- options.py
- retest
- InvalidTarget
- ops/service.py
- VISTA — Initial Architecture Audit
- AssetGalaxy.tsx
- cn
- models.py
- CiaTriangleGauge.tsx
- VISTA accuracy run 1: OWASP Juice Shop
- test_cvss_activity.py
- VISTA — Backend API
- The pipeline in code
- conftest.py
- VISTA
- AttackScenario.tsx
- VISTA — Frontend Integration Map
- detect_zap
- version_problem
- build_plan
- nsis
- main.tsx
- put_scanner_settings
- VISTA-Review-Runbook.md
- VistaRequest
- nim
- nikto_origin
- test_api.py
- test_reasoning_model_answer_in_reasoning_content_is_used
- test_gemini_provider_uses_its_openai_compatible_endpoint
- generate.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 91 edges
3. `react` - 80 edges
4. `SkeletonRows()` - 79 edges
5. `start_scan()` - 77 edges
6. `wait_for_scan()` - 76 edges
7. `useSession()` - 74 edges
8. `Scan` - 72 edges
9. `_execute()` - 61 edges
10. `Finding` - 58 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`

## Communities (151 total, 13 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.09
Nodes (24): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+16 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Dashboard.tsx"
Cohesion: 0.07
Nodes (55): Assistant(), Message, RobotFace(), SUGGESTIONS, useActivity(), useAiConfig(), useAnalysis(), at() (+47 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.15
Nodes (27): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort() (+19 more)

### Community 4 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 5 - "test_zap.py"
Cohesion: 0.12
Nodes (19): _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_firefox_drivers_need_no_version_match(), test_invalid_options(), test_java_versions() (+11 more)

### Community 6 - "process.py"
Cohesion: 0.05
Nodes (34): tools_health(), _upsert_tool_status(), ToolStatus, active_keys(), cancel(), forget(), kill_all(), kill_tree() (+26 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (28): _verify_nikto(), on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv() (+20 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.18
Nodes (10): check(), Result, CatchAll, finding(), site(), test_a_site_that_returns_404_for_unknown_paths_keeps_everything(), test_catch_all_hits_are_dropped_and_real_paths_kept(), test_only_the_targets_own_origin_is_fetched() (+2 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.05
Nodes (95): react-router-dom, DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW (+87 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.16
Nodes (11): SEVERITY_BASE, peek(), urlOnHost(), Call, calls, reply, asset(), finding() (+3 more)

### Community 13 - "Button"
Cohesion: 0.07
Nodes (104): useDatabase(), useNotificationSettings(), useScannerSettings(), useSecuritySettings(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs (+96 more)

### Community 14 - "adapter.ts"
Cohesion: 0.11
Nodes (21): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), demoCounts, demoRequest() (+13 more)

### Community 15 - "ai/service.py"
Cohesion: 0.13
Nodes (13): _texts(), validate_plan(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step (+5 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.13
Nodes (9): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts(), build_pdf_report(), _t() (+1 more)

### Community 17 - "remediation.py"
Cohesion: 0.11
Nodes (21): local_setup_run(), test(), approve(), _confirmed(), _current_for(), get_for_finding(), get_remediation(), list_remediations() (+13 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (33): detect_nikto(), last_diagnostics(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), perl_env(), validate_path() (+25 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (37): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, downloadPdfExport() (+29 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.16
Nodes (16): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), test_base_scores_match_reference(), test_invalid_vectors_are_rejected(), _report() (+8 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (60): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+52 more)

### Community 23 - "ScanChamber.tsx"
Cohesion: 0.16
Nodes (25): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+17 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.11
Nodes (21): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _quarantine_folders() (+13 more)

### Community 25 - "Scan"
Cohesion: 0.06
Nodes (36): cancel_job(), cancel_scan(), scan_delta(), Scan, ScanJob, utcnow(), _record_finish(), alert_message() (+28 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (14): finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused(), test_invalid_plan_from_model_is_rejected() (+6 more)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (35): start_scan(), wait_for_scan(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), _nuclei_cve_line(), test_findings_carry_their_best_epss_score(), test_report_includes_epss_in_json_csv_html_and_summary() (+27 more)

### Community 28 - "nuclei.py"
Cohesion: 0.14
Nodes (23): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+15 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (32): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+24 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.11
Nodes (17): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+9 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (22): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+14 more)

### Community 32 - "build_command"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 33 - "registry.py"
Cohesion: 0.12
Nodes (24): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), detect_ajax(), detect_bash(), driver_version() (+16 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (19): post_kev_update(), IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time() (+11 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (21): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+13 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 38 - "ai/settings.py"
Cohesion: 0.17
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 39 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.10
Nodes (20): _actor(), get_settings(), put_settings(), _clip(), _body(), deliver(), DeliveryError, _file() (+12 more)

### Community 42 - "vite"
Cohesion: 0.40
Nodes (4): vite@^8.4.6, @vitejs/plugin-react@^6.4.0, vite, @vitejs/plugin-react

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "get"
Cohesion: 0.08
Nodes (28): list_events(), build_component_report(), summary(), get_sweep(), export(), _actor(), database_info(), get_scanner() (+20 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.09
Nodes (27): cancel_sweep(), ReconSweep, cancel(), check_range(), create(), current_view(), discovered(), _end() (+19 more)

### Community 47 - "test_recon.py"
Cohesion: 0.14
Nodes (32): parse_cidr(), parse_options(), parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep() (+24 more)

### Community 48 - "reporting/schedules.py"
Cohesion: 0.17
Nodes (10): choices(), is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due() (+2 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (31): is_running(), worker(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+23 more)

### Community 50 - "Asset"
Cohesion: 0.09
Nodes (27): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+19 more)

### Community 51 - "time"
Cohesion: 0.11
Nodes (23): _check(), _clean(), detect_all(), detect_nmap(), detect_nuclei(), detect_testssl(), detect_trivy(), diagnose() (+15 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (28): api, VistaBridge, playwright-core@^1.63.0, electron, playwright-core, errors, HOME, OUT (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.15
Nodes (17): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+9 more)

### Community 55 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, electron@^45.8.2, framer-motion@^11.18.2, lucide-react@^0.446.0, prettier@^3.9.8, react@^18.3.1 (+17 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "test_security.py"
Cohesion: 0.07
Nodes (35): _job_spec(), prepare(), SubmissionError, _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target() (+27 more)

### Community 58 - "folders.py"
Cohesion: 0.16
Nodes (13): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), same() (+5 more)

### Community 59 - "AssetCity.tsx"
Cohesion: 0.36
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, band(), shade()

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "Reports.tsx"
Cohesion: 0.18
Nodes (18): useReportSchedules(), Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView(), FORMAT_TONE, historyOf() (+10 more)

### Community 65 - "test_discovery.py"
Cohesion: 0.16
Nodes (9): jobs_findings(), _serve(), _Site, test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(), test_oversized_responses_are_skipped(), test_unreachable_target_gives_an_empty_result() (+1 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 68 - "test_epss.py"
Cohesion: 0.10
Nodes (27): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+19 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.08
Nodes (18): FakeResponse, finding(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_cvss_metric_guidance(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_cached_analysis_is_reused_unless_refreshed() (+10 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.24
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 74 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (11): dir, errors, failed, fixtures, HOME, OUT, realErrors, results (+3 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "cn"
Cohesion: 0.10
Nodes (58): isFinishedScan(), HudFrame(), PipelineHero(), paths, toRows(), bytes(), cn(), rank() (+50 more)

### Community 77 - "findings.ts"
Cohesion: 0.18
Nodes (14): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack(), matches() (+6 more)

### Community 78 - "package.json"
Cohesion: 0.10
Nodes (20): allowScripts, esbuild@0.28.2, author, email, name, description, cross-env@^7.0.3, electron-builder@^26.18.0 (+12 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "Remediation.tsx"
Cohesion: 0.07
Nodes (56): useFinding(), useFindingRemediation(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), SCANNER_LABEL, clamp() (+48 more)

### Community 82 - "ReasoningLayers.tsx"
Cohesion: 0.24
Nodes (11): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), easeOut() (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "lib/recon.ts"
Cohesion: 0.23
Nodes (12): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+4 more)

### Community 85 - "main.ts"
Cohesion: 0.11
Nodes (23): BackendStatus, backendStatus(), isAllowedCall(), maxBodyFor(), onBackendStatus(), queryAllowed(), REPORT_FORMATS, ReportFormat (+15 more)

### Community 86 - "Redactor"
Cohesion: 0.17
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ProcessResult"
Cohesion: 0.20
Nodes (11): update_templates(), start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+3 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.05
Nodes (98): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useAdaptivePoll() (+90 more)

### Community 90 - "app/__init__.py"
Cohesion: 0.08
Nodes (22): Config, load_dataset(), main(), run(), create_app(), handle_404(), serve_spa(), _serve_spa() (+14 more)

### Community 91 - "AIAnalysis"
Cohesion: 0.13
Nodes (9): AIAnalysis, test_a_malformed_response_is_re_asked_once(), test_analysis_without_key_is_unavailable_not_fabricated(), test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys(), test_provider_failures_are_typed(), test_reply_cut_off_before_any_answer_reports_a_clear_error(), test_retired_model_falls_back_to_a_current_one() (+1 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "surface.ts"
Cohesion: 0.19
Nodes (13): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+5 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.10
Nodes (29): OptionError, parse_options(), parse_report(), project(), report(), _scan(), _submit(), test_a_folder_scan_can_be_scheduled() (+21 more)

### Community 95 - "soft404.py"
Cohesion: 0.23
Nodes (5): _probe_path(), same_page(), _shape(), test_a_catch_all_page_with_a_changing_nonce_still_matches(), test_probe_has_the_same_folder_extension_and_slash()

### Community 96 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (17): firstWords(), scenarioSteps(), parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+9 more)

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

### Community 101 - "reporting/schedules.py"
Cohesion: 0.22
Nodes (14): Event, test_activity_filters_and_limits(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation() (+6 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "findings.py"
Cohesion: 0.19
Nodes (13): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+5 more)

### Community 105 - "generate.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 111 - "builder.py"
Cohesion: 0.13
Nodes (10): parse_csv(), build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv() (+2 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.05
Nodes (62): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+54 more)

### Community 113 - "SurfaceStack.tsx"
Cohesion: 0.23
Nodes (10): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+2 more)

### Community 114 - "_execute"
Cohesion: 0.08
Nodes (18): _execute(), on_stderr(), FindingSink, _temp_path(), error_warning(), last_stats(), parse_stats(), unresponsive_hosts() (+10 more)

### Community 115 - "cvss.py"
Cohesion: 0.19
Nodes (11): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+3 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.08
Nodes (22): AIError, available_models(), chat(), _pick_fallback_model(), _raise_for_status(), analysis_messages(), chat_system_prompt(), finding_context() (+14 more)

### Community 117 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 118 - "options.py"
Cohesion: 0.23
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 119 - "retest"
Cohesion: 0.19
Nodes (12): exposure_findings(), parse_ports(), ToolFailed, _available(), _nuclei_target(), _nuclei_template(), retest(), _retest_trivy() (+4 more)

### Community 120 - "InvalidTarget"
Cohesion: 0.11
Nodes (14): _asset_lookup(), start_scan(), _clean(), ImportError_, parse_nmap(), plan(), run_tool(), ScanCancelled (+6 more)

### Community 121 - "ops/service.py"
Cohesion: 0.08
Nodes (33): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+25 more)

### Community 122 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 123 - "AssetGalaxy.tsx"
Cohesion: 0.11
Nodes (25): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+17 more)

### Community 124 - "cn"
Cohesion: 0.05
Nodes (58): framer-motion, lucide-react, react, react-dom, ActivityPage, AnalystPage, App(), AssetsPage (+50 more)

### Community 125 - "models.py"
Cohesion: 0.10
Nodes (10): Diagnosis, _duration(), _iso(), _json_list(), _uuid(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline() (+2 more)

### Community 126 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_cvss_activity.py"
Cohesion: 0.14
Nodes (13): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_severity_bands(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows() (+5 more)

### Community 129 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 132 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 133 - "AttackScenario.tsx"
Cohesion: 0.43
Nodes (6): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt()

### Community 134 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 135 - "detect_zap"
Cohesion: 0.28
Nodes (8): detect_java(), detect_zap(), parse_java_major(), _version_key(), zap_candidates(), zap_jar_version(), test_jar_version_from_its_name(), test_old_java_is_reported()

### Community 136 - "version_problem"
Cohesion: 0.50
Nodes (3): parse_version(), version_problem(), test_compromised_and_old_releases_are_refused()

### Community 137 - "build_plan"
Cohesion: 0.08
Nodes (25): ajax_job(), build_command(), build_plan(), free_port(), OptionError, origin(), outside(), parse_options() (+17 more)

### Community 138 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 139 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 140 - "put_scanner_settings"
Cohesion: 0.33
Nodes (5): put_scanner_settings(), detect_perl(), invalidate(), parse_perl_version(), test_perl_detection_skips_git_perl()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "nim"
Cohesion: 0.50
Nodes (3): nim(), fake_get(), fake_post()

### Community 150 - "generate.py"
Cohesion: 0.21
Nodes (8): download_report(), _format(), generate_report(), _path(), build_report(), render(), render_text(), test_export_pipeline_renders_sarif_and_gates()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.375) - this node is a cross-community bridge._
- **Should `harness.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08879492600422834 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Remediation.tsx`, `Scans.tsx`, `intel.py`, `cn`?**
  _High betweenness centrality (0.374) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `app/__init__.py`, `test_vaoc.py`?**
  _High betweenness centrality (0.191) - this node is a cross-community bridge._
- **Should `Dashboard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07067307692307692 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14532019704433496 - nodes in this community are weakly interconnected._