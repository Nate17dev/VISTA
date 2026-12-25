# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 348 files · ~323,915 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4303 nodes · 12448 edges · 170 communities (146 shown, 24 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 446 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a52232e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- local_setup.py
- react
- Recon.tsx
- Event
- test_coverage.py
- time
- nuclei.py
- test_soft404.py
- Vulnerabilities.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Button
- with
- fixes.py
- Dashboard.tsx
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- audit.py
- ops/verify.py
- shutil
- scanning/settings.py
- start_scan
- test_nuclei.py
- adapter.ts
- _execute
- ServiceOrbit.tsx
- nuclei.py
- registry.py
- intel.py
- utcnow
- test_testssl.py
- ipaddress
- AssetSkyline.tsx
- create_session
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- coverage.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- Sidebar.tsx
- threading
- ScanningView.tsx
- generate.py
- build
- ui-ai-shots.mjs
- test_logins.py
- package.json
- test_correlate.py
- parse_target
- ops/service.py
- TerrainView.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- priority.ts
- ThreatGlobe.tsx
- journey.mjs
- adapter.ts
- test_epss.py
- scripts
- test_ai.py
- test_notify.py
- reporting/schedules.py
- test_coverage_alerts.py
- options.py
- compilerOptions
- Reports.tsx
- test_scan_schedules.py
- tools.py
- Test results (actual, this session)
- vaoc.mjs
- cn
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- _iso
- main.ts
- targets.py
- VISTA UI reference implementation — final report
- start_template_update
- Scans.tsx
- security.py
- migrations.py
- VISTA — Environment Report
- findings.py
- test_trivy.py
- Redactor
- scheduling.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- pdf-scanner.mjs
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- models.py
- scanning/logins.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- SurfaceStack.tsx
- parse_stats
- test_cvss_activity.py
- ai/settings.py
- FakeResponse
- lib/recon.ts
- os
- assets_import.py
- ops/service.py
- Severity
- ai/service.py
- test_eval_harness.py
- Asset
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- _execute
- test_assets.py
- The pipeline in code
- app/__init__.py
- test_analysis.py
- eval/run.py
- classification_report
- coverage_warning
- zap.py
- scans.py
- VISTA — Setup, configuration and troubleshooting
- AIAnalysis
- VISTA-Review-Runbook.md
- VistaRequest
- _Stage
- InvalidTarget
- make-cases.ts
- _job_spec
- VISTA
- VISTA — Initial Architecture Audit
- VISTA — Backend API
- RangeRefused
- FakeNmap
- VISTA — Frontend Integration Map
- nim
- parametrize
- test_reasoning_model_answer_in_reasoning_content_is_used
- test_analysis_prompt_carries_cvss_metric_guidance
- test_gemini_provider_uses_its_openai_compatible_endpoint
- test_full_settings_form_saves_and_is_used

## God Nodes (most connected - your core abstractions)
1. `cn()` - 178 edges
2. `wait_for_scan()` - 89 edges
3. `start_scan()` - 87 edges
4. `react` - 85 edges
5. `Scan` - 81 edges
6. `Button` - 79 edges
7. `useSession()` - 76 edges
8. `SkeletonRows()` - 71 edges
9. `_execute()` - 67 edges
10. `Finding` - 65 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `API` --references--> `prepare()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/scanning/jobs.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/notifications.py -> backend/app/notify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`

## Communities (170 total, 24 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.14
Nodes (7): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list()

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "react"
Cohesion: 0.05
Nodes (62): framer-motion, react, react-dom, ActivityPage, AnalystPage, AssetsPage, AttackPathsPage, AttackSurfacePage (+54 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.14
Nodes (27): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort() (+19 more)

### Community 4 - "Event"
Cohesion: 0.09
Nodes (12): list_events(), Event, test_activity_filters_and_limits(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged() (+4 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.06
Nodes (55): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), evaluate(), for_assets() (+47 more)

### Community 6 - "time"
Cohesion: 0.17
Nodes (15): forget(), get_cached(), set_cached(), alive(), run_py(), test_a_job_cancelled_before_it_starts_never_runs(), test_callback_errors_do_not_stop_reading(), test_cancel_from_another_thread() (+7 more)

### Community 7 - "nuclei.py"
Cohesion: 0.09
Nodes (25): on_line(), build_command(), failures(), NiktoOptions, OptionError, parse_json(), parse_options(), parse_output() (+17 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "Vulnerabilities.tsx"
Cohesion: 0.12
Nodes (32): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+24 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.13
Nodes (16): SCORE_WEIGHT, urlOnHost(), { defaults, cases }, Call, calls, reply, asset(), finding() (+8 more)

### Community 13 - "Button"
Cohesion: 0.09
Nodes (94): useDatabase(), useSecuritySettings(), useSession(), CommandConsole(), HealthOrb(), StatusTone, analyzePdf(), errorMessage() (+86 more)

### Community 14 - "with"
Cohesion: 0.06
Nodes (35): defaults, name, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+27 more)

### Community 15 - "fixes.py"
Cohesion: 0.16
Nodes (20): _confirmed(), _deductions(), group(), is_open(), _issue(), _key(), remaining(), security_score() (+12 more)

### Community 16 - "Dashboard.tsx"
Cohesion: 0.08
Nodes (61): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useAssets(), useCurrentFindings(), useScans() (+53 more)

### Community 17 - "record"
Cohesion: 0.13
Nodes (18): begin_verification(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+10 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (39): detect_nikto(), detect_nuclei(), detect_perl(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nuclei_version(), parse_perl_version() (+31 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (37): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, downloadPdfExport() (+29 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.11
Nodes (24): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+16 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (58): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+50 more)

### Community 23 - "audit.py"
Cohesion: 0.08
Nodes (20): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), test_connection(), api_key() (+12 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.11
Nodes (23): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+15 more)

### Community 25 - "shutil"
Cohesion: 0.14
Nodes (17): bash_candidates(), _bash_extra(), _env_path(), _existing(), _home(), _is_git_perl(), java_candidates(), nikto_candidates() (+9 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.10
Nodes (24): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+16 more)

### Community 27 - "start_scan"
Cohesion: 0.04
Nodes (65): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored() (+57 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.08
Nodes (33): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), dedupe(), build_command(), NucleiOptions, OptionError (+25 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (30): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+22 more)

### Community 30 - "_execute"
Cohesion: 0.05
Nodes (39): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+31 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (22): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+14 more)

### Community 32 - "nuclei.py"
Cohesion: 0.10
Nodes (31): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+23 more)

### Community 33 - "registry.py"
Cohesion: 0.09
Nodes (35): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_bash() (+27 more)

### Community 34 - "intel.py"
Cohesion: 0.13
Nodes (17): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time(), parse_cvd_header() (+9 more)

### Community 35 - "utcnow"
Cohesion: 0.10
Nodes (22): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+14 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (23): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+15 more)

### Community 37 - "ipaddress"
Cohesion: 0.17
Nodes (11): check_range(), parse_cidr(), parse_options(), policy(), prepare(), test_internal_range_needs_a_covering_lab_target(), test_parse_cidr_normalizes(), test_parse_cidr_rejects() (+3 more)

### Community 38 - "AssetSkyline.tsx"
Cohesion: 0.11
Nodes (24): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+16 more)

### Community 39 - "create_session"
Cohesion: 0.12
Nodes (13): create_session(), SubmissionError, API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design (+5 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (21): _actor(), get_settings(), put_settings(), test(), blind_spots(), _body(), deliver(), DeliveryError (+13 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "coverage.ts"
Cohesion: 0.13
Nodes (23): useCoverage(), COVERAGE_STATE, coverageLine(), Fix, fixAll(), fixFor(), isBlindSpot(), missing() (+15 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.18
Nodes (20): cancel_sweep(), ReconSweep, utcnow(), cancel(), create(), discovered(), _end(), excluded() (+12 more)

### Community 47 - "test_recon.py"
Cohesion: 0.22
Nodes (24): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+16 more)

### Community 48 - "Sidebar.tsx"
Cohesion: 0.06
Nodes (68): lucide-react, react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, CommandPalette(), Kbd() (+60 more)

### Community 49 - "threading"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "ScanningView.tsx"
Cohesion: 0.07
Nodes (65): DemoNote(), byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+57 more)

### Community 51 - "generate.py"
Cohesion: 0.13
Nodes (13): _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id(), to_html() (+5 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (27): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, errors, HOME, OUT, results (+19 more)

### Community 54 - "test_logins.py"
Cohesion: 0.13
Nodes (14): leftovers(), peek(), signed_in_scan(), site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result(), test_a_login_that_does_not_work_starts_no_scanner(), test_a_retest_signs_in_again_and_never_calls_a_lost_login_fixed() (+6 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (55): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+47 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.23
Nodes (15): check(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 58 - "ops/service.py"
Cohesion: 0.14
Nodes (17): ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest(), _memory() (+9 more)

### Community 59 - "TerrainView.tsx"
Cohesion: 0.17
Nodes (20): RingGauge(), ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), tint(), SENSITIVE_PORTS, isExposed(), FilterChip() (+12 more)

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
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 64 - "priority.ts"
Cohesion: 0.08
Nodes (39): Placed, AssetModel, ChamberTarget, compare(), cvssOf(), emptyFilter(), FindingState, haystack() (+31 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "adapter.ts"
Cohesion: 0.08
Nodes (29): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+21 more)

### Community 68 - "test_epss.py"
Cohesion: 0.08
Nodes (33): get_epss_status(), best(), _connect(), _decompress(), fetch(), FetchError, home(), parse() (+25 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.12
Nodes (4): finding(), test_ai_never_overrides_a_scanner_cvss(), test_cached_analysis_is_reused_unless_refreshed(), test_chat_is_grounded_in_workspace_data()

### Community 71 - "test_notify.py"
Cohesion: 0.12
Nodes (14): _event(), _rescan(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failure_is_reported_without_the_url(), test_new_findings_are_sent_after_a_rescan(), test_not_sent_when_switched_off_or_below_the_threshold() (+6 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.09
Nodes (33): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+25 more)

### Community 73 - "test_coverage_alerts.py"
Cohesion: 0.31
Nodes (17): asset(), check(), scanned(), sent(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived() (+9 more)

### Community 74 - "options.py"
Cohesion: 0.16
Nodes (11): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), apply(), _flag() (+3 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "Reports.tsx"
Cohesion: 0.08
Nodes (32): App(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR (+24 more)

### Community 77 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 78 - "tools.py"
Cohesion: 0.21
Nodes (5): tools_health(), _upsert_tool_status(), ToolStatus, detect_all(), detect_tool()

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "cn"
Cohesion: 0.07
Nodes (70): useAnalysis(), useFinding(), useFindingRemediation(), Icon(), StageTrack(), cveUrl(), cweUrl(), Field() (+62 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.12
Nodes (31): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+23 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "_iso"
Cohesion: 0.15
Nodes (3): _duration(), _iso(), _json_list()

### Community 85 - "main.ts"
Cohesion: 0.11
Nodes (23): BackendStatus, backendStatus(), isAllowedCall(), maxBodyFor(), onBackendStatus(), queryAllowed(), REPORT_FORMATS, ReportFormat (+15 more)

### Community 86 - "targets.py"
Cohesion: 0.29
Nodes (3): _allowed_by_lab(), _internal(), resolve()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.16
Nodes (13): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+5 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.05
Nodes (63): useAdaptivePoll(), useFindings(), useLogs(), useNotificationSettings(), useRemediations(), useReportSchedules(), useScanCoverage(), useScanDelta() (+55 more)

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
Cohesion: 0.24
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.07
Nodes (42): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), same() (+34 more)

### Community 95 - "Redactor"
Cohesion: 0.09
Nodes (21): _known_hosts(), redactor_for(), redact(), Redactor, generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail() (+13 more)

### Community 96 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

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

### Community 101 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^45.8.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "models.py"
Cohesion: 0.08
Nodes (22): build_component_report(), summary(), CoverageSeen, Scan, _uuid(), after_scan(), _changes(), check() (+14 more)

### Community 105 - "scanning/logins.py"
Cohesion: 0.05
Nodes (21): on_stderr(), clean_leftovers(), for_target(), get(), Login, LoginError, _names(), public_view() (+13 more)

### Community 111 - "builder.py"
Cohesion: 0.10
Nodes (14): for_scan(), _paths(), sentences(), _titles(), build(), _cell(), _count(), _coverage() (+6 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.11
Nodes (26): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+18 more)

### Community 113 - "SurfaceStack.tsx"
Cohesion: 0.12
Nodes (22): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), ease() (+14 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.11
Nodes (22): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+14 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.23
Nodes (9): _env_defaults(), load(), _number(), save(), _settings_file(), SettingsError, _stored(), validate() (+1 more)

### Community 117 - "FakeResponse"
Cohesion: 0.11
Nodes (16): FakeResponse, test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_connection_test_reports_model(), test_connection_test_reports_which_model_it_fell_back_to(), test_fallback_can_be_turned_off(), test_fallback_gives_up_when_no_other_model_is_served() (+8 more)

### Community 118 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 119 - "os"
Cohesion: 0.11
Nodes (28): _run_verification(), database_info(), Diagnosis, Finding, ScanJob, check(), remove_file(), write_nuclei_file() (+20 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "ops/service.py"
Cohesion: 0.14
Nodes (17): _actor(), get_environment(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status(), _limit() (+9 more)

### Community 122 - "Severity"
Cohesion: 0.14
Nodes (22): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, SPECTRUM, ThreatSpectrum() (+14 more)

### Community 123 - "ai/service.py"
Cohesion: 0.18
Nodes (11): _texts(), validate_plan(), RemediationPlan, analyze_finding(), _call_structured(), chat(), clean_chat_messages(), propose_remediation() (+3 more)

### Community 124 - "test_eval_harness.py"
Cohesion: 0.18
Nodes (11): build_finding(), evaluate(), predicted_band(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor() (+3 more)

### Community 125 - "Asset"
Cohesion: 0.14
Nodes (17): _apply_authorization(), create_asset(), import_assets(), set_authorization(), set_details(), _text(), create_range(), get_range() (+9 more)

### Community 126 - "Finding"
Cohesion: 0.10
Nodes (40): AttackPath, bestSingleFix(), Condition, findAttackPaths(), meets(), PathStep, Rule, RULES (+32 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "_execute"
Cohesion: 0.05
Nodes (29): cancel_job(), cancel_scan(), generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), finalize_session(), FindingSink (+21 more)

### Community 129 - "test_assets.py"
Cohesion: 0.16
Nodes (12): get_asset(), list_assets(), Asset, ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing() (+4 more)

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "app/__init__.py"
Cohesion: 0.05
Nodes (29): list_logins(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging() (+21 more)

### Community 132 - "test_analysis.py"
Cohesion: 0.27
Nodes (8): report(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_a_running_scan_is_not_judged(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply(), test_reports_name_the_paths_and_the_first_fixes(), test_the_backend_gives_the_shared_answers()

### Community 133 - "eval/run.py"
Cohesion: 0.21
Nodes (5): model_predict(), format_report(), load_dataset(), main(), run()

### Community 135 - "classification_report"
Cohesion: 0.22
Nodes (10): classification_report(), weighted(), confusion_matrix(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels(), test_empty_report_is_zeroed_not_crashing() (+2 more)

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "zap.py"
Cohesion: 0.08
Nodes (24): allowed(), safe_openapi(), ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options() (+16 more)

### Community 138 - "scans.py"
Cohesion: 0.23
Nodes (7): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan(), start()

### Community 139 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 140 - "AIAnalysis"
Cohesion: 0.20
Nodes (6): AIAnalysis, test_a_malformed_response_is_re_asked_once(), test_analysis_without_key_is_unavailable_not_fabricated(), test_reply_cut_off_before_any_answer_reports_a_clear_error(), test_retired_model_falls_back_to_a_current_one(), test_unparseable_model_output_is_rejected()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 144 - "InvalidTarget"
Cohesion: 0.27
Nodes (6): _port(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected(), test_valid_targets_normalize()

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (8): cases, CWES, { id: _id, ...defaults }, one(), paths, pick(), some(), TAGS

### Community 148 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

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
Cohesion: 0.40
Nodes (4): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), VISTA — Frontend Integration Map

### Community 156 - "nim"
Cohesion: 0.50
Nodes (3): nim(), fake_get(), fake_post()

### Community 157 - "parametrize"
Cohesion: 0.50
Nodes (3): test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys(), test_provider_failures_are_typed()

## Knowledge Gaps
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `threading`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.348) - this node is a cross-community bridge._
- **Should `harness.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Scans.tsx`, `cn`, `intel.py`?**
  _High betweenness centrality (0.347) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `ops/service.py`, `app/__init__.py`, `utcnow`?**
  _High betweenness centrality (0.178) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.0473111960035263 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._