# Graph Report - VISTA_Core_Model_Final  (2026-12-29)

## Corpus Check
- 388 files · ~371,063 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 5, (none) 4, .lock 1)

## Summary
- 5027 nodes · 15217 edges · 174 communities (159 shown, 15 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 625 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `851856c2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- re
- Recon.tsx
- Event
- data.ts
- time
- test_pdf_scanner.py
- test_soft404.py
- test_logins.py
- VISTA — Security model
- steps
- console-logic.test.ts
- LaunchScan.tsx
- with
- fixes.py
- cn
- record
- ServiceOrbit.tsx
- backend.ts
- test_report_gate.py
- analyze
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
- trivy.py
- clamav_signatures
- ops.py
- test_testssl.py
- test_reports.py
- reporting/schedules.py
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- test_coverage_alerts.py
- Activity.tsx
- test_verification.py
- Asset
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
- api/tickets.py
- ThreatGlobe.tsx
- journey.mjs
- app/decisions.py
- test_epss.py
- scripts
- json
- test_notify.py
- api/recon.py
- scanning/settings.py
- api/decisions.py
- compilerOptions
- drawBuilding.ts
- test_tickets.py
- Scans.tsx
- Test results (actual, this session)
- test_report_schedules.py
- adapter.ts
- pdf.py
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
- Ticket
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- test_kev.py
- Finding
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- record
- surface.ts
- jobs.py
- test_testssl_bash.py
- ai/settings.py
- _Site
- harness.py
- test_progress.py
- assets_import.py
- pdf-scanner.mjs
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
- opinions.ts
- test_api.py
- tools.py
- VISTA — Setup, configuration and troubleshooting
- parse_stats
- VISTA-Review-Runbook.md
- VistaRequest
- build_command
- parse_xml
- make-cases.ts
- _job_spec
- VISTA
- progress.ts
- backend-client.test.ts
- IntelUpdate
- SessionProvider
- options.py
- Reference views (design/references, design/VISTA_UI_SPEC.md)
- findings.ts
- worker
- VISTA — Backend API
- ai/service.py
- datetime
- refresh_due
- parse_cidr
- save
- peek
- query-cache.test.ts
- _string_after
- _internal
- retested
- hook
- update
- app/__init__.py
- Assets.tsx
- prepare

## God Nodes (most connected - your core abstractions)
1. `cn()` - 199 edges
2. `Finding` - 124 edges
3. `Button` - 118 edges
4. `Scan` - 112 edges
5. `SkeletonRows()` - 93 edges
6. `wait_for_scan()` - 92 edges
7. `react` - 92 edges
8. `start_scan()` - 91 edges
9. `useSession()` - 87 edges
10. `errorMessage()` - 75 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `The pipeline in code` --references--> `validate_plan()`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/ai/plan_checks.py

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

## Communities (174 total, 15 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.12
Nodes (32): CELL, farToNear(), fitScale(), GAP, HOME, inside(), nearestTurn(), nearness() (+24 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.12
Nodes (9): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), test_model_family_matching(), test_ollama_status_never_raises_when_unreachable() (+1 more)

### Community 2 - "re"
Cohesion: 0.08
Nodes (22): _uuid(), Change, choose(), clears(), _describe(), edit_npm(), edit_requirements(), _folder() (+14 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.14
Nodes (27): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort() (+19 more)

### Community 4 - "Event"
Cohesion: 0.07
Nodes (17): list_events(), Event, test_full_settings_form_saves_and_is_used(), test_check_endpoint_reports_and_records(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+9 more)

### Community 5 - "data.ts"
Cohesion: 0.09
Nodes (35): useAnalysis(), useFinding(), useFindingRemediation(), useLogs(), useNotificationSettings(), useProgress(), useScanCoverage(), useScanDelta() (+27 more)

### Community 6 - "time"
Cohesion: 0.05
Nodes (47): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+39 more)

### Community 7 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "test_logins.py"
Cohesion: 0.06
Nodes (32): on_stderr(), allowed(), check(), clean_leftovers(), for_target(), get(), Login, LoginError (+24 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.13
Nodes (14): SCORE_WEIGHT, ticketOutcome(), Call, calls, reply, asset(), job(), remediation() (+6 more)

### Community 13 - "LaunchScan.tsx"
Cohesion: 0.12
Nodes (30): useCoverage(), COULD_HIDE, COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot() (+22 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.10
Nodes (25): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+17 more)

### Community 16 - "cn"
Cohesion: 0.06
Nodes (75): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), at(), EXTRA_NAV (+67 more)

### Community 17 - "record"
Cohesion: 0.10
Nodes (24): local_setup_run(), begin_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export(), get_for_finding() (+16 more)

### Community 18 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (23): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+15 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+34 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (24): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+16 more)

### Community 21 - "analyze"
Cohesion: 0.12
Nodes (20): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), NotAPdf (+12 more)

### Community 22 - "types.ts"
Cohesion: 0.04
Nodes (71): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+63 more)

### Community 23 - "nim_client.py"
Cohesion: 0.10
Nodes (19): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), test_connection() (+11 more)

### Community 24 - "Button"
Cohesion: 0.07
Nodes (132): useDatabase(), useReportSchedules(), useSecuritySettings(), LoginScreen(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs (+124 more)

### Community 25 - "app/tickets.py"
Cohesion: 0.13
Nodes (19): _call(), sign(), _document(), _env(), _github_repo(), _is_closed(), load(), _markdown() (+11 more)

### Community 26 - "_iso"
Cohesion: 0.14
Nodes (3): import_assets(), _duration(), _iso()

### Community 27 - "wait_for_scan"
Cohesion: 0.06
Nodes (41): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss() (+33 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.10
Nodes (23): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target(), _event() (+15 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (29): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+21 more)

### Community 30 - "Scan"
Cohesion: 0.09
Nodes (18): get_scan(), list_scans(), scan_coverage(), scan_delta(), Scan, alert_message(), compute(), logins_used() (+10 more)

### Community 31 - "App.tsx"
Cohesion: 0.04
Nodes (74): framer-motion, lucide-react, react, ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage (+66 more)

### Community 32 - "test_zap.py"
Cohesion: 0.07
Nodes (35): build_command(), free_port(), log_tail(), parse_report(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts() (+27 more)

### Community 33 - "trivy.py"
Cohesion: 0.03
Nodes (84): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+76 more)

### Community 34 - "clamav_signatures"
Cohesion: 0.20
Nodes (11): clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), parse_cvd_header(), start_clamav_update(), worker(), write_freshclam_conf() (+3 more)

### Community 35 - "ops.py"
Cohesion: 0.20
Nodes (15): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+7 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.16
Nodes (18): parse_json(), _cut_off(), _scan(), test_a_cut_off_report_counts_only_when_the_scan_was_stopped(), test_a_scan_that_ran_out_of_time_keeps_the_checks_it_finished(), test_a_title_says_what_was_checked(), test_bad_json_raises_value_error(), test_debug_rows_are_not_findings() (+10 more)

### Community 37 - "test_reports.py"
Cohesion: 0.16
Nodes (16): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+8 more)

### Community 38 - "reporting/schedules.py"
Cohesion: 0.19
Nodes (9): is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug() (+1 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "test_coverage_alerts.py"
Cohesion: 0.06
Nodes (48): _actor(), get_settings(), put_settings(), test(), CoverageSeen, blind_spots(), _body(), deliver() (+40 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "Asset"
Cohesion: 0.13
Nodes (13): get_asset(), list_assets(), Asset, ReconHost, _tell(), _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing() (+5 more)

### Community 45 - "test_threats.py"
Cohesion: 0.17
Nodes (20): ThreatSeen, check(), _naive(), recent(), clean(), epss_bytes(), kev_bytes(), scan_of() (+12 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.06
Nodes (56): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers(), evaluate() (+48 more)

### Community 47 - "test_recon.py"
Cohesion: 0.34
Nodes (18): add_range(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver(), test_block_sweep_and_metadata_exclusion(), test_cancelling_a_running_sweep(), test_failed_discovery_fails_the_sweep() (+10 more)

### Community 48 - "Remediation.tsx"
Cohesion: 0.10
Nodes (46): useTicketSettings(), dayFromNow(), DecisionButtons(), DecisionCard(), DecisionDialog(), END, LABEL, PERIODS (+38 more)

### Community 49 - "test_kev.py"
Cohesion: 0.13
Nodes (18): _with_kev(), home(), invalidate(), _load(), lookup(), matches(), parse(), path() (+10 more)

### Community 50 - "Scans.tsx"
Cohesion: 0.07
Nodes (63): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+55 more)

### Community 51 - "generate.py"
Cohesion: 0.11
Nodes (17): to_csv(), decision_text(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place() (+9 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.06
Nodes (27): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, errors, HOME, OUT, results (+19 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.22
Nodes (19): workspace_summary(), accept(), day(), decided(), false_alarm(), ids(), report(), scan_of() (+11 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (57): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+49 more)

### Community 56 - "discovery.py"
Cohesion: 0.08
Nodes (26): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+18 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.10
Nodes (25): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+17 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 59 - "test_pulls.py"
Cohesion: 0.10
Nodes (17): run_due(), start(), loop(), GitHub, lock(), npm(), prepare(), project() (+9 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.11
Nodes (16): timeline(), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept) (+8 more)

### Community 63 - "test_security.py"
Cohesion: 0.13
Nodes (11): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_invalid_targets_are_rejected(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner() (+3 more)

### Community 64 - "api/tickets.py"
Cohesion: 0.16
Nodes (13): create(), prepare(), suggest(), _with(), create(), draft(), _findings(), get_settings() (+5 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "app/decisions.py"
Cohesion: 0.11
Nodes (25): after_scan(), _alert(), attach(), current(), decide(), DecisionError, _end(), _end_of() (+17 more)

### Community 68 - "test_epss.py"
Cohesion: 0.10
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (34): analysis_messages(), AIAnalysis, FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss() (+26 more)

### Community 71 - "test_notify.py"
Cohesion: 0.15
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "api/recon.py"
Cohesion: 0.16
Nodes (16): _apply_authorization(), set_authorization(), set_details(), _text(), create_range(), get_range(), get_sweep(), _lab() (+8 more)

### Community 73 - "scanning/settings.py"
Cohesion: 0.05
Nodes (36): create_asset(), list_logins(), _asset_lookup(), start_scan(), canonical(), check(), FolderMissing, FolderRefused (+28 more)

### Community 74 - "api/decisions.py"
Cohesion: 0.15
Nodes (12): _answer(), _chosen(), decide(), withdraw(), BadQuery, _csv_param(), get_finding(), _like() (+4 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "drawBuilding.ts"
Cohesion: 0.18
Nodes (19): floorOf(), project(), wallHeight(), block(), BRIGHT, css(), drawBuilding(), drawRoom() (+11 more)

### Community 77 - "test_tickets.py"
Cohesion: 0.13
Nodes (21): Diagnosis, without_secrets(), draft(), _same_target(), _where(), scan(), add(), ask() (+13 more)

### Community 78 - "Scans.tsx"
Cohesion: 0.10
Nodes (60): isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useFindings(), useRemediations(), useScanners(), HudFrame() (+52 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 81 - "adapter.ts"
Cohesion: 0.14
Nodes (17): activity, aiUnavailable(), DEMO_AREAS, demoCoverage(), demoRequest(), findings, jobsFor(), notFound() (+9 more)

### Community 82 - "pdf.py"
Cohesion: 0.15
Nodes (10): create_analysis(), delete_analysis(), _emit(), _get(), get_analysis(), list_analyses(), sanitize_filename(), PdfAnalysis (+2 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "AnalysisViews.tsx"
Cohesion: 0.05
Nodes (65): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+57 more)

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
Cohesion: 0.09
Nodes (21): _as_wide(), _checked(), _compare(), compute(), _config(), covers(), _cves(), _file() (+13 more)

### Community 90 - "build_plan"
Cohesion: 0.10
Nodes (20): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+12 more)

### Community 91 - "migrations.py"
Cohesion: 0.13
Nodes (16): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v13_pulls(), _v1_cvss(), _v2_scan_jobs() (+8 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "fixture"
Cohesion: 0.11
Nodes (8): _AuthedClient, authorized_asset(), client(), fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners(), raw_client(), real_processes()

### Community 94 - "test_trivy.py"
Cohesion: 0.07
Nodes (51): finding_context(), remediation_messages(), _findings(), hits(), parse(), report(), _row(), secret() (+43 more)

### Community 95 - "Redactor"
Cohesion: 0.16
Nodes (7): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

### Community 96 - "format.ts"
Cohesion: 0.04
Nodes (106): DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge() (+98 more)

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
Cohesion: 0.13
Nodes (16): check(), _v12_tickets(), Ticket, TicketFinding, arrived(), create(), local_hash(), _ready() (+8 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "test_kev.py"
Cohesion: 0.22
Nodes (13): is_running(), start_kev_update(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape() (+5 more)

### Community 105 - "Finding"
Cohesion: 0.05
Nodes (45): _run_verification(), database_info(), Finding, _json_list(), ScanJob, on_line(), recover_interrupted(), build_command() (+37 more)

### Community 111 - "builder.py"
Cohesion: 0.12
Nodes (11): sentences(), build(), _cell(), _count(), _coverage(), _cvss_band(), _decision(), executive_summary() (+3 more)

### Community 112 - "record"
Cohesion: 0.12
Nodes (25): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+17 more)

### Community 113 - "surface.ts"
Cohesion: 0.19
Nodes (13): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+5 more)

### Community 114 - "jobs.py"
Cohesion: 0.06
Nodes (26): cancel_job(), cancel_scan(), generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute(), finalize_session() (+18 more)

### Community 115 - "test_testssl_bash.py"
Cohesion: 0.23
Nodes (12): bash_env(), _ps_fix_file(), _bash(), _detect(), _setup(), test_a_bash_with_hexdump_is_preferred_over_git_for_windows(), test_a_missing_hexdump_is_explained(), test_a_script_whose_tools_are_missing_is_not_ready() (+4 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.13
Nodes (14): engines(), _env_defaults(), for_engine(), key_status(), load(), _number(), public_view(), save() (+6 more)

### Community 118 - "harness.py"
Cohesion: 0.08
Nodes (26): build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix(), format_report() (+18 more)

### Community 119 - "test_progress.py"
Cohesion: 0.19
Nodes (15): sentence(), get_progress(), _context(), run(), scan(), test_a_finding_an_equal_scan_no_longer_reports_is_fixed(), test_a_retest_closes_it_and_a_later_find_is_a_return(), test_a_scan_that_did_not_look_proves_nothing() (+7 more)

### Community 120 - "assets_import.py"
Cohesion: 0.24
Nodes (6): export_analysis(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^45.8.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 122 - "Scheduled scans: design"
Cohesion: 0.13
Nodes (13): FolderTarget, prepare(), API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design (+5 more)

### Community 123 - "registry.py"
Cohesion: 0.03
Nodes (131): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+123 more)

### Community 124 - "cvss.py"
Cohesion: 0.10
Nodes (23): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+15 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.09
Nodes (31): cancel_sweep(), ReconSweep, utcnow(), mark_interrupted(), _record_finish(), loop(), create_session(), cancel() (+23 more)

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
Cohesion: 0.06
Nodes (40): ToolHealthCheck, detections(), matching(), parse(), _ps_date(), _dir_status(), effective_state(), environment() (+32 more)

### Community 131 - "simulate.ts"
Cohesion: 0.18
Nodes (25): findAttackPaths(), bestNext(), pathChanges(), isReal(), compare(), deductions(), fixesToClear(), fixKey() (+17 more)

### Community 132 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 133 - "targets.py"
Cohesion: 0.23
Nodes (15): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 134 - "scheduling.py"
Cohesion: 0.22
Nodes (6): describe(), latest_slot(), local(), next_slot(), pending_slot(), validate_timing()

### Community 135 - "README.md"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 136 - "opinions.ts"
Cohesion: 0.24
Nodes (11): band(), Difference, differences(), EngineInfo, enginesOf(), opinionsOf(), shownOpinion(), AIEngineId (+3 more)

### Community 138 - "tools.py"
Cohesion: 0.21
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 139 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 140 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "build_command"
Cohesion: 0.19
Nodes (10): build_command(), _for_bash(), OptionError, parse_options(), TestsslOptions, test_a_windows_report_path_has_no_backslashes_for_testssl_to_misread(), test_command_runs_the_script_through_bash_with_a_json_file(), test_defaults_come_from_settings() (+2 more)

### Community 144 - "parse_xml"
Cohesion: 0.24
Nodes (6): parse_xml(), FakeNmap, host_xml(), nmap_xml(), test_parse_xml_reads_up_hosts_ports_services_and_os(), test_parse_xml_with_no_hosts_up_is_an_empty_result()

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 146 - "_job_spec"
Cohesion: 0.21
Nodes (5): _job_spec(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls()

### Community 147 - "VISTA"
Cohesion: 0.25
Nodes (8): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart

### Community 148 - "progress.ts"
Cohesion: 0.43
Nodes (6): Change, changeText(), daysText(), diff(), FIX_SEVERITIES, trendTone()

### Community 149 - "backend-client.test.ts"
Cohesion: 0.21
Nodes (9): connectTimeout(), LocalRequestError, REFUSED_ATTEMPTS, requestLocal(), requestOnce(), retryable(), close(), freePort() (+1 more)

### Community 150 - "IntelUpdate"
Cohesion: 0.17
Nodes (7): IntelUpdate, fetch(), FetchError, _record_start(), start_epss_update(), worker(), boom()

### Community 151 - "SessionProvider"
Cohesion: 0.22
Nodes (9): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), demoCounts, getMode(), isOffline(), onModeChange() (+1 more)

### Community 152 - "options.py"
Cohesion: 0.15
Nodes (11): download_report(), _format(), generate_report(), _path(), choices(), render(), apply(), _flag() (+3 more)

### Community 153 - "Reference views (design/references, design/VISTA_UI_SPEC.md)"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 154 - "findings.ts"
Cohesion: 0.15
Nodes (22): FindingSeed, compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided() (+14 more)

### Community 155 - "worker"
Cohesion: 0.22
Nodes (6): worker(), fetch(), FetchError, safely(), boom(), offline()

### Community 156 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 157 - "ai/service.py"
Cohesion: 0.09
Nodes (19): _texts(), validate_plan(), chat_system_prompt(), Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan (+11 more)

### Community 158 - "datetime"
Cohesion: 0.33
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 159 - "refresh_due"
Cohesion: 0.25
Nodes (6): freshness(), _latest(), _parse_build_time(), refresh_due(), loop(), test_automatic_updates_can_be_turned_off()

### Community 160 - "parse_cidr"
Cohesion: 0.29
Nodes (7): parse_cidr(), parse_options(), test_parse_cidr_normalizes(), test_parse_cidr_rejects(), test_parse_options_defaults(), test_parse_options_rejects(), test_unreadable_xml_is_an_error_not_an_empty_result()

### Community 161 - "save"
Cohesion: 0.38
Nodes (5): _file(), save(), github(), Service, service()

### Community 163 - "query-cache.test.ts"
Cohesion: 0.33
Nodes (3): load(), notify(), peek()

### Community 173 - "update"
Cohesion: 0.20
Nodes (5): update(), fake_scanners(), FakeScanners, fake_nmap(), test_destination_policy_applies_to_scans()

### Community 175 - "app/__init__.py"
Cohesion: 0.06
Nodes (27): build_component_report(), summary(), get_threats(), put_settings(), _view(), Config, _vista_home(), create_app() (+19 more)

### Community 176 - "Assets.tsx"
Cohesion: 0.05
Nodes (68): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, useAssets(), useCurrentFindings() (+60 more)

### Community 182 - "prepare"
Cohesion: 0.15
Nodes (7): check_range(), excluded(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target(), test_metadata_addresses_are_always_excluded(), test_public_range_needs_no_lab_listing_but_documentation_space_does()

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `clamav_signatures` to `test_kev.py`, `Button`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.349) - this node is a cross-community bridge._
- **Are the 68 inferred relationships involving `Finding` (e.g. with `analyze_finding()` and `propose_remediation()`) actually correct?**
  _`Finding` has 68 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12100840336134454 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Remediation.tsx`, `clamav_signatures`, `data.ts`?**
  _High betweenness centrality (0.346) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `clamav_signatures` to `test_vaoc.py`, `ops.py`, `IntelUpdate`, `app/__init__.py`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._