# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 346 files · ~322,301 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4263 nodes · 12302 edges · 142 communities (133 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 422 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `94917fca`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- harness.py
- local_setup.py
- react
- Recon.tsx
- Event
- test_coverage.py
- process.py
- nuclei.py
- test_soft404.py
- Vulnerabilities.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Button
- with
- fixes.py
- Assets.tsx
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- re
- types.ts
- ScanningView.tsx
- ops/verify.py
- Analyst.tsx
- scanning/settings.py
- start_scan
- test_nuclei.py
- adapter.ts
- discovery.py
- ServiceOrbit.tsx
- nuclei.py
- registry.py
- intel.py
- utcnow
- test_testssl.py
- ipaddress
- AssetSkyline.tsx
- scans.py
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
- ScanChamber.tsx
- generate.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- test_correlate.py
- parse_target
- ops/service.py
- ui-ai-shots.mjs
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
- ReportSchedule
- options.py
- compilerOptions
- format.ts
- test_scan_schedules.py
- tools.py
- Test results (actual, this session)
- vaoc.mjs
- cn
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- _iso
- main.ts
- threading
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
- test_report_schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- models.py
- test_logins.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- SurfaceStack.tsx
- Login
- test_cvss_activity.py
- ai/settings.py
- test_discovery.py
- mock/recon.ts
- os
- assets_import.py
- ops/service.py
- Severity
- findings.ts
- query.ts
- Asset
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- _execute
- test_assets.py
- The pipeline in code
- conftest.py
- test_analysis.py
- test_scan_delta.py
- coverage_warning
- zap.py
- PriorityWheel.tsx
- VISTA-Review-Runbook.md
- VistaRequest

## God Nodes (most connected - your core abstractions)
1. `cn()` - 178 edges
2. `wait_for_scan()` - 86 edges
3. `react` - 85 edges
4. `start_scan()` - 84 edges
5. `Button` - 81 edges
6. `useSession()` - 76 edges
7. `SkeletonRows()` - 73 edges
8. `Scan` - 69 edges
9. `_execute()` - 66 edges
10. `Finding` - 65 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`

## Communities (142 total, 9 thin omitted)

### Community 0 - "harness.py"
Cohesion: 0.05
Nodes (34): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list(), _call_structured() (+26 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (10): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_status(), test_model_family_matching() (+2 more)

### Community 2 - "react"
Cohesion: 0.05
Nodes (58): framer-motion, lucide-react, react, react-dom, ActivityPage, AnalystPage, App(), AssetsPage (+50 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.14
Nodes (28): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), isDbPort() (+20 more)

### Community 4 - "Event"
Cohesion: 0.08
Nodes (16): Event, test_full_settings_form_saves_and_is_used(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+8 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.06
Nodes (53): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), evaluate(), for_assets() (+45 more)

### Community 6 - "process.py"
Cohesion: 0.07
Nodes (26): without_secrets(), cancel(), forget(), kill_all(), kill_tree(), _now(), _popen_options(), run() (+18 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "Vulnerabilities.tsx"
Cohesion: 0.09
Nodes (47): SPECTRUM, ThreatSpectrum(), ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), SEVERITY_HEX, tint(), Ranked (+39 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.05
Nodes (39): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart (+31 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.10
Nodes (22): SCORE_WEIGHT, Call, calls, reply, asset(), finding(), job(), remediation() (+14 more)

### Community 13 - "Button"
Cohesion: 0.08
Nodes (108): useAssets(), useSecuritySettings(), useSession(), HudFrame(), HealthOrb(), StatusIndicator(), StatusTone, analyzePdf() (+100 more)

### Community 14 - "with"
Cohesion: 0.06
Nodes (35): defaults, name, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+27 more)

### Community 15 - "fixes.py"
Cohesion: 0.12
Nodes (23): _confirmed(), _deductions(), group(), is_open(), _issue(), _key(), remaining(), security_score() (+15 more)

### Community 16 - "Assets.tsx"
Cohesion: 0.12
Nodes (31): CommandPalette(), Kbd(), Result, useCurrentFindings(), groupOf(), band(), facetCounts(), timeAgo() (+23 more)

### Community 17 - "record"
Cohesion: 0.06
Nodes (38): AIError, chat(), _pick_fallback_model(), _raise_for_status(), _texts(), validate_plan(), RemediationPlan, chat() (+30 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (35): detect_nuclei(), last_diagnostics(), nikto_output_formats(), nikto_script_in(), parse_nuclei_version(), perl_env(), cfg(), _checkout() (+27 more)

### Community 19 - "backend.ts"
Cohesion: 0.08
Nodes (37): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, downloadPdfExport() (+29 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "re"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (62): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+54 more)

### Community 23 - "ScanningView.tsx"
Cohesion: 0.13
Nodes (28): currentStep(), isFolderScanner(), jobDetail(), pipelineSteps(), SCANNER_ORDER, SCANNER_ROLE, Step, JobStatus (+20 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "Analyst.tsx"
Cohesion: 0.16
Nodes (27): Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), aiConfigured(), AiProviderName(), useAiProviderLabel() (+19 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.11
Nodes (25): _actor(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings(), put_security_settings() (+17 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (45): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), scan(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), test_scheduled_report_is_announced() (+37 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.09
Nodes (27): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+19 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (31): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+23 more)

### Community 30 - "discovery.py"
Cohesion: 0.12
Nodes (15): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+7 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (23): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+15 more)

### Community 32 - "nuclei.py"
Cohesion: 0.13
Nodes (23): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+15 more)

### Community 33 - "registry.py"
Cohesion: 0.07
Nodes (53): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+45 more)

### Community 34 - "intel.py"
Cohesion: 0.13
Nodes (17): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), mark_interrupted(), _parse_build_time(), parse_cvd_header() (+9 more)

### Community 35 - "utcnow"
Cohesion: 0.11
Nodes (20): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+12 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "ipaddress"
Cohesion: 0.16
Nodes (7): check_range(), policy(), prepare(), RangeError, RangeRefused, test_internal_range_needs_a_covering_lab_target(), test_public_range_needs_no_lab_listing_but_documentation_space_does()

### Community 38 - "AssetSkyline.tsx"
Cohesion: 0.09
Nodes (31): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+23 more)

### Community 39 - "scans.py"
Cohesion: 0.07
Nodes (23): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan(), create_session(), _job_spec() (+15 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.11
Nodes (20): _actor(), get_settings(), put_settings(), test(), _body(), deliver(), DeliveryError, _file() (+12 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "coverage.ts"
Cohesion: 0.17
Nodes (14): COVERAGE_STATE, Fix, fixAll(), fixFor(), missing(), PRESET_KEYS, presetFrom(), scanLink() (+6 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.11
Nodes (25): cancel_sweep(), ReconHost, ReconSweep, utcnow(), cancel(), create(), current_view(), discovered() (+17 more)

### Community 47 - "test_recon.py"
Cohesion: 0.12
Nodes (33): parse_cidr(), parse_options(), parse_xml(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+25 more)

### Community 48 - "Sidebar.tsx"
Cohesion: 0.07
Nodes (39): useActivity(), at(), EXTRA_NAV, NAV, NAV_ITEMS, NavGroup, navGroupFor(), NavItem (+31 more)

### Community 49 - "threading"
Cohesion: 0.09
Nodes (32): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+24 more)

### Community 50 - "ScanChamber.tsx"
Cohesion: 0.15
Nodes (26): byReported(), CARD, ChamberTarget, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+18 more)

### Community 51 - "generate.py"
Cohesion: 0.13
Nodes (13): _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id(), to_html() (+5 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (28): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, electron, playwright-core, dir, errors (+20 more)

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
Cohesion: 0.11
Nodes (24): check(), _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve() (+16 more)

### Community 58 - "ops/service.py"
Cohesion: 0.11
Nodes (21): get_status(), ToolHealthCheck, freshclam_for(), _dir_status(), effective_state(), environment(), is_running(), latest() (+13 more)

### Community 59 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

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
Cohesion: 0.12
Nodes (24): clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent(), epssRank(), Factor (+16 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "adapter.ts"
Cohesion: 0.11
Nodes (22): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), DEMO_AREAS, demoCounts (+14 more)

### Community 68 - "test_epss.py"
Cohesion: 0.08
Nodes (32): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+24 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.07
Nodes (34): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), analyze_finding(), AIAnalysis, FakeResponse, test_a_malformed_response_is_re_asked_once() (+26 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (11): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+3 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.12
Nodes (14): choices(), render(), is_due(), latest_slot(), newest_scan(), next_slot(), output_dir(), run() (+6 more)

### Community 73 - "ReportSchedule"
Cohesion: 0.23
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 74 - "options.py"
Cohesion: 0.18
Nodes (10): download_report(), _format(), generate_report(), _path(), report_exported(), apply(), _flag(), OptionError (+2 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "format.ts"
Cohesion: 0.09
Nodes (38): isFinishedScan(), useReportSchedules(), useScanFindings(), DemoNote(), SecurityScore(), TONE, ACCENT_HEX, AI_HEX (+30 more)

### Community 77 - "test_scan_schedules.py"
Cohesion: 0.24
Nodes (19): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+11 more)

### Community 78 - "tools.py"
Cohesion: 0.17
Nodes (7): tools_health(), _upsert_tool_status(), ToolStatus, get(), status(), detect_all(), detect_tool()

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.14
Nodes (12): vite@^8.4.6, vite, api(), errors, failed, HOME, OUT, realErrors (+4 more)

### Community 81 - "cn"
Cohesion: 0.06
Nodes (73): useFindingRemediation(), ScanPipeline(), STATE_STYLE, StateIcon(), Icon(), NODE, SAY, StageTrack() (+65 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.09
Nodes (42): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+34 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "_iso"
Cohesion: 0.21
Nodes (3): _duration(), _iso(), _json_list()

### Community 85 - "main.ts"
Cohesion: 0.11
Nodes (23): BackendStatus, backendStatus(), isAllowedCall(), maxBodyFor(), onBackendStatus(), queryAllowed(), REPORT_FORMATS, ReportFormat (+15 more)

### Community 86 - "threading"
Cohesion: 0.20
Nodes (7): Config, _vista_home(), configure_logging(), start_monitor(), main(), pick_free_port(), resolve_static_folder()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.08
Nodes (22): ProcessResult, invalidate(), start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+14 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.05
Nodes (67): react-router-dom, QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), useAdaptivePoll(), useAnalysis(), useCoverage() (+59 more)

### Community 90 - "security.py"
Cohesion: 0.15
Nodes (10): create_app(), handle_404(), serve_spa(), _serve_spa(), active_keys(), require_api_token(), token_is_valid(), register_socket_events() (+2 more)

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
Cohesion: 0.07
Nodes (42): canonical(), check(), FolderMissing, FolderRefused, FolderTarget, _key(), _network(), same() (+34 more)

### Community 95 - "Redactor"
Cohesion: 0.16
Nodes (7): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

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

### Community 101 - "test_report_schedules.py"
Cohesion: 0.25
Nodes (13): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+5 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "models.py"
Cohesion: 0.08
Nodes (17): build_component_report(), summary(), Scan, alert_message(), compute(), logins_used(), new_by_severity(), previous_scan() (+9 more)

### Community 105 - "test_logins.py"
Cohesion: 0.05
Nodes (32): recover_interrupted(), allowed(), check(), clean_leftovers(), for_target(), get(), LoginError, _names() (+24 more)

### Community 111 - "builder.py"
Cohesion: 0.11
Nodes (13): sentences(), build(), _cell(), _count(), _coverage(), _cvss_band(), executive_summary(), timeline() (+5 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.11
Nodes (27): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+19 more)

### Community 113 - "SurfaceStack.tsx"
Cohesion: 0.19
Nodes (12): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+4 more)

### Community 114 - "Login"
Cohesion: 0.08
Nodes (14): on_stderr(), Login, error_warning(), last_stats(), parse_stats(), build_command(), free_port(), process_env() (+6 more)

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.08
Nodes (30): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+22 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.12
Nodes (18): available_models(), ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info() (+10 more)

### Community 117 - "test_discovery.py"
Cohesion: 0.13
Nodes (12): jobs_findings(), _serve(), _Site, test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(), test_oversized_responses_are_skipped() (+4 more)

### Community 118 - "mock/recon.ts"
Cohesion: 0.10
Nodes (25): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+17 more)

### Community 119 - "os"
Cohesion: 0.12
Nodes (27): _run_verification(), database_info(), Diagnosis, Finding, ScanJob, remove_file(), write_nuclei_file(), run_tool() (+19 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "ops/service.py"
Cohesion: 0.17
Nodes (17): verify_finding(), _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs() (+9 more)

### Community 122 - "Severity"
Cohesion: 0.16
Nodes (16): ASSET_HEX, AssetSlice, DonutTooltip(), SeverityDonut(), SeveritySlice, Severity, LogLine, ActiveDot() (+8 more)

### Community 123 - "findings.ts"
Cohesion: 0.15
Nodes (17): ScanPreset, compare(), cvssOf(), emptyFilter(), FindingFilter, FindingState, haystack(), matches() (+9 more)

### Community 124 - "query.ts"
Cohesion: 0.12
Nodes (17): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR, THEME_KEY, onModeChange(), EMPTY (+9 more)

### Community 125 - "Asset"
Cohesion: 0.08
Nodes (23): list_events(), _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details() (+15 more)

### Community 126 - "Finding"
Cohesion: 0.14
Nodes (32): AttackPath, Condition, findAttackPaths(), meets(), PathStep, Rule, RULES, shows() (+24 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "_execute"
Cohesion: 0.05
Nodes (33): cancel_job(), cancel_scan(), generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute(), _finalize() (+25 more)

### Community 129 - "test_assets.py"
Cohesion: 0.24
Nodes (6): _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_owner_and_os_are_stored_and_edited()

### Community 130 - "The pipeline in code"
Cohesion: 0.33
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.07
Nodes (13): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+5 more)

### Community 132 - "test_analysis.py"
Cohesion: 0.31
Nodes (7): report(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply(), test_reports_name_the_paths_and_the_first_fixes(), test_the_backend_gives_the_shared_answers()

### Community 133 - "test_scan_delta.py"
Cohesion: 0.39
Nodes (5): _scan(), test_delta_classifies_new_fixed_and_unchanged(), test_delta_ignores_unfinished_scans_as_baseline(), test_delta_is_baseline_when_no_previous_scan(), test_delta_uses_the_most_recent_finished_scan_as_baseline()

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "zap.py"
Cohesion: 0.06
Nodes (40): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), parse_report(), Progress (+32 more)

### Community 138 - "PriorityWheel.tsx"
Cohesion: 0.39
Nodes (8): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `threading`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.355) - this node is a cross-community bridge._
- **Should `harness.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05438184663536776 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `cn`, `Scans.tsx`, `intel.py`?**
  _High betweenness centrality (0.355) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11375661375661375 - nodes in this community are weakly interconnected._
- **Why does `start_kev_update()` connect `threading` to `ops/service.py`, `intel.py`, `threading`?**
  _High betweenness centrality (0.178) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.050239234449760764 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._