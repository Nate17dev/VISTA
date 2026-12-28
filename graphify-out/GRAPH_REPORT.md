# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 348 files · ~323,993 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4313 nodes · 12447 edges · 150 communities (127 shown, 23 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 443 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b518121b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- test_local_setup.py
- cn
- Recon.tsx
- Event
- test_coverage.py
- process.py
- nuclei.py
- test_soft404.py
- PriorityWheel.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Button
- with
- fixes.py
- Dashboard.tsx
- record
- registry.py
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- types.ts
- audit.py
- test_discovery.py
- session.tsx
- scanning/settings.py
- start_scan
- test_nuclei.py
- adapter.ts
- Scan
- ServiceOrbit.tsx
- nuclei.py
- test_zap.py
- intel.py
- test_vaoc.py
- test_testssl.py
- test_reports.py
- AssetSkyline.tsx
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- coverage.ts
- folders.py
- test_report_schedules.py
- test_recon.py
- react
- threading
- ScanningView.tsx
- generate.py
- build
- ui-ai-shots.mjs
- peek
- package.json
- test_correlate.py
- parse_target
- priority.ts
- scheduling.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- findings.ts
- ThreatGlobe.tsx
- journey.mjs
- adapter.ts
- test_epss.py
- scripts
- json
- test_scan_delta.py
- ReportSchedule
- cli.py
- options.py
- compilerOptions
- Assets.tsx
- _iso
- summary.py
- Test results (actual, this session)
- vaoc.mjs
- Remediation.tsx
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- assets.py
- main.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- generate_report
- Scans.tsx
- tools.py
- migrations.py
- VISTA — Environment Report
- fetch
- test_trivy.py
- Redactor
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- ui-ai-shots.mjs
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- delta.py
- TrivyOptions
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- surface.ts
- parse_stats
- test_cvss_activity.py
- ai/settings.py
- mock/recon.ts
- scanning/verify.py
- pdf.py
- build_command
- ErrorBoundary
- log_tail
- test_eval_harness.py
- record
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- ParsedFinding
- test_assets.py
- The pipeline in code
- models.py
- test_analysis.py
- plan_failures
- coverage_warning
- zap.py
- VISTA-Review-Runbook.md
- VistaRequest
- make-cases.ts
- test_api.py
- VISTA — Initial Architecture Audit

## God Nodes (most connected - your core abstractions)
1. `cn()` - 178 edges
2. `wait_for_scan()` - 89 edges
3. `start_scan()` - 87 edges
4. `react` - 85 edges
5. `Scan` - 80 edges
6. `Button` - 77 edges
7. `useSession()` - 76 edges
8. `SkeletonRows()` - 69 edges
9. `_execute()` - 67 edges
10. `Finding` - 64 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`

## Communities (150 total, 23 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.10
Nodes (15): chat_system_prompt(), BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+7 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.10
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "cn"
Cohesion: 0.05
Nodes (99): DemoNote(), HudFrame(), PipelineHero(), RingGauge(), SPECTRUM, ThreatSpectrum(), facetCounts(), FindingFilter (+91 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.09
Nodes (50): AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block, isDbPort(), isWebPort() (+42 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), list_events(), Event, test_full_settings_form_saves_and_is_used(), test_check_endpoint_reports_and_records(), finding(), no_verification_thread() (+8 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.06
Nodes (58): list_coverage(), get_scan(), list_scans(), scan_coverage(), scan_delta(), _add_gap(), _apply_ports(), _area() (+50 more)

### Community 6 - "process.py"
Cohesion: 0.04
Nodes (46): update_templates(), _wait_for_zap(), without_secrets(), forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+38 more)

### Community 7 - "nuclei.py"
Cohesion: 0.09
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "PriorityWheel.tsx"
Cohesion: 0.36
Nodes (9): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+1 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (43): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+35 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.11
Nodes (20): RULES, SCORE_WEIGHT, { defaults, cases }, Call, calls, reply, cookie, f() (+12 more)

### Community 13 - "Button"
Cohesion: 0.09
Nodes (91): useDatabase(), useSecuritySettings(), LoginScreen(), useSession(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph() (+83 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.16
Nodes (20): _confirmed(), _deductions(), group(), is_open(), _issue(), _key(), remaining(), security_score() (+12 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.06
Nodes (69): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), isActiveScan(), isFinishedScan(), useActivity() (+61 more)

### Community 17 - "record"
Cohesion: 0.07
Nodes (35): local_setup_run(), run_analysis(), import_assets(), begin_verification(), _run_verification(), verify_finding(), approve(), _confirmed() (+27 more)

### Community 18 - "registry.py"
Cohesion: 0.04
Nodes (88): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+80 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (37): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, downloadPdfExport() (+29 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.20
Nodes (14): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), _report(), test_bad_threshold_rejected(), test_cli_export_rejects_bad_format() (+6 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (49): create_analysis(), _emit(), list_analyses(), sanitize_filename(), analyze(), _Budget, _classify_url(), _decode_name() (+41 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (62): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+54 more)

### Community 23 - "audit.py"
Cohesion: 0.14
Nodes (12): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), test_connection(), api_key() (+4 more)

### Community 24 - "test_discovery.py"
Cohesion: 0.10
Nodes (15): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published() (+7 more)

### Community 25 - "session.tsx"
Cohesion: 0.12
Nodes (17): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR, THEME_KEY, onModeChange(), EMPTY (+9 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.11
Nodes (24): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+16 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (42): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss() (+34 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (35): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+27 more)

### Community 29 - "adapter.ts"
Cohesion: 0.07
Nodes (33): daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS, assetId() (+25 more)

### Community 30 - "Scan"
Cohesion: 0.05
Nodes (40): build_component_report(), summary(), Scan, new_findings(), newest_scan(), discover(), Discovery, _get() (+32 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (22): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+14 more)

### Community 32 - "nuclei.py"
Cohesion: 0.17
Nodes (15): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding() (+7 more)

### Community 33 - "test_zap.py"
Cohesion: 0.09
Nodes (29): parse_report(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_configured_jar_path_is_validated(), test_false_positives_and_unknown_risks() (+21 more)

### Community 34 - "intel.py"
Cohesion: 0.07
Nodes (37): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+29 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.05
Nodes (56): post_verify(), ToolHealthCheck, detections(), matching(), parse(), _ps_date(), SelfTestServer, _dir_status() (+48 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (23): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+15 more)

### Community 37 - "test_reports.py"
Cohesion: 0.19
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 38 - "AssetSkyline.tsx"
Cohesion: 0.09
Nodes (32): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+24 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.06
Nodes (44): _actor(), get_settings(), put_settings(), test(), CoverageSeen, blind_spots(), deliver(), DeliveryError (+36 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.07
Nodes (52): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+44 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "coverage.ts"
Cohesion: 0.15
Nodes (20): useCoverage(), COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot(), missing() (+12 more)

### Community 45 - "folders.py"
Cohesion: 0.15
Nodes (15): create_asset(), canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), _protected() (+7 more)

### Community 46 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 47 - "test_recon.py"
Cohesion: 0.06
Nodes (42): parse_options(), parse_xml(), update(), _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners (+34 more)

### Community 48 - "react"
Cohesion: 0.05
Nodes (68): framer-motion, lucide-react, react, react-dom, react-router-dom, Assistant(), Message, RobotFace() (+60 more)

### Community 49 - "threading"
Cohesion: 0.10
Nodes (29): is_running(), FetchError, home(), invalidate(), _load(), lookup(), matches(), parse() (+21 more)

### Community 50 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (58): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+50 more)

### Community 51 - "generate.py"
Cohesion: 0.13
Nodes (13): _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id(), to_html() (+5 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (28): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, electron, playwright-core, dir, errors (+20 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.07
Nodes (34): check(), FolderTarget, _job_spec(), prepare(), SubmissionError, check_destination(), DestinationRefused, _internal() (+26 more)

### Community 58 - "priority.ts"
Cohesion: 0.14
Nodes (20): ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, Row, clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH (+12 more)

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
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "findings.ts"
Cohesion: 0.23
Nodes (11): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), SortKey, sortRows() (+3 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "adapter.ts"
Cohesion: 0.11
Nodes (23): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), DEMO_AREAS, demoCounts (+15 more)

### Community 68 - "test_epss.py"
Cohesion: 0.10
Nodes (28): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+20 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (39): analysis_messages(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, nim(), fake_get(), fake_post() (+31 more)

### Community 71 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 72 - "ReportSchedule"
Cohesion: 0.13
Nodes (18): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+10 more)

### Community 73 - "cli.py"
Cohesion: 0.24
Nodes (9): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts(), build_report(), render_text() (+1 more)

### Community 74 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Assets.tsx"
Cohesion: 0.22
Nodes (18): groupOf(), band(), timeAgo(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets() (+10 more)

### Community 78 - "summary.py"
Cohesion: 0.22
Nodes (4): for_scan(), _paths(), sentences(), _titles()

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.14
Nodes (12): vite@^8.4.6, vite, api(), errors, failed, HOME, OUT, realErrors (+4 more)

### Community 81 - "Remediation.tsx"
Cohesion: 0.09
Nodes (44): useAnalysis(), useFinding(), useFindingRemediation(), ActivityTimeline(), tone(), inline(), RichText(), cveUrl() (+36 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.10
Nodes (39): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+31 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "assets.py"
Cohesion: 0.09
Nodes (16): _asset_lookup(), cancel_job(), cancel_scan(), start_scan(), _allowed_by_lab(), _port(), resolve(), ensure_safe_argument() (+8 more)

### Community 85 - "main.ts"
Cohesion: 0.11
Nodes (23): BackendStatus, backendStatus(), isAllowedCall(), maxBodyFor(), onBackendStatus(), queryAllowed(), REPORT_FORMATS, ReportFormat (+15 more)

### Community 86 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "generate_report"
Cohesion: 0.24
Nodes (6): download_report(), _format(), generate_report(), _path(), choices(), render()

### Community 89 - "Scans.tsx"
Cohesion: 0.05
Nodes (46): useScanners(), useScanSchedules(), useSiteLogins(), CommandConsole(), ScanPipeline(), STATE_STYLE, StateIcon(), SeverityStrip() (+38 more)

### Community 90 - "tools.py"
Cohesion: 0.32
Nodes (3): tools_health(), _upsert_tool_status(), ToolStatus

### Community 91 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "fetch"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, worker(), boom()

### Community 94 - "test_trivy.py"
Cohesion: 0.08
Nodes (33): OptionError, parse_options(), parse_report(), version_problem(), test_the_backend_gives_the_shared_answers(), sent(), project(), report() (+25 more)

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

### Community 104 - "delta.py"
Cohesion: 0.13
Nodes (13): alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary(), _alert_new_findings(), _scan_events() (+5 more)

### Community 105 - "TrivyOptions"
Cohesion: 0.40
Nodes (4): build_command(), process_env(), TrivyOptions, test_command_and_environment()

### Community 111 - "builder.py"
Cohesion: 0.13
Nodes (11): build(), _cell(), _count(), _coverage(), _cvss_band(), executive_summary(), timeline(), to_json() (+3 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.12
Nodes (25): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+17 more)

### Community 113 - "surface.ts"
Cohesion: 0.10
Nodes (24): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+16 more)

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.10
Nodes (23): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+15 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.13
Nodes (14): _env_defaults(), key_status(), load(), _number(), public_view(), save(), _settings_file(), SettingsError (+6 more)

### Community 118 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 119 - "scanning/verify.py"
Cohesion: 0.06
Nodes (33): list_logins(), ScanJob, check(), for_target(), get(), Login, LoginError, _names() (+25 more)

### Community 120 - "pdf.py"
Cohesion: 0.16
Nodes (10): delete_analysis(), export_analysis(), _get(), get_analysis(), _clean(), ImportError_, parse_csv(), parse_nmap() (+2 more)

### Community 121 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), free_port(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 124 - "test_eval_harness.py"
Cohesion: 0.08
Nodes (27): Analysis, build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+19 more)

### Community 125 - "record"
Cohesion: 0.05
Nodes (50): _apply_authorization(), set_authorization(), set_details(), _text(), cancel_sweep(), create_range(), get_range(), get_sweep() (+42 more)

### Community 126 - "Finding"
Cohesion: 0.12
Nodes (34): AttackPath, bestSingleFix(), Condition, findAttackPaths(), meets(), PathStep, Rule, shows() (+26 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "ParsedFinding"
Cohesion: 0.23
Nodes (4): ParsedFinding, generate_diagnosis(), FindingSink, _store()

### Community 129 - "test_assets.py"
Cohesion: 0.18
Nodes (10): get_asset(), list_assets(), Asset, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization() (+2 more)

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "models.py"
Cohesion: 0.04
Nodes (42): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev() (+34 more)

### Community 132 - "test_analysis.py"
Cohesion: 0.27
Nodes (9): Diagnosis, report(), scan(), add(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply() (+1 more)

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "zap.py"
Cohesion: 0.10
Nodes (19): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+11 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (8): cases, CWES, { id: _id, ...defaults }, one(), paths, pick(), some(), TAGS

### Community 151 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `Button`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.368) - this node is a cross-community bridge._
- **Should `harness.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09879032258064516 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Dashboard.tsx`, `Scans.tsx`, `intel.py`?**
  _High betweenness centrality (0.368) - this node is a cross-community bridge._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10333333333333333 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `models.py`?**
  _High betweenness centrality (0.185) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.05273069679849341 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08754208754208755 - nodes in this community are weakly interconnected._