# Graph Report - VISTA_Core_Model_Final  (2026-12-15)

## Corpus Check
- 284 files · ~271,250 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .csv 5, .pptx 4, (none) 2)

## Summary
- 3396 nodes · 9822 edges · 147 communities (130 shown, 17 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 351 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `72df289c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- react
- AnalysisViews.tsx
- test_nuclei.py
- record
- test_registry.py
- process.py
- test_nikto.py
- test_soft404.py
- conftest.py
- VISTA — Security model
- scanning/settings.py
- Scans.tsx
- Recon.tsx
- ai/service.py
- types.ts
- test_discovery.py
- Assets.tsx
- ops/service.py
- backend.ts
- scanning/settings.py
- models.py
- start_template_update
- Activity.tsx
- ops/verify.py
- jobs.py
- scanning/schedules.py
- start_scan
- ai/settings.py
- mock/recon.ts
- Reports.tsx
- data.ts
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- nuclei.py
- surface.ts
- scanning/recon.py
- priority.ts
- VISTA UI Specification — 14 approved references
- app/__init__.py
- test_pdf_scanner.py
- test_verification.py
- test_remediation.py
- ServiceOrbit.tsx
- Scan
- test_recon.py
- AIError
- test_kev.py
- adapter.ts
- cvss.py
- build
- pdf-scanner.mjs
- test_reports.py
- package.json
- re
- process.py
- Analyst.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- findings.py
- test_nuclei.py
- PriorityWheel.tsx
- journey.mjs
- record
- VISTA — Architecture
- scripts
- json
- Vulnerabilities.tsx
- ReportSchedule
- prepare
- test_security.py
- compilerOptions
- scanning/verify.py
- migrations.py
- Severity
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- threading
- PDF Security Scanner — Implementation & Test Report
- Assets.tsx
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- Scans.tsx
- ScanningView.tsx
- session.tsx
- assets_import.py
- VISTA — Environment Report
- test_report_schedules.py
- test_zap.py
- test_epss.py
- Badge.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- ScanSchedule
- VISTA — Backend API
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- test_scan_schedules.py
- App.tsx
- VISTA — Setup, configuration and troubleshooting
- upgrade
- formats.py
- pdf_report.py
- parse_stats
- lib/recon.ts
- test_api.py
- PdfScanner.tsx
- VISTA — Frontend Integration Map
- ops.py
- VISTA accuracy run 1: OWASP Juice Shop
- reports.py
- pdf.py
- builder.py
- build_plan
- validate_path
- scheduling.py
- query.ts
- build_command
- detect_nikto
- Scheduled scans: design
- VISTA — Initial Architecture Audit
- Configuration
- build_command

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 79 edges
3. `useSession()` - 72 edges
4. `Button` - 67 edges
5. `SkeletonRows()` - 60 edges
6. `start_scan()` - 59 edges
7. `wait_for_scan()` - 57 edges
8. `errorMessage()` - 54 edges
9. `invalidate()` - 53 edges
10. `Scan` - 52 edges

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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

## Communities (147 total, 17 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.11
Nodes (28): _check(), _clean(), detect_all(), detect_java(), detect_nmap(), detect_zap(), diagnose(), _env_path() (+20 more)

### Community 1 - "react"
Cohesion: 0.06
Nodes (45): framer-motion, lucide-react, react, react-dom, STAGES, ScanPipeline(), STATE_STYLE, StateIcon() (+37 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.09
Nodes (40): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+32 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.14
Nodes (17): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), test_command_asks_for_json_stats() (+9 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (18): begin_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation() (+10 more)

### Community 5 - "test_registry.py"
Cohesion: 0.10
Nodes (21): detect_nuclei(), last_diagnostics(), parse_nuclei_version(), perl_env(), cfg(), fake_probe(), probe(), _reset_template_update() (+13 more)

### Community 6 - "process.py"
Cohesion: 0.09
Nodes (11): kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run_tool(), ScanCancelled, detect_all() (+3 more)

### Community 7 - "test_nikto.py"
Cohesion: 0.12
Nodes (18): on_line(), failures(), _is_fail(), parse_csv(), parse_json(), parse_output(), parse_text(), parse_text_line() (+10 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "conftest.py"
Cohesion: 0.10
Nodes (12): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+4 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "scanning/settings.py"
Cohesion: 0.10
Nodes (25): _asset_lookup(), _lab_target(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port() (+17 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.07
Nodes (79): isFinishedScan(), useScannerSettings(), HudFrame(), PipelineHero(), SecurityScore(), TONE, DOT, GLYPH_BG (+71 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.12
Nodes (50): useReconRanges(), AddressSpaceMap(), SeverityStrip(), plural(), assetFor(), isDbPort(), isWebPort(), serviceSummary() (+42 more)

### Community 14 - "ai/service.py"
Cohesion: 0.13
Nodes (12): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+4 more)

### Community 15 - "types.ts"
Cohesion: 0.06
Nodes (49): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+41 more)

### Community 16 - "test_discovery.py"
Cohesion: 0.14
Nodes (9): jobs_findings(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found() (+1 more)

### Community 17 - "Assets.tsx"
Cohesion: 0.08
Nodes (33): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+25 more)

### Community 18 - "ops/service.py"
Cohesion: 0.15
Nodes (16): get_environment(), ToolHealthCheck, _dir_status(), effective_state(), environment(), is_running(), latest(), _memory() (+8 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "scanning/settings.py"
Cohesion: 0.07
Nodes (33): list_events(), get_analysis(), get_config(), get_asset(), list_assets(), get_sweep(), _actor(), database_info() (+25 more)

### Community 21 - "models.py"
Cohesion: 0.09
Nodes (14): _known_hosts(), _upsert_tool_status(), Asset, _duration(), _iso(), _json_list(), ToolStatus, _uuid() (+6 more)

### Community 22 - "start_template_update"
Cohesion: 0.21
Nodes (10): start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update() (+2 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.05
Nodes (43): Diagnosis, ScanJob, generate_diagnosis(), discover(), Discovery, _get(), _NoRedirect, nuclei_bases() (+35 more)

### Community 26 - "scanning/schedules.py"
Cohesion: 0.18
Nodes (13): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+5 more)

### Community 27 - "start_scan"
Cohesion: 0.08
Nodes (28): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download() (+20 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.12
Nodes (17): chat(), ensure_available(), _raise_for_status(), api_key(), _env_defaults(), key_status(), load(), _number() (+9 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 30 - "Reports.tsx"
Cohesion: 0.15
Nodes (22): SeverityDonut(), emptyCounts(), severityCounts(), REPORT_SECTIONS, ReportSection, Actions, DeckView(), DEFAULT_OPTIONS (+14 more)

### Community 31 - "data.ts"
Cohesion: 0.05
Nodes (59): useDatabase(), useLogs(), useReportSchedules(), useSession(), CommandConsole(), HealthOrb(), cveUrl(), cweUrl() (+51 more)

### Community 32 - "reference.ts"
Cohesion: 0.08
Nodes (29): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+21 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (20): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), freshclam_for(), history(), _parse_build_time() (+12 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (24): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+16 more)

### Community 36 - "nuclei.py"
Cohesion: 0.23
Nodes (9): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+1 more)

### Community 37 - "surface.ts"
Cohesion: 0.11
Nodes (24): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+16 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.07
Nodes (35): ReconHost, ReconSweep, utcnow(), start(), loop(), cancel(), check_range(), create() (+27 more)

### Community 39 - "priority.ts"
Cohesion: 0.08
Nodes (36): compare(), cvssOf(), emptyFilter(), FindingFilter, FindingState, haystack(), matches(), Row (+28 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "app/__init__.py"
Cohesion: 0.15
Nodes (10): create_app(), handle_404(), serve_spa(), _serve_spa(), active_keys(), require_api_token(), token_is_valid(), register_socket_events() (+2 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (27): analyze(), risk_score(), build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads() (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "test_remediation.py"
Cohesion: 0.08
Nodes (15): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), finding(), no_verification_thread(), plan() (+7 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 46 - "Scan"
Cohesion: 0.15
Nodes (9): build_component_report(), summary(), cancel_job(), cancel_scan(), get_scan(), list_scans(), Scan, cancel_session() (+1 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (32): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+24 more)

### Community 48 - "AIError"
Cohesion: 0.14
Nodes (10): AIError, chat_system_prompt(), chat(), clean_chat_messages(), test_connection(), workspace_summary(), _ai_error(), chat() (+2 more)

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (30): is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+22 more)

### Community 50 - "adapter.ts"
Cohesion: 0.22
Nodes (11): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, DEMO_SCANS (+3 more)

### Community 51 - "cvss.py"
Cohesion: 0.15
Nodes (14): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+6 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "pdf-scanner.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.16
Nodes (16): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+8 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (58): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+50 more)

### Community 56 - "re"
Cohesion: 0.12
Nodes (15): _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string(), NotAPdf (+7 more)

### Community 57 - "process.py"
Cohesion: 0.15
Nodes (17): forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_arguments_must_be_a_list_of_strings(), test_callback_errors_do_not_stop_reading() (+9 more)

### Community 58 - "Analyst.tsx"
Cohesion: 0.11
Nodes (36): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), useAnalysis(), AiProviderName(), useAiProviderLabel() (+28 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "findings.py"
Cohesion: 0.30
Nodes (8): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev()

### Community 64 - "test_nuclei.py"
Cohesion: 0.10
Nodes (18): dedupe(), _dict(), parse_line(), parse_output(), ParseStats, unresponsive_hosts(), _event(), templates() (+10 more)

### Community 65 - "PriorityWheel.tsx"
Cohesion: 0.39
Nodes (8): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "record"
Cohesion: 0.12
Nodes (19): _apply_authorization(), create_asset(), import_assets(), set_authorization(), set_details(), _text(), cancel_sweep(), create_range() (+11 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (27): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, finding(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation() (+19 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.09
Nodes (48): DemoNote(), ThreatSpectrum(), ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), SCANNER_LABEL, tint(), Ranked (+40 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.15
Nodes (17): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _when(), ReportSchedule (+9 more)

### Community 73 - "prepare"
Cohesion: 0.13
Nodes (10): start_scan(), create_session(), _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls() (+2 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.14
Nodes (18): _run_verification(), Finding, ParsedFinding, build_command(), exposure_findings(), parse_ports(), ToolFailed, _available() (+10 more)

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "Severity"
Cohesion: 0.15
Nodes (21): ASSET_HEX, AssetSlice, DonutTooltip(), SeveritySlice, SPECTRUM, ACCENT_HEX, AI_HEX, SEVERITIES (+13 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "threading"
Cohesion: 0.13
Nodes (9): Config, _vista_home(), configure_logging(), mark_interrupted(), start_monitor(), loop(), main(), pick_free_port() (+1 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Assets.tsx"
Cohesion: 0.08
Nodes (42): react-router-dom, at(), EXTRA_NAV, NAV, NAV_ITEMS, NavGroup, navGroupFor(), NavItem (+34 more)

### Community 85 - "store.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "Scans.tsx"
Cohesion: 0.10
Nodes (45): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useActivity() (+37 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (55): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+47 more)

### Community 90 - "session.tsx"
Cohesion: 0.11
Nodes (25): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+17 more)

### Community 91 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.19
Nodes (15): download(), latest_slot(), output_dir(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot() (+7 more)

### Community 94 - "test_zap.py"
Cohesion: 0.12
Nodes (18): parse_report(), plan_failures(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized(), test_fingerprint_is_stable_across_instance_order(), test_html_is_reduced_to_text_and_solution_kept(), test_invalid_options() (+10 more)

### Community 95 - "test_epss.py"
Cohesion: 0.08
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 96 - "Badge.tsx"
Cohesion: 0.12
Nodes (15): Tier, CvssSource, JobStatus, RemediationOutcome, ScanStatus, JOB_STATUS, JobStatusBadge(), OUTCOME (+7 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "ScanSchedule"
Cohesion: 0.22
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 101 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^32.1.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 105 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 111 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 112 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 113 - "App.tsx"
Cohesion: 0.12
Nodes (28): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+20 more)

### Community 114 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 115 - "upgrade"
Cohesion: 0.22
Nodes (8): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 116 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 118 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 120 - "lib/recon.ts"
Cohesion: 0.18
Nodes (14): AUTH, BlockScope, OUT, Block, DB_PORTS, hilbert(), intToIp(), ipToInt() (+6 more)

### Community 122 - "PdfScanner.tsx"
Cohesion: 0.17
Nodes (17): TitleBar(), WindowButton(), analyzePdf(), paths, bridge(), AnalysisPanel(), FindingRow(), HistoryRow() (+9 more)

### Community 124 - "VISTA — Frontend Integration Map"
Cohesion: 0.50
Nodes (4): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), VISTA — Frontend Integration Map

### Community 125 - "ops.py"
Cohesion: 0.17
Nodes (14): _actor(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status(), _limit() (+6 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.12
Nodes (15): Coverage, Detection against Juice Shop's challenge list, Findings, Findings, checked one by one, Nikto (after run 3), Nikto-only scan of Juice Shop, Nikto with the catch-all check, Result in one line (+7 more)

### Community 130 - "reports.py"
Cohesion: 0.20
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

### Community 135 - "pdf.py"
Cohesion: 0.15
Nodes (10): create_analysis(), delete_analysis(), _emit(), _get(), get_analysis(), list_analyses(), sanitize_filename(), PdfAnalysis (+2 more)

### Community 136 - "builder.py"
Cohesion: 0.16
Nodes (9): export_analysis(), build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv() (+1 more)

### Community 137 - "build_plan"
Cohesion: 0.15
Nodes (12): build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls(), test_zap_plan_without_discovery_is_unchanged() (+4 more)

### Community 138 - "validate_path"
Cohesion: 0.16
Nodes (13): nikto_candidates(), nikto_script_in(), parse_nikto_version(), validate_path(), _checkout(), test_configured_nikto_folder_is_used(), test_nikto_folder_resolves_to_its_script(), test_nikto_found_in_a_common_folder_and_removed_script_reported() (+5 more)

### Community 139 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 140 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 141 - "build_command"
Cohesion: 0.19
Nodes (9): build_command(), NiktoOptions, OptionError, parse_options(), test_command_uses_perl_and_allowlisted_flags(), test_defaults_prefer_json_when_supported(), test_invalid_options_are_rejected(), test_ssl_modes() (+1 more)

### Community 142 - "detect_nikto"
Cohesion: 0.18
Nodes (9): detect_nikto(), detect_perl(), nikto_output_formats(), parse_perl_version(), test_antivirus_blocked_nikto_is_reported(), test_nikto_formats_follow_version(), test_nikto_without_ssl_module_is_degraded(), test_perl_detection_skips_git_perl() (+1 more)

### Community 143 - "Scheduled scans: design"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 144 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 145 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `data.ts`?**
  _High betweenness centrality (0.419) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10796221322537113 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `data.ts` to `Scans.tsx`, `intel.py`?**
  _High betweenness centrality (0.418) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.06497175141242938 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `threading`, `ops.py`?**
  _High betweenness centrality (0.213) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09178743961352658 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._