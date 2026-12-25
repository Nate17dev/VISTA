# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 332 files · ~312,831 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4167 nodes · 11994 edges · 143 communities (130 shown, 13 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 420 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4c5b92ab`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- App.tsx
- Recon.tsx
- Event
- scanning/coverage.py
- process.py
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- Simulator.tsx
- Button
- with
- harness.py
- json
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- types.ts
- ScanningView.tsx
- ops/verify.py
- jobs.py
- scanning/settings.py
- start_scan
- re
- adapter.ts
- test_discovery.py
- ServiceOrbit.tsx
- build_command
- registry.py
- intel.py
- utcnow
- test_testssl.py
- api/recon.py
- AssetSkyline.tsx
- prepare
- VISTA UI Specification — 14 approved references
- notify.py
- Flask
- test_verification.py
- coverage.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- react
- threading
- test_coverage.py
- generate.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- test_correlate.py
- parse_target
- re
- ui-ai-shots.mjs
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- VulnerabilityDetails.tsx
- ThreatGlobe.tsx
- journey.mjs
- adapter.ts
- test_epss.py
- scripts
- test_ai.py
- test_notify.py
- reporting/schedules.py
- diagnose
- options.py
- compilerOptions
- test_eval_harness.py
- pdf.py
- tools.py
- Test results (actual, this session)
- vaoc.mjs
- PageHeader
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- models.py
- main.ts
- app/__init__.py
- VISTA UI reference implementation — final report
- start_template_update
- Scans.tsx
- security.py
- migrations.py
- VISTA — Environment Report
- findings.py
- test_trivy.py
- scanning/settings.py
- scans.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- test_report_schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- Scan
- test_logins.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- delta.py
- parse_stats
- test_cvss_activity.py
- ai/service.py
- evaluate
- mock/recon.ts
- os
- assets_import.py
- ops/service.py
- VISTA — Setup, configuration and troubleshooting
- test_api.py
- session.tsx
- Asset
- VISTA — Frontend Integration Map
- VISTA accuracy run 1: OWASP Juice Shop
- TrivyOptions
- _internal
- The pipeline in code
- conftest.py
- eval/run.py
- _Site
- VISTA — Backend API
- VISTA
- test_zap.py
- RangeRefused
- VISTA-Review-Runbook.md
- VistaRequest

## God Nodes (most connected - your core abstractions)
1. `cn()` - 178 edges
2. `wait_for_scan()` - 86 edges
3. `start_scan()` - 84 edges
4. `react` - 84 edges
5. `Button` - 81 edges
6. `useSession()` - 76 edges
7. `SkeletonRows()` - 73 edges
8. `Scan` - 66 edges
9. `_execute()` - 66 edges
10. `Finding` - 62 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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

## Communities (143 total, 13 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 1 - "local_setup.py"
Cohesion: 0.07
Nodes (18): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), available_models(), _known_hosts() (+10 more)

### Community 2 - "App.tsx"
Cohesion: 0.06
Nodes (55): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, CoveragePage, DashboardPage, ACTIVITY_POLL_MS (+47 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (38): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor() (+30 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (17): _texts(), validate_plan(), Event, finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged() (+9 more)

### Community 5 - "scanning/coverage.py"
Cohesion: 0.14
Nodes (19): _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _gap(), _inspect(), _is_tls() (+11 more)

### Community 6 - "process.py"
Cohesion: 0.06
Nodes (28): _acquire(), without_secrets(), cancel(), forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+20 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.06
Nodes (76): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+68 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "Simulator.tsx"
Cohesion: 0.05
Nodes (52): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), Row, SortKey (+44 more)

### Community 13 - "Button"
Cohesion: 0.07
Nodes (123): useDatabase(), useLogs(), useNotificationSettings(), useScanners(), useScannerSettings(), useScanSchedules(), useSecuritySettings(), useSession() (+115 more)

### Community 14 - "with"
Cohesion: 0.06
Nodes (35): defaults, name, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+27 more)

### Community 15 - "harness.py"
Cohesion: 0.13
Nodes (8): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list(), model_predict()

### Community 16 - "json"
Cohesion: 0.12
Nodes (19): AIError, chat(), _raise_for_status(), analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), RemediationPlan (+11 more)

### Community 17 - "record"
Cohesion: 0.10
Nodes (24): local_setup_run(), run_analysis(), begin_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export() (+16 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (34): detect_nikto(), detect_perl(), _file_readable(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version() (+26 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.13
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.14
Nodes (26): analyze(), build_pdf(), finding_ids(), stream_obj(), test_api_csv_export_neutralizes_formulas(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads() (+18 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (64): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+56 more)

### Community 23 - "ScanningView.tsx"
Cohesion: 0.07
Nodes (70): DemoNote(), PipelineHero(), RingGauge(), byReported(), CARD, ENGINE_TONE, EngineModel, engineModels() (+62 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (27): assess(), Diagnosis, generate_diagnosis(), _alert_new_findings(), cancel_job(), cancel_session(), create_session(), _execute() (+19 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.18
Nodes (12): put_scanner_settings(), invalidate(), _file(), _int(), _lab_target(), load(), _merge(), SettingsError (+4 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (44): start_scan(), wait_for_scan(), scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_a_signed_out_zap_scan_has_no_login(), test_scans_are_compared_only_with_the_same_login() (+36 more)

### Community 28 - "re"
Cohesion: 0.07
Nodes (40): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+32 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (29): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+21 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.08
Nodes (27): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+19 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (21): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+13 more)

### Community 32 - "build_command"
Cohesion: 0.10
Nodes (21): _job_spec(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), Target (+13 more)

### Community 33 - "registry.py"
Cohesion: 0.11
Nodes (28): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), detect_ajax(), detect_java(), detect_zap() (+20 more)

### Community 34 - "intel.py"
Cohesion: 0.15
Nodes (15): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+7 more)

### Community 35 - "utcnow"
Cohesion: 0.09
Nodes (26): detections(), matching(), parse(), _ps_date(), is_running(), _quarantine_folders(), verify(), fake_detect() (+18 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "api/recon.py"
Cohesion: 0.15
Nodes (15): create_range(), get_range(), get_sweep(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+7 more)

### Community 38 - "AssetSkyline.tsx"
Cohesion: 0.08
Nodes (47): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+39 more)

### Community 39 - "prepare"
Cohesion: 0.13
Nodes (13): FolderTarget, prepare(), API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design (+5 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (20): _actor(), get_settings(), put_settings(), test(), _body(), deliver(), DeliveryError, _file() (+12 more)

### Community 42 - "Flask"
Cohesion: 0.12
Nodes (10): list_events(), list_coverage(), build_component_report(), summary(), create_app(), handle_404(), serve_spa(), _serve_spa() (+2 more)

### Community 43 - "test_verification.py"
Cohesion: 0.14
Nodes (18): run_tool(), ScanCancelled, ensure_safe_argument(), reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed() (+10 more)

### Community 44 - "coverage.ts"
Cohesion: 0.13
Nodes (23): useCoverage(), COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot(), missing() (+15 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.10
Nodes (29): cancel_sweep(), ReconSweep, utcnow(), mark_interrupted(), latest(), monitor_once(), _persist(), start_monitor() (+21 more)

### Community 47 - "test_recon.py"
Cohesion: 0.11
Nodes (35): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+27 more)

### Community 48 - "react"
Cohesion: 0.04
Nodes (94): framer-motion, lucide-react, react, react-dom, react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now (+86 more)

### Community 49 - "threading"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "test_coverage.py"
Cohesion: 0.18
Nodes (27): area(), job(), nmap(), report(), test_a_clean_recent_scan_is_checked(), test_a_failed_or_stale_scan_does_not_count_for_a_port(), test_a_narrower_rescan_does_not_hide_a_fuller_recent_one(), test_a_newer_failure_does_not_erase_an_older_result_but_is_said() (+19 more)

### Community 51 - "generate.py"
Cohesion: 0.11
Nodes (10): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), included(), build_pdf_report() (+2 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.16
Nodes (16): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+8 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.17
Nodes (19): check(), _allowed_by_lab(), check_destination(), DestinationRefused, parse_target(), _port(), resolve(), InvalidTarget (+11 more)

### Community 58 - "re"
Cohesion: 0.11
Nodes (17): _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string(), NotAPdf (+9 more)

### Community 59 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^45.8.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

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
Cohesion: 0.12
Nodes (12): normalize_target(), _run_scan_to_end(), test_invalid_targets_are_rejected(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_runner_refuses_an_unnormalized_target() (+4 more)

### Community 64 - "VulnerabilityDetails.tsx"
Cohesion: 0.06
Nodes (82): useAnalysis(), useFinding(), useFindingRemediation(), ActivityTimeline(), tone(), HudFrame(), ChamberTarget, cveUrl() (+74 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "adapter.ts"
Cohesion: 0.16
Nodes (15): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+7 more)

### Community 68 - "test_epss.py"
Cohesion: 0.09
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.06
Nodes (28): AIAnalysis, FakeResponse, test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_cvss_metric_guidance(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss() (+20 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.11
Nodes (22): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+14 more)

### Community 73 - "diagnose"
Cohesion: 0.10
Nodes (26): _check(), _clean(), detect_all(), detect_bash(), detect_nmap(), detect_nuclei(), detect_testssl(), detect_trivy() (+18 more)

### Community 74 - "options.py"
Cohesion: 0.15
Nodes (11): download_report(), _format(), generate_report(), _path(), choices(), render(), apply(), _flag() (+3 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_eval_harness.py"
Cohesion: 0.18
Nodes (11): build_finding(), evaluate(), predicted_band(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor() (+3 more)

### Community 77 - "pdf.py"
Cohesion: 0.16
Nodes (10): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+2 more)

### Community 78 - "tools.py"
Cohesion: 0.19
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "PageHeader"
Cohesion: 0.12
Nodes (19): EASE, LoginScreen(), SecurityScore(), TONE, DOT, GLYPH_BG, StatusGlyph(), StatusTone (+11 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.07
Nodes (53): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+45 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "models.py"
Cohesion: 0.10
Nodes (13): _duration(), _iso(), _json_list(), ReconHost, ToolHealthCheck, _uuid(), _asset(), test_bad_files_are_refused() (+5 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "app/__init__.py"
Cohesion: 0.17
Nodes (6): Config, _vista_home(), configure_logging(), main(), pick_free_port(), resolve_static_folder()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.10
Nodes (19): ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+11 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.04
Nodes (57): useReportSchedules(), useScanCoverage(), useScanDelta(), useScanFindings(), useSiteLogins(), ASSET_HEX, AssetSlice, DonutTooltip() (+49 more)

### Community 90 - "security.py"
Cohesion: 0.24
Nodes (4): require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 91 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "findings.py"
Cohesion: 0.29
Nodes (8): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev()

### Community 94 - "test_trivy.py"
Cohesion: 0.05
Nodes (42): redact(), canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), same() (+34 more)

### Community 95 - "scanning/settings.py"
Cohesion: 0.14
Nodes (17): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_security_settings() (+9 more)

### Community 96 - "scans.py"
Cohesion: 0.18
Nodes (8): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan()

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

### Community 101 - "test_report_schedules.py"
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.11
Nodes (11): Scan, finding(), test_scans_without_jobs_are_not_guessed(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline() (+3 more)

### Community 105 - "test_logins.py"
Cohesion: 0.05
Nodes (34): allowed(), check(), clean_leftovers(), for_target(), get(), Login, LoginError, _names() (+26 more)

### Community 111 - "builder.py"
Cohesion: 0.17
Nodes (8): build(), _count(), _coverage(), _cvss_band(), executive_summary(), timeline(), sentence(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.06
Nodes (52): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+44 more)

### Community 113 - "delta.py"
Cohesion: 0.21
Nodes (8): alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary(), test_alert_message_orders_severities_worst_first(), test_alert_message_singular()

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.10
Nodes (21): base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band(), version_of() (+13 more)

### Community 116 - "ai/service.py"
Cohesion: 0.17
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 117 - "evaluate"
Cohesion: 0.22
Nodes (6): evaluate(), for_assets(), for_scan(), _login_hosts(), test_a_folder_only_has_dependencies(), test_an_asset_never_scanned_has_nothing_checked()

### Community 118 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

### Community 119 - "os"
Cohesion: 0.14
Nodes (22): _run_verification(), Finding, ScanJob, remove_file(), build_command(), exposure_findings(), parse_ports(), ToolFailed (+14 more)

### Community 120 - "assets_import.py"
Cohesion: 0.20
Nodes (7): _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), _cell(), to_csv()

### Community 121 - "ops/service.py"
Cohesion: 0.10
Nodes (25): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+17 more)

### Community 122 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 124 - "session.tsx"
Cohesion: 0.09
Nodes (28): useSummary(), useTools(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator() (+20 more)

### Community 125 - "Asset"
Cohesion: 0.14
Nodes (11): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+3 more)

### Community 126 - "VISTA — Frontend Integration Map"
Cohesion: 0.29
Nodes (6): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "TrivyOptions"
Cohesion: 0.25
Nodes (6): build_command(), OptionError, parse_options(), process_env(), TrivyOptions, test_command_and_environment()

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.09
Nodes (13): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+5 more)

### Community 132 - "eval/run.py"
Cohesion: 0.43
Nodes (3): load_dataset(), main(), run()

### Community 134 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 136 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 137 - "test_zap.py"
Cohesion: 0.05
Nodes (51): ajax_job(), build_command(), build_plan(), free_port(), log_tail(), OptionError, origin(), outside() (+43 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `threading`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.383) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0673758865248227 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `VulnerabilityDetails.tsx`, `intel.py`, `session.tsx`?**
  _High betweenness centrality (0.382) - this node is a cross-community bridge._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `utcnow`, `threading`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10853658536585366 - nodes in this community are weakly interconnected._
- **Should `Event` be split into smaller, more focused modules?**
  _Cohesion score 0.08143939393939394 - nodes in this community are weakly interconnected._