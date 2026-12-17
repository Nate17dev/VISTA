# Graph Report - VISTA_Core_Model_Final  (2026-12-17)

## Corpus Check
- 292 files · ~282,723 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .csv 5, (none) 3, .pptx 2)

## Summary
- 3479 nodes · 10226 edges · 147 communities (136 shown, 11 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 386 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25d12e23`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Finding
- local_setup.py
- Sidebar.tsx
- test_nuclei.py
- record
- Remediation.tsx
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
- ops/service.py
- query.ts
- test_template_update_never_passes_duc_with_update_templates
- App.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- re
- adapter.ts
- discovery.py
- useSession
- Vulnerabilities.tsx
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- Severity
- cn
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- scanning/settings.py
- test_pdf_scanner.py
- test_verification.py
- pdf-scanner.mjs
- ServiceOrbit.tsx
- ai/service.py
- test_recon.py
- prepare
- test_kev.py
- Asset
- package.json
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- reporting/schedules.py
- time
- priority.ts
- build_command
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_scan_schedules.py
- api/recon.py
- Assets.tsx
- journey.mjs
- test_epss.py
- VISTA — Architecture
- scripts
- json
- TerrainView.tsx
- ReportSchedule
- prepare
- test_security.py
- compilerOptions
- assets_import.py
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- epss.py
- PDF Security Scanner — Implementation & Test Report
- adapter.ts
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- scheduling.py
- ScanningView.tsx
- SurfaceStack.tsx
- parse_target
- VISTA — Environment Report
- test_report_schedules.py
- probe
- epss.py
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
- _job_spec
- scanning/schedules.py
- Analyst.tsx
- lib/recon.ts
- pytest
- diagnose
- test_assets.py
- pytest
- parse_stats
- test_api.py
- conftest.py
- detect_ajax
- detect_nikto
- cn
- ai/settings.py
- fetch
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA — Initial Architecture Audit
- build_command
- VISTA — Backend API
- parse_output
- main.tsx
- VISTA
- VISTA — Setup, configuration and troubleshooting
- best
- build_plan
- formats.py
- allowScripts
- VISTA-Review-Runbook.md
- Configuration
- log_tail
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
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Why not bundle it in the installer?` --references--> `ensureLocalAi()`  [INFERRED]
  build-resources/ollama/README.md → electron/localAi.ts
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (147 total, 11 thin omitted)

### Community 0 - "Finding"
Cohesion: 0.06
Nodes (35): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _run_verification() (+27 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (42): CommandPalette(), Kbd(), Result, at(), EXTRA_NAV, NAV, NAV_ITEMS, NavGroup (+34 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.09
Nodes (25): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag() (+17 more)

### Community 4 - "record"
Cohesion: 0.12
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.10
Nodes (53): react-router-dom, useFindingRemediation(), HudFrame(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), formatDateTime() (+45 more)

### Community 6 - "Inventory.tsx"
Cohesion: 0.10
Nodes (40): useAssets(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR, THEME_KEY, api (+32 more)

### Community 7 - "nuclei.py"
Cohesion: 0.13
Nodes (21): find_cwes(), ParsedFinding, on_line(), failures(), _finding(), _is_fail(), parse_csv(), parse_json() (+13 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "reports.py"
Cohesion: 0.18
Nodes (10): download_report(), _format(), generate_report(), _path(), report_exported(), apply(), _flag(), OptionError (+2 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "registry.py"
Cohesion: 0.15
Nodes (15): _bundled_driver(), detect_java(), _env_path(), _existing(), _home(), _is_git_perl(), java_candidates(), nikto_candidates() (+7 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.09
Nodes (60): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAiConfig() (+52 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.15
Nodes (26): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort(), isWebPort() (+18 more)

### Community 14 - "ai/service.py"
Cohesion: 0.15
Nodes (8): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list()

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (57): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+49 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.16
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.11
Nodes (16): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), test_connection() (+8 more)

### Community 18 - "models.py"
Cohesion: 0.06
Nodes (23): build_component_report(), summary(), _upsert_tool_status(), Config, _vista_home(), create_app(), handle_404(), serve_spa() (+15 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "ops/service.py"
Cohesion: 0.09
Nodes (30): _actor(), get_history(), get_intel_history(), get_status(), _limit(), post_clamav_update(), post_epss_update(), post_kev_update() (+22 more)

### Community 21 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 22 - "test_template_update_never_passes_duc_with_update_templates"
Cohesion: 0.28
Nodes (6): template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update(), test_template_update_watchdog_forces_failed_state_if_worker_never_finishes(), _wait_for()

### Community 23 - "App.tsx"
Cohesion: 0.07
Nodes (54): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, ACTIVITY_POLL_MS, BootScreen() (+46 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.13
Nodes (19): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+11 more)

### Community 25 - "jobs.py"
Cohesion: 0.05
Nodes (45): database_info(), cancel_job(), cancel_scan(), get_scan(), list_scans(), _previous_scan(), scan_delta(), start_scan() (+37 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (15): _texts(), validate_plan(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused() (+7 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (44): parse_report(), start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download(), test_bad_finding_queries_are_rejected(), test_concurrency_limit_queues_extra_jobs() (+36 more)

### Community 28 - "re"
Cohesion: 0.16
Nodes (13): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), normalize_severity(), _dict(), parse_line() (+5 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (32): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+24 more)

### Community 30 - "discovery.py"
Cohesion: 0.07
Nodes (25): discover(), Discovery, _get(), _NoRedirect, openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds(), parse_robots() (+17 more)

### Community 31 - "useSession"
Cohesion: 0.09
Nodes (83): useDatabase(), useSecuritySettings(), useSession(), CommandConsole(), HealthOrb(), StatusIndicator(), StatusTone, analyzePdf() (+75 more)

### Community 32 - "Vulnerabilities.tsx"
Cohesion: 0.15
Nodes (25): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+17 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (19): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time(), parse_cvd_header() (+11 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "Severity"
Cohesion: 0.14
Nodes (22): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SPECTRUM, ThreatSpectrum(), SEVERITY_HEX (+14 more)

### Community 37 - "cn"
Cohesion: 0.09
Nodes (43): DemoNote(), ScanPipeline(), STATE_STYLE, StateIcon(), cn(), formatClock(), StageState, Actions (+35 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.12
Nodes (21): ReconSweep, cancel(), create(), discovered(), _end(), excluded(), _fail(), _list_path() (+13 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "scanning/settings.py"
Cohesion: 0.18
Nodes (11): put_scanner_settings(), put_security_settings(), _file(), _int(), _lab_target(), _merge(), SettingsError, update() (+3 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 43 - "test_verification.py"
Cohesion: 0.19
Nodes (16): Event, reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template() (+8 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (20): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+12 more)

### Community 46 - "ai/service.py"
Cohesion: 0.16
Nodes (12): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), analyze_finding(), _call_structured(), chat(), clean_chat_messages() (+4 more)

### Community 47 - "test_recon.py"
Cohesion: 0.16
Nodes (26): parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage(), start_sweep() (+18 more)

### Community 48 - "prepare"
Cohesion: 0.12
Nodes (13): check_range(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+5 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (33): get_epss_status(), get_kev_status(), is_running(), worker(), fetch(), FetchError, home(), invalidate() (+25 more)

### Community 50 - "Asset"
Cohesion: 0.20
Nodes (9): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+1 more)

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
Cohesion: 0.16
Nodes (11): choices(), is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due() (+3 more)

### Community 57 - "time"
Cohesion: 0.06
Nodes (34): forget(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run(), run_tool() (+26 more)

### Community 58 - "priority.ts"
Cohesion: 0.07
Nodes (49): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+41 more)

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
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "test_scan_schedules.py"
Cohesion: 0.24
Nodes (19): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+11 more)

### Community 64 - "api/recon.py"
Cohesion: 0.22
Nodes (12): cancel_sweep(), create_range(), get_range(), get_sweep(), _lab(), list_ranges(), list_sweeps(), _range_dict() (+4 more)

### Community 65 - "Assets.tsx"
Cohesion: 0.08
Nodes (47): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+39 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "test_epss.py"
Cohesion: 0.24
Nodes (14): _nuclei_cve_line(), sample_bytes(), test_api_epss_status_update_and_history(), test_api_epss_update_conflicts_while_running(), test_findings_carry_their_best_epss_score(), test_parse_reads_metadata_and_rows_gzipped_or_plain(), test_parse_rejects_garbage(), test_parse_rejects_wrong_columns_bad_values_and_too_few_rows() (+6 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (26): AIAnalysis, FakeResponse, nim(), fake_get(), fake_post(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation() (+18 more)

### Community 71 - "TerrainView.tsx"
Cohesion: 0.14
Nodes (25): RingGauge(), ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), tint(), SENSITIVE_PORTS, FindingPanel(), Reason (+17 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "prepare"
Cohesion: 0.22
Nodes (8): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does

### Community 74 - "test_security.py"
Cohesion: 0.08
Nodes (16): _asset_lookup(), ensure_safe_argument(), normalize_target(), token_is_valid(), register_socket_events(), handle_connect(), _run_scan_to_end(), test_invalid_targets_are_rejected() (+8 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.12
Nodes (31): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+23 more)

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
Cohesion: 0.17
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "adapter.ts"
Cohesion: 0.12
Nodes (20): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), demoCounts, demoRequest() (+12 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.15
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 89 - "ScanningView.tsx"
Cohesion: 0.12
Nodes (32): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+24 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.12
Nodes (22): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), ease() (+14 more)

### Community 91 - "parse_target"
Cohesion: 0.16
Nodes (19): _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve(), InvalidTarget (+11 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 94 - "probe"
Cohesion: 0.17
Nodes (14): _clean(), detect_all(), detect_nmap(), detect_nuclei(), driver_version(), parse_nmap_version(), parse_nuclei_version(), parse_templates_version() (+6 more)

### Community 95 - "epss.py"
Cohesion: 0.19
Nodes (9): _connect(), _decompress(), home(), parse(), path(), status(), write(), clean_epss() (+1 more)

### Community 96 - "test_registry.py"
Cohesion: 0.09
Nodes (24): nikto_script_in(), parse_nikto_version(), perl_env(), validate_path(), cfg(), _checkout(), fake_probe(), probe() (+16 more)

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
Cohesion: 0.13
Nodes (14): Tier, CvssSource, JobStatus, RemediationOutcome, ScanStatus, JOB_STATUS, OUTCOME, SCAN_STATUS (+6 more)

### Community 101 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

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
Cohesion: 0.13
Nodes (19): list_events(), get_analysis(), get_environment(), get_repairs(), _actor(), get_scanner(), get_scanner_settings(), get_security_settings() (+11 more)

### Community 111 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 112 - "scanning/schedules.py"
Cohesion: 0.11
Nodes (27): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+19 more)

### Community 113 - "Analyst.tsx"
Cohesion: 0.18
Nodes (22): Assistant(), Message, RobotFace(), SUGGESTIONS, useAnalysis(), AiProviderName(), inline(), RichText() (+14 more)

### Community 114 - "lib/recon.ts"
Cohesion: 0.19
Nodes (14): assetFor(), Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr() (+6 more)

### Community 115 - "pytest"
Cohesion: 0.13
Nodes (16): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+8 more)

### Community 116 - "diagnose"
Cohesion: 0.18
Nodes (11): _check(), detect_zap(), diagnose(), _file_readable(), invalidate(), last_diagnostics(), _version_key(), zap_candidates() (+3 more)

### Community 117 - "test_assets.py"
Cohesion: 0.20
Nodes (8): ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap(), test_owner_and_os_are_stored_and_edited()

### Community 118 - "pytest"
Cohesion: 0.14
Nodes (13): severity_band(), current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_activity_filters_and_limits(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss() (+5 more)

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 122 - "detect_ajax"
Cohesion: 0.21
Nodes (9): _browser_paths(), browser_version(), detect_ajax(), _major(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_firefox_drivers_need_no_version_match() (+1 more)

### Community 123 - "detect_nikto"
Cohesion: 0.18
Nodes (9): detect_nikto(), detect_perl(), nikto_output_formats(), parse_perl_version(), test_antivirus_blocked_nikto_is_reported(), test_nikto_formats_follow_version(), test_nikto_without_ssl_module_is_degraded(), test_perl_detection_skips_git_perl() (+1 more)

### Community 124 - "cn"
Cohesion: 0.07
Nodes (40): framer-motion, lucide-react, react, react-dom, EASE, LoginScreen(), PipelineHero(), STAGES (+32 more)

### Community 125 - "ai/settings.py"
Cohesion: 0.16
Nodes (13): _env_defaults(), key_status(), load(), _number(), public_view(), save(), _settings_file(), SettingsError (+5 more)

### Community 126 - "fetch"
Cohesion: 0.25
Nodes (5): fetch(), FetchError, start_epss_update(), worker(), boom()

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 129 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 130 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file()

### Community 131 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 132 - "parse_output"
Cohesion: 0.29
Nodes (4): parse_output(), ParseStats, test_bad_lines_are_skipped_and_counted(), test_empty_output_parses_to_nothing()

### Community 133 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 135 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 136 - "best"
Cohesion: 0.47
Nodes (4): best(), scores(), test_lookups_are_case_insensitive_deduped_and_highest_first(), test_nothing_matches_when_scores_are_not_downloaded()

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "formats.py"
Cohesion: 0.20
Nodes (8): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), render(), included()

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
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Should `Finding` be split into smaller, more focused modules?**
  _Cohesion score 0.06390977443609022 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Scans.tsx`, `Remediation.tsx`?**
  _High betweenness centrality (0.409) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `time`, `test_vaoc.py`, `ops/service.py`?**
  _High betweenness centrality (0.208) - this node is a cross-community bridge._
- **Should `Sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07058001397624039 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09009009009009009 - nodes in this community are weakly interconnected._