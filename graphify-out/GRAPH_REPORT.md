# Graph Report - VISTA_Core_Model_Final  (2026-12-14)

## Corpus Check
- 254 files · ~220,679 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 2, .lock 1, .pptx 1)

## Summary
- 3085 nodes · 8790 edges · 131 communities (112 shown, 19 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 317 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2a5be7c4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- registry.py
- Tools.tsx
- AnalysisViews.tsx
- Badge.tsx
- record
- Scans.tsx
- cn
- nuclei.py
- test_remediation.py
- package.json
- VISTA — Security model
- parse_target
- priority.ts
- useSession
- json
- types.ts
- test_zap.py
- Recon.tsx
- test_cvss_activity.py
- backend.ts
- nim_client.py
- models.py
- start_template_update
- ops/service.py
- ops/verify.py
- jobs.py
- builder.py
- start_scan
- ai/settings.py
- mock/recon.ts
- RegisterView.tsx
- test_pdf_scanner.py
- reference.ts
- App.tsx
- clamav_signatures
- test_vaoc.py
- Dashboard.tsx
- test_registry.py
- scanning/recon.py
- format.ts
- VISTA UI Specification — 14 approved references
- run.py
- analyze
- test_verification.py
- process.py
- ServiceOrbit.tsx
- Asset
- test_recon.py
- VISTA — Initial Architecture Audit
- test_kev.py
- put_scanner_settings
- app/__init__.py
- build
- pdf-scanner.mjs
- test_reports.py
- diagnose
- session.tsx
- Dashboard.tsx
- compilerOptions
- Remediation.tsx
- targets.py
- Scan
- VISTA PHOENIX — Session 3 Report (2026-11-25)
- journey.mjs
- Assets.tsx
- _execute
- scripts
- json
- Reports.tsx
- schedules.py
- ReportSchedule
- compilerOptions
- scanning/verify.py
- test_nikto.py
- Vulnerabilities.tsx
- Test results (actual, this session)
- vaoc.mjs
- VistaRequest
- conftest.py
- PDF Security Scanner — Implementation & Test Report
- main.ts
- Redactor
- VISTA UI reference implementation — final report
- UI Reference Analysis
- test_security.py
- adapter.ts
- assets_import.py
- VISTA — Environment Report
- test_report_schedules.py
- ops/service.py
- pdf.py
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- migrations.py
- The pipeline in code
- ui-ai-shots.mjs
- Claude Skills — Inventory & Usage (2026-11-25)
- pdf_report.py
- lib/recon.ts
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- options.py
- Activity.tsx
- ThreatGlobe.tsx
- formats.py
- api/recon.py
- scanning/settings.py
- _job_spec
- Event
- console-logic.test.ts
- parametrize
- detect_nikto
- ErrorBoundary
- reports.py
- RangeRefused
- test_unterminated_objects_parse_in_linear_time

## God Nodes (most connected - your core abstractions)
1. `cn()` - 170 edges
2. `react` - 78 edges
3. `useSession()` - 68 edges
4. `errorMessage()` - 51 edges
5. `invalidate()` - 50 edges
6. `lucide-react` - 49 edges
7. `Scan` - 48 edges
8. `Finding` - 45 edges
9. `record()` - 45 edges
10. `get()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Scanner tooling on this machine (detected through VISTA's own registry)` --references--> `start_template_update()`  [INFERRED]
  reports/VISTA_INITIAL_ARCHITECTURE_AUDIT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `10. `Settings.jpeg` — Settings ("Service Orbit")` --references--> `OpsToolStatus`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → src/lib/types.ts

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/kev.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scanners.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/scans.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/dashboard.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/registry.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/recon.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/scanning/jobs.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/report_schedules.py -> backend/app/reporting/schedules.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ai.py -> backend/app/ai/settings.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/findings.py -> backend/app/scanning/verify.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/intel.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/service.py -> backend/app/__init__.py`
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/ops.py -> backend/app/ops/verify.py -> backend/app/__init__.py`
- 4-file cycle: `backend/app/__init__.py -> backend/app/api/tools.py -> backend/app/scanning/registry.py -> backend/app/scanning/settings.py -> backend/app/__init__.py`

## Communities (131 total, 19 thin omitted)

### Community 0 - "registry.py"
Cohesion: 0.14
Nodes (24): _clean(), detect_all(), detect_java(), detect_nmap(), detect_zap(), _env_path(), _existing(), _home() (+16 more)

### Community 1 - "Tools.tsx"
Cohesion: 0.13
Nodes (33): useLogs(), DOT, GLYPH_BG, HealthOrb(), StatusGlyph(), StatusIndicator(), StatusTone, TEXT (+25 more)

### Community 2 - "AnalysisViews.tsx"
Cohesion: 0.07
Nodes (51): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+43 more)

### Community 3 - "Badge.tsx"
Cohesion: 0.11
Nodes (29): Tier, CvssSource, RemediationOutcome, FindingHeader(), FindingList(), PriorityBar(), PriorityView(), TIER_HEX (+21 more)

### Community 4 - "record"
Cohesion: 0.12
Nodes (18): approve(), _confirmed(), _current_for(), export(), get_for_finding(), get_remediation(), list_remediations(), mark_applied() (+10 more)

### Community 5 - "Scans.tsx"
Cohesion: 0.08
Nodes (55): DemoNote(), RingGauge(), byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState (+47 more)

### Community 6 - "cn"
Cohesion: 0.07
Nodes (47): Notifications(), ActivityTimeline(), eventLink(), KIND_ICON, tone(), CommandConsole(), PipelineHero(), ScanPipeline() (+39 more)

### Community 7 - "nuclei.py"
Cohesion: 0.09
Nodes (27): build_command(), NucleiOptions, OptionError, parse_options(), template_paths(), _event(), test_command_asks_for_json_stats(), templates() (+19 more)

### Community 8 - "test_remediation.py"
Cohesion: 0.09
Nodes (13): _texts(), validate_plan(), finding(), no_verification_thread(), plan(), test_approval_requires_confirmation_and_approver(), test_dangerous_commands_are_flagged(), test_full_flow_triggers_verification() (+5 more)

### Community 9 - "package.json"
Cohesion: 0.04
Nodes (57): allowScripts, electron@32.3.3, esbuild@0.21.5, esbuild@0.28.2, author, email, name, dependencies (+49 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.04
Nodes (43): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, AI (NVIDIA NIM) (+35 more)

### Community 11 - "parse_target"
Cohesion: 0.23
Nodes (15): prepare(), check_destination(), DestinationRefused, parse_target(), resolver(), test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(), test_effective_port_and_scanner_form(), test_every_resolved_address_is_checked() (+7 more)

### Community 12 - "priority.ts"
Cohesion: 0.13
Nodes (26): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+18 more)

### Community 13 - "useSession"
Cohesion: 0.07
Nodes (51): useSession(), SeverityStrip(), analyzePdf(), errorMessage(), paths, Bridge, bridge(), invalidate() (+43 more)

### Community 14 - "json"
Cohesion: 0.09
Nodes (20): analysis_messages(), chat_system_prompt(), finding_context(), remediation_messages(), Analysis, BadModelOutput, extract_json(), parse() (+12 more)

### Community 15 - "types.ts"
Cohesion: 0.05
Nodes (53): modeListeners, StartScanInput, AIProviderId, AIProviderInfo, Analysis, AssetImportFormat, AssetImportResult, AssetImportRow (+45 more)

### Community 16 - "test_zap.py"
Cohesion: 0.08
Nodes (26): build_plan(), OptionError, origin(), parse_options(), parse_report(), plan_failures(), Progress, ZapOptions (+18 more)

### Community 17 - "Recon.tsx"
Cohesion: 0.10
Nodes (51): useReconRanges(), AddressSpaceMap(), AUTH, BlockScope, OUT, api, plural(), assetFor() (+43 more)

### Community 18 - "test_cvss_activity.py"
Cohesion: 0.12
Nodes (20): assess(), base_score(), InvalidVector, normalize_vector(), parse_vector(), parse_vector_v4(), _roundup(), severity_band() (+12 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (42): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, callBackend(), CONNECT_ATTEMPTS, CONNECT_TIMEOUT_MS (+34 more)

### Community 20 - "nim_client.py"
Cohesion: 0.14
Nodes (10): AIError, chat(), _known_hosts(), _raise_for_status(), redactor_for(), test_connection(), _ai_error(), chat() (+2 more)

### Community 21 - "models.py"
Cohesion: 0.11
Nodes (9): _upsert_tool_status(), AIAnalysis, _duration(), _iso(), _json_list(), ToolStatus, _uuid(), detect_all() (+1 more)

### Community 22 - "start_template_update"
Cohesion: 0.19
Nodes (11): start_template_update(), finish(), watchdog(), worker(), template_update_state(), test_template_update_never_passes_duc_with_update_templates(), fake_run(), test_template_update_rejects_concurrent_start() (+3 more)

### Community 23 - "ops/service.py"
Cohesion: 0.08
Nodes (34): get_analysis(), get_config(), _actor(), get_environment(), get_history(), get_intel_history(), get_kev_status(), get_repairs() (+26 more)

### Community 24 - "ops/verify.py"
Cohesion: 0.13
Nodes (18): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+10 more)

### Community 25 - "jobs.py"
Cohesion: 0.12
Nodes (17): Diagnosis, ScanJob, generate_diagnosis(), _acquire(), cancel_job(), cancel_session(), _finalize(), finalize_session() (+9 more)

### Community 26 - "builder.py"
Cohesion: 0.17
Nodes (8): build(), _cell(), _count(), _cvss_band(), executive_summary(), timeline(), to_csv(), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

### Community 27 - "start_scan"
Cohesion: 0.06
Nodes (29): start_scan(), wait_for_scan(), test_start_scan_creates_a_session_with_one_job_per_scanner(), test_asset_and_scan_actions_are_audited(), test_finding_without_cvss_stays_unscored(), test_scan_records_verified_scanner_cvss(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests() (+21 more)

### Community 28 - "ai/settings.py"
Cohesion: 0.18
Nodes (15): ensure_available(), api_key(), _env_defaults(), key_status(), load(), _number(), provider_info(), public_view() (+7 more)

### Community 29 - "mock/recon.ts"
Cohesion: 0.15
Nodes (15): host(), HOSTS, MAIN_SWEEP, minutes(), MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS, range() (+7 more)

### Community 30 - "RegisterView.tsx"
Cohesion: 0.12
Nodes (28): FindingSeed, compare(), cvssOf(), emptyFilter(), facetCounts(), FindingFilter, FindingState, haystack() (+20 more)

### Community 31 - "test_pdf_scanner.py"
Cohesion: 0.16
Nodes (20): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_decompression_bomb_is_bounded() (+12 more)

### Community 32 - "reference.ts"
Cohesion: 0.09
Nodes (23): daysAgo(), hoursAgo(), minutesAgo(), NOW, ALL_FINDINGS, ASSET_SEEDS, assetId(), AssetSeed (+15 more)

### Community 33 - "App.tsx"
Cohesion: 0.10
Nodes (29): ActivityPage, AnalystPage, App(), AssetsPage, AttackSurfacePage, DashboardPage, BootScreen(), EASE (+21 more)

### Community 34 - "clamav_signatures"
Cohesion: 0.14
Nodes (17): IntelUpdate, clamav_db_dir(), clamav_home(), clamav_signatures(), freshclam_conf_text(), history(), mark_interrupted(), _parse_build_time() (+9 more)

### Community 35 - "test_vaoc.py"
Cohesion: 0.07
Nodes (27): ToolHealthCheck, detections(), matching(), parse(), _ps_date(), effective_state(), is_running(), verify() (+19 more)

### Community 36 - "Dashboard.tsx"
Cohesion: 0.10
Nodes (48): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), Kbd(), Result, isActiveScan(), isFinishedScan() (+40 more)

### Community 37 - "test_registry.py"
Cohesion: 0.10
Nodes (20): detect_nuclei(), nikto_candidates(), nikto_script_in(), validate_path(), cfg(), _checkout(), fake_probe(), _reset_template_update() (+12 more)

### Community 38 - "scanning/recon.py"
Cohesion: 0.13
Nodes (22): ReconHost, ReconSweep, utcnow(), start_monitor(), loop(), cancel(), discovered(), _end() (+14 more)

### Community 39 - "format.ts"
Cohesion: 0.14
Nodes (17): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeveritySlice, SEVERITIES, Severity, LogLine (+9 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (27): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+19 more)

### Community 41 - "run.py"
Cohesion: 0.31
Nodes (5): Config, configure_logging(), main(), pick_free_port(), resolve_static_folder()

### Community 42 - "analyze"
Cohesion: 0.10
Nodes (21): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+13 more)

### Community 43 - "test_verification.py"
Cohesion: 0.25
Nodes (14): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+6 more)

### Community 44 - "process.py"
Cohesion: 0.07
Nodes (26): forget(), is_cancelled(), kill_all(), kill_tree(), _now(), _popen_options(), ProcessResult, run_tool() (+18 more)

### Community 45 - "ServiceOrbit.tsx"
Cohesion: 0.11
Nodes (19): SessionState, COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+11 more)

### Community 46 - "Asset"
Cohesion: 0.13
Nodes (15): _apply_authorization(), create_asset(), get_asset(), import_assets(), list_assets(), set_authorization(), set_details(), _text() (+7 more)

### Community 47 - "test_recon.py"
Cohesion: 0.11
Nodes (36): parse_cidr(), parse_options(), parse_xml(), update(), add_range(), fake_nmap(), FakeNmap, host_xml() (+28 more)

### Community 48 - "VISTA — Initial Architecture Audit"
Cohesion: 0.25
Nodes (7): Baseline tests (run 2026-11-25, before changes), Modules vs. the transformation brief, Not done in this session (explicitly), Scanner tooling on this machine (detected through VISTA's own registry), Security model (observed, sound), Stack (observed), VISTA — Initial Architecture Audit

### Community 49 - "test_kev.py"
Cohesion: 0.11
Nodes (27): is_running(), home(), invalidate(), _load(), lookup(), matches(), parse(), path() (+19 more)

### Community 50 - "put_scanner_settings"
Cohesion: 0.18
Nodes (10): _actor(), put_scanner_settings(), put_security_settings(), run_diagnostics(), update_templates(), invalidate(), _int(), SettingsError (+2 more)

### Community 51 - "app/__init__.py"
Cohesion: 0.16
Nodes (10): create_app(), handle_404(), serve_spa(), _serve_spa(), active_keys(), require_api_token(), token_is_valid(), register_socket_events() (+2 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "pdf-scanner.mjs"
Cohesion: 0.05
Nodes (28): playwright-core@^1.63.0, vite@^5.4.8, playwright-core, vite, dir, errors, failed, fixtures (+20 more)

### Community 54 - "test_reports.py"
Cohesion: 0.18
Nodes (15): generate(), generate_with(), scan(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_executive_summary_says_when_scanners_failed(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped() (+7 more)

### Community 55 - "diagnose"
Cohesion: 0.29
Nodes (5): _check(), diagnose(), _file_readable(), last_diagnostics(), test_diagnostics_report_each_check()

### Community 57 - "session.tsx"
Cohesion: 0.11
Nodes (21): Ctx, DEFAULT_PREFS, OUTSIDE_DESKTOP, Prefs, readLocal(), readSessionOperator(), SAMPLE_OPERATOR, SessionProvider() (+13 more)

### Community 58 - "Dashboard.tsx"
Cohesion: 0.05
Nodes (56): framer-motion, lucide-react, react, react-dom, react-router-dom, Assistant(), Message, RobotFace() (+48 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "Remediation.tsx"
Cohesion: 0.08
Nodes (35): useAiConfig(), useAnalysis(), useFindingRemediation(), AiProviderName(), useAiProviderLabel(), cveUrl(), cweUrl(), Field() (+27 more)

### Community 63 - "targets.py"
Cohesion: 0.18
Nodes (9): _lab_target(), _allowed_by_lab(), _internal(), _port(), resolve(), InvalidTarget, normalize_target(), test_invalid_targets_are_rejected() (+1 more)

### Community 64 - "Scan"
Cohesion: 0.13
Nodes (13): build_component_report(), summary(), _asset_lookup(), cancel_job(), cancel_scan(), get_scan(), list_scans(), start_scan() (+5 more)

### Community 65 - "VISTA PHOENIX — Session 3 Report (2026-11-25)"
Cohesion: 0.11
Nodes (16): start_kev_update(), worker(), fetch(), FetchError, boom(), Backend architecture audit (read-only pass), Backend architecture audit (read-only pass), Built this session: CISA KEV catalog integration (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Assets.tsx"
Cohesion: 0.08
Nodes (46): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+38 more)

### Community 68 - "_execute"
Cohesion: 0.09
Nodes (15): _execute(), on_stderr(), FindingSink, build_command(), exposure_findings(), parse_ports(), error_warning(), last_stats() (+7 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.08
Nodes (17): FakeResponse, finding(), test_ai_never_overrides_a_scanner_cvss(), test_analysis_is_stored_and_proposes_cvss(), test_analysis_keeps_facts_apart_from_interpretation(), test_analysis_prompt_carries_evidence_as_data_and_only_verified_cvss(), test_cached_analysis_is_reused_unless_refreshed(), test_chat_is_grounded_in_workspace_data() (+9 more)

### Community 71 - "Reports.tsx"
Cohesion: 0.14
Nodes (19): SeverityDonut(), emptyCounts(), severityCounts(), Actions, DeckView(), DEFAULT_OPTIONS, Fig(), FlatView() (+11 more)

### Community 72 - "schedules.py"
Cohesion: 0.17
Nodes (12): is_due(), latest_slot(), _local(), newest_scan(), next_slot(), output_dir(), run(), run_due() (+4 more)

### Community 73 - "ReportSchedule"
Cohesion: 0.25
Nodes (11): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+3 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "scanning/verify.py"
Cohesion: 0.12
Nodes (22): BadQuery, begin_verification(), _csv_param(), get_finding(), _like(), list_all_findings(), list_findings(), _query() (+14 more)

### Community 77 - "test_nikto.py"
Cohesion: 0.07
Nodes (38): as_list(), as_port(), as_text(), cap_evidence(), dedupe(), find_cves(), find_cwes(), normalize_severity() (+30 more)

### Community 78 - "Vulnerabilities.tsx"
Cohesion: 0.11
Nodes (42): SPECTRUM, ThreatSpectrum(), SEVERITY_HEX, SEVERITY_LABEL, tint(), Ranked, Remediation, AssetView() (+34 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 81 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 82 - "conftest.py"
Cohesion: 0.10
Nodes (12): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), nim() (+4 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 85 - "main.ts"
Cohesion: 0.16
Nodes (15): BackendStatus, backendStatus(), onBackendStatus(), REPORT_FORMATS, ReportFormat, createWindow(), isDev, REPORT_FILTERS (+7 more)

### Community 86 - "Redactor"
Cohesion: 0.19
Nodes (4): redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redactor_leaves_times_alone()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "UI Reference Analysis"
Cohesion: 0.12
Nodes (16): 10. `Settings.jpeg` — Settings ("Service Orbit"), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept), 4. `Scanning.jpeg` — Scan Center ("Radar") (+8 more)

### Community 89 - "test_security.py"
Cohesion: 0.16
Nodes (8): _run_scan_to_end(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_scan_completes_with_findings_from_each_scanner(), test_scanner_crash_marks_its_job_failed(), test_timeout_is_its_own_status()

### Community 90 - "adapter.ts"
Cohesion: 0.17
Nodes (14): activity, aiUnavailable(), demoCounts, demoRequest(), findings, jobsFor(), notFound(), scans (+6 more)

### Community 91 - "assets_import.py"
Cohesion: 0.24
Nodes (6): export_analysis(), _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "test_report_schedules.py"
Cohesion: 0.25
Nodes (13): created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation(), test_paused_schedule_is_never_due(), test_run_due_runs_only_due_schedules() (+5 more)

### Community 94 - "ops/service.py"
Cohesion: 0.22
Nodes (6): _vista_home(), _dir_status(), environment(), _memory(), repair(), required_dirs()

### Community 95 - "pdf.py"
Cohesion: 0.15
Nodes (10): create_analysis(), delete_analysis(), _emit(), _get(), get_analysis(), list_analyses(), sanitize_filename(), PdfAnalysis (+2 more)

### Community 97 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): arrowParens, printWidth, semi, singleQuote, trailingComma

### Community 98 - "VISTA — Dependency Audit Report"
Cohesion: 0.33
Nodes (5): Change made this session: SQLAlchemy pinned below 2.1, Node / frontend / Electron (`npm`, root `package.json`), Python / backend (`backend/requirements.txt`, `backend/.venv`), Scanner binaries (not Python/npm packages, but part of the dependency surface), VISTA — Dependency Audit Report

### Community 99 - "VISTA — Dependency Security Report"
Cohesion: 0.33
Nodes (5): Assessment, `npm audit`, Python backend, Secrets handling, VISTA — Dependency Security Report

### Community 100 - "migrations.py"
Cohesion: 0.23
Nodes (11): _add_columns(), _columns(), current_version(), _index(), _v1_cvss(), _v2_scan_jobs(), _v3_remediation_review(), _v4_job_progress() (+3 more)

### Community 101 - "The pipeline in code"
Cohesion: 0.29
Nodes (7): Data flow, Data modes, Design system, Performance, Renderer structure, The pipeline in code, VISTA — Architecture

### Community 102 - "ui-ai-shots.mjs"
Cohesion: 0.11
Nodes (14): api, VistaBridge, electron@^32.1.2, electron, ANALYSIS, DIFF, f, HOME (+6 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "pdf_report.py"
Cohesion: 0.18
Nodes (3): build_pdf_report(), _t(), _table()

### Community 105 - "lib/recon.ts"
Cohesion: 0.26
Nodes (11): Block, DB_PORTS, hilbert(), intToIp(), ipToInt(), layoutBlocks(), parseCidr(), WEB_PORTS (+3 more)

### Community 111 - "options.py"
Cohesion: 0.29
Nodes (5): apply(), _flag(), OptionError, parse(), ReportOptions

### Community 113 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 115 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 116 - "formats.py"
Cohesion: 0.29
Nodes (6): _e(), _kv(), _rule_id(), to_html(), to_sarif(), included()

### Community 117 - "api/recon.py"
Cohesion: 0.13
Nodes (18): cancel_sweep(), create_range(), get_range(), _lab(), list_ranges(), list_sweeps(), _range_dict(), set_range_authorization() (+10 more)

### Community 118 - "scanning/settings.py"
Cohesion: 0.31
Nodes (7): _quarantine_folders(), _file(), load(), _merge(), valid_tag(), _write(), test_old_java_is_reported()

### Community 119 - "_job_spec"
Cohesion: 0.21
Nodes (5): _job_spec(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls()

### Community 120 - "Event"
Cohesion: 0.40
Nodes (4): list_events(), Event, test_activity_filters_and_limits(), test_plan_with_warnings_needs_acknowledgement()

### Community 121 - "console-logic.test.ts"
Cohesion: 0.12
Nodes (20): SEVERITY_ORDER, ATTACK_SEVERITIES, buildSurface(), domainOf(), isIp(), isTech(), LAYER_LABEL, NodeKind (+12 more)

### Community 122 - "parametrize"
Cohesion: 0.40
Nodes (4): test_chat_rejects_malformed_conversations(), test_config_update_rejects_bad_values_and_keys(), test_provider_failures_are_typed(), test_version_parsing()

### Community 124 - "detect_nikto"
Cohesion: 0.17
Nodes (10): detect_nikto(), detect_perl(), nikto_output_formats(), parse_nikto_version(), parse_perl_version(), test_antivirus_blocked_nikto_is_reported(), test_nikto_formats_follow_version(), test_nikto_without_ssl_module_is_degraded() (+2 more)

### Community 130 - "reports.py"
Cohesion: 0.20
Nodes (8): download_report(), _format(), generate_report(), _path(), report_exported(), to_json(), choices(), render()

## Knowledge Gaps
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `VISTA PHOENIX — Session 3 Report (2026-11-25)` to `Tools.tsx`, `clamav_signatures`?**
  _High betweenness centrality (0.417) - this node is a cross-community bridge._
- **Should `registry.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Tools.tsx` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `Badge.tsx`, `Dashboard.tsx`, `cn`, `useSession`, `Recon.tsx`?**
  _High betweenness centrality (0.417) - this node is a cross-community bridge._
- **Should `Tools.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13063063063063063 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `clamav_signatures` to `VISTA PHOENIX — Session 3 Report (2026-11-25)`, `process.py`, `ops/service.py`?**
  _High betweenness centrality (0.185) - this node is a cross-community bridge._
- **Should `AnalysisViews.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06779661016949153 - nodes in this community are weakly interconnected._
- **Should `Badge.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11491935483870967 - nodes in this community are weakly interconnected._