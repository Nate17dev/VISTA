# Graph Report - VISTA_Core_Model_Final  (2026-12-17)

## Corpus Check
- 288 files · ~279,127 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 5, (none) 2, .pptx 2)

## Summary
- 3455 nodes · 9930 edges · 145 communities (124 shown, 21 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 327 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e86d299d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- Badge.tsx
- AnalysisViews.tsx
- test_nuclei.py
- record
- test_registry.py
- models.py
- test_nikto.py
- test_soft404.py
- options.py
- VISTA — Security model
- registry.py
- Scans.tsx
- Recon.tsx
- ai/service.py
- types.ts
- pdf_report.py
- nim_client.py
- ops/service.py
- backend.ts
- ops.py
- App.tsx
- test_template_update_never_passes_duc_with_update_templates
- Activity.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- ai/settings.py
- adapter.ts
- discovery.py
- useSession
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- Asset
- findings.py
- scanning/recon.py
- priority.ts
- VISTA UI Specification — 14 approved references
- AssetGalaxy.tsx
- test_pdf_scanner.py
- test_verification.py
- scans.py
- ServiceOrbit.tsx
- Scan
- test_recon.py
- test_kev.py
- package.json
- prepare
- build
- recon.mjs
- test_reports.py
- devDependencies
- pdf-scanner.mjs
- time
- Remediation.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- diagnose
- VulnerabilityDetails.tsx
- AssetSkyline.tsx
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
- assets_import.py
- migrations.py
- nuclei.py
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- pdf.py
- PDF Security Scanner — Implementation & Test Report
- Reports.tsx
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- Scans.tsx
- ScanningView.tsx
- perl_env
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- test_epss.py
- scanning/settings.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- findings.ts
- mock/recon.ts
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- probe
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- test_scan_schedules.py
- test_scan_schedules.py
- format.ts
- pytest
- tools_health
- backend-client.test.ts
- main.tsx
- parse_stats
- test_api.py
- conftest.py
- bridge.ts
- Finding
- StageTrack.tsx
- VISTA accuracy run 1: OWASP Juice Shop
- detect_ajax
- builder.py
- nsis
- test_zap.py
- build_command
- vite
- allowScripts
- VISTA-Review-Runbook.md
- VISTA — Initial Architecture Audit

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
10. `record()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `UI Implementation Matrix` --references--> `useFindings()`  [INFERRED]
  reports/UI_IMPLEMENTATION_MATRIX.md → src/app/data.ts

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (145 total, 21 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.11
Nodes (21): database_info(), get_scanner(), list_scanners(), logs(), redact(), _with_diagnostics(), _vista_home(), Finding (+13 more)

### Community 1 - "Badge.tsx"
Cohesion: 0.08
Nodes (31): ASSET_HEX, AssetSlice, SeveritySlice, SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, Tier (+23 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.10
Nodes (39): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+31 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.09
Nodes (27): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+19 more)

### Community 4 - "record"
Cohesion: 0.10
Nodes (22): RemediationPlan, propose_remediation(), begin_verification(), _run_verification(), approve(), _confirmed(), _current_for(), export() (+14 more)

### Community 5 - "test_registry.py"
Cohesion: 0.10
Nodes (23): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), validate_path() (+15 more)

### Community 6 - "models.py"
Cohesion: 0.10
Nodes (16): build_component_report(), summary(), _upsert_tool_status(), Config, create_app(), handle_404(), serve_spa(), _serve_spa() (+8 more)

### Community 7 - "test_nikto.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "options.py"
Cohesion: 0.10
Nodes (19): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), _e(), _kv() (+11 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "registry.py"
Cohesion: 0.16
Nodes (18): _browser_paths(), _bundled_driver(), detect_all(), detect_java(), detect_nmap(), _env_path(), _existing(), _home() (+10 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.09
Nodes (65): isFinishedScan(), HudFrame(), PipelineHero(), isOffline(), paths, facetCounts(), toRows(), cn() (+57 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.11
Nodes (37): AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block, DB_PORTS (+29 more)

### Community 14 - "ai/service.py"
Cohesion: 0.10
Nodes (14): _texts(), validate_plan(), chat_system_prompt(), Analysis, BadModelOutput, extract_json(), parse(), Step (+6 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (54): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+46 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.10
Nodes (13): AIError, chat(), _known_hosts(), _raise_for_status(), clean_chat_messages(), test_connection(), _ai_error(), chat() (+5 more)

### Community 18 - "ops/service.py"
Cohesion: 0.12
Nodes (20): get_environment(), get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running() (+12 more)

### Community 19 - "backend.ts"
Cohesion: 0.09
Nodes (34): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_TIMEOUT_MS, downloadPdfExport() (+26 more)

### Community 20 - "ops.py"
Cohesion: 0.17
Nodes (14): _actor(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit(), post_clamav_update() (+6 more)

### Community 21 - "App.tsx"
Cohesion: 0.08
Nodes (41): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+33 more)

### Community 22 - "test_template_update_never_passes_duc_with_update_templates"
Cohesion: 0.28
Nodes (6): template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update(), test_template_update_watchdog_forces_failed_state_if_worker_never_finishes(), _wait_for()

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.07
Nodes (26): Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute(), _finalize(), finalize_session() (+18 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (15): Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+7 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (40): start_scan(), wait_for_scan(), jobs_findings(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found() (+32 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.17
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "adapter.ts"
Cohesion: 0.15
Nodes (16): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+8 more)

### Community 30 - "discovery.py"
Cohesion: 0.08
Nodes (22): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+14 more)

### Community 31 - "useSession"
Cohesion: 0.13
Nodes (56): useSecuritySettings(), useSession(), analyzePdf(), api, errorMessage(), bridge(), invalidate(), AssetRow() (+48 more)

### Community 32 - "reference.ts"
Cohesion: 0.09
Nodes (28): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+20 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.15
Nodes (15): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+7 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "Asset"
Cohesion: 0.10
Nodes (12): Asset, _duration(), _iso(), _json_list(), ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing() (+4 more)

### Community 37 - "findings.py"
Cohesion: 0.22
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.13
Nodes (22): ReconSweep, utcnow(), mark_interrupted(), start_monitor(), loop(), cancel(), create(), discovered() (+14 more)

### Community 39 - "priority.ts"
Cohesion: 0.09
Nodes (31): clamp(), ENVIRONMENT_DELTA, epssPercent(), epssRank(), Factor, KEV_DELTA, prioritize(), round1() (+23 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "AssetGalaxy.tsx"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.06
Nodes (44): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+36 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "scans.py"
Cohesion: 0.08
Nodes (15): _asset_lookup(), cancel_job(), cancel_scan(), _previous_scan(), scan_delta(), start_scan(), _summary(), ensure_safe_argument() (+7 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 46 - "Scan"
Cohesion: 0.13
Nodes (13): Scan, test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_retest_with_failed_requests_is_not_fixed(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan() (+5 more)

### Community 47 - "test_recon.py"
Cohesion: 0.13
Nodes (31): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+23 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "package.json"
Cohesion: 0.10
Nodes (20): author, email, name, description, autoprefixer@^10.4.20, electron-builder@^25.0.5, postcss@^8.4.47, prettier@^3.9.8 (+12 more)

### Community 51 - "prepare"
Cohesion: 0.12
Nodes (11): check_range(), excluded(), parse_cidr(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+3 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "recon.mjs"
Cohesion: 0.09
Nodes (18): api, VistaBridge, playwright-core@^1.63.0, electron, playwright-core, errors, HOME, OUT (+10 more)

### Community 54 - "test_reports.py"
Cohesion: 0.16
Nodes (16): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+8 more)

### Community 55 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, concurrently@^9.0.1, cross-env@^7.0.3, electron@^32.1.2, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1 (+15 more)

### Community 56 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (11): dir, errors, failed, fixtures, HOME, OUT, realErrors, results (+3 more)

### Community 57 - "time"
Cohesion: 0.06
Nodes (33): active_keys(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run() (+25 more)

### Community 58 - "Remediation.tsx"
Cohesion: 0.10
Nodes (46): useAiConfig(), useAnalysis(), AiProviderCard(), useMinuteTick(), aiConfigured(), AiProviderName(), useAiProviderLabel(), AnalystPage() (+38 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "diagnose"
Cohesion: 0.14
Nodes (13): run_diagnostics(), update_templates(), _check(), detect_zap(), diagnose(), _file_readable(), invalidate(), last_diagnostics() (+5 more)

### Community 64 - "VulnerabilityDetails.tsx"
Cohesion: 0.14
Nodes (6): cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), EPSS_ELEVATED, EPSS_HIGH

### Community 65 - "AssetSkyline.tsx"
Cohesion: 0.08
Nodes (43): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+35 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "record"
Cohesion: 0.11
Nodes (24): list_events(), _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details() (+16 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (28): analysis_messages(), finding_context(), remediation_messages(), analyze_finding(), AIAnalysis, FakeResponse, finding(), test_ai_never_overrides_a_scanner_cvss() (+20 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.11
Nodes (42): DemoNote(), RingGauge(), SCANNER_LABEL, tint(), Ranked, Remediation, Legend(), AssetView() (+34 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.13
Nodes (19): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+11 more)

### Community 73 - "prepare"
Cohesion: 0.09
Nodes (18): create_session(), _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls(), API (+10 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 77 - "migrations.py"
Cohesion: 0.12
Nodes (19): _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+11 more)

### Community 78 - "nuclei.py"
Cohesion: 0.10
Nodes (26): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+18 more)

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
Cohesion: 0.21
Nodes (9): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+1 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Reports.tsx"
Cohesion: 0.07
Nodes (50): useActivity(), useAdaptivePoll(), useDatabase(), useFinding(), useFindingRemediation(), useFindings(), useLogs(), useReconRange() (+42 more)

### Community 85 - "main.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.21
Nodes (4): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "Scans.tsx"
Cohesion: 0.06
Nodes (60): isActiveScan(), useScanners(), useScanSchedules(), CommandConsole(), SeverityStrip(), DOT, GLYPH_BG, HealthOrb() (+52 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (50): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+42 more)

### Community 90 - "perl_env"
Cohesion: 0.13
Nodes (11): perl_env(), cfg(), fake_probe(), probe(), _reset_template_update(), _strawberry(), test_nikto_detection_runs_with_the_strawberry_path(), test_perl_env_ignores_perls_that_are_not_strawberry() (+3 more)

### Community 91 - "parse_target"
Cohesion: 0.16
Nodes (19): _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve(), InvalidTarget (+11 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 95 - "test_epss.py"
Cohesion: 0.08
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 96 - "scanning/settings.py"
Cohesion: 0.14
Nodes (17): _actor(), get_scanner_settings(), get_security_settings(), put_scanner_settings(), put_security_settings(), _quarantine_folders(), _file(), _int() (+9 more)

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
Nodes (18): FindingSeed, compare(), cvssOf(), emptyFilter(), FindingFilter, FindingState, haystack(), matches() (+10 more)

### Community 101 - "mock/recon.ts"
Cohesion: 0.17
Nodes (13): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_VIEWS, range(), ssh, STAGES (+5 more)

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 105 - "probe"
Cohesion: 0.21
Nodes (11): _clean(), detect_nuclei(), driver_version(), parse_nuclei_version(), parse_templates_version(), probe(), _templates_info(), test_missing_nuclei_explains_how_to_install() (+3 more)

### Community 111 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 112 - "test_scan_schedules.py"
Cohesion: 0.08
Nodes (34): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+26 more)

### Community 113 - "format.ts"
Cohesion: 0.04
Nodes (83): framer-motion, lucide-react, react, react-dom, react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now (+75 more)

### Community 115 - "pytest"
Cohesion: 0.09
Nodes (22): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+14 more)

### Community 116 - "tools_health"
Cohesion: 0.33
Nodes (3): tools_health(), detect_all(), detect_tool()

### Community 117 - "backend-client.test.ts"
Cohesion: 0.23
Nodes (8): CONNECT_ATTEMPTS, LocalRequestError, requestLocal(), requestOnce(), retryable(), close(), freePort(), listen()

### Community 118 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "conftest.py"
Cohesion: 0.10
Nodes (12): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+4 more)

### Community 122 - "bridge.ts"
Cohesion: 0.18
Nodes (11): SessionState, DataMode, AppInfo, BackendResult, BackendStatus, Bridge, DesktopPrefs, HttpMethod (+3 more)

### Community 123 - "Finding"
Cohesion: 0.18
Nodes (16): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+8 more)

### Community 124 - "StageTrack.tsx"
Cohesion: 0.21
Nodes (10): ScanPipeline(), STATE_STYLE, StateIcon(), Icon(), NODE, SAY, StageTrack(), STARTED (+2 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 134 - "detect_ajax"
Cohesion: 0.24
Nodes (8): browser_version(), detect_ajax(), _major(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_firefox_drivers_need_no_version_match(), test_no_browser_at_all()

### Community 135 - "builder.py"
Cohesion: 0.17
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 136 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 137 - "test_zap.py"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 138 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file()

### Community 139 - "vite"
Cohesion: 0.40
Nodes (4): vite@^5.4.8, @vitejs/plugin-react@^4.3.2, vite, @vitejs/plugin-react

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 144 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `Scans.tsx`, `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.399) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.10510510510510511 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Scans.tsx` to `intel.py`, `Reports.tsx`, `useSession`?**
  _High betweenness centrality (0.398) - this node is a cross-community bridge._
- **Should `Badge.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08108108108108109 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `time`, `test_vaoc.py`, `ops.py`?**
  _High betweenness centrality (0.200) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09619450317124736 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08534850640113797 - nodes in this community are weakly interconnected._