# Graph Report - VISTA_Core_Model_Final  (2026-12-25)

## Corpus Check
- 304 files · ~288,713 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 5, (none) 3, .lock 1)

## Summary
- 3629 nodes · 10494 edges · 151 communities (130 shown, 21 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 383 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `500a90bc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- classification_report
- local_setup.py
- Analyst.tsx
- test_nuclei.py
- record
- cn
- bridge.ts
- nuclei.py
- test_soft404.py
- TerrainView.tsx
- VISTA — Security model
- steps
- schemas.py
- Recon.tsx
- test_scan_schedules.py
- types.ts
- pdf_report.py
- nim_client.py
- re
- backend.ts
- test_report_gate.py
- test_pdf_scanner.py
- scheduling.py
- Assets.tsx
- ops/verify.py
- jobs.py
- test_remediation.py
- start_scan
- re
- adapter.ts
- discovery.py
- useSession
- cli.py
- ThreatGlobe.tsx
- intel.py
- test_vaoc.py
- prepare
- time
- scanning/recon.py
- ui-ai-shots.mjs
- VISTA UI Specification — 14 approved references
- adapter.ts
- Settings.tsx
- targets.py
- pdf-scanner.mjs
- ServiceOrbit.tsx
- record
- test_recon.py
- reports.py
- test_kev.py
- test_zap.py
- App.tsx
- build
- ui-ai-shots.mjs
- test_reports.py
- devDependencies
- soft404.py
- parse_target
- security.py
- Assets.tsx
- VISTA: References
- compilerOptions
- UI Reference Analysis
- normalize_target
- Asset
- Dashboard.tsx
- journey.mjs
- scanning/settings.py
- pdf.py
- scripts
- json
- _iso
- ReportSchedule
- Scheduled scans: design
- test_security.py
- compilerOptions
- priority.ts
- migrations.py
- AnalysisViews.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- ops.py
- PDF Security Scanner — Implementation & Test Report
- VISTA — Setup, configuration and troubleshooting
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- same_origin
- cn
- SurfaceStack.tsx
- PriorityWheel.tsx
- VISTA — Environment Report
- ReasoningLayers.tsx
- options.py
- test_epss.py
- registry.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- test_report_schedules.py
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- builder.py
- verify_finding
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- _Stage
- scanning/schedules.py
- assets_import.py
- parse_stats
- pytest
- _job_spec
- Event
- models.py
- app/__init__.py
- VISTA — Initial Architecture Audit
- cn
- nim_client.py
- VISTA accuracy run 1: OWASP Juice Shop
- nsis
- VISTA — Backend API
- The pipeline in code
- conftest.py
- test_api.py
- main.tsx
- VISTA
- RangeRefused
- FakeNmap
- build_plan
- formats.py
- allowScripts
- VISTA-Review-Runbook.md
- CatchAll
- author
- _Site
- NetworkField.tsx
- mock/recon.ts
- nikto_origin
- test_unterminated_objects_parse_in_linear_time

## God Nodes (most connected - your core abstractions)
1. `cn()` - 172 edges
2. `Button` - 84 edges
3. `react` - 79 edges
4. `SkeletonRows()` - 73 edges
5. `useSession()` - 72 edges
6. `start_scan()` - 65 edges
7. `wait_for_scan()` - 63 edges
8. `Scan` - 60 edges
9. `errorMessage()` - 54 edges
10. `invalidate()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- `The pipeline in code` --references--> `ParsedFinding`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/scanning/base.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/epss.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scan_schedules.py -> backend/app/scanning/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`

## Communities (151 total, 21 thin omitted)

### Community 0 - "classification_report"
Cohesion: 0.08
Nodes (28): severity_band(), build_finding(), evaluate(), model_predict(), predicted_band(), classification_report(), weighted(), confusion_matrix() (+20 more)

### Community 1 - "local_setup.py"
Cohesion: 0.07
Nodes (25): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), ensure_available(), api_key() (+17 more)

### Community 2 - "Analyst.tsx"
Cohesion: 0.06
Nodes (60): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, useAiConfig(), useFindings(), at() (+52 more)

### Community 3 - "test_nuclei.py"
Cohesion: 0.08
Nodes (30): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), unresponsive_hosts(), valid_tag(), test_nuclei_takes_a_list_instead_of_one_target() (+22 more)

### Community 4 - "record"
Cohesion: 0.09
Nodes (24): chat_system_prompt(), finding_context(), remediation_messages(), RemediationPlan, chat(), propose_remediation(), workspace_summary(), begin_verification() (+16 more)

### Community 5 - "cn"
Cohesion: 0.06
Nodes (89): HudFrame(), ASSET_HEX, AssetSlice, DonutTooltip(), SeveritySlice, SPECTRUM, ACCENT_HEX, AI_HEX (+81 more)

### Community 6 - "bridge.ts"
Cohesion: 0.10
Nodes (22): readLocal(), readSessionOperator(), SessionProvider(), SessionState, writeLocal(), TitleBar(), WindowButton(), analyzePdf() (+14 more)

### Community 7 - "nuclei.py"
Cohesion: 0.08
Nodes (27): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+19 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.28
Nodes (8): check(), Result, finding(), test_a_site_that_returns_404_for_unknown_paths_keeps_everything(), test_catch_all_hits_are_dropped_and_real_paths_kept(), test_only_the_targets_own_origin_is_fetched(), test_request_budget_keeps_the_rest_unchecked(), test_unreachable_target_keeps_every_finding()

### Community 9 - "TerrainView.tsx"
Cohesion: 0.13
Nodes (26): roleOf(), RingGauge(), ENVIRONMENT_WEIGHT, EXPOSURE_EXPLANATION, exposureScore(), tint(), SENSITIVE_PORTS, FindingPanel() (+18 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "schemas.py"
Cohesion: 0.15
Nodes (7): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list()

### Community 13 - "Recon.tsx"
Cohesion: 0.11
Nodes (37): useReconRange(), useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, assetFor(), Block (+29 more)

### Community 14 - "test_scan_schedules.py"
Cohesion: 0.26
Nodes (18): create(), events(), local(), row_of(), test_a_busy_scanner_skips_the_run_and_keeps_the_schedule(), test_a_changed_authorization_pauses_the_schedule(), test_a_due_schedule_starts_its_scan(), test_a_missed_slot_is_recorded_and_starts_nothing() (+10 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (56): modeListeners, StartScanInput, AIProviderInfo, AssetImportFormat, AssetImportResult, AssetImportRow, AssetOS, ChatReply (+48 more)

### Community 16 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 17 - "nim_client.py"
Cohesion: 0.09
Nodes (17): AIError, chat(), _pick_fallback_model(), _raise_for_status(), analysis_messages(), analyze_finding(), _call_structured(), clean_chat_messages() (+9 more)

### Community 18 - "re"
Cohesion: 0.11
Nodes (21): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+13 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (36): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS, FINDINGS_QUERY (+28 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.20
Nodes (14): main(), evaluate(), findings_at_or_above(), _rank(), summary_line(), _report(), test_bad_threshold_rejected(), test_cli_export_rejects_bad_format() (+6 more)

### Community 21 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 22 - "scheduling.py"
Cohesion: 0.19
Nodes (7): describe(), latest_slot(), local(), next_slot(), pending_slot(), to_utc(), validate_timing()

### Community 23 - "Assets.tsx"
Cohesion: 0.12
Nodes (32): ACTIVITY_POLL_MS, ActivityTimeline(), eventLink(), KIND_ICON, tone(), buildChains(), CausalityGraph(), Chain (+24 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.15
Nodes (17): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+9 more)

### Community 25 - "jobs.py"
Cohesion: 0.06
Nodes (35): cancel_job(), cancel_scan(), start_scan(), Diagnosis, ScanJob, generate_diagnosis(), origin_of(), cancel_job() (+27 more)

### Community 26 - "test_remediation.py"
Cohesion: 0.08
Nodes (17): _texts(), validate_plan(), Event, test_activity_filters_and_limits(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged() (+9 more)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (40): start_scan(), wait_for_scan(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), jobs_findings(), test_a_failed_first_pass_skips_the_path_pass(), test_default_ports_are_one_origin() (+32 more)

### Community 28 - "re"
Cohesion: 0.14
Nodes (18): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+10 more)

### Community 29 - "adapter.ts"
Cohesion: 0.07
Nodes (33): demoScanSchedules(), daysAgo(), daysAhead(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS (+25 more)

### Community 30 - "discovery.py"
Cohesion: 0.11
Nodes (14): discover(), Discovery, _get(), _NoRedirect, openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds(), parse_sitemap() (+6 more)

### Community 31 - "useSession"
Cohesion: 0.06
Nodes (122): useLogs(), useScannerSettings(), useSecuritySettings(), LoginScreen(), Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs (+114 more)

### Community 32 - "cli.py"
Cohesion: 0.23
Nodes (9): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), _opts(), build_report(), render_text() (+1 more)

### Community 33 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 34 - "intel.py"
Cohesion: 0.14
Nodes (16): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), _parse_build_time(), parse_cvd_header(), _record_finish() (+8 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.10
Nodes (23): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+15 more)

### Community 36 - "prepare"
Cohesion: 0.17
Nodes (11): check_range(), parse_cidr(), parse_options(), policy(), prepare(), test_internal_range_needs_a_covering_lab_target(), test_parse_cidr_normalizes(), test_parse_cidr_rejects() (+3 more)

### Community 37 - "time"
Cohesion: 0.05
Nodes (40): _acquire(), forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult (+32 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.16
Nodes (20): ReconHost, ReconSweep, cancel(), create(), discovered(), _end(), excluded(), _fail() (+12 more)

### Community 39 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (14): vite@^5.4.8, vite, ANALYSIS, DIFF, f, HOME, OUT, ROOT (+6 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "adapter.ts"
Cohesion: 0.17
Nodes (14): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+6 more)

### Community 42 - "Settings.tsx"
Cohesion: 0.07
Nodes (20): paths, EMPTY, entries, Entry, listeners, load(), notify(), peek() (+12 more)

### Community 43 - "targets.py"
Cohesion: 0.21
Nodes (4): _allowed_by_lab(), _internal(), _port(), resolve()

### Community 44 - "pdf-scanner.mjs"
Cohesion: 0.11
Nodes (13): api, VistaBridge, electron@^32.1.2, electron, dir, errors, failed, fixtures (+5 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.19
Nodes (12): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+4 more)

### Community 46 - "record"
Cohesion: 0.19
Nodes (15): _apply_authorization(), set_authorization(), _text(), cancel_sweep(), create_range(), get_range(), get_sweep(), _lab() (+7 more)

### Community 47 - "test_recon.py"
Cohesion: 0.22
Nodes (24): parse_xml(), add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver() (+16 more)

### Community 48 - "reports.py"
Cohesion: 0.26
Nodes (7): download_report(), _format(), generate_report(), _path(), report_exported(), choices(), render()

### Community 49 - "test_kev.py"
Cohesion: 0.07
Nodes (42): is_running(), start_kev_update(), worker(), fetch(), FetchError, home(), invalidate(), _load() (+34 more)

### Community 50 - "test_zap.py"
Cohesion: 0.07
Nodes (33): build_command(), log_tail(), parse_report(), plan_failures(), process_env(), _fake_browsers(), test_ajax_needs_a_driver_of_the_browsers_major_version(), test_ajax_uses_a_matching_driver_from_path() (+25 more)

### Community 51 - "App.tsx"
Cohesion: 0.17
Nodes (21): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), shouldBoot() (+13 more)

### Community 52 - "build"
Cohesion: 0.13
Nodes (15): build, appId, copyright, directories, extraResources, files, portable, productName (+7 more)

### Community 53 - "ui-ai-shots.mjs"
Cohesion: 0.10
Nodes (15): playwright-core@^1.63.0, playwright-core, errors, HOME, OUT, results, ROOT, DIFF (+7 more)

### Community 54 - "test_reports.py"
Cohesion: 0.21
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents() (+6 more)

### Community 55 - "devDependencies"
Cohesion: 0.06
Nodes (41): description, devDependencies, autoprefixer@^10.4.20, concurrently@^9.0.1, cross-env@^7.0.3, electron-builder@^25.0.5, framer-motion@^11.18.2, lucide-react@^0.446.0 (+33 more)

### Community 56 - "soft404.py"
Cohesion: 0.23
Nodes (5): _probe_path(), same_page(), _shape(), test_a_catch_all_page_with_a_changing_nonce_still_matches(), test_probe_has_the_same_folder_extension_and_slash()

### Community 57 - "parse_target"
Cohesion: 0.27
Nodes (14): check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked(), test_internal_destinations_are_refused_by_default() (+6 more)

### Community 58 - "security.py"
Cohesion: 0.24
Nodes (4): require_api_token(), token_is_valid(), register_socket_events(), handle_connect()

### Community 59 - "Assets.tsx"
Cohesion: 0.08
Nodes (46): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+38 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.13
Nodes (14): 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar"), 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept) (+6 more)

### Community 63 - "normalize_target"
Cohesion: 0.27
Nodes (7): _asset_lookup(), _lab_target(), ensure_safe_argument(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected(), test_valid_targets_normalize()

### Community 64 - "Asset"
Cohesion: 0.12
Nodes (12): create_asset(), get_asset(), import_assets(), list_assets(), set_details(), Asset, _asset(), test_bad_files_are_refused() (+4 more)

### Community 65 - "Dashboard.tsx"
Cohesion: 0.09
Nodes (49): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+41 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "scanning/settings.py"
Cohesion: 0.12
Nodes (20): _actor(), get_scanner_settings(), get_security_settings(), logs(), put_scanner_settings(), put_security_settings(), redact(), run_diagnostics() (+12 more)

### Community 68 - "pdf.py"
Cohesion: 0.15
Nodes (10): create_analysis(), delete_analysis(), _emit(), _get(), get_analysis(), list_analyses(), sanitize_filename(), PdfAnalysis (+2 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (29): FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation() (+21 more)

### Community 71 - "_iso"
Cohesion: 0.25
Nodes (3): _duration(), _iso(), _json_list()

### Community 72 - "ReportSchedule"
Cohesion: 0.13
Nodes (20): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+12 more)

### Community 73 - "Scheduled scans: design"
Cohesion: 0.20
Nodes (9): Data: migration 8 (needs approval), Decisions to confirm, Interface, Permission, Scheduled scans: design, Size, Tests, What it does (+1 more)

### Community 74 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "priority.ts"
Cohesion: 0.08
Nodes (37): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), matches(), Row (+29 more)

### Community 77 - "migrations.py"
Cohesion: 0.13
Nodes (18): _add_columns(), _columns(), current_version(), _index(), upgrade(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review() (+10 more)

### Community 78 - "AnalysisViews.tsx"
Cohesion: 0.12
Nodes (31): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+23 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "ops.py"
Cohesion: 0.12
Nodes (24): list_events(), _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs() (+16 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.18
Nodes (11): Configuration, Environment variables (`config\.env` or the process environment), First scan, Install, NVIDIA NIM, Requirements, Run, Scanning lab or internal hosts (+3 more)

### Community 85 - "main.ts"
Cohesion: 0.12
Nodes (24): BackendStatus, backendStatus(), downloadPdfExport(), downloadRemediation(), downloadReport(), downloadScheduledReport(), fetchBinary(), isId() (+16 more)

### Community 86 - "Redactor"
Cohesion: 0.16
Nodes (6): _known_hosts(), redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "same_origin"
Cohesion: 0.20
Nodes (6): nuclei_bases(), parse_robots(), same_origin(), test_nuclei_bases_are_distinct_paths_with_the_target_first(), test_robots_paths_and_sitemaps_stay_on_the_origin(), test_unsafe_or_foreign_urls_are_refused()

### Community 89 - "cn"
Cohesion: 0.06
Nodes (84): useScanDelta(), useScanners(), useScanSchedules(), CommandConsole(), DemoNote(), byReported(), CARD, ChamberTarget (+76 more)

### Community 90 - "SurfaceStack.tsx"
Cohesion: 0.11
Nodes (22): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+14 more)

### Community 91 - "PriorityWheel.tsx"
Cohesion: 0.36
Nodes (9): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+1 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "ReasoningLayers.tsx"
Cohesion: 0.24
Nodes (11): geometry(), LETTER, NOTE, ReasoningLayers(), TITLE, TONE, clamp01(), easeOut() (+3 more)

### Community 94 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 95 - "test_epss.py"
Cohesion: 0.08
Nodes (31): best(), _connect(), _decompress(), fetch(), FetchError, home(), parse(), path() (+23 more)

### Community 96 - "registry.py"
Cohesion: 0.04
Nodes (74): _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean(), detect_ajax(), detect_all(), detect_java() (+66 more)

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
Cohesion: 0.28
Nodes (12): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+4 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "builder.py"
Cohesion: 0.18
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 111 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 112 - "scanning/schedules.py"
Cohesion: 0.11
Nodes (27): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+19 more)

### Community 113 - "assets_import.py"
Cohesion: 0.24
Nodes (6): export_analysis(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 114 - "parse_stats"
Cohesion: 0.25
Nodes (6): on_stderr(), error_warning(), last_stats(), parse_stats(), test_error_warning_wording(), test_stats_lines_are_parsed()

### Community 115 - "pytest"
Cohesion: 0.12
Nodes (17): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), version_of() (+9 more)

### Community 117 - "_job_spec"
Cohesion: 0.31
Nodes (4): _job_spec(), Target, target_url(), test_bare_hosts_become_http_urls()

### Community 118 - "Event"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 119 - "models.py"
Cohesion: 0.06
Nodes (40): build_component_report(), summary(), BadQuery, _csv_param(), get_finding(), _like(), list_all_findings(), list_findings() (+32 more)

### Community 121 - "app/__init__.py"
Cohesion: 0.06
Nodes (38): get_status(), _upsert_tool_status(), Config, _vista_home(), create_app(), handle_404(), serve_spa(), _serve_spa() (+30 more)

### Community 122 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 124 - "cn"
Cohesion: 0.06
Nodes (47): framer-motion, lucide-react, react, react-dom, useAnalysis(), useFinding(), useFindingRemediation(), EASE (+39 more)

### Community 125 - "nim_client.py"
Cohesion: 0.13
Nodes (5): available_models(), get_analysis(), get_config(), list_models(), configure_logging()

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "nsis"
Cohesion: 0.25
Nodes (8): nsis, allowToChangeInstallationDirectory, createDesktopShortcut, createStartMenuShortcut, oneClick, perMachine, shortcutName, uninstallDisplayName

### Community 129 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 130 - "The pipeline in code"
Cohesion: 0.25
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 131 - "conftest.py"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 133 - "main.tsx"
Cohesion: 0.18
Nodes (10): dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1, @fontsource-variable/geist@^5.3.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/geist, @fontsource-variable/geist-mono, @fontsource-variable/plus-jakarta-sans (+2 more)

### Community 134 - "VISTA"
Cohesion: 0.29
Nodes (7): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA

### Community 137 - "build_plan"
Cohesion: 0.12
Nodes (16): ajax_job(), build_plan(), OptionError, origin(), parse_options(), Progress, ZapOptions, test_zap_plan_requests_seeds_imports_openapi_and_exports_urls() (+8 more)

### Community 139 - "formats.py"
Cohesion: 0.23
Nodes (7): to_json(), _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 140 - "allowScripts"
Cohesion: 0.50
Nodes (4): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2

### Community 144 - "author"
Cohesion: 0.67
Nodes (3): author, email, name

### Community 146 - "NetworkField.tsx"
Cohesion: 0.67
Nodes (3): mulberry32(), NetworkField(), Node

### Community 147 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `test_kev.py`, `useSession`?**
  _High betweenness centrality (0.385) - this node is a cross-community bridge._
- **Should `classification_report` be split into smaller, more focused modules?**
  _Cohesion score 0.08081632653061224 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `useSession` to `Dashboard.tsx`, `intel.py`, `cn`?**
  _High betweenness centrality (0.384) - this node is a cross-community bridge._
- **Should `local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06862745098039216 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `app/__init__.py`, `ops.py`, `test_vaoc.py`?**
  _High betweenness centrality (0.195) - this node is a cross-community bridge._
- **Should `Analyst.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0627027027027027 - nodes in this community are weakly interconnected._
- **Should `test_nuclei.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07781649245063879 - nodes in this community are weakly interconnected._