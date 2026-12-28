# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 348 files · ~324,110 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4312 nodes · 12459 edges · 155 communities (134 shown, 21 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 443 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `099928cf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- local_setup.py
- cn
- Recon.tsx
- Event
- test_coverage.py
- process.py
- nuclei.py
- test_soft404.py
- Vulnerabilities.tsx
- VISTA — Security model
- steps
- ref_node_fs
- Button
- with
- fixes.py
- Dashboard.tsx
- record
- registry.py
- backend.ts
- test_report_gate.py
- analyze
- types.ts
- audit.py
- ops/verify.py
- App.tsx
- scanning/settings.py
- start_scan
- test_nuclei.py
- adapter.ts
- _execute
- ServiceOrbit.tsx
- nuclei.py
- test_pdf_scanner.py
- intel.py
- test_vaoc.py
- test_testssl.py
- test_reports.py
- AssetSkyline.tsx
- create_session
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- coverage.ts
- folders.py
- test_report_schedules.py
- test_recon.py
- Sidebar.tsx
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
- Login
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
- reporting/schedules.py
- test_coverage_alerts.py
- options.py
- compilerOptions
- Reports.tsx
- Badge.tsx
- coverage_alerts.py
- Test results (actual, this session)
- vaoc.mjs
- Remediation.tsx
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- models.py
- main.ts
- _internal
- VISTA UI reference implementation — final report
- test_local_setup.py
- Scans.tsx
- Configuration
- migrations.py
- VISTA — Environment Report
- findings.py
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
- get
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
- os
- pdf.py
- Severity
- test_eval_harness.py
- record
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- _execute
- test_assets.py
- The pipeline in code
- app/__init__.py
- test_analysis.py
- classification_report
- coverage_warning
- zap.py
- VISTA — Setup, configuration and troubleshooting
- VISTA-Review-Runbook.md
- VistaRequest
- make-cases.ts
- _job_spec
- test_api.py
- VISTA
- VISTA — Initial Architecture Audit
- VISTA — Backend API
- VISTA — Frontend Integration Map
- nim

## God Nodes (most connected - your core abstractions)
1. `cn()` - 178 edges
2. `wait_for_scan()` - 89 edges
3. `start_scan()` - 87 edges
4. `react` - 85 edges
5. `Scan` - 80 edges
6. `Button` - 79 edges
7. `useSession()` - 76 edges
8. `SkeletonRows()` - 71 edges
9. `_execute()` - 67 edges
10. `Finding` - 64 edges

## Surprising Connections (you probably didn't know these)
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`

## Communities (155 total, 21 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.13
Nodes (8): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list(), _call_structured()

### Community 1 - "local_setup.py"
Cohesion: 0.12
Nodes (12): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), public_view(), get_analysis() (+4 more)

### Community 2 - "cn"
Cohesion: 0.06
Nodes (67): framer-motion, react, react-dom, HudFrame(), PipelineHero(), STAGES, SecurityScore(), TONE (+59 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.14
Nodes (27): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort() (+19 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): list_events(), Event, test_check_endpoint_reports_and_records(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged() (+8 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.07
Nodes (54): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), evaluate(), for_assets() (+46 more)

### Community 6 - "process.py"
Cohesion: 0.04
Nodes (44): tools_health(), _upsert_tool_status(), ToolStatus, forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+36 more)

### Community 7 - "nuclei.py"
Cohesion: 0.10
Nodes (21): on_line(), failures(), OptionError, parse_json(), parse_options(), parse_output(), parse_text(), parse_text_line() (+13 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Vulnerabilities.tsx"
Cohesion: 0.08
Nodes (50): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+42 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "ref_node_fs"
Cohesion: 0.19
Nodes (6): { defaults, cases }, Call, calls, reply, files(), ROOT

### Community 13 - "Button"
Cohesion: 0.07
Nodes (117): useDatabase(), useLogs(), useScannerSettings(), useScanSchedules(), useSecuritySettings(), useSession(), DOT, GLYPH_BG (+109 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.16
Nodes (20): _confirmed(), _deductions(), group(), is_open(), _issue(), _key(), remaining(), security_score() (+12 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.09
Nodes (45): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+37 more)

### Community 17 - "record"
Cohesion: 0.10
Nodes (22): _texts(), validate_plan(), RemediationPlan, propose_remediation(), begin_verification(), approve(), _confirmed(), _current_for() (+14 more)

### Community 18 - "registry.py"
Cohesion: 0.04
Nodes (90): put_scanner_settings(), bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean() (+82 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.20
Nodes (14): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), _report(), test_bad_threshold_rejected(), test_cli_export_rejects_bad_format() (+6 more)

### Community 21 - "analyze"
Cohesion: 0.11
Nodes (21): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+13 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (58): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+50 more)

### Community 23 - "audit.py"
Cohesion: 0.10
Nodes (19): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), analyze_finding(), chat() (+11 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "App.tsx"
Cohesion: 0.07
Nodes (46): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+38 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.07
Nodes (31): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_security_settings() (+23 more)

### Community 27 - "start_scan"
Cohesion: 0.04
Nodes (63): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), leftovers(), signed_in_scan(), test_a_login_for_another_site_is_refused_before_the_scan() (+55 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (35): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+27 more)

### Community 29 - "adapter.ts"
Cohesion: 0.11
Nodes (21): minutesAgo(), ALL_FINDINGS, ASSET_SEEDS, assetId(), AssetSeed, COMPLETED_SCAN_OF, DEMO_ASSET_IP, DEMO_ASSET_ROLE (+13 more)

### Community 30 - "_execute"
Cohesion: 0.07
Nodes (29): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+21 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (20): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+12 more)

### Community 32 - "nuclei.py"
Cohesion: 0.12
Nodes (25): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+17 more)

### Community 33 - "test_pdf_scanner.py"
Cohesion: 0.14
Nodes (21): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+13 more)

### Community 34 - "intel.py"
Cohesion: 0.12
Nodes (21): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+13 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.05
Nodes (57): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+49 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (23): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+15 more)

### Community 37 - "test_reports.py"
Cohesion: 0.15
Nodes (17): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+9 more)

### Community 38 - "AssetSkyline.tsx"
Cohesion: 0.09
Nodes (31): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+23 more)

### Community 39 - "create_session"
Cohesion: 0.14
Nodes (12): FolderTarget, prepare(), API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design (+4 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.07
Nodes (30): _actor(), get_settings(), put_settings(), test(), blind_spots(), _body(), deliver(), DeliveryError (+22 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "coverage.ts"
Cohesion: 0.11
Nodes (23): COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot(), missing(), PRESET_KEYS (+15 more)

### Community 45 - "folders.py"
Cohesion: 0.18
Nodes (12): canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), _protected(), same() (+4 more)

### Community 46 - "test_report_schedules.py"
Cohesion: 0.22
Nodes (14): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+6 more)

### Community 47 - "test_recon.py"
Cohesion: 0.05
Nodes (45): parse_options(), parse_xml(), update(), _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners (+37 more)

### Community 48 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (39): useActivity(), at(), EXTRA_NAV, NAV, NAV_ITEMS, NavGroup, navGroupFor(), NavItem (+31 more)

### Community 49 - "threading"
Cohesion: 0.07
Nodes (39): is_running(), FetchError, home(), invalidate(), _load(), lookup(), matches(), parse() (+31 more)

### Community 50 - "ScanningView.tsx"
Cohesion: 0.07
Nodes (62): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+54 more)

### Community 51 - "generate.py"
Cohesion: 0.13
Nodes (13): _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id(), to_html() (+5 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (26): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+18 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (55): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+47 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.25
Nodes (15): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+7 more)

### Community 58 - "priority.ts"
Cohesion: 0.23
Nodes (13): clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+5 more)

### Community 59 - "Login"
Cohesion: 0.16
Nodes (3): Login, _variants(), test_scrub_removes_the_secret_however_it_is_encoded()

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
Cohesion: 0.14
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "findings.ts"
Cohesion: 0.14
Nodes (22): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack(), matches() (+14 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "adapter.ts"
Cohesion: 0.11
Nodes (22): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+14 more)

### Community 68 - "test_epss.py"
Cohesion: 0.08
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (35): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, finding(), test_a_malformed_response_is_re_asked_once() (+27 more)

### Community 71 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 72 - "reporting/schedules.py"
Cohesion: 0.07
Nodes (36): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+28 more)

### Community 73 - "test_coverage_alerts.py"
Cohesion: 0.33
Nodes (17): asset(), check(), scanned(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived(), test_a_scan_that_covers_less_is_reported() (+9 more)

### Community 74 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Reports.tsx"
Cohesion: 0.09
Nodes (36): useReportSchedules(), useScanFindings(), band(), DemoNote(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside() (+28 more)

### Community 77 - "Badge.tsx"
Cohesion: 0.14
Nodes (13): CvssSource, JobStatus, RemediationOutcome, ScanStatus, JOB_STATUS, OUTCOME, SCAN_STATUS, SEVERITY_CLASS (+5 more)

### Community 78 - "coverage_alerts.py"
Cohesion: 0.26
Nodes (6): CoverageSeen, after_scan(), _changes(), check(), _load(), _snapshot()

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "Remediation.tsx"
Cohesion: 0.09
Nodes (50): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), useAnalysis(), useFinding(), useFindingRemediation() (+42 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.09
Nodes (43): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+35 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "models.py"
Cohesion: 0.06
Nodes (29): _asset_lookup(), cancel_job(), cancel_scan(), start_scan(), _duration(), _iso(), _json_list(), Scan (+21 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "test_local_setup.py"
Cohesion: 0.17
Nodes (3): test_model_family_matching(), test_ollama_status_never_raises_when_unreachable(), test_setup_pulls_the_model_when_missing_then_configures()

### Community 89 - "Scans.tsx"
Cohesion: 0.06
Nodes (38): lucide-react, react-router-dom, useScanCoverage(), useScanDelta(), useSiteLogins(), CommandConsole(), SeverityStrip(), Icon() (+30 more)

### Community 90 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

### Community 91 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "findings.py"
Cohesion: 0.24
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.08
Nodes (35): OptionError, parse_options(), parse_report(), version_problem(), test_the_backend_gives_the_shared_answers(), sent(), project(), report() (+27 more)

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
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^45.8.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "delta.py"
Cohesion: 0.11
Nodes (13): get_scan(), list_scans(), scan_coverage(), scan_delta(), alert_message(), compute(), logins_used(), new_by_severity() (+5 more)

### Community 105 - "get"
Cohesion: 0.13
Nodes (13): check(), list_logins(), check(), for_target(), get(), LoginError, _names(), public_view() (+5 more)

### Community 111 - "builder.py"
Cohesion: 0.09
Nodes (15): for_scan(), _paths(), sentences(), _titles(), build(), _cell(), _count(), _coverage() (+7 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.06
Nodes (50): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+42 more)

### Community 113 - "surface.ts"
Cohesion: 0.11
Nodes (22): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+14 more)

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.09
Nodes (26): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+18 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.22
Nodes (9): _env_defaults(), load(), _number(), save(), _settings_file(), SettingsError, _stored(), validate() (+1 more)

### Community 118 - "mock/recon.ts"
Cohesion: 0.10
Nodes (25): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+17 more)

### Community 119 - "os"
Cohesion: 0.11
Nodes (25): _run_verification(), Diagnosis, Finding, build_command(), exposure_findings(), parse_ports(), ToolFailed, _available() (+17 more)

### Community 120 - "pdf.py"
Cohesion: 0.10
Nodes (17): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+9 more)

### Community 122 - "Severity"
Cohesion: 0.14
Nodes (22): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SPECTRUM, ThreatSpectrum() (+14 more)

### Community 124 - "test_eval_harness.py"
Cohesion: 0.13
Nodes (15): build_finding(), evaluate(), model_predict(), predicted_band(), load_dataset(), main(), run(), _analysis() (+7 more)

### Community 125 - "record"
Cohesion: 0.05
Nodes (48): _apply_authorization(), create_asset(), import_assets(), set_authorization(), set_details(), _text(), cancel_sweep(), create_range() (+40 more)

### Community 126 - "Finding"
Cohesion: 0.11
Nodes (41): AttackPath, bestSingleFix(), Condition, findAttackPaths(), meets(), PathStep, Rule, RULES (+33 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "_execute"
Cohesion: 0.05
Nodes (28): generate_diagnosis(), _execute(), FindingSink, ProgressRecorder, _read_shared_urls(), _scan_dir(), _share_zap_urls(), _store() (+20 more)

### Community 129 - "test_assets.py"
Cohesion: 0.18
Nodes (10): get_asset(), list_assets(), Asset, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization() (+2 more)

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "app/__init__.py"
Cohesion: 0.05
Nodes (26): build_component_report(), summary(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa() (+18 more)

### Community 132 - "test_analysis.py"
Cohesion: 0.36
Nodes (6): report(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply(), test_reports_name_the_paths_and_the_first_fixes()

### Community 135 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "zap.py"
Cohesion: 0.09
Nodes (23): allowed(), safe_openapi(), ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options() (+15 more)

### Community 139 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (8): cases, CWES, { id: _id, ...defaults }, one(), paths, pick(), some(), TAGS

### Community 148 - "_job_spec"
Cohesion: 0.21
Nodes (5): _job_spec(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls()

### Community 150 - "VISTA"
Cohesion: 0.25
Nodes (8): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart

### Community 151 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 152 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 155 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 156 - "nim"
Cohesion: 0.50
Nodes (3): nim(), fake_get(), fake_post()

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `threading`, `Button`?**
  _High betweenness centrality (0.380) - this node is a cross-community bridge._
- **Should `harness.py` be split into smaller, more focused modules?**
  _Cohesion score 0.13043478260869565 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Dashboard.tsx`, `intel.py`, `cn`?**
  _High betweenness centrality (0.380) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12169312169312169 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.06398046398046398 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._