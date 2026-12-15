# Graph Report - VISTA_Core_Model_Final  (2026-12-15)

## Corpus Check
- 284 files · ~270,722 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .csv 5, .pptx 4, (none) 2)

## Summary
- 3386 nodes · 9797 edges · 135 communities (117 shown, 18 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 349 edges (avg confidence: 0.91)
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
- scanning/settings.py
- Scans.tsx
- Button
- ai/service.py
- types.ts
- discovery.py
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
- console-logic.test.ts
- VISTA UI Specification — 14 approved references
- app/__init__.py
- test_pdf_scanner.py
- test_verification.py
- test_remediation.py
- ServiceOrbit.tsx
- record
- test_recon.py
- nim_client.py
- test_kev.py
- adapter.ts
- cvss.py
- build
- pdf-scanner.mjs
- test_reports.py
- package.json
- findings.ts
- process.py
- Analyst.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- findings.py
- priority.ts
- PriorityWheel.tsx
- journey.mjs
- get
- VISTA — Architecture
- scripts
- json
- TerrainView.tsx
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
- Remediation.tsx
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- Scans.tsx
- pipeline.ts
- Vulnerabilities.tsx
- builder.py
- VISTA — Environment Report
- test_report_schedules.py
- build_plan
- test_epss.py
- Badge.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- reporting/schedules.py
- VISTA — Backend API
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- ScanChamber.tsx
- PdfScanner.tsx
- VISTA — Setup, configuration and troubleshooting
- test_assets.py
- formats.py
- pdf_report.py
- parse_stats
- lib/recon.ts
- test_api.py
- RangeRefused
- VISTA — Frontend Integration Map
- VISTA accuracy run 1: OWASP Juice Shop
- reports.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 79 edges
3. `useSession()` - 72 edges
4. `Button` - 67 edges
5. `SkeletonRows()` - 60 edges
6. `start_scan()` - 58 edges
7. `wait_for_scan()` - 56 edges
8. `errorMessage()` - 54 edges
9. `invalidate()` - 53 edges
10. `Scan` - 51 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/verify.py -> backend/app/__init__.py`

## Communities (135 total, 18 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.05
Nodes (61): _check(), _clean(), detect_all(), detect_java(), detect_nikto(), detect_nmap(), detect_nuclei(), detect_perl() (+53 more)

### Community 1 - "react"
Cohesion: 0.05
Nodes (59): framer-motion, lucide-react, react, react-dom, Kbd(), Result, at(), EXTRA_NAV (+51 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.10
Nodes (40): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+32 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.08
Nodes (29): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), _event() (+21 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (17): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+9 more)

### Community 5 - "ScanningView.tsx"
Cohesion: 0.17
Nodes (21): currentStep(), EngineCard(), engineDetail(), EnginesPanel(), ipOf(), Legend(), LogLine, logLines() (+13 more)

### Community 6 - "Recon.tsx"
Cohesion: 0.15
Nodes (26): AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), isDbPort(), isWebPort() (+18 more)

### Community 7 - "test_nikto.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "conftest.py"
Cohesion: 0.10
Nodes (12): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+4 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "scanning/settings.py"
Cohesion: 0.11
Nodes (24): _lab_target(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+16 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.09
Nodes (74): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), isActiveScan(), isFinishedScan(), useActivity() (+66 more)

### Community 13 - "Button"
Cohesion: 0.13
Nodes (56): useSecuritySettings(), useSession(), api, errorMessage(), invalidate(), AssetRow(), AuthorizeDialog(), EditAssetDetails() (+48 more)

### Community 14 - "ai/service.py"
Cohesion: 0.12
Nodes (15): chat_system_prompt(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict (+7 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (53): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+45 more)

### Community 16 - "discovery.py"
Cohesion: 0.07
Nodes (28): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+20 more)

### Community 17 - "Assets.tsx"
Cohesion: 0.07
Nodes (51): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+43 more)

### Community 18 - "ops/service.py"
Cohesion: 0.07
Nodes (37): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+29 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "scanning/settings.py"
Cohesion: 0.08
Nodes (27): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+19 more)

### Community 21 - "models.py"
Cohesion: 0.09
Nodes (13): create_analysis(), _emit(), tools_health(), _upsert_tool_status(), _duration(), _iso(), _json_list(), PdfAnalysis (+5 more)

### Community 22 - "start_template_update"
Cohesion: 0.10
Nodes (19): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+11 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.08
Nodes (26): cancel_job(), assess(), Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job(), _execute() (+18 more)

### Community 26 - "scanning/schedules.py"
Cohesion: 0.06
Nodes (50): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+42 more)

### Community 27 - "start_scan"
Cohesion: 0.08
Nodes (29): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download() (+21 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.17
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 30 - "Reports.tsx"
Cohesion: 0.16
Nodes (17): ReportOptions, Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView(), FORMAT_TONE, historyOf() (+9 more)

### Community 31 - "data.ts"
Cohesion: 0.04
Nodes (72): useAdaptivePoll(), useAnalysis(), useDatabase(), useFinding(), useFindingRemediation(), useLogs(), useReconRange(), useReconRanges() (+64 more)

### Community 32 - "reference.ts"
Cohesion: 0.09
Nodes (27): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+19 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.14
Nodes (17): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+9 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (20): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+12 more)

### Community 36 - "nuclei.py"
Cohesion: 0.15
Nodes (16): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+8 more)

### Community 37 - "surface.ts"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.10
Nodes (26): ReconHost, ReconSweep, utcnow(), mark_interrupted(), loop(), cancel(), create(), current_view() (+18 more)

### Community 39 - "console-logic.test.ts"
Cohesion: 0.21
Nodes (9): urlOnHost(), Call, calls, reply, asset(), finding(), job(), remediation() (+1 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "app/__init__.py"
Cohesion: 0.11
Nodes (14): list_events(), build_component_report(), summary(), get_scan(), list_scans(), create_app(), handle_404(), serve_spa() (+6 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.06
Nodes (44): sanitize_filename(), analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate() (+36 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "test_remediation.py"
Cohesion: 0.09
Nodes (14): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+6 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (21): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+13 more)

### Community 46 - "record"
Cohesion: 0.14
Nodes (12): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+4 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (32): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+24 more)

### Community 48 - "nim_client.py"
Cohesion: 0.11
Nodes (13): AIError, chat(), _known_hosts(), _raise_for_status(), redactor_for(), clean_chat_messages(), test_connection(), _ai_error() (+5 more)

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (30): is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+22 more)

### Community 50 - "adapter.ts"
Cohesion: 0.17
Nodes (14): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+6 more)

### Community 51 - "cvss.py"
Cohesion: 0.11
Nodes (20): base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band(), version_of() (+12 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "pdf-scanner.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (57): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+49 more)

### Community 56 - "findings.ts"
Cohesion: 0.18
Nodes (14): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), Row, SortKey (+6 more)

### Community 57 - "process.py"
Cohesion: 0.09
Nodes (21): active_keys(), cancel(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), get_cached() (+13 more)

### Community 58 - "Analyst.tsx"
Cohesion: 0.19
Nodes (23): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), AiProviderName(), useAiProviderLabel(), inline() (+15 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.08
Nodes (20): build(), _count(), _cvss_band(), executive_summary(), timeline(), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept) (+12 more)

### Community 63 - "findings.py"
Cohesion: 0.18
Nodes (10): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+2 more)

### Community 64 - "priority.ts"
Cohesion: 0.13
Nodes (25): ChamberTarget, clamp(), currentFindings(), ENVIRONMENT_DELTA, epssPercent(), epssRank(), Factor, KEV_DELTA (+17 more)

### Community 65 - "PriorityWheel.tsx"
Cohesion: 0.36
Nodes (9): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+1 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "get"
Cohesion: 0.14
Nodes (19): list_analyses(), cancel_sweep(), create_range(), get_range(), get_sweep(), _lab(), list_ranges(), list_sweeps() (+11 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (26): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss() (+18 more)

### Community 71 - "TerrainView.tsx"
Cohesion: 0.14
Nodes (24): RingGauge(), ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, tint(), Ranked, SENSITIVE_PORTS, FindingPanel(), Reason (+16 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "prepare"
Cohesion: 0.09
Nodes (18): _asset_lookup(), start_scan(), create_session(), _job_spec(), prepare(), SubmissionError, Target, API (+10 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.09
Nodes (23): _run_verification(), Finding, build_command(), exposure_findings(), parse_ports(), unresponsive_hosts(), run_tool(), ScanCancelled (+15 more)

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "Severity"
Cohesion: 0.11
Nodes (26): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SPECTRUM, ThreatSpectrum() (+18 more)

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
Cohesion: 0.11
Nodes (11): Config, _vista_home(), configure_logging(), start_monitor(), start(), loop(), start(), loop() (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Remediation.tsx"
Cohesion: 0.11
Nodes (29): ActivityTimeline(), eventLink(), KIND_ICON, tone(), Icon(), NODE, SAY, StageTrack() (+21 more)

### Community 85 - "store.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (4): redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "Scans.tsx"
Cohesion: 0.15
Nodes (18): ScanPipeline(), STATE_STYLE, StateIcon(), SeverityStrip(), duration(), scoreTone(), seconds(), StageState (+10 more)

### Community 89 - "pipeline.ts"
Cohesion: 0.19
Nodes (21): EngineModel, engineModels(), arcPath(), polar(), RadarScope(), RingModel, ScanRadar(), SCANNER_LABEL (+13 more)

### Community 90 - "Vulnerabilities.tsx"
Cohesion: 0.22
Nodes (17): Remediation, AssetView(), FindingsTable(), QueueRow(), exportCsv(), SEV_CHIPS, FindingStatus, findingStatus() (+9 more)

### Community 91 - "builder.py"
Cohesion: 0.14
Nodes (11): delete_analysis(), export_analysis(), _get(), get_analysis(), _clean(), ImportError_, parse_csv(), parse_nmap() (+3 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 94 - "build_plan"
Cohesion: 0.06
Nodes (30): build_command(), build_plan(), OptionError, origin(), parse_options(), parse_report(), plan_failures(), Progress (+22 more)

### Community 95 - "test_epss.py"
Cohesion: 0.09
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

### Community 100 - "reporting/schedules.py"
Cohesion: 0.22
Nodes (8): is_due(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug(), status()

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

### Community 112 - "ScanChamber.tsx"
Cohesion: 0.26
Nodes (12): byReported(), CARD, ENGINE_TONE, EngineState, engineStatusText(), findingTag(), laneX(), laneY() (+4 more)

### Community 113 - "PdfScanner.tsx"
Cohesion: 0.05
Nodes (57): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+49 more)

### Community 114 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 115 - "test_assets.py"
Cohesion: 0.21
Nodes (7): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited(), test_upgrade_adds_owner_and_os_and_keeps_assets()

### Community 116 - "formats.py"
Cohesion: 0.22
Nodes (8): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), render(), included()

### Community 118 - "pdf_report.py"
Cohesion: 0.16
Nodes (3): build_pdf_report(), _t(), _table()

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 120 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 124 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.12
Nodes (15): Coverage, Detection against Juice Shop's challenge list, Findings, Findings, checked one by one, Nikto (after run 3), Nikto-only scan of Juice Shop, Nikto with the catch-all check, Result in one line (+7 more)

### Community 130 - "reports.py"
Cohesion: 0.16
Nodes (9): download_report(), _format(), generate_report(), _path(), report_exported(), Scan, choices(), finding() (+1 more)

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `data.ts`?**
  _High betweenness centrality (0.401) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05389942788316772 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `data.ts` to `intel.py`, `Button`?**
  _High betweenness centrality (0.400) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.051425213047311194 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `threading`?**
  _High betweenness centrality (0.203) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09797979797979799 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._