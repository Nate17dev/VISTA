# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 363 files · ~343,119 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4568 nodes · 13152 edges · 177 communities (151 shown, 26 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 501 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fe3eed43`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- Vulnerabilities.tsx
- Recon.tsx
- Event
- test_coverage.py
- process.py
- nuclei.py
- test_soft404.py
- Remediation.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Scans.tsx
- with
- fixes.py
- Analyst.tsx
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- re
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
- format.ts
- intel.py
- test_vaoc.py
- test_testssl.py
- test_reports.py
- ServiceOrbit.tsx
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- test_coverage_alerts.py
- Activity.tsx
- test_verification.py
- app/__init__.py
- json
- os
- test_recon.py
- opinions.ts
- test_kev.py
- ScanningView.tsx
- generate.py
- build
- ui-ai-shots.mjs
- test_decisions.py
- package.json
- test_correlate.py
- mock/recon.ts
- ReportSchedule
- scheduling.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- adapter.ts
- ThreatGlobe.tsx
- journey.mjs
- app/decisions.py
- test_epss.py
- scripts
- json
- test_notify.py
- api/recon.py
- conftest.py
- findings.py
- compilerOptions
- test_report_schedules.py
- models.py
- discovery.py
- Test results (actual, this session)
- vaoc.mjs
- priority.ts
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- cn
- ref_node_fs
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
- test_logins.py
- pdf.py
- build_command
- prepare
- registry.py
- test_eval_harness.py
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
- scanning/logins.py
- coverage_warning
- test_zap.py
- AssetGalaxy.tsx
- lib/recon.ts
- logging
- VISTA-Review-Runbook.md
- VistaRequest
- tools.py
- ReasoningLayers.tsx
- make-cases.ts
- test_scan_delta.py
- scanners.py
- test_analysis.py
- start_template_update
- options.py
- _job_spec
- findings.ts
- targets.py
- upgrade
- FakeNmap
- AttackScenario.tsx
- _Site
- CiaTriangleGauge.tsx
- scanning/settings.py
- test_api.py
- AssetCity.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 191 edges
2. `Scan` - 93 edges
3. `wait_for_scan()` - 89 edges
4. `start_scan()` - 87 edges
5. `react` - 87 edges
6. `Finding` - 83 edges
7. `useSession()` - 79 edges
8. `_execute()` - 67 edges
9. `errorMessage()` - 64 edges
10. `record()` - 61 edges

## Surprising Connections (you probably didn't know these)
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/decisions.py -> backend/app/decisions.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/decisions.py -> backend/app/__init__.py`

## Communities (177 total, 26 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.05
Nodes (81): useCoverage(), CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside() (+73 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.09
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "Vulnerabilities.tsx"
Cohesion: 0.06
Nodes (74): DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge() (+66 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.10
Nodes (42): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), isDbPort() (+34 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (17): database_info(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged() (+9 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.06
Nodes (55): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), evaluate(), for_assets() (+47 more)

### Community 6 - "process.py"
Cohesion: 0.07
Nodes (27): without_secrets(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run(), get_cached() (+19 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Remediation.tsx"
Cohesion: 0.08
Nodes (38): CvssSource, RemediationOutcome, ScanStatus, ChangeRisk(), Dialog, FUNNEL_TONE, OUTCOME_DOT, OutcomeDot() (+30 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.15
Nodes (17): demoCounts, SCORE_WEIGHT, urlOnHost(), Call, calls, reply, accepted(), decision() (+9 more)

### Community 13 - "Scans.tsx"
Cohesion: 0.07
Nodes (62): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useAdaptivePoll() (+54 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.11
Nodes (24): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+16 more)

### Community 16 - "Analyst.tsx"
Cohesion: 0.07
Nodes (52): lucide-react, Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), at(), BadgeKey (+44 more)

### Community 17 - "record"
Cohesion: 0.11
Nodes (19): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (38): detect_nikto(), detect_nuclei(), detect_perl(), nikto_output_formats(), parse_nikto_version(), parse_perl_version(), perl_env(), validate_path() (+30 more)

### Community 19 - "backend.ts"
Cohesion: 0.06
Nodes (51): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+43 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.14
Nodes (21): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+13 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (59): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+51 more)

### Community 23 - "nim_client.py"
Cohesion: 0.10
Nodes (20): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), _unreachable() (+12 more)

### Community 24 - "useSession"
Cohesion: 0.07
Nodes (101): EASE, LoginScreen(), useSession(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator() (+93 more)

### Community 25 - "post"
Cohesion: 0.14
Nodes (20): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+12 more)

### Community 26 - "scans.py"
Cohesion: 0.14
Nodes (11): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan() (+3 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.06
Nodes (41): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss() (+33 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.09
Nodes (28): build_command(), NucleiOptions, OptionError, parse_options(), parse_output(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+20 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (31): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+23 more)

### Community 30 - "jobs.py"
Cohesion: 0.05
Nodes (36): generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute(), finalize_session(), FindingSink, _finish() (+28 more)

### Community 31 - "App.tsx"
Cohesion: 0.12
Nodes (26): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+18 more)

### Community 32 - "nuclei.py"
Cohesion: 0.12
Nodes (27): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+19 more)

### Community 33 - "format.ts"
Cohesion: 0.06
Nodes (69): react-router-dom, ACTIVITY_POLL_MS, isFinishedScan(), useActivity(), LEVEL_ICON, Notifications(), TopBar(), ActivityTimeline() (+61 more)

### Community 34 - "intel.py"
Cohesion: 0.15
Nodes (15): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+7 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (21): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+13 more)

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

### Community 41 - "test_coverage_alerts.py"
Cohesion: 0.07
Nodes (44): _actor(), put_settings(), test(), CoverageSeen, blind_spots(), _body(), deliver(), DeliveryError (+36 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (22): buildChains(), CausalityGraph(), chainName(), clockHM(), eventColor(), EventStatus, Lane, LANE_COLOR (+14 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "app/__init__.py"
Cohesion: 0.10
Nodes (13): list_events(), build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), active_keys() (+5 more)

### Community 45 - "json"
Cohesion: 0.15
Nodes (16): _texts(), validate_plan(), analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), analyze_finding(), _ask() (+8 more)

### Community 46 - "os"
Cohesion: 0.14
Nodes (17): ToolHealthCheck, _dir_status(), effective_state(), environment(), is_running(), latest(), _memory(), monitor_once() (+9 more)

### Community 47 - "test_recon.py"
Cohesion: 0.16
Nodes (30): parse_cidr(), parse_options(), parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep() (+22 more)

### Community 48 - "opinions.ts"
Cohesion: 0.27
Nodes (9): band(), Difference, differences(), EngineInfo, AIConfig, AIEngineId, Analysis, local (+1 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (54): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+46 more)

### Community 51 - "generate.py"
Cohesion: 0.12
Nodes (17): _cell(), to_csv(), decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings() (+9 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.22
Nodes (19): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+11 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.11
Nodes (22): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+14 more)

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
Cohesion: 0.14
Nodes (13): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept), 6. `Vulnerabilities.jpeg` — Vulnerabilities ("Terrain") (+5 more)

### Community 63 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 64 - "adapter.ts"
Cohesion: 0.16
Nodes (15): activity, aiUnavailable(), DEMO_AREAS, demoCoverage(), demoRequest(), findings, jobsFor(), notFound() (+7 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.13
Nodes (22): after_scan(), _alert(), attach(), current(), decide(), DecisionError, _end(), _end_of() (+14 more)

### Community 68 - "test_epss.py"
Cohesion: 0.09
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.05
Nodes (31): FakeResponse, nim(), fake_get(), fake_post(), test_chat_and_plans_say_when_the_local_model_answered(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+23 more)

### Community 71 - "test_notify.py"
Cohesion: 0.16
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "api/recon.py"
Cohesion: 0.17
Nodes (15): _apply_authorization(), set_authorization(), set_details(), _text(), create_range(), get_range(), get_sweep(), _lab() (+7 more)

### Community 73 - "conftest.py"
Cohesion: 0.09
Nodes (11): _vista_home(), _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings() (+3 more)

### Community 74 - "findings.py"
Cohesion: 0.15
Nodes (14): _answer(), _chosen(), decide(), withdraw(), BadQuery, _csv_param(), get_finding(), _like() (+6 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 77 - "models.py"
Cohesion: 0.10
Nodes (11): create_asset(), get_asset(), import_assets(), list_assets(), Asset, _duration(), _iso(), _json_list() (+3 more)

### Community 78 - "discovery.py"
Cohesion: 0.08
Nodes (21): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+13 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "priority.ts"
Cohesion: 0.12
Nodes (23): clamp(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor, KEV_DELTA (+15 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (16): firstWords(), scenarioSteps(), parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+8 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "cn"
Cohesion: 0.05
Nodes (57): framer-motion, react, react-dom, mulberry32(), NetworkField(), Node, PipelineHero(), STAGES (+49 more)

### Community 85 - "ref_node_fs"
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

### Community 89 - "VulnerabilityDetails.tsx"
Cohesion: 0.04
Nodes (45): useAnalysis(), useFinding(), useFindingRemediation(), dayFromNow(), DecisionButtons(), DecisionCard(), DecisionDialog(), END (+37 more)

### Community 90 - "build_plan"
Cohesion: 0.12
Nodes (13): ajax_job(), build_plan(), OptionError, origin(), outside(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+5 more)

### Community 91 - "migrations.py"
Cohesion: 0.17
Nodes (13): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress() (+5 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "query.ts"
Cohesion: 0.10
Nodes (23): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+15 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.06
Nodes (46): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), _protected() (+38 more)

### Community 95 - "Redactor"
Cohesion: 0.20
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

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
Cohesion: 0.10
Nodes (17): Finding, Scan, alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary() (+9 more)

### Community 105 - "ScanJob"
Cohesion: 0.15
Nodes (18): _run_verification(), ScanJob, ToolFailed, build_command(), process_env(), TrivyOptions, _available(), _login() (+10 more)

### Community 111 - "builder.py"
Cohesion: 0.11
Nodes (12): sentences(), last_day(), build(), _count(), _coverage(), _cvss_band(), _decision(), executive_summary() (+4 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.15
Nodes (15): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+7 more)

### Community 113 - "surface.ts"
Cohesion: 0.21
Nodes (11): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+3 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.09
Nodes (23): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+15 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.15
Nodes (14): engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), public_view(), save() (+6 more)

### Community 118 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 119 - "test_logins.py"
Cohesion: 0.13
Nodes (15): leftovers(), peek(), signed_in_scan(), site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result(), test_a_login_that_does_not_work_starts_no_scanner(), test_a_retest_signs_in_again_and_never_calls_a_lost_login_fixed() (+7 more)

### Community 120 - "pdf.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), free_port(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 122 - "prepare"
Cohesion: 0.12
Nodes (14): create_session(), prepare(), SubmissionError, API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission (+6 more)

### Community 123 - "registry.py"
Cohesion: 0.07
Nodes (47): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _clean(), detect_ajax(), detect_all() (+39 more)

### Community 124 - "test_eval_harness.py"
Cohesion: 0.08
Nodes (25): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+17 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.10
Nodes (27): cancel_sweep(), ReconSweep, cancel(), check_range(), create(), discovered(), _end(), excluded() (+19 more)

### Community 126 - "Finding"
Cohesion: 0.13
Nodes (20): AttackPath, bestSingleFix(), Condition, meets(), PathStep, Rule, RULES, shows() (+12 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.16
Nodes (14): AIAnalysis, _AnalysisFields, LocalAnalysis, analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up(), test_an_engine_that_is_off_is_refused(), test_both_down_says_so_for_each() (+6 more)

### Community 129 - "ScanSchedule"
Cohesion: 0.23
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 130 - "utcnow"
Cohesion: 0.16
Nodes (8): _upsert_tool_status(), utcnow(), mark_interrupted(), start_monitor(), loop(), progress_percent(), _Stage, test_progress_percent()

### Community 131 - "simulate.ts"
Cohesion: 0.18
Nodes (24): findAttackPaths(), bestNext(), pathChanges(), isReal(), Tier, compare(), deductions(), fixKey() (+16 more)

### Community 132 - "test_assets.py"
Cohesion: 0.20
Nodes (8): ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap(), test_owner_and_os_are_stored_and_edited()

### Community 133 - "parse_target"
Cohesion: 0.23
Nodes (15): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 134 - "InvalidTarget"
Cohesion: 0.18
Nodes (7): run_tool(), ScanCancelled, _port(), ensure_safe_argument(), InvalidTarget, test_runner_refuses_an_unnormalized_target(), test_strict_mode_raises_where_a_scan_would_carry_on()

### Community 135 - "scanning/logins.py"
Cohesion: 0.07
Nodes (21): on_stderr(), check(), clean_leftovers(), for_target(), get(), Login, LoginError, _names() (+13 more)

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "test_zap.py"
Cohesion: 0.09
Nodes (27): parse_options(), test_the_ajax_spider_is_refused_with_a_login(), _fake_browsers(), test_active_plan_adds_the_active_scan_with_its_limit(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_spider_follows_links_only_inside_the_target(), test_ajax_spider_is_off_by_default_and_validated(), test_ajax_uses_a_matching_driver_from_path() (+19 more)

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.11
Nodes (25): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+17 more)

### Community 139 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 140 - "logging"
Cohesion: 0.33
Nodes (5): Config, configure_logging(), main(), pick_free_port(), resolve_static_folder()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "tools.py"
Cohesion: 0.23
Nodes (4): tools_health(), status(), detect_all(), detect_tool()

### Community 144 - "ReasoningLayers.tsx"
Cohesion: 0.24
Nodes (11): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), easeOut() (+3 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.20
Nodes (12): fixesToClear(), { defaults, cases }, analyse(), cases, CWES, decided(), { id: _id, ...defaults }, one() (+4 more)

### Community 148 - "test_scan_delta.py"
Cohesion: 0.25
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 149 - "scanners.py"
Cohesion: 0.11
Nodes (24): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+16 more)

### Community 150 - "test_analysis.py"
Cohesion: 0.20
Nodes (10): Diagnosis, report(), scan(), add(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply() (+2 more)

### Community 151 - "start_template_update"
Cohesion: 0.10
Nodes (20): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+12 more)

### Community 152 - "options.py"
Cohesion: 0.12
Nodes (15): download_report(), _format(), generate_report(), _path(), report_exported(), build_report(), choices(), render() (+7 more)

### Community 153 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 154 - "findings.ts"
Cohesion: 0.21
Nodes (15): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+7 more)

### Community 155 - "targets.py"
Cohesion: 0.31
Nodes (3): _allowed_by_lab(), _internal(), resolve()

### Community 156 - "upgrade"
Cohesion: 0.25
Nodes (7): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 158 - "AttackScenario.tsx"
Cohesion: 0.43
Nodes (6): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt()

### Community 160 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 173 - "scanning/settings.py"
Cohesion: 0.22
Nodes (6): list_logins(), _int(), _lab_target(), SettingsError, validate_defaults(), test_lab_target_settings_are_validated()

### Community 176 - "AssetCity.tsx"
Cohesion: 0.36
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, band(), shade()

## Knowledge Gaps
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `useSession`, `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.378) - this node is a cross-community bridge._
- **Are the 39 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 39 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053750597228858096 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Scans.tsx`?**
  _High betweenness centrality (0.378) - this node is a cross-community bridge._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `post`, `test_vaoc.py`, `process.py`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Should `Vulnerabilities.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06183310533515732 - nodes in this community are weakly interconnected._