# Graph Report - VISTA_Core_Model_Final  (2026-12-17)

## Corpus Check
- 288 files · ~279,787 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 5, (none) 2, .pptx 2)

## Summary
- 3471 nodes · 9950 edges · 150 communities (128 shown, 22 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 319 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8e1c38ad`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- data.ts
- AnalysisViews.tsx
- test_nuclei.py
- record
- test_registry.py
- app/__init__.py
- test_nikto.py
- test_soft404.py
- reports.py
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
- start_template_update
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
- _iso
- findings.py
- scanning/recon.py
- console-logic.test.ts
- VISTA UI Specification — 14 approved references
- AssetGalaxy.tsx
- test_pdf_scanner.py
- test_verification.py
- scans.py
- ServiceOrbit.tsx
- pytest
- test_recon.py
- test_kev.py
- Asset
- reporting/schedules.py
- build
- pdf-scanner.mjs
- test_reports.py
- package.json
- Assets.tsx
- time
- Remediation.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- pipeline.ts
- ScanSchedule
- AssetSkyline.tsx
- journey.mjs
- api/recon.py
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
- findings.ts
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
- ReasoningLayers.tsx
- parse_stats
- test_api.py
- conftest.py
- surface.ts
- ScanChamber.tsx
- cn
- VISTA accuracy run 1: OWASP Juice Shop
- write
- builder.py
- options.py
- test_zap.py
- build_command
- formats.py
- _job_spec
- VISTA-Review-Runbook.md
- _Stage
- AssetCity.tsx
- parse_output
- best
- fetch
- AttackScenario.tsx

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
- `Tests (all executed 2026-11-25, this session)` --references--> `parse()`  [INFERRED]
  reports/VISTA_PHOENIX_SESSION3_REPORT.md → backend/app/ops/kev.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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

## Communities (150 total, 22 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.10
Nodes (24): _run_verification(), database_info(), Finding, ScanJob, ParsedFinding, build_command(), exposure_findings(), parse_ports() (+16 more)

### Community 1 - "data.ts"
Cohesion: 0.08
Nodes (50): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, ACTIVITY_POLL_MS, isActiveScan() (+42 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.16
Nodes (24): firstWords(), scenarioSteps(), AXES, CiaTriangleGauge(), CiaValues, parseCiaFromVector(), point(), V2_SCALE (+16 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.10
Nodes (23): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+15 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (21): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+13 more)

### Community 5 - "test_registry.py"
Cohesion: 0.07
Nodes (31): nikto_script_in(), perl_env(), validate_path(), cfg(), _checkout(), fake_probe(), probe(), _reset_template_update() (+23 more)

### Community 6 - "app/__init__.py"
Cohesion: 0.13
Nodes (12): build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), cancel(), require_api_token() (+4 more)

### Community 7 - "test_nikto.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "reports.py"
Cohesion: 0.23
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "registry.py"
Cohesion: 0.08
Nodes (45): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+37 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.07
Nodes (76): isFinishedScan(), HudFrame(), SecurityScore(), TONE, SPECTRUM, ThreatSpectrum(), paths, facetCounts() (+68 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.11
Nodes (37): AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block, DB_PORTS (+29 more)

### Community 14 - "ai/service.py"
Cohesion: 0.09
Nodes (16): _texts(), validate_plan(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step (+8 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (58): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+50 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.16
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.10
Nodes (16): AIError, available_models(), chat(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), chat(), test_connection() (+8 more)

### Community 18 - "ops/service.py"
Cohesion: 0.07
Nodes (28): Config, _vista_home(), configure_logging(), ToolHealthCheck, freshclam_for(), mark_interrupted(), _dir_status(), effective_state() (+20 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "ops.py"
Cohesion: 0.20
Nodes (16): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+8 more)

### Community 21 - "App.tsx"
Cohesion: 0.06
Nodes (48): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), shouldBoot() (+40 more)

### Community 22 - "start_template_update"
Cohesion: 0.09
Nodes (21): update_templates(), ProcessResult, invalidate(), start_template_update(), finish(), watchdog(), worker(), template_update_state() (+13 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.16
Nodes (27): buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus, Lane (+19 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.07
Nodes (25): Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), _execute(), _finalize(), finalize_session(), FindingSink (+17 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (13): list_events(), Event, _uuid(), test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+5 more)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (39): start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_report_rules(), test_manual_scans_are_unchanged(), test_bad_finding_queries_are_rejected(), test_concurrency_limit_queues_extra_jobs() (+31 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.17
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "adapter.ts"
Cohesion: 0.10
Nodes (24): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+16 more)

### Community 30 - "discovery.py"
Cohesion: 0.07
Nodes (28): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+20 more)

### Community 31 - "useSession"
Cohesion: 0.07
Nodes (93): useDatabase(), useSecuritySettings(), LoginScreen(), useSession(), CommandConsole(), SeverityStrip(), DOT, GLYPH_BG (+85 more)

### Community 32 - "reference.ts"
Cohesion: 0.11
Nodes (21): minutesAgo(), ALL_FINDINGS, ASSET_SEEDS, assetId(), AssetSeed, COMPLETED_SCAN_OF, DEMO_ASSET_IP, DEMO_ASSET_ROLE (+13 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.13
Nodes (16): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), _parse_build_time(), parse_cvd_header() (+8 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "_iso"
Cohesion: 0.21
Nodes (3): _duration(), _iso(), _json_list()

### Community 37 - "findings.py"
Cohesion: 0.18
Nodes (10): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+2 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.11
Nodes (23): ReconSweep, cancel(), check_range(), current_view(), discovered(), _end(), excluded(), _fail() (+15 more)

### Community 39 - "console-logic.test.ts"
Cohesion: 0.24
Nodes (9): SEVERITY_BASE, Call, calls, reply, asset(), finding(), job(), remediation() (+1 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "AssetGalaxy.tsx"
Cohesion: 0.20
Nodes (12): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+4 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "scans.py"
Cohesion: 0.13
Nodes (10): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), _previous_scan(), scan_delta(), start_scan() (+2 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (21): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+13 more)

### Community 46 - "pytest"
Cohesion: 0.33
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 47 - "test_recon.py"
Cohesion: 0.10
Nodes (36): parse_options(), parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+28 more)

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (31): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+23 more)

### Community 50 - "Asset"
Cohesion: 0.20
Nodes (9): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+1 more)

### Community 51 - "reporting/schedules.py"
Cohesion: 0.16
Nodes (11): is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug() (+3 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "pdf-scanner.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.14
Nodes (22): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), test_redacted_evidence_never_leaves_and_the_reply_is_restored(), test_redaction_is_off_by_default(), generate(), generate_with() (+14 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (58): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+50 more)

### Community 56 - "Assets.tsx"
Cohesion: 0.20
Nodes (18): groupOf(), band(), RingGauge(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets() (+10 more)

### Community 57 - "time"
Cohesion: 0.08
Nodes (24): active_keys(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run(), get_cached() (+16 more)

### Community 58 - "Remediation.tsx"
Cohesion: 0.10
Nodes (32): Tier, RemediationOutcome, ChangeRisk(), Dialog, FUNNEL_TONE, OUTCOME_DOT, OutcomeDot(), PlanBody() (+24 more)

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
Cohesion: 0.24
Nodes (17): engineModels(), arcPath(), polar(), RadarScope(), RingModel, ScanRadar(), jobDetail(), jobPercent() (+9 more)

### Community 64 - "ScanSchedule"
Cohesion: 0.26
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 65 - "AssetSkyline.tsx"
Cohesion: 0.11
Nodes (24): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+16 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "api/recon.py"
Cohesion: 0.26
Nodes (11): cancel_sweep(), create_range(), get_range(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+3 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.05
Nodes (32): FakeResponse, nim(), fake_get(), fake_post(), finding(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation() (+24 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.07
Nodes (64): DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge() (+56 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.20
Nodes (12): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+4 more)

### Community 73 - "prepare"
Cohesion: 0.12
Nodes (14): create_session(), prepare(), SubmissionError, API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission (+6 more)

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
Cohesion: 0.11
Nodes (23): severity_band(), _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs() (+15 more)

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
Cohesion: 0.22
Nodes (5): _decompress(), parse(), _cell(), to_csv(), test_parse_rejects_garbage()

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Reports.tsx"
Cohesion: 0.13
Nodes (23): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, emptyCounts(), severityCounts(), Actions (+15 more)

### Community 85 - "main.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.16
Nodes (4): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "Scans.tsx"
Cohesion: 0.07
Nodes (18): react-router-dom, cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), SCANNER_LABEL, epssRank(), urlOnHost() (+10 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.14
Nodes (23): ENGINE_TONE, currentStep(), Step, EngineCard(), engineDetail(), EnginesPanel(), ipOf(), Legend() (+15 more)

### Community 90 - "targets.py"
Cohesion: 0.14
Nodes (9): _allowed_by_lab(), _internal(), _port(), resolve(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected() (+1 more)

### Community 91 - "parse_target"
Cohesion: 0.27
Nodes (14): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.25
Nodes (13): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+5 more)

### Community 95 - "test_epss.py"
Cohesion: 0.24
Nodes (14): start_epss_update(), _nuclei_cve_line(), sample_bytes(), test_api_epss_status_update_and_history(), test_api_epss_update_conflicts_while_running(), test_findings_carry_their_best_epss_score(), test_parse_reads_metadata_and_rows_gzipped_or_plain(), test_parse_rejects_wrong_columns_bad_values_and_too_few_rows() (+6 more)

### Community 96 - "scanning/settings.py"
Cohesion: 0.11
Nodes (22): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+14 more)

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
Cohesion: 0.22
Nodes (12): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), Row, SortKey (+4 more)

### Community 101 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^32.1.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.17
Nodes (11): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+3 more)

### Community 105 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 111 - "test_scan_schedules.py"
Cohesion: 0.21
Nodes (20): Scan, create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan() (+12 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.15
Nodes (15): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+7 more)

### Community 113 - "Analyst.tsx"
Cohesion: 0.07
Nodes (58): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), useAnalysis(), at(), EXTRA_NAV (+50 more)

### Community 115 - "pytest"
Cohesion: 0.12
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+9 more)

### Community 116 - "tools_health"
Cohesion: 0.23
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 117 - "test_assets.py"
Cohesion: 0.22
Nodes (8): ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap(), test_owner_and_os_are_stored_and_edited()

### Community 118 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 122 - "surface.ts"
Cohesion: 0.23
Nodes (11): ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind, portOf() (+3 more)

### Community 123 - "ScanChamber.tsx"
Cohesion: 0.19
Nodes (16): byReported(), CARD, ChamberTarget, EngineModel, EngineState, engineStatusText(), findingTag(), laneX() (+8 more)

### Community 124 - "cn"
Cohesion: 0.07
Nodes (45): framer-motion, lucide-react, react, react-dom, EASE, mulberry32(), NetworkField(), Node (+37 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 134 - "write"
Cohesion: 0.25
Nodes (7): _connect(), home(), path(), status(), write(), clean_epss(), test_a_bad_payload_leaves_the_stored_scores_untouched()

### Community 135 - "builder.py"
Cohesion: 0.20
Nodes (6): build(), _count(), _cvss_band(), executive_summary(), timeline(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 136 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 137 - "test_zap.py"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 138 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file()

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 144 - "AssetCity.tsx"
Cohesion: 0.33
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade(), Asset

### Community 145 - "parse_output"
Cohesion: 0.29
Nodes (4): parse_output(), ParseStats, test_bad_lines_are_skipped_and_counted(), test_empty_output_parses_to_nothing()

### Community 146 - "best"
Cohesion: 0.47
Nodes (4): best(), scores(), test_lookups_are_case_insensitive_deduped_and_highest_first(), test_nothing_matches_when_scores_are_not_downloaded()

### Community 147 - "fetch"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, worker(), boom()

### Community 148 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `test_kev.py`, `useSession`?**
  _High betweenness centrality (0.409) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `data.ts`, `intel.py`?**
  _High betweenness centrality (0.406) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07924984875983061 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `test_vaoc.py`, `ops.py`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10160427807486631 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.11095305832147938 - nodes in this community are weakly interconnected._