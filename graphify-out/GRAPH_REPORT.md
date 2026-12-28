# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 375 files · ~355,161 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4780 nodes · 13828 edges · 173 communities (148 shown, 25 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 482 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7840bcd2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- format.ts
- Recon.tsx
- Event
- time
- nuclei.py
- test_soft404.py
- peek
- VISTA — Security model
- steps
- console-logic.test.ts
- Scans.tsx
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
- test_zap.py
- test_scan_delta.py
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
- coverage.ts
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
- Dashboard.tsx
- tools.py
- discovery.py
- Test results (actual, this session)
- vaoc.mjs
- priority.ts
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- cn
- store.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- analysis/progress.py
- build_plan
- test_coverage.py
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
- Badge.tsx
- ai/settings.py
- test_discovery.py
- classification_report
- test_progress.py
- pdf.py
- _execute
- scans.py
- registry.py
- ai/service.py
- scanning/recon.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- Simulator.tsx
- pytest
- simulate.ts
- models.py
- targets.py
- scheduling.py
- scanning/logins.py
- scans.py
- test_api.py
- AssetGalaxy.tsx
- worker
- threading
- VISTA-Review-Runbook.md
- VistaRequest
- PriorityWheel.tsx
- ReasoningLayers.tsx
- make-cases.ts
- progress.ts
- os
- wipe
- start_template_update
- options.py
- api/coverage.py
- findings.ts
- scanning/settings.py
- conftest.py
- Assets.tsx
- test_coverage_alerts.py
- adapter.ts
- ErrorBoundary

## God Nodes (most connected - your core abstractions)
1. `cn()` - 197 edges
2. `Scan` - 89 edges
3. `wait_for_scan()` - 89 edges
4. `react` - 89 edges
5. `start_scan()` - 87 edges
6. `Finding` - 86 edges
7. `useSession()` - 81 edges
8. `errorMessage()` - 68 edges
9. `_execute()` - 68 edges
10. `invalidate()` - 64 edges

## Surprising Connections (you probably didn't know these)
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`

## Communities (173 total, 25 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (52): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+44 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.10
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "format.ts"
Cohesion: 0.07
Nodes (44): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SPECTRUM, ACCENT_HEX, AI_HEX (+36 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (39): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block (+31 more)

### Community 4 - "Event"
Cohesion: 0.07
Nodes (19): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), finding(), no_verification_thread(), plan() (+11 more)

### Community 6 - "time"
Cohesion: 0.06
Nodes (31): _wait_for_zap(), without_secrets(), active_keys(), forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+23 more)

### Community 7 - "nuclei.py"
Cohesion: 0.07
Nodes (42): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+34 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.15
Nodes (14): { defaults, cases }, Call, calls, reply, asset(), finding(), job(), remediation() (+6 more)

### Community 13 - "Scans.tsx"
Cohesion: 0.05
Nodes (66): lucide-react, react, react-router-dom, useCoverage(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs (+58 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.13
Nodes (22): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+14 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.05
Nodes (64): Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd(), Result, useAiConfig() (+56 more)

### Community 17 - "record"
Cohesion: 0.11
Nodes (17): propose_remediation(), begin_verification(), approve(), _confirmed(), _current_for(), get_for_finding(), get_remediation(), list_remediations() (+9 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (36): detect_nuclei(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nuclei_version(), perl_env(), validate_path() (+28 more)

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
Cohesion: 0.05
Nodes (60): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+52 more)

### Community 23 - "nim_client.py"
Cohesion: 0.10
Nodes (19): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), _ask() (+11 more)

### Community 24 - "useSession"
Cohesion: 0.07
Nodes (100): useScanSchedules(), useSecuritySettings(), useSession(), StatusIndicator(), ThreatWatchCard(), analyzePdf(), errorMessage(), isOffline() (+92 more)

### Community 25 - "post"
Cohesion: 0.15
Nodes (19): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+11 more)

### Community 26 - "test_project_files.py"
Cohesion: 0.22
Nodes (19): _findings(), hits(), parse(), report(), _row(), secret(), setting(), test_a_scan_stores_them_without_values_and_counts_a_setup_file_once() (+11 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.06
Nodes (41): start_scan(), wait_for_scan(), scan(), leftovers(), signed_in_scan(), test_a_login_belongs_to_one_exact_site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result() (+33 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (30): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+22 more)

### Community 30 - "jobs.py"
Cohesion: 0.07
Nodes (33): export(), cancel_job(), cancel_scan(), record(), utcnow(), _record_finish(), generate_diagnosis(), _acquire() (+25 more)

### Community 31 - "App.tsx"
Cohesion: 0.09
Nodes (35): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+27 more)

### Community 32 - "test_zap.py"
Cohesion: 0.09
Nodes (27): parse_report(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized() (+19 more)

### Community 33 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 34 - "intel.py"
Cohesion: 0.09
Nodes (27): get_threats(), put_settings(), _view(), IntelUpdate, auto_update(), clamav_db_dir(), clamav_home(), clamav_signatures() (+19 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.11
Nodes (21): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+13 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "test_reports.py"
Cohesion: 0.13
Nodes (23): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), chat(), test_redacted_evidence_never_leaves_and_the_reply_is_restored(), test_redaction_is_off_by_default(), generate() (+15 more)

### Community 38 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (21): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+13 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.17
Nodes (21): Scan, create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan() (+13 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.10
Nodes (26): _actor(), get_settings(), put_settings(), test(), put_limits(), blind_spots(), _body(), deliver() (+18 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 43 - "test_verification.py"
Cohesion: 0.17
Nodes (17): make_finding(), make(), reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected() (+9 more)

### Community 44 - "project_files.py"
Cohesion: 0.15
Nodes (12): _check_id(), _collect(), _kind(), left_out_of_git(), _line(), secrets(), settings(), setup_warning() (+4 more)

### Community 45 - "test_threats.py"
Cohesion: 0.14
Nodes (23): ThreatSeen, refresh_due(), check(), _current(), _facts(), _naive(), recent(), _tell() (+15 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.09
Nodes (27): _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers(), evaluate(), for_assets() (+19 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+25 more)

### Community 48 - "opinions.ts"
Cohesion: 0.23
Nodes (12): band(), Difference, differences(), EngineInfo, enginesOf(), opinionsOf(), shownOpinion(), AIConfig (+4 more)

### Community 49 - "test_kev.py"
Cohesion: 0.12
Nodes (27): is_running(), home(), invalidate(), _load(), lookup(), matches(), parse(), path() (+19 more)

### Community 50 - "Scans.tsx"
Cohesion: 0.08
Nodes (57): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+49 more)

### Community 51 - "generate.py"
Cohesion: 0.12
Nodes (17): to_csv(), decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place() (+9 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.04
Nodes (40): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, vite@^8.4.6, electron, playwright-core, vite (+32 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.22
Nodes (19): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+11 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.15
Nodes (13): ScanJob, apply(), group(), issues(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing() (+5 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.16
Nodes (13): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+5 more)

### Community 58 - "reporting/schedules.py"
Cohesion: 0.06
Nodes (47): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+39 more)

### Community 59 - "test_analysis.py"
Cohesion: 0.18
Nodes (11): Diagnosis, report(), scan(), add(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_a_running_scan_is_not_judged(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe() (+3 more)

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
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "coverage.ts"
Cohesion: 0.13
Nodes (18): COULD_HIDE, fixAll(), fixFor(), missing(), PRESET_KEYS, presetFrom(), scanLink(), ScanPreset (+10 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.14
Nodes (22): after_scan(), _alert(), attach(), current(), decide(), DecisionError, _end(), _end_of() (+14 more)

### Community 68 - "test_epss.py"
Cohesion: 0.09
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (30): AIAnalysis, FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss() (+22 more)

### Community 71 - "test_notify.py"
Cohesion: 0.15
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "api/recon.py"
Cohesion: 0.11
Nodes (21): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+13 more)

### Community 73 - "app/__init__.py"
Cohesion: 0.10
Nodes (13): list_events(), build_component_report(), summary(), Config, create_app(), handle_404(), serve_spa(), _serve_spa() (+5 more)

### Community 74 - "findings.py"
Cohesion: 0.15
Nodes (14): _answer(), _chosen(), decide(), withdraw(), BadQuery, _csv_param(), get_finding(), _like() (+6 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Dashboard.tsx"
Cohesion: 0.07
Nodes (73): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAssets() (+65 more)

### Community 77 - "tools.py"
Cohesion: 0.15
Nodes (8): tools_health(), _upsert_tool_status(), ToolStatus, detect(), get(), status(), detect_all(), detect_tool()

### Community 78 - "discovery.py"
Cohesion: 0.10
Nodes (15): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+7 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "priority.ts"
Cohesion: 0.21
Nodes (14): ChamberTarget, clamp(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+6 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.16
Nodes (24): firstWords(), scenarioSteps(), AXES, CiaTriangleGauge(), CiaValues, parseCiaFromVector(), point(), V2_SCALE (+16 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "cn"
Cohesion: 0.05
Nodes (63): framer-motion, react-dom, ActivityTimeline(), eventLink(), KIND_ICON, tone(), PipelineHero(), STAGES (+55 more)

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
Cohesion: 0.14
Nodes (18): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+10 more)

### Community 89 - "analysis/progress.py"
Cohesion: 0.10
Nodes (20): _as_wide(), _checked(), _compare(), compute(), _config(), covers(), _cves(), _file() (+12 more)

### Community 90 - "build_plan"
Cohesion: 0.10
Nodes (21): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+13 more)

### Community 91 - "test_coverage.py"
Cohesion: 0.17
Nodes (29): area(), job(), nmap(), report(), test_a_clean_recent_scan_is_checked(), test_a_failed_or_stale_scan_does_not_count_for_a_port(), test_a_folder_scan_covers_the_areas_it_looked_at(), test_a_narrower_rescan_does_not_hide_a_fuller_recent_one() (+21 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "VulnerabilityDetails.tsx"
Cohesion: 0.08
Nodes (28): useAnalysis(), useFinding(), useFindingRemediation(), dayFromNow(), DecisionButtons(), DecisionCard(), DecisionDialog(), END (+20 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.05
Nodes (49): canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), _protected(), same() (+41 more)

### Community 95 - "Redactor"
Cohesion: 0.14
Nodes (7): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

### Community 96 - "Vulnerabilities.tsx"
Cohesion: 0.18
Nodes (22): Ranked, Remediation, AssetView(), FindingPanel(), Reason, whyItRanks(), FindingsTable(), QueueRow() (+14 more)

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
Cohesion: 0.17
Nodes (21): ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), tint(), SENSITIVE_PORTS, isExposed(), METRICS, vectorMetrics() (+13 more)

### Community 102 - "localAi.ts"
Cohesion: 0.14
Nodes (21): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), maxBodyFor(), timeoutFor(), AiSetupProgress, alreadyUsable() (+13 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.16
Nodes (12): alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary(), _scan_events(), test_alert_message_orders_severities_worst_first() (+4 more)

### Community 105 - "ScanJob"
Cohesion: 0.11
Nodes (20): _run_verification(), _vista_home(), remove_file(), build_command(), exposure_findings(), parse_ports(), ToolFailed, check_for() (+12 more)

### Community 111 - "builder.py"
Cohesion: 0.10
Nodes (14): for_scan(), _paths(), sentences(), _titles(), build(), _cell(), _count(), _coverage() (+6 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.12
Nodes (25): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+17 more)

### Community 113 - "surface.ts"
Cohesion: 0.10
Nodes (23): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+15 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "Badge.tsx"
Cohesion: 0.11
Nodes (19): CvssSource, JobStatus, RemediationOutcome, ScanStatus, CvssChip(), FindingBadge(), JOB_STATUS, JobStatusBadge() (+11 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.16
Nodes (16): api_key(), engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), provider_info() (+8 more)

### Community 117 - "test_discovery.py"
Cohesion: 0.12
Nodes (14): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published() (+6 more)

### Community 118 - "classification_report"
Cohesion: 0.08
Nodes (28): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+20 more)

### Community 119 - "test_progress.py"
Cohesion: 0.24
Nodes (14): sentence(), get_progress(), run(), scan(), test_a_finding_an_equal_scan_no_longer_reports_is_fixed(), test_a_retest_closes_it_and_a_later_find_is_a_return(), test_a_scan_that_did_not_look_proves_nothing(), test_a_wider_or_faster_scan_does_prove_it() (+6 more)

### Community 120 - "pdf.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "_execute"
Cohesion: 0.06
Nodes (19): _execute(), FindingSink, ProgressRecorder, allowed(), safe_openapi(), unresponsive_hosts(), skip_args(), finished() (+11 more)

### Community 122 - "scans.py"
Cohesion: 0.09
Nodes (17): FolderTarget, _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls(), API (+9 more)

### Community 123 - "registry.py"
Cohesion: 0.07
Nodes (52): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+44 more)

### Community 124 - "ai/service.py"
Cohesion: 0.07
Nodes (26): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+18 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.08
Nodes (28): cancel_sweep(), ReconSweep, cancel(), check_range(), create(), discovered(), _end(), excluded() (+20 more)

### Community 126 - "Finding"
Cohesion: 0.14
Nodes (20): AttackPath, bestSingleFix(), Condition, meets(), PathStep, Rule, RULES, shows() (+12 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.14
Nodes (15): _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up(), test_an_engine_that_is_off_is_refused(), test_both_down_says_so_for_each() (+7 more)

### Community 129 - "Simulator.tsx"
Cohesion: 0.23
Nodes (15): Tier, Outcome, TIERS, FixRow(), gained(), Part(), PathRow(), ScoreBar() (+7 more)

### Community 130 - "pytest"
Cohesion: 0.16
Nodes (11): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns() (+3 more)

### Community 131 - "simulate.ts"
Cohesion: 0.20
Nodes (25): findAttackPaths(), bestNext(), pathChanges(), isReal(), compare(), deductions(), fixesToClear(), fixKey() (+17 more)

### Community 132 - "models.py"
Cohesion: 0.11
Nodes (12): _duration(), _iso(), _json_list(), ReconHost, _uuid(), _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing() (+4 more)

### Community 133 - "targets.py"
Cohesion: 0.10
Nodes (24): check(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+16 more)

### Community 134 - "scheduling.py"
Cohesion: 0.23
Nodes (6): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc()

### Community 135 - "scanning/logins.py"
Cohesion: 0.08
Nodes (19): list_logins(), on_stderr(), check(), clean_leftovers(), for_target(), get(), Login, LoginError (+11 more)

### Community 136 - "scans.py"
Cohesion: 0.25
Nodes (6): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan()

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.11
Nodes (24): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+16 more)

### Community 139 - "worker"
Cohesion: 0.22
Nodes (6): worker(), fetch(), FetchError, safely(), boom(), offline()

### Community 140 - "threading"
Cohesion: 0.09
Nodes (18): _clip(), configure_logging(), CoverageSeen, start(), loop(), start_monitor(), start(), loop() (+10 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "PriorityWheel.tsx"
Cohesion: 0.39
Nodes (8): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus

### Community 144 - "ReasoningLayers.tsx"
Cohesion: 0.18
Nodes (15): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt(), geometry(), LETTER (+7 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 148 - "progress.ts"
Cohesion: 0.36
Nodes (7): Change, changeText(), daysText(), diff(), FIX_SEVERITIES, trendTone(), FixSeverity

### Community 149 - "os"
Cohesion: 0.13
Nodes (17): ToolHealthCheck, _dir_status(), effective_state(), environment(), is_running(), latest(), _memory(), monitor_once() (+9 more)

### Community 150 - "wipe"
Cohesion: 0.33
Nodes (5): sent(), _context(), clean(), wipe(), sent()

### Community 151 - "start_template_update"
Cohesion: 0.09
Nodes (21): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+13 more)

### Community 152 - "options.py"
Cohesion: 0.13
Nodes (12): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render(), apply() (+4 more)

### Community 154 - "findings.ts"
Cohesion: 0.17
Nodes (19): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+11 more)

### Community 173 - "scanning/settings.py"
Cohesion: 0.10
Nodes (28): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+20 more)

### Community 175 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 176 - "Assets.tsx"
Cohesion: 0.13
Nodes (29): AssetCity(), iso(), Placed, Plate, pts(), groupOf(), AssetModel, band() (+21 more)

### Community 180 - "test_coverage_alerts.py"
Cohesion: 0.31
Nodes (18): asset(), check(), scanned(), test_a_failing_check_does_not_break_the_scan(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived() (+10 more)

### Community 185 - "adapter.ts"
Cohesion: 0.12
Nodes (21): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), DEMO_AREAS, demoCounts (+13 more)

## Knowledge Gaps
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `useSession`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.363) - this node is a cross-community bridge._
- **Are the 29 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 29 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08709273182957393 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Dashboard.tsx`, `Scans.tsx`?**
  _High betweenness centrality (0.363) - this node is a cross-community bridge._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10098522167487685 - nodes in this community are weakly interconnected._
- **Why does `start_kev_update()` connect `intel.py` to `post`, `worker`, `threading`, `test_kev.py`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07450980392156863 - nodes in this community are weakly interconnected._