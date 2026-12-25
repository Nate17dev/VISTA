# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 335 files · ~315,743 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4204 nodes · 12104 edges · 149 communities (141 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 421 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0a200e6e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- local_setup.py
- App.tsx
- Recon.tsx
- Event
- scanning/coverage.py
- time
- nuclei.py
- test_soft404.py
- cn
- VISTA — Security model
- steps
- console-logic.test.ts
- Button
- with
- harness.py
- Assets.tsx
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- ScanningView.tsx
- ops/verify.py
- jobs.py
- scanning/settings.py
- start_scan
- test_nuclei.py
- adapter.ts
- scanning/logins.py
- ServiceOrbit.tsx
- nuclei.py
- registry.py
- intel.py
- utcnow
- test_testssl.py
- ipaddress
- AssetSkyline.tsx
- scans.py
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- coverage.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- Remediation.tsx
- threading
- test_coverage.py
- generate.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- test_correlate.py
- parse_target
- ops/service.py
- ui-ai-shots.mjs
- VISTA: References
- compilerOptions
- UI Reference Analysis
- process.py
- priority.ts
- ThreatGlobe.tsx
- journey.mjs
- adapter.ts
- test_epss.py
- scripts
- test_ai.py
- test_notify.py
- reporting/schedules.py
- diagnose
- options.py
- compilerOptions
- Reports.tsx
- test_scan_schedules.py
- tools.py
- Test results (actual, this session)
- vaoc.mjs
- react
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- _iso
- main.ts
- attackPaths.ts
- VISTA UI reference implementation — final report
- start_template_update
- Scans.tsx
- security.py
- migrations.py
- VISTA — Environment Report
- findings.py
- test_trivy.py
- Redactor
- scheduling.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- test_report_schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- models.py
- test_logins.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- SurfaceStack.tsx
- parse_stats
- test_cvss_activity.py
- ai/settings.py
- evaluate
- mock/recon.ts
- os
- assets_import.py
- ops/service.py
- test_cvss_activity.py
- findings.ts
- query.ts
- Asset
- simulate.ts
- VISTA accuracy run 1: OWASP Juice Shop
- _execute
- test_local_setup.py
- The pipeline in code
- app/__init__.py
- ReasoningLayers.tsx
- surface.ts
- notifications.py
- detect_ajax
- coverage_warning
- zap.py
- PriorityWheel.tsx
- deliver
- VISTA — Initial Architecture Audit
- VISTA-Review-Runbook.md
- VistaRequest
- AssetCity.tsx
- CiaTriangleGauge.tsx
- AttackScenario.tsx
- api-contract.test.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 178 edges
2. `wait_for_scan()` - 86 edges
3. `react` - 85 edges
4. `start_scan()` - 84 edges
5. `Button` - 81 edges
6. `useSession()` - 76 edges
7. `SkeletonRows()` - 73 edges
8. `Scan` - 66 edges
9. `_execute()` - 66 edges
10. `Finding` - 62 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Sidebar (width ≈ 197px @1600)` --references--> `BadgeKey`  [INFERRED]
  design/VISTA_UI_SPEC.md → src/app/nav.tsx

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`

## Communities (149 total, 8 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.08
Nodes (29): Analysis, severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted() (+21 more)

### Community 1 - "local_setup.py"
Cohesion: 0.23
Nodes (7): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status()

### Community 2 - "App.tsx"
Cohesion: 0.07
Nodes (46): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+38 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.10
Nodes (38): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block, DB_PORTS (+30 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+8 more)

### Community 5 - "scanning/coverage.py"
Cohesion: 0.14
Nodes (19): _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _gap(), _inspect(), _is_tls() (+11 more)

### Community 6 - "time"
Cohesion: 0.16
Nodes (16): active_keys(), forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading() (+8 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "cn"
Cohesion: 0.05
Nodes (125): react-router-dom, isFinishedScan(), useFindings(), HudFrame(), RingGauge(), ScanPipeline(), StateIcon(), SPECTRUM (+117 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.19
Nodes (14): RULES, urlOnHost(), cookie, f(), rules(), xss, asset(), finding() (+6 more)

### Community 13 - "Button"
Cohesion: 0.07
Nodes (117): useScanSchedules(), useSecuritySettings(), useSession(), CommandConsole(), SeverityStrip(), DOT, GLYPH_BG, HealthOrb() (+109 more)

### Community 14 - "with"
Cohesion: 0.06
Nodes (35): defaults, name, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+27 more)

### Community 15 - "harness.py"
Cohesion: 0.10
Nodes (15): chat_system_prompt(), BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+7 more)

### Community 16 - "Assets.tsx"
Cohesion: 0.09
Nodes (39): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useAssets() (+31 more)

### Community 17 - "record"
Cohesion: 0.14
Nodes (16): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+8 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (34): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+26 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.13
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (60): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+52 more)

### Community 23 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (60): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+52 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.10
Nodes (23): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+15 more)

### Community 25 - "jobs.py"
Cohesion: 0.10
Nodes (19): cancel_job(), cancel_scan(), Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), finalize_session() (+11 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.10
Nodes (26): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+18 more)

### Community 27 - "start_scan"
Cohesion: 0.04
Nodes (49): build_command(), start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), scan(), _rescan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests() (+41 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (35): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+27 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (32): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+24 more)

### Community 30 - "scanning/logins.py"
Cohesion: 0.04
Nodes (48): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+40 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (20): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+12 more)

### Community 32 - "nuclei.py"
Cohesion: 0.14
Nodes (23): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+15 more)

### Community 33 - "registry.py"
Cohesion: 0.12
Nodes (25): bash_candidates(), _bash_extra(), _browser_paths(), _bundled_driver(), detect_java(), detect_zap(), _env_path(), _existing() (+17 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (21): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+13 more)

### Community 35 - "utcnow"
Cohesion: 0.11
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "ipaddress"
Cohesion: 0.13
Nodes (9): check_range(), parse_cidr(), policy(), prepare(), RangeError, RangeRefused, _internal(), test_internal_range_needs_a_covering_lab_target() (+1 more)

### Community 38 - "AssetSkyline.tsx"
Cohesion: 0.10
Nodes (27): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+19 more)

### Community 39 - "scans.py"
Cohesion: 0.07
Nodes (24): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan(), create_session(), _job_spec() (+16 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "notify.py"
Cohesion: 0.25
Nodes (11): _file(), load(), new_findings(), report(), save(), _send(), work(), SettingsError (+3 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 43 - "test_verification.py"
Cohesion: 0.19
Nodes (16): list_events(), Event, reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected() (+8 more)

### Community 44 - "coverage.ts"
Cohesion: 0.15
Nodes (15): COVERAGE_STATE, Fix, fixAll(), fixFor(), missing(), PRESET_KEYS, presetFrom(), scanLink() (+7 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.12
Nodes (24): cancel_sweep(), ReconHost, ReconSweep, utcnow(), cancel(), create(), discovered(), _end() (+16 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (32): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+24 more)

### Community 48 - "Remediation.tsx"
Cohesion: 0.05
Nodes (75): Assistant(), Message, RobotFace(), SUGGESTIONS, useActivity(), useAiConfig(), useFindingRemediation(), at() (+67 more)

### Community 49 - "threading"
Cohesion: 0.10
Nodes (30): is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+22 more)

### Community 50 - "test_coverage.py"
Cohesion: 0.17
Nodes (28): area(), job(), nmap(), report(), test_a_clean_recent_scan_is_checked(), test_a_failed_or_stale_scan_does_not_count_for_a_port(), test_a_narrower_rescan_does_not_hide_a_fuller_recent_one(), test_a_newer_failure_does_not_erase_an_older_result_but_is_said() (+20 more)

### Community 51 - "generate.py"
Cohesion: 0.11
Nodes (10): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), included(), build_pdf_report() (+2 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.21
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+6 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.11
Nodes (24): check(), list_logins(), _allowed_by_lab(), check_destination(), DestinationRefused, parse_target(), _port(), resolve() (+16 more)

### Community 58 - "ops/service.py"
Cohesion: 0.11
Nodes (21): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+13 more)

### Community 59 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^45.8.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "process.py"
Cohesion: 0.07
Nodes (18): is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), run_tool(), ScanCancelled, _run_scan_to_end() (+10 more)

### Community 64 - "priority.ts"
Cohesion: 0.21
Nodes (14): toRows(), clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank() (+6 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "adapter.ts"
Cohesion: 0.15
Nodes (16): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+8 more)

### Community 68 - "test_epss.py"
Cohesion: 0.09
Nodes (30): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+22 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.06
Nodes (36): analysis_messages(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, nim(), fake_get(), fake_post() (+28 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (11): _event(), hook(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.11
Nodes (22): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+14 more)

### Community 73 - "diagnose"
Cohesion: 0.09
Nodes (29): _check(), _clean(), detect_all(), detect_bash(), detect_nmap(), detect_nuclei(), detect_testssl(), detect_trivy() (+21 more)

### Community 74 - "options.py"
Cohesion: 0.13
Nodes (12): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render(), apply() (+4 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Reports.tsx"
Cohesion: 0.11
Nodes (26): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, emptyCounts(), severityCounts(), REPORT_SECTIONS (+18 more)

### Community 77 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 78 - "tools.py"
Cohesion: 0.19
Nodes (6): tools_health(), _upsert_tool_status(), ToolStatus, status(), detect_all(), detect_tool()

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "react"
Cohesion: 0.08
Nodes (31): framer-motion, lucide-react, react, react-dom, PipelineHero(), STAGES, SecurityScore(), TONE (+23 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.26
Nodes (17): firstWords(), scenarioSteps(), parseCiaFromVector(), formatClock(), evidenceOf(), Facts(), FindingTitle(), ImpactRings() (+9 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "_iso"
Cohesion: 0.17
Nodes (3): _duration(), _iso(), _json_list()

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "attackPaths.ts"
Cohesion: 0.11
Nodes (13): atLeast(), DATABASE, KNOWN_FLAW(), LEAKED_SECRET, READABLE_TRAFFIC, REMOTE, Rule, RUNS_CODE (+5 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.13
Nodes (14): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+6 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.05
Nodes (63): useAdaptivePoll(), useAnalysis(), useCoverage(), useDatabase(), useFinding(), useLogs(), useNotificationSettings(), useReconRange() (+55 more)

### Community 90 - "security.py"
Cohesion: 0.24
Nodes (4): require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 91 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "findings.py"
Cohesion: 0.26
Nodes (8): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev()

### Community 94 - "test_trivy.py"
Cohesion: 0.07
Nodes (42): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), same() (+34 more)

### Community 95 - "Redactor"
Cohesion: 0.19
Nodes (5): redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

### Community 96 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "VISTA — Clean-Machine First-Run Test"
Cohesion: 0.18
Nodes (10): Confirm the box is actually clean (PowerShell), If the network is cut on first run (resilience check), Known / acceptable behaviours, Pass criteria — tick each, Pre-flight already verified on the dev machine (2026-12-19), Steps, Virtual-machine run (2026-12-23) — attempted, not completed, VISTA — Clean-Machine First-Run Test (+2 more)

### Community 101 - "test_report_schedules.py"
Cohesion: 0.25
Nodes (13): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+5 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "models.py"
Cohesion: 0.07
Nodes (22): build_component_report(), summary(), Scan, _uuid(), alert_message(), compute(), logins_used(), new_by_severity() (+14 more)

### Community 105 - "test_logins.py"
Cohesion: 0.10
Nodes (16): leftovers(), peek(), signed_in_scan(), site(), test_a_login_belongs_to_one_exact_site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result(), test_a_login_that_does_not_work_starts_no_scanner() (+8 more)

### Community 111 - "builder.py"
Cohesion: 0.14
Nodes (10): build(), _cell(), _count(), _coverage(), _cvss_band(), executive_summary(), timeline(), to_csv() (+2 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.11
Nodes (27): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+19 more)

### Community 113 - "SurfaceStack.tsx"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.12
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+9 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.07
Nodes (30): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), redactor_for() (+22 more)

### Community 117 - "evaluate"
Cohesion: 0.22
Nodes (6): evaluate(), for_assets(), for_scan(), _login_hosts(), test_a_folder_only_has_dependencies(), test_an_asset_never_scanned_has_nothing_checked()

### Community 118 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 119 - "os"
Cohesion: 0.15
Nodes (21): begin_verification(), _run_verification(), verify_finding(), database_info(), Finding, ScanJob, remove_file(), ToolFailed (+13 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "ops/service.py"
Cohesion: 0.18
Nodes (15): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+7 more)

### Community 122 - "test_cvss_activity.py"
Cohesion: 0.16
Nodes (12): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_activity_filters_and_limits(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows() (+4 more)

### Community 123 - "findings.ts"
Cohesion: 0.20
Nodes (13): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+5 more)

### Community 124 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 125 - "Asset"
Cohesion: 0.09
Nodes (27): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+19 more)

### Community 126 - "simulate.ts"
Cohesion: 0.35
Nodes (12): deductions(), fixKey(), groupFixes(), isOpen(), issueKey(), remaining(), SCORE_WEIGHT, scoreOf() (+4 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "_execute"
Cohesion: 0.08
Nodes (15): _execute(), FindingSink, ProgressRecorder, build_command(), exposure_findings(), parse_ports(), finished(), build_command() (+7 more)

### Community 129 - "test_local_setup.py"
Cohesion: 0.17
Nodes (3): test_model_family_matching(), test_ollama_status_never_raises_when_unreachable(), test_setup_pulls_the_model_when_missing_then_configures()

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "app/__init__.py"
Cohesion: 0.05
Nodes (27): list_coverage(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging() (+19 more)

### Community 132 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 133 - "surface.ts"
Cohesion: 0.23
Nodes (11): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+3 more)

### Community 134 - "notifications.py"
Cohesion: 0.24
Nodes (5): _actor(), get_settings(), put_settings(), test(), public_view()

### Community 135 - "detect_ajax"
Cohesion: 0.24
Nodes (8): browser_version(), detect_ajax(), _major(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_firefox_drivers_need_no_version_match(), test_no_browser_at_all()

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "zap.py"
Cohesion: 0.09
Nodes (22): ajax_job(), build_plan(), free_port(), OptionError, origin(), outside(), parse_options(), Progress (+14 more)

### Community 138 - "PriorityWheel.tsx"
Cohesion: 0.36
Nodes (9): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+1 more)

### Community 139 - "deliver"
Cohesion: 0.29
Nodes (5): _body(), deliver(), DeliveryError, _url(), test_payload_matches_the_service()

### Community 140 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

### Community 144 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 145 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 148 - "api-contract.test.ts"
Cohesion: 0.40
Nodes (3): Call, calls, reply

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.367) - this node is a cross-community bridge._
- **Should `harness.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07993966817496229 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Scans.tsx`, `intel.py`, `cn`?**
  _High betweenness centrality (0.366) - this node is a cross-community bridge._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06778476589797344 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `utcnow`?**
  _High betweenness centrality (0.189) - this node is a cross-community bridge._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10365853658536585 - nodes in this community are weakly interconnected._
- **Should `Event` be split into smaller, more focused modules?**
  _Cohesion score 0.08172043010752689 - nodes in this community are weakly interconnected._