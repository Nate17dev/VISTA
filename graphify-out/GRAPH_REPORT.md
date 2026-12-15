# Graph Report - VISTA_Core_Model_Final  (2026-12-15)

## Corpus Check
- 274 files · ~260,816 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 4, .pptx 3, (none) 2)

## Summary
- 3262 nodes · 9470 edges · 126 communities (115 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 301 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a2465f2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- react
- AnalysisViews.tsx
- test_nuclei.py
- record
- ScanChamber.tsx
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
- SkeletonRows
- ops/service.py
- backend.ts
- diagnose
- models.py
- start_template_update
- Activity.tsx
- ops/verify.py
- jobs.py
- epss.py
- start_scan
- ai/settings.py
- mock/recon.ts
- Reports.tsx
- Tools.tsx
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- AssetGalaxy.tsx
- surface.ts
- scanning/recon.py
- console-logic.test.ts
- VISTA UI Specification — 14 approved references
- app/__init__.py
- test_pdf_scanner.py
- test_verification.py
- TopBar.tsx
- ServiceOrbit.tsx
- get
- test_recon.py
- test_registry.py
- test_kev.py
- adapter.ts
- cvss.py
- build
- pdf-scanner.mjs
- test_reports.py
- package.json
- findings.ts
- process.py
- Settings.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- findings.py
- VulnerabilityDetails.tsx
- PriorityWheel.tsx
- journey.mjs
- AssetCity.tsx
- VISTA — Architecture
- scripts
- json
- AssetSkyline.tsx
- schedules.py
- _job_spec
- test_security.py
- compilerOptions
- scanning/verify.py
- migrations.py
- format.ts
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- CausalityGraph.tsx
- PDF Security Scanner — Implementation & Test Report
- Remediation.tsx
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- surface.ts
- session.tsx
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
- 0. Global shell (identical on every reference)
- VISTA — Backend API
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- cfg
- App.tsx
- VISTA — Setup, configuration and troubleshooting
- formats.py
- pdf_report.py
- parse_stats
- Configuration
- VISTA accuracy run 1: OWASP Juice Shop
- reports.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 170 edges
2. `react` - 78 edges
3. `Button` - 77 edges
4. `useSession()` - 69 edges
5. `SkeletonRows()` - 67 edges
6. `start_scan()` - 55 edges
7. `errorMessage()` - 52 edges
8. `invalidate()` - 51 edges
9. `wait_for_scan()` - 50 edges
10. `lucide-react` - 49 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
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

## Communities (126 total, 11 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.14
Nodes (21): detect_all(), detect_java(), detect_nmap(), detect_zap(), _env_path(), _existing(), _file_readable(), _home() (+13 more)

### Community 1 - "react"
Cohesion: 0.05
Nodes (62): framer-motion, lucide-react, react, react-dom, Assistant(), Message, RobotFace(), SUGGESTIONS (+54 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.10
Nodes (39): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+31 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.07
Nodes (31): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag() (+23 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 5 - "ScanChamber.tsx"
Cohesion: 0.07
Nodes (54): PipelineHero(), byReported(), CARD, ENGINE_TONE, EngineModel, EngineState, engineStatusText(), findingTag() (+46 more)

### Community 6 - "Recon.tsx"
Cohesion: 0.11
Nodes (36): AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block, DB_PORTS (+28 more)

### Community 7 - "test_nikto.py"
Cohesion: 0.07
Nodes (40): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+32 more)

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
Cohesion: 0.09
Nodes (29): _file(), _int(), _lab_target(), SettingsError, validate_defaults(), _write(), _allowed_by_lab(), check_destination() (+21 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.10
Nodes (70): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAssets() (+62 more)

### Community 13 - "Button"
Cohesion: 0.10
Nodes (66): EASE, LoginScreen(), useSession(), SeverityStrip(), StatusIndicator(), api, errorMessage(), EMPTY (+58 more)

### Community 14 - "ai/service.py"
Cohesion: 0.06
Nodes (27): AIError, chat(), _raise_for_status(), _texts(), validate_plan(), Analysis, BadModelOutput, extract_json() (+19 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (54): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+46 more)

### Community 16 - "discovery.py"
Cohesion: 0.08
Nodes (25): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+17 more)

### Community 17 - "SkeletonRows"
Cohesion: 0.12
Nodes (33): band(), RingGauge(), analyzePdf(), bridge(), timeAgo(), AssetsPage(), CityDetail(), CityPanel() (+25 more)

### Community 18 - "ops/service.py"
Cohesion: 0.07
Nodes (34): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit() (+26 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "diagnose"
Cohesion: 0.14
Nodes (13): _actor(), put_scanner_settings(), put_security_settings(), run_diagnostics(), update_templates(), _check(), detect_perl(), diagnose() (+5 more)

### Community 21 - "models.py"
Cohesion: 0.08
Nodes (18): tools_health(), _upsert_tool_status(), _duration(), Event, _iso(), _json_list(), ReconHost, ToolStatus (+10 more)

### Community 22 - "start_template_update"
Cohesion: 0.21
Nodes (10): start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update() (+2 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.26
Nodes (16): CausalityGraph(), Chain, clockHM(), eventColor(), laneOf(), statusOf(), ActivityEvent, ActivityPage() (+8 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.05
Nodes (36): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), start_scan(), Diagnosis, Scan (+28 more)

### Community 26 - "epss.py"
Cohesion: 0.16
Nodes (9): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), test_csv_report_escapes_formulas_and_marks_missing_cvss() (+1 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (30): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests() (+22 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.17
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.16
Nodes (13): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+5 more)

### Community 30 - "Reports.tsx"
Cohesion: 0.16
Nodes (19): Bridge, ReportFormat, Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView(), FORMAT_TONE (+11 more)

### Community 31 - "Tools.tsx"
Cohesion: 0.08
Nodes (28): useLogs(), CommandConsole(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusTone, TEXT (+20 more)

### Community 32 - "reference.ts"
Cohesion: 0.08
Nodes (26): daysAgo(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS, assetId(), AssetSeed (+18 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.13
Nodes (18): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+10 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "AssetGalaxy.tsx"
Cohesion: 0.18
Nodes (14): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+6 more)

### Community 37 - "surface.ts"
Cohesion: 0.21
Nodes (11): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+3 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.08
Nodes (31): ReconSweep, utcnow(), mark_interrupted(), start_monitor(), loop(), cancel(), check_range(), create() (+23 more)

### Community 39 - "console-logic.test.ts"
Cohesion: 0.16
Nodes (11): peek(), register(), watch(), Call, calls, reply, asset(), finding() (+3 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.09
Nodes (21): 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`), 7. Activity (`12`) (+13 more)

### Community 41 - "app/__init__.py"
Cohesion: 0.08
Nodes (18): list_events(), build_component_report(), summary(), Config, _vista_home(), create_app(), handle_404(), serve_spa() (+10 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "TopBar.tsx"
Cohesion: 0.17
Nodes (12): at(), EXTRA_NAV, NAV, NAV_ITEMS, NavGroup, navGroupFor(), NavItem, LEVEL_ICON (+4 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 46 - "get"
Cohesion: 0.09
Nodes (29): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+21 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_cidr(), parse_options(), parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml() (+25 more)

### Community 48 - "test_registry.py"
Cohesion: 0.11
Nodes (20): detect_nikto(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), validate_path(), _checkout(), test_antivirus_blocked_nikto_is_reported() (+12 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (31): get_kev_status(), is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+23 more)

### Community 50 - "adapter.ts"
Cohesion: 0.20
Nodes (12): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, DEMO_SCANS (+4 more)

### Community 51 - "cvss.py"
Cohesion: 0.08
Nodes (29): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+21 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "pdf-scanner.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.20
Nodes (14): generate(), generate_with(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents(), test_options_are_recorded_in_the_audit_log() (+6 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (57): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+49 more)

### Community 56 - "findings.ts"
Cohesion: 0.22
Nodes (12): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), Row, SortKey (+4 more)

### Community 57 - "process.py"
Cohesion: 0.06
Nodes (32): _wait_for_zap(), active_keys(), cancel(), forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+24 more)

### Community 58 - "Settings.tsx"
Cohesion: 0.10
Nodes (41): ACTIVITY_POLL_MS, useAiConfig(), useAnalysis(), useDatabase(), useFinding(), useReconRange(), useReconRanges(), useReportSchedules() (+33 more)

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
Cohesion: 0.20
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 64 - "VulnerabilityDetails.tsx"
Cohesion: 0.08
Nodes (18): cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), toRows(), clamp(), currentFindings(), ENVIRONMENT_DELTA (+10 more)

### Community 65 - "PriorityWheel.tsx"
Cohesion: 0.36
Nodes (9): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+1 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "AssetCity.tsx"
Cohesion: 0.43
Nodes (6): AssetCity(), iso(), Placed, Plate, pts(), shade()

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.05
Nodes (38): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+30 more)

### Community 71 - "AssetSkyline.tsx"
Cohesion: 0.14
Nodes (17): daysSince(), ENV_WEIGHT, NO_FINDINGS_HEX, Role, ROLE_LABEL, roleOf(), Service, SEV_HEX (+9 more)

### Community 72 - "schedules.py"
Cohesion: 0.11
Nodes (23): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+15 more)

### Community 73 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 74 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.11
Nodes (22): _run_verification(), database_info(), get_scanner(), list_scanners(), logs(), redact(), _with_diagnostics(), Finding (+14 more)

### Community 77 - "migrations.py"
Cohesion: 0.25
Nodes (10): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+2 more)

### Community 78 - "format.ts"
Cohesion: 0.06
Nodes (75): react-router-dom, recharts, AssetModel, DemoNote(), ChamberTarget, ASSET_HEX, AssetSlice, DonutTooltip() (+67 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "CausalityGraph.tsx"
Cohesion: 0.20
Nodes (11): buildChains(), chainName(), EventStatus, Lane, LANE_COLOR, LANE_LABEL, LANE_ORDER, shortLabel() (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Remediation.tsx"
Cohesion: 0.07
Nodes (46): useFindingRemediation(), facetCounts(), FindingFilter, formatDateTime(), Tier, JobStatus, RemediationOutcome, ScannerName (+38 more)

### Community 85 - "store.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.18
Nodes (5): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "surface.ts"
Cohesion: 0.23
Nodes (11): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+3 more)

### Community 89 - "session.tsx"
Cohesion: 0.11
Nodes (23): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+15 more)

### Community 90 - "probe"
Cohesion: 0.24
Nodes (10): _clean(), detect_nuclei(), parse_nuclei_version(), parse_templates_version(), probe(), _templates_info(), test_missing_nuclei_explains_how_to_install(), test_nuclei_with_templates_is_ready() (+2 more)

### Community 91 - "normalize_target"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 94 - "build_plan"
Cohesion: 0.06
Nodes (31): build_command(), build_plan(), OptionError, origin(), parse_options(), parse_report(), plan_failures(), Progress (+23 more)

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (31): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+23 more)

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

### Community 100 - "0. Global shell (identical on every reference)"
Cohesion: 0.29
Nodes (7): 0. Global shell (identical on every reference), Page header, Panel language, Sidebar (width ≈ 197px @1600), Title bar (height ≈ 28px), Top bar (per page), BadgeKey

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

### Community 112 - "cfg"
Cohesion: 0.33
Nodes (3): cfg(), fake_probe(), _reset_template_update()

### Community 113 - "App.tsx"
Cohesion: 0.12
Nodes (26): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), shouldBoot() (+18 more)

### Community 114 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 116 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 118 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 120 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.13
Nodes (14): Coverage, Detection against Juice Shop's challenge list, Findings, Findings, checked one by one, Nikto (after run 3), Nikto-only scan of Juice Shop, Result in one line, Run 2: after the coverage changes (+6 more)

### Community 130 - "reports.py"
Cohesion: 0.21
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.409) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.13978494623655913 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `intel.py`, `Remediation.tsx`, `Settings.tsx`, `Tools.tsx`?**
  _High betweenness centrality (0.406) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.04885057471264368 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `process.py`, `ops/service.py`, `test_vaoc.py`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09830866807610994 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07308970099667775 - nodes in this community are weakly interconnected._