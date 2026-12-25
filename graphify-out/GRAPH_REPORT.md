# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 321 files · ~303,962 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3950 nodes · 11539 edges · 137 communities (128 shown, 9 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 440 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cda88284`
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
- ipaddress
- record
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
- ServiceOrbit.tsx
- build_command
- registry.py
- intel.py
- test_vaoc.py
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
- Asset
- diagnose
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- test_correlate.py
- parse_target
- Reports.tsx
- ui-ai-shots.mjs
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- PriorityWheel.tsx
- ThreatGlobe.tsx
- journey.mjs
- mock/recon.ts
- test_epss.py
- scripts
- test_ai.py
- test_notify.py
- reporting/schedules.py
- coverage_warning
- test_eval_harness.py
- compilerOptions
- scheduling.py
- priority.ts
- tools.py
- Test results (actual, this session)
- vaoc.mjs
- cn
- ReasoningLayers.tsx
- PDF Security Scanner — Implementation & Test Report
- findings.ts
- main.ts
- test_assets.py
- VISTA UI reference implementation — final report
- start_template_update
- Dashboard.tsx
- app/__init__.py
- lib/recon.ts
- VISTA — Environment Report
- detect_zap
- test_trivy.py
- scanning/settings.py
- AnalysisViews.tsx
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
- SurfaceStack.tsx
- parse_stats
- cvss.py
- ai/service.py
- VISTA — Initial Architecture Audit
- field_validator
- os
- InvalidTarget
- ops/service.py
- eval/run.py
- AssetGalaxy.tsx
- App.tsx
- models.py
- VISTA — Frontend Integration Map
- VISTA accuracy run 1: OWASP Juice Shop
- upgrade
- The pipeline in code
- conftest.py
- RangeRefused
- build_command
- build_plan
- VISTA-Review-Runbook.md
- VistaRequest
- test_api.py

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 93 edges
3. `wait_for_scan()` - 84 edges
4. `start_scan()` - 82 edges
5. `react` - 81 edges
6. `SkeletonRows()` - 81 edges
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
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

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

## Communities (137 total, 9 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "react"
Cohesion: 0.04
Nodes (76): framer-motion, lucide-react, react, react-dom, Assistant(), Message, RobotFace(), SUGGESTIONS (+68 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.15
Nodes (27): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), isDbPort() (+19 more)

### Community 4 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 5 - "test_zap.py"
Cohesion: 0.12
Nodes (19): _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path(), test_an_unavailable_ajax_spider_is_refused_before_a_scan_starts(), test_bad_zap_options_are_refused_before_a_scan_starts(), test_firefox_drivers_need_no_version_match(), test_invalid_options(), test_java_versions() (+11 more)

### Community 6 - "process.py"
Cohesion: 0.06
Nodes (31): without_secrets(), active_keys(), cancel(), forget(), is_cancelled(), kill_all(), kill_tree(), _now() (+23 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.06
Nodes (77): band(), RingGauge(), ASSET_HEX, AssetSlice, SeveritySlice, SPECTRUM, FindingFilter, ACCENT_HEX (+69 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (38): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+30 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.17
Nodes (10): peek(), urlOnHost(), Call, calls, reply, asset(), finding(), job() (+2 more)

### Community 13 - "Button"
Cohesion: 0.07
Nodes (120): useDatabase(), useSecuritySettings(), useSiteLogins(), useSession(), CommandConsole(), HealthOrb(), StatusIndicator(), analyzePdf() (+112 more)

### Community 14 - "adapter.ts"
Cohesion: 0.15
Nodes (16): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+8 more)

### Community 15 - "ai/service.py"
Cohesion: 0.21
Nodes (5): BadModelOutput, extract_json(), parse(), Step, _Strict

### Community 16 - "ipaddress"
Cohesion: 0.10
Nodes (16): check_range(), excluded(), parse_cidr(), parse_options(), policy(), prepare(), get(), _allowed_by_lab() (+8 more)

### Community 17 - "record"
Cohesion: 0.10
Nodes (25): local_setup_run(), run_analysis(), test_connection(), begin_verification(), verify_finding(), approve(), _confirmed(), _current_for() (+17 more)

### Community 18 - "test_registry.py"
Cohesion: 0.07
Nodes (35): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+27 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.05
Nodes (43): download_report(), _format(), generate_report(), _path(), to_json(), _add_option_args(), _apply_gate(), build_parser() (+35 more)

### Community 21 - "re"
Cohesion: 0.06
Nodes (44): sanitize_filename(), analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate() (+36 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (60): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+52 more)

### Community 23 - "ScanningView.tsx"
Cohesion: 0.07
Nodes (66): useScanSchedules(), DemoNote(), byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels() (+58 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.17
Nodes (16): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+8 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (28): cancel_job(), cancel_scan(), Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job(), cancel_session() (+20 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (15): _texts(), validate_plan(), Event, test_full_settings_form_saves_and_is_used(), test_activity_filters_and_limits(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver() (+7 more)

### Community 27 - "start_scan"
Cohesion: 0.07
Nodes (33): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_a_signed_out_zap_scan_has_no_login(), test_scans_are_compared_only_with_the_same_login(), test_clean_run_has_no_warning() (+25 more)

### Community 28 - "nuclei.py"
Cohesion: 0.14
Nodes (23): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+15 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (29): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+21 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.07
Nodes (28): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+20 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (20): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+12 more)

### Community 32 - "build_command"
Cohesion: 0.07
Nodes (35): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+27 more)

### Community 33 - "registry.py"
Cohesion: 0.11
Nodes (29): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), detect_ajax(), detect_all(), detect_bash() (+21 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (21): post_kev_update(), IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time() (+13 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (23): detections(), matching(), parse(), _ps_date(), _quarantine_folders(), verify(), fake_detect(), fake_result() (+15 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (22): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+14 more)

### Community 37 - "api/recon.py"
Cohesion: 0.21
Nodes (12): create_range(), get_range(), get_sweep(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+4 more)

### Community 38 - "ScanSchedule"
Cohesion: 0.22
Nodes (12): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+4 more)

### Community 39 - "prepare"
Cohesion: 0.09
Nodes (18): create_session(), _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls(), API (+10 more)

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
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.14
Nodes (20): cancel_sweep(), ReconSweep, utcnow(), cancel(), discovered(), _end(), _fail(), _list_path() (+12 more)

### Community 47 - "test_recon.py"
Cohesion: 0.22
Nodes (24): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+16 more)

### Community 48 - "Analyst.tsx"
Cohesion: 0.25
Nodes (17): AiProviderName(), inline(), RichText(), AnalystPage(), Briefing, Briefings(), BRIEFS, FindingAnalysis() (+9 more)

### Community 49 - "test_kev.py"
Cohesion: 0.10
Nodes (31): is_running(), worker(), fetch(), FetchError, home(), invalidate(), _load(), lookup() (+23 more)

### Community 50 - "Asset"
Cohesion: 0.20
Nodes (9): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+1 more)

### Community 51 - "diagnose"
Cohesion: 0.11
Nodes (20): _check(), _clean(), detect_nuclei(), detect_trivy(), diagnose(), last_diagnostics(), parse_nuclei_version(), parse_templates_version() (+12 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (15): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+7 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.22
Nodes (16): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+8 more)

### Community 58 - "Reports.tsx"
Cohesion: 0.15
Nodes (18): DonutTooltip(), SeverityDonut(), Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView(), FORMAT_TONE (+10 more)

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
Cohesion: 0.11
Nodes (12): get_cached(), set_cached(), _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification() (+4 more)

### Community 64 - "PriorityWheel.tsx"
Cohesion: 0.20
Nodes (14): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+6 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "mock/recon.ts"
Cohesion: 0.16
Nodes (14): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+6 more)

### Community 68 - "test_epss.py"
Cohesion: 0.09
Nodes (31): get_epss_status(), best(), _connect(), _decompress(), fetch(), FetchError, home(), parse() (+23 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.05
Nodes (46): chat(), analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), RemediationPlan, analyze_finding(), _call_structured() (+38 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.09
Nodes (33): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+25 more)

### Community 73 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 74 - "test_eval_harness.py"
Cohesion: 0.23
Nodes (10): Analysis, severity_band(), build_finding(), predicted_band(), test_severity_bands(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists() (+2 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 77 - "priority.ts"
Cohesion: 0.11
Nodes (24): toRows(), clamp(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+16 more)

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
Nodes (66): react-router-dom, useAnalysis(), useFinding(), useFindingRemediation(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails() (+58 more)

### Community 82 - "ReasoningLayers.tsx"
Cohesion: 0.15
Nodes (19): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+11 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "findings.ts"
Cohesion: 0.20
Nodes (13): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+5 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "test_assets.py"
Cohesion: 0.22
Nodes (8): ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap(), test_owner_and_os_are_stored_and_edited()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.18
Nodes (12): update_templates(), start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run() (+4 more)

### Community 89 - "Dashboard.tsx"
Cohesion: 0.08
Nodes (72): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAiConfig() (+64 more)

### Community 90 - "app/__init__.py"
Cohesion: 0.11
Nodes (17): Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging(), start_monitor() (+9 more)

### Community 91 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "detect_zap"
Cohesion: 0.22
Nodes (9): detect_java(), detect_zap(), _file_readable(), parse_java_major(), _version_key(), zap_candidates(), zap_jar_version(), test_jar_version_from_its_name() (+1 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.05
Nodes (44): redact(), canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network() (+36 more)

### Community 95 - "scanning/settings.py"
Cohesion: 0.18
Nodes (13): _actor(), put_scanner_settings(), put_security_settings(), invalidate(), _file(), _int(), _lab_target(), load() (+5 more)

### Community 96 - "AnalysisViews.tsx"
Cohesion: 0.17
Nodes (22): AXES, CiaTriangleGauge(), CiaValues, parseCiaFromVector(), point(), V2_SCALE, V3_SCALE, VB (+14 more)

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
Cohesion: 0.25
Nodes (6): build_command(), OptionError, parse_options(), process_env(), TrivyOptions, test_command_and_environment()

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.06
Nodes (39): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), _with_kev() (+31 more)

### Community 105 - "test_logins.py"
Cohesion: 0.05
Nodes (33): list_logins(), allowed(), check(), for_target(), get(), Login, LoginError, _names() (+25 more)

### Community 111 - "builder.py"
Cohesion: 0.18
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.18
Nodes (13): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), next_slot(), _pause(), permission_problem() (+5 more)

### Community 113 - "SurfaceStack.tsx"
Cohesion: 0.19
Nodes (12): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+4 more)

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "cvss.py"
Cohesion: 0.18
Nodes (11): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+3 more)

### Community 116 - "ai/service.py"
Cohesion: 0.08
Nodes (23): AIError, available_models(), ensure_available(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), redactor_for(), api_key() (+15 more)

### Community 117 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 119 - "os"
Cohesion: 0.12
Nodes (20): _run_verification(), clean_leftovers(), remove_file(), build_command(), exposure_findings(), parse_ports(), ToolFailed, _available() (+12 more)

### Community 120 - "InvalidTarget"
Cohesion: 0.07
Nodes (21): _asset_lookup(), get_scan(), list_scans(), scan_delta(), start_scan(), _clean(), ImportError_, parse_csv() (+13 more)

### Community 121 - "ops/service.py"
Cohesion: 0.08
Nodes (33): _actor(), get_environment(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status(), _limit() (+25 more)

### Community 122 - "eval/run.py"
Cohesion: 0.18
Nodes (8): evaluate(), model_predict(), load_dataset(), main(), run(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor(), test_evaluate_turns_predictor_errors_into_misses()

### Community 123 - "AssetGalaxy.tsx"
Cohesion: 0.08
Nodes (33): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+25 more)

### Community 124 - "App.tsx"
Cohesion: 0.07
Nodes (46): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), LoginScreen() (+38 more)

### Community 125 - "models.py"
Cohesion: 0.06
Nodes (19): list_events(), get_analysis(), get_config(), build_component_report(), summary(), create_analysis(), delete_analysis(), _emit() (+11 more)

### Community 126 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "upgrade"
Cohesion: 0.25
Nodes (7): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows(), test_versioned_upgrade_of_an_old_database_keeps_rows(), test_upgrade_creates_the_schedule_table(), test_upgrade_adds_the_table_and_the_scan_column()

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.09
Nodes (13): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+5 more)

### Community 136 - "build_command"
Cohesion: 0.22
Nodes (6): build_command(), free_port(), process_env(), test_command_points_zap_at_the_matched_driver_and_runs_offline(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 137 - "build_plan"
Cohesion: 0.10
Nodes (21): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+13 more)

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.387) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `cn`, `Dashboard.tsx`, `intel.py`?**
  _High betweenness centrality (0.387) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.039353099730458224 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `app/__init__.py`, `test_vaoc.py`?**
  _High betweenness centrality (0.196) - this node is a cross-community bridge._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14532019704433496 - nodes in this community are weakly interconnected._
- **Should `Activity.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1471264367816092 - nodes in this community are weakly interconnected._