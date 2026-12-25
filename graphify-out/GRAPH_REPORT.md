# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 317 files · ~299,454 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3839 nodes · 11236 edges · 152 communities (139 shown, 13 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 426 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4526b9d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- local_setup.py
- Dashboard.tsx
- Recon.tsx
- Activity.tsx
- test_zap.py
- process.py
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- findings.ts
- Button
- session.tsx
- ai/service.py
- pdf_report.py
- remediation.py
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- session.tsx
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
- test_vaoc.py
- test_testssl.py
- app/__init__.py
- test_pdf_scanner.py
- ThreatGlobe.tsx
- VISTA UI Specification — 14 approved references
- notify.py
- ui-ai-shots.mjs
- test_verification.py
- get
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- cli.py
- test_kev.py
- Asset
- validate_path
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- test_correlate.py
- test_security.py
- folders.py
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- ipaddress
- prepare
- Severity
- journey.mjs
- mock/recon.ts
- test_epss.py
- scripts
- json
- test_notify.py
- ReportSchedule
- trivy.py
- pdf-scanner.mjs
- compilerOptions
- Scans.tsx
- migrations.py
- package.json
- Test results (actual, this session)
- vaoc.mjs
- Remediation.tsx
- pdf.py
- PDF Security Scanner — Implementation & Test Report
- tools.py
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- ProcessResult
- ScanningView.tsx
- app/__init__.py
- _iso
- VISTA — Environment Report
- priority.ts
- test_trivy.py
- api/recon.py
- AssetGalaxy.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- reporting/schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- findings.py
- generate.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- RangeRefused
- parse_stats
- cvss.py
- ai/settings.py
- test_eval_harness.py
- options.py
- retest
- assets_import.py
- ops/service.py
- test_process.py
- AssetGalaxy.tsx
- cn
- models.py
- parse_report
- VISTA accuracy run 1: OWASP Juice Shop
- test_cvss_activity.py
- create_app
- The pipeline in code
- conftest.py
- detect_nikto
- test_assets.py
- time
- detect_zap
- Scan
- build_plan
- nsis
- main.tsx
- put_scanner_settings
- VISTA-Review-Runbook.md
- VistaRequest
- FakeNmap
- parse_options
- author
- test_api.py
- concurrently@^9.0.1
- electron-builder@^26.18.0
- postcss@^8.4.47
- generate.py
- @types/react@^18.3.11

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 91 edges
3. `react` - 80 edges
4. `SkeletonRows()` - 79 edges
5. `start_scan()` - 77 edges
6. `wait_for_scan()` - 76 edges
7. `useSession()` - 74 edges
8. `Scan` - 72 edges
9. `_execute()` - 61 edges
10. `Finding` - 58 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `Tests (all executed 2026-11-25, this session)` --references--> `parse()`  [INFERRED]
  reports/VISTA_PHOENIX_SESSION3_REPORT.md → backend/app/ops/kev.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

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
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`

## Communities (152 total, 13 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.17
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 1 - "local_setup.py"
Cohesion: 0.10
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "Dashboard.tsx"
Cohesion: 0.05
Nodes (74): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd(), Result (+66 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (33): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), isDbPort() (+25 more)

### Community 4 - "Activity.tsx"
Cohesion: 0.15
Nodes (27): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+19 more)

### Community 5 - "test_zap.py"
Cohesion: 0.12
Nodes (19): _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_firefox_drivers_need_no_version_match(), test_invalid_options(), test_java_versions() (+11 more)

### Community 6 - "process.py"
Cohesion: 0.07
Nodes (18): kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run(), run_tool(), ScanCancelled (+10 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.06
Nodes (78): useScanFindings(), DemoNote(), PipelineHero(), RingGauge(), ScanPipeline(), STATE_STYLE, StateIcon(), Icon() (+70 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (43): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+35 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "findings.ts"
Cohesion: 0.12
Nodes (22): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+14 more)

### Community 13 - "Button"
Cohesion: 0.07
Nodes (120): useDatabase(), useLogs(), useNotificationSettings(), useReportSchedules(), useScanners(), useScannerSettings(), useScanSchedules(), useSecuritySettings() (+112 more)

### Community 14 - "session.tsx"
Cohesion: 0.10
Nodes (33): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, shouldBoot(), PdfScannerPage (+25 more)

### Community 15 - "ai/service.py"
Cohesion: 0.14
Nodes (11): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list() (+3 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "remediation.py"
Cohesion: 0.09
Nodes (25): workspace_summary(), begin_verification(), _run_verification(), verify_finding(), approve(), _confirmed(), _current_for(), export() (+17 more)

### Community 18 - "test_registry.py"
Cohesion: 0.08
Nodes (26): detect_nuclei(), nikto_candidates(), nikto_script_in(), parse_nuclei_version(), perl_env(), cfg(), _checkout(), fake_probe() (+18 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.20
Nodes (14): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), _report(), test_bad_threshold_rejected(), test_cli_export_rejects_bad_format() (+6 more)

### Community 21 - "re"
Cohesion: 0.11
Nodes (22): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+14 more)

### Community 22 - "types.ts"
Cohesion: 0.04
Nodes (74): SessionState, DataMode, modeListeners, StartScanInput, AppInfo, BackendResult, BackendStatus, Bridge (+66 more)

### Community 23 - "session.tsx"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (33): cancel_job(), Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute() (+25 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (16): _texts(), validate_plan(), list_events(), Event, test_full_settings_form_saves_and_is_used(), finding(), no_verification_thread(), plan() (+8 more)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (32): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan() (+24 more)

### Community 28 - "nuclei.py"
Cohesion: 0.15
Nodes (21): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+13 more)

### Community 29 - "adapter.ts"
Cohesion: 0.05
Nodes (52): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+44 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.07
Nodes (28): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+20 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 32 - "build_command"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 33 - "registry.py"
Cohesion: 0.12
Nodes (27): bash_candidates(), _bash_extra(), _browser_paths(), _bundled_driver(), detect_ajax(), detect_all(), detect_bash(), detect_nmap() (+19 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (22): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+14 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.11
Nodes (19): detections(), matching(), parse(), verify(), fake_detect(), fake_result(), found(), test_api_clamav_update_needs_freshclam() (+11 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "app/__init__.py"
Cohesion: 0.11
Nodes (12): Config, _vista_home(), configure_logging(), _ps_date(), start_monitor(), start(), loop(), start() (+4 more)

### Community 38 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 39 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (20): _actor(), get_settings(), put_settings(), test(), _body(), deliver(), DeliveryError, _file() (+12 more)

### Community 42 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^8.4.6, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "get"
Cohesion: 0.10
Nodes (25): get_sweep(), _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs() (+17 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.17
Nodes (11): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+3 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.13
Nodes (22): cancel_sweep(), ReconHost, ReconSweep, utcnow(), cancel(), discovered(), _end(), _fail() (+14 more)

### Community 47 - "test_recon.py"
Cohesion: 0.22
Nodes (24): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+16 more)

### Community 48 - "cli.py"
Cohesion: 0.36
Nodes (6): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts()

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (30): get_kev_status(), is_running(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+22 more)

### Community 50 - "Asset"
Cohesion: 0.21
Nodes (9): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+1 more)

### Community 51 - "validate_path"
Cohesion: 0.12
Nodes (16): browser_version(), _clean(), detect_trivy(), parse_templates_version(), parse_testssl_version(), probe(), _templates_info(), testssl_script_in() (+8 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (16): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+8 more)

### Community 55 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, autoprefixer@^10.4.20, cross-env@^7.0.3, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^7.18.8 (+14 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "test_security.py"
Cohesion: 0.06
Nodes (34): _job_spec(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+26 more)

### Community 58 - "folders.py"
Cohesion: 0.16
Nodes (13): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), same() (+5 more)

### Community 59 - "Assets.tsx"
Cohesion: 0.17
Nodes (22): AssetCity(), iso(), Placed, Plate, pts(), band(), shade(), AssetsPage() (+14 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "ipaddress"
Cohesion: 0.15
Nodes (13): check_range(), excluded(), parse_cidr(), parse_options(), policy(), prepare(), test_internal_range_needs_a_covering_lab_target(), test_metadata_addresses_are_always_excluded() (+5 more)

### Community 64 - "prepare"
Cohesion: 0.12
Nodes (14): create_session(), prepare(), SubmissionError, API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission (+6 more)

### Community 65 - "Severity"
Cohesion: 0.28
Nodes (8): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, Severity, LogLine, MatrixPoint

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 68 - "test_epss.py"
Cohesion: 0.09
Nodes (31): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+23 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (38): analysis_messages(), finding_context(), remediation_messages(), AIAnalysis, FakeResponse, nim(), fake_get(), fake_post() (+30 more)

### Community 71 - "test_notify.py"
Cohesion: 0.15
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "ReportSchedule"
Cohesion: 0.14
Nodes (19): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+11 more)

### Community 73 - "trivy.py"
Cohesion: 0.16
Nodes (13): build_command(), coverage_warning(), _cvss(), _declares_packages(), process_env(), Report, _strings(), TrivyOptions (+5 more)

### Community 74 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^45.8.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Scans.tsx"
Cohesion: 0.08
Nodes (60): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, useCurrentFindings(), useFindings(), useScanDelta(), CommandConsole(), HudFrame() (+52 more)

### Community 77 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 78 - "package.json"
Cohesion: 0.12
Nodes (18): allowScripts, esbuild@0.28.2, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, description, prettier@^3.9.8, recharts@^2.12.7 (+10 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "Remediation.tsx"
Cohesion: 0.11
Nodes (46): useAnalysis(), useFinding(), useFindingRemediation(), useSummary(), useTools(), AiProviderName(), cveUrl(), cweUrl() (+38 more)

### Community 82 - "pdf.py"
Cohesion: 0.16
Nodes (10): create_analysis(), delete_analysis(), _emit(), _get(), get_analysis(), list_analyses(), sanitize_filename(), PdfAnalysis (+2 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "tools.py"
Cohesion: 0.23
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.17
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ProcessResult"
Cohesion: 0.11
Nodes (18): update_templates(), start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+10 more)

### Community 89 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (55): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+47 more)

### Community 90 - "app/__init__.py"
Cohesion: 0.13
Nodes (11): build_component_report(), summary(), handle_404(), serve_spa(), _serve_spa(), active_keys(), require_api_token(), token_is_valid() (+3 more)

### Community 91 - "_iso"
Cohesion: 0.19
Nodes (3): _duration(), _iso(), _json_list()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "priority.ts"
Cohesion: 0.08
Nodes (41): AssetModel, daysSince(), ENV_WEIGHT, ROLE_LABEL, roleOf(), Service, STALE_DAYS, subnetOf() (+33 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.19
Nodes (14): _scan(), _submit(), test_a_folder_scan_can_be_scheduled(), test_a_missing_folder_is_reported(), test_a_project_with_nothing_to_read_is_flagged_not_called_clean(), test_an_unauthorized_folder_is_not_scanned(), test_folder_scan_stores_findings_with_their_fix(), test_hosts_cannot_be_scanned_with_trivy_and_paths_are_not_targets() (+6 more)

### Community 95 - "api/recon.py"
Cohesion: 0.25
Nodes (11): create_range(), get_range(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization(), start_sweep() (+3 more)

### Community 96 - "AssetGalaxy.tsx"
Cohesion: 0.05
Nodes (68): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+60 more)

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
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "findings.py"
Cohesion: 0.30
Nodes (8): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev()

### Community 105 - "generate.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 111 - "builder.py"
Cohesion: 0.17
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_json(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.07
Nodes (50): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+42 more)

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "cvss.py"
Cohesion: 0.17
Nodes (12): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+4 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.07
Nodes (31): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), chat_system_prompt(), chat() (+23 more)

### Community 117 - "test_eval_harness.py"
Cohesion: 0.18
Nodes (11): build_finding(), evaluate(), predicted_band(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor() (+3 more)

### Community 118 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 119 - "retest"
Cohesion: 0.17
Nodes (12): build_command(), exposure_findings(), parse_ports(), ToolFailed, _available(), _nuclei_target(), _nuclei_template(), retest() (+4 more)

### Community 120 - "assets_import.py"
Cohesion: 0.23
Nodes (7): export_analysis(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), to_csv()

### Community 121 - "ops/service.py"
Cohesion: 0.08
Nodes (36): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit() (+28 more)

### Community 122 - "test_process.py"
Cohesion: 0.22
Nodes (13): forget(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading(), test_cancel_from_another_thread(), test_concurrent_jobs_keep_separate_output(), job() (+5 more)

### Community 123 - "AssetGalaxy.tsx"
Cohesion: 0.16
Nodes (15): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+7 more)

### Community 124 - "cn"
Cohesion: 0.08
Nodes (33): framer-motion, lucide-react, react, react-dom, BootScreen(), EASE, LoginScreen(), mulberry32() (+25 more)

### Community 125 - "models.py"
Cohesion: 0.19
Nodes (6): _uuid(), _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 126 - "parse_report"
Cohesion: 0.23
Nodes (11): parse_report(), project(), report(), test_empty_report_shapes_are_clean(), test_no_fix_and_advisories_without_a_cve(), test_parse_a_vulnerability(), test_same_issue_keeps_its_identity_across_versions_but_not_across_files_or_projects(), one() (+3 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_cvss_activity.py"
Cohesion: 0.21
Nodes (10): severity_band(), current_version(), upgrade(), test_activity_filters_and_limits(), test_severity_bands(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_upgrade_moves_ai_cvss_out_of_scanner_columns(), test_versioned_upgrade_of_an_old_database_keeps_rows() (+2 more)

### Community 129 - "create_app"
Cohesion: 0.25
Nodes (5): model_predict(), load_dataset(), main(), run(), create_app()

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.10
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 132 - "detect_nikto"
Cohesion: 0.18
Nodes (8): detect_nikto(), _file_readable(), nikto_output_formats(), parse_nikto_version(), test_antivirus_blocked_nikto_is_reported(), test_nikto_formats_follow_version(), test_nikto_without_ssl_module_is_degraded(), test_quarantined_nikto_folder_gets_a_hint()

### Community 133 - "test_assets.py"
Cohesion: 0.24
Nodes (7): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited(), test_upgrade_adds_owner_and_os_and_keeps_assets()

### Community 134 - "time"
Cohesion: 0.24
Nodes (6): _check(), diagnose(), last_diagnostics(), get_cached(), set_cached(), test_diagnostics_report_each_check()

### Community 135 - "detect_zap"
Cohesion: 0.32
Nodes (7): detect_java(), detect_zap(), parse_java_major(), _version_key(), zap_candidates(), zap_jar_version(), test_jar_version_from_its_name()

### Community 136 - "Scan"
Cohesion: 0.07
Nodes (20): _known_hosts(), _asset_lookup(), cancel_scan(), get_scan(), list_scans(), scan_delta(), start_scan(), Scan (+12 more)

### Community 137 - "build_plan"
Cohesion: 0.10
Nodes (20): ajax_job(), build_command(), build_plan(), OptionError, origin(), parse_options(), process_env(), Progress (+12 more)

### Community 138 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 139 - "main.tsx"
Cohesion: 0.29
Nodes (5): @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, initialTheme()

### Community 140 - "put_scanner_settings"
Cohesion: 0.33
Nodes (5): put_scanner_settings(), detect_perl(), invalidate(), parse_perl_version(), test_perl_detection_skips_git_perl()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 144 - "parse_options"
Cohesion: 0.50
Nodes (3): OptionError, parse_options(), test_invalid_options_are_rejected()

### Community 145 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

### Community 150 - "generate.py"
Cohesion: 0.18
Nodes (10): download_report(), _format(), generate_report(), _path(), report_exported(), build_report(), choices(), render() (+2 more)

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.368) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `intel.py`, `Scans.tsx`?**
  _High betweenness centrality (0.368) - this node is a cross-community bridge._
- **Should `Dashboard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.050686641697877656 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `app/__init__.py`?**
  _High betweenness centrality (0.188) - this node is a cross-community bridge._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11428571428571428 - nodes in this community are weakly interconnected._
- **Should `test_zap.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11956521739130435 - nodes in this community are weakly interconnected._