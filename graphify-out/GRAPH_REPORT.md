# Graph Report - VISTA_Core_Model_Final  (2026-12-26)

## Corpus Check
- 329 files · ~310,328 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4142 nodes · 11887 edges · 148 communities (137 shown, 11 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 418 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b5b3f3aa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- session.tsx
- Recon.tsx
- Activity.tsx
- test_coverage.py
- time
- nuclei.py
- test_soft404.py
- Assets.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Button
- with
- harness.py
- nim_client.py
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
- app/__init__.py
- test_verification.py
- coverage.ts
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- scanning/recon.py
- test_recon.py
- Analyst.tsx
- test_kev.py
- LaunchScan.tsx
- generate.py
- build
- ui-ai-shots.mjs
- test_reports.py
- package.json
- test_correlate.py
- parse_target
- folders.py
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
- Analyst.tsx
- Redactor
- compilerOptions
- test_eval_harness.py
- SurfaceStack.tsx
- tools.py
- Test results (actual, this session)
- vaoc.mjs
- cn
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- Asset
- main.ts
- utcnow
- VISTA UI reference implementation — final report
- start_template_update
- Scans.tsx
- security.py
- test_kev.py
- VISTA — Environment Report
- findings.py
- test_trivy.py
- scanning/settings.py
- scans.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- _job_spec
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- models.py
- test_logins.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- prepare
- _execute
- cvss.py
- ai/service.py
- ReasoningLayers.tsx
- lib/recon.ts
- os
- assets_import.py
- post
- VISTA — Setup, configuration and troubleshooting
- AssetCity.tsx
- query.ts
- _iso
- VISTA — Frontend Integration Map
- VISTA accuracy run 1: OWASP Juice Shop
- test_cvss_activity.py
- _Stage
- The pipeline in code
- conftest.py
- eval/run.py
- Analysis
- VISTA — Backend API
- CiaTriangleGauge.tsx
- VISTA
- build_plan
- sample_bytes
- RangeRefused
- build_command
- VISTA-Review-Runbook.md
- VistaRequest
- AttackScenario.tsx
- fetch

## God Nodes (most connected - your core abstractions)
1. `cn()` - 176 edges
2. `wait_for_scan()` - 86 edges
3. `start_scan()` - 84 edges
4. `react` - 83 edges
5. `Button` - 81 edges
6. `useSession()` - 76 edges
7. `SkeletonRows()` - 73 edges
8. `_execute()` - 66 edges
9. `Scan` - 66 edges
10. `Finding` - 62 edges

## Surprising Connections (you probably didn't know these)
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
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

## Communities (148 total, 11 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.18
Nodes (11): classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), test_classification_report_values(), test_confusion_matrix_counts(), test_confusion_matrix_ignores_unknown_labels() (+3 more)

### Community 1 - "local_setup.py"
Cohesion: 0.11
Nodes (9): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), test_model_family_matching(), test_ollama_status_never_raises_when_unreachable() (+1 more)

### Community 2 - "session.tsx"
Cohesion: 0.07
Nodes (45): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, CoveragePage, DashboardPage, BootScreen() (+37 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.15
Nodes (27): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), isDbPort() (+19 more)

### Community 4 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.06
Nodes (54): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), evaluate(), for_assets() (+46 more)

### Community 6 - "time"
Cohesion: 0.15
Nodes (16): active_keys(), get_cached(), set_cached(), alive(), run_py(), test_arguments_must_be_a_list_of_strings(), test_callback_errors_do_not_stop_reading(), test_cancel_from_another_thread() (+8 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (17): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+9 more)

### Community 9 - "Assets.tsx"
Cohesion: 0.05
Nodes (94): band(), DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW (+86 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.13
Nodes (19): ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind, portOf() (+11 more)

### Community 13 - "Button"
Cohesion: 0.06
Nodes (123): useDatabase(), useLogs(), useNotificationSettings(), useScannerSettings(), useScanSchedules(), useSecuritySettings(), useSession(), CommandConsole() (+115 more)

### Community 14 - "with"
Cohesion: 0.06
Nodes (35): defaults, name, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+27 more)

### Community 15 - "harness.py"
Cohesion: 0.17
Nodes (7): BadModelOutput, extract_json(), parse(), Step, _Strict, severity_band(), test_severity_bands()

### Community 16 - "nim_client.py"
Cohesion: 0.09
Nodes (18): AIError, available_models(), chat(), _known_hosts(), _pick_fallback_model(), _raise_for_status(), redactor_for(), clean_chat_messages() (+10 more)

### Community 17 - "record"
Cohesion: 0.08
Nodes (28): _texts(), validate_plan(), chat_system_prompt(), RemediationPlan, _call_structured(), chat(), propose_remediation(), workspace_summary() (+20 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (38): detect_nikto(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_perl_version(), perl_env() (+30 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.05
Nodes (53): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+45 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (58): modeListeners, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS, ChatReply (+50 more)

### Community 23 - "ScanningView.tsx"
Cohesion: 0.08
Nodes (54): byReported(), CARD, ChamberTarget, ENGINE_TONE, engineModels(), EngineState, engineStatusText(), findingTag() (+46 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.11
Nodes (20): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+12 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (31): assess(), version_of(), Diagnosis, generate_diagnosis(), _acquire(), _alert_new_findings(), cancel_job(), cancel_session() (+23 more)

### Community 26 - "scanning/settings.py"
Cohesion: 0.11
Nodes (13): list_logins(), _file(), _int(), _lab_target(), SettingsError, validate_defaults(), _write(), _allowed_by_lab() (+5 more)

### Community 27 - "start_scan"
Cohesion: 0.04
Nodes (64): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), scan(), test_a_failed_first_pass_skips_the_path_pass(), test_no_path_pass_when_the_operator_chose_other_categories(), test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(), _nuclei_cve_line() (+56 more)

### Community 28 - "re"
Cohesion: 0.09
Nodes (34): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+26 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (30): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+22 more)

### Community 30 - "test_discovery.py"
Cohesion: 0.07
Nodes (27): discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds() (+19 more)

### Community 31 - "ServiceOrbit.tsx"
Cohesion: 0.10
Nodes (21): 10. `Settings.jpeg` — Settings ("Service Orbit"), SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode() (+13 more)

### Community 32 - "build_command"
Cohesion: 0.10
Nodes (23): dedupe(), build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+15 more)

### Community 33 - "registry.py"
Cohesion: 0.07
Nodes (52): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+44 more)

### Community 34 - "intel.py"
Cohesion: 0.14
Nodes (17): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+9 more)

### Community 35 - "utcnow"
Cohesion: 0.08
Nodes (26): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+18 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.12
Nodes (21): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+13 more)

### Community 37 - "api/recon.py"
Cohesion: 0.15
Nodes (16): _apply_authorization(), get_asset(), list_assets(), set_authorization(), set_details(), _text(), create_range(), get_range() (+8 more)

### Community 38 - "AssetSkyline.tsx"
Cohesion: 0.11
Nodes (25): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), groupOf() (+17 more)

### Community 39 - "prepare"
Cohesion: 0.13
Nodes (13): FolderTarget, prepare(), API, Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design (+5 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.16
Nodes (16): _body(), deliver(), DeliveryError, _file(), load(), new_findings(), public_view(), report() (+8 more)

### Community 42 - "app/__init__.py"
Cohesion: 0.13
Nodes (11): list_events(), _actor(), get_settings(), put_settings(), test(), create_app(), handle_404(), serve_spa() (+3 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "coverage.ts"
Cohesion: 0.15
Nodes (16): COVERAGE_STATE, Fix, fixAll(), fixFor(), missing(), PRESET_KEYS, presetFrom(), scanLink() (+8 more)

### Community 45 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 46 - "scanning/recon.py"
Cohesion: 0.16
Nodes (20): cancel_sweep(), ReconSweep, cancel(), create(), current_view(), discovered(), _end(), excluded() (+12 more)

### Community 47 - "test_recon.py"
Cohesion: 0.22
Nodes (24): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+16 more)

### Community 48 - "Analyst.tsx"
Cohesion: 0.08
Nodes (34): Assistant(), RobotFace(), CommandPalette(), Kbd(), Result, at(), EXTRA_NAV, NAV (+26 more)

### Community 49 - "test_kev.py"
Cohesion: 0.17
Nodes (15): home(), invalidate(), _load(), lookup(), matches(), parse(), path(), status() (+7 more)

### Community 50 - "LaunchScan.tsx"
Cohesion: 0.10
Nodes (13): EngineModel, StartScanInput, ScanPreset, urlOnHost(), ScannerName, ScanOptions, ScheduleCadence, LaunchMode (+5 more)

### Community 51 - "generate.py"
Cohesion: 0.07
Nodes (21): download_report(), _format(), generate_report(), _path(), to_json(), _e(), _kv(), _rule_id() (+13 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.15
Nodes (21): analysis_messages(), finding_context(), remediation_messages(), analyze_finding(), test_redacted_evidence_never_leaves_and_the_reply_is_restored(), test_redaction_is_off_by_default(), generate(), generate_with() (+13 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "parse_target"
Cohesion: 0.27
Nodes (14): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+6 more)

### Community 58 - "folders.py"
Cohesion: 0.18
Nodes (13): create_asset(), canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), same() (+5 more)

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
Nodes (15): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+7 more)

### Community 63 - "test_security.py"
Cohesion: 0.15
Nodes (9): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_runner_refuses_an_unnormalized_target(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed() (+1 more)

### Community 64 - "VulnerabilityDetails.tsx"
Cohesion: 0.06
Nodes (65): useAnalysis(), useFinding(), useFindingRemediation(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), compare() (+57 more)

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
Cohesion: 0.10
Nodes (18): get_epss_status(), best(), _connect(), _decompress(), home(), parse(), path(), scores() (+10 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "test_ai.py"
Cohesion: 0.04
Nodes (42): AIAnalysis, Event, FakeResponse, test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_cvss_metric_guidance() (+34 more)

### Community 71 - "test_notify.py"
Cohesion: 0.16
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "reporting/schedules.py"
Cohesion: 0.09
Nodes (32): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+24 more)

### Community 73 - "Analyst.tsx"
Cohesion: 0.26
Nodes (17): AiProviderName(), inline(), RichText(), AnalystPage(), Briefing, Briefings(), BRIEFS, FindingAnalysis() (+9 more)

### Community 74 - "Redactor"
Cohesion: 0.19
Nodes (5): redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_eval_harness.py"
Cohesion: 0.18
Nodes (11): build_finding(), evaluate(), predicted_band(), _analysis(), test_build_finding_defaults_severity_to_info_when_unknown(), test_build_finding_withholds_label_and_encodes_lists(), test_evaluate_rejects_missing_or_bad_label(), test_evaluate_scores_against_a_fake_predictor() (+3 more)

### Community 77 - "SurfaceStack.tsx"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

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
Cohesion: 0.05
Nodes (83): framer-motion, lucide-react, react, react-dom, react-router-dom, Message, SUGGESTIONS, LEVEL_ICON (+75 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.22
Nodes (18): firstWords(), scenarioSteps(), parseCiaFromVector(), RingGauge(), Analysis, evidenceOf(), Facts(), FindingTitle() (+10 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Asset"
Cohesion: 0.19
Nodes (10): Asset, ReconHost, _asset(), test_bad_files_are_refused(), test_csv_import_registers_hosts_unauthorized_and_skips_existing(), test_csv_preview_changes_nothing(), test_details_reject_bad_input_and_never_touch_authorization(), test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap() (+2 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "utcnow"
Cohesion: 0.08
Nodes (27): get_status(), Config, configure_logging(), ToolHealthCheck, utcnow(), freshclam_for(), mark_interrupted(), _dir_status() (+19 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "start_template_update"
Cohesion: 0.07
Nodes (24): _now(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), fake_nmap() (+16 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.05
Nodes (80): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAiConfig() (+72 more)

### Community 90 - "security.py"
Cohesion: 0.20
Nodes (5): ensure_safe_argument(), require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 91 - "test_kev.py"
Cohesion: 0.26
Nodes (12): is_running(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape(), test_report_includes_kev_summary_and_mentions_it_in_the_executive_summary() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "findings.py"
Cohesion: 0.24
Nodes (9): BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query(), verify_finding() (+1 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.12
Nodes (25): project(), report(), _scan(), _submit(), test_a_folder_scan_can_be_scheduled(), test_a_missing_folder_is_reported(), test_a_project_with_nothing_to_read_is_flagged_not_called_clean(), test_an_unauthorized_folder_is_not_scanned() (+17 more)

### Community 95 - "scanning/settings.py"
Cohesion: 0.12
Nodes (22): _actor(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), put_scanner_settings() (+14 more)

### Community 96 - "scans.py"
Cohesion: 0.14
Nodes (11): _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan() (+3 more)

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

### Community 101 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "models.py"
Cohesion: 0.07
Nodes (23): build_component_report(), summary(), Scan, _uuid(), alert_message(), compute(), logins_used(), new_by_severity() (+15 more)

### Community 105 - "test_logins.py"
Cohesion: 0.04
Nodes (36): recover_interrupted(), allowed(), check(), clean_leftovers(), for_target(), get(), Login, LoginError (+28 more)

### Community 111 - "builder.py"
Cohesion: 0.15
Nodes (9): build(), _cell(), _count(), _coverage(), _cvss_band(), executive_summary(), timeline(), to_csv() (+1 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.05
Nodes (62): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+54 more)

### Community 113 - "prepare"
Cohesion: 0.17
Nodes (11): check_range(), parse_cidr(), parse_options(), policy(), prepare(), test_internal_range_needs_a_covering_lab_target(), test_parse_cidr_normalizes(), test_parse_cidr_rejects() (+3 more)

### Community 114 - "_execute"
Cohesion: 0.06
Nodes (23): _execute(), on_stderr(), FindingSink, ProgressRecorder, _temp_path(), error_warning(), last_stats(), parse_stats() (+15 more)

### Community 115 - "cvss.py"
Cohesion: 0.19
Nodes (9): base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), test_base_scores_match_reference(), test_invalid_vectors_are_rejected() (+1 more)

### Community 116 - "ai/service.py"
Cohesion: 0.12
Nodes (16): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+8 more)

### Community 117 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 118 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 119 - "os"
Cohesion: 0.12
Nodes (24): _run_verification(), Finding, ScanJob, remove_file(), write_nuclei_file(), build_command(), exposure_findings(), parse_ports() (+16 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "post"
Cohesion: 0.12
Nodes (19): import_assets(), check(), _actor(), get_environment(), get_history(), get_intel_history(), get_kev_status(), get_repairs() (+11 more)

### Community 122 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 123 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

### Community 124 - "query.ts"
Cohesion: 0.20
Nodes (10): EMPTY, entries, Entry, listeners, load(), notify(), peek(), QueryResult (+2 more)

### Community 125 - "_iso"
Cohesion: 0.15
Nodes (3): _duration(), _iso(), _json_list()

### Community 126 - "VISTA — Frontend Integration Map"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), The pipeline, stage by stage, VISTA — Frontend Integration Map

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_cvss_activity.py"
Cohesion: 0.15
Nodes (12): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_activity_filters_and_limits(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_upgrade_adds_remediation_edit_columns_and_keeps_rows() (+4 more)

### Community 129 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.09
Nodes (13): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+5 more)

### Community 132 - "eval/run.py"
Cohesion: 0.33
Nodes (4): model_predict(), load_dataset(), main(), run()

### Community 134 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 135 - "CiaTriangleGauge.tsx"
Cohesion: 0.29
Nodes (7): AXES, CiaTriangleGauge(), CiaValues, point(), V2_SCALE, V3_SCALE, VB

### Community 136 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 137 - "build_plan"
Cohesion: 0.10
Nodes (20): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), Progress, ZapOptions (+12 more)

### Community 138 - "sample_bytes"
Cohesion: 0.20
Nodes (11): fetch(), FetchError, start_epss_update(), worker(), sample_bytes(), test_api_epss_status_update_and_history(), test_api_epss_update_conflicts_while_running(), test_start_epss_update_records_success_and_failure() (+3 more)

### Community 140 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), free_port(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 144 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Button`?**
  _High betweenness centrality (0.380) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11375661375661375 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `VulnerabilityDetails.tsx`, `Scans.tsx`, `intel.py`, `Assets.tsx`?**
  _High betweenness centrality (0.380) - this node is a cross-community bridge._
- **Should `session.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06821480406386067 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `post`, `utcnow`, `utcnow`?**
  _High betweenness centrality (0.190) - this node is a cross-community bridge._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14532019704433496 - nodes in this community are weakly interconnected._
- **Should `Activity.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1471264367816092 - nodes in this community are weakly interconnected._