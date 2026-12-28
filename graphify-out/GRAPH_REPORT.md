# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 382 files · ~361,045 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4894 nodes · 14261 edges · 193 communities (165 shown, 28 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 536 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `836a5f69`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- Reports.tsx
- cn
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
- test_project_files.py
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
- ServiceOrbit.tsx
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- project_files.py
- test_threats.py
- test_coverage.py
- test_recon.py
- opinions.ts
- test_kev.py
- Scans.tsx
- generate.py
- build
- recon.mjs
- test_decisions.py
- package.json
- test_correlate.py
- mock/recon.ts
- reporting/schedules.py
- test_analysis.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- coverage.test.ts
- ThreatGlobe.tsx
- journey.mjs
- app/decisions.py
- test_epss.py
- scripts
- json
- test_notify.py
- api/recon.py
- models.py
- _query
- compilerOptions
- Scans.tsx
- test_tickets.py
- diagnose
- Test results (actual, this session)
- vaoc.mjs
- priority.ts
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- folders.py
- store.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- analysis/progress.py
- build_plan
- migrations.py
- VISTA — Environment Report
- VulnerabilityDetails.tsx
- test_trivy.py
- Redactor
- Vulnerabilities.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- TerrainView.tsx
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- Scan
- ScanJob
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- surface.ts
- parse_stats
- Remediation.tsx
- ai/settings.py
- test_discovery.py
- classification_report
- test_progress.py
- pdf.py
- build_command
- Scheduled scans: design
- registry.py
- cvss.py
- scanning/recon.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- Simulator.tsx
- pytest
- simulate.ts
- targets.py
- scheduling.py
- scanning/logins.py
- ops/threats.py
- test_api.py
- AssetGalaxy.tsx
- kev.py
- threading
- VISTA-Review-Runbook.md
- VistaRequest
- PriorityWheel.tsx
- InvalidTarget
- make-cases.ts
- progress.ts
- utcnow
- wipe
- start_template_update
- options.py
- scan_schedules.py
- findings.ts
- test_report_schedules.py
- eval/run.py
- harness.py
- test_eval_harness.py
- validate_plan
- Charts.tsx
- coverage_warning
- _job_spec
- put_scanner_settings
- conftest.py
- Assets.tsx
- update
- targets.py
- VISTA — Initial Architecture Audit
- test_coverage_alerts.py
- field_validator
- parse_options
- VISTA — Frontend Integration Map
- fetch
- adapter.ts
- zap_candidates
- api-contract.test.ts
- ErrorBoundary

## God Nodes (most connected - your core abstractions)
1. `cn()` - 197 edges
2. `Finding` - 101 edges
3. `Scan` - 97 edges
4. `react` - 91 edges
5. `wait_for_scan()` - 89 edges
6. `start_scan()` - 87 edges
7. `useSession()` - 85 edges
8. `errorMessage()` - 73 edges
9. `_execute()` - 69 edges
10. `invalidate()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/tickets.py -> backend/app/__init__.py`

## Communities (193 total, 28 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (51): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+43 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Reports.tsx"
Cohesion: 0.12
Nodes (25): useReportSchedules(), useScanFindings(), ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, Actions (+17 more)

### Community 3 - "cn"
Cohesion: 0.05
Nodes (78): framer-motion, lucide-react, react, react-dom, useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH (+70 more)

### Community 4 - "Event"
Cohesion: 0.09
Nodes (12): list_events(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged() (+4 more)

### Community 6 - "time"
Cohesion: 0.07
Nodes (27): forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), run(), get_cached() (+19 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "test_logins.py"
Cohesion: 0.10
Nodes (18): leftovers(), peek(), signed_in_scan(), site(), test_a_login_belongs_to_one_exact_site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result(), test_a_login_that_does_not_work_starts_no_scanner() (+10 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.14
Nodes (19): SCORE_WEIGHT, ticketOutcome(), cookie, f(), xss, cookie, f(), pick() (+11 more)

### Community 13 - "LaunchScan.tsx"
Cohesion: 0.10
Nodes (33): useCoverage(), COULD_HIDE, COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot() (+25 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.10
Nodes (25): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+17 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.05
Nodes (66): Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd(), Result, useAiConfig() (+58 more)

### Community 17 - "record"
Cohesion: 0.08
Nodes (28): RemediationPlan, local_setup_run(), begin_verification(), _run_verification(), verify_finding(), approve(), _confirmed(), _current_for() (+20 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (35): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nmap_version(), parse_perl_version() (+27 more)

### Community 19 - "backend.ts"
Cohesion: 0.06
Nodes (48): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+40 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (24): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+16 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.04
Nodes (66): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+58 more)

### Community 23 - "nim_client.py"
Cohesion: 0.08
Nodes (25): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), _ask() (+17 more)

### Community 24 - "useSession"
Cohesion: 0.07
Nodes (112): useDatabase(), useLogs(), useNotificationSettings(), useScannerSettings(), useScanSchedules(), useSecuritySettings(), useSiteLogins(), useSession() (+104 more)

### Community 25 - "app/tickets.py"
Cohesion: 0.07
Nodes (36): create(), draft(), _findings(), get_settings(), _payload(), put_settings(), _refused(), test() (+28 more)

### Community 26 - "test_project_files.py"
Cohesion: 0.22
Nodes (19): _findings(), hits(), parse(), report(), _row(), secret(), setting(), test_a_scan_stores_them_without_values_and_counts_a_setup_file_once() (+11 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.07
Nodes (32): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan() (+24 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (35): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+27 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (27): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+19 more)

### Community 30 - "jobs.py"
Cohesion: 0.06
Nodes (32): _asset_lookup(), cancel_job(), cancel_scan(), start_scan(), ScanJob, generate_diagnosis(), _acquire(), cancel_job() (+24 more)

### Community 31 - "App.tsx"
Cohesion: 0.10
Nodes (33): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+25 more)

### Community 32 - "test_zap.py"
Cohesion: 0.12
Nodes (19): _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_firefox_drivers_need_no_version_match(), test_invalid_options(), test_java_versions() (+11 more)

### Community 33 - "nuclei.py"
Cohesion: 0.11
Nodes (26): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+18 more)

### Community 34 - "intel.py"
Cohesion: 0.09
Nodes (28): get_threats(), put_settings(), _view(), IntelUpdate, auto_update(), clamav_db_dir(), clamav_home(), clamav_signatures() (+20 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (23): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+15 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (23): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+15 more)

### Community 37 - "test_reports.py"
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 38 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (22): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+14 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.23
Nodes (19): due_action(), create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan() (+11 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (25): _actor(), get_settings(), put_settings(), test(), blind_spots(), _body(), deliver(), DeliveryError (+17 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "project_files.py"
Cohesion: 0.16
Nodes (11): _check_id(), _collect(), _kind(), left_out_of_git(), _line(), secrets(), settings(), setup_warning() (+3 more)

### Community 45 - "test_threats.py"
Cohesion: 0.27
Nodes (16): write(), epss_bytes(), kev_bytes(), scan_of(), test_a_known_flaw_that_starts_being_attacked_is_told_once(), test_a_likely_attack_is_told_once_even_when_the_score_wobbles(), test_a_new_finding_is_not_reported_as_a_known_one(), test_a_project_folder_goes_by_its_name() (+8 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.06
Nodes (56): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers(), evaluate() (+48 more)

### Community 47 - "test_recon.py"
Cohesion: 0.20
Nodes (26): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+18 more)

### Community 48 - "opinions.ts"
Cohesion: 0.27
Nodes (9): band(), Difference, differences(), EngineInfo, AIConfig, AIEngineId, Analysis, local (+1 more)

### Community 49 - "test_kev.py"
Cohesion: 0.19
Nodes (15): is_running(), parse(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape() (+7 more)

### Community 50 - "Scans.tsx"
Cohesion: 0.06
Nodes (69): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+61 more)

### Community 51 - "generate.py"
Cohesion: 0.12
Nodes (15): decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), progress_tables() (+7 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.04
Nodes (40): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, vite@^8.4.6, electron, playwright-core, vite (+32 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.21
Nodes (20): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+12 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.18
Nodes (11): apply(), group(), issues(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate() (+3 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

### Community 58 - "reporting/schedules.py"
Cohesion: 0.13
Nodes (20): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+12 more)

### Community 59 - "test_analysis.py"
Cohesion: 0.24
Nodes (8): report(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_a_running_scan_is_not_judged(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply(), test_reports_name_the_paths_and_the_first_fixes(), test_the_backend_gives_the_shared_answers()

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (15): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+7 more)

### Community 63 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 64 - "coverage.test.ts"
Cohesion: 0.25
Nodes (4): AssetCoverage, SiteLogin, asset, login

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.09
Nodes (32): _answer(), _chosen(), decide(), withdraw(), get_finding(), present(), after_scan(), _alert() (+24 more)

### Community 68 - "test_epss.py"
Cohesion: 0.10
Nodes (29): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+21 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.05
Nodes (40): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post() (+32 more)

### Community 71 - "test_notify.py"
Cohesion: 0.15
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "api/recon.py"
Cohesion: 0.07
Nodes (29): _apply_authorization(), create_asset(), import_assets(), set_authorization(), set_details(), _text(), create_range(), get_range() (+21 more)

### Community 73 - "models.py"
Cohesion: 0.05
Nodes (25): get_asset(), list_assets(), build_component_report(), summary(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings() (+17 more)

### Community 74 - "_query"
Cohesion: 0.28
Nodes (6): BadQuery, _csv_param(), _like(), list_all_findings(), list_findings(), _query()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Scans.tsx"
Cohesion: 0.05
Nodes (93): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll() (+85 more)

### Community 77 - "test_tickets.py"
Cohesion: 0.10
Nodes (25): check(), _v12_tickets(), Diagnosis, Ticket, check(), draft(), run_due(), start() (+17 more)

### Community 78 - "diagnose"
Cohesion: 0.09
Nodes (30): _check(), _clean(), detect_all(), detect_bash(), detect_java(), detect_nmap(), detect_nuclei(), detect_testssl() (+22 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "priority.ts"
Cohesion: 0.13
Nodes (23): clamp(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor, KEV_DELTA (+15 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.13
Nodes (30): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+22 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "folders.py"
Cohesion: 0.14
Nodes (15): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), _protected() (+7 more)

### Community 85 - "store.ts"
Cohesion: 0.23
Nodes (11): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+3 more)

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
Cohesion: 0.10
Nodes (21): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+13 more)

### Community 91 - "migrations.py"
Cohesion: 0.15
Nodes (14): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "VulnerabilityDetails.tsx"
Cohesion: 0.06
Nodes (41): useAnalysis(), useFinding(), useFindingRemediation(), useTicketSettings(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs (+33 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.10
Nodes (29): OptionError, parse_options(), parse_report(), project(), report(), _scan(), _submit(), test_a_folder_scan_can_be_scheduled() (+21 more)

### Community 95 - "Redactor"
Cohesion: 0.16
Nodes (7): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

### Community 96 - "Vulnerabilities.tsx"
Cohesion: 0.15
Nodes (26): SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, Ranked, Remediation, AssetView(), FindingPanel() (+18 more)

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

### Community 101 - "TerrainView.tsx"
Cohesion: 0.20
Nodes (18): RingGauge(), tint(), isExposed(), METRICS, vectorMetrics(), FilterChip(), Gauge(), jitter() (+10 more)

### Community 102 - "localAi.ts"
Cohesion: 0.14
Nodes (21): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), maxBodyFor(), timeoutFor(), AiSetupProgress, alreadyUsable() (+13 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.08
Nodes (20): Scan, alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary(), _alert_new_findings() (+12 more)

### Community 105 - "ScanJob"
Cohesion: 0.11
Nodes (21): build_command(), exposure_findings(), parse_ports(), ToolFailed, skip_args(), build_command(), check_for(), process_env() (+13 more)

### Community 111 - "builder.py"
Cohesion: 0.15
Nodes (10): sentences(), build(), _count(), _coverage(), _cvss_band(), _decision(), executive_summary(), _progress() (+2 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.22
Nodes (13): ScanSchedule, asset_lookup(), ConfirmationRequired, _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+5 more)

### Community 113 - "surface.ts"
Cohesion: 0.11
Nodes (23): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), ease() (+15 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "Remediation.tsx"
Cohesion: 0.08
Nodes (40): lastDay(), CvssSource, JobStatus, RemediationOutcome, ScanStatus, ChangeRisk(), Dialog, FUNNEL_TONE (+32 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.15
Nodes (15): engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), public_view(), save() (+7 more)

### Community 117 - "test_discovery.py"
Cohesion: 0.11
Nodes (15): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published() (+7 more)

### Community 118 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 119 - "test_progress.py"
Cohesion: 0.26
Nodes (13): sentence(), run(), scan(), test_a_finding_an_equal_scan_no_longer_reports_is_fixed(), test_a_retest_closes_it_and_a_later_find_is_a_return(), test_a_scan_that_did_not_look_proves_nothing(), test_a_wider_or_faster_scan_does_prove_it(), test_as_wide() (+5 more)

### Community 120 - "pdf.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "build_command"
Cohesion: 0.22
Nodes (6): build_command(), free_port(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 122 - "Scheduled scans: design"
Cohesion: 0.18
Nodes (10): API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests (+2 more)

### Community 123 - "registry.py"
Cohesion: 0.13
Nodes (22): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), detect_ajax(), driver_version(), _env_path() (+14 more)

### Community 124 - "cvss.py"
Cohesion: 0.18
Nodes (11): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+3 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.08
Nodes (33): cancel_sweep(), ReconSweep, _quarantine_folders(), cancel(), check_range(), create(), current_view(), discovered() (+25 more)

### Community 126 - "Finding"
Cohesion: 0.15
Nodes (19): ChamberTarget, AttackPath, bestSingleFix(), Condition, meets(), PathStep, Rule, RULES (+11 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.13
Nodes (17): analyze_finding(), AIAnalysis, _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up() (+9 more)

### Community 129 - "Simulator.tsx"
Cohesion: 0.22
Nodes (17): bestNext(), pathChanges(), Tier, Outcome, FixRow(), gained(), Part(), PathRow() (+9 more)

### Community 130 - "pytest"
Cohesion: 0.16
Nodes (11): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns() (+3 more)

### Community 131 - "simulate.ts"
Cohesion: 0.27
Nodes (17): findAttackPaths(), isReal(), compare(), deductions(), fixesToClear(), fixKey(), groupFixes(), issueKey() (+9 more)

### Community 133 - "targets.py"
Cohesion: 0.23
Nodes (15): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 134 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 135 - "scanning/logins.py"
Cohesion: 0.04
Nodes (35): list_logins(), discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text() (+27 more)

### Community 136 - "ops/threats.py"
Cohesion: 0.19
Nodes (8): ThreatSeen, check(), _current(), _facts(), _naive(), recent(), safely(), _tell()

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.10
Nodes (27): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+19 more)

### Community 139 - "kev.py"
Cohesion: 0.11
Nodes (18): _with_kev(), fetch(), FetchError, home(), invalidate(), _load(), lookup(), matches() (+10 more)

### Community 140 - "threading"
Cohesion: 0.07
Nodes (24): Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging(), start() (+16 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "PriorityWheel.tsx"
Cohesion: 0.39
Nodes (8): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus

### Community 144 - "InvalidTarget"
Cohesion: 0.14
Nodes (11): run_tool(), ScanCancelled, _lab_target(), _port(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected() (+3 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.18
Nodes (11): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+3 more)

### Community 148 - "progress.ts"
Cohesion: 0.36
Nodes (7): Change, changeText(), daysText(), diff(), FIX_SEVERITIES, trendTone(), FixSeverity

### Community 149 - "utcnow"
Cohesion: 0.08
Nodes (35): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+27 more)

### Community 150 - "wipe"
Cohesion: 0.29
Nodes (4): sent(), _context(), sent(), retested()

### Community 151 - "start_template_update"
Cohesion: 0.16
Nodes (13): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+5 more)

### Community 152 - "options.py"
Cohesion: 0.15
Nodes (11): download_report(), _format(), generate_report(), _path(), choices(), render(), apply(), _flag() (+3 more)

### Community 153 - "scan_schedules.py"
Cohesion: 0.21
Nodes (11): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+3 more)

### Community 154 - "findings.ts"
Cohesion: 0.17
Nodes (19): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+11 more)

### Community 155 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 156 - "eval/run.py"
Cohesion: 0.18
Nodes (8): evaluate(), model_predict(), load_dataset(), main(), run(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor(), test_evaluate_turns_predictor_errors_into_misses()

### Community 157 - "harness.py"
Cohesion: 0.21
Nodes (5): BadModelOutput, extract_json(), parse(), Step, _Strict

### Community 158 - "test_eval_harness.py"
Cohesion: 0.23
Nodes (10): Analysis, severity_band(), build_finding(), predicted_band(), test_severity_bands(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists() (+2 more)

### Community 159 - "validate_plan"
Cohesion: 0.18
Nodes (10): _texts(), validate_plan(), test_safe_plan_passes_and_structural_gaps_are_cautions(), Data flow, Data modes, Design system, Performance, Renderer structure (+2 more)

### Community 160 - "Charts.tsx"
Cohesion: 0.27
Nodes (11): ActiveDot(), AXIS, ChartTooltip(), EASE, FoundFixedBars(), GRID, MatrixPoint, ScoreByWeek() (+3 more)

### Community 167 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 168 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 173 - "put_scanner_settings"
Cohesion: 0.19
Nodes (10): _actor(), put_scanner_settings(), put_security_settings(), repair(), invalidate(), status(), _int(), SettingsError (+2 more)

### Community 175 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 176 - "Assets.tsx"
Cohesion: 0.13
Nodes (30): AssetCity(), iso(), Placed, Plate, pts(), groupOf(), AssetModel, band() (+22 more)

### Community 177 - "update"
Cohesion: 0.25
Nodes (3): update(), fake_nmap(), FakeNmap

### Community 178 - "targets.py"
Cohesion: 0.25
Nodes (3): _allowed_by_lab(), _internal(), resolve()

### Community 179 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 180 - "test_coverage_alerts.py"
Cohesion: 0.31
Nodes (17): CoverageSeen, asset(), check(), scanned(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived() (+9 more)

### Community 182 - "parse_options"
Cohesion: 0.29
Nodes (6): parse_options(), test_parse_cidr_normalizes(), test_parse_cidr_rejects(), test_parse_options_defaults(), test_parse_options_rejects(), test_unreadable_xml_is_an_error_not_an_empty_result()

### Community 183 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (6): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 184 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 185 - "adapter.ts"
Cohesion: 0.11
Nodes (23): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), DEMO_AREAS, demoCounts (+15 more)

### Community 186 - "zap_candidates"
Cohesion: 0.50
Nodes (4): _version_key(), zap_candidates(), zap_jar_version(), test_jar_version_from_its_name()

### Community 187 - "api-contract.test.ts"
Cohesion: 0.40
Nodes (3): Call, calls, reply

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `useSession`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.381) - this node is a cross-community bridge._
- **Are the 49 inferred relationships involving `Finding` (e.g. with `analyze_finding()` and `propose_remediation()`) actually correct?**
  _`Finding` has 49 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08961038961038961 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Remediation.tsx`?**
  _High betweenness centrality (0.380) - this node is a cross-community bridge._
- **Are the 35 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 35 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `start_kev_update()` connect `intel.py` to `test_kev.py`, `threading`, `utcnow`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._