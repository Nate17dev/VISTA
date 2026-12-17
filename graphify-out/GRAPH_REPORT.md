# Graph Report - VISTA_Core_Model_Final  (2026-12-17)

## Corpus Check
- 292 files · ~282,383 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .csv 5, (none) 3, .pptx 2)

## Summary
- 3476 nodes · 10229 edges · 129 communities (118 shown, 11 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 394 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dfcde240`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- AnalysisViews.tsx
- test_nuclei.py
- record
- Remediation.tsx
- security.py
- test_nikto.py
- test_soft404.py
- reports.py
- VISTA — Security model
- registry.py
- Dashboard.tsx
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
- App.tsx
- intel.py
- test_vaoc.py
- _iso
- Scans.tsx
- scanning/recon.py
- priority.ts
- VISTA UI Specification — 14 approved references
- scanning/settings.py
- test_pdf_scanner.py
- test_verification.py
- pdf-scanner.mjs
- DemoNote
- Scan
- test_recon.py
- prepare
- test_kev.py
- Asset
- package.json
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- query.ts
- time
- Severity
- build_command
- VISTA: References
- compilerOptions
- UI Reference Analysis
- nsis
- main.tsx
- Finding
- journey.mjs
- allowScripts
- VISTA — Architecture
- scripts
- json
- cn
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
- unresponsive_hosts
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- SkeletonRows
- ScanningView.tsx
- log_tail
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- author
- test_epss.py
- load
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- README.md
- mock/recon.ts
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- prettier@^3.9.8
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- @types/node@^22.7.4
- scanning/schedules.py
- Analyst.tsx
- pytest
- test_assets.py
- VISTA — Initial Architecture Audit
- parse_stats
- test_api.py
- conftest.py
- cn
- ai/settings.py
- VISTA accuracy run 1: OWASP Juice Shop
- test_zap.py
- test_zap.py
- ParsedFinding
- formats.py
- VISTA-Review-Runbook.md
- parse_output

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 89 edges
3. `react` - 79 edges
4. `SkeletonRows()` - 77 edges
5. `useSession()` - 72 edges
6. `start_scan()` - 63 edges
7. `wait_for_scan()` - 61 edges
8. `Scan` - 60 edges
9. `errorMessage()` - 54 edges
10. `invalidate()` - 53 edges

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/report_schedules.py -> backend/app/reporting/schedules.py -> backend/app/__init__.py`

## Communities (129 total, 11 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.13
Nodes (14): build_command(), exposure_findings(), parse_ports(), run_tool(), ScanCancelled, ToolFailed, _available(), _nuclei_target() (+6 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.05
Nodes (67): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+59 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.11
Nodes (21): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), _event() (+13 more)

### Community 4 - "record"
Cohesion: 0.12
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.14
Nodes (28): useAnalysis(), useFinding(), useFindingRemediation(), HudFrame(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails() (+20 more)

### Community 6 - "security.py"
Cohesion: 0.24
Nodes (4): require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 7 - "test_nikto.py"
Cohesion: 0.12
Nodes (18): on_line(), failures(), _is_fail(), parse_csv(), parse_json(), parse_output(), parse_text(), parse_text_line() (+10 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): _get(), check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll (+10 more)

### Community 9 - "reports.py"
Cohesion: 0.12
Nodes (13): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render() (+5 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "registry.py"
Cohesion: 0.04
Nodes (74): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+66 more)

### Community 12 - "Dashboard.tsx"
Cohesion: 0.06
Nodes (65): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+57 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.15
Nodes (26): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort(), isWebPort() (+18 more)

### Community 14 - "ai/service.py"
Cohesion: 0.13
Nodes (13): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+5 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (60): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+52 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.10
Nodes (17): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), clean_chat_messages() (+9 more)

### Community 18 - "app/__init__.py"
Cohesion: 0.05
Nodes (28): build_component_report(), summary(), get_scanner(), list_scanners(), logs(), redact(), _with_diagnostics(), Config (+20 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "get"
Cohesion: 0.10
Nodes (29): _actor(), get_environment(), get_history(), get_intel_history(), get_status(), _limit(), post_clamav_update(), post_epss_update() (+21 more)

### Community 21 - "session.tsx"
Cohesion: 0.11
Nodes (25): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+17 more)

### Community 22 - "start_template_update"
Cohesion: 0.14
Nodes (15): _actor(), run_diagnostics(), update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker() (+7 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.12
Nodes (33): ACTIVITY_POLL_MS, ActivityTimeline(), eventLink(), KIND_ICON, tone(), buildChains(), CausalityGraph(), Chain (+25 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.12
Nodes (20): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+12 more)

### Community 25 - "jobs.py"
Cohesion: 0.08
Nodes (30): ScanJob, utcnow(), generate_diagnosis(), nuclei_bases(), origin_of(), same_origin(), _acquire(), cancel_job() (+22 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+8 more)

### Community 27 - "start_scan"
Cohesion: 0.08
Nodes (27): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download() (+19 more)

### Community 28 - "re"
Cohesion: 0.12
Nodes (15): _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string(), NotAPdf (+7 more)

### Community 29 - "adapter.ts"
Cohesion: 0.06
Nodes (41): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+33 more)

### Community 30 - "discovery.py"
Cohesion: 0.07
Nodes (23): discover(), Discovery, openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds(), parse_robots(), parse_sitemap(), jobs_findings() (+15 more)

### Community 31 - "useSession"
Cohesion: 0.11
Nodes (67): useScanners(), useScanSchedules(), useSecuritySettings(), useSession(), api, errorMessage(), invalidate(), ScanSchedule (+59 more)

### Community 32 - "pdf.py"
Cohesion: 0.15
Nodes (10): create_analysis(), delete_analysis(), _emit(), _get(), get_analysis(), list_analyses(), sanitize_filename(), PdfAnalysis (+2 more)

### Community 33 - "App.tsx"
Cohesion: 0.07
Nodes (46): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+38 more)

### Community 34 - "intel.py"
Cohesion: 0.08
Nodes (29): IntelUpdate, fetch(), FetchError, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history() (+21 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "_iso"
Cohesion: 0.16
Nodes (3): _duration(), _iso(), _json_list()

### Community 37 - "Scans.tsx"
Cohesion: 0.15
Nodes (26): CommandConsole(), ScanPipeline(), STATE_STYLE, StateIcon(), SeverityStrip(), Icon(), NODE, SAY (+18 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.11
Nodes (22): ReconSweep, cancel(), create(), current_view(), discovered(), _end(), excluded(), _fail() (+14 more)

### Community 39 - "priority.ts"
Cohesion: 0.08
Nodes (34): toRows(), clamp(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+26 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "scanning/settings.py"
Cohesion: 0.13
Nodes (15): put_scanner_settings(), put_security_settings(), _asset_lookup(), _file(), _int(), _lab_target(), SettingsError, validate_defaults() (+7 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (27): analyze(), risk_score(), build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads() (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.19
Nodes (16): Event, test_full_settings_form_saves_and_is_used(), reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected() (+8 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.10
Nodes (13): vite@^5.4.8, vite, dir, errors, failed, fixtures, HOME, OUT (+5 more)

### Community 45 - "DemoNote"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 46 - "Scan"
Cohesion: 0.06
Nodes (36): list_events(), get_asset(), list_assets(), BadQuery, _csv_param(), get_finding(), _like(), list_all_findings() (+28 more)

### Community 47 - "test_recon.py"
Cohesion: 0.15
Nodes (27): parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+19 more)

### Community 48 - "prepare"
Cohesion: 0.12
Nodes (13): check_range(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+5 more)

### Community 49 - "test_kev.py"
Cohesion: 0.11
Nodes (29): get_epss_status(), get_kev_status(), is_running(), home(), invalidate(), _load(), lookup(), matches() (+21 more)

### Community 50 - "Asset"
Cohesion: 0.12
Nodes (18): _apply_authorization(), create_asset(), import_assets(), set_authorization(), set_details(), _text(), cancel_sweep(), create_range() (+10 more)

### Community 51 - "package.json"
Cohesion: 0.12
Nodes (18): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, postcss@^8.4.47, recharts@^2.12.7, tsx@^4.23.15, license (+10 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (29): api, VistaBridge, electron@^32.1.2, playwright-core@^1.63.0, electron, playwright-core, errors, HOME (+21 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (15): generate(), generate_with(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents(), test_options_are_recorded_in_the_audit_log() (+7 more)

### Community 55 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1 (+16 more)

### Community 56 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 57 - "time"
Cohesion: 0.07
Nodes (24): tools_health(), _upsert_tool_status(), ToolStatus, forget(), kill_all(), kill_tree(), _now(), _popen_options() (+16 more)

### Community 58 - "Severity"
Cohesion: 0.10
Nodes (27): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, FindingSeed, compare(), cvssOf() (+19 more)

### Community 59 - "build_command"
Cohesion: 0.19
Nodes (9): build_command(), NiktoOptions, OptionError, parse_options(), test_command_uses_perl_and_allowlisted_flags(), test_defaults_prefer_json_when_supported(), test_invalid_options_are_rejected(), test_ssl_modes() (+1 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 64 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 65 - "Finding"
Cohesion: 0.08
Nodes (37): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, band(), daysSince() (+29 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 68 - "VISTA — Architecture"
Cohesion: 0.33
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (31): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, nim(), fake_get() (+23 more)

### Community 71 - "cn"
Cohesion: 0.05
Nodes (100): react-router-dom, DemoNote(), SPECTRUM, ACCENT_HEX, AI_HEX, cn(), SCANNER_LABEL, SEVERITIES (+92 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.20
Nodes (13): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+5 more)

### Community 73 - "prepare"
Cohesion: 0.08
Nodes (19): start_scan(), create_session(), _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls() (+11 more)

### Community 74 - "test_security.py"
Cohesion: 0.12
Nodes (12): test_arguments_must_be_a_list_of_strings(), test_missing_executable_is_tool_failed(), _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification() (+4 more)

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
Cohesion: 0.17
Nodes (15): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+7 more)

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
Cohesion: 0.16
Nodes (10): export_analysis(), build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv() (+2 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 85 - "main.ts"
Cohesion: 0.14
Nodes (19): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+11 more)

### Community 86 - "Redactor"
Cohesion: 0.21
Nodes (4): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "SkeletonRows"
Cohesion: 0.09
Nodes (61): DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator(), StatusTone, TEXT, TONE_RGB (+53 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (51): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+43 more)

### Community 91 - "parse_target"
Cohesion: 0.16
Nodes (18): _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve(), resolver() (+10 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.13
Nodes (20): is_due(), latest_slot(), newest_scan(), output_dir(), run(), run_due(), _slug(), created_at() (+12 more)

### Community 94 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

### Community 95 - "test_epss.py"
Cohesion: 0.10
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 96 - "load"
Cohesion: 0.20
Nodes (8): get_scanner_settings(), get_security_settings(), _quarantine_folders(), load(), _merge(), cfg(), _reset_template_update(), test_old_java_is_reported()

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
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 101 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (17): Bundling the local AI runtime (Ollama) with the VISTA installer, If this file is absent, What happens on the user's machine, AiSetupProgress, alreadyUsable(), bundledInstaller(), Emit, ensureLocalAi() (+9 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.06
Nodes (50): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+42 more)

### Community 113 - "Analyst.tsx"
Cohesion: 0.08
Nodes (47): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), at(), EXTRA_NAV, NAV (+39 more)

### Community 115 - "pytest"
Cohesion: 0.10
Nodes (21): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+13 more)

### Community 117 - "test_assets.py"
Cohesion: 0.22
Nodes (8): ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap(), test_owner_and_os_are_stored_and_edited()

### Community 118 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 124 - "cn"
Cohesion: 0.09
Nodes (29): framer-motion, lucide-react, react, react-dom, PipelineHero(), STAGES, SecurityScore(), TONE (+21 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.16
Nodes (14): api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view(), save() (+6 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 134 - "test_zap.py"
Cohesion: 0.09
Nodes (28): parse_report(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized() (+20 more)

### Community 137 - "test_zap.py"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 138 - "ParsedFinding"
Cohesion: 0.23
Nodes (6): dedupe(), ParsedFinding, FindingSink, _store(), test_duplicates_share_a_fingerprint_and_are_removed(), The pipeline in code

### Community 139 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 145 - "parse_output"
Cohesion: 0.29
Nodes (4): parse_output(), ParseStats, test_bad_lines_are_skipped_and_counted(), test_empty_output_parses_to_nothing()

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `SkeletonRows`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.394) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.12923076923076923 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `SkeletonRows` to `intel.py`, `Dashboard.tsx`, `useSession`?**
  _High betweenness centrality (0.393) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `app/__init__.py`, `get`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.050580997949419004 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11397849462365592 - nodes in this community are weakly interconnected._