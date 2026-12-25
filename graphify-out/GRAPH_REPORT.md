# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 317 files · ~298,721 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3884 nodes · 11053 edges · 160 communities (132 shown, 28 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 380 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9d09379a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- Activity.tsx
- Recon.tsx
- record
- Remediation.tsx
- time
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- useSession
- test_scan_schedules.py
- types.ts
- pdf_report.py
- nim_client.py
- re
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- useSession
- test_registry.py
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- nuclei.py
- adapter.ts
- test_discovery.py
- Dashboard.tsx
- build_command
- registry.py
- intel.py
- test_vaoc.py
- test_testssl.py
- models.py
- scanning/recon.py
- session.tsx
- VISTA UI Specification — 14 approved references
- notify.py
- framer-motion
- test_verification.py
- pdf-scanner.mjs
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- get
- test_recon.py
- options.py
- test_kev.py
- test_zap.py
- ai/settings.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- classification_report
- targets.py
- folders.py
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_assets.py
- build_command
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
- VulnerabilityDetails.tsx
- migrations.py
- ReasoningLayers.tsx
- Test results (actual, this session)
- vaoc.mjs
- Analyst.tsx
- test_security.py
- PDF Security Scanner — Implementation & Test Report
- ops.py
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- ProcessResult
- ScanningView.tsx
- test_correlate.py
- _iso
- VISTA — Environment Report
- logging
- test_trivy.py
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
- adapter.ts
- scanning/schedules.py
- assets_import.py
- nuclei.py
- cvss.py
- load
- options.py
- Finding
- utcnow
- test_cvss_activity.py
- App.tsx
- parametrize
- VISTA accuracy run 1: OWASP Juice Shop
- surface.ts
- ServiceOrbit.tsx
- The pipeline in code
- conftest.py
- report
- CiaTriangleGauge.tsx
- query-cache.test.ts
- api-contract.test.ts
- Scan
- build_plan
- Assets.tsx
- VISTA-Review-Runbook.md
- VistaRequest
- AttackScenario.tsx
- test_api.py
- mock/recon.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 80 edges
3. `start_scan()` - 77 edges
4. `wait_for_scan()` - 76 edges
5. `useSession()` - 74 edges
6. `Button` - 66 edges
7. `SkeletonRows()` - 62 edges
8. `Scan` - 61 edges
9. `_execute()` - 60 edges
10. `Finding` - 56 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`

## Communities (160 total, 28 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.07
Nodes (24): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list(), severity_band() (+16 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "Activity.tsx"
Cohesion: 0.06
Nodes (61): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd(), Result (+53 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (35): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block, DB_PORTS (+27 more)

### Community 4 - "record"
Cohesion: 0.12
Nodes (20): RemediationPlan, begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation() (+12 more)

### Community 5 - "Remediation.tsx"
Cohesion: 0.09
Nodes (34): Tier, CvssSource, JobStatus, RemediationOutcome, ScanStatus, ChangeRisk(), Dialog, FUNNEL_TONE (+26 more)

### Community 6 - "time"
Cohesion: 0.07
Nodes (25): forget(), kill_all(), kill_tree(), _now(), _popen_options(), run(), get_cached(), set_cached() (+17 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.08
Nodes (58): StatusPill(), PipelineHero(), STAGES, arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC (+50 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.29
Nodes (8): emptyFilter(), SEVERITY_BASE, urlOnHost(), asset(), finding(), job(), remediation(), scan()

### Community 13 - "useSession"
Cohesion: 0.08
Nodes (80): LoginScreen(), useSession(), StatusIndicator(), analyzePdf(), errorMessage(), paths, Bridge, bridge() (+72 more)

### Community 14 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (53): modeListeners, StartScanInput, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+45 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.08
Nodes (23): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _texts(), validate_plan() (+15 more)

### Community 18 - "re"
Cohesion: 0.12
Nodes (17): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+9 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (43): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+35 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (24): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_clean_pdf_scores_clean() (+16 more)

### Community 22 - "useSession"
Cohesion: 0.04
Nodes (69): lucide-react, react, react-dom, ACTIVITY_POLL_MS, useAdaptivePoll(), useDatabase(), useFinding(), useFindingRemediation() (+61 more)

### Community 23 - "test_registry.py"
Cohesion: 0.07
Nodes (37): detect_nikto(), detect_nuclei(), detect_perl(), nikto_output_formats(), parse_nikto_version(), parse_perl_version(), perl_env(), validate_path() (+29 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.14
Nodes (18): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+10 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (33): database_info(), cancel_job(), cancel_scan(), Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job() (+25 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.09
Nodes (15): Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+7 more)

### Community 27 - "start_scan"
Cohesion: 0.08
Nodes (27): start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan(), test_run_now_and_download(), scan(), _scan_events() (+19 more)

### Community 28 - "nuclei.py"
Cohesion: 0.16
Nodes (18): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+10 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (30): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+22 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.07
Nodes (28): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+20 more)

### Community 31 - "Dashboard.tsx"
Cohesion: 0.12
Nodes (50): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useAssets(), useCurrentFindings(), useRemediations() (+42 more)

### Community 32 - "build_command"
Cohesion: 0.07
Nodes (35): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+27 more)

### Community 33 - "registry.py"
Cohesion: 0.07
Nodes (50): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _clean(), detect_ajax(), detect_all() (+42 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (20): IntelUpdate, fetch(), FetchError, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time() (+12 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (21): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+13 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "models.py"
Cohesion: 0.07
Nodes (18): list_events(), get_analysis(), build_component_report(), summary(), tools_health(), _upsert_tool_status(), create_app(), handle_404() (+10 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.08
Nodes (32): ReconHost, ReconSweep, utcnow(), mark_interrupted(), start_monitor(), loop(), cancel(), check_range() (+24 more)

### Community 39 - "session.tsx"
Cohesion: 0.11
Nodes (23): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+15 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.12
Nodes (20): _actor(), get_settings(), put_settings(), test(), _body(), deliver(), DeliveryError, _file() (+12 more)

### Community 42 - "framer-motion"
Cohesion: 0.13
Nodes (18): framer-motion, SecurityScore(), TONE, scoreTone(), Skeleton(), Stat(), StatTone, Tabs() (+10 more)

### Community 43 - "test_verification.py"
Cohesion: 0.15
Nodes (18): run_tool(), ScanCancelled, test_runner_refuses_an_unnormalized_target(), reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed() (+10 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "get"
Cohesion: 0.09
Nodes (26): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+18 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (32): parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml(), stage() (+24 more)

### Community 48 - "options.py"
Cohesion: 0.21
Nodes (9): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render(), output_dir() (+1 more)

### Community 49 - "test_kev.py"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "test_zap.py"
Cohesion: 0.09
Nodes (27): parse_report(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_false_positives_and_unknown_risks(), test_finding_fields_are_normalized() (+19 more)

### Community 51 - "ai/settings.py"
Cohesion: 0.17
Nodes (13): _env_defaults(), key_status(), load(), _number(), public_view(), save(), _settings_file(), SettingsError (+5 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (27): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, ANALYSIS (+19 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (15): generate(), generate_with(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents(), test_options_are_recorded_in_the_audit_log() (+7 more)

### Community 55 - "package.json"
Cohesion: 0.04
Nodes (60): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+52 more)

### Community 56 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 57 - "targets.py"
Cohesion: 0.09
Nodes (27): _job_spec(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+19 more)

### Community 58 - "folders.py"
Cohesion: 0.16
Nodes (13): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), same() (+5 more)

### Community 59 - "Assets.tsx"
Cohesion: 0.16
Nodes (14): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+6 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "test_assets.py"
Cohesion: 0.24
Nodes (6): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited()

### Community 64 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file()

### Community 65 - "Reports.tsx"
Cohesion: 0.08
Nodes (44): recharts, useReportSchedules(), useScanFindings(), ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice (+36 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "scanning/settings.py"
Cohesion: 0.13
Nodes (16): _actor(), get_scanner(), list_scanners(), logs(), put_security_settings(), redact(), run_diagnostics(), _with_diagnostics() (+8 more)

### Community 68 - "pdf.py"
Cohesion: 0.12
Nodes (14): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+6 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (34): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), analyze_finding(), AIAnalysis, FakeResponse, nim() (+26 more)

### Community 71 - "test_notify.py"
Cohesion: 0.18
Nodes (7): _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_failed_report_is_announced_without_its_error(), test_new_findings_are_sent_after_a_rescan(), test_not_sent_when_switched_off_or_below_the_threshold(), test_scheduled_report_is_announced()

### Community 72 - "ReportSchedule"
Cohesion: 0.15
Nodes (15): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+7 more)

### Community 73 - "prepare"
Cohesion: 0.09
Nodes (17): _asset_lookup(), get_scan(), list_scans(), scan_delta(), start_scan(), prepare(), API, Data: migration 8 (needs approval) (+9 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "VulnerabilityDetails.tsx"
Cohesion: 0.07
Nodes (41): EngineModel, cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), compare(), cvssOf(), facetCounts() (+33 more)

### Community 77 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 78 - "ReasoningLayers.tsx"
Cohesion: 0.24
Nodes (11): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), easeOut() (+3 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "Analyst.tsx"
Cohesion: 0.09
Nodes (46): useAiConfig(), useAnalysis(), AiProviderCard(), BADGE_LABEL, BADGE_TONE, OperatorCard(), SIDEBAR_NARROW, SIDEBAR_WIDE (+38 more)

### Community 82 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "ops.py"
Cohesion: 0.18
Nodes (15): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), _limit() (+7 more)

### Community 85 - "main.ts"
Cohesion: 0.14
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.17
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ProcessResult"
Cohesion: 0.09
Nodes (22): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+14 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.06
Nodes (83): useScanSchedules(), CommandConsole(), byReported(), CARD, ChamberTarget, ENGINE_TONE, engineModels(), EngineState (+75 more)

### Community 90 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 91 - "_iso"
Cohesion: 0.31
Nodes (3): _duration(), _iso(), _json_list()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "logging"
Cohesion: 0.33
Nodes (5): Config, configure_logging(), main(), pick_free_port(), resolve_static_folder()

### Community 94 - "test_trivy.py"
Cohesion: 0.22
Nodes (12): _scan(), _submit(), test_a_folder_scan_can_be_scheduled(), test_a_missing_folder_is_reported(), test_a_project_with_nothing_to_read_is_flagged_not_called_clean(), test_an_unauthorized_folder_is_not_scanned(), test_folder_scan_stores_findings_with_their_fix(), test_hosts_cannot_be_scanned_with_trivy_and_paths_are_not_targets() (+4 more)

### Community 95 - "test_epss.py"
Cohesion: 0.10
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 96 - "SurfaceStack.tsx"
Cohesion: 0.21
Nodes (11): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+3 more)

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
Cohesion: 0.15
Nodes (17): is_due(), latest_slot(), run_due(), start(), loop(), created_at(), local(), make() (+9 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (18): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller(), Emit (+10 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "builder.py"
Cohesion: 0.19
Nodes (6): build(), _count(), _cvss_band(), executive_summary(), timeline(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 105 - "generate.py"
Cohesion: 0.23
Nodes (7): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 111 - "adapter.ts"
Cohesion: 0.22
Nodes (11): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+3 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.08
Nodes (34): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+26 more)

### Community 113 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 114 - "nuclei.py"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "cvss.py"
Cohesion: 0.12
Nodes (16): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+8 more)

### Community 117 - "load"
Cohesion: 0.16
Nodes (12): get_scanner_settings(), get_security_settings(), put_scanner_settings(), _quarantine_folders(), _check(), diagnose(), invalidate(), last_diagnostics() (+4 more)

### Community 118 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 119 - "Finding"
Cohesion: 0.09
Nodes (29): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _run_verification() (+21 more)

### Community 121 - "utcnow"
Cohesion: 0.12
Nodes (21): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+13 more)

### Community 122 - "test_cvss_activity.py"
Cohesion: 0.18
Nodes (11): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns() (+3 more)

### Community 124 - "App.tsx"
Cohesion: 0.07
Nodes (43): ActivityPage, AnalystPage, AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE, shouldBoot() (+35 more)

### Community 125 - "parametrize"
Cohesion: 0.15
Nodes (11): OptionError, parse_options(), test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys(), test_provider_failures_are_typed(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failure_is_reported_without_the_url() (+3 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "surface.ts"
Cohesion: 0.21
Nodes (12): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+4 more)

### Community 129 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.09
Nodes (11): _vista_home(), _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings() (+3 more)

### Community 132 - "report"
Cohesion: 0.25
Nodes (10): report(), test_empty_report_shapes_are_clean(), test_no_fix_and_advisories_without_a_cve(), test_parse_a_vulnerability(), test_same_issue_keeps_its_identity_across_versions_but_not_across_files_or_projects(), one(), test_two_copies_of_a_package_are_one_finding_naming_both(), trivy_run() (+2 more)

### Community 133 - "CiaTriangleGauge.tsx"
Cohesion: 0.25
Nodes (8): AXES, CiaTriangleGauge(), CiaValues, parseCiaFromVector(), point(), V2_SCALE, V3_SCALE, VB

### Community 134 - "query-cache.test.ts"
Cohesion: 0.33
Nodes (3): peek(), register(), watch()

### Community 135 - "api-contract.test.ts"
Cohesion: 0.40
Nodes (3): Call, calls, reply

### Community 136 - "Scan"
Cohesion: 0.08
Nodes (19): Scan, alert_message(), compute(), new_by_severity(), previous_scan(), summary(), _alert_new_findings(), finding() (+11 more)

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "Assets.tsx"
Cohesion: 0.10
Nodes (37): AssetCity(), iso(), Placed, Plate, pts(), groupOf(), AssetModel, band() (+29 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "AttackScenario.tsx"
Cohesion: 0.29
Nodes (9): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+1 more)

### Community 147 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `test_kev.py`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.364) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.07020408163265306 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Remediation.tsx`, `useSession`, `Dashboard.tsx`?**
  _High betweenness centrality (0.363) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `test_vaoc.py`, `ops.py`, `time`?**
  _High betweenness centrality (0.186) - this node is a cross-community bridge._
- **Should `Activity.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05898021308980213 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11379800853485064 - nodes in this community are weakly interconnected._