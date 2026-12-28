# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 386 files · ~366,349 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4977 nodes · 14580 edges · 185 communities (156 shown, 29 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 558 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32d0db88`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- re
- Recon.tsx
- Event
- time
- nuclei.py
- test_soft404.py
- test_logins.py
- VISTA — Security model
- steps
- console-logic.test.ts
- LaunchScan.tsx
- with
- fixes.py
- Dashboard.tsx
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- nim_client.py
- useSession
- app/tickets.py
- models.py
- wait_for_scan
- test_nuclei.py
- adapter.ts
- jobs.py
- App.tsx
- test_zap.py
- nuclei.py
- intel.py
- test_vaoc.py
- test_testssl.py
- test_reports.py
- test_coverage.py
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- project_files.py
- test_threats.py
- test_coverage.py
- test_recon.py
- Analyst.tsx
- test_kev.py
- Scans.tsx
- generate.py
- build
- recon.mjs
- test_decisions.py
- package.json
- discovery.py
- mock/recon.ts
- reporting/schedules.py
- test_pulls.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- api/tickets.py
- ThreatGlobe.tsx
- journey.mjs
- app/decisions.py
- test_epss.py
- scripts
- json
- test_notify.py
- api/recon.py
- app/__init__.py
- findings.py
- compilerOptions
- react
- test_tickets.py
- Dashboard.tsx
- Test results (actual, this session)
- Finding
- priority.ts
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- folders.py
- main.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- analysis/progress.py
- build_plan
- migrations.py
- VISTA — Environment Report
- data.ts
- test_trivy.py
- Redactor
- format.ts
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- Ticket
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- scans.py
- ScanJob
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- record
- surface.ts
- _execute
- tools.py
- ai/settings.py
- test_discovery.py
- harness.py
- test_progress.py
- scanning/settings.py
- ui-ai-shots.mjs
- Scheduled scans: design
- registry.py
- cvss.py
- scanning/recon.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- Login
- defender.py
- simulate.ts
- targets.py
- scheduling.py
- scanning/logins.py
- ops/threats.py
- test_api.py
- AssetGalaxy.tsx
- kev.py
- attack-paths.test.ts
- VISTA-Review-Runbook.md
- VistaRequest
- lib/recon.ts
- process.py
- make-cases.ts
- progress.ts
- post
- fixture
- start_template_update
- options.py
- same_origin
- findings.ts
- worker
- AssetCity.tsx
- ai/service.py
- test_scan_delta.py
- tickets.ts
- coverage_warning
- scanners.py
- conftest.py
- Assets.tsx
- test_coverage_alerts.py
- prepare
- adapter.ts
- api-contract.test.ts
- ErrorBoundary

## God Nodes (most connected - your core abstractions)
1. `cn()` - 199 edges
2. `Finding` - 111 edges
3. `Scan` - 99 edges
4. `react` - 92 edges
5. `wait_for_scan()` - 89 edges
6. `useSession()` - 87 edges
7. `start_scan()` - 87 edges
8. `errorMessage()` - 75 edges
9. `invalidate()` - 70 edges
10. `_execute()` - 69 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 2-file cycle: `backend/app/pulls.py -> backend/app/tickets.py -> backend/app/pulls.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/progress.py -> backend/app/analysis/progress.py -> backend/app/__init__.py`

## Communities (185 total, 29 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (52): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+44 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.09
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), configure_logging(), test_model_family_matching() (+2 more)

### Community 2 - "re"
Cohesion: 0.12
Nodes (24): Change, choose(), clears(), create(), _describe(), edit_npm(), edit_requirements(), _folder() (+16 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.13
Nodes (28): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort() (+20 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+8 more)

### Community 6 - "time"
Cohesion: 0.14
Nodes (18): active_keys(), forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_arguments_must_be_a_list_of_strings() (+10 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "test_logins.py"
Cohesion: 0.12
Nodes (15): leftovers(), peek(), signed_in_scan(), site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result(), test_a_login_that_does_not_work_starts_no_scanner(), test_a_retest_signs_in_again_and_never_calls_a_lost_login_fixed() (+7 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.14
Nodes (19): SEVERITY_BASE, Scan, { defaults, cases }, cookie, f(), pick(), scans, xss (+11 more)

### Community 13 - "LaunchScan.tsx"
Cohesion: 0.11
Nodes (32): useCoverage(), useSiteLogins(), COULD_HIDE, COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor() (+24 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.07
Nodes (34): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+26 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.06
Nodes (54): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette() (+46 more)

### Community 17 - "record"
Cohesion: 0.13
Nodes (17): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+9 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (34): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+26 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (38): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_BUDGET_MS, connectTimeout(), downloadPdfExport() (+30 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.11
Nodes (25): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+17 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.03
Nodes (121): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+113 more)

### Community 23 - "nim_client.py"
Cohesion: 0.07
Nodes (28): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), redactor_for() (+20 more)

### Community 24 - "useSession"
Cohesion: 0.06
Nodes (125): useScanSchedules(), useSecuritySettings(), LoginScreen(), useSession(), HudFrame(), StatusIndicator(), ThreatWatchCard(), analyzePdf() (+117 more)

### Community 25 - "app/tickets.py"
Cohesion: 0.12
Nodes (23): _call(), sign(), _document(), _env(), _file(), _github_repo(), _is_closed(), load() (+15 more)

### Community 26 - "models.py"
Cohesion: 0.09
Nodes (15): Asset, _duration(), Event, _iso(), _json_list(), ReconHost, _uuid(), _asset() (+7 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.05
Nodes (43): current_version(), upgrade(), update(), start_scan(), wait_for_scan(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared() (+35 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.09
Nodes (28): build_command(), NucleiOptions, OptionError, parse_options(), parse_output(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+20 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (28): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+20 more)

### Community 30 - "jobs.py"
Cohesion: 0.05
Nodes (38): cancel_job(), cancel_scan(), Scan, ScanJob, apply(), group(), issues(), _key() (+30 more)

### Community 31 - "App.tsx"
Cohesion: 0.09
Nodes (32): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+24 more)

### Community 32 - "test_zap.py"
Cohesion: 0.11
Nodes (21): _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_configured_jar_path_is_validated(), test_firefox_drivers_need_no_version_match(), test_invalid_options() (+13 more)

### Community 33 - "nuclei.py"
Cohesion: 0.12
Nodes (27): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+19 more)

### Community 34 - "intel.py"
Cohesion: 0.10
Nodes (25): IntelUpdate, auto_update(), clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), freshness(), _latest() (+17 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.08
Nodes (36): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+28 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "test_reports.py"
Cohesion: 0.18
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 38 - "test_coverage.py"
Cohesion: 0.15
Nodes (31): area(), job(), nmap(), report(), test_a_clean_recent_scan_is_checked(), test_a_failed_or_stale_scan_does_not_count_for_a_port(), test_a_folder_scan_covers_the_areas_it_looked_at(), areas() (+23 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.12
Nodes (23): _actor(), put_settings(), test(), blind_spots(), _body(), deliver(), DeliveryError, _file() (+15 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (22): buildChains(), CausalityGraph(), chainName(), clockHM(), eventColor(), EventStatus, Lane, LANE_COLOR (+14 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "project_files.py"
Cohesion: 0.18
Nodes (10): _check_id(), _collect(), _kind(), left_out_of_git(), _line(), secrets(), settings(), setup_warning() (+2 more)

### Community 45 - "test_threats.py"
Cohesion: 0.23
Nodes (18): ThreatSeen, write(), check(), epss_bytes(), kev_bytes(), scan_of(), test_a_known_flaw_that_starts_being_attacked_is_told_once(), test_a_likely_attack_is_told_once_even_when_the_score_wobbles() (+10 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.10
Nodes (24): _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers(), evaluate(), for_assets() (+16 more)

### Community 47 - "test_recon.py"
Cohesion: 0.20
Nodes (25): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+17 more)

### Community 48 - "Analyst.tsx"
Cohesion: 0.09
Nodes (48): useAiConfig(), useAnalysis(), AiProviderCard(), aiConfigured(), AiProviderName(), useAiProviderLabel(), parseCiaFromVector(), inline() (+40 more)

### Community 49 - "test_kev.py"
Cohesion: 0.19
Nodes (15): is_running(), parse(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape() (+7 more)

### Community 50 - "Scans.tsx"
Cohesion: 0.04
Nodes (109): framer-motion, isActiveScan(), useAdaptivePoll(), useFindings(), useRemediations(), useScanners(), CommandConsole(), DemoNote() (+101 more)

### Community 51 - "generate.py"
Cohesion: 0.12
Nodes (17): to_csv(), decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place() (+9 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.04
Nodes (40): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, @vitejs/plugin-react@^6.4.0, electron, playwright-core, @vitejs/plugin-react (+32 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.22
Nodes (19): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+11 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (55): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+47 more)

### Community 56 - "discovery.py"
Cohesion: 0.10
Nodes (13): discover(), Discovery, _get(), _NoRedirect, openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds(), parse_robots() (+5 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.18
Nodes (12): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+4 more)

### Community 58 - "reporting/schedules.py"
Cohesion: 0.08
Nodes (35): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+27 more)

### Community 59 - "test_pulls.py"
Cohesion: 0.13
Nodes (16): _v13_pulls(), test_as_wide(), GitHub, lock(), prepare(), test_a_failure_halfway_says_what_is_left_on_github(), test_after_the_merge_it_waits_for_the_folder_then_tests_once(), test_closed_without_merging_tests_nothing() (+8 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.08
Nodes (26): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept) (+18 more)

### Community 63 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "api/tickets.py"
Cohesion: 0.17
Nodes (13): create(), prepare(), suggest(), _with(), create(), draft(), _findings(), get_settings() (+5 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.12
Nodes (23): after_scan(), _alert(), attach(), current(), decide(), DecisionError, _end(), _end_of() (+15 more)

### Community 68 - "test_epss.py"
Cohesion: 0.09
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (35): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once() (+27 more)

### Community 71 - "test_notify.py"
Cohesion: 0.15
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "api/recon.py"
Cohesion: 0.13
Nodes (18): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+10 more)

### Community 73 - "app/__init__.py"
Cohesion: 0.09
Nodes (13): list_events(), list_coverage(), build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa() (+5 more)

### Community 74 - "findings.py"
Cohesion: 0.14
Nodes (14): _answer(), _chosen(), decide(), withdraw(), BadQuery, _csv_param(), get_finding(), _like() (+6 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "react"
Cohesion: 0.04
Nodes (84): lucide-react, react, react-dom, react-router-dom, useTicketSettings(), dayFromNow(), DecisionButtons(), DecisionCard() (+76 more)

### Community 77 - "test_tickets.py"
Cohesion: 0.13
Nodes (19): Diagnosis, run_due(), start(), loop(), ask(), make(), retested(), Service (+11 more)

### Community 78 - "Dashboard.tsx"
Cohesion: 0.16
Nodes (17): isFinishedScan(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusTone, TEXT, TONE_RGB (+9 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "Finding"
Cohesion: 0.18
Nodes (11): _run_verification(), Finding, TicketFinding, create(), draft(), of(), _same_target(), _where() (+3 more)

### Community 81 - "priority.ts"
Cohesion: 0.17
Nodes (15): toRows(), clamp(), prioritize(), round1(), tierFor(), ATTACK_SEVERITIES, buildSurface(), domainOf() (+7 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.11
Nodes (24): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+16 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "folders.py"
Cohesion: 0.14
Nodes (15): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), _protected() (+7 more)

### Community 85 - "main.ts"
Cohesion: 0.11
Nodes (23): BackendStatus, backendStatus(), isAllowedCall(), maxBodyFor(), onBackendStatus(), queryAllowed(), REPORT_FORMATS, ReportFormat (+15 more)

### Community 86 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ops/verify.py"
Cohesion: 0.13
Nodes (19): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+11 more)

### Community 89 - "analysis/progress.py"
Cohesion: 0.10
Nodes (20): _as_wide(), _checked(), _compare(), compute(), _config(), covers(), _cves(), _file() (+12 more)

### Community 90 - "build_plan"
Cohesion: 0.08
Nodes (27): ajax_job(), build_command(), build_plan(), free_port(), OptionError, origin(), outside(), parse_options() (+19 more)

### Community 91 - "migrations.py"
Cohesion: 0.13
Nodes (15): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v12_tickets(), _v1_cvss(), _v2_scan_jobs() (+7 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "data.ts"
Cohesion: 0.10
Nodes (30): useDatabase(), useFinding(), useFindingRemediation(), useLogs(), useNotificationSettings(), useProgress(), useReportSchedules(), useScanCoverage() (+22 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.07
Nodes (48): OptionError, parse_options(), parse_report(), _findings(), hits(), parse(), report(), _row() (+40 more)

### Community 95 - "Redactor"
Cohesion: 0.19
Nodes (5): redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

### Community 96 - "format.ts"
Cohesion: 0.04
Nodes (110): recharts, arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge() (+102 more)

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

### Community 101 - "Ticket"
Cohesion: 0.23
Nodes (7): Ticket, arrived(), local_hash(), _after_merge(), check(), _current(), _retest()

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "scans.py"
Cohesion: 0.10
Nodes (15): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan(), alert_message(), compute() (+7 more)

### Community 105 - "ScanJob"
Cohesion: 0.14
Nodes (17): check(), build_command(), exposure_findings(), parse_ports(), ToolFailed, check_for(), _available(), _login() (+9 more)

### Community 111 - "builder.py"
Cohesion: 0.13
Nodes (11): build(), _cell(), _count(), _coverage(), _cvss_band(), _decision(), executive_summary(), _progress() (+3 more)

### Community 112 - "record"
Cohesion: 0.10
Nodes (29): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+21 more)

### Community 113 - "surface.ts"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 114 - "_execute"
Cohesion: 0.04
Nodes (34): _execute(), on_stderr(), FindingSink, _store(), _temp_path(), allowed(), safe_openapi(), error_warning() (+26 more)

### Community 115 - "tools.py"
Cohesion: 0.21
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 116 - "ai/settings.py"
Cohesion: 0.14
Nodes (15): engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), public_view(), save() (+7 more)

### Community 117 - "test_discovery.py"
Cohesion: 0.18
Nodes (9): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found() (+1 more)

### Community 118 - "harness.py"
Cohesion: 0.08
Nodes (29): Analysis, severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted() (+21 more)

### Community 119 - "test_progress.py"
Cohesion: 0.28
Nodes (13): sentence(), get_progress(), run(), scan(), test_a_finding_an_equal_scan_no_longer_reports_is_fixed(), test_a_retest_closes_it_and_a_later_find_is_a_return(), test_a_scan_that_did_not_look_proves_nothing(), test_a_wider_or_faster_scan_does_prove_it() (+5 more)

### Community 120 - "scanning/settings.py"
Cohesion: 0.08
Nodes (21): _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), _file(), _int(), _lab_target() (+13 more)

### Community 121 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

### Community 122 - "Scheduled scans: design"
Cohesion: 0.12
Nodes (13): prepare(), SubmissionError, API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design (+5 more)

### Community 123 - "registry.py"
Cohesion: 0.07
Nodes (54): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+46 more)

### Community 124 - "cvss.py"
Cohesion: 0.12
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+9 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.10
Nodes (26): cancel_sweep(), ReconSweep, utcnow(), mark_interrupted(), start_monitor(), loop(), cancel(), create() (+18 more)

### Community 126 - "Finding"
Cohesion: 0.24
Nodes (12): ChamberTarget, AttackPath, Condition, meets(), PathStep, Rule, shows(), NextFix (+4 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.13
Nodes (16): AIAnalysis, _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up(), test_an_engine_that_is_off_is_refused() (+8 more)

### Community 129 - "Login"
Cohesion: 0.21
Nodes (3): Login, write_nuclei_file(), test_scrub_removes_the_secret_however_it_is_encoded()

### Community 130 - "defender.py"
Cohesion: 0.24
Nodes (5): detections(), matching(), parse(), _ps_date(), test_defender_parse_and_match()

### Community 131 - "simulate.ts"
Cohesion: 0.29
Nodes (19): findAttackPaths(), bestNext(), pathChanges(), isReal(), compare(), deductions(), fixesToClear(), fixKey() (+11 more)

### Community 133 - "targets.py"
Cohesion: 0.15
Nodes (19): check(), _job_spec(), check_destination(), DestinationRefused, parse_target(), Target, target_url(), resolver() (+11 more)

### Community 134 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 135 - "scanning/logins.py"
Cohesion: 0.09
Nodes (16): list_logins(), clean_leftovers(), for_target(), get(), LoginError, _names(), public_view(), remove_file() (+8 more)

### Community 136 - "ops/threats.py"
Cohesion: 0.18
Nodes (7): get_threats(), put_settings(), _view(), _current(), _naive(), recent(), _tell()

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.12
Nodes (23): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+15 more)

### Community 139 - "kev.py"
Cohesion: 0.16
Nodes (14): home(), invalidate(), _load(), lookup(), matches(), path(), status(), _facts() (+6 more)

### Community 140 - "attack-paths.test.ts"
Cohesion: 0.22
Nodes (10): bestSingleFix(), RULES, simulateLink(), AttackPathsPage(), PathCard(), Step(), cookie, f() (+2 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "lib/recon.ts"
Cohesion: 0.29
Nodes (10): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+2 more)

### Community 144 - "process.py"
Cohesion: 0.07
Nodes (15): kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run_tool(), ScanCancelled, fake_nmap() (+7 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 148 - "progress.ts"
Cohesion: 0.43
Nodes (6): Change, changeText(), daysText(), diff(), FIX_SEVERITIES, trendTone()

### Community 149 - "post"
Cohesion: 0.15
Nodes (18): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+10 more)

### Community 150 - "fixture"
Cohesion: 0.25
Nodes (5): sent(), _context(), npm(), project(), sent()

### Community 151 - "start_template_update"
Cohesion: 0.12
Nodes (17): start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_watchdog_does_not_clobber_a_finished_update() (+9 more)

### Community 152 - "options.py"
Cohesion: 0.14
Nodes (11): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), apply(), _flag() (+3 more)

### Community 153 - "same_origin"
Cohesion: 0.24
Nodes (7): nuclei_bases(), origin_of(), same_origin(), _parse(), test_default_ports_are_one_origin(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_unsafe_or_foreign_urls_are_refused()

### Community 154 - "findings.ts"
Cohesion: 0.17
Nodes (19): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+11 more)

### Community 155 - "worker"
Cohesion: 0.22
Nodes (6): worker(), fetch(), FetchError, safely(), boom(), offline()

### Community 156 - "AssetCity.tsx"
Cohesion: 0.33
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade(), Asset

### Community 157 - "ai/service.py"
Cohesion: 0.12
Nodes (10): BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list(), analyze_finding() (+2 more)

### Community 158 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 167 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 173 - "scanners.py"
Cohesion: 0.12
Nodes (22): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+14 more)

### Community 175 - "conftest.py"
Cohesion: 0.08
Nodes (15): Config, _vista_home(), main(), pick_free_port(), resolve_static_folder(), _AuthedClient, authorized_asset(), client() (+7 more)

### Community 176 - "Assets.tsx"
Cohesion: 0.12
Nodes (30): ACTIVITY_POLL_MS, ActivityTimeline(), eventLink(), KIND_ICON, tone(), band(), Chain, timeAgo() (+22 more)

### Community 180 - "test_coverage_alerts.py"
Cohesion: 0.17
Nodes (22): CoverageSeen, after_scan(), _changes(), check(), _load(), _snapshot(), asset(), check() (+14 more)

### Community 182 - "prepare"
Cohesion: 0.12
Nodes (13): check_range(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+5 more)

### Community 185 - "adapter.ts"
Cohesion: 0.18
Nodes (14): activity, aiUnavailable(), DEMO_AREAS, demoCoverage(), demoRequest(), findings, jobsFor(), notFound() (+6 more)

### Community 187 - "api-contract.test.ts"
Cohesion: 0.40
Nodes (3): Call, calls, reply

## Knowledge Gaps
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `useSession`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.368) - this node is a cross-community bridge._
- **Are the 56 inferred relationships involving `Finding` (e.g. with `analyze_finding()` and `propose_remediation()`) actually correct?**
  _`Finding` has 56 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08709273182957393 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `data.ts`?**
  _High betweenness centrality (0.367) - this node is a cross-community bridge._
- **Are the 35 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 35 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0907258064516129 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`, `test_epss.py`, `post`?**
  _High betweenness centrality (0.185) - this node is a cross-community bridge._