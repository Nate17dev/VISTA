# Graph Report - VISTA_Core_Model_Final  (2026-12-16)

## Corpus Check
- 286 files · ~277,328 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .csv 5, .pptx 4, (none) 2)

## Summary
- 3435 nodes · 9903 edges · 130 communities (115 shown, 15 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 340 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b8bf15dc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Severity
- Sidebar.tsx
- AnalysisViews.tsx
- test_nuclei.py
- record
- test_registry.py
- models.py
- test_nikto.py
- test_soft404.py
- app/__init__.py
- VISTA — Security model
- registry.py
- Scans.tsx
- Recon.tsx
- ai/service.py
- types.ts
- options.py
- Scans.tsx
- ops/service.py
- backend.ts
- ops.py
- App.tsx
- start_template_update
- Activity.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- Scan
- ai/settings.py
- mock/recon.ts
- discovery.py
- useSession
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- nuclei.py
- Badge.tsx
- scanning/recon.py
- priority.ts
- VISTA UI Specification — 14 approved references
- AssetGalaxy.tsx
- test_pdf_scanner.py
- test_verification.py
- lib/recon.ts
- ServiceOrbit.tsx
- time
- test_recon.py
- nim_client.py
- test_kev.py
- VISTA — Backend API
- cvss.py
- build
- pdf-scanner.mjs
- test_reports.py
- package.json
- test_discovery.py
- process.py
- Remediation.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- get
- VISTA
- AssetSkyline.tsx
- journey.mjs
- record
- VISTA — Architecture
- scripts
- json
- Vulnerabilities.tsx
- ReportSchedule
- Scheduled scans: design
- test_security.py
- compilerOptions
- scanning/verify.py
- migrations.py
- test_zap.py
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- VISTA — Setup, configuration and troubleshooting
- PDF Security Scanner — Implementation & Test Report
- Reports.tsx
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- session.tsx
- ScanningView.tsx
- adapter.ts
- targets.py
- VISTA — Environment Report
- test_report_schedules.py
- test_epss.py
- scanning/settings.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- RangeRefused
- VISTA — Frontend Integration Map
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- test_scan_schedules.py
- test_scan_schedules.py
- react
- cvss.py
- shutil
- AssetCity.tsx
- parse_stats
- conftest.py
- VISTA accuracy run 1: OWASP Juice Shop
- pdf.py
- test_zap.py
- VISTA — Initial Architecture Audit
- ParsedFinding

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
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/verify.py -> backend/app/__init__.py`

## Communities (130 total, 15 thin omitted)

### Community 0 - "Severity"
Cohesion: 0.16
Nodes (14): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, ActiveDot(), AXIS, ChartTooltip() (+6 more)

### Community 1 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (42): Assistant(), Message, RobotFace(), SUGGESTIONS, at(), EXTRA_NAV, NAV, NAV_ITEMS (+34 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.10
Nodes (40): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+32 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.08
Nodes (30): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), parse_output(), template_paths(), valid_tag() (+22 more)

### Community 4 - "record"
Cohesion: 0.14
Nodes (16): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+8 more)

### Community 5 - "test_registry.py"
Cohesion: 0.06
Nodes (38): detect_nikto(), detect_nuclei(), detect_perl(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+30 more)

### Community 6 - "models.py"
Cohesion: 0.15
Nodes (6): _upsert_tool_status(), _duration(), _iso(), _json_list(), ToolStatus, _uuid()

### Community 7 - "test_nikto.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "app/__init__.py"
Cohesion: 0.09
Nodes (19): build_component_report(), summary(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa() (+11 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "registry.py"
Cohesion: 0.10
Nodes (30): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+22 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.09
Nodes (62): react-router-dom, isFinishedScan(), HudFrame(), analyzePdf(), paths, bridge(), plural(), SCANNER_LABEL (+54 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.11
Nodes (53): useReconRanges(), AddressSpaceMap(), api, isDbPort(), isWebPort(), serviceSummary(), AssetRow(), AuthorizeDialog() (+45 more)

### Community 14 - "ai/service.py"
Cohesion: 0.11
Nodes (16): chat_system_prompt(), finding_context(), remediation_messages(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan (+8 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (57): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+49 more)

### Community 16 - "options.py"
Cohesion: 0.07
Nodes (22): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), _e(), _kv() (+14 more)

### Community 17 - "Scans.tsx"
Cohesion: 0.07
Nodes (48): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useActivity() (+40 more)

### Community 18 - "ops/service.py"
Cohesion: 0.10
Nodes (20): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+12 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "ops.py"
Cohesion: 0.16
Nodes (15): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+7 more)

### Community 21 - "App.tsx"
Cohesion: 0.11
Nodes (29): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+21 more)

### Community 22 - "start_template_update"
Cohesion: 0.21
Nodes (10): start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update() (+2 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.07
Nodes (26): cancel_job(), cancel_scan(), start_scan(), generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), create_session() (+18 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (15): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), finding(), no_verification_thread(), plan() (+7 more)

### Community 27 - "Scan"
Cohesion: 0.09
Nodes (12): Scan, findings(), test_bad_finding_queries_are_rejected(), test_destination_policy_applies_to_scans(), test_finding_detail_includes_evidence(), test_findings_filters(), test_jobs_interrupted_by_a_restart_are_marked_failed(), test_scan_options_are_validated() (+4 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.16
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 30 - "discovery.py"
Cohesion: 0.12
Nodes (13): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+5 more)

### Community 31 - "useSession"
Cohesion: 0.06
Nodes (65): useDatabase(), useSession(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator(), StatusTone (+57 more)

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

### Community 36 - "nuclei.py"
Cohesion: 0.12
Nodes (20): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+12 more)

### Community 37 - "Badge.tsx"
Cohesion: 0.11
Nodes (19): FindingSeed, Tier, CvssSource, JobStatus, RemediationOutcome, ScannerName, ScanStatus, VerifyStatus (+11 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.10
Nodes (25): cancel_sweep(), start_sweep(), ReconSweep, utcnow(), mark_interrupted(), loop(), cancel(), create() (+17 more)

### Community 39 - "priority.ts"
Cohesion: 0.06
Nodes (52): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack(), matches() (+44 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "AssetGalaxy.tsx"
Cohesion: 0.10
Nodes (25): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+17 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.06
Nodes (45): sanitize_filename(), analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate() (+37 more)

### Community 43 - "test_verification.py"
Cohesion: 0.10
Nodes (25): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+17 more)

### Community 44 - "lib/recon.ts"
Cohesion: 0.23
Nodes (12): assetFor(), Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr() (+4 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (23): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+15 more)

### Community 46 - "time"
Cohesion: 0.15
Nodes (16): _wait_for_zap(), forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading() (+8 more)

### Community 47 - "test_recon.py"
Cohesion: 0.09
Nodes (38): check_range(), parse_cidr(), parse_options(), parse_xml(), policy(), prepare(), add_range(), fake_nmap() (+30 more)

### Community 48 - "nim_client.py"
Cohesion: 0.11
Nodes (12): AIError, chat(), _known_hosts(), _raise_for_status(), clean_chat_messages(), test_connection(), _ai_error(), chat() (+4 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 51 - "cvss.py"
Cohesion: 0.12
Nodes (16): severity_band(), current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_base_scores_match_reference(), test_finding_without_cvss_stays_unscored(), test_invalid_vectors_are_rejected() (+8 more)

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
Nodes (58): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+50 more)

### Community 56 - "test_discovery.py"
Cohesion: 0.11
Nodes (15): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published() (+7 more)

### Community 57 - "process.py"
Cohesion: 0.08
Nodes (15): is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run(), run_tool() (+7 more)

### Community 58 - "Remediation.tsx"
Cohesion: 0.12
Nodes (37): useAiConfig(), useFindingRemediation(), AiProviderName(), useAiProviderLabel(), AnalystPage(), Briefing, Briefings(), BRIEFS (+29 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "get"
Cohesion: 0.17
Nodes (16): list_events(), get_sweep(), _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners() (+8 more)

### Community 64 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 65 - "AssetSkyline.tsx"
Cohesion: 0.12
Nodes (24): daysSince(), ENV_WEIGHT, Role, ROLE_LABEL, roleOf(), Service, STALE_DAYS, subnetOf() (+16 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "record"
Cohesion: 0.08
Nodes (28): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+20 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (26): analysis_messages(), AIAnalysis, FakeResponse, finding(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss() (+18 more)

### Community 71 - "Vulnerabilities.tsx"
Cohesion: 0.10
Nodes (42): RingGauge(), SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, tint(), Ranked, Remediation (+34 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.13
Nodes (20): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+12 more)

### Community 73 - "Scheduled scans: design"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.12
Nodes (18): _run_verification(), Finding, ScanJob, build_command(), exposure_findings(), parse_ports(), unresponsive_hosts(), ToolFailed (+10 more)

### Community 77 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+3 more)

### Community 78 - "test_zap.py"
Cohesion: 0.09
Nodes (36): start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), test_run_now_and_download(), scan(), test_manual_scans_are_unchanged(), test_concurrency_limit_queues_extra_jobs() (+28 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Reports.tsx"
Cohesion: 0.11
Nodes (35): groupOf(), band(), DemoNote(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets() (+27 more)

### Community 85 - "main.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "session.tsx"
Cohesion: 0.11
Nodes (21): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+13 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (54): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+46 more)

### Community 90 - "adapter.ts"
Cohesion: 0.16
Nodes (15): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+7 more)

### Community 91 - "targets.py"
Cohesion: 0.05
Nodes (39): _asset_lookup(), get_scan(), list_scans(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan() (+31 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (30): best(), _connect(), fetch(), FetchError, home(), path(), scores(), status() (+22 more)

### Community 96 - "scanning/settings.py"
Cohesion: 0.18
Nodes (13): put_scanner_settings(), put_security_settings(), _quarantine_folders(), _file(), _int(), _lab_target(), load(), _merge() (+5 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 101 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^32.1.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 111 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 112 - "test_scan_schedules.py"
Cohesion: 0.08
Nodes (32): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+24 more)

### Community 113 - "react"
Cohesion: 0.07
Nodes (48): framer-motion, lucide-react, react, react-dom, AUTH, BlockScope, OUT, PipelineHero() (+40 more)

### Community 115 - "cvss.py"
Cohesion: 0.22
Nodes (9): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+1 more)

### Community 116 - "shutil"
Cohesion: 0.23
Nodes (10): _env_path(), _existing(), _is_git_perl(), java_candidates(), nikto_candidates(), nmap_candidates(), nuclei_candidates(), perl_candidates() (+2 more)

### Community 117 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "conftest.py"
Cohesion: 0.07
Nodes (13): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+5 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 135 - "pdf.py"
Cohesion: 0.09
Nodes (18): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), PdfAnalysis (+10 more)

### Community 137 - "test_zap.py"
Cohesion: 0.08
Nodes (24): ajax_job(), build_command(), build_plan(), log_tail(), OptionError, origin(), parse_options(), plan_failures() (+16 more)

### Community 144 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 146 - "ParsedFinding"
Cohesion: 0.27
Nodes (5): Diagnosis, ParsedFinding, FindingSink, _store(), The pipeline in code

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `test_kev.py`, `useSession`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Should `Sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07127882599580712 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `Scans.tsx`, `intel.py`?**
  _High betweenness centrality (0.409) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09797979797979799 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `app/__init__.py`, `test_vaoc.py`, `ops.py`?**
  _High betweenness centrality (0.209) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08478513356562137 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._