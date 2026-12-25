# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 321 files · ~303,962 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3960 nodes · 11481 edges · 149 communities (135 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 396 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a37a113a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- react
- Recon.tsx
- Activity.tsx
- test_zap.py
- process.py
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Button
- adapter.ts
- ai/service.py
- pdf_report.py
- models.py
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- ScanningView.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- nuclei.py
- adapter.ts
- test_discovery.py
- session.tsx
- build_command
- registry.py
- intel.py
- test_vaoc.py
- test_testssl.py
- Settings.tsx
- delta.py
- prepare
- VISTA UI Specification — 14 approved references
- notify.py
- migrations.py
- test_verification.py
- scanners.py
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- reporting/schedules.py
- test_kev.py
- Asset
- registry.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- test_correlate.py
- parse_target
- folders.py
- AssetCity.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- Assets.tsx
- test_discovery.py
- journey.mjs
- mock/recon.ts
- test_epss.py
- scripts
- test_ai.py
- test_notify.py
- ReportSchedule
- coverage_warning
- test_eval_harness.py
- compilerOptions
- json
- RegisterView.tsx
- Button.tsx
- Test results (actual, this session)
- vaoc.mjs
- cn
- ReasoningLayers.tsx
- PDF Security Scanner — Implementation & Test Report
- assets_import.py
- store.ts
- security.py
- VISTA UI reference implementation — final report
- ProcessResult
- Dashboard.tsx
- app/__init__.py
- ServiceOrbit.tsx
- VISTA — Environment Report
- load
- test_trivy.py
- scanning/settings.py
- AnalysisViews.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- reporting/schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- Scan
- test_logins.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- SurfaceStack.tsx
- parse_stats
- cvss.py
- ai/service.py
- VISTA — Setup, configuration and troubleshooting
- Scheduled scans: design
- os
- InvalidTarget
- ops/service.py
- eval/run.py
- AssetGalaxy.tsx
- App.tsx
- _iso
- CiaTriangleGauge.tsx
- VISTA accuracy run 1: OWASP Juice Shop
- test_cvss_activity.py
- VISTA — Backend API
- The pipeline in code
- conftest.py
- VISTA
- AttackScenario.tsx
- fetch
- RangeRefused
- build_command
- build_plan
- Progress
- test_scan_delta_alert.py
- time
- VISTA-Review-Runbook.md
- VistaRequest
- Configuration
- test_api.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `wait_for_scan()` - 84 edges
3. `Button` - 84 edges
4. `start_scan()` - 82 edges
5. `react` - 81 edges
6. `useSession()` - 76 edges
7. `SkeletonRows()` - 73 edges
8. `_execute()` - 66 edges
9. `Scan` - 66 edges
10. `errorMessage()` - 58 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`

## Communities (149 total, 14 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 1 - "local_setup.py"
Cohesion: 0.10
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "react"
Cohesion: 0.07
Nodes (49): framer-motion, react, react-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, useMediaQuery() (+41 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (37): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block (+29 more)

### Community 4 - "Activity.tsx"
Cohesion: 0.14
Nodes (29): ACTIVITY_POLL_MS, eventLink(), buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor() (+21 more)

### Community 5 - "test_zap.py"
Cohesion: 0.10
Nodes (26): parse_report(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_configured_jar_path_is_validated(), test_false_positives_and_unknown_risks() (+18 more)

### Community 6 - "process.py"
Cohesion: 0.08
Nodes (21): cancel(), forget(), kill_all(), kill_tree(), _popen_options(), run_tool(), ScanCancelled, alive() (+13 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.05
Nodes (98): react-router-dom, recharts, DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC (+90 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.12
Nodes (20): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+12 more)

### Community 13 - "Button"
Cohesion: 0.07
Nodes (107): useSecuritySettings(), useSession(), SeverityStrip(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator() (+99 more)

### Community 14 - "adapter.ts"
Cohesion: 0.20
Nodes (12): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, DEMO_SCANS (+4 more)

### Community 15 - "ai/service.py"
Cohesion: 0.14
Nodes (7): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list()

### Community 16 - "pdf_report.py"
Cohesion: 0.11
Nodes (10): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), included(), build_pdf_report() (+2 more)

### Community 17 - "models.py"
Cohesion: 0.06
Nodes (32): _texts(), validate_plan(), RemediationPlan, propose_remediation(), build_component_report(), summary(), begin_verification(), approve() (+24 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (31): detect_nuclei(), nikto_candidates(), nikto_output_formats(), _nikto_roots(), nikto_script_in(), perl_env(), _checkout(), fake_probe() (+23 more)

### Community 19 - "backend.ts"
Cohesion: 0.06
Nodes (50): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_ATTEMPTS (+42 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.06
Nodes (33): redactor_for(), _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts() (+25 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (60): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+52 more)

### Community 23 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (55): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+47 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.12
Nodes (20): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+12 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (28): Diagnosis, generate_diagnosis(), _acquire(), cancel_job(), _execute(), _finalize(), finalize_session(), FindingSink (+20 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (13): Event, test_full_settings_form_saves_and_is_used(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused() (+5 more)

### Community 27 - "start_scan"
Cohesion: 0.08
Nodes (26): update(), start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan(), scan(), test_bad_finding_queries_are_rejected() (+18 more)

### Community 28 - "nuclei.py"
Cohesion: 0.11
Nodes (27): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+19 more)

### Community 29 - "adapter.ts"
Cohesion: 0.09
Nodes (28): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+20 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.08
Nodes (18): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+10 more)

### Community 31 - "session.tsx"
Cohesion: 0.10
Nodes (26): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+18 more)

### Community 32 - "build_command"
Cohesion: 0.09
Nodes (25): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+17 more)

### Community 33 - "registry.py"
Cohesion: 0.15
Nodes (16): bash_candidates(), _bash_extra(), _browser_paths(), _bundled_driver(), detect_ajax(), _env_path(), _existing(), _is_git_perl() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.16
Nodes (15): clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_start(), start_clamav_update() (+7 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (26): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+18 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "Settings.tsx"
Cohesion: 0.05
Nodes (28): isFolderScanner(), EMPTY, entries, Entry, listeners, load(), notify(), peek() (+20 more)

### Community 38 - "delta.py"
Cohesion: 0.09
Nodes (14): cancel_scan(), scan_delta(), alert_message(), compute(), logins_used(), new_by_severity(), previous_scan(), summary() (+6 more)

### Community 39 - "prepare"
Cohesion: 0.11
Nodes (11): FolderTarget, _job_spec(), prepare(), SubmissionError, Target, OptionError, parse_options(), target_url() (+3 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (20): _actor(), get_settings(), put_settings(), test(), _body(), deliver(), DeliveryError, _file() (+12 more)

### Community 42 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 43 - "test_verification.py"
Cohesion: 0.19
Nodes (16): cancel_job(), ScanJob, reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected() (+8 more)

### Community 44 - "scanners.py"
Cohesion: 0.24
Nodes (9): _actor(), database_info(), get_scanner(), list_scanners(), logs(), put_security_settings(), redact(), run_diagnostics() (+1 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.08
Nodes (32): cancel_sweep(), ReconHost, ReconSweep, utcnow(), mark_interrupted(), loop(), cancel(), create() (+24 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (32): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+24 more)

### Community 48 - "reporting/schedules.py"
Cohesion: 0.17
Nodes (10): choices(), is_due(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug() (+2 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (32): get_kev_status(), is_running(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "Asset"
Cohesion: 0.09
Nodes (25): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+17 more)

### Community 51 - "registry.py"
Cohesion: 0.08
Nodes (43): put_scanner_settings(), browser_version(), _check(), _clean(), detect_all(), detect_bash(), detect_java(), detect_nikto() (+35 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.04
Nodes (42): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, vite@^8.4.6, electron, playwright-core, vite (+34 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (16): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+8 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (55): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+47 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.23
Nodes (15): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 58 - "folders.py"
Cohesion: 0.19
Nodes (12): canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), same(), _within() (+4 more)

### Community 59 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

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

### Community 64 - "Assets.tsx"
Cohesion: 0.22
Nodes (17): groupOf(), band(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets(), Filter (+9 more)

### Community 65 - "test_discovery.py"
Cohesion: 0.14
Nodes (11): jobs_findings(), _serve(), _Site, test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published() (+3 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

### Community 68 - "test_epss.py"
Cohesion: 0.11
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.07
Nodes (22): AIAnalysis, FakeResponse, test_a_malformed_response_is_re_asked_once(), test_analysis_prompt_carries_cvss_metric_guidance(), test_analysis_without_key_is_unavailable_not_fabricated(), test_chat_is_grounded_in_workspace_data(), test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys() (+14 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.24
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 74 - "test_eval_harness.py"
Cohesion: 0.18
Nodes (11): build_finding(), evaluate(), predicted_band(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor() (+3 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "json"
Cohesion: 0.21
Nodes (12): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss() (+4 more)

### Community 77 - "RegisterView.tsx"
Cohesion: 0.08
Nodes (38): FindingSeed, compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack() (+30 more)

### Community 78 - "Button.tsx"
Cohesion: 0.14
Nodes (8): ButtonProps, IconButtonProps, Size, SIZES, Variant, VARIANTS, ErrorBoundary, State

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "cn"
Cohesion: 0.06
Nodes (88): lucide-react, useAnalysis(), useFinding(), useFindingRemediation(), ActivityTimeline(), KIND_ICON, tone(), CommandConsole() (+80 more)

### Community 82 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 85 - "store.ts"
Cohesion: 0.27
Nodes (10): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+2 more)

### Community 86 - "security.py"
Cohesion: 0.24
Nodes (4): require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ProcessResult"
Cohesion: 0.08
Nodes (24): update_templates(), _now(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state() (+16 more)

### Community 89 - "Dashboard.tsx"
Cohesion: 0.07
Nodes (73): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+65 more)

### Community 90 - "app/__init__.py"
Cohesion: 0.11
Nodes (18): Config, create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging(), start_monitor(), start() (+10 more)

### Community 91 - "ServiceOrbit.tsx"
Cohesion: 0.21
Nodes (11): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+3 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "load"
Cohesion: 0.20
Nodes (8): get_scanner_settings(), get_security_settings(), _quarantine_folders(), load(), _merge(), test_login_names_must_be_text(), cfg(), _reset_template_update()

### Community 94 - "test_trivy.py"
Cohesion: 0.12
Nodes (25): parse_report(), project(), report(), _scan(), _submit(), test_a_folder_scan_can_be_scheduled(), test_a_missing_folder_is_reported(), test_a_project_with_nothing_to_read_is_flagged_not_called_clean() (+17 more)

### Community 95 - "scanning/settings.py"
Cohesion: 0.29
Nodes (6): _file(), _int(), SettingsError, validate_defaults(), _write(), test_lab_target_settings_are_validated()

### Community 96 - "AnalysisViews.tsx"
Cohesion: 0.22
Nodes (18): firstWords(), scenarioSteps(), parseCiaFromVector(), RingGauge(), Analysis, evidenceOf(), Facts(), FindingTitle() (+10 more)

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

### Community 101 - "reporting/schedules.py"
Cohesion: 0.22
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.08
Nodes (29): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+21 more)

### Community 105 - "test_logins.py"
Cohesion: 0.05
Nodes (38): list_logins(), on_stderr(), allowed(), check(), for_target(), get(), Login, LoginError (+30 more)

### Community 111 - "builder.py"
Cohesion: 0.17
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.06
Nodes (51): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+43 more)

### Community 113 - "SurfaceStack.tsx"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "cvss.py"
Cohesion: 0.12
Nodes (16): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+8 more)

### Community 116 - "ai/service.py"
Cohesion: 0.06
Nodes (33): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), analyze_finding() (+25 more)

### Community 117 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 118 - "Scheduled scans: design"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 119 - "os"
Cohesion: 0.11
Nodes (19): _run_verification(), _vista_home(), clean_leftovers(), remove_file(), build_command(), exposure_findings(), parse_ports(), ToolFailed (+11 more)

### Community 120 - "InvalidTarget"
Cohesion: 0.12
Nodes (14): _asset_lookup(), get_scan(), list_scans(), start_scan(), _lab_target(), _allowed_by_lab(), _internal(), _port() (+6 more)

### Community 121 - "ops/service.py"
Cohesion: 0.09
Nodes (35): list_events(), get_analysis(), _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs() (+27 more)

### Community 122 - "eval/run.py"
Cohesion: 0.33
Nodes (4): model_predict(), load_dataset(), main(), run()

### Community 123 - "AssetGalaxy.tsx"
Cohesion: 0.11
Nodes (24): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+16 more)

### Community 124 - "App.tsx"
Cohesion: 0.07
Nodes (46): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+38 more)

### Community 125 - "_iso"
Cohesion: 0.14
Nodes (5): _duration(), IntelUpdate, _iso(), _json_list(), _record_finish()

### Community 126 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_cvss_activity.py"
Cohesion: 0.15
Nodes (13): severity_band(), current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_activity_filters_and_limits(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss() (+5 more)

### Community 129 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 130 - "The pipeline in code"
Cohesion: 0.25
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.09
Nodes (13): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+5 more)

### Community 132 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 133 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 134 - "fetch"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, worker(), boom()

### Community 136 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), free_port(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (18): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+10 more)

### Community 139 - "test_scan_delta_alert.py"
Cohesion: 0.53
Nodes (4): _scan_events(), test_baseline_scan_raises_no_alert(), test_rescan_with_a_new_finding_alerts(), test_rescan_with_nothing_new_raises_no_alert()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.382) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `cn`, `Dashboard.tsx`, `intel.py`?**
  _High betweenness centrality (0.381) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.06874669487043893 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `app/__init__.py`, `test_vaoc.py`?**
  _High betweenness centrality (0.194) - this node is a cross-community bridge._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11153846153846154 - nodes in this community are weakly interconnected._
- **Should `Activity.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14193548387096774 - nodes in this community are weakly interconnected._