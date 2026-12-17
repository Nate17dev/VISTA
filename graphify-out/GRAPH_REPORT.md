# Graph Report - VISTA_Core_Model_Final  (2026-12-17)

## Corpus Check
- 292 files · ~283,026 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .csv 5, (none) 3, .pptx 2)

## Summary
- 3483 nodes · 10225 edges · 142 communities (129 shown, 13 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 381 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8daa0b0a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- Sidebar.tsx
- test_nuclei.py
- record
- cn
- Inventory.tsx
- nuclei.py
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
- models.py
- backend.ts
- ops.py
- query.ts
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
- Finding
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- Severity
- time
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- ScanSchedule
- test_pdf_scanner.py
- scanning/verify.py
- pdf-scanner.mjs
- ops/service.py
- nim_client.py
- test_recon.py
- reports.py
- test_kev.py
- test_kev.py
- package.json
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- reporting/schedules.py
- process.py
- priority.ts
- AssetGalaxy.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_scan_schedules.py
- api/recon.py
- Reports.tsx
- journey.mjs
- tools.py
- VISTA — Architecture
- scripts
- json
- Vulnerabilities.tsx
- ReportSchedule
- prepare
- test_security.py
- compilerOptions
- pdf.py
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- Scan
- PDF Security Scanner — Implementation & Test Report
- ReasoningLayers.tsx
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- scheduling.py
- ScanningView.tsx
- SurfaceStack.tsx
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- AttackScenario.tsx
- test_epss.py
- test_registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- Badge.tsx
- mock/recon.ts
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- get
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- CiaTriangleGauge.tsx
- scanning/schedules.py
- Analyst.tsx
- _Site
- pytest
- VISTA — Frontend Integration Map
- models.py
- upgrade
- _execute
- test_api.py
- conftest.py
- test_zap.py
- App.tsx
- ai/settings.py
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA — Backend API
- main.tsx
- VISTA
- VISTA — Setup, configuration and troubleshooting
- build_plan
- formats.py
- allowScripts
- VISTA-Review-Runbook.md
- Configuration
- author
- prettier@^3.9.8
- @types/node@^22.7.4

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 89 edges
3. `react` - 79 edges
4. `SkeletonRows()` - 77 edges
5. `useSession()` - 72 edges
6. `start_scan()` - 63 edges
7. `wait_for_scan()` - 61 edges
8. `Scan` - 59 edges
9. `errorMessage()` - 54 edges
10. `invalidate()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (142 total, 13 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.08
Nodes (35): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _run_verification() (+27 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (44): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, useActivity(), at(), EXTRA_NAV (+36 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.10
Nodes (25): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), _event() (+17 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (20): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+12 more)

### Community 5 - "cn"
Cohesion: 0.05
Nodes (102): framer-motion, lucide-react, react, react-dom, CommandPalette(), Kbd(), Result, useCurrentFindings() (+94 more)

### Community 6 - "Inventory.tsx"
Cohesion: 0.09
Nodes (55): useAssets(), useScanSchedules(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR, THEME_KEY (+47 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "reports.py"
Cohesion: 0.27
Nodes (6): apply(), _flag(), OptionError, parse(), redact(), ReportOptions

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "registry.py"
Cohesion: 0.08
Nodes (43): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+35 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.12
Nodes (42): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useAdaptivePoll(), useAiConfig(), useAnalysis() (+34 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.15
Nodes (27): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), isDbPort() (+19 more)

### Community 14 - "ai/service.py"
Cohesion: 0.11
Nodes (12): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+4 more)

### Community 15 - "types.ts"
Cohesion: 0.04
Nodes (79): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+71 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.18
Nodes (8): AIError, clean_chat_messages(), _ai_error(), chat(), list_models(), local_setup_run(), run_analysis(), test_connection()

### Community 18 - "models.py"
Cohesion: 0.08
Nodes (22): build_component_report(), summary(), Config, create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging() (+14 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "ops.py"
Cohesion: 0.15
Nodes (18): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+10 more)

### Community 21 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 22 - "start_template_update"
Cohesion: 0.10
Nodes (19): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+11 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.07
Nodes (28): start_scan(), Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), create_session() (+20 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.07
Nodes (19): _texts(), validate_plan(), list_events(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan() (+11 more)

### Community 27 - "start_scan"
Cohesion: 0.08
Nodes (28): start_scan(), wait_for_scan(), jobs_findings(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(), test_unsafe_or_foreign_urls_are_refused() (+20 more)

### Community 28 - "re"
Cohesion: 0.10
Nodes (26): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+18 more)

### Community 29 - "adapter.ts"
Cohesion: 0.06
Nodes (47): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), demoCounts, demoRequest() (+39 more)

### Community 30 - "discovery.py"
Cohesion: 0.08
Nodes (22): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+14 more)

### Community 31 - "useSession"
Cohesion: 0.08
Nodes (84): useDatabase(), useScanners(), useSecuritySettings(), useSession(), CommandConsole(), DOT, GLYPH_BG, HealthOrb() (+76 more)

### Community 32 - "Finding"
Cohesion: 0.10
Nodes (29): Placed, AssetModel, daysSince(), ENV_WEIGHT, ROLE_LABEL, roleOf(), Service, SEV_HEX (+21 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.14
Nodes (16): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_start() (+8 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (25): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+17 more)

### Community 36 - "Severity"
Cohesion: 0.16
Nodes (16): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, Severity, LogLine, ActiveDot() (+8 more)

### Community 37 - "time"
Cohesion: 0.17
Nodes (15): forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading(), test_cancel_from_another_thread() (+7 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.06
Nodes (38): ReconHost, ReconSweep, ToolHealthCheck, utcnow(), mark_interrupted(), latest(), monitor_once(), _persist() (+30 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): @vitejs/plugin-react@^4.3.2, @vitejs/plugin-react, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "ScanSchedule"
Cohesion: 0.22
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.06
Nodes (44): sanitize_filename(), analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate() (+36 more)

### Community 43 - "scanning/verify.py"
Cohesion: 0.18
Nodes (11): build_command(), exposure_findings(), parse_ports(), ToolFailed, _available(), _nuclei_target(), _nuclei_template(), retest() (+3 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "ops/service.py"
Cohesion: 0.18
Nodes (8): _vista_home(), _dir_status(), effective_state(), environment(), _memory(), repair(), required_dirs(), test_effective_state()

### Community 46 - "nim_client.py"
Cohesion: 0.15
Nodes (10): available_models(), chat(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), redactor_for(), chat_system_prompt(), chat() (+2 more)

### Community 47 - "test_recon.py"
Cohesion: 0.11
Nodes (34): parse_cidr(), parse_options(), parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml() (+26 more)

### Community 48 - "reports.py"
Cohesion: 0.20
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

### Community 49 - "test_kev.py"
Cohesion: 0.12
Nodes (19): worker(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+11 more)

### Community 50 - "test_kev.py"
Cohesion: 0.21
Nodes (12): is_running(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape(), test_report_includes_kev_summary_and_mentions_it_in_the_executive_summary() (+4 more)

### Community 51 - "package.json"
Cohesion: 0.12
Nodes (18): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, postcss@^8.4.47, recharts@^2.12.7, tsx@^4.23.15, license (+10 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.16
Nodes (16): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+8 more)

### Community 55 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1 (+16 more)

### Community 56 - "reporting/schedules.py"
Cohesion: 0.19
Nodes (9): is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug() (+1 more)

### Community 57 - "process.py"
Cohesion: 0.10
Nodes (12): kill_all(), kill_tree(), _now(), _popen_options(), run(), run_tool(), ScanCancelled, test_arguments_must_be_a_list_of_strings() (+4 more)

### Community 58 - "priority.ts"
Cohesion: 0.09
Nodes (32): clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+24 more)

### Community 59 - "AssetGalaxy.tsx"
Cohesion: 0.17
Nodes (14): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+6 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 64 - "api/recon.py"
Cohesion: 0.14
Nodes (17): _apply_authorization(), create_asset(), import_assets(), set_authorization(), set_details(), _text(), cancel_sweep(), create_range() (+9 more)

### Community 65 - "Reports.tsx"
Cohesion: 0.09
Nodes (43): AssetCity(), iso(), Plate, pts(), band(), DemoNote(), SEVERITIES, shade() (+35 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "tools.py"
Cohesion: 0.23
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (30): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_ai_never_overrides_a_scanner_cvss() (+22 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.11
Nodes (43): RingGauge(), SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, tint(), Ranked, Remediation (+35 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "prepare"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "pdf.py"
Cohesion: 0.11
Nodes (16): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), _clean() (+8 more)

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.26
Nodes (16): parseCiaFromVector(), formatClock(), Analysis, evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+8 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "Scan"
Cohesion: 0.09
Nodes (16): cancel_job(), cancel_scan(), get_scan(), list_scans(), _previous_scan(), scan_delta(), _summary(), Scan (+8 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (3): Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (53): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+45 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.17
Nodes (14): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+6 more)

### Community 91 - "parse_target"
Cohesion: 0.10
Nodes (23): _job_spec(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+15 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 94 - "AttackScenario.tsx"
Cohesion: 0.39
Nodes (7): AttackScenario(), firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt()

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (31): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+23 more)

### Community 96 - "test_registry.py"
Cohesion: 0.07
Nodes (34): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+26 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "Badge.tsx"
Cohesion: 0.07
Nodes (32): FindingSeed, compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack() (+24 more)

### Community 101 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 105 - "get"
Cohesion: 0.07
Nodes (35): get_analysis(), get_asset(), list_assets(), get_sweep(), _actor(), database_info(), get_scanner(), get_scanner_settings() (+27 more)

### Community 111 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 112 - "scanning/schedules.py"
Cohesion: 0.18
Nodes (13): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+5 more)

### Community 113 - "Analyst.tsx"
Cohesion: 0.27
Nodes (16): AiProviderName(), inline(), RichText(), AnalystPage(), Briefing, Briefings(), BRIEFS, FindingAnalysis() (+8 more)

### Community 115 - "pytest"
Cohesion: 0.13
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+9 more)

### Community 116 - "VISTA — Frontend Integration Map"
Cohesion: 0.50
Nodes (4): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), VISTA — Frontend Integration Map

### Community 117 - "models.py"
Cohesion: 0.10
Nodes (11): Asset, _duration(), _iso(), _json_list(), _uuid(), _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing() (+3 more)

### Community 118 - "upgrade"
Cohesion: 0.25
Nodes (7): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 119 - "_execute"
Cohesion: 0.07
Nodes (19): _execute(), on_stderr(), FindingSink, _temp_path(), error_warning(), last_stats(), parse_stats(), unresponsive_hosts() (+11 more)

### Community 121 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 122 - "test_zap.py"
Cohesion: 0.11
Nodes (20): _fake_browsers(), test_ajax_availability_that_changes_before_the_run_fails_the_job_without_traffic(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_firefox_drivers_need_no_version_match(), test_invalid_options() (+12 more)

### Community 124 - "App.tsx"
Cohesion: 0.14
Nodes (24): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), LoginScreen() (+16 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.15
Nodes (16): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+8 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 131 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 133 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 135 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 137 - "build_plan"
Cohesion: 0.13
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 142 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

### Community 144 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.0782312925170068 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Scans.tsx`, `cn`, `Inventory.tsx`?**
  _High betweenness centrality (0.409) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `models.py`, `test_vaoc.py`, `ops.py`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Should `Sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06948051948051948 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0957983193277311 - nodes in this community are weakly interconnected._