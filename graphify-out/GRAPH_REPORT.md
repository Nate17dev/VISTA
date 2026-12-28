# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 367 files · ~346,406 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4634 nodes · 13402 edges · 200 communities (172 shown, 28 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 519 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bffb9932`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- Vulnerabilities.tsx
- Recon.tsx
- Event
- test_coverage.py
- test_process.py
- nuclei.py
- test_soft404.py
- Remediation.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Scans.tsx
- with
- fixes.py
- lucide-react
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- analyze
- types.ts
- nim_client.py
- useSession
- post
- scans.py
- wait_for_scan
- test_nuclei.py
- adapter.ts
- jobs.py
- App.tsx
- nuclei.py
- Reports.tsx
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
- security.py
- test_threats.py
- test_coverage.py
- test_recon.py
- opinions.ts
- test_kev.py
- ScanningView.tsx
- generate.py
- build
- recon.mjs
- test_decisions.py
- devDependencies
- test_correlate.py
- mock/recon.ts
- ReportSchedule
- scheduling.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- coverage.ts
- ThreatGlobe.tsx
- journey.mjs
- app/decisions.py
- test_epss.py
- scripts
- json
- test_notify.py
- api/recon.py
- models.py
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
- main.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- VulnerabilityDetails.tsx
- build_plan
- migrations.py
- VISTA — Environment Report
- query.ts
- test_trivy.py
- Redactor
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
- classification_report
- Analyst.tsx
- pdf.py
- build_command
- prepare
- registry.py
- harness.py
- scanning/recon.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- ScanSchedule
- utcnow
- simulate.ts
- test_assets.py
- parse_target
- InvalidTarget
- test_logins.py
- coverage_warning
- test_zap.py
- AssetGalaxy.tsx
- test_pdf_scanner.py
- utcnow
- VISTA-Review-Runbook.md
- VistaRequest
- shutil
- ReasoningLayers.tsx
- make-cases.ts
- folders.py
- time
- Tools.tsx
- start_template_update
- options.py
- _job_spec
- findings.ts
- targets.py
- pytest
- update
- AttackScenario.tsx
- test_discovery.py
- CiaTriangleGauge.tsx
- put_scanner_settings
- test_api.py
- Assets.tsx
- pdf.py
- package.json
- prepare
- test_coverage_alerts.py
- pdf-scanner.mjs
- test_eval_harness.py
- Finding
- Severity
- Badge.tsx
- coverage_alerts.py
- backend-client.test.ts
- main.tsx
- options.py
- attack-paths.test.ts
- re
- nsis
- RangeRefused
- VISTA — Architecture
- vite
- ErrorBoundary
- api-contract.test.ts
- log_tail

## God Nodes (most connected - your core abstractions)
1. `cn()` - 193 edges
2. `Scan` - 97 edges
3. `Finding` - 89 edges
4. `wait_for_scan()` - 89 edges
5. `react` - 88 edges
6. `start_scan()` - 87 edges
7. `useSession()` - 81 edges
8. `_execute()` - 67 edges
9. `errorMessage()` - 66 edges
10. `record()` - 62 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/service.py -> backend/app/__init__.py`

## Communities (200 total, 28 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (51): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+43 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.10
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "Vulnerabilities.tsx"
Cohesion: 0.08
Nodes (56): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+48 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.14
Nodes (28): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort(), isWebPort() (+20 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): list_events(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+8 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.09
Nodes (27): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), evaluate(), for_assets() (+19 more)

### Community 6 - "test_process.py"
Cohesion: 0.15
Nodes (15): forget(), detect_all(), detect_tool(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading(), test_cancel_from_another_thread() (+7 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.12
Nodes (16): check(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding(), site() (+8 more)

### Community 9 - "Remediation.tsx"
Cohesion: 0.15
Nodes (26): formatDateTime(), lastDay(), ChangeRisk(), Dialog, FUNNEL_TONE, OUTCOME_DOT, OutcomeDot(), PlanBody() (+18 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.19
Nodes (15): SEVERITY_BASE, cookie, f(), pick(), scans, xss, xss2, asset() (+7 more)

### Community 13 - "Scans.tsx"
Cohesion: 0.05
Nodes (88): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useAdaptivePoll(), useAssets() (+80 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.12
Nodes (22): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+14 more)

### Community 16 - "lucide-react"
Cohesion: 0.07
Nodes (51): lucide-react, CommandPalette(), Kbd(), Result, useActivity(), useThreats(), at(), EXTRA_NAV (+43 more)

### Community 17 - "record"
Cohesion: 0.10
Nodes (23): _texts(), validate_plan(), RemediationPlan, propose_remediation(), approve(), _confirmed(), _current_for(), export() (+15 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (34): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+26 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (33): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_BUDGET_MS, downloadPdfExport(), downloadRemediation() (+25 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.14
Nodes (21): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+13 more)

### Community 21 - "analyze"
Cohesion: 0.12
Nodes (19): analyze(), _Budget, _decode_name(), _describe_attachment(), _finding(), _inflate(), NotAPdf, _Obj (+11 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (63): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+55 more)

### Community 23 - "nim_client.py"
Cohesion: 0.09
Nodes (22): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), chat_system_prompt() (+14 more)

### Community 24 - "useSession"
Cohesion: 0.07
Nodes (92): useScanSchedules(), useSecuritySettings(), useSession(), errorMessage(), isOffline(), paths, invalidate(), AssetRow() (+84 more)

### Community 25 - "post"
Cohesion: 0.15
Nodes (19): import_assets(), _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status() (+11 more)

### Community 26 - "scans.py"
Cohesion: 0.17
Nodes (9): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan() (+1 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.07
Nodes (36): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_signed_out_zap_scan_has_no_login(), test_scans_are_compared_only_with_the_same_login() (+28 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 29 - "adapter.ts"
Cohesion: 0.06
Nodes (46): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+38 more)

### Community 30 - "jobs.py"
Cohesion: 0.08
Nodes (24): database_info(), ScanJob, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), create_session(), _execute() (+16 more)

### Community 31 - "App.tsx"
Cohesion: 0.10
Nodes (30): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+22 more)

### Community 32 - "nuclei.py"
Cohesion: 0.13
Nodes (24): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+16 more)

### Community 33 - "Reports.tsx"
Cohesion: 0.14
Nodes (23): useReportSchedules(), useScanFindings(), DemoNote(), SeverityDonut(), Actions, DeckView(), DEFAULT_OPTIONS, Fig() (+15 more)

### Community 34 - "intel.py"
Cohesion: 0.10
Nodes (25): get_threats(), put_settings(), _view(), IntelUpdate, auto_update(), clamav_db_dir(), clamav_home(), clamav_signatures() (+17 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.07
Nodes (35): ToolHealthCheck, detections(), matching(), parse(), _ps_date(), _dir_status(), effective_state(), environment() (+27 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "test_reports.py"
Cohesion: 0.20
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents(), test_options_are_recorded_in_the_audit_log() (+6 more)

### Community 38 - "ServiceOrbit.tsx"
Cohesion: 0.09
Nodes (27): SessionState, TitleBar(), WindowButton(), COLOR, Legend(), opsNode(), OrbitNode, POS (+19 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (25): _actor(), get_settings(), put_settings(), test(), blind_spots(), _body(), deliver(), DeliveryError (+17 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "security.py"
Cohesion: 0.29
Nodes (3): token_is_valid(), register_socket_events(), handle_connect()

### Community 45 - "test_threats.py"
Cohesion: 0.12
Nodes (26): ThreatSeen, worker(), fetch(), FetchError, write(), check(), _naive(), recent() (+18 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.18
Nodes (28): area(), job(), nmap(), report(), test_a_clean_recent_scan_is_checked(), test_a_failed_or_stale_scan_does_not_count_for_a_port(), test_a_narrower_rescan_does_not_hide_a_fuller_recent_one(), test_a_newer_failure_does_not_erase_an_older_result_but_is_said() (+20 more)

### Community 47 - "test_recon.py"
Cohesion: 0.22
Nodes (24): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+16 more)

### Community 48 - "opinions.ts"
Cohesion: 0.23
Nodes (12): band(), Difference, differences(), EngineInfo, enginesOf(), opinionsOf(), shownOpinion(), AIConfig (+4 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (31): get_kev_status(), is_running(), start_kev_update(), home(), invalidate(), _load(), lookup(), matches() (+23 more)

### Community 50 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (47): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+39 more)

### Community 51 - "generate.py"
Cohesion: 0.14
Nodes (15): decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id() (+7 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "recon.mjs"
Cohesion: 0.09
Nodes (18): api, VistaBridge, playwright-core@^1.63.0, electron, playwright-core, errors, HOME, OUT (+10 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.22
Nodes (19): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+11 more)

### Community 55 - "devDependencies"
Cohesion: 0.08
Nodes (25): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, electron@^45.8.2, framer-motion@^11.18.2, lucide-react@^0.446.0, prettier@^3.9.8, react@^18.3.1 (+17 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.13
Nodes (19): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+11 more)

### Community 59 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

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
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 64 - "coverage.ts"
Cohesion: 0.12
Nodes (19): COULD_HIDE, fixAll(), fixFor(), missing(), PRESET_KEYS, presetFrom(), scanLink(), ScanPreset (+11 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.11
Nodes (27): for_scan(), _paths(), _titles(), after_scan(), _alert(), attach(), current(), decide() (+19 more)

### Community 68 - "test_epss.py"
Cohesion: 0.08
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (36): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once() (+28 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "api/recon.py"
Cohesion: 0.19
Nodes (14): _apply_authorization(), set_authorization(), set_details(), _text(), create_range(), get_range(), get_sweep(), _lab() (+6 more)

### Community 73 - "models.py"
Cohesion: 0.04
Nodes (25): build_component_report(), summary(), logs(), redact(), tools_health(), _upsert_tool_status(), Config, _vista_home() (+17 more)

### Community 74 - "findings.py"
Cohesion: 0.12
Nodes (17): _answer(), _chosen(), decide(), withdraw(), BadQuery, begin_verification(), _csv_param(), get_finding() (+9 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 77 - "_iso"
Cohesion: 0.12
Nodes (3): _duration(), _iso(), _json_list()

### Community 78 - "discovery.py"
Cohesion: 0.08
Nodes (22): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+14 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "surface.ts"
Cohesion: 0.23
Nodes (11): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+3 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.30
Nodes (14): parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows(), latency(), LETTER (+6 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "cn"
Cohesion: 0.05
Nodes (66): framer-motion, react, react-dom, PipelineHero(), STAGES, ScanPipeline(), STATE_STYLE, StateIcon() (+58 more)

### Community 85 - "main.ts"
Cohesion: 0.14
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ops/verify.py"
Cohesion: 0.09
Nodes (25): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+17 more)

### Community 89 - "VulnerabilityDetails.tsx"
Cohesion: 0.06
Nodes (37): useAnalysis(), useFinding(), useFindingRemediation(), dayFromNow(), DecisionButtons(), DecisionCard(), DecisionDialog(), END (+29 more)

### Community 90 - "build_plan"
Cohesion: 0.10
Nodes (20): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+12 more)

### Community 91 - "migrations.py"
Cohesion: 0.14
Nodes (14): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+6 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "query.ts"
Cohesion: 0.11
Nodes (21): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+13 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.09
Nodes (32): OptionError, parse_options(), parse_report(), sent(), sent(), project(), report(), _scan() (+24 more)

### Community 95 - "Redactor"
Cohesion: 0.17
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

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
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.10
Nodes (18): Scan, alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary(), _alert_new_findings() (+10 more)

### Community 105 - "ScanJob"
Cohesion: 0.10
Nodes (22): check(), build_command(), exposure_findings(), parse_ports(), unresponsive_hosts(), ToolFailed, build_command(), process_env() (+14 more)

### Community 111 - "builder.py"
Cohesion: 0.08
Nodes (21): sentences(), last_day(), Diagnosis, build(), _count(), _coverage(), _cvss_band(), _decision() (+13 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.19
Nodes (12): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), _pause(), permission_problem(), record_missed() (+4 more)

### Community 113 - "surface.ts"
Cohesion: 0.17
Nodes (14): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+6 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.13
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+9 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.15
Nodes (16): api_key(), engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), provider_info() (+8 more)

### Community 118 - "classification_report"
Cohesion: 0.12
Nodes (15): model_predict(), classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), load_dataset(), main() (+7 more)

### Community 119 - "Analyst.tsx"
Cohesion: 0.16
Nodes (23): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), AiProviderName(), useAiProviderLabel(), inline() (+15 more)

### Community 120 - "pdf.py"
Cohesion: 0.27
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "build_command"
Cohesion: 0.22
Nodes (6): build_command(), free_port(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 122 - "prepare"
Cohesion: 0.13
Nodes (13): FolderTarget, prepare(), API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design (+5 more)

### Community 123 - "registry.py"
Cohesion: 0.09
Nodes (37): _bash_extra(), browser_version(), _check(), _clean(), detect_all(), detect_bash(), detect_java(), detect_nmap() (+29 more)

### Community 124 - "harness.py"
Cohesion: 0.13
Nodes (9): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list(), severity_band() (+1 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.18
Nodes (18): cancel_sweep(), ReconSweep, cancel(), create(), current_view(), discovered(), _end(), _fail() (+10 more)

### Community 126 - "Finding"
Cohesion: 0.26
Nodes (10): AttackPath, Condition, meets(), PathStep, Rule, shows(), NextFix, PathChange (+2 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.13
Nodes (17): analyze_finding(), AIAnalysis, _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up() (+9 more)

### Community 129 - "ScanSchedule"
Cohesion: 0.20
Nodes (13): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+5 more)

### Community 130 - "utcnow"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 131 - "simulate.ts"
Cohesion: 0.29
Nodes (18): findAttackPaths(), bestNext(), pathChanges(), isReal(), compare(), deductions(), fixesToClear(), fixKey() (+10 more)

### Community 132 - "test_assets.py"
Cohesion: 0.16
Nodes (12): get_asset(), list_assets(), Asset, ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing() (+4 more)

### Community 133 - "parse_target"
Cohesion: 0.23
Nodes (15): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 134 - "InvalidTarget"
Cohesion: 0.29
Nodes (4): run_tool(), ScanCancelled, test_runner_refuses_an_unnormalized_target(), test_strict_mode_raises_where_a_scan_would_carry_on()

### Community 135 - "test_logins.py"
Cohesion: 0.04
Nodes (37): list_logins(), on_stderr(), allowed(), clean_leftovers(), for_target(), get(), Login, LoginError (+29 more)

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "test_zap.py"
Cohesion: 0.11
Nodes (20): _fake_browsers(), test_ajax_availability_that_changes_before_the_run_fails_the_job_without_traffic(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_firefox_drivers_need_no_version_match(), test_invalid_options() (+12 more)

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.16
Nodes (14): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+6 more)

### Community 139 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 140 - "utcnow"
Cohesion: 0.14
Nodes (16): configure_logging(), utcnow(), mark_interrupted(), start(), loop(), start_monitor(), loop(), start_verify() (+8 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "shutil"
Cohesion: 0.14
Nodes (17): bash_candidates(), _browser_paths(), _bundled_driver(), detect_ajax(), _env_path(), _existing(), _home(), _is_git_perl() (+9 more)

### Community 144 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 148 - "folders.py"
Cohesion: 0.15
Nodes (15): create_asset(), canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), _protected() (+7 more)

### Community 149 - "time"
Cohesion: 0.12
Nodes (16): get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), _with_diagnostics(), repair(), _quarantine_folders(), invalidate() (+8 more)

### Community 150 - "Tools.tsx"
Cohesion: 0.13
Nodes (18): useDatabase(), useLogs(), CommandConsole(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator() (+10 more)

### Community 151 - "start_template_update"
Cohesion: 0.10
Nodes (20): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+12 more)

### Community 152 - "options.py"
Cohesion: 0.14
Nodes (12): download_report(), _format(), generate_report(), _path(), report_exported(), _cell(), to_csv(), build_report() (+4 more)

### Community 153 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 154 - "findings.ts"
Cohesion: 0.18
Nodes (18): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+10 more)

### Community 155 - "targets.py"
Cohesion: 0.15
Nodes (10): _lab_target(), _allowed_by_lab(), _internal(), _port(), resolve(), ensure_safe_argument(), InvalidTarget, normalize_target() (+2 more)

### Community 156 - "pytest"
Cohesion: 0.16
Nodes (11): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns() (+3 more)

### Community 157 - "update"
Cohesion: 0.10
Nodes (10): _now(), _file(), update(), _write(), fake_scanners(), FakeScanners, fake_nmap(), FakeNmap (+2 more)

### Community 158 - "AttackScenario.tsx"
Cohesion: 0.39
Nodes (7): AttackScenario(), firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt()

### Community 159 - "test_discovery.py"
Cohesion: 0.15
Nodes (10): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found() (+2 more)

### Community 160 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 173 - "put_scanner_settings"
Cohesion: 0.23
Nodes (8): _actor(), put_scanner_settings(), put_security_settings(), run_diagnostics(), _int(), SettingsError, validate_defaults(), test_lab_target_settings_are_validated()

### Community 176 - "Assets.tsx"
Cohesion: 0.16
Nodes (25): AssetCity(), iso(), Placed, Plate, pts(), groupOf(), band(), shade() (+17 more)

### Community 177 - "pdf.py"
Cohesion: 0.14
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 178 - "package.json"
Cohesion: 0.10
Nodes (20): allowScripts, esbuild@0.28.2, author, email, name, description, cross-env@^7.0.3, electron-builder@^26.18.0 (+12 more)

### Community 179 - "prepare"
Cohesion: 0.13
Nodes (14): check_range(), excluded(), parse_cidr(), parse_options(), policy(), prepare(), get(), test_internal_range_needs_a_covering_lab_target() (+6 more)

### Community 180 - "test_coverage_alerts.py"
Cohesion: 0.37
Nodes (16): asset(), check(), scanned(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived(), test_a_scan_that_covers_less_is_reported() (+8 more)

### Community 181 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (11): dir, errors, failed, fixtures, HOME, OUT, realErrors, results (+3 more)

### Community 182 - "test_eval_harness.py"
Cohesion: 0.18
Nodes (11): build_finding(), evaluate(), predicted_band(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor() (+3 more)

### Community 183 - "Finding"
Cohesion: 0.17
Nodes (15): AssetModel, daysSince(), ENV_WEIGHT, ROLE_LABEL, roleOf(), Service, STALE_DAYS, subnetOf() (+7 more)

### Community 184 - "Severity"
Cohesion: 0.16
Nodes (15): ASSET_HEX, AssetSlice, DonutTooltip(), SeveritySlice, Severity, LogLine, ActiveDot(), AXIS (+7 more)

### Community 185 - "Badge.tsx"
Cohesion: 0.12
Nodes (16): CvssSource, RemediationOutcome, ScanStatus, CvssChip(), JOB_STATUS, JobStatusBadge(), OUTCOME, SCAN_STATUS (+8 more)

### Community 186 - "coverage_alerts.py"
Cohesion: 0.26
Nodes (6): CoverageSeen, after_scan(), _changes(), check(), _load(), _snapshot()

### Community 187 - "backend-client.test.ts"
Cohesion: 0.22
Nodes (10): connectTimeout(), multipartPdf(), parseJson(), REFUSED_ATTEMPTS, requestLocal(), retryable(), uploadPdf(), close() (+2 more)

### Community 188 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 189 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 190 - "attack-paths.test.ts"
Cohesion: 0.22
Nodes (10): bestSingleFix(), RULES, simulateLink(), AttackPathsPage(), PathCard(), Step(), cookie, f() (+2 more)

### Community 191 - "re"
Cohesion: 0.25
Nodes (3): _classify_url(), _literal_string(), _string_after()

### Community 192 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 194 - "VISTA — Architecture"
Cohesion: 0.33
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 195 - "vite"
Cohesion: 0.40
Nodes (4): vite@^8.4.6, @vitejs/plugin-react@^6.4.0, vite, @vitejs/plugin-react

### Community 197 - "api-contract.test.ts"
Cohesion: 0.40
Nodes (3): Call, calls, reply

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `useSession`, `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.346) - this node is a cross-community bridge._
- **Are the 40 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 40 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08709273182957393 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `Remediation.tsx`, `intel.py`, `Scans.tsx`, `Tools.tsx`?**
  _High betweenness centrality (0.346) - this node is a cross-community bridge._
- **Are the 45 inferred relationships involving `Finding` (e.g. with `analyze_finding()` and `propose_remediation()`) actually correct?**
  _`Finding` has 45 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10098522167487685 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `post`, `test_vaoc.py`, `utcnow`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._