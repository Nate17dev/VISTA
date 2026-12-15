# Graph Report - VISTA_Core_Model_Final  (2026-12-15)

## Corpus Check
- 256 files · ~224,747 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .pptx 3, (none) 2, .lock 1)

## Summary
- 3119 nodes · 9284 edges · 126 communities (118 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 337 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `14ceddde`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- cn
- AnalysisViews.tsx
- test_nuclei.py
- record
- ScanChamber.tsx
- re
- Severity
- test_remediation.py
- devDependencies
- VISTA — Security model
- targets.py
- Recon.tsx
- SkeletonRows
- json
- types.ts
- test_registry.py
- Button
- VISTA — Frontend Integration Map
- backend.ts
- nim_client.py
- models.py
- start_template_update
- ops/service.py
- ops/verify.py
- jobs.py
- builder.py
- start_scan
- ai/settings.py
- mock/recon.ts
- Scans.tsx
- VulnerabilityDetails.tsx
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- process.py
- surface.ts
- scanning/recon.py
- console-logic.test.ts
- VISTA UI Specification — 14 approved references
- app/__init__.py
- test_pdf_scanner.py
- test_verification.py
- test_cvss_activity.py
- ServiceOrbit.tsx
- Asset
- test_recon.py
- test_zap.py
- test_kev.py
- scanning/settings.py
- cvss.py
- build
- recon.mjs
- test_reports.py
- package.json
- Badge.tsx
- Reports.tsx
- Dashboard.tsx
- VISTA — Setup, configuration and troubleshooting
- _Stage
- compilerOptions
- Analyst.tsx
- Scan
- pdf.py
- PriorityWheel.tsx
- journey.mjs
- Assets.tsx
- VISTA — Architecture
- scripts
- json
- ScanningView.tsx
- schedules.py
- lib/recon.ts
- VISTA — Backend API
- compilerOptions
- scanning/verify.py
- test_nikto.py
- Vulnerabilities.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- FakeScanners
- PDF Security Scanner — Implementation & Test Report
- VISTA
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- UI Reference Analysis
- prompts.py
- adapter.ts
- assets_import.py
- VISTA — Environment Report
- test_report_schedules.py
- build_plan
- test_epss.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- migrations.py
- pdf-scanner.mjs
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA — Initial Architecture Audit
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- cfg
- App.tsx
- fetch
- backend-client.test.ts
- formats.py
- main.tsx
- time
- parse_stats
- nsis
- ref_node_path
- electron
- allowScripts
- author
- reports.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 170 edges
2. `Button` - 87 edges
3. `react` - 78 edges
4. `SkeletonRows()` - 75 edges
5. `useSession()` - 69 edges
6. `errorMessage()` - 52 edges
7. `Scan` - 51 edges
8. `invalidate()` - 51 edges
9. `EmptyState()` - 50 edges
10. `lucide-react` - 49 edges

## Surprising Connections (you probably didn't know these)
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Reference views (design/references, design/VISTA_UI_SPEC.md)` --references--> `rank()`  [INFERRED]
  VISTA_FRONTEND_INTEGRATION_MAP.md → src/lib/priority.ts
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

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

## Communities (126 total, 8 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.10
Nodes (32): _check(), _clean(), detect_all(), detect_java(), detect_nmap(), detect_nuclei(), detect_zap(), diagnose() (+24 more)

### Community 1 - "cn"
Cohesion: 0.05
Nodes (79): framer-motion, lucide-react, react-dom, isFinishedScan(), useActivity(), LEVEL_ICON, Notifications(), ActivityTimeline() (+71 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.10
Nodes (39): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+31 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.09
Nodes (24): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag() (+16 more)

### Community 4 - "record"
Cohesion: 0.09
Nodes (28): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+20 more)

### Community 5 - "ScanChamber.tsx"
Cohesion: 0.10
Nodes (37): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+29 more)

### Community 6 - "re"
Cohesion: 0.11
Nodes (19): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+11 more)

### Community 7 - "Severity"
Cohesion: 0.13
Nodes (19): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, FindingFilter, SurfaceNode (+11 more)

### Community 8 - "test_remediation.py"
Cohesion: 0.08
Nodes (18): _texts(), validate_plan(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+10 more)

### Community 9 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1 (+15 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "targets.py"
Cohesion: 0.06
Nodes (37): _job_spec(), prepare(), SubmissionError, _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target() (+29 more)

### Community 12 - "Recon.tsx"
Cohesion: 0.15
Nodes (26): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort(), isWebPort() (+18 more)

### Community 13 - "SkeletonRows"
Cohesion: 0.07
Nodes (53): useDatabase(), useLogs(), CommandConsole(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusTone (+45 more)

### Community 14 - "json"
Cohesion: 0.14
Nodes (11): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+3 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (57): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+49 more)

### Community 16 - "test_registry.py"
Cohesion: 0.10
Nodes (23): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), validate_path() (+15 more)

### Community 17 - "Button"
Cohesion: 0.12
Nodes (59): useSecuritySettings(), EASE, LoginScreen(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR (+51 more)

### Community 18 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), callBackend() (+34 more)

### Community 20 - "nim_client.py"
Cohesion: 0.13
Nodes (13): AIError, chat(), ensure_available(), _raise_for_status(), clean_chat_messages(), test_connection(), api_key(), provider_info() (+5 more)

### Community 21 - "models.py"
Cohesion: 0.11
Nodes (9): tools_health(), _upsert_tool_status(), _duration(), _iso(), _json_list(), ToolStatus, _uuid(), detect_all() (+1 more)

### Community 22 - "start_template_update"
Cohesion: 0.17
Nodes (12): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+4 more)

### Community 23 - "ops/service.py"
Cohesion: 0.08
Nodes (33): list_events(), get_analysis(), build_component_report(), summary(), _actor(), get_environment(), get_epss_status(), get_history() (+25 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.12
Nodes (20): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+12 more)

### Community 25 - "jobs.py"
Cohesion: 0.08
Nodes (26): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), start_scan(), Diagnosis, ScanJob (+18 more)

### Community 26 - "builder.py"
Cohesion: 0.19
Nodes (7): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (22): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan(), test_report_rules(), test_bad_finding_queries_are_rejected() (+14 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.17
Nodes (12): _env_defaults(), key_status(), load(), _number(), public_view(), save(), _settings_file(), SettingsError (+4 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.18
Nodes (12): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+4 more)

### Community 30 - "Scans.tsx"
Cohesion: 0.11
Nodes (50): react, react-router-dom, HudFrame(), SeverityStrip(), duration(), SCANNER_LABEL, seconds(), SEVERITIES (+42 more)

### Community 31 - "VulnerabilityDetails.tsx"
Cohesion: 0.08
Nodes (18): cveUrl(), cweUrl(), Row, clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH (+10 more)

### Community 32 - "reference.ts"
Cohesion: 0.09
Nodes (24): daysAgo(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS, assetId(), AssetSeed (+16 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.13
Nodes (17): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_start() (+9 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (26): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+18 more)

### Community 36 - "process.py"
Cohesion: 0.08
Nodes (25): active_keys(), cancel(), forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options() (+17 more)

### Community 37 - "surface.ts"
Cohesion: 0.10
Nodes (24): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+16 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.08
Nodes (36): cancel_sweep(), create_range(), get_range(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+28 more)

### Community 39 - "console-logic.test.ts"
Cohesion: 0.11
Nodes (21): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), SortKey (+13 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "app/__init__.py"
Cohesion: 0.06
Nodes (26): Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging(), start_monitor() (+18 more)

### Community 42 - "test_pdf_scanner.py"
Cohesion: 0.06
Nodes (44): sanitize_filename(), analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate() (+36 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "test_cvss_activity.py"
Cohesion: 0.16
Nodes (12): severity_band(), current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_severity_bands() (+4 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.09
Nodes (24): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+16 more)

### Community 46 - "Asset"
Cohesion: 0.12
Nodes (15): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+7 more)

### Community 47 - "test_recon.py"
Cohesion: 0.11
Nodes (34): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+26 more)

### Community 48 - "test_zap.py"
Cohesion: 0.13
Nodes (18): parse_report(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_configured_jar_path_is_validated(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized(), test_fingerprint_is_stable_across_instance_order(), test_html_is_reduced_to_text_and_solution_kept(), test_invalid_options() (+10 more)

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (31): is_running(), worker(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+23 more)

### Community 50 - "scanning/settings.py"
Cohesion: 0.09
Nodes (27): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), logs(), put_scanner_settings(), put_security_settings(), redact() (+19 more)

### Community 51 - "cvss.py"
Cohesion: 0.17
Nodes (12): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+4 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "recon.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 55 - "package.json"
Cohesion: 0.11
Nodes (17): description, cross-env@^7.0.3, postcss@^8.4.47, prettier@^3.9.8, tsx@^4.23.15, @vitejs/plugin-react@^4.3.2, license, main (+9 more)

### Community 56 - "Badge.tsx"
Cohesion: 0.12
Nodes (17): FindingSeed, Tier, CvssSource, RemediationOutcome, ScannerName, ScanStatus, VerifyStatus, PathField (+9 more)

### Community 57 - "Reports.tsx"
Cohesion: 0.17
Nodes (16): Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView(), FORMAT_TONE, historyOf(), HistoryRow (+8 more)

### Community 58 - "Dashboard.tsx"
Cohesion: 0.05
Nodes (71): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useAdaptivePoll() (+63 more)

### Community 59 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 60 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "Analyst.tsx"
Cohesion: 0.16
Nodes (27): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), navItemFor(), AiProviderName(), useAiProviderLabel() (+19 more)

### Community 63 - "Scan"
Cohesion: 0.12
Nodes (19): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _run_verification() (+11 more)

### Community 64 - "pdf.py"
Cohesion: 0.21
Nodes (9): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), PdfAnalysis (+1 more)

### Community 65 - "PriorityWheel.tsx"
Cohesion: 0.20
Nodes (14): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+6 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Assets.tsx"
Cohesion: 0.09
Nodes (31): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+23 more)

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (20): AIAnalysis, FakeResponse, test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_analysis_without_key_is_unavailable_not_fabricated(), test_cached_analysis_is_reused_unless_refreshed() (+12 more)

### Community 71 - "ScanningView.tsx"
Cohesion: 0.11
Nodes (37): DemoNote(), RingGauge(), formatClock(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets() (+29 more)

### Community 72 - "schedules.py"
Cohesion: 0.12
Nodes (22): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+14 more)

### Community 73 - "lib/recon.ts"
Cohesion: 0.23
Nodes (12): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+4 more)

### Community 74 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.14
Nodes (15): ParsedFinding, build_command(), exposure_findings(), parse_ports(), ToolFailed, _available(), _nuclei_target(), _nuclei_template() (+7 more)

### Community 77 - "test_nikto.py"
Cohesion: 0.09
Nodes (22): on_line(), build_command(), NiktoOptions, OptionError, parse_csv(), parse_json(), parse_options(), parse_output() (+14 more)

### Community 78 - "Vulnerabilities.tsx"
Cohesion: 0.11
Nodes (41): SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, tint(), Ranked, Remediation, AssetView() (+33 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 85 - "store.ts"
Cohesion: 0.27
Nodes (10): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+2 more)

### Community 86 - "Redactor"
Cohesion: 0.18
Nodes (5): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "UI Reference Analysis"
Cohesion: 0.14
Nodes (13): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept), 6. `Vulnerabilities.jpeg` — Vulnerabilities ("Terrain") (+5 more)

### Community 89 - "prompts.py"
Cohesion: 0.22
Nodes (8): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), chat(), workspace_summary(), test_redacted_evidence_never_leaves_and_the_reply_is_restored(), test_redaction_is_off_by_default()

### Community 90 - "adapter.ts"
Cohesion: 0.11
Nodes (21): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), demoCounts, demoRequest() (+13 more)

### Community 91 - "assets_import.py"
Cohesion: 0.24
Nodes (6): _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), to_csv()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.21
Nodes (14): output_dir(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+6 more)

### Community 94 - "build_plan"
Cohesion: 0.15
Nodes (10): build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_active_plan_adds_the_active_scan_with_its_limit(), test_baseline_plan_sends_no_attacks() (+2 more)

### Community 95 - "test_epss.py"
Cohesion: 0.10
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "migrations.py"
Cohesion: 0.25
Nodes (10): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+2 more)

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

### Community 105 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 111 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 112 - "cfg"
Cohesion: 0.33
Nodes (3): cfg(), fake_probe(), _reset_template_update()

### Community 113 - "App.tsx"
Cohesion: 0.07
Nodes (53): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, ACTIVITY_POLL_MS, BootScreen() (+45 more)

### Community 114 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 115 - "backend-client.test.ts"
Cohesion: 0.23
Nodes (8): CONNECT_ATTEMPTS, LocalRequestError, requestLocal(), requestOnce(), retryable(), close(), freePort(), listen()

### Community 116 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 117 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 122 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 123 - "ref_node_path"
Cohesion: 0.25
Nodes (4): vite@^5.4.8, vite, files(), ROOT

### Community 126 - "electron"
Cohesion: 0.40
Nodes (4): api, VistaBridge, electron@^32.1.2, electron

### Community 128 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 129 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

### Community 130 - "reports.py"
Cohesion: 0.10
Nodes (11): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render() (+3 more)

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.407) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09966777408637874 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `cn`, `intel.py`, `ScanningView.tsx`, `SkeletonRows`, `Dashboard.tsx`, `Scans.tsx`?**
  _High betweenness centrality (0.406) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.05375139977603583 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `app/__init__.py`, `test_vaoc.py`, `ops/service.py`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09936575052854123 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09206349206349207 - nodes in this community are weakly interconnected._