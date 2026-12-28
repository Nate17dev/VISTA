# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 369 files · ~349,944 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4693 nodes · 13549 edges · 169 communities (146 shown, 23 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 486 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `58a4665b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- Vulnerabilities.tsx
- Recon.tsx
- Event
- time
- nuclei.py
- test_soft404.py
- test_logins.py
- VISTA — Security model
- steps
- console-logic.test.ts
- lucide-react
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
- post
- test_project_files.py
- wait_for_scan
- test_nuclei.py
- adapter.ts
- jobs.py
- App.tsx
- nuclei.py
- Finding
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
- ReportSchedule
- test_analysis.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- Coverage.tsx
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
- test_report_schedules.py
- _iso
- discovery.py
- Test results (actual, this session)
- vaoc.mjs
- surface.ts
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- cn
- store.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- VISTA — Setup, configuration and troubleshooting
- build_plan
- migrations.py
- VISTA — Environment Report
- query.ts
- test_trivy.py
- Redactor
- VISTA
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- ui-ai-shots.mjs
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
- test_cvss_activity.py
- ai/settings.py
- VISTA — Backend API
- classification_report
- pdf.py
- build_command
- scans.py
- registry.py
- harness.py
- scanning/recon.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- simulate.ts
- test_assets.py
- targets.py
- scanning/logins.py
- AssetGalaxy.tsx
- utcnow
- VISTA-Review-Runbook.md
- VistaRequest
- ReasoningLayers.tsx
- make-cases.ts
- os
- start_template_update
- options.py
- findings.ts
- AttackScenario.tsx
- CiaTriangleGauge.tsx
- scanning/settings.py
- conftest.py
- AssetCity.tsx
- test_coverage_alerts.py
- adapter.ts
- coverage_alerts.py
- attack-paths.test.ts
- VISTA — Architecture
- ErrorBoundary
- api-contract.test.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 193 edges
2. `Scan` - 89 edges
3. `wait_for_scan()` - 89 edges
4. `react` - 88 edges
5. `start_scan()` - 87 edges
6. `Finding` - 83 edges
7. `useSession()` - 81 edges
8. `_execute()` - 68 edges
9. `errorMessage()` - 66 edges
10. `record()` - 62 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`

## Communities (169 total, 23 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (50): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+42 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.09
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "Vulnerabilities.tsx"
Cohesion: 0.04
Nodes (104): recharts, useReportSchedules(), useScanFindings(), DemoNote(), arc(), polar(), PriorityWheel(), rOf() (+96 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (37): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block, DB_PORTS (+29 more)

### Community 4 - "Event"
Cohesion: 0.07
Nodes (19): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), finding(), no_verification_thread(), plan() (+11 more)

### Community 6 - "time"
Cohesion: 0.06
Nodes (29): tools_health(), active_keys(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run() (+21 more)

### Community 7 - "nuclei.py"
Cohesion: 0.10
Nodes (28): ParsedFinding, build_command(), failures(), _finding(), _is_fail(), NiktoOptions, OptionError, parse_csv() (+20 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "test_logins.py"
Cohesion: 0.09
Nodes (20): safe_openapi(), leftovers(), peek(), signed_in_scan(), site(), test_a_login_belongs_to_one_exact_site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result() (+12 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.19
Nodes (15): SEVERITY_BASE, cookie, f(), pick(), scans, xss, xss2, asset() (+7 more)

### Community 13 - "lucide-react"
Cohesion: 0.05
Nodes (45): lucide-react, react-router-dom, useAnalysis(), useFinding(), dayFromNow(), DecisionButtons(), DecisionCard(), DecisionDialog() (+37 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.13
Nodes (22): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+14 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.04
Nodes (99): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette() (+91 more)

### Community 17 - "record"
Cohesion: 0.13
Nodes (17): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+9 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (38): detect_nuclei(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nuclei_version(), perl_env(), validate_path(), version_problem() (+30 more)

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
Cohesion: 0.05
Nodes (64): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+56 more)

### Community 23 - "nim_client.py"
Cohesion: 0.10
Nodes (22): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), analysis_messages() (+14 more)

### Community 24 - "useSession"
Cohesion: 0.06
Nodes (120): useDatabase(), useLogs(), useScannerSettings(), useScanSchedules(), useSecuritySettings(), useSession(), HudFrame(), DOT (+112 more)

### Community 25 - "post"
Cohesion: 0.16
Nodes (17): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+9 more)

### Community 26 - "test_project_files.py"
Cohesion: 0.20
Nodes (21): _findings(), hits(), parse(), report(), _row(), secret(), setting(), test_a_scan_stores_them_without_values_and_counts_a_setup_file_once() (+13 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.07
Nodes (34): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss() (+26 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.06
Nodes (38): finding_context(), remediation_messages(), dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line() (+30 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (31): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+23 more)

### Community 30 - "jobs.py"
Cohesion: 0.05
Nodes (33): cancel_job(), cancel_scan(), generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute(), on_line() (+25 more)

### Community 31 - "App.tsx"
Cohesion: 0.07
Nodes (46): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+38 more)

### Community 32 - "nuclei.py"
Cohesion: 0.10
Nodes (28): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+20 more)

### Community 33 - "Finding"
Cohesion: 0.14
Nodes (11): _run_verification(), Finding, test_retest_with_failed_requests_is_not_fixed(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline() (+3 more)

### Community 34 - "intel.py"
Cohesion: 0.08
Nodes (28): get_threats(), put_settings(), _view(), IntelUpdate, auto_update(), clamav_db_dir(), clamav_home(), clamav_signatures() (+20 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "test_reports.py"
Cohesion: 0.18
Nodes (16): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+8 more)

### Community 38 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (22): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+14 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (24): _actor(), put_settings(), test(), blind_spots(), _body(), deliver(), DeliveryError, _file() (+16 more)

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
Cohesion: 0.11
Nodes (25): ThreatSeen, check(), _current(), _facts(), _naive(), recent(), safely(), _tell() (+17 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.06
Nodes (56): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers(), evaluate() (+48 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+25 more)

### Community 48 - "opinions.ts"
Cohesion: 0.24
Nodes (11): band(), Difference, differences(), EngineInfo, enginesOf(), opinionsOf(), shownOpinion(), AIEngineId (+3 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (33): is_running(), start_kev_update(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+25 more)

### Community 50 - "Scans.tsx"
Cohesion: 0.06
Nodes (87): isActiveScan(), useRemediations(), useScanDelta(), useScanners(), CommandConsole(), byReported(), CARD, ENGINE_TONE (+79 more)

### Community 51 - "generate.py"
Cohesion: 0.13
Nodes (15): decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id() (+7 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.06
Nodes (27): playwright-core@^1.63.0, playwright-core, { defaults, cases }, dir, errors, failed, fixtures, HOME (+19 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.22
Nodes (19): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+11 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (57): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+49 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.18
Nodes (11): apply(), group(), issues(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate() (+3 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.13
Nodes (19): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+11 more)

### Community 59 - "test_analysis.py"
Cohesion: 0.20
Nodes (10): Diagnosis, report(), scan(), add(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply() (+2 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "test_security.py"
Cohesion: 0.14
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "Coverage.tsx"
Cohesion: 0.10
Nodes (35): useCoverage(), useSiteLogins(), COULD_HIDE, COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor() (+27 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.13
Nodes (21): after_scan(), _alert(), current(), decide(), DecisionError, _end(), _end_of(), expire() (+13 more)

### Community 68 - "test_epss.py"
Cohesion: 0.08
Nodes (34): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+26 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (30): AIAnalysis, FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+22 more)

### Community 71 - "test_notify.py"
Cohesion: 0.16
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "api/recon.py"
Cohesion: 0.11
Nodes (22): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+14 more)

### Community 73 - "app/__init__.py"
Cohesion: 0.11
Nodes (12): list_events(), build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), require_api_token() (+4 more)

### Community 74 - "findings.py"
Cohesion: 0.15
Nodes (14): _answer(), _chosen(), decide(), withdraw(), BadQuery, _csv_param(), get_finding(), _like() (+6 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_report_schedules.py"
Cohesion: 0.20
Nodes (14): latest_slot(), output_dir(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation() (+6 more)

### Community 77 - "_iso"
Cohesion: 0.14
Nodes (6): _upsert_tool_status(), _duration(), _iso(), _json_list(), ToolStatus, _uuid()

### Community 78 - "discovery.py"
Cohesion: 0.06
Nodes (25): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+17 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "surface.ts"
Cohesion: 0.14
Nodes (17): threatFact(), clamp(), epssPercent(), prioritize(), round1(), SEVERITY_ORDER, tierFor(), ATTACK_SEVERITIES (+9 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (17): firstWords(), scenarioSteps(), parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+9 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "cn"
Cohesion: 0.04
Nodes (103): framer-motion, react, react-dom, useFindingRemediation(), PipelineHero(), STAGES, cn(), lastDay() (+95 more)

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

### Community 89 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 90 - "build_plan"
Cohesion: 0.06
Nodes (41): allowed(), ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress (+33 more)

### Community 91 - "migrations.py"
Cohesion: 0.15
Nodes (14): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.06
Nodes (42): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), _protected() (+34 more)

### Community 95 - "Redactor"
Cohesion: 0.17
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

### Community 96 - "VISTA"
Cohesion: 0.25
Nodes (8): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart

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

### Community 101 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^45.8.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.13
Nodes (11): Scan, alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary(), _alert_new_findings() (+3 more)

### Community 105 - "ScanJob"
Cohesion: 0.11
Nodes (21): build_command(), exposure_findings(), parse_ports(), ToolFailed, skip_args(), build_command(), check_for(), process_env() (+13 more)

### Community 111 - "builder.py"
Cohesion: 0.09
Nodes (16): for_scan(), _paths(), sentences(), _titles(), attach(), last_day(), build(), _count() (+8 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.08
Nodes (31): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+23 more)

### Community 113 - "surface.ts"
Cohesion: 0.21
Nodes (11): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+3 more)

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.13
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+9 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.20
Nodes (14): engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), public_view(), save() (+6 more)

### Community 117 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 118 - "classification_report"
Cohesion: 0.08
Nodes (28): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+20 more)

### Community 120 - "pdf.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "build_command"
Cohesion: 0.22
Nodes (6): build_command(), free_port(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 122 - "scans.py"
Cohesion: 0.07
Nodes (24): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan(), create_session(), _job_spec() (+16 more)

### Community 123 - "registry.py"
Cohesion: 0.07
Nodes (52): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+44 more)

### Community 124 - "harness.py"
Cohesion: 0.10
Nodes (16): chat_system_prompt(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict (+8 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.07
Nodes (35): cancel_sweep(), ReconSweep, utcnow(), start(), loop(), cancel(), check_range(), create() (+27 more)

### Community 126 - "Finding"
Cohesion: 0.26
Nodes (10): AttackPath, Condition, meets(), PathStep, Rule, shows(), NextFix, PathChange (+2 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.14
Nodes (15): _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up(), test_an_engine_that_is_off_is_refused(), test_both_down_says_so_for_each() (+7 more)

### Community 131 - "simulate.ts"
Cohesion: 0.26
Nodes (20): findAttackPaths(), bestNext(), pathChanges(), isReal(), compare(), deductions(), fixesToClear(), fixKey() (+12 more)

### Community 132 - "test_assets.py"
Cohesion: 0.12
Nodes (16): current_version(), upgrade(), ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization() (+8 more)

### Community 133 - "targets.py"
Cohesion: 0.08
Nodes (28): check(), run_tool(), ScanCancelled, _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target() (+20 more)

### Community 135 - "scanning/logins.py"
Cohesion: 0.08
Nodes (18): list_logins(), origin_of(), same_origin(), check(), for_target(), get(), Login, LoginError (+10 more)

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.12
Nodes (23): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+15 more)

### Community 140 - "utcnow"
Cohesion: 0.14
Nodes (9): Config, _vista_home(), configure_logging(), start(), loop(), start_monitor(), main(), pick_free_port() (+1 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 144 - "ReasoningLayers.tsx"
Cohesion: 0.24
Nodes (11): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), easeOut() (+3 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 149 - "os"
Cohesion: 0.12
Nodes (19): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+11 more)

### Community 151 - "start_template_update"
Cohesion: 0.08
Nodes (22): ProcessResult, invalidate(), start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+14 more)

### Community 152 - "options.py"
Cohesion: 0.15
Nodes (11): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), apply(), _flag() (+3 more)

### Community 154 - "findings.ts"
Cohesion: 0.18
Nodes (18): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+10 more)

### Community 158 - "AttackScenario.tsx"
Cohesion: 0.43
Nodes (6): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt()

### Community 160 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 173 - "scanning/settings.py"
Cohesion: 0.10
Nodes (26): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+18 more)

### Community 175 - "conftest.py"
Cohesion: 0.07
Nodes (11): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+3 more)

### Community 176 - "AssetCity.tsx"
Cohesion: 0.36
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, band(), shade()

### Community 180 - "test_coverage_alerts.py"
Cohesion: 0.29
Nodes (18): ScanJob, asset(), check(), scanned(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived() (+10 more)

### Community 185 - "adapter.ts"
Cohesion: 0.15
Nodes (16): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+8 more)

### Community 186 - "coverage_alerts.py"
Cohesion: 0.26
Nodes (6): CoverageSeen, after_scan(), _changes(), check(), _load(), _snapshot()

### Community 190 - "attack-paths.test.ts"
Cohesion: 0.22
Nodes (10): bestSingleFix(), RULES, simulateLink(), AttackPathsPage(), PathCard(), Step(), cookie, f() (+2 more)

### Community 194 - "VISTA — Architecture"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 197 - "api-contract.test.ts"
Cohesion: 0.40
Nodes (3): Call, calls, reply

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `useSession`, `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.350) - this node is a cross-community bridge._
- **Are the 32 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 32 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09225589225589226 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `cn`?**
  _High betweenness centrality (0.349) - this node is a cross-community bridge._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `post`, `test_vaoc.py`, `utcnow`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Should `Vulnerabilities.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04274849200104904 - nodes in this community are weakly interconnected._