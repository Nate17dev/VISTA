# Graph Report - VISTA_Core_Model_Final  (2026-12-15)

## Corpus Check
- 269 files · ~252,406 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .pptx 3, .csv 3, (none) 2)

## Summary
- 3227 nodes · 9390 edges · 130 communities (117 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 298 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2056e7ad`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- react
- AnalysisViews.tsx
- test_nuclei.py
- record
- ScanChamber.tsx
- nuclei.py
- test_nikto.py
- test_remediation.py
- Dashboard.tsx
- VISTA — Security model
- parse_target
- Scans.tsx
- Button
- ai/service.py
- types.ts
- discovery.py
- Assets.tsx
- ops/service.py
- backend.ts
- targets.py
- models.py
- start_template_update
- ops.py
- ops/verify.py
- jobs.py
- epss.py
- start_scan
- ai/settings.py
- mock/recon.ts
- Reports.tsx
- data.ts
- reference.ts
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- test_pdf_scanner.py
- surface.ts
- scanning/recon.py
- console-logic.test.ts
- VISTA UI Specification — 14 approved references
- app/__init__.py
- analyze
- test_verification.py
- pdf.py
- ServiceOrbit.tsx
- get
- test_recon.py
- test_registry.py
- test_kev.py
- get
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
- VulnerabilityDetails.tsx
- PriorityWheel.tsx
- journey.mjs
- AssetCity.tsx
- VISTA — Architecture
- scripts
- json
- AssetGalaxy.tsx
- schedules.py
- _job_spec
- test_security.py
- compilerOptions
- scanning/verify.py
- ReasoningLayers.tsx
- format.ts
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- scanning/settings.py
- PDF Security Scanner — Implementation & Test Report
- cn
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- re
- SessionProvider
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
- VISTA — Backend API
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- Reference views (design/references, design/VISTA_UI_SPEC.md)
- App.tsx
- VISTA — Setup, configuration and troubleshooting
- Event
- formats.py
- pdf_report.py
- parse_stats
- Configuration
- finding
- test_unterminated_objects_parse_in_linear_time
- VISTA accuracy run 1: OWASP Juice Shop
- allowScripts
- reports.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 170 edges
2. `react` - 78 edges
3. `Button` - 77 edges
4. `useSession()` - 69 edges
5. `SkeletonRows()` - 67 edges
6. `start_scan()` - 53 edges
7. `errorMessage()` - 52 edges
8. `invalidate()` - 51 edges
9. `lucide-react` - 49 edges
10. `wait_for_scan()` - 48 edges

## Surprising Connections (you probably didn't know these)
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `The pipeline in code` --references--> `_store()`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/jobs.py
- `Sidebar (width ≈ 197px @1600)` --references--> `BadgeKey`  [INFERRED]
  design/VISTA_UI_SPEC.md → src/app/nav.tsx
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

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

## Communities (130 total, 13 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.09
Nodes (37): _check(), _clean(), detect_all(), detect_java(), detect_nikto(), detect_nmap(), detect_nuclei(), detect_perl() (+29 more)

### Community 1 - "react"
Cohesion: 0.05
Nodes (63): framer-motion, lucide-react, react, react-dom, react-router-dom, Assistant(), Message, RobotFace() (+55 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.26
Nodes (17): firstWords(), scenarioSteps(), parseCiaFromVector(), formatClock(), evidenceOf(), Facts(), FindingTitle(), ImpactRings() (+9 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.14
Nodes (17): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), test_command_asks_for_json_stats() (+9 more)

### Community 4 - "record"
Cohesion: 0.11
Nodes (18): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), mark_applied(), modify() (+10 more)

### Community 5 - "ScanChamber.tsx"
Cohesion: 0.08
Nodes (52): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+44 more)

### Community 6 - "nuclei.py"
Cohesion: 0.09
Nodes (27): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+19 more)

### Community 7 - "test_nikto.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_remediation.py"
Cohesion: 0.10
Nodes (11): finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused(), test_markdown_export_neutralizes_model_markup() (+3 more)

### Community 9 - "Dashboard.tsx"
Cohesion: 0.13
Nodes (35): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), isActiveScan(), isFinishedScan(), useAiConfig() (+27 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "parse_target"
Cohesion: 0.27
Nodes (14): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+6 more)

### Community 12 - "Scans.tsx"
Cohesion: 0.12
Nodes (33): ActivityTimeline(), tone(), CommandConsole(), ScanPipeline(), STATE_STYLE, StateIcon(), ScanRadar(), SeverityStrip() (+25 more)

### Community 13 - "Button"
Cohesion: 0.10
Nodes (69): LoginScreen(), useSession(), ModeBanner(), AddressSpaceMap(), AUTH, BlockScope, OUT, api (+61 more)

### Community 14 - "ai/service.py"
Cohesion: 0.07
Nodes (27): AIError, chat(), _raise_for_status(), _texts(), validate_plan(), Analysis, BadModelOutput, extract_json() (+19 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (55): KIND_ICON, modeListeners, StartScanInput, ActivityEvent, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat (+47 more)

### Community 16 - "discovery.py"
Cohesion: 0.06
Nodes (29): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+21 more)

### Community 17 - "Assets.tsx"
Cohesion: 0.22
Nodes (17): groupOf(), band(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets(), Filter (+9 more)

### Community 18 - "ops/service.py"
Cohesion: 0.12
Nodes (20): get_status(), ToolHealthCheck, _dir_status(), effective_state(), environment(), is_running(), latest(), _memory() (+12 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "targets.py"
Cohesion: 0.29
Nodes (3): _allowed_by_lab(), _internal(), resolve()

### Community 21 - "models.py"
Cohesion: 0.11
Nodes (10): tools_health(), _upsert_tool_status(), AIAnalysis, _duration(), _iso(), _json_list(), ToolStatus, _uuid() (+2 more)

### Community 22 - "start_template_update"
Cohesion: 0.08
Nodes (26): _actor(), put_scanner_settings(), put_security_settings(), run_diagnostics(), update_templates(), cancel(), ProcessResult, invalidate() (+18 more)

### Community 23 - "ops.py"
Cohesion: 0.17
Nodes (16): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+8 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.11
Nodes (15): Diagnosis, generate_diagnosis(), cancel_job(), _execute(), finalize_session(), FindingSink, _finish(), ProgressRecorder (+7 more)

### Community 26 - "epss.py"
Cohesion: 0.09
Nodes (15): _decompress(), fetch(), FetchError, parse(), build(), _cell(), _count(), _cvss_band() (+7 more)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (27): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_report_without_scores_has_no_epss(), test_clean_run_has_no_warning() (+19 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.16
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.10
Nodes (24): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+16 more)

### Community 30 - "Reports.tsx"
Cohesion: 0.13
Nodes (25): useActivity(), useReportSchedules(), useScanFindings(), DemoNote(), SeverityDonut(), severityCounts(), REPORT_SECTIONS, ReportSection (+17 more)

### Community 31 - "data.ts"
Cohesion: 0.05
Nodes (74): useAdaptivePoll(), useDatabase(), useLogs(), useReconRange(), useReconRanges(), useScanners(), useScannerSettings(), useSecuritySettings() (+66 more)

### Community 32 - "reference.ts"
Cohesion: 0.07
Nodes (35): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, daysAgo() (+27 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.13
Nodes (19): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+11 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.11
Nodes (20): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+12 more)

### Community 36 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 37 - "surface.ts"
Cohesion: 0.17
Nodes (14): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+6 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.07
Nodes (33): ReconHost, ReconSweep, utcnow(), mark_interrupted(), start_monitor(), loop(), cancel(), check_range() (+25 more)

### Community 39 - "console-logic.test.ts"
Cohesion: 0.10
Nodes (21): peek(), register(), watch(), ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech() (+13 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "app/__init__.py"
Cohesion: 0.05
Nodes (29): list_events(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging() (+21 more)

### Community 42 - "analyze"
Cohesion: 0.13
Nodes (18): analyze(), _Budget, _decode_name(), _describe_attachment(), _finding(), _inflate(), NotAPdf, _Obj (+10 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "pdf.py"
Cohesion: 0.15
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (22): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+14 more)

### Community 46 - "get"
Cohesion: 0.08
Nodes (27): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+19 more)

### Community 47 - "test_recon.py"
Cohesion: 0.09
Nodes (36): parse_cidr(), parse_options(), parse_xml(), update(), fake_scanners(), FakeScanners, add_range(), fake_nmap() (+28 more)

### Community 48 - "test_registry.py"
Cohesion: 0.08
Nodes (24): nikto_candidates(), nikto_script_in(), validate_path(), cfg(), _checkout(), fake_probe(), _reset_template_update(), test_antivirus_blocked_nikto_is_reported() (+16 more)

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (30): is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+22 more)

### Community 50 - "get"
Cohesion: 0.07
Nodes (29): build_component_report(), summary(), get_sweep(), get_remediation(), list_remediations(), get_scanner(), get_scanner_settings(), get_security_settings() (+21 more)

### Community 51 - "cvss.py"
Cohesion: 0.07
Nodes (32): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+24 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "pdf-scanner.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.15
Nodes (21): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), test_redacted_evidence_never_leaves_and_the_reply_is_restored(), test_redaction_is_off_by_default(), generate(), generate_with() (+13 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (47): author, email, name, description, devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3 (+39 more)

### Community 56 - "findings.ts"
Cohesion: 0.15
Nodes (18): FindingSeed, compare(), cvssOf(), emptyFilter(), FindingFilter, FindingState, haystack(), matches() (+10 more)

### Community 57 - "process.py"
Cohesion: 0.07
Nodes (27): forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), run(), run_tool() (+19 more)

### Community 58 - "Analyst.tsx"
Cohesion: 0.27
Nodes (17): AiProviderName(), AnalystPage(), Briefing, Briefings(), BRIEFS, FindingAnalysis(), FindingPicker(), FindingsWorkspace() (+9 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.14
Nodes (13): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept), 6. `Vulnerabilities.jpeg` — Vulnerabilities ("Terrain") (+5 more)

### Community 63 - "findings.py"
Cohesion: 0.18
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 64 - "VulnerabilityDetails.tsx"
Cohesion: 0.10
Nodes (23): useAnalysis(), useFinding(), useFindingRemediation(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), clamp() (+15 more)

### Community 65 - "PriorityWheel.tsx"
Cohesion: 0.39
Nodes (8): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

### Community 68 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.09
Nodes (18): FakeResponse, test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_analysis_without_key_is_unavailable_not_fabricated(), test_cached_analysis_is_reused_unless_refreshed(), test_chat_is_grounded_in_workspace_data() (+10 more)

### Community 71 - "AssetGalaxy.tsx"
Cohesion: 0.12
Nodes (22): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+14 more)

### Community 72 - "schedules.py"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "_job_spec"
Cohesion: 0.21
Nodes (5): _job_spec(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls()

### Community 74 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.13
Nodes (19): _run_verification(), database_info(), Finding, ScanJob, ParsedFinding, build_command(), exposure_findings(), parse_ports() (+11 more)

### Community 77 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 78 - "format.ts"
Cohesion: 0.07
Nodes (66): recharts, RingGauge(), ASSET_HEX, AssetSlice, DonutTooltip(), SeveritySlice, SPECTRUM, ENVIRONMENT_WEIGHT (+58 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "scanning/settings.py"
Cohesion: 0.29
Nodes (7): _file(), _int(), _lab_target(), SettingsError, validate_defaults(), _write(), test_lab_target_settings_are_validated()

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "cn"
Cohesion: 0.07
Nodes (85): HudFrame(), analyzePdf(), bridge(), facetCounts(), toRows(), cn(), Tier, CvssSource (+77 more)

### Community 85 - "store.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.16
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "re"
Cohesion: 0.25
Nodes (3): _classify_url(), _literal_string(), _string_after()

### Community 89 - "SessionProvider"
Cohesion: 0.25
Nodes (8): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), demoCounts, getMode(), isOffline(), setMode()

### Community 90 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 91 - "normalize_target"
Cohesion: 0.15
Nodes (12): _asset_lookup(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), _port(), ensure_safe_argument() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (12): output_dir(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+4 more)

### Community 94 - "build_plan"
Cohesion: 0.06
Nodes (34): build_command(), build_plan(), OptionError, origin(), parse_options(), parse_report(), plan_failures(), Progress (+26 more)

### Community 95 - "test_epss.py"
Cohesion: 0.13
Nodes (23): best(), _connect(), home(), path(), scores(), status(), write(), clean_epss() (+15 more)

### Community 96 - "schedules.py"
Cohesion: 0.18
Nodes (12): is_due(), latest_slot(), _local(), newest_scan(), next_slot(), run(), run_due(), _slug() (+4 more)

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
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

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

### Community 112 - "Reference views (design/references, design/VISTA_UI_SPEC.md)"
Cohesion: 0.29
Nodes (6): Audit findings that drove the redesign, Data modes, Reference views (design/references, design/VISTA_UI_SPEC.md), Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 113 - "App.tsx"
Cohesion: 0.06
Nodes (56): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/plus-jakarta-sans, @fontsource-variable/unbounded, ActivityPage, AnalystPage, App() (+48 more)

### Community 114 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 115 - "Event"
Cohesion: 0.33
Nodes (4): Event, test_full_settings_form_saves_and_is_used(), test_plan_with_warnings_needs_acknowledgement(), 1. `Activity.jpeg` — Activity / Audit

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
Cohesion: 0.14
Nodes (13): Coverage, Detection against Juice Shop's challenge list, Findings, Findings, checked one by one, Nikto (after run 3), Result in one line, Run 2: after the coverage changes, Run 3: re-measuring the false-positive fix (+5 more)

### Community 128 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 130 - "reports.py"
Cohesion: 0.23
Nodes (7): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `data.ts`?**
  _High betweenness centrality (0.405) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09183673469387756 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `data.ts` to `intel.py`, `Button`?**
  _High betweenness centrality (0.404) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.046886446886446886 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`, `ops.py`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.1066066066066066 - nodes in this community are weakly interconnected._