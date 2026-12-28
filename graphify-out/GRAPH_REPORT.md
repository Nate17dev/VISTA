# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 356 files · ~333,534 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4435 nodes · 12756 edges · 172 communities (147 shown, 25 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 450 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4b1a64a5`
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
- cn
- VISTA — Security model
- steps
- findings.ts
- Button
- with
- fixes.py
- Sidebar.tsx
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- nim_client.py
- useSession
- post
- scanning/settings.py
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
- Assets.tsx
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- Coverage.tsx
- folders.py
- os
- test_recon.py
- Analyst.tsx
- threading
- ScanningView.tsx
- generate.py
- build
- ui-ai-shots.mjs
- ai/service.py
- package.json
- test_correlate.py
- targets.py
- ReportSchedule
- scheduling.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- session.tsx
- ThreatGlobe.tsx
- journey.mjs
- Reports.tsx
- test_epss.py
- scripts
- json
- test_notify.py
- cli.py
- conftest.py
- test_coverage.py
- compilerOptions
- test_report_schedules.py
- api/recon.py
- LaunchScan.tsx
- Test results (actual, this session)
- vaoc.mjs
- parse_report
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- app/__init__.py
- ref_node_fs
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- Scans.tsx
- tools.py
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
- scanning/verify.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- surface.ts
- parse_stats
- test_cvss_activity.py
- ai/settings.py
- VISTA — Frontend Integration Map
- scanning/verify.py
- pdf.py
- build_command
- ErrorBoundary
- registry.py
- test_eval_harness.py
- scanning/recon.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- models.py
- The pipeline in code
- threading
- findings.py
- prepare
- test_discovery.py
- coverage_warning
- zap.py
- AssetGalaxy.tsx
- fetch
- fetch
- VISTA-Review-Runbook.md
- VistaRequest
- prepare
- ReasoningLayers.tsx
- make-cases.ts
- test_cvss_activity.py
- scanners.py
- scans.py
- start_template_update
- options.py
- VISTA — Setup, configuration and troubleshooting
- UI Implementation Matrix
- VISTA
- VISTA — Backend API
- AttackScenario.tsx
- CiaTriangleGauge.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 186 edges
2. `wait_for_scan()` - 89 edges
3. `start_scan()` - 87 edges
4. `react` - 86 edges
5. `Scan` - 80 edges
6. `useSession()` - 76 edges
7. `Button` - 69 edges
8. `_execute()` - 67 edges
9. `Finding` - 66 edges
10. `SkeletonRows()` - 62 edges

## Surprising Connections (you probably didn't know these)
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`

## Communities (172 total, 25 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (51): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+43 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.11
Nodes (9): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), test_model_family_matching(), test_ollama_status_never_raises_when_unreachable() (+1 more)

### Community 2 - "Vulnerabilities.tsx"
Cohesion: 0.07
Nodes (59): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+51 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (37): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block (+29 more)

### Community 4 - "Event"
Cohesion: 0.07
Nodes (19): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), finding(), no_verification_thread(), plan() (+11 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.06
Nodes (47): list_coverage(), CoverageSeen, _add_gap(), _changes(), check(), _load(), _snapshot(), _apply_ports() (+39 more)

### Community 6 - "process.py"
Cohesion: 0.07
Nodes (28): active_keys(), forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), run() (+20 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "cn"
Cohesion: 0.04
Nodes (99): lucide-react, react, react-dom, useFindingRemediation(), ActivityTimeline(), eventLink(), KIND_ICON, tone() (+91 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "findings.ts"
Cohesion: 0.07
Nodes (41): AssetModel, ChamberTarget, compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches() (+33 more)

### Community 13 - "Button"
Cohesion: 0.10
Nodes (64): CommandConsole(), HudFrame(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator(), StatusTone (+56 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.08
Nodes (31): _confirmed(), _deductions(), group(), is_open(), _issue(), _key(), remaining(), security_score() (+23 more)

### Community 16 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (54): Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd(), Result, isActiveScan() (+46 more)

### Community 17 - "record"
Cohesion: 0.10
Nodes (20): begin_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation() (+12 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (31): nikto_output_formats(), nikto_script_in(), perl_env(), cfg(), _checkout(), fake_probe(), probe(), _reset_template_update() (+23 more)

### Community 19 - "backend.ts"
Cohesion: 0.06
Nodes (51): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+43 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.19
Nodes (15): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), _report(), test_bad_threshold_rejected(), test_cli_export_rejects_bad_format() (+7 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (54): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+46 more)

### Community 22 - "types.ts"
Cohesion: 0.04
Nodes (73): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+65 more)

### Community 23 - "nim_client.py"
Cohesion: 0.09
Nodes (17): AIError, available_models(), chat(), _pick_fallback_model(), _raise_for_status(), _unreachable(), test_connection(), _ai_error() (+9 more)

### Community 24 - "useSession"
Cohesion: 0.11
Nodes (58): useDatabase(), useSecuritySettings(), useSession(), SeverityStrip(), api, errorMessage(), bridge(), invalidate() (+50 more)

### Community 25 - "post"
Cohesion: 0.16
Nodes (17): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+9 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.11
Nodes (16): _file(), _int(), _lab_target(), SettingsError, validate_defaults(), _write(), _allowed_by_lab(), _internal() (+8 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.07
Nodes (39): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan() (+31 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (35): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+27 more)

### Community 29 - "adapter.ts"
Cohesion: 0.06
Nodes (46): activity, aiUnavailable(), DEMO_AREAS, demoCoverage(), demoRequest(), findings, jobsFor(), notFound() (+38 more)

### Community 30 - "jobs.py"
Cohesion: 0.05
Nodes (33): cancel_job(), cancel_scan(), assess(), after_scan(), generate_diagnosis(), _acquire(), cancel_job(), cancel_session() (+25 more)

### Community 31 - "App.tsx"
Cohesion: 0.10
Nodes (32): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+24 more)

### Community 32 - "nuclei.py"
Cohesion: 0.14
Nodes (23): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+15 more)

### Community 33 - "format.ts"
Cohesion: 0.09
Nodes (41): framer-motion, react-router-dom, recharts, SecurityScore(), TONE, ASSET_HEX, AssetSlice, DonutTooltip() (+33 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (21): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time(), parse_cvd_header() (+13 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (24): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+16 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (23): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+15 more)

### Community 37 - "test_reports.py"
Cohesion: 0.18
Nodes (14): generate(), generate_with(), scan(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+6 more)

### Community 38 - "Assets.tsx"
Cohesion: 0.10
Nodes (34): AssetCity(), iso(), Placed, Plate, pts(), groupOf(), band(), DemoNote() (+26 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (22): _actor(), get_settings(), put_settings(), test(), blind_spots(), _body(), deliver(), DeliveryError (+14 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "Coverage.tsx"
Cohesion: 0.12
Nodes (29): COULD_HIDE, COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot(), missing() (+21 more)

### Community 45 - "folders.py"
Cohesion: 0.14
Nodes (15): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), _protected() (+7 more)

### Community 46 - "os"
Cohesion: 0.11
Nodes (19): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+11 more)

### Community 47 - "test_recon.py"
Cohesion: 0.15
Nodes (27): parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+19 more)

### Community 48 - "Analyst.tsx"
Cohesion: 0.12
Nodes (25): inline(), RichText(), band(), Difference, differences(), EngineInfo, enginesOf(), opinionsOf() (+17 more)

### Community 49 - "threading"
Cohesion: 0.12
Nodes (27): is_running(), home(), invalidate(), _load(), lookup(), matches(), parse(), path() (+19 more)

### Community 50 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (57): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+49 more)

### Community 51 - "generate.py"
Cohesion: 0.13
Nodes (14): to_json(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id() (+6 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (28): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, electron, playwright-core, dir, errors (+20 more)

### Community 54 - "ai/service.py"
Cohesion: 0.10
Nodes (16): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+8 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (57): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+49 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "targets.py"
Cohesion: 0.23
Nodes (15): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.14
Nodes (18): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+10 more)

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
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "session.tsx"
Cohesion: 0.10
Nodes (26): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+18 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Reports.tsx"
Cohesion: 0.13
Nodes (22): isFinishedScan(), ActivityEvent, REPORT_SECTIONS, ReportOptions, ReportSection, Actions, DeckView(), DEFAULT_OPTIONS (+14 more)

### Community 68 - "test_epss.py"
Cohesion: 0.11
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (35): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post() (+27 more)

### Community 71 - "test_notify.py"
Cohesion: 0.15
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "cli.py"
Cohesion: 0.21
Nodes (9): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts(), build_report(), render() (+1 more)

### Community 73 - "conftest.py"
Cohesion: 0.07
Nodes (11): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+3 more)

### Community 74 - "test_coverage.py"
Cohesion: 0.19
Nodes (27): area(), job(), nmap(), report(), test_a_clean_recent_scan_is_checked(), test_a_failed_or_stale_scan_does_not_count_for_a_port(), test_a_narrower_rescan_does_not_hide_a_fuller_recent_one(), test_a_newer_failure_does_not_erase_an_older_result_but_is_said() (+19 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_report_schedules.py"
Cohesion: 0.15
Nodes (16): is_due(), latest_slot(), run_due(), start(), loop(), created_at(), local(), make() (+8 more)

### Community 77 - "api/recon.py"
Cohesion: 0.11
Nodes (21): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+13 more)

### Community 78 - "LaunchScan.tsx"
Cohesion: 0.12
Nodes (11): ScanPreset, urlOnHost(), ScannerName, ScanSchedule, ScheduleCadence, LaunchMode, NUCLEI_SEVERITIES, originOf() (+3 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "parse_report"
Cohesion: 0.19
Nodes (13): parse_report(), sent(), project(), report(), test_empty_report_shapes_are_clean(), test_no_fix_and_advisories_without_a_cve(), test_parse_a_vulnerability(), test_same_issue_keeps_its_identity_across_versions_but_not_across_files_or_projects() (+5 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (16): firstWords(), scenarioSteps(), parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+8 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "app/__init__.py"
Cohesion: 0.11
Nodes (12): list_events(), build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa(), require_api_token() (+4 more)

### Community 85 - "ref_node_fs"
Cohesion: 0.17
Nodes (12): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+4 more)

### Community 86 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.10
Nodes (38): useActivity(), useAdaptivePoll(), useAnalysis(), useCoverage(), useFinding(), useFindings(), useLogs(), useNotificationSettings() (+30 more)

### Community 90 - "tools.py"
Cohesion: 0.19
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 91 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.15
Nodes (17): OptionError, parse_options(), _scan(), _submit(), test_a_folder_scan_can_be_scheduled(), test_a_missing_folder_is_reported(), test_a_project_with_nothing_to_read_is_flagged_not_called_clean(), test_an_unauthorized_folder_is_not_scanned() (+9 more)

### Community 95 - "Redactor"
Cohesion: 0.16
Nodes (7): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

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
Cohesion: 0.07
Nodes (22): Scan, alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary(), _alert_new_findings() (+14 more)

### Community 105 - "scanning/verify.py"
Cohesion: 0.12
Nodes (25): _run_verification(), database_info(), Diagnosis, Finding, ScanJob, build_command(), exposure_findings(), parse_ports() (+17 more)

### Community 111 - "builder.py"
Cohesion: 0.13
Nodes (11): build(), _cell(), _count(), _coverage(), _cvss_band(), executive_summary(), timeline(), to_csv() (+3 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.11
Nodes (27): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+19 more)

### Community 113 - "surface.ts"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.14
Nodes (13): base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of(), test_asset_and_scan_actions_are_audited() (+5 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.16
Nodes (17): ensure_available(), api_key(), engines(), _env_defaults(), for_engine(), key_status(), load(), _number() (+9 more)

### Community 118 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 119 - "scanning/verify.py"
Cohesion: 0.05
Nodes (31): list_logins(), check(), for_target(), get(), Login, LoginError, _names(), public_view() (+23 more)

### Community 120 - "pdf.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "build_command"
Cohesion: 0.22
Nodes (6): build_command(), free_port(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 123 - "registry.py"
Cohesion: 0.07
Nodes (57): put_scanner_settings(), bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean() (+49 more)

### Community 124 - "test_eval_harness.py"
Cohesion: 0.08
Nodes (28): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+20 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.14
Nodes (21): cancel_sweep(), ReconSweep, utcnow(), cancel(), create(), discovered(), _end(), _fail() (+13 more)

### Community 126 - "Finding"
Cohesion: 0.08
Nodes (46): AttackPath, bestSingleFix(), Condition, findAttackPaths(), meets(), PathStep, Rule, RULES (+38 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.15
Nodes (15): AIAnalysis, _AnalysisFields, LocalAnalysis, analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up(), test_an_engine_that_is_off_is_refused(), test_both_down_says_so_for_each() (+7 more)

### Community 129 - "models.py"
Cohesion: 0.10
Nodes (12): _duration(), _iso(), _json_list(), ReconHost, _uuid(), _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing() (+4 more)

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "threading"
Cohesion: 0.20
Nodes (7): Config, _vista_home(), configure_logging(), start_monitor(), main(), pick_free_port(), resolve_static_folder()

### Community 132 - "findings.py"
Cohesion: 0.29
Nodes (8): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev()

### Community 133 - "prepare"
Cohesion: 0.09
Nodes (18): create_session(), _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls(), API (+10 more)

### Community 135 - "test_discovery.py"
Cohesion: 0.05
Nodes (35): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+27 more)

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "zap.py"
Cohesion: 0.07
Nodes (33): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+25 more)

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.11
Nodes (24): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+16 more)

### Community 139 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 140 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "prepare"
Cohesion: 0.10
Nodes (16): check_range(), excluded(), parse_cidr(), parse_options(), policy(), prepare(), RangeError, RangeRefused (+8 more)

### Community 144 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (8): cases, CWES, { id: _id, ...defaults }, one(), paths, pick(), some(), TAGS

### Community 148 - "test_cvss_activity.py"
Cohesion: 0.22
Nodes (8): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 149 - "scanners.py"
Cohesion: 0.14
Nodes (17): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_security_settings(), redact() (+9 more)

### Community 150 - "scans.py"
Cohesion: 0.23
Nodes (7): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan(), start()

### Community 151 - "start_template_update"
Cohesion: 0.10
Nodes (20): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+12 more)

### Community 152 - "options.py"
Cohesion: 0.13
Nodes (11): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), apply(), _flag() (+3 more)

### Community 153 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 154 - "UI Implementation Matrix"
Cohesion: 0.50
Nodes (3): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now

### Community 156 - "VISTA"
Cohesion: 0.25
Nodes (8): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart

### Community 157 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 158 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 160 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

## Knowledge Gaps
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `Button`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.372) - this node is a cross-community bridge._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08961038961038961 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `useSession`, `Scans.tsx`, `intel.py`?**
  _High betweenness centrality (0.371) - this node is a cross-community bridge._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `post`, `threading`, `test_vaoc.py`?**
  _High betweenness centrality (0.189) - this node is a cross-community bridge._
- **Should `Vulnerabilities.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0733162830349531 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11153846153846154 - nodes in this community are weakly interconnected._