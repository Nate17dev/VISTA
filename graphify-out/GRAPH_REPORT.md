# Graph Report - VISTA_Core_Model_Final  (2026-12-15)

## Corpus Check
- 264 files · ~241,534 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .pptx 3, (none) 2, .csv 2)

## Summary
- 3198 nodes · 9351 edges · 127 communities (117 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 305 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `711e0292`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- react
- AnalysisViews.tsx
- test_nuclei.py
- record
- ScanChamber.tsx
- re
- Severity
- test_remediation.py
- electron
- VISTA — Security model
- parse_target
- Recon.tsx
- Button
- nim_client.py
- types.ts
- discovery.py
- Assets.tsx
- ops/service.py
- backend.ts
- threading
- models.py
- start_template_update
- ops.py
- ops/verify.py
- jobs.py
- builder.py
- start_scan
- ai/settings.py
- adapter.ts
- Scans.tsx
- data.ts
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- time
- surface.ts
- scanning/recon.py
- pipeline.ts
- VISTA UI Specification — 14 approved references
- app/__init__.py
- test_pdf_scanner.py
- test_verification.py
- ai/service.py
- ServiceOrbit.tsx
- get
- test_recon.py
- test_registry.py
- test_kev.py
- scanning/settings.py
- cvss.py
- build
- recon.mjs
- test_reports.py
- package.json
- Badge.tsx
- process.py
- diagnose
- TerrainView.tsx
- compilerOptions
- prepare
- findings.py
- priority.ts
- PriorityWheel.tsx
- journey.mjs
- Assets.tsx
- VISTA — Architecture
- scripts
- json
- AssetGalaxy.tsx
- schedules.py
- lib/recon.ts
- test_security.py
- compilerOptions
- scanning/verify.py
- probe
- cn
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- conftest.py
- PDF Security Scanner — Implementation & Test Report
- Remediation.tsx
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- VISTA — Initial Architecture Audit
- PdfScanner.tsx
- CiaTriangleGauge.tsx
- normalize_target
- VISTA — Environment Report
- test_report_schedules.py
- build_plan
- test_epss.py
- schedules.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- AttackScenario.tsx
- pdf-scanner.mjs
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- Activity.tsx
- fetch
- backend-client.test.ts
- formats.py
- main.tsx
- pdf_report.py
- parse_stats
- tools.py
- ref_node_path
- VISTA accuracy run 1: OWASP Juice Shop
- allowScripts
- reports.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 170 edges
2. `react` - 78 edges
3. `Button` - 77 edges
4. `useSession()` - 69 edges
5. `SkeletonRows()` - 67 edges
6. `errorMessage()` - 52 edges
7. `start_scan()` - 52 edges
8. `invalidate()` - 51 edges
9. `lucide-react` - 49 edges
10. `EmptyState()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `The pipeline in code` --references--> `_store()`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/jobs.py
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`

## Communities (127 total, 10 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.14
Nodes (21): detect_all(), detect_java(), detect_nmap(), detect_zap(), _env_path(), _existing(), _home(), _is_git_perl() (+13 more)

### Community 1 - "react"
Cohesion: 0.04
Nodes (63): framer-motion, lucide-react, react, Assistant(), Message, RobotFace(), SUGGESTIONS, EASE (+55 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.22
Nodes (18): firstWords(), scenarioSteps(), parseCiaFromVector(), RingGauge(), Analysis, evidenceOf(), Facts(), FindingTitle() (+10 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.08
Nodes (29): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), _event() (+21 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (19): begin_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation() (+11 more)

### Community 5 - "ScanChamber.tsx"
Cohesion: 0.09
Nodes (39): byReported(), CARD, ENGINE_TONE, EngineModel, EngineState, engineStatusText(), findingTag(), laneX() (+31 more)

### Community 6 - "re"
Cohesion: 0.07
Nodes (38): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+30 more)

### Community 7 - "Severity"
Cohesion: 0.23
Nodes (11): recharts@^2.12.7, recharts, ActiveDot(), AXIS, ChartTooltip(), EASE, GRID, MatrixPoint (+3 more)

### Community 8 - "test_remediation.py"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+8 more)

### Community 9 - "electron"
Cohesion: 0.40
Nodes (4): api, VistaBridge, electron@^32.1.2, electron

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (42): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+34 more)

### Community 11 - "parse_target"
Cohesion: 0.15
Nodes (19): _job_spec(), prepare(), check_destination(), DestinationRefused, parse_target(), Target, target_url(), resolver() (+11 more)

### Community 12 - "Recon.tsx"
Cohesion: 0.16
Nodes (25): AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort(), isWebPort(), serviceSummary() (+17 more)

### Community 13 - "Button"
Cohesion: 0.13
Nodes (59): useSecuritySettings(), useSession(), api, errorMessage(), invalidate(), AssetRow(), AuthorizeDialog(), EditAssetDetails() (+51 more)

### Community 14 - "nim_client.py"
Cohesion: 0.10
Nodes (14): AIError, chat(), _raise_for_status(), chat_system_prompt(), chat(), clean_chat_messages(), test_connection(), workspace_summary() (+6 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (56): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+48 more)

### Community 16 - "discovery.py"
Cohesion: 0.07
Nodes (25): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+17 more)

### Community 17 - "Assets.tsx"
Cohesion: 0.13
Nodes (25): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, useAssets(), useCurrentFindings() (+17 more)

### Community 18 - "ops/service.py"
Cohesion: 0.11
Nodes (22): get_environment(), get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running() (+14 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), callBackend() (+34 more)

### Community 20 - "threading"
Cohesion: 0.09
Nodes (12): Config, _vista_home(), configure_logging(), start_monitor(), start(), loop(), _allowed_by_lab(), _internal() (+4 more)

### Community 21 - "models.py"
Cohesion: 0.10
Nodes (13): Asset, _duration(), _iso(), _json_list(), ReconHost, _uuid(), _asset(), test_bad_files_are_refused() (+5 more)

### Community 22 - "start_template_update"
Cohesion: 0.14
Nodes (15): _actor(), run_diagnostics(), update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker() (+7 more)

### Community 23 - "ops.py"
Cohesion: 0.18
Nodes (13): _actor(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit(), post_clamav_update() (+5 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.14
Nodes (17): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (30): Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), create_session(), _execute(), _finalize() (+22 more)

### Community 26 - "builder.py"
Cohesion: 0.08
Nodes (22): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_json(), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10) (+14 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (34): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories() (+26 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.16
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (27): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+19 more)

### Community 30 - "Scans.tsx"
Cohesion: 0.10
Nodes (69): isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useFindings(), useRemediations(), useScanFindings(), useScanners() (+61 more)

### Community 31 - "data.ts"
Cohesion: 0.05
Nodes (59): useAnalysis(), useDatabase(), useFinding(), useFindingRemediation(), useLogs(), useReconRange(), useReconRanges(), useReportSchedules() (+51 more)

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
Cohesion: 0.09
Nodes (22): detections(), matching(), parse(), _ps_date(), history(), verify(), fake_detect(), fake_result() (+14 more)

### Community 36 - "time"
Cohesion: 0.17
Nodes (15): forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading(), test_cancel_from_another_thread() (+7 more)

### Community 37 - "surface.ts"
Cohesion: 0.11
Nodes (23): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), ease() (+15 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.11
Nodes (24): ReconSweep, utcnow(), mark_interrupted(), loop(), cancel(), create(), discovered(), _end() (+16 more)

### Community 39 - "pipeline.ts"
Cohesion: 0.12
Nodes (23): engineModels(), currentStep(), jobPercent(), jobState(), pipelineFor(), pipelineSteps(), SCANNER_ROLE, scanPercent() (+15 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "app/__init__.py"
Cohesion: 0.13
Nodes (12): build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), active_keys(), require_api_token() (+4 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 43 - "test_verification.py"
Cohesion: 0.22
Nodes (15): Event, reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template() (+7 more)

### Community 44 - "ai/service.py"
Cohesion: 0.14
Nodes (11): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+3 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (22): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+14 more)

### Community 46 - "get"
Cohesion: 0.12
Nodes (22): list_events(), _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details() (+14 more)

### Community 47 - "test_recon.py"
Cohesion: 0.15
Nodes (27): parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+19 more)

### Community 48 - "test_registry.py"
Cohesion: 0.11
Nodes (17): nikto_candidates(), nikto_script_in(), validate_path(), cfg(), _checkout(), fake_probe(), _reset_template_update(), test_configured_nikto_folder_is_used() (+9 more)

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (30): is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+22 more)

### Community 50 - "scanning/settings.py"
Cohesion: 0.12
Nodes (19): get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_security_settings(), redact(), _with_diagnostics() (+11 more)

### Community 51 - "cvss.py"
Cohesion: 0.08
Nodes (32): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+24 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.21
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+6 more)

### Community 55 - "package.json"
Cohesion: 0.06
Nodes (41): author, email, name, description, devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3 (+33 more)

### Community 56 - "Badge.tsx"
Cohesion: 0.06
Nodes (39): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, FindingSeed, compare(), cvssOf() (+31 more)

### Community 57 - "process.py"
Cohesion: 0.11
Nodes (10): _wait_for_zap(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), run_tool(), ScanCancelled (+2 more)

### Community 58 - "diagnose"
Cohesion: 0.10
Nodes (17): put_scanner_settings(), _check(), detect_nikto(), detect_perl(), diagnose(), _file_readable(), invalidate(), last_diagnostics() (+9 more)

### Community 60 - "TerrainView.tsx"
Cohesion: 0.14
Nodes (26): ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), tint(), Ranked, SENSITIVE_PORTS, FindingPanel(), Reason (+18 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "prepare"
Cohesion: 0.12
Nodes (13): check_range(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+5 more)

### Community 63 - "findings.py"
Cohesion: 0.20
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev() (+1 more)

### Community 64 - "priority.ts"
Cohesion: 0.13
Nodes (25): ChamberTarget, clamp(), currentFindings(), ENVIRONMENT_DELTA, epssPercent(), epssRank(), Factor, KEV_DELTA (+17 more)

### Community 65 - "PriorityWheel.tsx"
Cohesion: 0.39
Nodes (8): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Assets.tsx"
Cohesion: 0.16
Nodes (17): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, daysSince(), ENV_WEIGHT (+9 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.09
Nodes (24): analysis_messages(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation() (+16 more)

### Community 71 - "AssetGalaxy.tsx"
Cohesion: 0.17
Nodes (14): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+6 more)

### Community 72 - "schedules.py"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 74 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.08
Nodes (26): _run_verification(), database_info(), cancel_job(), cancel_scan(), get_scan(), list_scans(), Finding, Scan (+18 more)

### Community 77 - "probe"
Cohesion: 0.24
Nodes (10): _clean(), detect_nuclei(), parse_nuclei_version(), parse_templates_version(), probe(), _templates_info(), test_missing_nuclei_explains_how_to_install(), test_nuclei_with_templates_is_ready() (+2 more)

### Community 78 - "cn"
Cohesion: 0.07
Nodes (60): react-router-dom, DemoNote(), HudFrame(), PipelineHero(), STAGES, ScanPipeline(), STATE_STYLE, StateIcon() (+52 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "conftest.py"
Cohesion: 0.10
Nodes (12): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+4 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Remediation.tsx"
Cohesion: 0.08
Nodes (52): useAiConfig(), AiProviderCard(), BADGE_LABEL, BADGE_TONE, OperatorCard(), SIDEBAR_NARROW, SIDEBAR_WIDE, SidebarPanel() (+44 more)

### Community 85 - "store.ts"
Cohesion: 0.27
Nodes (10): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+2 more)

### Community 86 - "Redactor"
Cohesion: 0.16
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 89 - "PdfScanner.tsx"
Cohesion: 0.07
Nodes (47): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), LoginScreen() (+39 more)

### Community 90 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 91 - "normalize_target"
Cohesion: 0.13
Nodes (13): _asset_lookup(), start_scan(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), _port() (+5 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 94 - "build_plan"
Cohesion: 0.09
Nodes (24): build_plan(), OptionError, origin(), parse_options(), parse_report(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+16 more)

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (29): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+21 more)

### Community 96 - "schedules.py"
Cohesion: 0.20
Nodes (10): is_due(), latest_slot(), _local(), newest_scan(), next_slot(), output_dir(), run(), run_due() (+2 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "AttackScenario.tsx"
Cohesion: 0.43
Nodes (6): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt()

### Community 101 - "pdf-scanner.mjs"
Cohesion: 0.14
Nodes (9): dir, errors, failed, fixtures, HOME, OUT, realErrors, results (+1 more)

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 111 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 113 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 114 - "fetch"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, worker(), boom()

### Community 115 - "backend-client.test.ts"
Cohesion: 0.23
Nodes (8): CONNECT_ATTEMPTS, LocalRequestError, requestLocal(), requestOnce(), retryable(), close(), freePort(), listen()

### Community 116 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 117 - "main.tsx"
Cohesion: 0.15
Nodes (12): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, react-dom@^18.3.1, @fontsource-variable/geist, @fontsource-variable/geist-mono (+4 more)

### Community 118 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 120 - "tools.py"
Cohesion: 0.21
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 123 - "ref_node_path"
Cohesion: 0.25
Nodes (4): vite@^5.4.8, vite, files(), ROOT

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.29
Nodes (6): Detection against Juice Shop's challenge list, Findings, checked one by one, Result in one line, VISTA accuracy run 1: OWASP Juice Shop, What would improve it (proposed, not built), Why the coverage was low

### Community 128 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 130 - "reports.py"
Cohesion: 0.23
Nodes (7): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render()

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `data.ts`?**
  _High betweenness centrality (0.407) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14482758620689656 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `data.ts` to `intel.py`, `Button`?**
  _High betweenness centrality (0.406) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.0449438202247191 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`, `threading`, `ops.py`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.1066066066066066 - nodes in this community are weakly interconnected._