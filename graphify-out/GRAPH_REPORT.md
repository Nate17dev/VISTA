# Graph Report - VISTA_Core_Model_Final  (2026-12-29)

## Corpus Check
- 398 files · ~382,415 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .csv 5, (none) 4, .lock 1)

## Summary
- 5265 nodes · 16013 edges · 168 communities (154 shown, 14 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 643 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0e8bf30b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- drawBuilding.ts
- test_local_setup.py
- re
- Recon.tsx
- Event
- Badge.tsx
- ops/verify.py
- backup.py
- test_soft404.py
- scanning/logins.py
- VISTA — Security model
- steps
- findings.ts
- cn
- with
- fixes.py
- cn
- record
- ServiceOrbit.tsx
- backend.ts
- test_report_gate.py
- analyze
- types.ts
- test_pdf_scanner.py
- Button
- app/tickets.py
- Analyst.tsx
- wait_for_scan
- test_nuclei.py
- adapter.ts
- reporting/schedules.py
- App.tsx
- api/recon.py
- trivy.py
- intel.py
- os
- test_testssl.py
- test_reports.py
- registry.py
- prepare
- VISTA UI Specification — 14 approved references
- test_coverage_alerts.py
- Activity.tsx
- test_verification.py
- time
- test_threats.py
- test_coverage.py
- test_recon.py
- Remediation.tsx
- pdf.py
- pipeline.ts
- generate.py
- build
- recon.mjs
- test_decisions.py
- package.json
- discovery.py
- Ticket
- ReportSchedule
- test_pulls.py
- VISTA: References
- compilerOptions
- UI Reference Analysis
- test_security.py
- api/tickets.py
- ThreatGlobe.tsx
- journey.mjs
- Finding
- test_epss.py
- scripts
- json
- test_notify.py
- Asset
- folders.py
- test_nikto.py
- compilerOptions
- test_standards.py
- test_tickets.py
- data.ts
- Test results (actual, this session)
- test_report_schedules.py
- _Gcm
- test_backup.py
- PDF Security Scanner — Implementation & Test Report
- AnalysisViews.tsx
- store.ts
- test_analysis.py
- VISTA UI reference implementation — final report
- test_correlate.py
- analysis/progress.py
- build_plan
- migrations.py
- VISTA — Environment Report
- fixture
- test_trivy.py
- Redactor
- Vulnerabilities.tsx
- .prettierrc.json
- VISTA — Dependency Audit Report
- VISTA — Dependency Security Report
- VISTA — Clean-Machine First-Run Test
- os
- localAi.ts
- Claude Skills — Inventory & Usage (2026-11-25)
- test_kev.py
- retest
- CLAUDE.md
- .claude/CLAUDE.md
- IMPLEMENT_UI_PROMPT.md
- test_progress.py
- scanning/schedules.py
- test_scan_delta_alert.py
- jobs.py
- test_testssl_bash.py
- ai/settings.py
- Assets.tsx
- classification_report
- test_project_files.py
- assets_import.py
- set_password
- _job_spec
- test_registry.py
- harness.py
- scanning/recon.py
- _Stage
- VISTA accuracy run 1: OWASP Juice Shop
- test_ai_local.py
- ProcessResult
- test_vaoc.py
- simulate.ts
- vaoc.mjs
- scanning/settings.py
- VISTA
- README.md
- VISTA — Backend API
- test_api.py
- _iso
- pytest
- VISTA — Setup, configuration and troubleshooting
- VISTA-Review-Runbook.md
- VistaRequest
- RangeRefused
- test_logins.py
- make-cases.ts
- FakeNmap
- SurfaceStack.tsx
- progress.ts
- backend-client.test.ts
- fetch
- session.tsx
- options.py
- Reference views (design/references, design/VISTA_UI_SPEC.md)
- backups.py
- config.py
- retested
- test_nmap_deep.py
- scanning/settings.py
- Configuration
- ui-ai-shots.mjs
- trivy.py
- section
- default_folder
- app/__init__.py
- Scans.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 199 edges
2. `Finding` - 128 edges
3. `Button` - 120 edges
4. `Scan` - 116 edges
5. `SkeletonRows()` - 95 edges
6. `react` - 93 edges
7. `wait_for_scan()` - 92 edges
8. `start_scan()` - 91 edges
9. `useSession()` - 89 edges
10. `errorMessage()` - 77 edges

## Surprising Connections (you probably didn't know these)
- `1. `Activity.jpeg` — Activity / Audit` --references--> `Event`  [INFERRED]
  reports/UI_REFERENCE_ANALYSIS.md → backend/app/models.py
- `When it runs` --references--> `is_due()`  [INFERRED]
  docs/design/scheduled-scans.md → backend/app/reporting/schedules.py
- ``npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)` --references--> `start_template_update()`  [INFERRED]
  reports/INSTALLATION_REPORT.md → backend/app/scanning/registry.py
- `Priority 1 — PDF scanner audit (bugs found and fixed)` --references--> `VistaRequest`  [INFERRED]
  reports/VAOC_SESSION2_REPORT.md → backend/app/__init__.py
- `The pipeline in code` --references--> `validate_plan()`  [INFERRED]
  VISTA_ARCHITECTURE.md → backend/app/ai/plan_checks.py

## Import Cycles
- 2-file cycle: `backend/app/__init__.py -> backend/app/scanning/recon.py -> backend/app/__init__.py`
- 2-file cycle: `backend/app/pulls.py -> backend/app/tickets.py -> backend/app/pulls.py`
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
- 3-file cycle: `backend/app/__init__.py -> backend/app/api/progress.py -> backend/app/analysis/progress.py -> backend/app/__init__.py`

## Communities (168 total, 14 thin omitted)

### Community 0 - "drawBuilding.ts"
Cohesion: 0.05
Nodes (81): useCoverage(), CELL, farToNear(), fitScale(), floorOf(), GAP, HOME, inside() (+73 more)

### Community 1 - "test_local_setup.py"
Cohesion: 0.05
Nodes (32): auto_configure(), ensure(), has_model(), ollama_status(), pull_model(), _same_model(), AIError, available_models() (+24 more)

### Community 2 - "re"
Cohesion: 0.10
Nodes (26): Change, choose(), clears(), create(), _describe(), edit_npm(), edit_requirements(), _folder() (+18 more)

### Community 3 - "Recon.tsx"
Cohesion: 0.11
Nodes (36): AddressSpaceMap(), AUTH, BlockScope, OUT, plural(), assetFor(), Block, DB_PORTS (+28 more)

### Community 4 - "Event"
Cohesion: 0.06
Nodes (28): _texts(), validate_plan(), list_events(), database_info(), get_scanner(), get_scanner_settings(), get_security_settings(), list_scanners() (+20 more)

### Community 5 - "Badge.tsx"
Cohesion: 0.08
Nodes (34): recharts, ASSET_HEX, AssetSlice, DonutTooltip(), SeveritySlice, SPECTRUM, ThreatSpectrum(), SEVERITY_HEX (+26 more)

### Community 6 - "ops/verify.py"
Cohesion: 0.12
Nodes (20): SelfTestServer, detect(), _detect_aux(), find_clamscan(), find_yara(), _nuclei_template(), Outcome, _tail() (+12 more)

### Community 7 - "backup.py"
Cohesion: 0.08
Nodes (29): _add(), _allowed(), BackupError, _busy(), _check_database(), _copy_database(), _counts(), _create() (+21 more)

### Community 8 - "test_soft404.py"
Cohesion: 0.11
Nodes (18): check(), nikto_origin(), _probe_path(), Result, same_page(), _shape(), CatchAll, finding() (+10 more)

### Community 9 - "scanning/logins.py"
Cohesion: 0.06
Nodes (24): check(), list_logins(), _NoRedirect, on_stderr(), check(), clean_leftovers(), for_target(), get() (+16 more)

### Community 10 - "VISTA — Security model"
Cohesion: 0.17
Nodes (12): 1. Authorization to test, 2. Process execution, 3. Backend access, 4. Secrets, 5. Untrusted data (scanner output and AI output), 6. Human-in-the-loop remediation, 7. Verification honesty, 8. No fabricated data (+4 more)

### Community 11 - "steps"
Cohesion: 0.07
Nodes (29): VISTA_HOME, default, description, fail_on, scan_id, jobs, report, name (+21 more)

### Community 12 - "findings.ts"
Cohesion: 0.08
Nodes (37): compare(), cvssOf(), emptyFilter(), facetCounts(), FindingState, haystack(), isDecided(), matches() (+29 more)

### Community 13 - "cn"
Cohesion: 0.07
Nodes (56): DemoNote(), PipelineHero(), findingTag(), SeverityDonut(), cn(), emptyCounts(), formatClock(), severityCounts() (+48 more)

### Community 14 - "with"
Cohesion: 0.05
Nodes (40): defaults, name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress (+32 more)

### Community 15 - "fixes.py"
Cohesion: 0.13
Nodes (22): _confirmed(), _deductions(), group(), is_open(), is_real(), _issue(), _key(), remaining() (+14 more)

### Community 16 - "cn"
Cohesion: 0.07
Nodes (51): react-router-dom, Assistant(), Message, RobotFace(), SUGGESTIONS, useThreats(), at(), EXTRA_NAV (+43 more)

### Community 17 - "record"
Cohesion: 0.08
Nodes (32): RemediationPlan, propose_remediation(), begin_verification(), _run_verification(), approve(), _confirmed(), _current_for(), export() (+24 more)

### Community 18 - "ServiceOrbit.tsx"
Cohesion: 0.21
Nodes (11): 10. `Settings.jpeg` — Settings ("Service Orbit"), COLOR, Legend(), opsNode(), OrbitNode, POS, scannerNode(), ServiceOrbit() (+3 more)

### Community 19 - "backend.ts"
Cohesion: 0.07
Nodes (43): AI_GENERATION, ALLOWED, ApiMethod, ApiResult, BackendState, BackendStatus, backendStatus(), CONNECT_BUDGET_MS (+35 more)

### Community 20 - "test_report_gate.py"
Cohesion: 0.12
Nodes (24): _add_option_args(), _apply_gate(), build_parser(), _cmd_export(), _cmd_gate(), main(), _opts(), evaluate() (+16 more)

### Community 21 - "analyze"
Cohesion: 0.12
Nodes (19): analyze(), _Budget, _classify_url(), _decode_name(), _describe_attachment(), _finding(), _inflate(), _literal_string() (+11 more)

### Community 22 - "types.ts"
Cohesion: 0.03
Nodes (110): SessionState, DataMode, modeListeners, StartScanInput, BACKUP_KIND, backupHealth(), MIN_PASSWORD, passwordProblem() (+102 more)

### Community 23 - "test_pdf_scanner.py"
Cohesion: 0.13
Nodes (23): build_pdf(), finding_ids(), stream_obj(), test_api_large_upload_never_touches_disk(), test_api_oversized_body_is_a_json_413(), test_api_rejects_bad_uploads(), test_api_upload_persist_list_get_export_delete(), test_clean_pdf_scores_clean() (+15 more)

### Community 24 - "Button"
Cohesion: 0.09
Nodes (100): useDatabase(), useSecuritySettings(), useTicketSettings(), useSession(), dayFromNow(), DecisionCard(), DecisionDialog(), END (+92 more)

### Community 25 - "app/tickets.py"
Cohesion: 0.10
Nodes (24): get_settings(), TicketFinding, _call(), sign(), create(), _document(), _env(), _github_repo() (+16 more)

### Community 26 - "Analyst.tsx"
Cohesion: 0.17
Nodes (24): useAiConfig(), AiProviderName(), useAiProviderLabel(), inline(), RichText(), simulateLink(), AnalystPage(), Briefing (+16 more)

### Community 27 - "wait_for_scan"
Cohesion: 0.05
Nodes (47): start_scan(), wait_for_scan(), test_a_failing_check_does_not_break_the_scan(), test_every_finished_scan_is_compared(), scan(), test_clean_run_has_no_warning(), test_job_records_progress_and_warns_about_failed_requests(), scan() (+39 more)

### Community 28 - "test_nuclei.py"
Cohesion: 0.06
Nodes (40): as_list(), dedupe(), build_command(), _dict(), error_warning(), last_stats(), NucleiOptions, OptionError (+32 more)

### Community 29 - "adapter.ts"
Cohesion: 0.05
Nodes (55): activity, aiUnavailable(), DEMO_AREAS, demoCounts, demoCoverage(), demoRequest(), findings, jobsFor() (+47 more)

### Community 30 - "reporting/schedules.py"
Cohesion: 0.14
Nodes (12): download_report(), _format(), generate_report(), _path(), choices(), render(), is_due(), newest_scan() (+4 more)

### Community 31 - "App.tsx"
Cohesion: 0.06
Nodes (45): framer-motion, lucide-react, react, Kbd(), Result, STAGES, ScanPipeline(), STATE_STYLE (+37 more)

### Community 32 - "api/recon.py"
Cohesion: 0.17
Nodes (16): _apply_authorization(), set_authorization(), set_details(), _text(), create_range(), get_range(), get_sweep(), _lab() (+8 more)

### Community 33 - "trivy.py"
Cohesion: 0.07
Nodes (31): as_port(), as_text(), cap_evidence(), find_cves(), find_cwes(), normalize_severity(), _finding(), _check_id() (+23 more)

### Community 34 - "intel.py"
Cohesion: 0.08
Nodes (30): post_kev_update(), get_threats(), put_settings(), _view(), IntelUpdate, auto_update(), clamav_db_dir(), clamav_home() (+22 more)

### Community 35 - "os"
Cohesion: 0.10
Nodes (28): _actor(), get_environment(), get_epss_status(), get_history(), get_intel_history(), get_kev_status(), get_repairs(), get_status() (+20 more)

### Community 36 - "test_testssl.py"
Cohesion: 0.09
Nodes (29): build_command(), _for_bash(), OptionError, parse_json(), parse_options(), TestsslOptions, _whole_records(), test_a_windows_report_path_has_no_backslashes_for_testssl_to_misread() (+21 more)

### Community 37 - "test_reports.py"
Cohesion: 0.20
Nodes (14): generate(), generate_with(), test_csv_report_escapes_formulas_and_marks_missing_cvss(), test_executive_audience_leaves_out_raw_detail(), test_generation_and_export_are_audited(), test_html_report_is_self_contained_and_escaped(), test_json_report_contents(), test_options_are_recorded_in_the_audit_log() (+6 more)

### Community 38 - "registry.py"
Cohesion: 0.06
Nodes (56): repair(), bash_candidates(), _bash_extra(), _browser_paths(), browser_version(), _bundled_driver(), _check(), _clean() (+48 more)

### Community 39 - "prepare"
Cohesion: 0.11
Nodes (15): check_range(), excluded(), parse_cidr(), parse_options(), parse_xml(), policy(), prepare(), test_internal_range_needs_a_covering_lab_target() (+7 more)

### Community 40 - "VISTA UI Specification — 14 approved references"
Cohesion: 0.07
Nodes (28): 0. Global shell (identical on every reference), 10. Demo-workspace dataset, 1. Reports — two views (`01`, `02`), 2. Vulnerabilities — two views (`03`, `04`), 3. Assets — two views (`05`, `06`), 4. Reconnaissance (`07`), 5. Scanning — two views (`08`, `09`), 6. AI Analysis — two views (`10`, `11`) (+20 more)

### Community 41 - "test_coverage_alerts.py"
Cohesion: 0.09
Nodes (40): get_settings(), CoverageSeen, blind_spots(), _body(), deliver(), DeliveryError, _file(), load() (+32 more)

### Community 42 - "Activity.tsx"
Cohesion: 0.15
Nodes (28): ACTIVITY_POLL_MS, buildChains(), CausalityGraph(), Chain, chainName(), clockHM(), eventColor(), EventStatus (+20 more)

### Community 43 - "test_verification.py"
Cohesion: 0.21
Nodes (15): reason(), test_any_reporting_scanner_still_seeing_it_wins(), test_finding_no_scanner_can_retest_is_not_fixed(), test_missing_scanner_is_never_reported_as_fixed(), test_nmap_finding_gone_is_fixed(), test_nmap_finding_still_open_is_still_detected(), test_nuclei_retest_runs_only_the_findings_template(), test_nuclei_retest_uses_the_original_target_not_the_matched_url() (+7 more)

### Community 44 - "time"
Cohesion: 0.10
Nodes (21): tools_health(), forget(), get_cached(), set_cached(), detect_all(), detect_tool(), alive(), run_py() (+13 more)

### Community 45 - "test_threats.py"
Cohesion: 0.05
Nodes (51): for_scan(), _paths(), sentences(), _titles(), ThreatSeen, worker(), worker(), fetch() (+43 more)

### Community 46 - "test_coverage.py"
Cohesion: 0.06
Nodes (60): list_coverage(), _coverage(), _add_gap(), _apply_ports(), _area(), _best(), _best_per_port(), _covers() (+52 more)

### Community 47 - "test_recon.py"
Cohesion: 0.26
Nodes (22): add_range(), host_xml(), nmap_xml(), stage(), start_sweep(), test_a_later_stage_failing_keeps_the_hosts_that_answered(), test_authorization_requires_a_reference_and_an_approver(), test_block_sweep_and_metadata_exclusion() (+14 more)

### Community 48 - "Remediation.tsx"
Cohesion: 0.15
Nodes (32): DecisionButtons(), canUpdate(), PullButton(), TicketButton(), TicketCard(), cveUrl(), cweUrl(), Field() (+24 more)

### Community 49 - "pdf.py"
Cohesion: 0.15
Nodes (11): create_analysis(), delete_analysis(), _emit(), export_analysis(), _get(), get_analysis(), list_analyses(), sanitize_filename() (+3 more)

### Community 50 - "pipeline.ts"
Cohesion: 0.11
Nodes (35): roleOf(), byReported(), CARD, ENGINE_TONE, EngineModel, engineModels(), EngineState, engineStatusText() (+27 more)

### Community 51 - "generate.py"
Cohesion: 0.07
Nodes (26): describe(), footer(), for_finding(), links(), _numbers(), table(), text(), _cell() (+18 more)

### Community 52 - "build"
Cohesion: 0.09
Nodes (23): build, appId, copyright, directories, extraResources, files, nsis, portable (+15 more)

### Community 53 - "recon.mjs"
Cohesion: 0.05
Nodes (30): api, VistaBridge, electron@^45.8.2, playwright-core@^1.63.0, vite@^8.4.6, electron, playwright-core, vite (+22 more)

### Community 54 - "test_decisions.py"
Cohesion: 0.27
Nodes (17): accept(), day(), decided(), false_alarm(), ids(), report(), scan_of(), sent() (+9 more)

### Community 55 - "package.json"
Cohesion: 0.05
Nodes (56): allowScripts, esbuild@0.28.2, author, email, name, dependencies, @fontsource-variable/plus-jakarta-sans@^5.3.1, @fontsource-variable/unbounded@^5.3.1 (+48 more)

### Community 56 - "discovery.py"
Cohesion: 0.06
Nodes (28): discover(), Discovery, _get(), nuclei_bases(), openapi_from_swagger_ui_init(), _openapi_from_text(), openapi_seeds(), origin_of() (+20 more)

### Community 57 - "Ticket"
Cohesion: 0.25
Nodes (7): check(), Ticket, arrived(), _after_merge(), check(), _current(), _retest()

### Community 58 - "ReportSchedule"
Cohesion: 0.21
Nodes (12): _actor(), create_schedule(), delete_schedule(), download(), list_schedules(), run_now(), update_schedule(), _when() (+4 more)

### Community 59 - "test_pulls.py"
Cohesion: 0.11
Nodes (17): _file(), save(), GitHub, github(), lock(), npm(), prepare(), test_a_failure_halfway_says_what_is_left_on_github() (+9 more)

### Community 60 - "VISTA: References"
Cohesion: 0.14
Nodes (12): Downloaded (all 25), Replaced: no free copy, Research papers, A. How accurate automated web scanners are, B. Crawling modern web applications, C. Severity scoring and its limits, D. Predicting exploitation, E. AI in security testing (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+11 more)

### Community 62 - "UI Reference Analysis"
Cohesion: 0.11
Nodes (16): timeline(), 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10), 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut"), 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept), 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page), 1. `Activity.jpeg` — Activity / Audit, 2. `Assest.jpeg` — Assets ("Asset City"), 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept) (+8 more)

### Community 63 - "test_security.py"
Cohesion: 0.12
Nodes (12): _run_scan_to_end(), test_cancel_stops_the_scan_and_is_not_overwritten(), test_invalid_targets_are_rejected(), test_non_zero_exit_is_never_reported_as_completed(), test_nuclei_giving_up_on_the_host_is_not_a_clean_result(), test_report_does_not_leak_paths_and_survives_markup(), test_revoked_authorization_blocks_verification(), test_runner_refuses_an_unnormalized_target() (+4 more)

### Community 64 - "api/tickets.py"
Cohesion: 0.09
Nodes (27): _answer(), _chosen(), decide(), withdraw(), BadQuery, _csv_param(), _like(), list_all_findings() (+19 more)

### Community 65 - "ThreatGlobe.tsx"
Cohesion: 0.21
Nodes (16): ARCS, cross(), dot(), DOTS, fromLatLon(), HOSTS, land(), norm() (+8 more)

### Community 66 - "journey.mjs"
Cohesion: 0.12
Nodes (12): aiCalls, failed, HOME, log(), results, ROOT, SCAN_TIMEOUT_MS, server (+4 more)

### Community 67 - "Finding"
Cohesion: 0.05
Nodes (52): workspace_summary(), get_finding(), get_scan(), list_scans(), scan_coverage(), scan_delta(), after_scan(), _alert() (+44 more)

### Community 68 - "test_epss.py"
Cohesion: 0.11
Nodes (27): best(), _connect(), _decompress(), home(), parse(), path(), scores(), status() (+19 more)

### Community 69 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:backend, build:electron, build:renderer, dev, dev:electron, dist (+7 more)

### Community 70 - "json"
Cohesion: 0.06
Nodes (37): analysis_messages(), finding_context(), remediation_messages(), FakeResponse, nim(), fake_get(), fake_post(), test_a_malformed_response_is_re_asked_once() (+29 more)

### Community 71 - "test_notify.py"
Cohesion: 0.13
Nodes (12): _event(), hook(), _rescan(), _schedule(), test_a_broken_webhook_does_not_affect_the_scan(), test_bad_settings_are_rejected(), test_cannot_be_enabled_without_a_usable_url(), test_failed_report_is_announced_without_its_error() (+4 more)

### Community 72 - "Asset"
Cohesion: 0.09
Nodes (17): get_asset(), import_assets(), list_assets(), Asset, after_scan(), _changes(), check(), _load() (+9 more)

### Community 73 - "folders.py"
Cohesion: 0.14
Nodes (16): create_asset(), canonical(), check(), FolderMissing, FolderRefused, _key(), _network(), _protected() (+8 more)

### Community 74 - "test_nikto.py"
Cohesion: 0.07
Nodes (28): on_line(), build_command(), failures(), _is_fail(), NiktoOptions, OptionError, parse_csv(), parse_json() (+20 more)

### Community 75 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, lib, module, moduleResolution, outDir, rootDir, skipLibCheck (+5 more)

### Community 76 - "test_standards.py"
Cohesion: 0.27
Nodes (8): ids(), report(), test_a_false_alarm_does_not_count(), test_every_format_carries_it(), test_it_can_be_left_out(), test_links(), test_the_owasp_lists_are_complete(), test_the_section_counts_and_does_not_promise()

### Community 77 - "test_tickets.py"
Cohesion: 0.17
Nodes (18): Diagnosis, draft(), run_due(), _where(), add(), ask(), make(), test_a_closed_ticket_tests_the_newest_findings_again_once() (+10 more)

### Community 78 - "data.ts"
Cohesion: 0.06
Nodes (58): useAdaptivePoll(), useAnalysis(), useBackups(), useFinding(), useFindingRemediation(), useLogs(), useNotificationSettings(), useProgress() (+50 more)

### Community 79 - "Test results (actual, this session)"
Cohesion: 0.17
Nodes (11): `backend` PyInstaller freeze (`npm run build:backend`), `npm run build` (typecheck + renderer + electron main), `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security), `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server), `npm run typecheck`, `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.), Phases completed this session, Remaining / optional work (+3 more)

### Community 80 - "test_report_schedules.py"
Cohesion: 0.20
Nodes (14): latest_slot(), output_dir(), created_at(), local(), make(), test_create_list_update_pause_delete(), test_daily_slot(), test_due_once_per_slot_and_not_for_a_slot_before_creation() (+6 more)

### Community 81 - "_Gcm"
Cohesion: 0.27
Nodes (3): _AuthInfo, _Gcm, test_windows_aes_gives_the_published_result()

### Community 82 - "test_backup.py"
Cohesion: 0.13
Nodes (29): apply_pending(), confirm(), create(), _disk_problem(), folder(), _marker(), prepare_named(), _staging() (+21 more)

### Community 83 - "PDF Security Scanner — Implementation & Test Report"
Cohesion: 0.20
Nodes (9): Antivirus note, Design decision: standard library only, Known limitations, PDF Security Scanner — Implementation & Test Report, Risk score (transparent), Safety controls, Surface added, Tests (all executed 2026-11-25) (+1 more)

### Community 84 - "AnalysisViews.tsx"
Cohesion: 0.10
Nodes (38): AttackScenario(), EvidenceItem, firstWords(), ScenarioStep, scenarioSteps(), smooth(), wrap(), yAt() (+30 more)

### Community 85 - "store.ts"
Cohesion: 0.27
Nodes (10): createWindow(), ensureTray(), showWindow(), DEFAULTS, ENUMS, file(), FLAGS, readPrefs() (+2 more)

### Community 86 - "test_analysis.py"
Cohesion: 0.27
Nodes (7): report(), test_a_project_folder_has_fixes_but_no_attack_paths(), test_every_readable_format_shows_them_safely(), test_nothing_known_is_not_called_safe(), test_options_apply(), test_reports_name_the_paths_and_the_first_fixes(), test_the_backend_gives_the_shared_answers()

### Community 87 - "VISTA UI reference implementation — final report"
Cohesion: 0.25
Nodes (7): 1. Status by page, 2. Fields the backend does not provide (shown as "—", disabled with a tooltip, or not drawn), 3. Tests (real counts), 4. Changes outside the brief, and why, 5. Decisions that need your approval (not done), 6. Not verified / known issues, VISTA UI reference implementation — final report

### Community 88 - "test_correlate.py"
Cohesion: 0.18
Nodes (11): apply(), group(), issues(), _key(), f(), _finished_scan(), test_a_failed_job_confirms_nothing(), test_anything_less_certain_stays_separate() (+3 more)

### Community 89 - "analysis/progress.py"
Cohesion: 0.09
Nodes (21): _as_wide(), _checked(), _compare(), compute(), _config(), covers(), _cves(), _file() (+13 more)

### Community 90 - "build_plan"
Cohesion: 0.05
Nodes (42): _execute(), FindingSink, _temp_path(), allowed(), safe_openapi(), build_deep_command(), raw_refused(), write_rules() (+34 more)

### Community 91 - "migrations.py"
Cohesion: 0.11
Nodes (17): _add_columns(), _columns(), _index(), _v10_finding_decisions(), _v11_threat_seen(), _v12_tickets(), _v13_pulls(), _v1_cvss() (+9 more)

### Community 92 - "VISTA — Environment Report"
Cohesion: 0.29
Nodes (6): Host, Known environment constraint, Leftover from a previous attempt, Security scanners, Toolchain, VISTA — Environment Report

### Community 93 - "fixture"
Cohesion: 0.11
Nodes (10): _AuthedClient, authorized_asset(), client(), fake_scanners(), FakeScanners, fresh_ai_settings(), fresh_scanner_settings(), no_real_scanners() (+2 more)

### Community 94 - "test_trivy.py"
Cohesion: 0.10
Nodes (30): parse_report(), installed_report(), _no_lock(), project(), report(), _submit(), test_a_folder_scan_can_be_scheduled(), test_a_missing_folder_is_reported() (+22 more)

### Community 95 - "Redactor"
Cohesion: 0.20
Nodes (5): redactor_for(), redact(), Redactor, test_redactor_handles_hostnames_urls_and_ipv6(), test_redaction_covers_folder_paths()

### Community 96 - "Vulnerabilities.tsx"
Cohesion: 0.08
Nodes (53): arc(), polar(), PriorityWheel(), rOf(), STATUS_ARC, VIEW, wedge(), WheelStatus (+45 more)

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

### Community 101 - "os"
Cohesion: 0.09
Nodes (24): _sink(), available(), _bcrypt(), _Blob, _check(), _derive(), _dpapi(), is_sealed() (+16 more)

### Community 102 - "localAi.ts"
Cohesion: 0.16
Nodes (19): Local AI runtime (Ollama), Optional: bundle a runtime here, Why not bundle it in the installer?, callBackend(), AiSetupProgress, alreadyUsable(), bundledInstaller(), downloadInstaller() (+11 more)

### Community 103 - "Claude Skills — Inventory & Usage (2026-11-25)"
Cohesion: 0.50
Nodes (3): Claude Skills — Inventory & Usage (2026-11-25), Discovered, Used this session

### Community 104 - "test_kev.py"
Cohesion: 0.10
Nodes (25): is_running(), parse(), _nuclei_cve_line(), sample_bytes(), test_api_kev_status_update_and_history(), test_api_kev_update_conflicts_while_running(), test_findings_are_flagged_against_the_kev_catalog(), test_parse_accepts_the_real_shape() (+17 more)

### Community 105 - "retest"
Cohesion: 0.09
Nodes (26): ParsedFinding, _store(), parse_output(), build_command(), build_retest_command(), check_findings(), flush(), exposure_findings() (+18 more)

### Community 111 - "test_progress.py"
Cohesion: 0.17
Nodes (15): sentence(), get_progress(), _progress(), _context(), run(), scan(), test_a_finding_an_equal_scan_no_longer_reports_is_fixed(), test_a_retest_closes_it_and_a_later_find_is_a_return() (+7 more)

### Community 112 - "scanning/schedules.py"
Cohesion: 0.06
Nodes (50): _actor(), create_schedule(), delete_schedule(), list_schedules(), run_now(), update_schedule(), _validate(), _what() (+42 more)

### Community 113 - "test_scan_delta_alert.py"
Cohesion: 0.29
Nodes (7): alert_message(), _scan_events(), test_alert_message_orders_severities_worst_first(), test_alert_message_singular(), test_baseline_scan_raises_no_alert(), test_rescan_with_a_new_finding_alerts(), test_rescan_with_nothing_new_raises_no_alert()

### Community 114 - "jobs.py"
Cohesion: 0.05
Nodes (31): cancel_job(), cancel_scan(), start_scan(), start(), loop(), ScanJob, generate_diagnosis(), _acquire() (+23 more)

### Community 115 - "test_testssl_bash.py"
Cohesion: 0.23
Nodes (12): bash_env(), _ps_fix_file(), _bash(), _detect(), _setup(), test_a_bash_with_hexdump_is_preferred_over_git_for_windows(), test_a_missing_hexdump_is_explained(), test_a_script_whose_tools_are_missing_is_not_ready() (+4 more)

### Community 116 - "ai/settings.py"
Cohesion: 0.14
Nodes (17): ensure_available(), api_key(), engines(), _env_defaults(), for_engine(), key_status(), load(), _number() (+9 more)

### Community 117 - "Assets.tsx"
Cohesion: 0.08
Nodes (42): AssetCity(), iso(), Placed, Plate, pts(), Anchor, ANCHORS, ANCHORS_COMPACT (+34 more)

### Community 118 - "classification_report"
Cohesion: 0.10
Nodes (19): evaluate(), model_predict(), classification_report(), weighted(), confusion_matrix(), format_report(), _safe_div(), load_dataset() (+11 more)

### Community 119 - "test_project_files.py"
Cohesion: 0.18
Nodes (23): _findings(), hits(), parse(), report(), _row(), secret(), setting(), test_a_scan_stores_them_without_values_and_counts_a_setup_file_once() (+15 more)

### Community 120 - "assets_import.py"
Cohesion: 0.29
Nodes (5): _clean(), ImportError_, parse_csv(), parse_nmap(), plan()

### Community 121 - "set_password"
Cohesion: 0.19
Nodes (12): _file(), listing(), load(), prune(), record_result(), run_due(), _save(), set_folder() (+4 more)

### Community 122 - "_job_spec"
Cohesion: 0.08
Nodes (18): FolderTarget, _job_spec(), prepare(), SubmissionError, Target, target_url(), test_bare_hosts_become_http_urls(), API (+10 more)

### Community 123 - "test_registry.py"
Cohesion: 0.06
Nodes (41): detect_nikto(), detect_nuclei(), detect_perl(), nikto_candidates(), nikto_output_formats(), nikto_script_in(), parse_nikto_version(), parse_nuclei_version() (+33 more)

### Community 124 - "harness.py"
Cohesion: 0.07
Nodes (27): Analysis, BadModelOutput, extract_json(), parse(), Step, _Strict, _string_list(), _call_structured() (+19 more)

### Community 125 - "scanning/recon.py"
Cohesion: 0.18
Nodes (18): cancel_sweep(), ReconHost, ReconSweep, cancel(), discovered(), _end(), _fail(), _list_path() (+10 more)

### Community 126 - "_Stage"
Cohesion: 0.27
Nodes (3): progress_percent(), _Stage, test_progress_percent()

### Community 127 - "VISTA accuracy run 1: OWASP Juice Shop"
Cohesion: 0.09
Nodes (22): Coverage, Detection against Juice Shop's challenge list, Does a lower Nuclei rate stop the early cut-off?, Findings, Findings, checked one by one, Findings that are new in run 4, Nikto (after run 3), Nikto-only scan of Juice Shop (+14 more)

### Community 128 - "test_ai_local.py"
Cohesion: 0.13
Nodes (17): analyze_finding(), AIAnalysis, _AnalysisFields, LocalAnalysis, finding(), analyse(), reply(), test_a_rejected_key_is_reported_not_covered_up() (+9 more)

### Community 129 - "ProcessResult"
Cohesion: 0.08
Nodes (23): update_templates(), _now(), ProcessResult, start_template_update(), finish(), watchdog(), worker(), template_update_state() (+15 more)

### Community 130 - "test_vaoc.py"
Cohesion: 0.09
Nodes (25): detections(), matching(), parse(), _ps_date(), verify(), fake_detect(), fake_result(), found() (+17 more)

### Community 131 - "simulate.ts"
Cohesion: 0.09
Nodes (55): ChamberTarget, AttackPath, bestSingleFix(), Condition, findAttackPaths(), meets(), PathStep, Rule (+47 more)

### Community 132 - "vaoc.mjs"
Cohesion: 0.20
Nodes (10): api(), errors, failed, HOME, OUT, realErrors, results, ROOT (+2 more)

### Community 133 - "scanning/settings.py"
Cohesion: 0.17
Nodes (18): _allowed_by_lab(), check_destination(), DestinationRefused, _internal(), parse_target(), _port(), resolve(), resolver() (+10 more)

### Community 134 - "VISTA"
Cohesion: 0.25
Nodes (8): CVSS and priority, Documentation, Legal note, Principles, Quick start, The console, VISTA, What sets it apart

### Community 135 - "README.md"
Cohesion: 0.33
Nodes (6): Data flow, Data modes, Design system, Performance, Renderer structure, VISTA — Architecture

### Community 136 - "VISTA — Backend API"
Cohesion: 0.25
Nodes (8): AI (NVIDIA NIM), Assets (authorization gate), Findings and verification, Remediation (human in the loop), Reports, Scanners, settings, system, Scans, VISTA — Backend API

### Community 138 - "_iso"
Cohesion: 0.16
Nodes (3): _duration(), _iso(), _json_list()

### Community 139 - "pytest"
Cohesion: 0.15
Nodes (13): current_version(), upgrade(), test_upgrade_adds_owner_and_os_and_keeps_assets(), test_asset_and_scan_actions_are_audited(), test_base_scores_match_reference(), test_finding_without_cvss_stays_unscored(), test_invalid_vectors_are_rejected(), test_scan_records_verified_scanner_cvss() (+5 more)

### Community 140 - "VISTA — Setup, configuration and troubleshooting"
Cohesion: 0.29
Nodes (7): First scan, Install, Requirements, Run, Tests, Troubleshooting, VISTA — Setup, configuration and troubleshooting

### Community 142 - "VistaRequest"
Cohesion: 0.18
Nodes (7): VistaRequest, Live results on this machine, Not done / remaining, Priorities 3–5 — VAOC (new: `backend/app/ops/`, `api/ops.py`, Tools page), Priority 1 — PDF scanner audit (bugs found and fixed), Tests, VISTA PHOENIX — Session 2 Report (2026-11-25)

### Community 144 - "test_logins.py"
Cohesion: 0.12
Nodes (16): leftovers(), peek(), signed_in_scan(), site(), test_a_login_for_another_site_is_refused_before_the_scan(), test_a_login_lost_during_the_scan_is_not_a_clean_result(), test_a_login_that_does_not_work_starts_no_scanner(), test_a_retest_signs_in_again_and_never_calls_a_lost_login_fixed() (+8 more)

### Community 145 - "make-cases.ts"
Cohesion: 0.27
Nodes (9): cases, CWES, decided(), { id: _id, ...defaults }, one(), paths, pick(), some() (+1 more)

### Community 147 - "SurfaceStack.tsx"
Cohesion: 0.11
Nodes (24): clamp01(), ease(), geometry(), LAYER_NOTE, LAYER_SHORT, LAYER_TONE, LINK_NOTE, sevColor() (+16 more)

### Community 148 - "progress.ts"
Cohesion: 0.43
Nodes (6): Change, changeText(), daysText(), diff(), FIX_SEVERITIES, trendTone()

### Community 149 - "backend-client.test.ts"
Cohesion: 0.21
Nodes (9): connectTimeout(), LocalRequestError, REFUSED_ATTEMPTS, requestLocal(), requestOnce(), retryable(), close(), freePort() (+1 more)

### Community 150 - "fetch"
Cohesion: 0.40
Nodes (3): fetch(), FetchError, boom()

### Community 151 - "session.tsx"
Cohesion: 0.05
Nodes (60): ActivityPage, AnalystPage, App(), AssetsPage, AttackPathsPage, AttackSurfacePage, CoveragePage, DashboardPage (+52 more)

### Community 152 - "options.py"
Cohesion: 0.27
Nodes (6): apply(), _flag(), OptionError, parse(), ReportOptions, test_the_report_section()

### Community 153 - "Reference views (design/references, design/VISTA_UI_SPEC.md)"
Cohesion: 0.33
Nodes (5): Audit findings that drove the redesign, Data modes, Scanner integration status (this machine, verified end to end), Screens, VISTA — Frontend Integration Map

### Community 154 - "backups.py"
Cohesion: 0.21
Nodes (14): _actor(), create(), _locked(), overview(), _payload(), prepare(), prepare_file(), remove_password() (+6 more)

### Community 158 - "test_nmap_deep.py"
Cohesion: 0.18
Nodes (10): script_of(), deep_scan(), test_a_deep_scan_stores_ports_flaws_and_the_system(), test_a_retest_looks_at_the_findings_own_port(), test_a_standard_scan_is_unchanged(), test_a_target_cannot_fake_a_flaw_in_text_nmap_quotes(), test_another_failure_is_not_retried(), test_bad_options_are_refused() (+2 more)

### Community 159 - "scanning/settings.py"
Cohesion: 0.15
Nodes (16): _actor(), put_scanner_settings(), put_security_settings(), _quarantine_folders(), _file(), _int(), _lab_target(), load() (+8 more)

### Community 160 - "Configuration"
Cohesion: 0.50
Nodes (4): Configuration, Environment variables (`config\.env` or the process environment), NVIDIA NIM, Scanning lab or internal hosts

### Community 161 - "ui-ai-shots.mjs"
Cohesion: 0.15
Nodes (10): ANALYSIS, DIFF, f, HOME, OUT, ROOT, seeded, shots (+2 more)

### Community 162 - "trivy.py"
Cohesion: 0.08
Nodes (25): _check_installed(), skip_args(), build_command(), build_installed_command(), check_for(), coverage_warning(), _cvss(), _declares_packages() (+17 more)

### Community 172 - "default_folder"
Cohesion: 0.40
Nodes (3): default_folder(), home(), clean()

### Community 175 - "app/__init__.py"
Cohesion: 0.05
Nodes (25): build_component_report(), summary(), _actor(), put_settings(), test(), _asset_lookup(), _upsert_tool_status(), Config (+17 more)

### Community 176 - "Scans.tsx"
Cohesion: 0.07
Nodes (86): QA status, UI Implementation Matrix, Why four rows are `deferred` rather than built now, CommandPalette(), isActiveScan(), isFinishedScan(), useActivity(), useAssets() (+78 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Built this session: CISA KEV catalog integration` connect `intel.py` to `Button`, `test_kev.py`?**
  _High betweenness centrality (0.333) - this node is a cross-community bridge._
- **Are the 69 inferred relationships involving `Finding` (e.g. with `analyze_finding()` and `propose_remediation()`) actually correct?**
  _`Finding` has 69 INFERRED edges - model-reasoned connections that need verification._
- **Should `drawBuilding.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05423094904160823 - nodes in this community are weakly interconnected._
- **Why does `KevCard()` connect `Button` to `Remediation.tsx`, `intel.py`, `data.ts`, `Scans.tsx`?**
  _High betweenness centrality (0.333) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `Scan` (e.g. with `_known_hosts()` and `workspace_summary()`) actually correct?**
  _`Scan` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `test_local_setup.py` be split into smaller, more focused modules?**
  _Cohesion score 0.04794520547945205 - nodes in this community are weakly interconnected._
- **Why does `start_clamav_update()` connect `intel.py` to `jobs.py`, `os`, `test_vaoc.py`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._