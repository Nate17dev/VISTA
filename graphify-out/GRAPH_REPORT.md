# Graph Report - VISTA_Core_Model_Final  (2026-12-15)

## Corpus Check
- 277 files · ~263,760 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .csv 5, .pptx 4, (none) 2)

## Summary
- 3275 nodes · 9495 edges · 147 communities (129 shown, 18 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 302 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8d7cc337`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- react
- AnalysisViews.tsx
- test_nuclei.py
- record
- ScanningView.tsx
- Recon.tsx
- test_nikto.py
- test_soft404.py
- conftest.py
- VISTA — Security model
- targets.py
- cn
- Button
- ai/service.py
- types.ts
- discovery.py
- Assets.tsx
- ops/service.py
- backend.ts
- diagnose
- models.py
- start_template_update
- Activity.tsx
- ops/verify.py
- jobs.py
- epss.py
- test_scanner_api.py
- ai/settings.py
- adapter.ts
- Scans.tsx
- Tools.tsx
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- nuclei.py
- test_remediation.py
- scanning/recon.py
- console-logic.test.ts
- VISTA UI Specification — 14 approved references
- app/__init__.py
- test_pdf_scanner.py
- test_verification.py
- re
- ServiceOrbit.tsx
- get
- test_recon.py
- test_registry.py
- test_kev.py
- retest
- cvss.py
- build
- recon.mjs
- test_reports.py
- package.json
- findings.ts
- process.py
- Remediation.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- findings.py
- start_scan
- PriorityWheel.tsx
- journey.mjs
- scanning/settings.py
- VISTA — Architecture
- scripts
- json
- pipeline.ts
- ReportSchedule
- _job_spec
- test_security.py
- compilerOptions
- Scan
- migrations.py
- format.ts
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- pdf.py
- PDF Security Scanner — Implementation & Test Report
- test_zap.py
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- surface.ts
- SessionProvider
- probe
- normalize_target
- VISTA — Environment Report
- test_report_schedules.py
- build_plan
- test_epss.py
- VISTA — Initial Architecture Audit
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- test_discovery.py
- VISTA — Backend API
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- load
- App.tsx
- VISTA — Setup, configuration and troubleshooting
- config.py
- formats.py
- pdf_report.py
- parse_stats
- schedules.py
- pdf-scanner.mjs
- ScanChamber.tsx
- backend-client.test.ts
- main.tsx
- time
- VISTA accuracy run 1: OWASP Juice Shop
- test_api.py
- reports.py
- ref_node_path
- monitor_once
- Toast.tsx
- VISTA — Frontend Integration Map
- electron
- _internal
- allowScripts
- NetworkField.tsx
- author
- test_unterminated_objects_parse_in_linear_time

## God Nodes (most connected - your core abstractions)
1. `cn()` - 170 edges
2. `react` - 78 edges
3. `Button` - 77 edges
4. `useSession()` - 69 edges
5. `SkeletonRows()` - 67 edges
6. `start_scan()` - 56 edges
7. `errorMessage()` - 52 edges
8. `wait_for_scan()` - 51 edges
9. `invalidate()` - 51 edges
10. `lucide-react` - 49 edges

## Surprising Connections (you probably didn't know these)
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `The pipeline in code` --references--> `_store()`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/jobs.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`

## Communities (147 total, 18 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.14
Nodes (22): detect_all(), detect_java(), detect_nmap(), detect_zap(), _env_path(), _existing(), _file_readable(), _home() (+14 more)

### Community 1 - "react"
Cohesion: 0.05
Nodes (62): framer-motion, lucide-react, react, react-dom, react-router-dom, Assistant(), Message, RobotFace() (+54 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.05
Nodes (66): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+58 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.14
Nodes (17): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), test_command_asks_for_json_stats() (+9 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (21): list_events(), get_analysis(), list_assets(), get_sweep(), approve(), _confirmed(), _current_for(), export() (+13 more)

### Community 5 - "ScanningView.tsx"
Cohesion: 0.15
Nodes (15): ENGINE_TONE, currentStep(), Step, EngineCard(), engineDetail(), EnginesPanel(), ipOf(), LogLine (+7 more)

### Community 6 - "Recon.tsx"
Cohesion: 0.11
Nodes (36): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block, DB_PORTS (+28 more)

### Community 7 - "test_nikto.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "conftest.py"
Cohesion: 0.10
Nodes (12): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+4 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "targets.py"
Cohesion: 0.19
Nodes (17): prepare(), _allowed_by_lab(), check_destination(), DestinationRefused, parse_target(), resolve(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it() (+9 more)

### Community 12 - "cn"
Cohesion: 0.08
Nodes (78): isFinishedScan(), HudFrame(), SecurityScore(), TONE, StatusGlyph(), StatusIndicator(), analyzePdf(), isOffline() (+70 more)

### Community 13 - "Button"
Cohesion: 0.10
Nodes (71): useDatabase(), LoginScreen(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR, THEME_KEY (+63 more)

### Community 14 - "ai/service.py"
Cohesion: 0.08
Nodes (22): AIError, chat(), _raise_for_status(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan (+14 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (53): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+45 more)

### Community 16 - "discovery.py"
Cohesion: 0.12
Nodes (14): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+6 more)

### Community 17 - "Assets.tsx"
Cohesion: 0.09
Nodes (41): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, band(), daysSince() (+33 more)

### Community 18 - "ops/service.py"
Cohesion: 0.10
Nodes (24): _actor(), get_environment(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit(), post_clamav_update() (+16 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), callBackend() (+34 more)

### Community 20 - "diagnose"
Cohesion: 0.20
Nodes (8): _actor(), put_scanner_settings(), put_security_settings(), run_diagnostics(), detect_perl(), invalidate(), parse_perl_version(), test_perl_detection_skips_git_perl()

### Community 21 - "models.py"
Cohesion: 0.07
Nodes (18): tools_health(), _upsert_tool_status(), Asset, _duration(), _iso(), _json_list(), ReconHost, ToolStatus (+10 more)

### Community 22 - "start_template_update"
Cohesion: 0.20
Nodes (11): update_templates(), start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+3 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.09
Nodes (20): Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), _execute(), _finalize(), finalize_session(), FindingSink (+12 more)

### Community 26 - "epss.py"
Cohesion: 0.16
Nodes (9): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), to_json() (+1 more)

### Community 27 - "test_scanner_api.py"
Cohesion: 0.09
Nodes (9): test_bad_finding_queries_are_rejected(), test_concurrency_limit_queues_extra_jobs(), test_findings_filters(), test_nikto_job_parses_its_structured_output(), test_nuclei_options_reach_the_command(), test_one_job_can_be_cancelled_without_the_others(), test_scan_options_are_validated(), test_selected_scanners_only() (+1 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.15
Nodes (16): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+8 more)

### Community 29 - "adapter.ts"
Cohesion: 0.11
Nodes (23): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, host() (+15 more)

### Community 30 - "Scans.tsx"
Cohesion: 0.07
Nodes (63): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), useActivity(), useAdaptivePoll(), useAssets(), useCurrentFindings() (+55 more)

### Community 31 - "Tools.tsx"
Cohesion: 0.05
Nodes (30): useLogs(), CommandConsole(), DOT, GLYPH_BG, HealthOrb(), StatusTone, TEXT, TONE_RGB (+22 more)

### Community 32 - "reference.ts"
Cohesion: 0.09
Nodes (24): daysAgo(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS, assetId(), AssetSeed (+16 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.14
Nodes (17): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+9 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (24): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+16 more)

### Community 36 - "nuclei.py"
Cohesion: 0.09
Nodes (27): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+19 more)

### Community 37 - "test_remediation.py"
Cohesion: 0.09
Nodes (14): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+6 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.08
Nodes (29): ReconSweep, utcnow(), mark_interrupted(), start_monitor(), loop(), cancel(), check_range(), create() (+21 more)

### Community 39 - "console-logic.test.ts"
Cohesion: 0.24
Nodes (9): SEVERITY_BASE, Call, calls, reply, asset(), finding(), job(), remediation() (+1 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "app/__init__.py"
Cohesion: 0.13
Nodes (12): build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), active_keys(), require_api_token() (+4 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (24): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_clean_pdf_scores_clean() (+16 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "re"
Cohesion: 0.14
Nodes (17): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+9 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (23): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+15 more)

### Community 46 - "get"
Cohesion: 0.11
Nodes (20): _apply_authorization(), create_asset(), get_asset(), import_assets(), set_authorization(), set_details(), _text(), cancel_sweep() (+12 more)

### Community 47 - "test_recon.py"
Cohesion: 0.10
Nodes (36): parse_options(), parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+28 more)

### Community 48 - "test_registry.py"
Cohesion: 0.08
Nodes (28): detect_nikto(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), perl_env(), validate_path(), _checkout() (+20 more)

### Community 49 - "test_kev.py"
Cohesion: 0.08
Nodes (34): get_epss_status(), get_kev_status(), history(), is_running(), fetch(), FetchError, home(), invalidate() (+26 more)

### Community 50 - "retest"
Cohesion: 0.10
Nodes (16): build_command(), exposure_findings(), parse_ports(), unresponsive_hosts(), run_tool(), ScanCancelled, ToolFailed, _available() (+8 more)

### Community 51 - "cvss.py"
Cohesion: 0.11
Nodes (22): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+14 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 55 - "package.json"
Cohesion: 0.06
Nodes (40): description, devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0 (+32 more)

### Community 56 - "findings.ts"
Cohesion: 0.18
Nodes (14): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+6 more)

### Community 57 - "process.py"
Cohesion: 0.07
Nodes (27): cancel_session(), cancel(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult (+19 more)

### Community 58 - "Remediation.tsx"
Cohesion: 0.10
Nodes (42): useAiConfig(), useAnalysis(), useFindingRemediation(), AiProviderName(), useAiProviderLabel(), formatDateTime(), RemediationPlan, AnalystPage() (+34 more)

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
Cohesion: 0.16
Nodes (10): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+2 more)

### Community 64 - "start_scan"
Cohesion: 0.14
Nodes (23): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), _nuclei_cve_line(), test_findings_carry_their_best_epss_score(), test_report_includes_epss_in_json_csv_html_and_summary() (+15 more)

### Community 65 - "PriorityWheel.tsx"
Cohesion: 0.39
Nodes (8): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "scanning/settings.py"
Cohesion: 0.15
Nodes (14): _asset_lookup(), _file(), _int(), _lab_target(), SettingsError, validate_defaults(), _write(), _port() (+6 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (28): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+20 more)

### Community 71 - "pipeline.ts"
Cohesion: 0.20
Nodes (20): EngineModel, engineModels(), arcPath(), polar(), RadarScope(), RingModel, ScanRadar(), jobDetail() (+12 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "_job_spec"
Cohesion: 0.21
Nodes (5): _job_spec(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls()

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_runner_refuses_an_unnormalized_target(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Scan"
Cohesion: 0.08
Nodes (25): _run_verification(), database_info(), get_scanner(), list_scanners(), logs(), redact(), _with_diagnostics(), cancel_job() (+17 more)

### Community 77 - "migrations.py"
Cohesion: 0.25
Nodes (10): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+2 more)

### Community 78 - "format.ts"
Cohesion: 0.04
Nodes (113): recharts, DemoNote(), RingGauge(), ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice (+105 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "pdf.py"
Cohesion: 0.14
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "test_zap.py"
Cohesion: 0.14
Nodes (16): parse_report(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_configured_jar_path_is_validated(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized(), test_fingerprint_is_stable_across_instance_order(), test_html_is_reduced_to_text_and_solution_kept(), test_invalid_options() (+8 more)

### Community 85 - "store.ts"
Cohesion: 0.27
Nodes (10): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+2 more)

### Community 86 - "Redactor"
Cohesion: 0.16
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "surface.ts"
Cohesion: 0.23
Nodes (11): ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind, portOf() (+3 more)

### Community 89 - "SessionProvider"
Cohesion: 0.25
Nodes (8): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), demoCounts, getMode(), onModeChange(), setMode()

### Community 90 - "probe"
Cohesion: 0.24
Nodes (10): _clean(), detect_nuclei(), parse_nuclei_version(), parse_templates_version(), probe(), _templates_info(), test_missing_nuclei_explains_how_to_install(), test_nuclei_with_templates_is_ready() (+2 more)

### Community 91 - "normalize_target"
Cohesion: 0.27
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (12): output_dir(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+4 more)

### Community 94 - "build_plan"
Cohesion: 0.15
Nodes (12): build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls(), test_zap_plan_without_discovery_is_unchanged() (+4 more)

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (28): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+20 more)

### Community 96 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "test_discovery.py"
Cohesion: 0.11
Nodes (15): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published() (+7 more)

### Community 101 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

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
Cohesion: 0.23
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 112 - "load"
Cohesion: 0.20
Nodes (8): get_scanner_settings(), get_security_settings(), _quarantine_folders(), load(), _merge(), cfg(), _reset_template_update(), test_old_java_is_reported()

### Community 113 - "App.tsx"
Cohesion: 0.15
Nodes (23): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), shouldBoot() (+15 more)

### Community 114 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 115 - "config.py"
Cohesion: 0.15
Nodes (8): Config, _vista_home(), configure_logging(), start(), loop(), main(), pick_free_port(), resolve_static_folder()

### Community 116 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 118 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 120 - "schedules.py"
Cohesion: 0.22
Nodes (10): is_due(), latest_slot(), _local(), newest_scan(), next_slot(), run(), run_due(), _slug() (+2 more)

### Community 121 - "pdf-scanner.mjs"
Cohesion: 0.14
Nodes (9): dir, errors, failed, fixtures, HOME, OUT, realErrors, results (+1 more)

### Community 122 - "ScanChamber.tsx"
Cohesion: 0.24
Nodes (13): byReported(), CARD, ChamberTarget, EngineState, engineStatusText(), findingTag(), laneX(), laneY() (+5 more)

### Community 124 - "backend-client.test.ts"
Cohesion: 0.23
Nodes (8): CONNECT_ATTEMPTS, LocalRequestError, requestLocal(), requestOnce(), retryable(), close(), freePort(), listen()

### Community 125 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 126 - "time"
Cohesion: 0.24
Nodes (6): _check(), diagnose(), last_diagnostics(), get_cached(), set_cached(), test_diagnostics_report_each_check()

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.12
Nodes (15): Coverage, Detection against Juice Shop's challenge list, Findings, Findings, checked one by one, Nikto (after run 3), Nikto-only scan of Juice Shop, Nikto with the catch-all check, Result in one line (+7 more)

### Community 130 - "reports.py"
Cohesion: 0.23
Nodes (7): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render()

### Community 133 - "ref_node_path"
Cohesion: 0.25
Nodes (4): vite@^5.4.8, vite, files(), ROOT

### Community 134 - "monitor_once"
Cohesion: 0.38
Nodes (4): ToolHealthCheck, latest(), monitor_once(), _persist()

### Community 135 - "Toast.tsx"
Cohesion: 0.33
Nodes (5): Ctx, ICON, Toast, ToastApi, ToastTone

### Community 136 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 137 - "electron"
Cohesion: 0.40
Nodes (4): api, VistaBridge, electron@^32.1.2, electron

### Community 139 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 140 - "NetworkField.tsx"
Cohesion: 0.67
Nodes (3): mulberry32(), NetworkField(), Node

### Community 141 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.405) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.135632183908046 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `intel.py`, `Remediation.tsx`, `Scans.tsx`, `Tools.tsx`?**
  _High betweenness centrality (0.404) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.05280437756497948 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_kev.py`, `ops/service.py`, `test_epss.py`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05081081081081081 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._