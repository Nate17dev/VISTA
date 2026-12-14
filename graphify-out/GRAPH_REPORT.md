# Graph Report - VISTA_Core_Model_Final  (2026-12-14)

## Corpus Check
- 254 files · ~221,704 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 2, .lock 1, .pptx 1)

## Summary
- 3090 nodes · 8803 edges · 134 communities (116 shown, 18 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 317 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `57080a45`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- format.ts
- AnalysisViews.tsx
- test_nuclei.py
- record
- Scans.tsx
- Scans.tsx
- nuclei.py
- test_remediation.py
- devDependencies
- VISTA — Security model
- targets.py
- Recon.tsx
- useSession
- json
- types.ts
- test_zap.py
- LaunchScan.tsx
- test_cvss_activity.py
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
- RegisterView.tsx
- test_pdf_scanner.py
- reference.ts
- App.tsx
- clamav_signatures
- test_vaoc.py
- time
- test_registry.py
- scanning/recon.py
- nuclei.py
- VISTA UI Specification — 14 approved references
- threading
- analyze
- test_verification.py
- process.py
- ServiceOrbit.tsx
- Asset
- test_recon.py
- VISTA — Initial Architecture Audit
- test_kev.py
- scanning/settings.py
- app/__init__.py
- build
- recon.mjs
- test_reports.py
- package.json
- session.tsx
- Dashboard.tsx
- compilerOptions
- Remediation.tsx
- findings.py
- get
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- journey.mjs
- Assets.tsx
- _execute
- scripts
- json
- Reports.tsx
- schedules.py
- ReportSchedule
- compilerOptions
- scanning/verify.py
- test_nikto.py
- Vulnerabilities.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- conftest.py
- PDF Security Scanner — Implementation & Test Report
- store.ts
- Redactor
- VISTA UI reference implementation — final report
- UI Reference Analysis
- test_security.py
- adapter.ts
- assets_import.py
- VISTA — Environment Report
- test_report_schedules.py
- build_plan
- pdf.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- migrations.py
- pdf-scanner.mjs
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- pdf_report.py
- lib/recon.ts
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- Activity.tsx
- backend-client.test.ts
- formats.py
- main.tsx
- probe
- parse_stats
- bridge.ts
- nsis
- ref_node_path
- detect_nikto
- put_scanner_settings
- electron
- ErrorBoundary
- allowScripts
- author
- reports.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 170 edges
2. `react` - 78 edges
3. `useSession()` - 68 edges
4. `errorMessage()` - 51 edges
5. `invalidate()` - 50 edges
6. `lucide-react` - 49 edges
7. `Scan` - 48 edges
8. `Finding` - 45 edges
9. `get()` - 45 edges
10. `record()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/report_schedules.py -> backend/app/reporting/schedules.py -> backend/app/__init__.py`
- 4-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`

## Communities (134 total, 18 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.15
Nodes (20): detect_all(), detect_java(), detect_nmap(), detect_zap(), _env_path(), _existing(), _home(), _is_git_perl() (+12 more)

### Community 1 - "format.ts"
Cohesion: 0.07
Nodes (33): framer-motion, lucide-react, react, react-dom, PipelineHero(), STAGES, SecurityScore(), TONE (+25 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.07
Nodes (52): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+44 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.10
Nodes (18): dedupe(), _dict(), parse_line(), parse_output(), ParseStats, unresponsive_hosts(), _event(), templates() (+10 more)

### Community 4 - "record"
Cohesion: 0.14
Nodes (16): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+8 more)

### Community 5 - "Scans.tsx"
Cohesion: 0.05
Nodes (75): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+67 more)

### Community 6 - "Scans.tsx"
Cohesion: 0.13
Nodes (27): isActiveScan(), useFindings(), useRemediations(), useScanFindings(), CommandConsole(), ScanPipeline(), STATE_STYLE, StateIcon() (+19 more)

### Community 7 - "nuclei.py"
Cohesion: 0.14
Nodes (16): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_command_asks_for_json_stats(), test_categories_map_to_installed_template_directories() (+8 more)

### Community 8 - "test_remediation.py"
Cohesion: 0.08
Nodes (18): _texts(), validate_plan(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+10 more)

### Community 9 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1 (+15 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "targets.py"
Cohesion: 0.09
Nodes (28): _job_spec(), prepare(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port() (+20 more)

### Community 12 - "Recon.tsx"
Cohesion: 0.17
Nodes (25): useReconRanges(), AddressSpaceMap(), plural(), assetFor(), isDbPort(), isWebPort(), serviceSummary(), BlockPanel() (+17 more)

### Community 13 - "useSession"
Cohesion: 0.06
Nodes (84): useDatabase(), useLogs(), useReportSchedules(), useScanners(), useScannerSettings(), useSecuritySettings(), useSession(), DOT (+76 more)

### Community 14 - "json"
Cohesion: 0.13
Nodes (12): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+4 more)

### Community 15 - "types.ts"
Cohesion: 0.06
Nodes (50): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+42 more)

### Community 16 - "test_zap.py"
Cohesion: 0.11
Nodes (18): build_command(), parse_report(), plan_failures(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_configured_jar_path_is_validated(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized() (+10 more)

### Community 17 - "LaunchScan.tsx"
Cohesion: 0.21
Nodes (23): urlOnHost(), AddRangeDialog(), AuthorizeRangeDialog(), ErrorLine(), SweepDialog(), changedFields(), Editable, pick() (+15 more)

### Community 18 - "test_cvss_activity.py"
Cohesion: 0.12
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+9 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), callBackend() (+34 more)

### Community 20 - "nim_client.py"
Cohesion: 0.12
Nodes (11): AIError, chat(), _raise_for_status(), chat(), clean_chat_messages(), test_connection(), workspace_summary(), _ai_error() (+3 more)

### Community 21 - "models.py"
Cohesion: 0.22
Nodes (5): _duration(), _iso(), _json_list(), ToolStatus, _uuid()

### Community 22 - "start_template_update"
Cohesion: 0.21
Nodes (10): start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update() (+2 more)

### Community 23 - "ops/service.py"
Cohesion: 0.08
Nodes (31): _actor(), get_environment(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit(), post_clamav_update() (+23 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.20
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.08
Nodes (27): database_info(), _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), start_scan(), _clip() (+19 more)

### Community 26 - "builder.py"
Cohesion: 0.17
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (34): update(), start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_report_omits_kev_matches_when_catalog_not_downloaded() (+26 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.18
Nodes (16): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+8 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 30 - "RegisterView.tsx"
Cohesion: 0.05
Nodes (71): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, FindingSeed, compare() (+63 more)

### Community 31 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 32 - "reference.ts"
Cohesion: 0.08
Nodes (25): daysAgo(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS, assetId(), AssetSeed (+17 more)

### Community 33 - "App.tsx"
Cohesion: 0.07
Nodes (45): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+37 more)

### Community 34 - "clamav_signatures"
Cohesion: 0.11
Nodes (22): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+14 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.11
Nodes (21): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+13 more)

### Community 36 - "time"
Cohesion: 0.15
Nodes (17): forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_arguments_must_be_a_list_of_strings(), test_callback_errors_do_not_stop_reading() (+9 more)

### Community 37 - "test_registry.py"
Cohesion: 0.13
Nodes (14): nikto_script_in(), validate_path(), cfg(), _checkout(), fake_probe(), _reset_template_update(), test_configured_nikto_folder_is_used(), test_git_for_windows_perl_is_recognized() (+6 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.08
Nodes (29): ReconHost, ReconSweep, utcnow(), cancel(), check_range(), create(), discovered(), _end() (+21 more)

### Community 39 - "nuclei.py"
Cohesion: 0.23
Nodes (9): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+1 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "threading"
Cohesion: 0.11
Nodes (7): Config, _vista_home(), configure_logging(), start_monitor(), main(), pick_free_port(), resolve_static_folder()

### Community 42 - "analyze"
Cohesion: 0.11
Nodes (22): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+14 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "process.py"
Cohesion: 0.10
Nodes (12): active_keys(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run() (+4 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 46 - "Asset"
Cohesion: 0.08
Nodes (27): run_analysis(), _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details() (+19 more)

### Community 47 - "test_recon.py"
Cohesion: 0.11
Nodes (34): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+26 more)

### Community 48 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (29): get_kev_status(), is_running(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+21 more)

### Community 50 - "scanning/settings.py"
Cohesion: 0.11
Nodes (21): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), logs(), put_security_settings(), redact(), run_diagnostics() (+13 more)

### Community 51 - "app/__init__.py"
Cohesion: 0.15
Nodes (10): list_events(), create_app(), handle_404(), serve_spa(), _serve_spa(), require_api_token(), token_is_valid(), register_socket_events() (+2 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "recon.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.15
Nodes (21): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), test_redacted_evidence_never_leaves_and_the_reply_is_restored(), test_redaction_is_off_by_default(), generate(), generate_with() (+13 more)

### Community 55 - "package.json"
Cohesion: 0.11
Nodes (17): description, cross-env@^7.0.3, postcss@^8.4.47, prettier@^3.9.8, tsx@^4.23.15, @vitejs/plugin-react@^4.3.2, license, main (+9 more)

### Community 57 - "session.tsx"
Cohesion: 0.16
Nodes (17): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+9 more)

### Community 58 - "Dashboard.tsx"
Cohesion: 0.06
Nodes (71): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, Assistant(), Message, RobotFace(), SUGGESTIONS (+63 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "Remediation.tsx"
Cohesion: 0.04
Nodes (58): useAnalysis(), useFinding(), useFindingRemediation(), HudFrame(), inline(), RichText(), cveUrl(), cweUrl() (+50 more)

### Community 63 - "findings.py"
Cohesion: 0.19
Nodes (10): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+2 more)

### Community 64 - "get"
Cohesion: 0.16
Nodes (10): build_component_report(), summary(), get_sweep(), list_scanners(), tools_health(), _upsert_tool_status(), get(), status() (+2 more)

### Community 65 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Assets.tsx"
Cohesion: 0.08
Nodes (50): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+42 more)

### Community 68 - "_execute"
Cohesion: 0.12
Nodes (16): Diagnosis, ParsedFinding, _execute(), FindingSink, _store(), _temp_path(), build_command(), exposure_findings() (+8 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (19): FakeResponse, finding(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_cached_analysis_is_reused_unless_refreshed(), test_chat_is_grounded_in_workspace_data() (+11 more)

### Community 71 - "Reports.tsx"
Cohesion: 0.18
Nodes (16): Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FORMAT_TONE, historyOf(), HistoryRow, HistoryTable() (+8 more)

### Community 72 - "schedules.py"
Cohesion: 0.15
Nodes (16): download(), list_schedules(), ReportSchedule, is_due(), latest_slot(), _local(), newest_scan(), next_slot() (+8 more)

### Community 73 - "ReportSchedule"
Cohesion: 0.29
Nodes (7): _actor(), create_schedule(), delete_schedule(), run_now(), update_schedule(), _when(), validate()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.19
Nodes (14): _run_verification(), Finding, ToolFailed, _available(), _nuclei_target(), _nuclei_template(), retest(), _retest_zap() (+6 more)

### Community 77 - "test_nikto.py"
Cohesion: 0.09
Nodes (22): on_line(), build_command(), NiktoOptions, OptionError, parse_csv(), parse_json(), parse_options(), parse_output() (+14 more)

### Community 78 - "Vulnerabilities.tsx"
Cohesion: 0.07
Nodes (78): DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge() (+70 more)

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

### Community 85 - "store.ts"
Cohesion: 0.27
Nodes (10): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+2 more)

### Community 86 - "Redactor"
Cohesion: 0.14
Nodes (5): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 89 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 90 - "adapter.ts"
Cohesion: 0.24
Nodes (10): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, ApiError (+2 more)

### Community 91 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 94 - "build_plan"
Cohesion: 0.15
Nodes (10): build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_active_plan_adds_the_active_scan_with_its_limit(), test_baseline_plan_sends_no_attacks() (+2 more)

### Community 95 - "pdf.py"
Cohesion: 0.14
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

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
Cohesion: 0.12
Nodes (19): severity_band(), _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs() (+11 more)

### Community 101 - "pdf-scanner.mjs"
Cohesion: 0.14
Nodes (9): dir, errors, failed, fixtures, HOME, OUT, realErrors, results (+1 more)

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 105 - "lib/recon.ts"
Cohesion: 0.18
Nodes (14): AUTH, BlockScope, OUT, Block, DB_PORTS, hilbert(), intToIp(), ipToInt() (+6 more)

### Community 111 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 113 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 115 - "backend-client.test.ts"
Cohesion: 0.23
Nodes (8): CONNECT_ATTEMPTS, LocalRequestError, requestLocal(), requestOnce(), retryable(), close(), freePort(), listen()

### Community 116 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 117 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 118 - "probe"
Cohesion: 0.24
Nodes (10): _clean(), detect_nuclei(), parse_nuclei_version(), parse_templates_version(), probe(), _templates_info(), test_missing_nuclei_explains_how_to_install(), test_nuclei_with_templates_is_ready() (+2 more)

### Community 119 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 121 - "bridge.ts"
Cohesion: 0.25
Nodes (8): AppInfo, BackendResult, Bridge, DesktopPrefs, HttpMethod, SaveResult, Window, ReportFormat

### Community 122 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 123 - "ref_node_path"
Cohesion: 0.25
Nodes (4): vite@^5.4.8, vite, files(), ROOT

### Community 124 - "detect_nikto"
Cohesion: 0.13
Nodes (12): _check(), detect_nikto(), diagnose(), _file_readable(), last_diagnostics(), nikto_output_formats(), parse_nikto_version(), test_antivirus_blocked_nikto_is_reported() (+4 more)

### Community 125 - "put_scanner_settings"
Cohesion: 0.33
Nodes (5): put_scanner_settings(), detect_perl(), invalidate(), parse_perl_version(), test_perl_detection_skips_git_perl()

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
Cohesion: 0.20
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `clamav_signatures` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.417) - this node is a cross-community bridge._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07039187227866474 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `LaunchScan.tsx`, `clamav_signatures`, `RegisterView.tsx`, `Vulnerabilities.tsx`?**
  _High betweenness centrality (0.416) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `clamav_signatures` to `threading`, `ops/service.py`?**
  _High betweenness centrality (0.183) - this node is a cross-community bridge._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._
- **Should `record` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._