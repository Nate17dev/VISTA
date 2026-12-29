# Graph Report - VISTA_Core_Model_Final  (2026-12-29)

## Corpus Check
- 394 files · ~377,331 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 5, (none) 4, .lock 1)

## Summary
- 5160 nodes · 15711 edges · 178 communities (168 shown, 10 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 637 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4d2f7d0d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- re
- Recon.tsx
- Event
- Dashboard.tsx
- ops/verify.py
- backup.py
- test_soft404.py
- test_logins.py
- VISTA — Security model
- steps
- findings.ts
- LaunchScan.tsx
- with
- fixes.py
- cn
- record
- ServiceOrbit.tsx
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- types.ts
- nim_client.py
- Button
- app/tickets.py
- _execute
- wait_for_scan
- test_nuclei.py
- adapter.ts
- Scan
- App.tsx
- test_zap.py
- trivy.py
- intel.py
- os
- test_testssl.py
- test_reports.py
- registry.py
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- test_coverage_alerts.py
- Activity.tsx
- test_verification.py
- process.py
- test_threats.py
- test_coverage.py
- test_recon.py
- Remediation.tsx
- test_kev.py
- pipeline.ts
- generate.py
- build
- recon.mjs
- test_decisions.py
- package.json
- discovery.py
- lib/recon.ts
- ReportSchedule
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
- Asset
- folders.py
- test_nikto.py
- compilerOptions
- shutil
- test_tickets.py
- Scans.tsx
- Test results (actual, this session)
- test_report_schedules.py
- adapter.ts
- test_backup.py
- PDF Security Scanner — Implementation & Test Report
- AnalysisViews.tsx
- store.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- test_correlate.py
- analysis/progress.py
- build_plan
- migrations.py
- VISTA — Environment Report
- fixture
- test_trivy.py
- Redactor
- format.ts
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- project_files.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- test_kev.py
- retest
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- record
- surface.ts
- jobs.py
- test_testssl_bash.py
- ai/settings.py
- AssetSkyline.tsx
- classification_report
- test_project_files.py
- assets_import.py
- folder
- Scheduled scans: design
- test_registry.py
- cvss.py
- scanning/recon.py
- ScanSchedule
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- ProcessResult
- test_vaoc.py
- simulate.ts
- vaoc.mjs
- scanning/settings.py
- scheduling.py
- README.md
- opinions.ts
- test_api.py
- models.py
- pytest
- parse_stats
- VISTA-Review-Runbook.md
- VistaRequest
- cli.py
- load
- make-cases.ts
- _job_spec
- SurfaceStack.tsx
- progress.ts
- backend-client.test.ts
- fetch
- session.tsx
- options.py
- Reference views (design/references, design/VISTA_UI_SPEC.md)
- backups.py
- worker
- test_eval_harness.py
- harness.py
- test_nmap_deep.py
- put_scanner_settings
- eval/run.py
- ui-ai-shots.mjs
- coverage_warning
- ReasoningLayers.tsx
- scanners.py
- build_command
- AssetCity.tsx
- Analysis
- VISTA — Initial Architecture Audit
- CiaTriangleGauge.tsx
- time
- AttackScenario.tsx
- default_folder
- nim
- _disk_problem
- app/__init__.py
- Assets.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 199 edges
2. `Finding` - 124 edges
3. `Button` - 120 edges
4. `Scan` - 114 edges
5. `SkeletonRows()` - 95 edges
6. `react` - 93 edges
7. `wait_for_scan()` - 92 edges
8. `start_scan()` - 91 edges
9. `useSession()` - 89 edges
10. `errorMessage()` - 77 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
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

## Communities (178 total, 10 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (50): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+42 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.06
Nodes (19): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), get_analysis(), get_config() (+11 more)

### Community 2 - "re"
Cohesion: 0.10
Nodes (24): Change, choose(), clears(), create(), _describe(), edit_npm(), edit_requirements(), _folder() (+16 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.13
Nodes (29): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort() (+21 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): list_events(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged() (+8 more)

### Community 5 - "Dashboard.tsx"
Cohesion: 0.12
Nodes (30): isFinishedScan(), useProgress(), ThreatBanner(), threatFact(), emptyCounts(), severityCounts(), DashboardPage(), FirstRun() (+22 more)

### Community 6 - "ops/verify.py"
Cohesion: 0.12
Nodes (21): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+13 more)

### Community 7 - "backup.py"
Cohesion: 0.10
Nodes (27): _add(), _allowed(), apply_pending(), BackupError, _busy(), _check_database(), _copy_database(), _counts() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "test_logins.py"
Cohesion: 0.06
Nodes (27): check(), for_target(), get(), Login, LoginError, _parse(), _status(), leftovers() (+19 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "findings.ts"
Cohesion: 0.07
Nodes (41): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+33 more)

### Community 13 - "LaunchScan.tsx"
Cohesion: 0.10
Nodes (35): useCoverage(), useSiteLogins(), COULD_HIDE, COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor() (+27 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.09
Nodes (30): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+22 more)

### Community 16 - "cn"
Cohesion: 0.07
Nodes (60): Assistant(), Message, RobotFace(), SUGGESTIONS, useActivity(), useAiConfig(), at(), BadgeKey (+52 more)

### Community 17 - "record"
Cohesion: 0.08
Nodes (31): _texts(), validate_plan(), RemediationPlan, _ask(), _call_structured(), chat(), clean_chat_messages(), propose_remediation() (+23 more)

### Community 18 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (17): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+9 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (43): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+35 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.20
Nodes (15): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), test_the_ci_gate_does_not_fail_on_a_decided_finding(), _report(), test_bad_threshold_rejected() (+7 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.03
Nodes (87): SessionState, DataMode, modeListeners, StartScanInput, BACKUP_KIND, backupHealth(), AppInfo, BackendResult (+79 more)

### Community 23 - "nim_client.py"
Cohesion: 0.14
Nodes (13): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), test_connection() (+5 more)

### Community 24 - "Button"
Cohesion: 0.08
Nodes (115): useDatabase(), useSecuritySettings(), useTicketSettings(), useSession(), ModeBanner(), useThreatWatcher(), dayFromNow(), DecisionCard() (+107 more)

### Community 25 - "app/tickets.py"
Cohesion: 0.08
Nodes (35): _v12_tickets(), Ticket, TicketFinding, arrived(), _after_merge(), _call(), sign(), check() (+27 more)

### Community 26 - "_execute"
Cohesion: 0.06
Nodes (28): _execute(), on_line(), FindingSink, _store(), _temp_path(), build_command(), NiktoOptions, build_deep_command() (+20 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.07
Nodes (32): update(), start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests() (+24 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 29 - "adapter.ts"
Cohesion: 0.07
Nodes (33): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+25 more)

### Community 30 - "Scan"
Cohesion: 0.06
Nodes (29): download_report(), _format(), generate_report(), _path(), report_exported(), get_scan(), list_scans(), scan_coverage() (+21 more)

### Community 31 - "App.tsx"
Cohesion: 0.05
Nodes (49): framer-motion, lucide-react, react, react-dom, BootScreen(), EASE, mulberry32(), NetworkField() (+41 more)

### Community 32 - "test_zap.py"
Cohesion: 0.12
Nodes (19): _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_firefox_drivers_need_no_version_match(), test_invalid_options(), test_java_versions() (+11 more)

### Community 33 - "trivy.py"
Cohesion: 0.10
Nodes (29): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+21 more)

### Community 34 - "intel.py"
Cohesion: 0.07
Nodes (30): get_threats(), put_settings(), _view(), IntelUpdate, auto_update(), clamav_db_dir(), clamav_home(), clamav_signatures() (+22 more)

### Community 35 - "os"
Cohesion: 0.05
Nodes (44): list_logins(), _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs() (+36 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.08
Nodes (31): build_command(), _for_bash(), OptionError, parse_json(), parse_options(), TestsslOptions, _whole_records(), test_a_windows_report_path_has_no_backslashes_for_testssl_to_misread() (+23 more)

### Community 37 - "test_reports.py"
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 38 - "registry.py"
Cohesion: 0.10
Nodes (31): browser_version(), _check(), _clean(), detect_all(), detect_bash(), detect_nmap(), detect_nuclei(), detect_testssl() (+23 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "test_coverage_alerts.py"
Cohesion: 0.06
Nodes (47): _actor(), get_settings(), put_settings(), test(), CoverageSeen, blind_spots(), _body(), deliver() (+39 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "process.py"
Cohesion: 0.08
Nodes (22): active_keys(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run_tool(), ScanCancelled (+14 more)

### Community 45 - "test_threats.py"
Cohesion: 0.18
Nodes (20): ThreatSeen, write(), check(), _naive(), recent(), epss_bytes(), kev_bytes(), scan_of() (+12 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.06
Nodes (57): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers(), evaluate() (+49 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+25 more)

### Community 48 - "Remediation.tsx"
Cohesion: 0.08
Nodes (51): useAnalysis(), useFinding(), useFindingRemediation(), DecisionButtons(), canUpdate(), PullButton(), TicketButton(), cveUrl() (+43 more)

### Community 49 - "test_kev.py"
Cohesion: 0.13
Nodes (16): _with_kev(), home(), invalidate(), _load(), lookup(), matches(), path(), status() (+8 more)

### Community 50 - "pipeline.ts"
Cohesion: 0.11
Nodes (36): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+28 more)

### Community 51 - "generate.py"
Cohesion: 0.10
Nodes (19): _cell(), to_csv(), to_json(), decision_text(), _e(), fix_score(), fixes_footer(), _kv() (+11 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.05
Nodes (30): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, vite@^8.4.6, electron, playwright-core, vite (+22 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.27
Nodes (17): accept(), day(), decided(), false_alarm(), ids(), report(), scan_of(), sent() (+9 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "discovery.py"
Cohesion: 0.07
Nodes (28): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+20 more)

### Community 57 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.12
Nodes (20): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+12 more)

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
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "api/tickets.py"
Cohesion: 0.12
Nodes (20): local_setup_run(), _answer(), _chosen(), decide(), withdraw(), create(), prepare(), suggest() (+12 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.09
Nodes (29): get_finding(), list_findings(), present(), verify_finding(), after_scan(), _alert(), attach(), current() (+21 more)

### Community 68 - "test_epss.py"
Cohesion: 0.11
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (34): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), FakeResponse, test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+26 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "Asset"
Cohesion: 0.09
Nodes (25): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+17 more)

### Community 73 - "folders.py"
Cohesion: 0.14
Nodes (15): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), _protected() (+7 more)

### Community 74 - "test_nikto.py"
Cohesion: 0.10
Nodes (22): failures(), _is_fail(), OptionError, parse_csv(), parse_json(), parse_options(), parse_output(), parse_text() (+14 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "shutil"
Cohesion: 0.10
Nodes (21): bash_candidates(), _bash_extra(), _browser_paths(), _bundled_driver(), detect_ajax(), _env_path(), _existing(), _has_hexdump() (+13 more)

### Community 77 - "test_tickets.py"
Cohesion: 0.11
Nodes (21): Diagnosis, draft(), run_due(), _where(), scan(), add(), ask(), make() (+13 more)

### Community 78 - "Scans.tsx"
Cohesion: 0.06
Nodes (72): useAdaptivePoll(), useBackups(), useFindings(), useLogs(), useNotificationSettings(), useRemediations(), useReportSchedules(), useScanCoverage() (+64 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 81 - "adapter.ts"
Cohesion: 0.07
Nodes (34): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+26 more)

### Community 82 - "test_backup.py"
Cohesion: 0.17
Nodes (19): confirm(), create(), prepare_named(), asset(), edit_db(), change(), names(), restart() (+11 more)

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

### Community 88 - "test_correlate.py"
Cohesion: 0.18
Nodes (11): apply(), group(), issues(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate() (+3 more)

### Community 89 - "analysis/progress.py"
Cohesion: 0.06
Nodes (36): _as_wide(), _checked(), _compare(), compute(), _config(), covers(), _cves(), _file() (+28 more)

### Community 90 - "build_plan"
Cohesion: 0.08
Nodes (24): allowed(), safe_openapi(), ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options() (+16 more)

### Community 91 - "migrations.py"
Cohesion: 0.13
Nodes (15): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v13_pulls(), _v1_cvss(), _v2_scan_jobs() (+7 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "fixture"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.08
Nodes (38): installed_folders(), OptionError, parse_options(), parse_report(), installed_report(), _no_lock(), project(), report() (+30 more)

### Community 95 - "Redactor"
Cohesion: 0.14
Nodes (9): _known_hosts(), redactor_for(), work(), redact(), Redactor, test_the_database_from_before_pull_requests_gains_the_columns(), test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone() (+1 more)

### Community 96 - "format.ts"
Cohesion: 0.05
Nodes (122): DemoNote(), HudFrame(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW (+114 more)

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

### Community 101 - "project_files.py"
Cohesion: 0.12
Nodes (13): _collect(), _is_label(), _kind(), left_out_of_git(), _line(), _only_labels(), secrets(), setup_warning() (+5 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "test_kev.py"
Cohesion: 0.19
Nodes (15): is_running(), parse(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape() (+7 more)

### Community 105 - "retest"
Cohesion: 0.09
Nodes (23): _run_verification(), _check_installed(), build_command(), build_retest_command(), ToolFailed, skip_args(), build_command(), build_installed_command() (+15 more)

### Community 111 - "builder.py"
Cohesion: 0.11
Nodes (13): for_scan(), _paths(), sentences(), _titles(), build(), _count(), _coverage(), _cvss_band() (+5 more)

### Community 112 - "record"
Cohesion: 0.18
Nodes (13): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+5 more)

### Community 113 - "surface.ts"
Cohesion: 0.21
Nodes (12): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+4 more)

### Community 114 - "jobs.py"
Cohesion: 0.07
Nodes (28): _asset_lookup(), cancel_job(), cancel_scan(), start_scan(), ScanJob, generate_diagnosis(), _acquire(), cancel_job() (+20 more)

### Community 115 - "test_testssl_bash.py"
Cohesion: 0.23
Nodes (12): bash_env(), _ps_fix_file(), _bash(), _detect(), _setup(), test_a_bash_with_hexdump_is_preferred_over_git_for_windows(), test_a_missing_hexdump_is_explained(), test_a_script_whose_tools_are_missing_is_not_ready() (+4 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.15
Nodes (16): api_key(), engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), provider_info() (+8 more)

### Community 117 - "AssetSkyline.tsx"
Cohesion: 0.12
Nodes (22): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+14 more)

### Community 118 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 119 - "test_project_files.py"
Cohesion: 0.21
Nodes (20): _findings(), hits(), parse(), report(), _row(), secret(), setting(), test_a_scan_stores_them_without_values_and_counts_a_setup_file_once() (+12 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "folder"
Cohesion: 0.16
Nodes (15): _file(), folder(), listing(), load(), prune(), record_result(), run_due(), _same_drive() (+7 more)

### Community 122 - "Scheduled scans: design"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 123 - "test_registry.py"
Cohesion: 0.07
Nodes (32): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+24 more)

### Community 124 - "cvss.py"
Cohesion: 0.20
Nodes (10): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+2 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.08
Nodes (33): cancel_sweep(), start_sweep(), ReconHost, ReconSweep, utcnow(), cancel(), check_range(), create() (+25 more)

### Community 126 - "ScanSchedule"
Cohesion: 0.23
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.13
Nodes (17): analyze_finding(), AIAnalysis, _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up() (+9 more)

### Community 129 - "ProcessResult"
Cohesion: 0.16
Nodes (13): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+5 more)

### Community 130 - "test_vaoc.py"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 131 - "simulate.ts"
Cohesion: 0.10
Nodes (43): AttackPath, Condition, findAttackPaths(), meets(), PathStep, Rule, RULES, shows() (+35 more)

### Community 132 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 133 - "scanning/settings.py"
Cohesion: 0.09
Nodes (27): check(), _file(), _lab_target(), _write(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal() (+19 more)

### Community 134 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 135 - "README.md"
Cohesion: 0.33
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 136 - "opinions.ts"
Cohesion: 0.24
Nodes (11): band(), Difference, differences(), EngineInfo, enginesOf(), opinionsOf(), shownOpinion(), AIEngineId (+3 more)

### Community 138 - "models.py"
Cohesion: 0.11
Nodes (8): tools_health(), _upsert_tool_status(), _duration(), _iso(), _json_list(), ToolStatus, detect_all(), detect_tool()

### Community 139 - "pytest"
Cohesion: 0.14
Nodes (13): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_base_scores_match_reference(), test_finding_without_cvss_stays_unscored(), test_invalid_vectors_are_rejected(), test_scan_records_verified_scanner_cvss() (+5 more)

### Community 140 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "cli.py"
Cohesion: 0.20
Nodes (10): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts(), build_report(), render() (+2 more)

### Community 144 - "load"
Cohesion: 0.13
Nodes (14): _quarantine_folders(), detect_java(), detect_zap(), parse_java_major(), _version_key(), zap_candidates(), zap_jar_version(), load() (+6 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 146 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 147 - "SurfaceStack.tsx"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 148 - "progress.ts"
Cohesion: 0.36
Nodes (7): Change, changeText(), daysText(), diff(), FIX_SEVERITIES, trendTone(), FixSeverity

### Community 149 - "backend-client.test.ts"
Cohesion: 0.21
Nodes (9): connectTimeout(), LocalRequestError, REFUSED_ATTEMPTS, requestLocal(), requestOnce(), retryable(), close(), freePort() (+1 more)

### Community 150 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 151 - "session.tsx"
Cohesion: 0.05
Nodes (57): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+49 more)

### Community 152 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 153 - "Reference views (design/references, design/VISTA_UI_SPEC.md)"
Cohesion: 0.40
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 154 - "backups.py"
Cohesion: 0.24
Nodes (10): _actor(), create(), overview(), _payload(), prepare(), prepare_file(), restore(), set_folder() (+2 more)

### Community 155 - "worker"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, boom(), offline()

### Community 156 - "test_eval_harness.py"
Cohesion: 0.19
Nodes (11): severity_band(), build_finding(), predicted_band(), test_severity_bands(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists(), test_evaluate_rejects_missing_or_bad_label() (+3 more)

### Community 157 - "harness.py"
Cohesion: 0.21
Nodes (5): BadModelOutput, extract_json(), parse(), Step, _Strict

### Community 158 - "test_nmap_deep.py"
Cohesion: 0.18
Nodes (10): script_of(), deep_scan(), test_a_deep_scan_stores_ports_flaws_and_the_system(), test_a_retest_looks_at_the_findings_own_port(), test_a_standard_scan_is_unchanged(), test_a_target_cannot_fake_a_flaw_in_text_nmap_quotes(), test_another_failure_is_not_retried(), test_bad_options_are_refused() (+2 more)

### Community 159 - "put_scanner_settings"
Cohesion: 0.19
Nodes (10): _actor(), put_scanner_settings(), put_security_settings(), run_diagnostics(), repair(), invalidate(), _int(), SettingsError (+2 more)

### Community 160 - "eval/run.py"
Cohesion: 0.22
Nodes (6): evaluate(), model_predict(), load_dataset(), main(), run(), test_evaluate_turns_predictor_errors_into_misses()

### Community 161 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

### Community 162 - "coverage_warning"
Cohesion: 0.23
Nodes (8): coverage_warning(), _declares_packages(), installed_part(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 163 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 164 - "scanners.py"
Cohesion: 0.33
Nodes (8): database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), redact(), _with_diagnostics()

### Community 165 - "build_command"
Cohesion: 0.22
Nodes (6): build_command(), free_port(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 166 - "AssetCity.tsx"
Cohesion: 0.36
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, band(), shade()

### Community 168 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 169 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 170 - "time"
Cohesion: 0.38
Nodes (3): detect(), get_cached(), set_cached()

### Community 171 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 172 - "default_folder"
Cohesion: 0.40
Nodes (3): default_folder(), home(), clean()

### Community 173 - "nim"
Cohesion: 0.50
Nodes (3): nim(), fake_get(), fake_post()

### Community 175 - "app/__init__.py"
Cohesion: 0.06
Nodes (26): build_component_report(), summary(), start(), Config, _vista_home(), create_app(), handle_404(), serve_spa() (+18 more)

### Community 176 - "Assets.tsx"
Cohesion: 0.09
Nodes (46): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan() (+38 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `Button`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.334) - this node is a cross-community bridge._
- **Are the 68 inferred relationships involving `Finding` (e.g. with `analyze_finding()` and `propose_remediation()`) actually correct?**
  _`Finding` has 68 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09225589225589226 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Remediation.tsx`, `intel.py`, `Scans.tsx`?**
  _High betweenness centrality (0.331) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06462585034013606 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`, `os`, `app/__init__.py`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._