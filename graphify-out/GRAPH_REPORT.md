# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 314 files · ~294,658 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3799 nodes · 10807 edges · 163 communities (136 shown, 27 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 346 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d35654e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- Analyst.tsx
- Recon.tsx
- record
- cn
- time
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- priority.ts
- Recon.tsx
- test_scan_schedules.py
- types.ts
- pdf_report.py
- nim_client.py
- re
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- useSession
- Activity.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- nuclei.py
- adapter.ts
- discovery.py
- SkeletonRows
- build_command
- registry.py
- intel.py
- test_vaoc.py
- test_testssl.py
- models.py
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- notify.py
- Scans.tsx
- ScanJob
- pdf-scanner.mjs
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- api/recon.py
- test_recon.py
- options.py
- test_kev.py
- test_zap.py
- ai/settings.py
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- Badge.tsx
- parse_target
- security.py
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- Asset
- _execute
- Reports.tsx
- journey.mjs
- scanning/settings.py
- pdf.py
- scripts
- json
- test_notify.py
- ReportSchedule
- prepare
- test_unterminated_objects_parse_in_linear_time
- compilerOptions
- priority.ts
- migrations.py
- ReasoningLayers.tsx
- Test results (actual, this session)
- vaoc.mjs
- AnalysisViews.tsx
- test_security.py
- PDF Security Scanner — Implementation & Test Report
- prepare
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- VISTA — Initial Architecture Audit
- ScanningView.tsx
- cli.py
- _iso
- VISTA — Environment Report
- app/__init__.py
- targets.py
- test_epss.py
- SurfaceStack.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- reporting/schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- builder.py
- generate.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- _Stage
- scanning/schedules.py
- assets_import.py
- nuclei.py
- cvss.py
- test_discovery.py
- options.py
- scanning/verify.py
- utcnow
- soft404.py
- react
- ThreatGlobe.tsx
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- ServiceOrbit.tsx
- The pipeline in code
- conftest.py
- same_origin
- main.tsx
- _job_spec
- origin_of
- test_scan_delta.py
- build_plan
- AssetCity.tsx
- allowScripts
- VISTA-Review-Runbook.md
- VistaRequest
- AttackScenario.tsx
- package.json
- RangeRefused
- mock/recon.ts
- _internal
- Scan
- author
- prettier@^3.9.8
- @types/node@^22.7.4

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 80 edges
3. `start_scan()` - 75 edges
4. `useSession()` - 74 edges
5. `wait_for_scan()` - 73 edges
6. `Button` - 73 edges
7. `SkeletonRows()` - 65 edges
8. `errorMessage()` - 56 edges
9. `record()` - 56 edges
10. `invalidate()` - 55 edges

## Surprising Connections (you probably didn't know these)
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `Tests (all executed 2026-11-25, this session)` --references--> `parse()`  [INFERRED]
  reports/VISTA_PHOENIX_SESSION3_REPORT.md → backend/app/ops/kev.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/notifications.py -> backend/app/notify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`

## Communities (163 total, 27 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.07
Nodes (32): analysis_messages(), finding_context(), remediation_messages(), parse(), severity_band(), build_finding(), evaluate(), model_predict() (+24 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Analyst.tsx"
Cohesion: 0.06
Nodes (62): Assistant(), Message, RobotFace(), SUGGESTIONS, useActivity(), useAiConfig(), useAnalysis(), at() (+54 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.10
Nodes (41): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor() (+33 more)

### Community 4 - "record"
Cohesion: 0.10
Nodes (24): begin_verification(), _run_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export(), get_for_finding() (+16 more)

### Community 5 - "cn"
Cohesion: 0.07
Nodes (53): HudFrame(), ScanPipeline(), STATE_STYLE, StateIcon(), SecurityScore(), TONE, Icon(), NODE (+45 more)

### Community 6 - "time"
Cohesion: 0.06
Nodes (35): active_keys(), cancel(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult (+27 more)

### Community 7 - "nuclei.py"
Cohesion: 0.10
Nodes (28): ParsedFinding, build_command(), failures(), _finding(), _is_fail(), NiktoOptions, OptionError, parse_csv() (+20 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.18
Nodes (10): check(), Result, CatchAll, finding(), site(), test_a_site_that_returns_404_for_unknown_paths_keeps_everything(), test_catch_all_hits_are_dropped_and_real_paths_kept(), test_only_the_targets_own_origin_is_fetched() (+2 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.08
Nodes (57): react-router-dom, DemoNote(), RingGauge(), SPECTRUM, ThreatSpectrum(), ACCENT_HEX, AI_HEX, SEVERITIES (+49 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "priority.ts"
Cohesion: 0.12
Nodes (28): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+20 more)

### Community 13 - "Recon.tsx"
Cohesion: 0.14
Nodes (44): useAssets(), groupOf(), band(), timeAgo(), AssetsPage(), CityDetail(), CityPanel(), EmptyAside() (+36 more)

### Community 14 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 15 - "types.ts"
Cohesion: 0.04
Nodes (69): SessionState, DataMode, modeListeners, StartScanInput, BackendResult, BackendStatus, Bridge, DesktopPrefs (+61 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.07
Nodes (26): AIError, available_models(), chat(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), redactor_for() (+18 more)

### Community 18 - "re"
Cohesion: 0.14
Nodes (17): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+9 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.20
Nodes (14): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), _report(), test_bad_threshold_rejected(), test_cli_export_rejects_bad_format() (+6 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (24): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_clean_pdf_scores_clean() (+16 more)

### Community 22 - "useSession"
Cohesion: 0.04
Nodes (87): useDatabase(), useFinding(), useFindingRemediation(), useLogs(), useNotificationSettings(), useScanners(), useScannerSettings(), useScanSchedules() (+79 more)

### Community 23 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.12
Nodes (19): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+11 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (31): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), scan_delta(), start_scan(), Diagnosis (+23 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (14): Event, finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused() (+6 more)

### Community 27 - "start_scan"
Cohesion: 0.05
Nodes (53): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories() (+45 more)

### Community 28 - "nuclei.py"
Cohesion: 0.12
Nodes (20): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _dict() (+12 more)

### Community 29 - "adapter.ts"
Cohesion: 0.07
Nodes (40): activity, aiUnavailable(), demoRequest(), findings, jobsFor(), notFound(), scans, demoScanSchedules() (+32 more)

### Community 30 - "discovery.py"
Cohesion: 0.16
Nodes (9): discover(), Discovery, _get(), _NoRedirect, openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds(), test_openapi_from_swagger_ui_express_script() (+1 more)

### Community 31 - "SkeletonRows"
Cohesion: 0.10
Nodes (51): isFinishedScan(), useSummary(), useTools(), DOT, GLYPH_BG, StatusTone, TEXT, TONE_RGB (+43 more)

### Community 32 - "build_command"
Cohesion: 0.10
Nodes (23): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+15 more)

### Community 33 - "registry.py"
Cohesion: 0.04
Nodes (83): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+75 more)

### Community 34 - "intel.py"
Cohesion: 0.16
Nodes (15): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+7 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (21): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+13 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (23): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+15 more)

### Community 37 - "models.py"
Cohesion: 0.06
Nodes (28): list_events(), get_analysis(), get_config(), get_asset(), list_assets(), build_component_report(), summary(), BadQuery (+20 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.19
Nodes (17): ReconSweep, cancel(), current_view(), discovered(), _end(), _fail(), _list_path(), _os_refused() (+9 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.12
Nodes (20): _actor(), get_settings(), put_settings(), test(), _body(), deliver(), DeliveryError, _file() (+12 more)

### Community 42 - "Scans.tsx"
Cohesion: 0.09
Nodes (51): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), useAdaptivePoll() (+43 more)

### Community 43 - "ScanJob"
Cohesion: 0.10
Nodes (25): ScanJob, apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate() (+17 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.17
Nodes (11): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+3 more)

### Community 46 - "api/recon.py"
Cohesion: 0.17
Nodes (16): _apply_authorization(), create_asset(), set_authorization(), set_details(), _text(), cancel_sweep(), create_range(), get_range() (+8 more)

### Community 47 - "test_recon.py"
Cohesion: 0.17
Nodes (25): update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage(), start_sweep() (+17 more)

### Community 48 - "options.py"
Cohesion: 0.26
Nodes (7): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render()

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (27): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+19 more)

### Community 50 - "test_zap.py"
Cohesion: 0.12
Nodes (19): parse_report(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_configured_jar_path_is_validated(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized() (+11 more)

### Community 51 - "ai/settings.py"
Cohesion: 0.17
Nodes (14): api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view(), save() (+6 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (15): to_csv(), generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+7 more)

### Community 55 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1 (+16 more)

### Community 56 - "Badge.tsx"
Cohesion: 0.13
Nodes (14): Tier, CvssSource, JobStatus, RemediationOutcome, ScanStatus, JOB_STATUS, OUTCOME, SCAN_STATUS (+6 more)

### Community 57 - "parse_target"
Cohesion: 0.25
Nodes (15): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+7 more)

### Community 58 - "security.py"
Cohesion: 0.24
Nodes (4): require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 59 - "Assets.tsx"
Cohesion: 0.12
Nodes (22): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+14 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 63 - "Asset"
Cohesion: 0.13
Nodes (11): import_assets(), Asset, ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization() (+3 more)

### Community 64 - "_execute"
Cohesion: 0.07
Nodes (18): _execute(), on_line(), FindingSink, ProgressRecorder, build_command(), exposure_findings(), parse_ports(), unresponsive_hosts() (+10 more)

### Community 65 - "Reports.tsx"
Cohesion: 0.11
Nodes (29): useReportSchedules(), ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, emptyCounts(), severityCounts() (+21 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "scanning/settings.py"
Cohesion: 0.10
Nodes (23): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+15 more)

### Community 68 - "pdf.py"
Cohesion: 0.15
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (28): FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation() (+20 more)

### Community 71 - "test_notify.py"
Cohesion: 0.14
Nodes (13): test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys(), test_provider_failures_are_typed(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url() (+5 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 73 - "prepare"
Cohesion: 0.12
Nodes (14): create_session(), prepare(), SubmissionError, API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission (+6 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "priority.ts"
Cohesion: 0.07
Nodes (38): demoCounts, getMode(), setMode(), compare(), cvssOf(), emptyFilter(), FindingState, haystack() (+30 more)

### Community 77 - "migrations.py"
Cohesion: 0.12
Nodes (19): _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+11 more)

### Community 78 - "ReasoningLayers.tsx"
Cohesion: 0.15
Nodes (16): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB, geometry() (+8 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "AnalysisViews.tsx"
Cohesion: 0.26
Nodes (18): firstWords(), scenarioSteps(), parseCiaFromVector(), formatClock(), evidenceOf(), Facts(), FindingTitle(), ImpactRings() (+10 more)

### Community 82 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "prepare"
Cohesion: 0.15
Nodes (12): check_range(), excluded(), parse_cidr(), parse_options(), prepare(), test_internal_range_needs_a_covering_lab_target(), test_metadata_addresses_are_always_excluded(), test_parse_cidr_normalizes() (+4 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.15
Nodes (4): redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 89 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (57): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+49 more)

### Community 90 - "cli.py"
Cohesion: 0.23
Nodes (9): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts(), build_report(), render_text() (+1 more)

### Community 91 - "_iso"
Cohesion: 0.17
Nodes (3): _duration(), _iso(), _json_list()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "app/__init__.py"
Cohesion: 0.10
Nodes (17): Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging(), start_monitor() (+9 more)

### Community 94 - "targets.py"
Cohesion: 0.19
Nodes (8): _allowed_by_lab(), _port(), resolve(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected(), test_valid_targets_normalize()

### Community 95 - "test_epss.py"
Cohesion: 0.09
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 96 - "SurfaceStack.tsx"
Cohesion: 0.20
Nodes (12): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+4 more)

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
Cohesion: 0.13
Nodes (21): is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run(), run_due(), _slug() (+13 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "builder.py"
Cohesion: 0.19
Nodes (7): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 105 - "generate.py"
Cohesion: 0.23
Nodes (7): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 111 - "_Stage"
Cohesion: 0.19
Nodes (5): parse_xml(), progress_percent(), _Stage, test_progress_percent(), test_unreadable_xml_is_an_error_not_an_empty_result()

### Community 112 - "scanning/schedules.py"
Cohesion: 0.08
Nodes (32): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+24 more)

### Community 113 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 114 - "nuclei.py"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "cvss.py"
Cohesion: 0.07
Nodes (24): Analysis, BadModelOutput, extract_json(), RemediationPlan, Step, _Strict, _string_list(), assess() (+16 more)

### Community 117 - "test_discovery.py"
Cohesion: 0.21
Nodes (6): jobs_findings(), _serve(), _Site, test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(), test_oversized_responses_are_skipped()

### Community 118 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 119 - "scanning/verify.py"
Cohesion: 0.16
Nodes (12): run_tool(), ScanCancelled, ToolFailed, _available(), _nuclei_target(), _nuclei_template(), retest(), _retest_zap() (+4 more)

### Community 121 - "utcnow"
Cohesion: 0.09
Nodes (34): _actor(), get_history(), get_intel_history(), get_status(), _limit(), post_clamav_update(), post_epss_update(), post_kev_update() (+26 more)

### Community 122 - "soft404.py"
Cohesion: 0.24
Nodes (5): _probe_path(), same_page(), _shape(), test_a_catch_all_page_with_a_changing_nonce_still_matches(), test_probe_has_the_same_folder_extension_and_slash()

### Community 124 - "react"
Cohesion: 0.06
Nodes (48): framer-motion, lucide-react, react, react-dom, ActivityPage, AnalystPage, App(), AssetsPage (+40 more)

### Community 125 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 129 - "ServiceOrbit.tsx"
Cohesion: 0.24
Nodes (10): COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit(), State (+2 more)

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 132 - "same_origin"
Cohesion: 0.20
Nodes (6): parse_robots(), parse_sitemap(), same_origin(), test_robots_paths_and_sitemaps_stay_on_the_origin(), test_sitemap_keeps_same_origin_locations_and_expands_no_entities(), test_unsafe_or_foreign_urls_are_refused()

### Community 133 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 134 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 135 - "origin_of"
Cohesion: 0.25
Nodes (6): nuclei_bases(), origin_of(), nikto_origin(), test_default_ports_are_one_origin(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_nikto_origin()

### Community 136 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "AttackScenario.tsx"
Cohesion: 0.43
Nodes (6): AttackScenario(), EvidenceItem, ScenarioStep, smooth(), wrap(), yAt()

### Community 144 - "package.json"
Cohesion: 0.12
Nodes (18): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, postcss@^8.4.47, recharts@^2.12.7, tsx@^4.23.15, license (+10 more)

### Community 147 - "mock/recon.ts"
Cohesion: 0.16
Nodes (13): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+5 more)

### Community 149 - "Scan"
Cohesion: 0.20
Nodes (8): Scan, finding(), hook(), post(), findings(), test_jobs_interrupted_by_a_restart_are_marked_failed(), make_finding(), make()

### Community 152 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

## Knowledge Gaps
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `SkeletonRows`?**
  _High betweenness centrality (0.405) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.07077922077922078 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `SkeletonRows` to `intel.py`, `Scans.tsx`, `Recon.tsx`, `useSession`?**
  _High betweenness centrality (0.404) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `utcnow`, `test_vaoc.py`, `app/__init__.py`?**
  _High betweenness centrality (0.208) - this node is a cross-community bridge._
- **Should `Analyst.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05844155844155844 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1014799154334038 - nodes in this community are weakly interconnected._