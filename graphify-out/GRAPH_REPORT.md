# Graph Report - VISTA_Core_Model_Final  (2026-12-28)

## Corpus Check
- 358 files · ~335,621 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 4456 nodes · 12828 edges · 180 communities (149 shown, 31 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 450 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3b863bc3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- Vulnerabilities.tsx
- Recon.tsx
- Event
- test_coverage.py
- process.py
- nuclei.py
- test_soft404.py
- Remediation.tsx
- VISTA — Security model
- steps
- console-logic.test.ts
- Dashboard.tsx
- with
- fixes.py
- cn
- record
- test_registry.py
- backend.ts
- test_report_gate.py
- analyze
- types.ts
- nim_client.py
- useSession
- post
- targets.py
- wait_for_scan
- test_nuclei.py
- adapter.ts
- jobs.py
- App.tsx
- nuclei.py
- test_pdf_scanner.py
- intel.py
- test_vaoc.py
- test_testssl.py
- test_reports.py
- ServiceOrbit.tsx
- test_scan_schedules.py
- VISTA UI Specification — 14 approved references
- notify.py
- Activity.tsx
- test_verification.py
- coverage.ts
- folders.py
- ops/service.py
- test_recon.py
- opinions.ts
- threading
- ScanningView.tsx
- generate.py
- build
- ui-ai-shots.mjs
- ai/service.py
- package.json
- test_correlate.py
- mock/recon.ts
- ReportSchedule
- scheduling.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- adapter.ts
- ThreatGlobe.tsx
- journey.mjs
- test_coverage_alerts.py
- test_epss.py
- scripts
- json
- test_notify.py
- pdf.py
- app/__init__.py
- test_coverage.py
- compilerOptions
- test_report_schedules.py
- api/recon.py
- test_discovery.py
- Test results (actual, this session)
- vaoc.mjs
- priority.ts
- AnalysisViews.tsx
- PDF Security Scanner — Implementation & Test Report
- Simulator.tsx
- ref_node_fs
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- VISTA UI reference implementation — final report
- ops/verify.py
- Scans.tsx
- write
- migrations.py
- VISTA — Environment Report
- query.ts
- test_trivy.py
- Redactor
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- ui-ai-shots.mjs
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- Scan
- scanning/verify.py
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- builder.py
- scanning/schedules.py
- surface.ts
- parse_stats
- test_cvss_activity.py
- ai/settings.py
- VISTA — Frontend Integration Map
- peek
- pdf.py
- build_command
- ErrorBoundary
- registry.py
- test_eval_harness.py
- models.py
- Finding
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- ScanSchedule
- The pipeline in code
- simulate.ts
- test_kev.py
- parse_target
- re
- coverage_warning
- zap.py
- AssetGalaxy.tsx
- fetch
- fetch
- VISTA-Review-Runbook.md
- VistaRequest
- time
- ReasoningLayers.tsx
- make-cases.ts
- Badge.tsx
- scanners.py
- test_analysis.py
- start_template_update
- options.py
- VISTA — Setup, configuration and troubleshooting
- findings.ts
- surface.ts
- VISTA
- VISTA — Backend API
- AttackScenario.tsx
- CiaTriangleGauge.tsx
- put_scanner_settings
- TrivyOptions
- AssetCity.tsx
- unresponsive_hosts
- log_tail
- test_unterminated_objects_parse_in_linear_time

## God Nodes (most connected - your core abstractions)
1. `cn()` - 191 edges
2. `wait_for_scan()` - 89 edges
3. `start_scan()` - 87 edges
4. `react` - 86 edges
5. `Scan` - 80 edges
6. `useSession()` - 76 edges
7. `Button` - 69 edges
8. `_execute()` - 67 edges
9. `Finding` - 66 edges
10. `SkeletonRows()` - 62 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)` --references--> `timeline()`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/reporting/builder.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/assets.py -> backend/app/scanning/folders.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/logins.py -> backend/app/scanning/logins.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/notifications.py -> backend/app/notify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`

## Communities (180 total, 31 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.09
Nodes (52): CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside(), nearestTurn() (+44 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.10
Nodes (11): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), local_setup_run(), local_status() (+3 more)

### Community 2 - "Vulnerabilities.tsx"
Cohesion: 0.04
Nodes (97): react-router-dom, recharts, DemoNote(), arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC (+89 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.14
Nodes (27): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), isDbPort(), isWebPort() (+19 more)

### Community 4 - "Event"
Cohesion: 0.07
Nodes (19): _texts(), validate_plan(), list_events(), Event, test_full_settings_form_saves_and_is_used(), finding(), no_verification_thread(), plan() (+11 more)

### Community 5 - "test_coverage.py"
Cohesion: 0.10
Nodes (26): list_coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), evaluate(), for_assets() (+18 more)

### Community 6 - "process.py"
Cohesion: 0.06
Nodes (28): tools_health(), _upsert_tool_status(), ToolStatus, active_keys(), cancel(), forget(), kill_all(), kill_tree() (+20 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.10
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "Remediation.tsx"
Cohesion: 0.11
Nodes (38): useAnalysis(), useFinding(), useFindingRemediation(), cveUrl(), cweUrl(), Field(), VulnerabilityDetails(), facetCounts() (+30 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "console-logic.test.ts"
Cohesion: 0.11
Nodes (21): SCORE_WEIGHT, { defaults, cases }, Call, calls, reply, cookie, f(), pick() (+13 more)

### Community 13 - "Dashboard.tsx"
Cohesion: 0.12
Nodes (47): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, isActiveScan(), isFinishedScan(), useActivity(), useAdaptivePoll(), useAssets() (+39 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.14
Nodes (21): _confirmed(), _deductions(), group(), is_open(), _issue(), _key(), remaining(), security_score() (+13 more)

### Community 16 - "cn"
Cohesion: 0.04
Nodes (91): framer-motion, lucide-react, react, react-dom, Assistant(), Message, RobotFace(), SUGGESTIONS (+83 more)

### Community 17 - "record"
Cohesion: 0.12
Nodes (19): propose_remediation(), approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations() (+11 more)

### Community 18 - "test_registry.py"
Cohesion: 0.06
Nodes (41): detect_nikto(), detect_nuclei(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nuclei_version() (+33 more)

### Community 19 - "backend.ts"
Cohesion: 0.06
Nodes (48): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+40 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.13
Nodes (23): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+15 more)

### Community 21 - "analyze"
Cohesion: 0.11
Nodes (22): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+14 more)

### Community 22 - "types.ts"
Cohesion: 0.05
Nodes (59): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS (+51 more)

### Community 23 - "nim_client.py"
Cohesion: 0.08
Nodes (26): AIError, available_models(), chat(), ensure_available(), _pick_fallback_model(), _raise_for_status(), _unreachable(), analyze_finding() (+18 more)

### Community 24 - "useSession"
Cohesion: 0.07
Nodes (121): useDatabase(), useSecuritySettings(), useSession(), groupOf(), band(), RingGauge(), HealthOrb(), StatusIndicator() (+113 more)

### Community 25 - "post"
Cohesion: 0.16
Nodes (17): _actor(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status(), _limit() (+9 more)

### Community 26 - "targets.py"
Cohesion: 0.07
Nodes (23): _asset_lookup(), get_scan(), list_scans(), scan_coverage(), scan_delta(), start_scan(), create_session(), run_tool() (+15 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.05
Nodes (52): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored() (+44 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.07
Nodes (33): dedupe(), build_command(), _dict(), NucleiOptions, OptionError, parse_line(), parse_options(), parse_output() (+25 more)

### Community 29 - "adapter.ts"
Cohesion: 0.08
Nodes (31): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+23 more)

### Community 30 - "jobs.py"
Cohesion: 0.06
Nodes (29): cancel_job(), cancel_scan(), after_scan(), generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _execute() (+21 more)

### Community 31 - "App.tsx"
Cohesion: 0.08
Nodes (37): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+29 more)

### Community 32 - "nuclei.py"
Cohesion: 0.18
Nodes (16): as_list(), as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), ParsedFinding (+8 more)

### Community 33 - "test_pdf_scanner.py"
Cohesion: 0.15
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_csv_export_neutralizes_formulas(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete() (+12 more)

### Community 34 - "intel.py"
Cohesion: 0.11
Nodes (21): IntelUpdate, fetch(), clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), _parse_build_time() (+13 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.09
Nodes (26): detections(), matching(), parse(), _ps_date(), is_running(), verify(), fake_detect(), fake_result() (+18 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.10
Nodes (23): build_command(), OptionError, parse_json(), parse_options(), TestsslOptions, _scan(), test_bad_json_raises_value_error(), test_command_runs_the_script_through_bash_with_a_json_file() (+15 more)

### Community 37 - "test_reports.py"
Cohesion: 0.15
Nodes (20): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), test_redacted_evidence_never_leaves_and_the_reply_is_restored(), test_redaction_is_off_by_default(), generate(), generate_with() (+12 more)

### Community 38 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (19): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+11 more)

### Community 39 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "notify.py"
Cohesion: 0.12
Nodes (20): blind_spots(), _body(), deliver(), DeliveryError, _file(), load(), new_findings(), public_view() (+12 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.12
Nodes (33): ACTIVITY_POLL_MS, ActivityTimeline(), eventLink(), KIND_ICON, tone(), buildChains(), CausalityGraph(), Chain (+25 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "coverage.ts"
Cohesion: 0.13
Nodes (18): COULD_HIDE, fixAll(), fixFor(), missing(), PRESET_KEYS, presetFrom(), scanLink(), ScanPreset (+10 more)

### Community 45 - "folders.py"
Cohesion: 0.18
Nodes (12): canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), _protected(), same() (+4 more)

### Community 46 - "ops/service.py"
Cohesion: 0.09
Nodes (22): _paths(), _titles(), BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings() (+14 more)

### Community 47 - "test_recon.py"
Cohesion: 0.10
Nodes (36): parse_options(), parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml(), nmap_xml() (+28 more)

### Community 48 - "opinions.ts"
Cohesion: 0.25
Nodes (10): band(), Difference, differences(), EngineInfo, AIConfig, AIEngineId, Analysis, Opinions() (+2 more)

### Community 49 - "threading"
Cohesion: 0.17
Nodes (15): home(), invalidate(), _load(), lookup(), matches(), parse(), path(), status() (+7 more)

### Community 50 - "ScanningView.tsx"
Cohesion: 0.09
Nodes (53): byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText(), findingTag() (+45 more)

### Community 51 - "generate.py"
Cohesion: 0.13
Nodes (14): to_json(), _e(), fix_score(), fixes_footer(), _kv(), path_findings(), path_place(), _rule_id() (+6 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.06
Nodes (26): playwright-core@^1.63.0, vite@^8.4.6, playwright-core, vite, dir, errors, failed, fixtures (+18 more)

### Community 54 - "ai/service.py"
Cohesion: 0.15
Nodes (8): Analysis, BadModelOutput, extract_json(), parse(), RemediationPlan, Step, _Strict, _string_list()

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (55): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+47 more)

### Community 56 - "test_correlate.py"
Cohesion: 0.20
Nodes (10): apply(), group(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate(), test_applying_twice_changes_nothing() (+2 more)

### Community 57 - "mock/recon.ts"
Cohesion: 0.11
Nodes (23): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+15 more)

### Community 58 - "ReportSchedule"
Cohesion: 0.13
Nodes (19): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+11 more)

### Community 59 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.11
Nodes (17): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept) (+9 more)

### Community 63 - "test_security.py"
Cohesion: 0.15
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 64 - "adapter.ts"
Cohesion: 0.12
Nodes (20): readLocal(), readSessionOperator(), SessionProvider(), writeLocal(), activity, aiUnavailable(), DEMO_AREAS, demoCounts (+12 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "test_coverage_alerts.py"
Cohesion: 0.31
Nodes (17): CoverageSeen, asset(), check(), scanned(), test_a_first_scan_is_progress_not_a_gap(), test_a_folder_path_never_leaves(), test_a_new_web_server_nobody_tested(), test_a_removed_asset_is_forgotten_and_damage_is_survived() (+9 more)

### Community 68 - "test_epss.py"
Cohesion: 0.18
Nodes (17): _decompress(), parse(), status(), _nuclei_cve_line(), sample_bytes(), test_api_epss_status_update_and_history(), test_api_epss_update_conflicts_while_running(), test_findings_carry_their_best_epss_score() (+9 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (29): FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation() (+21 more)

### Community 71 - "test_notify.py"
Cohesion: 0.15
Nodes (11): _event(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error(), test_failure_is_reported_without_the_url() (+3 more)

### Community 72 - "pdf.py"
Cohesion: 0.16
Nodes (10): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+2 more)

### Community 73 - "app/__init__.py"
Cohesion: 0.05
Nodes (25): Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa(), configure_logging(), start() (+17 more)

### Community 74 - "test_coverage.py"
Cohesion: 0.16
Nodes (29): area(), job(), nmap(), report(), test_a_clean_recent_scan_is_checked(), test_a_failed_or_stale_scan_does_not_count_for_a_port(), test_a_narrower_rescan_does_not_hide_a_fuller_recent_one(), test_a_newer_failure_does_not_erase_an_older_result_but_is_said() (+21 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_report_schedules.py"
Cohesion: 0.24
Nodes (13): latest_slot(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due() (+5 more)

### Community 77 - "api/recon.py"
Cohesion: 0.12
Nodes (13): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+5 more)

### Community 78 - "test_discovery.py"
Cohesion: 0.13
Nodes (12): jobs_findings(), _serve(), _Site, test_default_ports_are_one_origin(), test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(), test_oversized_responses_are_skipped() (+4 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "priority.ts"
Cohesion: 0.18
Nodes (16): ChamberTarget, toRows(), clamp(), currentFindings(), ENVIRONMENT_DELTA, EPSS_ELEVATED, EPSS_HIGH, epssPercent() (+8 more)

### Community 82 - "AnalysisViews.tsx"
Cohesion: 0.27
Nodes (16): firstWords(), scenarioSteps(), formatClock(), evidenceOf(), Facts(), FindingTitle(), ImpactRings(), impactRows() (+8 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "Simulator.tsx"
Cohesion: 0.21
Nodes (17): pathChanges(), Tier, Outcome, TIERS, FixRow(), gained(), Part(), PathRow() (+9 more)

### Community 85 - "ref_node_fs"
Cohesion: 0.23
Nodes (11): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+3 more)

### Community 86 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.18
Nodes (10): Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), HUD framing extended to the remaining pages, Known limitations of this increment, Next highest-priority task, Priority 6 scoping decision, Regression checks (nothing from earlier sessions was redone), Scope this session (+2 more)

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "ops/verify.py"
Cohesion: 0.15
Nodes (18): SelfTestServer, _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail(), _verify_clamav() (+10 more)

### Community 89 - "Scans.tsx"
Cohesion: 0.04
Nodes (73): useCoverage(), useNotificationSettings(), useScanCoverage(), useScanDelta(), useSiteLogins(), CommandConsole(), ScanPipeline(), STATE_STYLE (+65 more)

### Community 90 - "write"
Cohesion: 0.17
Nodes (10): best(), _connect(), home(), path(), scores(), write(), clean_epss(), test_a_bad_payload_leaves_the_stored_scores_untouched() (+2 more)

### Community 91 - "migrations.py"
Cohesion: 0.20
Nodes (12): _add_columns(), _columns(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress(), _v5_remediation_edits() (+4 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "query.ts"
Cohesion: 0.11
Nodes (19): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, SAMPLE_OPERATOR, THEME_KEY, onModeChange(), Bridge (+11 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.11
Nodes (27): parse_report(), report(), _scan(), _submit(), test_a_folder_scan_can_be_scheduled(), test_a_missing_folder_is_reported(), test_a_project_with_nothing_to_read_is_flagged_not_called_clean(), test_an_unauthorized_folder_is_not_scanned() (+19 more)

### Community 95 - "Redactor"
Cohesion: 0.19
Nodes (6): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone(), test_redaction_covers_folder_paths()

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

### Community 101 - "ui-ai-shots.mjs"
Cohesion: 0.12
Nodes (14): api, VistaBridge, electron@^45.8.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 102 - "localAi.ts"
Cohesion: 0.14
Nodes (21): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), maxBodyFor(), timeoutFor(), AiSetupProgress, alreadyUsable() (+13 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "Scan"
Cohesion: 0.06
Nodes (24): _known_hosts(), build_component_report(), summary(), Scan, alert_message(), compute(), logins_used(), new_by_severity() (+16 more)

### Community 105 - "scanning/verify.py"
Cohesion: 0.09
Nodes (34): begin_verification(), _run_verification(), verify_finding(), Diagnosis, Finding, ScanJob, remove_file(), write_nuclei_file() (+26 more)

### Community 111 - "builder.py"
Cohesion: 0.16
Nodes (8): sentences(), build(), _count(), _coverage(), _cvss_band(), executive_summary(), timeline(), sentence()

### Community 112 - "scanning/schedules.py"
Cohesion: 0.19
Nodes (12): asset_lookup(), ConfirmationRequired, due_action(), _finish(), latest_slot(), _pause(), permission_problem(), record_missed() (+4 more)

### Community 113 - "surface.ts"
Cohesion: 0.18
Nodes (13): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+5 more)

### Community 114 - "parse_stats"
Cohesion: 0.29
Nodes (5): error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "test_cvss_activity.py"
Cohesion: 0.10
Nodes (22): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+14 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.11
Nodes (17): _env_defaults(), for_engine(), key_status(), load(), _number(), public_view(), save(), _settings_file() (+9 more)

### Community 118 - "VISTA — Frontend Integration Map"
Cohesion: 0.40
Nodes (4): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), VISTA — Frontend Integration Map

### Community 120 - "pdf.py"
Cohesion: 0.19
Nodes (8): _clean(), ImportError_, parse_csv(), parse_nmap(), plan(), _cell(), to_csv(), test_csv_report_escapes_formulas_and_marks_missing_cvss()

### Community 121 - "build_command"
Cohesion: 0.33
Nodes (4): build_command(), free_port(), test_command_runs_the_jar_with_java_never_a_batch_file(), test_each_zap_gets_its_own_free_port()

### Community 123 - "registry.py"
Cohesion: 0.07
Nodes (46): bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax() (+38 more)

### Community 124 - "test_eval_harness.py"
Cohesion: 0.08
Nodes (28): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+20 more)

### Community 125 - "models.py"
Cohesion: 0.05
Nodes (53): cancel_sweep(), create_range(), get_range(), get_sweep(), _lab(), list_ranges(), list_sweeps(), _range_dict() (+45 more)

### Community 126 - "Finding"
Cohesion: 0.14
Nodes (20): AttackPath, bestSingleFix(), Condition, meets(), PathStep, Rule, RULES, shows() (+12 more)

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.13
Nodes (16): AIAnalysis, _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up(), test_an_engine_that_is_off_is_refused() (+8 more)

### Community 129 - "ScanSchedule"
Cohesion: 0.20
Nodes (13): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+5 more)

### Community 130 - "The pipeline in code"
Cohesion: 0.29
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 131 - "simulate.ts"
Cohesion: 0.35
Nodes (15): findAttackPaths(), bestNext(), compare(), deductions(), fixesToClear(), fixKey(), groupFixes(), isOpen() (+7 more)

### Community 132 - "test_kev.py"
Cohesion: 0.26
Nodes (12): is_running(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape(), test_report_includes_kev_summary_and_mentions_it_in_the_executive_summary() (+4 more)

### Community 133 - "parse_target"
Cohesion: 0.07
Nodes (34): check(), FolderTarget, _job_spec(), prepare(), SubmissionError, check_destination(), DestinationRefused, _internal() (+26 more)

### Community 135 - "re"
Cohesion: 0.04
Nodes (34): list_logins(), discover(), Discovery, _get(), _NoRedirect, nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text() (+26 more)

### Community 136 - "coverage_warning"
Cohesion: 0.29
Nodes (7): coverage_warning(), _declares_packages(), Report, unchecked_files(), _unread_warning(), test_dependency_lists_trivy_passed_over_are_named(), test_left_out_development_packages_are_mentioned()

### Community 137 - "zap.py"
Cohesion: 0.06
Nodes (38): ajax_job(), build_plan(), OptionError, origin(), outside(), parse_options(), parse_report(), Progress (+30 more)

### Community 138 - "AssetGalaxy.tsx"
Cohesion: 0.11
Nodes (24): Anchor, ANCHORS, ANCHORS_COMPACT, AssetGalaxy(), colorOf(), GalaxyGroup, geometry(), ROLE_GROUP (+16 more)

### Community 140 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 143 - "time"
Cohesion: 0.15
Nodes (12): get_scanner(), _with_diagnostics(), monitor_once(), repair(), detect(), get(), invalidate(), last_diagnostics() (+4 more)

### Community 144 - "ReasoningLayers.tsx"
Cohesion: 0.26
Nodes (10): EvidenceItem, geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01() (+2 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (8): cases, CWES, { id: _id, ...defaults }, one(), paths, pick(), some(), TAGS

### Community 148 - "Badge.tsx"
Cohesion: 0.14
Nodes (13): CvssSource, JobStatus, RemediationOutcome, ScanStatus, JOB_STATUS, OUTCOME, SCAN_STATUS, SEVERITY_CLASS (+5 more)

### Community 149 - "scanners.py"
Cohesion: 0.16
Nodes (13): database_info(), get_scanner_settings(), get_security_settings(), list_scanners(), logs(), redact(), _quarantine_folders(), _file() (+5 more)

### Community 150 - "test_analysis.py"
Cohesion: 0.22
Nodes (8): report(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_a_running_scan_is_not_judged(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply(), test_reports_name_the_paths_and_the_first_fixes(), test_the_backend_gives_the_shared_answers()

### Community 151 - "start_template_update"
Cohesion: 0.10
Nodes (20): update_templates(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates() (+12 more)

### Community 152 - "options.py"
Cohesion: 0.14
Nodes (12): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render(), apply() (+4 more)

### Community 153 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 154 - "findings.ts"
Cohesion: 0.22
Nodes (12): compare(), cvssOf(), emptyFilter(), FindingState, haystack(), matches(), Row, SortKey (+4 more)

### Community 155 - "surface.ts"
Cohesion: 0.21
Nodes (12): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+4 more)

### Community 156 - "VISTA"
Cohesion: 0.25
Nodes (8): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart

### Community 157 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 158 - "AttackScenario.tsx"
Cohesion: 0.53
Nodes (5): AttackScenario(), ScenarioStep, smooth(), wrap(), yAt()

### Community 160 - "CiaTriangleGauge.tsx"
Cohesion: 0.25
Nodes (8): AXES, CiaTriangleGauge(), CiaValues, parseCiaFromVector(), point(), V2_SCALE, V3_SCALE, VB

### Community 173 - "put_scanner_settings"
Cohesion: 0.23
Nodes (8): _actor(), put_scanner_settings(), put_security_settings(), run_diagnostics(), _int(), SettingsError, validate_defaults(), test_lab_target_settings_are_validated()

### Community 174 - "TrivyOptions"
Cohesion: 0.22
Nodes (7): build_command(), OptionError, parse_options(), process_env(), TrivyOptions, test_command_and_environment(), test_invalid_options_are_rejected()

### Community 176 - "AssetCity.tsx"
Cohesion: 0.39
Nodes (7): AssetCity(), iso(), Placed, Plate, pts(), AssetModel, shade()

## Knowledge Gaps
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `useSession`, `VISTA PHOENIX — Session 3 Report (2026-11-25)`?**
  _High betweenness centrality (0.368) - this node is a cross-community bridge._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08709273182957393 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `intel.py`, `Dashboard.tsx`?**
  _High betweenness centrality (0.368) - this node is a cross-community bridge._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10098522167487685 - nodes in this community are weakly interconnected._
- **Why does `start_kev_update()` connect `intel.py` to `post`, `test_kev.py`, `process.py`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Should `Vulnerabilities.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04407979407979408 - nodes in this community are weakly interconnected._
- **Should `Recon.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14039408866995073 - nodes in this community are weakly interconnected._