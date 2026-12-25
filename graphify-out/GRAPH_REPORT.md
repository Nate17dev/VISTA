# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 322 files · ~304,177 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3986 nodes · 11577 edges · 141 communities (134 shown, 7 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 440 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0fbf2345`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- local_setup.py
- react
- Recon.tsx
- Activity.tsx
- Tools.tsx
- process.py
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- findings.ts
- Button
- with
- ai/service.py
- nim_client.py
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- analyze
- types.ts
- ScanningView.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- nuclei.py
- adapter.ts
- test_discovery.py
- ServiceOrbit.tsx
- build_command
- registry.py
- intel.py
- utcnow
- test_testssl.py
- api/recon.py
- ScanSchedule
- prepare
- VISTA UI Specification — 14 approved references
- notify.py
- migrations.py
- test_verification.py
- test_scan_schedules.py
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- Analyst.tsx
- test_kev.py
- test_pdf_scanner.py
- generate.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- test_correlate.py
- parse_target
- SkeletonRows
- ui-ai-shots.mjs
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- priority.ts
- ThreatGlobe.tsx
- journey.mjs
- mock/recon.ts
- test_epss.py
- scripts
- test_ai.py
- test_notify.py
- ReportSchedule
- coverage_warning
- Redactor
- compilerOptions
- scheduling.py
- surface.ts
- tools.py
- Test results (actual, this session)
- vaoc.mjs
- cn
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- pdf.py
- main.ts
- reporting/schedules.py
- VISTA UI reference implementation — final report
- start_template_update
- Dashboard.tsx
- app/__init__.py
- test_report_schedules.py
- VISTA — Environment Report
- findings.py
- test_trivy.py
- scanning/settings.py
- ScanJob
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- TrivyOptions
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- Scan
- test_logins.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- reports.py
- _execute
- cvss.py
- ai/service.py
- defender.py
- options.py
- os
- assets_import.py
- post
- VISTA — Setup, configuration and troubleshooting
- AssetCity.tsx
- query.ts
- models.py
- VISTA — Frontend Integration Map
- VISTA accuracy run 1: OWASP Juice Shop
- upgrade
- _Stage
- The pipeline in code
- conftest.py
- re
- test_scan_delta.py
- VISTA — Backend API
- peek
- VISTA
- test_zap.py
- fetch
- VISTA-Review-Runbook.md
- VistaRequest

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 93 edges
3. `wait_for_scan()` - 84 edges
4. `start_scan()` - 82 edges
5. `SkeletonRows()` - 81 edges
6. `react` - 81 edges
7. `useSession()` - 76 edges
8. `Scan` - 74 edges
9. `_execute()` - 67 edges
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (141 total, 7 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.08
Nodes (29): Analysis, severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted() (+21 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), test_model_family_matching() (+2 more)

### Community 2 - "react"
Cohesion: 0.05
Nodes (61): framer-motion, lucide-react, react, react-dom, ActivityPage, AnalystPage, App(), AssetsPage (+53 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.15
Nodes (26): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort(), isWebPort() (+18 more)

### Community 4 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 5 - "Tools.tsx"
Cohesion: 0.10
Nodes (49): DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator(), StatusTone, TEXT, TONE_RGB (+41 more)

### Community 6 - "process.py"
Cohesion: 0.07
Nodes (31): cancel(), forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult (+23 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.06
Nodes (79): react-router-dom, DemoNote(), RingGauge(), ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice (+71 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "findings.ts"
Cohesion: 0.12
Nodes (22): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+14 more)

### Community 13 - "Button"
Cohesion: 0.09
Nodes (81): useScanSchedules(), useSecuritySettings(), useSiteLogins(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR (+73 more)

### Community 14 - "with"
Cohesion: 0.06
Nodes (35): defaults, name, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+27 more)

### Community 15 - "ai/service.py"
Cohesion: 0.14
Nodes (9): BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list(), _call_structured() (+1 more)

### Community 16 - "nim_client.py"
Cohesion: 0.10
Nodes (17): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), chat_system_prompt(), chat() (+9 more)

### Community 17 - "record"
Cohesion: 0.10
Nodes (22): _texts(), validate_plan(), begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding() (+14 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (31): nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nmap_version(), perl_env(), validate_path(), cfg() (+23 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.13
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "analyze"
Cohesion: 0.12
Nodes (19): analyze(), _Budget, _decode_name(), _describe_attachment(), _finding(), _inflate(), NotAPdf, _Obj (+11 more)

### Community 22 - "types.ts"
Cohesion: 0.04
Nodes (75): SessionState, DataMode, modeListeners, StartScanInput, AppInfo, BackendResult, BackendState, BackendStatus (+67 more)

### Community 23 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (59): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+51 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.12
Nodes (13): Diagnosis, generate_diagnosis(), _acquire(), ProgressRecorder, _read_shared_urls(), _release(), _scan_dir(), _share_zap_urls() (+5 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (12): no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused(), test_invalid_plan_from_model_is_rejected(), test_markdown_export_neutralizes_model_markup() (+4 more)

### Community 27 - "start_scan"
Cohesion: 0.05
Nodes (52): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories() (+44 more)

### Community 28 - "nuclei.py"
Cohesion: 0.21
Nodes (14): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+6 more)

### Community 29 - "adapter.ts"
Cohesion: 0.05
Nodes (53): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), demoCounts, demoRequest() (+45 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.06
Nodes (27): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+19 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 32 - "build_command"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 33 - "registry.py"
Cohesion: 0.06
Nodes (63): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+55 more)

### Community 34 - "intel.py"
Cohesion: 0.21
Nodes (9): clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), write_freshclam_conf(), test_cvd_header_and_signature_freshness() (+1 more)

### Community 35 - "utcnow"
Cohesion: 0.07
Nodes (40): ToolHealthCheck, utcnow(), mark_interrupted(), _dir_status(), effective_state(), environment(), history(), is_running() (+32 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (22): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+14 more)

### Community 37 - "api/recon.py"
Cohesion: 0.13
Nodes (18): _apply_authorization(), get_asset(), list_assets(), set_authorization(), set_details(), _text(), create_range(), get_range() (+10 more)

### Community 38 - "ScanSchedule"
Cohesion: 0.22
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 39 - "prepare"
Cohesion: 0.10
Nodes (15): FolderTarget, create_session(), prepare(), SubmissionError, API, Data: migration 8 (needs approval), Decisions to confirm, Interface (+7 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (21): _actor(), get_settings(), put_settings(), test(), _body(), deliver(), DeliveryError, _file() (+13 more)

### Community 42 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.08
Nodes (21): IntelUpdate, _record_finish(), _record_start(), start_clamav_update(), worker(), start_kev_update(), worker(), fetch() (+13 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.09
Nodes (28): cancel_sweep(), ReconHost, ReconSweep, cancel(), check_range(), current_view(), discovered(), _end() (+20 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+25 more)

### Community 48 - "Analyst.tsx"
Cohesion: 0.07
Nodes (54): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), useAnalysis(), at(), EXTRA_NAV (+46 more)

### Community 49 - "test_kev.py"
Cohesion: 0.12
Nodes (27): is_running(), home(), invalidate(), _load(), lookup(), matches(), parse(), path() (+19 more)

### Community 50 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 51 - "generate.py"
Cohesion: 0.12
Nodes (9): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included(), build_pdf_report(), _t() (+1 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.21
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+6 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.13
Nodes (20): check(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+12 more)

### Community 58 - "SkeletonRows"
Cohesion: 0.21
Nodes (20): band(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside(), exportAssets(), Filter, GalaxyDetail() (+12 more)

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
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "test_security.py"
Cohesion: 0.11
Nodes (14): create_asset(), InvalidTarget, normalize_target(), _run_scan_to_end(), test_invalid_targets_are_rejected(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup() (+6 more)

### Community 64 - "priority.ts"
Cohesion: 0.08
Nodes (40): daysSince(), ENV_WEIGHT, ROLE_LABEL, roleOf(), Service, STALE_DAYS, subnetOf(), useAssetModels() (+32 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 68 - "test_epss.py"
Cohesion: 0.10
Nodes (28): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+20 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.06
Nodes (38): analysis_messages(), finding_context(), remediation_messages(), analyze_finding(), run_analysis(), AIAnalysis, FakeResponse, nim() (+30 more)

### Community 71 - "test_notify.py"
Cohesion: 0.19
Nodes (8): _event(), _rescan(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failure_is_reported_without_the_url(), test_new_findings_are_sent_after_a_rescan(), test_not_sent_when_switched_off_or_below_the_threshold()

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 74 - "Redactor"
Cohesion: 0.16
Nodes (7): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 77 - "surface.ts"
Cohesion: 0.19
Nodes (13): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+5 more)

### Community 78 - "tools.py"
Cohesion: 0.20
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "cn"
Cohesion: 0.07
Nodes (73): useFinding(), useFindingRemediation(), HudFrame(), Icon(), NODE, SAY, StageTrack(), STARTED (+65 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.05
Nodes (67): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+59 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "pdf.py"
Cohesion: 0.14
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "reporting/schedules.py"
Cohesion: 0.18
Nodes (10): is_due(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug(), start() (+2 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.11
Nodes (19): invalidate(), start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+11 more)

### Community 89 - "Dashboard.tsx"
Cohesion: 0.09
Nodes (59): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAssets() (+51 more)

### Community 90 - "app/__init__.py"
Cohesion: 0.08
Nodes (19): build_component_report(), summary(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa() (+11 more)

### Community 91 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "findings.py"
Cohesion: 0.24
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.08
Nodes (37): canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), same(), _within() (+29 more)

### Community 95 - "scanning/settings.py"
Cohesion: 0.12
Nodes (22): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+14 more)

### Community 96 - "ScanJob"
Cohesion: 0.18
Nodes (10): database_info(), cancel_job(), cancel_scan(), ScanJob, cancel_job(), cancel_session(), finalize_session(), _finish() (+2 more)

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

### Community 101 - "TrivyOptions"
Cohesion: 0.16
Nodes (9): _job_spec(), Target, build_command(), OptionError, parse_options(), process_env(), TrivyOptions, test_command_and_environment() (+1 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.07
Nodes (22): workspace_summary(), _asset_lookup(), get_scan(), list_scans(), scan_delta(), start_scan(), Scan, alert_message() (+14 more)

### Community 105 - "test_logins.py"
Cohesion: 0.05
Nodes (37): list_logins(), allowed(), check(), clean_leftovers(), for_target(), get(), Login, LoginError (+29 more)

### Community 111 - "builder.py"
Cohesion: 0.17
Nodes (9): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), to_json() (+1 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.15
Nodes (15): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+7 more)

### Community 113 - "reports.py"
Cohesion: 0.24
Nodes (7): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render()

### Community 114 - "_execute"
Cohesion: 0.09
Nodes (14): _execute(), on_stderr(), FindingSink, build_command(), exposure_findings(), parse_ports(), error_warning(), last_stats() (+6 more)

### Community 115 - "cvss.py"
Cohesion: 0.18
Nodes (10): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+2 more)

### Community 116 - "ai/service.py"
Cohesion: 0.16
Nodes (14): api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view(), save() (+6 more)

### Community 117 - "defender.py"
Cohesion: 0.24
Nodes (5): detections(), matching(), parse(), _ps_date(), test_defender_parse_and_match()

### Community 118 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 119 - "os"
Cohesion: 0.18
Nodes (17): _run_verification(), Finding, ToolFailed, _available(), _login(), _nuclei_target(), _nuclei_template(), retest() (+9 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "post"
Cohesion: 0.15
Nodes (18): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+10 more)

### Community 122 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 123 - "AssetCity.tsx"
Cohesion: 0.33
Nodes (8): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade(), Asset

### Community 124 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 125 - "models.py"
Cohesion: 0.08
Nodes (15): list_events(), import_assets(), Asset, _duration(), Event, _iso(), _json_list(), _uuid() (+7 more)

### Community 126 - "VISTA — Frontend Integration Map"
Cohesion: 0.22
Nodes (4): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), VISTA — Frontend Integration Map

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "upgrade"
Cohesion: 0.25
Nodes (7): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 129 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.08
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 132 - "re"
Cohesion: 0.25
Nodes (3): _classify_url(), _literal_string(), _string_after()

### Community 133 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 134 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 136 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 137 - "test_zap.py"
Cohesion: 0.05
Nodes (44): parse_java_major(), ajax_job(), build_command(), build_plan(), free_port(), log_tail(), OptionError, origin() (+36 more)

### Community 138 - "fetch"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, worker(), boom()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `VISTA PHOENIX — Session 3 Report (2026-11-25)` to `Tools.tsx`?**
  _High betweenness centrality (0.361) - this node is a cross-community bridge._
- **Should `harness.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07993966817496229 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Tools.tsx` to `Button`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `cn`, `Dashboard.tsx`, `SkeletonRows`?**
  _High betweenness centrality (0.360) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10826210826210826 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `VISTA PHOENIX — Session 3 Report (2026-11-25)` to `post`, `intel.py`, `utcnow`, `process.py`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.04965920155793573 - nodes in this community are weakly interconnected._
- **Should `Activity.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1471264367816092 - nodes in this community are weakly interconnected._