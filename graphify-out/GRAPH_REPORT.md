# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 317 files · ~299,247 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3899 nodes · 11063 edges · 166 communities (137 shown, 29 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 347 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f92706e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- Dashboard.tsx
- Recon.tsx
- Activity.tsx
- package.json
- test_process.py
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- findings.ts
- useSession
- test_scan_schedules.py
- write
- pdf_report.py
- json
- validate_path
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- types.ts
- test_registry.py
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- nuclei.py
- adapter.ts
- test_discovery.py
- AnalysisViews.tsx
- build_command
- registry.py
- intel.py
- test_vaoc.py
- test_testssl.py
- app/__init__.py
- _Stage
- ThreatGlobe.tsx
- VISTA UI Specification — 14 approved references
- notify.py
- test_kev.py
- test_verification.py
- pdf-scanner.mjs
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- get
- test_recon.py
- cli.py
- write
- scheduling.py
- _now
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- run
- targets.py
- run
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_assets.py
- main.tsx
- Reports.tsx
- journey.mjs
- update
- epss.py
- scripts
- json
- test_notify.py
- Scan
- coverage_warning
- parse
- compilerOptions
- VulnerabilityDetails.tsx
- migrations.py
- ReasoningLayers.tsx
- Test results (actual, this session)
- vaoc.mjs
- Remediation.tsx
- test_security.py
- PDF Security Scanner — Implementation & Test Report
- detect_nikto
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- ProcessResult
- ScanningView.tsx
- perl_env
- models.py
- VISTA — Environment Report
- test_nikto_detection_runs_with_the_strawberry_path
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
- findings.py
- generate.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- test_scan_delta.py
- ScanSchedule
- nsis
- _execute
- cvss.py
- VISTA — Initial Architecture Audit
- options.py
- retest
- get
- VISTA — Backend API
- cn
- parametrize
- VISTA accuracy run 1: OWASP Juice Shop
- parse_options
- parse_xml
- The pipeline in code
- conftest.py
- VISTA
- CiaTriangleGauge.tsx
- VISTA — Setup, configuration and troubleshooting
- fetch
- delta.py
- build_plan
- AssetCity.tsx
- VISTA-Review-Runbook.md
- VistaRequest
- AttackScenario.tsx
- test_api.py
- worker
- nim
- allowScripts
- Configuration
- author
- test_full_settings_form_saves_and_is_used

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `react` - 80 edges
3. `start_scan()` - 77 edges
4. `wait_for_scan()` - 76 edges
5. `useSession()` - 74 edges
6. `Button` - 66 edges
7. `SkeletonRows()` - 62 edges
8. `_execute()` - 60 edges
9. `errorMessage()` - 56 edges
10. `record()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`

## Communities (166 total, 29 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.07
Nodes (28): Analysis, _string_list(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted() (+20 more)

### Community 1 - "local_setup.py"
Cohesion: 0.07
Nodes (24): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), api_key(), _env_defaults() (+16 more)

### Community 2 - "Dashboard.tsx"
Cohesion: 0.05
Nodes (81): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+73 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.08
Nodes (52): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block (+44 more)

### Community 4 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 5 - "package.json"
Cohesion: 0.11
Nodes (17): description, cross-env@^7.0.3, postcss@^8.4.47, prettier@^3.9.8, tsx@^4.23.15, @vitejs/plugin-react@^4.3.2, license, main (+9 more)

### Community 6 - "test_process.py"
Cohesion: 0.24
Nodes (11): alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading(), test_concurrent_jobs_keep_separate_output(), job(), test_non_zero_exit_is_reported_not_raised(), test_output_is_streamed_line_by_line() (+3 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.05
Nodes (95): recharts, groupOf(), band(), DemoNote(), arc(), polar(), PriorityWheel(), rOf() (+87 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "findings.ts"
Cohesion: 0.12
Nodes (20): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), Row, SortKey (+12 more)

### Community 13 - "useSession"
Cohesion: 0.09
Nodes (87): useScanners(), useSession(), CommandConsole(), HudFrame(), SeverityStrip(), HealthOrb(), StatusIndicator(), StatusTone (+79 more)

### Community 14 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 15 - "write"
Cohesion: 0.17
Nodes (10): best(), _connect(), home(), path(), scores(), write(), clean_epss(), test_a_bad_payload_leaves_the_stored_scores_untouched() (+2 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "json"
Cohesion: 0.04
Nodes (59): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _texts(), validate_plan() (+51 more)

### Community 18 - "validate_path"
Cohesion: 0.15
Nodes (13): nikto_candidates(), nikto_script_in(), testssl_script_in(), validate_path(), _checkout(), test_configured_nikto_folder_is_used(), test_nikto_folder_resolves_to_its_script(), test_nikto_found_in_a_common_folder_and_removed_script_reported() (+5 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, downloadPdfExport() (+34 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.20
Nodes (14): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), _report(), test_bad_threshold_rejected(), test_cli_export_rejects_bad_format() (+6 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.06
Nodes (44): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+36 more)

### Community 22 - "types.ts"
Cohesion: 0.02
Nodes (143): react-router-dom, Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR (+135 more)

### Community 23 - "test_registry.py"
Cohesion: 0.21
Nodes (9): detect_nuclei(), detect_perl(), parse_perl_version(), test_git_for_windows_perl_is_recognized(), test_missing_nuclei_explains_how_to_install(), test_nuclei_with_templates_is_ready(), test_nuclei_without_templates_is_degraded_with_instructions(), test_perl_detection_skips_git_perl() (+1 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.30
Nodes (12): SelfTestServer, _nuclei_template(), Outcome, _tail(), _verify_clamav(), _verify_nikto(), _verify_nmap(), _verify_nuclei() (+4 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (33): cancel_job(), cancel_scan(), Diagnosis, ScanJob, apply(), group(), _key(), generate_diagnosis() (+25 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (15): Event, no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification(), test_invalid_edits_are_refused(), test_invalid_plan_from_model_is_rejected() (+7 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (46): start_scan(), wait_for_scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan(), test_run_now_and_download(), scan(), _scan_events() (+38 more)

### Community 28 - "nuclei.py"
Cohesion: 0.14
Nodes (23): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+15 more)

### Community 29 - "adapter.ts"
Cohesion: 0.05
Nodes (51): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+43 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.07
Nodes (25): discover(), Discovery, _get(), nuclei_bases(), openapi_seeds(), origin_of(), parse_robots(), parse_sitemap() (+17 more)

### Community 31 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (16): firstWords(), scenarioSteps(), parseCiaFromVector(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+8 more)

### Community 32 - "build_command"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 33 - "registry.py"
Cohesion: 0.05
Nodes (76): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+68 more)

### Community 34 - "intel.py"
Cohesion: 0.15
Nodes (13): clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), start_clamav_update(), worker() (+5 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.12
Nodes (21): _quarantine_folders(), verify(), fake_detect(), fake_result(), found(), _row(), test_api_clamav_update_needs_freshclam(), test_api_verify_persists_history_and_audits() (+13 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "app/__init__.py"
Cohesion: 0.03
Nodes (54): list_events(), _asset_lookup(), get_scan(), list_scans(), start_scan(), Config, _vista_home(), create_app() (+46 more)

### Community 38 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 39 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.10
Nodes (21): _actor(), get_settings(), put_settings(), test(), _clip(), _body(), deliver(), DeliveryError (+13 more)

### Community 42 - "test_kev.py"
Cohesion: 0.26
Nodes (12): is_running(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape(), test_report_includes_kev_summary_and_mentions_it_in_the_executive_summary() (+4 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.13
Nodes (13): parse(), test_parse_rejects_payloads_that_do_not_look_like_the_kev_catalog(), Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision (+5 more)

### Community 46 - "get"
Cohesion: 0.06
Nodes (48): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+40 more)

### Community 47 - "test_recon.py"
Cohesion: 0.26
Nodes (21): add_range(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver(), test_block_sweep_and_metadata_exclusion(), test_cancelling_a_running_sweep(), test_failed_discovery_fails_the_sweep() (+13 more)

### Community 48 - "cli.py"
Cohesion: 0.24
Nodes (9): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts(), build_report(), render_text() (+1 more)

### Community 49 - "write"
Cohesion: 0.18
Nodes (13): get_kev_status(), home(), invalidate(), _load(), lookup(), matches(), path(), status() (+5 more)

### Community 50 - "scheduling.py"
Cohesion: 0.23
Nodes (6): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc()

### Community 51 - "_now"
Cohesion: 0.18
Nodes (5): _now(), fake_scanners(), FakeScanners, testssl_run(), run()

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (29): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, errors, HOME, OUT, results (+21 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (16): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+8 more)

### Community 55 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1 (+15 more)

### Community 56 - "run"
Cohesion: 0.26
Nodes (8): due_action(), _finish(), latest_slot(), _pause(), permission_problem(), record_missed(), run(), run_due()

### Community 57 - "targets.py"
Cohesion: 0.07
Nodes (34): FolderTarget, _job_spec(), prepare(), SubmissionError, check_destination(), DestinationRefused, _internal(), parse_target() (+26 more)

### Community 58 - "run"
Cohesion: 0.18
Nodes (8): _detect_aux(), find_clamscan(), find_yara(), _which(), run(), test_arguments_must_be_a_list_of_strings(), test_missing_executable_is_tool_failed(), test_process_run_passes_the_given_environment()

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
Cohesion: 0.11
Nodes (16): timeline(), 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept) (+8 more)

### Community 63 - "test_assets.py"
Cohesion: 0.21
Nodes (7): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited(), test_upgrade_adds_owner_and_os_and_keeps_assets()

### Community 64 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 65 - "Reports.tsx"
Cohesion: 0.13
Nodes (20): DonutTooltip(), SeverityDonut(), REPORT_SECTIONS, ReportSection, Actions, DeckView(), DEFAULT_OPTIONS, Fig() (+12 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "update"
Cohesion: 0.29
Nodes (3): update(), fake_nmap(), FakeNmap

### Community 68 - "epss.py"
Cohesion: 0.06
Nodes (24): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+16 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.07
Nodes (22): FakeResponse, test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_cvss_metric_guidance(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_cached_analysis_is_reused_unless_refreshed() (+14 more)

### Community 71 - "test_notify.py"
Cohesion: 0.12
Nodes (13): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+5 more)

### Community 72 - "Scan"
Cohesion: 0.05
Nodes (38): build_component_report(), summary(), _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now() (+30 more)

### Community 73 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 74 - "parse"
Cohesion: 0.22
Nodes (5): detections(), matching(), parse(), _ps_date(), test_defender_parse_and_match()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "VulnerabilityDetails.tsx"
Cohesion: 0.04
Nodes (71): ChamberTarget, cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), facetCounts(), FindingFilter, toRows() (+63 more)

### Community 77 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 78 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "Remediation.tsx"
Cohesion: 0.10
Nodes (43): Assistant(), Message, RobotFace(), SUGGESTIONS, AiProviderName(), inline(), RichText(), RemediationPlan (+35 more)

### Community 82 - "test_security.py"
Cohesion: 0.12
Nodes (11): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_invalid_targets_are_rejected(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner() (+3 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "detect_nikto"
Cohesion: 0.22
Nodes (7): detect_nikto(), nikto_output_formats(), parse_nikto_version(), test_antivirus_blocked_nikto_is_reported(), test_nikto_formats_follow_version(), test_nikto_without_ssl_module_is_degraded(), test_quarantined_nikto_folder_gets_a_hint()

### Community 85 - "main.ts"
Cohesion: 0.15
Nodes (18): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), ensureTray(), isDev (+10 more)

### Community 86 - "Redactor"
Cohesion: 0.17
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ProcessResult"
Cohesion: 0.20
Nodes (7): ProcessResult, test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_rejects_concurrent_start(), test_template_update_watchdog_does_not_clobber_a_finished_update(), test_template_update_watchdog_forces_failed_state_if_worker_never_finishes(), _wait_for()

### Community 89 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (57): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+49 more)

### Community 90 - "perl_env"
Cohesion: 0.29
Nodes (6): perl_env(), _strawberry(), test_perl_env_ignores_perls_that_are_not_strawberry(), test_perl_env_leaves_path_alone_when_strawberry_is_already_on_it(), test_perl_env_puts_strawberry_c_bin_on_path(), test_version_parsing()

### Community 91 - "models.py"
Cohesion: 0.10
Nodes (10): tools_health(), _upsert_tool_status(), AIAnalysis, _duration(), _iso(), _json_list(), ToolStatus, _uuid() (+2 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_nikto_detection_runs_with_the_strawberry_path"
Cohesion: 0.25
Nodes (5): cfg(), fake_probe(), probe(), _reset_template_update(), test_nikto_detection_runs_with_the_strawberry_path()

### Community 94 - "test_trivy.py"
Cohesion: 0.07
Nodes (39): canonical(), check(), FolderRefused, _network(), OptionError, parse_options(), parse_report(), version_problem() (+31 more)

### Community 95 - "test_epss.py"
Cohesion: 0.18
Nodes (17): parse(), status(), start_epss_update(), _nuclei_cve_line(), sample_bytes(), test_api_epss_status_update_and_history(), test_api_epss_update_conflicts_while_running(), test_findings_carry_their_best_epss_score() (+9 more)

### Community 96 - "SurfaceStack.tsx"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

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
Cohesion: 0.24
Nodes (8): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev()

### Community 105 - "generate.py"
Cohesion: 0.36
Nodes (4): _e(), _kv(), to_html(), included()

### Community 111 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 112 - "ScanSchedule"
Cohesion: 0.21
Nodes (13): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+5 more)

### Community 113 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 114 - "_execute"
Cohesion: 0.06
Nodes (22): _execute(), on_stderr(), FindingSink, ProgressRecorder, _temp_path(), build_command(), exposure_findings(), parse_ports() (+14 more)

### Community 115 - "cvss.py"
Cohesion: 0.08
Nodes (30): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+22 more)

### Community 117 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 118 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 119 - "retest"
Cohesion: 0.11
Nodes (19): unresponsive_hosts(), run_tool(), ScanCancelled, ToolFailed, build_command(), process_env(), TrivyOptions, _available() (+11 more)

### Community 121 - "get"
Cohesion: 0.08
Nodes (34): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_repairs(), get_status(), _limit() (+26 more)

### Community 122 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 124 - "cn"
Cohesion: 0.05
Nodes (77): framer-motion, lucide-react, react, react-dom, ActivityPage, AnalystPage, App(), AssetsPage (+69 more)

### Community 125 - "parametrize"
Cohesion: 0.50
Nodes (3): test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys(), test_provider_failures_are_typed()

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "parse_options"
Cohesion: 0.29
Nodes (6): parse_options(), test_parse_cidr_normalizes(), test_parse_cidr_rejects(), test_parse_options_defaults(), test_parse_options_rejects(), test_unreadable_xml_is_an_error_not_an_empty_result()

### Community 129 - "parse_xml"
Cohesion: 0.38
Nodes (5): parse_xml(), host_xml(), nmap_xml(), test_parse_xml_reads_up_hosts_ports_services_and_os(), test_parse_xml_with_no_hosts_up_is_an_empty_result()

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.12
Nodes (7): _AuthedClient, client(), fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners(), raw_client(), real_processes()

### Community 132 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 133 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 134 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 135 - "fetch"
Cohesion: 0.33
Nodes (4): fetch(), FetchError, worker(), boom()

### Community 136 - "delta.py"
Cohesion: 0.21
Nodes (7): alert_message(), compute(), new_by_severity(), previous_scan(), summary(), test_alert_message_orders_severities_worst_first(), test_alert_message_singular()

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 147 - "worker"
Cohesion: 0.33
Nodes (4): worker(), fetch(), FetchError, boom()

### Community 158 - "nim"
Cohesion: 0.50
Nodes (3): nim(), fake_get(), fake_post()

### Community 162 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 163 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

### Community 164 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

## Knowledge Gaps
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `useSession`?**
  _High betweenness centrality (0.366) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `Assets.tsx`, `intel.py`, `Dashboard.tsx`, `VulnerabilityDetails.tsx`?**
  _High betweenness centrality (0.365) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06901960784313725 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `get`, `test_vaoc.py`, `app/__init__.py`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **Should `Dashboard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05175438596491228 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08270676691729323 - nodes in this community are weakly interconnected._