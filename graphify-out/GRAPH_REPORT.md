# Graph Report - VISTA_Core_Model_Final  (2026-12-29)

## Corpus Check
- 386 files · ~367,613 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 5, (none) 4, .lock 1)

## Summary
- 4960 nodes · 15062 edges · 168 communities (157 shown, 11 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 619 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `de38b746`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- re
- Recon.tsx
- Event
- pytest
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
- Button
- app/tickets.py
- _iso
- wait_for_scan
- test_nuclei.py
- adapter.ts
- Scan
- App.tsx
- test_zap.py
- nuclei.py
- intel.py
- ops/service.py
- test_testssl.py
- test_reports.py
- reporting/schedules.py
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- project_files.py
- test_threats.py
- test_coverage.py
- test_recon.py
- Remediation.tsx
- test_kev.py
- Scans.tsx
- generate.py
- build
- recon.mjs
- test_decisions.py
- package.json
- discovery.py
- mock/recon.ts
- ReportSchedule
- test_pulls.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- post
- ThreatGlobe.tsx
- journey.mjs
- app/decisions.py
- test_epss.py
- scripts
- json
- test_notify.py
- api/recon.py
- app/__init__.py
- Finding
- compilerOptions
- Simulator.tsx
- test_tickets.py
- SkeletonRows
- Test results (actual, this session)
- test_report_schedules.py
- priority.ts
- ReasoningLayers.tsx
- PDF Security Scanner — Implementation & Test Report
- AnalysisViews.tsx
- store.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- analysis/progress.py
- build_plan
- migrations.py
- VISTA — Environment Report
- Reports.tsx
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
- PriorityWheel.tsx
- ScanJob
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- record
- surface.ts
- jobs.py
- coverage_alerts.py
- ai/settings.py
- _Site
- harness.py
- test_progress.py
- assets_import.py
- ui-ai-shots.mjs
- Scheduled scans: design
- registry.py
- cvss.py
- scanning/recon.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- test_analysis.py
- test_vaoc.py
- simulate.ts
- vaoc.mjs
- targets.py
- scheduling.py
- README.md
- ops/__init__.py
- test_api.py
- AssetGalaxy.tsx
- VISTA — Setup, configuration and troubleshooting
- parse_stats
- VISTA-Review-Runbook.md
- VistaRequest
- lib/recon.ts
- FakeNmap
- make-cases.ts
- _job_spec
- VISTA
- progress.ts
- CiaTriangleGauge.tsx
- sent
- start_template_update
- options.py
- Reference views (design/references, design/VISTA_UI_SPEC.md)
- findings.ts
- worker
- VISTA — Backend API
- ai/service.py
- AttackScenario.tsx
- build_command
- notifications.py
- scanners.py
- conftest.py
- Assets.tsx
- test_coverage_alerts.py
- prepare
- api-contract.test.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 199 edges
2. `Finding` - 122 edges
3. `Button` - 118 edges
4. `Scan` - 112 edges
5. `SkeletonRows()` - 93 edges
6. `react` - 92 edges
7. `wait_for_scan()` - 89 edges
8. `start_scan()` - 87 edges
9. `useSession()` - 87 edges
10. `errorMessage()` - 75 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 2-file cycle: `backend/app/pulls.py -> backend/app/tickets.py -> backend/app/pulls.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/progress.py -> backend/app/analysis/progress.py -> backend/app/__init__.py`

## Communities (168 total, 11 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (50): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+42 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.09
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "re"
Cohesion: 0.08
Nodes (32): TicketFinding, _uuid(), arrived(), Change, choose(), clears(), create(), _describe() (+24 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.14
Nodes (27): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, isDbPort(), isWebPort() (+19 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+8 more)

### Community 5 - "pytest"
Cohesion: 0.20
Nodes (20): _findings(), hits(), parse(), report(), _row(), secret(), setting(), test_a_scan_stores_them_without_values_and_counts_a_setup_file_once() (+12 more)

### Community 6 - "time"
Cohesion: 0.06
Nodes (34): _wait_for_zap(), without_secrets(), active_keys(), forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+26 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "test_logins.py"
Cohesion: 0.05
Nodes (35): allowed(), check(), clean_leftovers(), for_target(), get(), Login, LoginError, _names() (+27 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.15
Nodes (15): emptyFilter(), peek(), SCORE_WEIGHT, urlOnHost(), accepted(), decision(), wrong(), asset() (+7 more)

### Community 13 - "LaunchScan.tsx"
Cohesion: 0.11
Nodes (33): useCoverage(), COULD_HIDE, COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot() (+25 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.10
Nodes (25): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+17 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.05
Nodes (84): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette() (+76 more)

### Community 17 - "record"
Cohesion: 0.14
Nodes (16): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+8 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (40): detect_nikto(), detect_nuclei(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nuclei_version() (+32 more)

### Community 19 - "backend.ts"
Cohesion: 0.06
Nodes (51): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+43 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (24): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+16 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.03
Nodes (138): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+130 more)

### Community 23 - "nim_client.py"
Cohesion: 0.10
Nodes (19): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), _ask() (+11 more)

### Community 24 - "Button"
Cohesion: 0.07
Nodes (104): lucide-react, useDatabase(), useNotificationSettings(), useScannerSettings(), useSecuritySettings(), useSiteLogins(), useTicketSettings(), useSession() (+96 more)

### Community 25 - "app/tickets.py"
Cohesion: 0.11
Nodes (23): _call(), sign(), _document(), _env(), _file(), _github_repo(), _is_closed(), load() (+15 more)

### Community 26 - "_iso"
Cohesion: 0.19
Nodes (3): _duration(), _iso(), _json_list()

### Community 27 - "wait_for_scan"
Cohesion: 0.06
Nodes (37): start_scan(), wait_for_scan(), scan(), jobs_findings(), _serve(), test_a_failed_first_pass_skips_the_path_pass(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories() (+29 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (28): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+20 more)

### Community 30 - "Scan"
Cohesion: 0.06
Nodes (36): cancel_job(), cancel_scan(), get_scan(), list_scans(), scan_coverage(), scan_delta(), Scan, ScanJob (+28 more)

### Community 31 - "App.tsx"
Cohesion: 0.06
Nodes (48): framer-motion, react, ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage (+40 more)

### Community 32 - "test_zap.py"
Cohesion: 0.08
Nodes (30): parse_report(), _fake_browsers(), test_ajax_availability_that_changes_before_the_run_fails_the_job_without_traffic(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_configured_jar_path_is_validated() (+22 more)

### Community 33 - "nuclei.py"
Cohesion: 0.10
Nodes (27): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+19 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (22): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), freshness(), _latest(), _parse_build_time() (+14 more)

### Community 35 - "ops/service.py"
Cohesion: 0.11
Nodes (21): get_environment(), get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running() (+13 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "test_reports.py"
Cohesion: 0.15
Nodes (17): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+9 more)

### Community 38 - "reporting/schedules.py"
Cohesion: 0.14
Nodes (12): choices(), render(), is_due(), newest_scan(), next_slot(), output_dir(), run(), run_due() (+4 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.24
Nodes (19): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+11 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.13
Nodes (21): blind_spots(), _body(), deliver(), DeliveryError, _file(), load(), new_findings(), public_view() (+13 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "project_files.py"
Cohesion: 0.10
Nodes (14): _collect(), _is_label(), _kind(), left_out_of_git(), _line(), _only_labels(), secrets(), setup_warning() (+6 more)

### Community 45 - "test_threats.py"
Cohesion: 0.17
Nodes (20): ThreatSeen, write(), check(), _naive(), recent(), _tell(), epss_bytes(), kev_bytes() (+12 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.06
Nodes (58): list_coverage(), _coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers() (+50 more)

### Community 47 - "test_recon.py"
Cohesion: 0.20
Nodes (25): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+17 more)

### Community 48 - "Remediation.tsx"
Cohesion: 0.06
Nodes (70): react-dom, useAnalysis(), useFinding(), useFindingRemediation(), DecisionButtons(), canUpdate(), PullButton(), TicketButton() (+62 more)

### Community 49 - "test_kev.py"
Cohesion: 0.11
Nodes (27): is_running(), home(), invalidate(), _load(), lookup(), matches(), parse(), path() (+19 more)

### Community 50 - "Scans.tsx"
Cohesion: 0.06
Nodes (84): useScanDelta(), useScanFindings(), useScanSchedules(), ActivityTimeline(), eventLink(), KIND_ICON, tone(), DemoNote() (+76 more)

### Community 51 - "generate.py"
Cohesion: 0.11
Nodes (17): to_csv(), decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place() (+9 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.22
Nodes (19): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+11 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "discovery.py"
Cohesion: 0.09
Nodes (20): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+12 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.21
Nodes (10): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+2 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 59 - "test_pulls.py"
Cohesion: 0.12
Nodes (15): GitHub, lock(), npm(), prepare(), project(), test_a_failure_halfway_says_what_is_left_on_github(), test_after_the_merge_it_waits_for_the_folder_then_tests_once(), test_closed_without_merging_tests_nothing() (+7 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (15): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+7 more)

### Community 63 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "post"
Cohesion: 0.08
Nodes (33): _answer(), _chosen(), decide(), withdraw(), _actor(), get_epss_status(), get_history(), get_intel_history() (+25 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.11
Nodes (23): after_scan(), _alert(), current(), decide(), DecisionError, _end(), _end_of(), expire() (+15 more)

### Community 68 - "test_epss.py"
Cohesion: 0.10
Nodes (28): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+20 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (31): AIAnalysis, FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+23 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "api/recon.py"
Cohesion: 0.08
Nodes (28): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+20 more)

### Community 73 - "app/__init__.py"
Cohesion: 0.06
Nodes (17): list_events(), build_component_report(), summary(), list_logins(), download_report(), _format(), generate_report(), _path() (+9 more)

### Community 74 - "Finding"
Cohesion: 0.10
Nodes (22): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), present(), _query() (+14 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Simulator.tsx"
Cohesion: 0.24
Nodes (15): Tier, Outcome, FixRow(), gained(), Part(), PathRow(), ScoreBar(), ScoreRing() (+7 more)

### Community 77 - "test_tickets.py"
Cohesion: 0.13
Nodes (19): Diagnosis, Event, draft(), run_due(), ask(), make(), retested(), Service (+11 more)

### Community 78 - "SkeletonRows"
Cohesion: 0.09
Nodes (60): useLogs(), CommandConsole(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator(), StatusTone (+52 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "test_report_schedules.py"
Cohesion: 0.22
Nodes (14): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+6 more)

### Community 81 - "priority.ts"
Cohesion: 0.23
Nodes (13): clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+5 more)

### Community 82 - "ReasoningLayers.tsx"
Cohesion: 0.24
Nodes (11): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), easeOut() (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (16): firstWords(), scenarioSteps(), parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+8 more)

### Community 85 - "store.ts"
Cohesion: 0.27
Nodes (10): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+2 more)

### Community 86 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 89 - "analysis/progress.py"
Cohesion: 0.09
Nodes (21): _as_wide(), _checked(), _compare(), compute(), _config(), covers(), _cves(), _file() (+13 more)

### Community 90 - "build_plan"
Cohesion: 0.10
Nodes (20): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+12 more)

### Community 91 - "migrations.py"
Cohesion: 0.13
Nodes (15): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v13_pulls(), _v1_cvss(), _v2_scan_jobs() (+7 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "Reports.tsx"
Cohesion: 0.12
Nodes (27): useReportSchedules(), ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, emptyCounts(), severityCounts() (+19 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.06
Nodes (49): canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), _protected(), same() (+41 more)

### Community 95 - "Redactor"
Cohesion: 0.16
Nodes (7): _known_hosts(), redactor_for(), redact(), Redactor, test_the_database_from_before_pull_requests_gains_the_columns(), test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

### Community 96 - "format.ts"
Cohesion: 0.05
Nodes (108): react-router-dom, useProgress(), RingGauge(), SPECTRUM, ThreatBanner(), threatFact(), simulateLink(), FindingFilter (+100 more)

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
Cohesion: 0.18
Nodes (9): begin_verification(), _run_verification(), check(), _v12_tickets(), Ticket, _after_merge(), check(), _current() (+1 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "PriorityWheel.tsx"
Cohesion: 0.20
Nodes (14): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+6 more)

### Community 105 - "ScanJob"
Cohesion: 0.15
Nodes (18): remove_file(), write_nuclei_file(), unresponsive_hosts(), ToolFailed, check_for(), _available(), _login(), _nuclei_target() (+10 more)

### Community 111 - "builder.py"
Cohesion: 0.13
Nodes (11): sentences(), build(), _cell(), _count(), _cvss_band(), _decision(), executive_summary(), _progress() (+3 more)

### Community 112 - "record"
Cohesion: 0.11
Nodes (27): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+19 more)

### Community 113 - "surface.ts"
Cohesion: 0.11
Nodes (23): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+15 more)

### Community 114 - "jobs.py"
Cohesion: 0.06
Nodes (27): generate_diagnosis(), _acquire(), _check_installed(), _execute(), FindingSink, _finish(), ProgressRecorder, _read_shared_urls() (+19 more)

### Community 115 - "coverage_alerts.py"
Cohesion: 0.26
Nodes (6): CoverageSeen, after_scan(), _changes(), check(), _load(), _snapshot()

### Community 116 - "ai/settings.py"
Cohesion: 0.15
Nodes (14): engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), public_view(), save() (+6 more)

### Community 118 - "harness.py"
Cohesion: 0.09
Nodes (26): build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix(), format_report() (+18 more)

### Community 119 - "test_progress.py"
Cohesion: 0.19
Nodes (15): sentence(), get_progress(), _context(), run(), scan(), test_a_finding_an_equal_scan_no_longer_reports_is_fixed(), test_a_retest_closes_it_and_a_later_find_is_a_return(), test_a_scan_that_did_not_look_proves_nothing() (+7 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^45.8.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 122 - "Scheduled scans: design"
Cohesion: 0.09
Nodes (19): _asset_lookup(), start_scan(), FolderTarget, create_session(), prepare(), start(), SubmissionError, get() (+11 more)

### Community 123 - "registry.py"
Cohesion: 0.07
Nodes (47): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+39 more)

### Community 124 - "cvss.py"
Cohesion: 0.09
Nodes (26): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+18 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.10
Nodes (28): cancel_sweep(), ReconHost, ReconSweep, utcnow(), mark_interrupted(), start_monitor(), loop(), cancel() (+20 more)

### Community 126 - "Finding"
Cohesion: 0.16
Nodes (15): AttackPath, bestSingleFix(), Condition, meets(), PathStep, Rule, RULES, shows() (+7 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.14
Nodes (15): _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up(), test_an_engine_that_is_off_is_refused(), test_both_down_says_so_for_each() (+7 more)

### Community 129 - "test_analysis.py"
Cohesion: 0.24
Nodes (8): report(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_a_running_scan_is_not_judged(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply(), test_reports_name_the_paths_and_the_first_fixes(), test_the_backend_gives_the_shared_answers()

### Community 130 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 131 - "simulate.ts"
Cohesion: 0.17
Nodes (25): findAttackPaths(), bestNext(), pathChanges(), isReal(), compare(), deductions(), fixesToClear(), fixKey() (+17 more)

### Community 132 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 133 - "targets.py"
Cohesion: 0.11
Nodes (25): check(), _lab_target(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port() (+17 more)

### Community 134 - "scheduling.py"
Cohesion: 0.22
Nodes (6): describe(), latest_slot(), local(), next_slot(), pending_slot(), validate_timing()

### Community 135 - "README.md"
Cohesion: 0.18
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 136 - "ops/__init__.py"
Cohesion: 0.15
Nodes (9): get_threats(), put_settings(), _view(), auto_update(), set_auto_update(), settings_file(), clean(), wipe() (+1 more)

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.12
Nodes (23): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+15 more)

### Community 139 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 140 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 146 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 147 - "VISTA"
Cohesion: 0.25
Nodes (8): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart

### Community 148 - "progress.ts"
Cohesion: 0.43
Nodes (6): Change, changeText(), daysText(), diff(), FIX_SEVERITIES, trendTone()

### Community 149 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 151 - "start_template_update"
Cohesion: 0.09
Nodes (21): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+13 more)

### Community 152 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 153 - "Reference views (design/references, design/VISTA_UI_SPEC.md)"
Cohesion: 0.25
Nodes (7): assetFor(), Audit findings that drove the redesign, Data modes, Reference views (design/references, design/VISTA_UI_SPEC.md), Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 154 - "findings.ts"
Cohesion: 0.21
Nodes (15): compare(), cvssOf(), facetCounts(), FindingState, haystack(), isDecided(), matches(), Row (+7 more)

### Community 155 - "worker"
Cohesion: 0.13
Nodes (10): fetch(), FetchError, worker(), worker(), fetch(), FetchError, safely(), boom() (+2 more)

### Community 156 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 157 - "ai/service.py"
Cohesion: 0.09
Nodes (20): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), Analysis, BadModelOutput, extract_json(), parse() (+12 more)

### Community 158 - "AttackScenario.tsx"
Cohesion: 0.43
Nodes (6): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt()

### Community 159 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), free_port(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 164 - "notifications.py"
Cohesion: 0.28
Nodes (4): _actor(), get_settings(), put_settings(), test()

### Community 173 - "scanners.py"
Cohesion: 0.11
Nodes (25): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+17 more)

### Community 175 - "conftest.py"
Cohesion: 0.06
Nodes (23): Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging(), start() (+15 more)

### Community 176 - "Assets.tsx"
Cohesion: 0.17
Nodes (22): AssetCity(), iso(), Placed, Plate, pts(), band(), shade(), AssetsPage() (+14 more)

### Community 180 - "test_coverage_alerts.py"
Cohesion: 0.31
Nodes (18): asset(), check(), scanned(), test_a_failing_check_does_not_break_the_scan(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived() (+10 more)

### Community 182 - "prepare"
Cohesion: 0.12
Nodes (13): check_range(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target() (+5 more)

### Community 187 - "api-contract.test.ts"
Cohesion: 0.40
Nodes (3): Call, calls, reply

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `SkeletonRows`?**
  _High betweenness centrality (0.341) - this node is a cross-community bridge._
- **Are the 67 inferred relationships involving `Finding` (e.g. with `analyze_finding()` and `propose_remediation()`) actually correct?**
  _`Finding` has 67 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09225589225589226 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `SkeletonRows` to `Button`, `Dashboard.tsx`, `intel.py`, `format.ts`?**
  _High betweenness centrality (0.340) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0907258064516129 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `post`, `test_vaoc.py`, `time`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._