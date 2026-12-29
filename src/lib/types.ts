/* The shapes the VISTA backend returns (backend/app/models.py to_dict and
 * the scanner registry). Absent information is null - never a guess. */

/** Nikto reports no severity, so its findings are 'unclassified'. */
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info' | 'unclassified';
export type Environment = 'production' | 'staging' | 'lab';
export type ScannerName = 'nuclei' | 'nikto' | 'nmap' | 'zap' | 'testssl' | 'trivy';

export interface Asset {
  id: string;
  /** "folder": a local project folder; `host` is then its path. Absent means a host. */
  kind?: 'host' | 'folder';
  host: string;
  name: string;
  environment: Environment;
  authorized: boolean;
  authorization_ref: string | null;
  authorized_by: string | null;
  authorized_at: string | null;
  created_at: string | null;
  /** who is responsible for the host, as an operator recorded it */
  owner?: string | null;
  /** the operator's entry, or nmap's newest OS guess from a reconnaissance sweep */
  os?: AssetOS | null;
}

export type CoverageState = 'checked' | 'partial' | 'outdated' | 'not_checked' | 'unknown' | 'not_applicable';

export type FixSeverity = 'critical' | 'high' | 'medium' | 'low';
interface ProgressItem {
  finding_id: string;
  title: string;
  severity: FixSeverity;
  target: string;
  label: string;
}
/** Whether things are getting safer (backend analysis/progress.py). */
export interface Progress {
  weeks: number;
  summary: string;
  points: { end: string; score: number | null; targets: number; found: number; fixed: number }[];
  change: { then: number; now: number; targets: number } | null;
  targets: { target: string; label: string; scans: number; then: number; then_at: string; now: number; now_at: string; looked_at: 'same' | 'more' | 'less' | 'different' | null }[];
  fix_times: { severity: FixSeverity; fixed: number; days: number | null; fixed_before: number; days_before: number | null }[];
  limits: Record<FixSeverity, number>;
  totals: { open: number; accepted: number; overdue: number; found: number; fixed: number; first_seen: number };
  overdue: (ProgressItem & { open_days: number; limit_days: number; late_days: number; attacked: boolean })[];
  returned: (ProgressItem & { times: number; returned_at: string; open: boolean })[];
}

/** One thing that can be checked on an asset (backend scanning/coverage.py). */
export interface CoverageArea {
  id: string;
  label: string;
  scanner: ScannerName | null;
  state: CoverageState;
  /** `text` is VISTA's wording; `detail` is what the scanner itself recorded. */
  gaps: { text: string; detail: string | null }[];
  notes: string[];
  checked_at: string | null;
  scan_id: string | null;
  /** What a scan that closes the gap needs, or null when there is nothing to check. */
  fix: {
    scanners: ScannerName[];
    target: string | null;
    options: { zap_mode?: 'active'; include_dev?: true; all_severities?: true; login?: true };
  } | null;
}

export type CoverageCounts = Record<CoverageState | 'total', number>;

export interface AssetCoverage {
  asset: Pick<Asset, 'id' | 'name' | 'host' | 'environment' | 'authorized'> & { kind: 'host' | 'folder' };
  areas: CoverageArea[];
  counts: CoverageCounts;
}

export interface CoverageReport {
  max_age_days: number;
  assets: AssetCoverage[];
}

/** `areas` is null for scans recorded before scan jobs existed. */
export interface ScanCoverage {
  areas: CoverageArea[] | null;
  counts: CoverageCounts | null;
}

export interface AssetOS {
  name: string;
  source: 'operator' | 'nmap';
  accuracy: number | null;
  seen_at: string | null;
}

export type AssetImportFormat = 'csv' | 'nmap';

export interface AssetImportRow {
  line: number | null;
  host: string | null;
  reason: string;
}

export interface AssetImportResult {
  preview: boolean;
  added: Asset[];
  would_add: { host: string; name: string; environment: Environment; owner: string | null; os: string | null }[];
  skipped: AssetImportRow[];
  problems: AssetImportRow[];
  note: string;
}

/** 'partial': some scanners completed, others failed or were cancelled. */
export type ScanStatus = 'pending' | 'running' | 'completed' | 'partial' | 'failed' | 'cancelled';
export type JobStatus = 'queued' | 'initializing' | 'running' | 'completed' | 'failed' | 'cancelled' | 'timed_out';

/** A scanner's own progress statistics, exactly as it reported them. */
export interface JobProgress {
  /** nuclei -stats */
  percent?: number | null;
  requests?: number | null;
  total?: number | null;
  errors?: number | null;
  matched?: number | null;
  templates?: number | null;
  hosts?: number | null;
  /** ZAP automation jobs */
  phase?: string | null;
  jobs_done?: number;
  jobs_total?: number;
}

export interface ScanJob {
  id: string;
  scan_id: string;
  scanner: ScannerName;
  status: JobStatus;
  target: string;
  config: Record<string, unknown>;
  created_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  duration_seconds: number | null;
  exit_code: number | null;
  error: string | null;
  stderr_tail: string | null;
  scanner_version: string | null;
  findings_count: number;
  output_bytes: number;
  output_truncated: boolean;
  parser: string | null;
  parse_notes: Record<string, unknown> | null;
  requested_by: string | null;
  progress: JobProgress | null;
  warning: string | null;
}

export interface Scan {
  id: string;
  asset_id: string | null;
  target: string;
  requested_target: string;
  status: ScanStatus;
  /** Legacy pipeline stage; job-based scans report per-job status instead. */
  stage: string | null;
  error: string | null;
  started_at: string | null;
  finished_at: string | null;
  duration_seconds: number | null;
  open_ports: number;
  core_score: number | null;
  finding_count: number;
  scanners: ScannerName[];
  confirmed_by: string | null;
  environment: Environment | null;
  /** the schedule that started this scan; name is null once the schedule is deleted */
  schedule?: { id: string; name: string | null } | null;
  jobs?: ScanJob[];
}

/** One finding as it appears in a scan delta (compact summary). */
export interface DeltaFinding {
  id: string;
  title: string;
  severity: Severity;
  scanner: ScannerName | null;
  url: string | null;
  identity_key: string;
  cvss_score: number | null;
}

/** What changed versus the previous finished scan of the same asset. */
export interface ScanDelta {
  scan_id: string;
  previous_scan_id: string | null;
  baseline: boolean;
  previous_started_at?: string | null;
  counts: { new: number; fixed: number; unchanged: number };
  new: DeltaFinding[];
  fixed: DeltaFinding[];
  unchanged: DeltaFinding[];
}

export type VerifyStatus = 'UNVERIFIED' | 'VERIFYING' | 'STILL_DETECTED' | 'FIXED' | 'VERIFY_FAILED';
export type CvssSource = 'scanner' | 'ai';

export interface Finding {
  id: string;
  scan_id: string;
  job_id: string | null;
  target: string | null;
  title: string;
  severity: Severity;
  port: number | null;
  service: string | null;
  scanner: ScannerName | null;
  sources: string[];
  description: string;
  verify_status: VerifyStatus;
  detected_at: string | null;
  /** Rule-based text generated by the scanner pipeline (not AI). */
  diagnosis: string | null;
  remediation: string | null;
  fingerprint: string | null;
  host: string | null;
  ip: string | null;
  protocol: string | null;
  url: string | null;
  method: string | null;
  template_id: string | null;
  matcher_name: string | null;
  scanner_ref: string | null;
  cve_ids: string[];
  cwe_ids: string[];
  references: string[];
  tags: string[];
  cvss_score: number | null;
  cvss_vector: string | null;
  cvss_source: CvssSource | null;
  cvss_version: string | null;
  cvss_verified: boolean;
  cvss_note: string | null;
  /** A proposal from AI analysis - kept apart, never overwrites the scanner's. */
  ai_cvss_score: number | null;
  ai_cvss_vector: string | null;
  environment: Environment | null;
  has_ai_analysis: boolean;
  /** CVEs this finding already carries that CISA's KEV catalog lists as
   * actively exploited. [] when the catalog is not downloaded or nothing matches. */
  kev_matches: KevMatch[];
  /** The highest FIRST EPSS score among this finding's CVEs - the modelled
   * probability of exploitation in the next 30 days. null when the scores are
   * not downloaded or none of its CVEs is scored. */
  epss: EpssScore | null;
  /** The decision in force now, if any. */
  decision: Decision | null;
  /** Only on GET /api/findings/:id */
  decision_history?: Decision[];
  /** Where it falls in OWASP Top 10:2025 and PCI DSS v4.0.1 (backend analysis/standards.py). Not a compliance result. */
  standards?: { owasp: { id: string; title: string; url: string }[]; pci: { id: string; title: string }[] };
  /** Tickets about this finding, newest first (single finding only). */
  tickets?: Ticket[];
  extracted?: string[];
  evidence?: string | null;
}

/** What a person decided about a finding. It holds for the same check at the
 * same place in later scans, until it ends (backend/app/decisions.py). */
export interface Decision {
  id: string;
  kind: 'accepted' | 'false_alarm';
  reason: string;
  decided_by: string;
  decided_at: string | null;
  /** The moment it ends; null for a false alarm. */
  expires_at: string | null;
  severity: Severity;
  ended_at: string | null;
  ended_by: string | null;
  end_reason: 'expired' | 'worse' | 'withdrawn' | 'replaced' | null;
}

export interface KevMatch {
  cve_id: string;
  vulnerability_name: string | null;
  date_added: string | null;
  due_date: string | null;
  known_ransomware_use: string | null;
}

export interface EpssScore {
  cve_id: string;
  /** 0-1: probability of exploitation in the next 30 days. */
  epss: number;
  /** 0-1: share of all scored CVEs with a lower score. */
  percentile: number;
}

/** A flaw found earlier that turned dangerous since (backend/app/ops/threats.py). */
export interface Threat {
  finding_id: string;
  title: string;
  target: string;
  severity: Severity;
  cve_id: string;
  /** Its risk was accepted. */
  accepted: boolean;
  /** On CISA's list of attacked flaws, or only a high EPSS score. */
  kind: 'attacked' | 'likely';
  noticed_at: string;
  kev: KevMatch | null;
  epss: EpssScore | null;
}

export interface ThreatWatch {
  auto_update: boolean;
  lists: { source: string; label: string; available: boolean; updating: boolean; updated_at: string | null; problem: string | null }[];
  threats: Threat[];
}

export interface EpssStatus {
  available: boolean;
  count: number;
  model_version: string | null;
  score_date: string | null;
  age_days: number | null;
  stale: boolean;
  path: string;
  update_running?: boolean;
}

export interface KevStatus {
  available: boolean;
  count: number;
  catalog_version: string | null;
  date_released: string | null;
  age_days: number | null;
  stale: boolean;
  path: string;
  update_running?: boolean;
}

export type Level = 'low' | 'medium' | 'high';

/** Where an analysis runs: the chosen provider, or the model on this computer beside it. */
export type AIEngineId = 'main' | 'local';

export interface Analysis {
  engine?: AIEngineId;
  /** On a read: each engine's own analysis, the chosen provider's first. */
  opinions?: Analysis[];
  id: string;
  finding_id: string;
  model: string;
  latency_ms: number | null;
  created_at: string | null;
  analysis: {
    summary: string;
    technical_detail: string;
    impact: string;
    likelihood: Level;
    attack_scenario: string;
    affected_component: string;
    cvss_vector: string | null;
    cvss_score: number | null;
    cvss_rationale: string;
    confidence: Level;
    false_positive_indicators: string;
    references: string[];
    /** Statements directly supported by the scanner data. */
    evidence_facts?: string[];
    evidence_conclusive?: boolean;
    risk_context?: string;
    recommended_mitigation?: string;
    verification_steps?: string[];
    limitations?: string;
  };
}

export type RemediationStatus = 'proposed' | 'approved' | 'applied' | 'rejected';
export type RemediationOutcome = RemediationStatus | 'verifying' | 'verified' | 'still_detected' | 'verify_failed';

export interface PlanStep {
  title: string;
  detail: string;
  command: string | null;
}

export interface RemediationPlan {
  title: string;
  explanation: string;
  steps: PlanStep[];
  config_snippet: string | null;
  verification: string;
  risk_of_change: string;
  rollback: string;
  estimated_effort: 'minutes' | 'hours' | 'days';
  requires_downtime: boolean;
  side_effects?: string;
  required_permissions?: string[];
  prerequisites?: string[];
  /** A unified diff, for source-code fixes. */
  patch?: string | null;
}

export interface PlanWarning {
  level: 'danger' | 'caution';
  where: string;
  message: string;
}

export interface Remediation {
  id: string;
  finding_id: string;
  finding_title: string | null;
  finding_severity: Severity | null;
  target: string | null;
  status: RemediationStatus;
  outcome: RemediationOutcome;
  model: string;
  plan: RemediationPlan;
  created_at: string | null;
  approved_by: string | null;
  approved_at: string | null;
  applied_by: string | null;
  applied_at: string | null;
  rejected_by: string | null;
  rejected_reason: string | null;
  validation: { passed: boolean; warnings: PlanWarning[] } | null;
  exported_by: string | null;
  exported_at: string | null;
  /** The AI's own plan, kept once a person has edited it. */
  original_plan: RemediationPlan | null;
  modified_by: string | null;
  modified_at: string | null;
  verification_error?: string;
}

export type EventKind = 'asset' | 'scan' | 'verification' | 'ai' | 'remediation' | 'settings' | 'report' | 'pdf' | 'ops' | 'recon' | 'finding';

export interface ActivityEvent {
  id: string;
  ts: string | null;
  kind: EventKind;
  action: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  ref_type: string | null;
  ref_id: string | null;
  actor: string | null;
}

/** GET /api/tools/health - includes ClamAV and YARA, which VISTA detects but does not scan with. */
export interface Tool {
  tool: string;
  available: boolean;
  version: string;
  checked_at: string | null;
}

export type ScannerHealth = 'ready' | 'degraded' | 'missing' | 'error' | 'blocked';

export interface Diagnostics {
  scanner: ScannerName;
  passed: boolean;
  checks: { name: string; ok: boolean; level: 'ok' | 'warning' | 'error'; detail: string | null }[];
  duration_seconds: number;
  ran_at: string;
}

export interface TemplateUpdate {
  state: 'idle' | 'running' | 'succeeded' | 'failed';
  started_at: string | null;
  finished_at: string | null;
  message: string | null;
}

export interface ScannerInfo {
  name: ScannerName;
  label: string;
  installed: boolean;
  available: boolean;
  path: string | null;
  version: string | null;
  health: ScannerHealth;
  message: string | null;
  checked_at: string;
  options: Record<string, unknown>;
  last_diagnostics: Diagnostics | null;
  templates?: {
    available: boolean;
    version: string | null;
    directory: string | null;
    last_updated: string | null;
    categories: Record<string, boolean>;
    update: TemplateUpdate;
    message: string | null;
  } | null;
  perl?: { available: boolean; path: string | null; version: string | null; message: string | null };
  java?: { available: boolean; path: string | null; version: string | null; message: string | null };
  /** testssl only: the Bash interpreter it runs under */
  bash?: { available: boolean; path: string | null; version: string | null; message: string | null };
  /** ZAP only: whether its AJAX spider has a browser with a matching driver */
  ajax_spider?: {
    available: boolean;
    browser?: 'chrome-headless' | 'edge-headless' | 'firefox-headless' | null;
    browser_version?: string | null;
    driver_version?: string | null;
    message: string | null;
  };
  formats?: string[];
  ssl_support?: boolean | null;
}

export interface ScannerSettings {
  nuclei: { path: string | null };
  nikto: { script_path: string | null; perl_path: string | null; default_port: number; timeout_seconds: number };
  nmap: { path: string | null };
  zap: { path: string | null; java_path: string | null; timeout_seconds: number };
  testssl: { script_path: string | null; bash_path: string | null; default_port: number; timeout_seconds: number };
  trivy: { path: string | null; timeout_seconds: number };
  scans: { timeout_seconds: number; max_concurrent: number; default_severities: string[]; nuclei_rate_limit: number };
}

export interface SecuritySettings {
  lab_targets: string[];
}

export interface NotificationSettings {
  settings: { enabled: boolean; new_findings: boolean; min_severity: 'critical' | 'high' | 'medium' | 'low' | 'info'; reports: boolean; blind_spots: boolean; accepted_risks: boolean; threats: boolean };
  /** Whether a usable webhook URL is present. The URL itself never reaches the console. */
  webhook: { configured: boolean; problem: string | null; variable: string; expected_path: string };
}

/** An issue VISTA created in GitHub or Jira (backend/app/tickets.py). */
export interface Ticket {
  id: string;
  provider: 'github' | 'jira' | 'pull';
  name: string;
  url: string;
  title: string;
  state: 'open' | 'closed';
  created_by: string;
  created_at: string;
  closed_at: string | null;
  checked_at: string | null;
  problem: string | null;
  findings: number;
  /** Only for a pull request: merged, and whether the change still has to reach the scanned folder. */
  merged: boolean;
  waiting: boolean;
}
/** An update VISTA prepared and has not sent (backend/app/pulls.py). */
export interface PullChange {
  id: string;
  repo: string;
  public: boolean;
  base: string;
  package: string;
  file: string;
  version: string;
  diff: string;
  also: string[];
  title: string;
  body: string;
  files: string[];
  findings: number;
}
export interface PullSuggestion {
  repo: string | null;
  package: string;
  file: string;
  installed: string[];
  version: string;
}
export interface Backup {
  name: string;
  kind: 'backup' | 'auto' | 'before-restore';
  created_at: string;
  size: number;
  /** False for a file another VISTA made in a shared folder. */
  this_computer: boolean;
  locked: boolean;
}
export type BackupCounts = Partial<Record<'assets' | 'scans' | 'findings' | 'remediations', number>>;
export interface BackupState {
  /** A password is set, so new backups are encrypted. */
  locked: boolean;
  auto: boolean;
  keep: number;
  folder: string;
  is_default: boolean;
  available: boolean;
  same_drive: boolean;
  backups: Backup[];
  error: string | null;
  keys_file: string;
}
/** A backup that was checked and unpacked beside the data in use, ready to be swapped in. */
export interface RestorePreview {
  id: string;
  name: string;
  created_at: string;
  version: string | null;
  counts: BackupCounts;
  current: BackupCounts;
  reports: number;
  paused: number;
}
export type TicketService = Exclude<Ticket['provider'], 'pull'>;
/** Where tickets go. The access keys themselves never reach the console. */
export interface TicketSettings {
  settings: { github_repo: string; jira_site: string; jira_project: string; jira_type: string; retest: boolean; pulls: boolean };
  /** problem: why no pull request can be made now; key_problem: what is wrong with its key alone. */
  pulls: { problem: string | null; key_problem: string | null; variable: string };
  expected_path: string;
  providers: { id: TicketService; name: string; place: string; problem: string | null }[];
}

/** A site login set in .env. The login itself never reaches the console. */
export interface SiteLogin {
  name: string;
  origin: string | null;
  host: string | null;
  check_url: string | null;
  header: string | null;
  encrypted: boolean | null;
  problem: string | null;
}

export interface SiteLogins {
  logins: SiteLogin[];
  expected_path: string;
  scanners: string[];
}

export interface DatabaseInfo {
  engine: string;
  path: string | null;
  size_bytes: number | null;
  schema_version: number | null;
  counts: { scans: number; scan_jobs: number; findings: number; events: number };
}

export interface Summary {
  engines_online: number;
  engines_total: number;
  average_core_score: number | null;
  total_scans: number;
}

export type AIProviderId = 'nvidia-nim' | 'openai' | 'gemini' | 'groq' | 'local' | 'custom';

export interface AIProviderInfo {
  id: AIProviderId;
  label: string;
  key_names: string[];
  key_required: boolean;
  local_only: boolean;
  default_base_url: string | null;
  default_model: string | null;
  hint: string | null;
}

export interface AIConfig {
  provider: AIProviderId;
  providers?: AIProviderInfo[];
  engines?: { id: AIEngineId; label: string; model: string | null; on_this_machine: boolean }[];
  settings: {
    provider: AIProviderId;
    redact_evidence: boolean;
    enabled: boolean;
    base_url: string;
    model: string;
    timeout_seconds: number;
    temperature: number;
    max_tokens: number;
    /** Also analyse on this computer, and answer there when the provider cannot be reached. */
    with_local: boolean;
    local_model: string;
  };
  key: {
    configured: boolean;
    /** false for a local model server, which needs no key */
    required?: boolean;
    variable: string | null;
    source: string | null;
    path?: string;
    expected_path?: string;
    accepted_names?: string[];
  };
}

export interface ChatReply {
  reply: string;
  model: string;
  latency_ms: number;
  /** Set when the online provider could not be reached and the model on this computer answered: why. */
  local_because?: string | null;
}

export type ReportFormat = 'pdf' | 'json' | 'csv' | 'html' | 'sarif';
export type ReportAudience = 'technical' | 'executive';
export const REPORT_SECTIONS = ['scanners', 'findings', 'ai', 'remediation', 'verification', 'attack_paths', 'top_fixes', 'standards', 'progress', 'coverage', 'timeline'] as const;
export type ReportSection = (typeof REPORT_SECTIONS)[number];
export interface ReportOptions {
  audience: ReportAudience;
  redact: boolean;
  sections: ReportSection[];
}

/** Scan request options, keyed by scanner; each is validated by the backend. */
export interface ScanOptions {
  nuclei?: {
    severities?: string[];
    categories?: string[];
    rate_limit?: number;
    concurrency?: number;
    request_timeout?: number;
    timeout_seconds?: number;
    /** name of a site login */
    login?: string;
  };
  nikto?: { port?: number; ssl?: 'auto' | 'force' | 'disable'; timeout_seconds?: number };
  zap?: { mode?: 'baseline' | 'active'; spider_minutes?: number; active_minutes?: number; timeout_seconds?: number; ajax_spider?: boolean; ajax_minutes?: number; login?: string };
  nmap?: { depth?: 'standard' | 'deep'; timeout_seconds?: number };
  testssl?: { port?: number; timeout_seconds?: number };
  trivy?: { include_dev?: boolean; secrets?: boolean; settings?: boolean; timeout_seconds?: number };
}

/* ── PDF security scanner ───────────────────────────────────────── */

export type PdfRisk = 'clean' | 'low' | 'medium' | 'high' | 'critical';
export type PdfSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface PdfFinding {
  id: string;
  title: string;
  severity: PdfSeverity;
  confidence: 'high' | 'medium' | 'low';
  category: 'active_content' | 'embedded_file' | 'links' | 'obfuscation' | 'structure';
  evidence: string;
  object_refs: number[];
  recommendation: string;
}

export interface PdfResult {
  analyzer_version: string;
  filename: string;
  size: number;
  sha256: string;
  sha1: string;
  pdf_version: string;
  header_offset: number;
  encrypted: boolean;
  object_count: number;
  compressed_object_count: number;
  stream_count: number;
  incremental_updates: number;
  keywords: Record<string, number>;
  javascript: { object: number; length: number; indicators: string[]; preview: string }[];
  urls: { url: string; domain: string | null; object: number; suspicious: string[] }[];
  attachments: { name: string | null; object: number; size: number; sha256: string | null; type: string; executable: boolean; risky_name: boolean; mismatch: boolean; decoded: boolean }[];
  findings: PdfFinding[];
  risk_score: number;
  risk_level: PdfRisk;
  limitations: string[];
  duration_ms: number;
}

export interface PdfAnalysisSummary {
  id: string;
  created_at: string | null;
  filename: string;
  sha256: string;
  size: number;
  pdf_version: string | null;
  encrypted: boolean;
  risk_score: number;
  risk_level: PdfRisk;
  findings_count: number;
  actor: string | null;
}

export interface PdfAnalysis extends PdfAnalysisSummary {
  result: PdfResult;
  duplicate?: boolean;
}

/* ── VAOC (operations center) ───────────────────────────────────── */

export type OpsTool = 'nmap' | 'nuclei' | 'zap' | 'nikto' | 'yara' | 'clamav';
export type OpsState = 'ready' | 'degraded' | 'failed' | 'configuration_required' | 'not_installed' | 'unavailable' | 'not_tested' | 'running';

export interface OpsCheck {
  name: string;
  ok: boolean;
  level: 'ok' | 'warning' | 'error';
  detail: string | null;
}

export interface OpsHealthCheck {
  id: string;
  tool: OpsTool;
  state: OpsState;
  message: string | null;
  path: string | null;
  version: string | null;
  checks: OpsCheck[];
  trigger: 'operator' | 'monitor';
  actor: string | null;
  started_at: string | null;
  finished_at: string | null;
  duration_seconds: number | null;
}

export interface ClamavSignatures {
  directory: string;
  available: boolean;
  daily_version: number | null;
  built: string | null;
  age_days: number | null;
  stale: boolean;
  signatures: number;
}

export interface OpsToolStatus {
  name: OpsTool;
  label: string;
  state: OpsState;
  reason: string | null;
  installed: boolean;
  path: string | null;
  version: string | null;
  last_check: OpsHealthCheck | null;
  signatures?: ClamavSignatures;
  signature_update_running?: boolean;
  can_update_signatures?: boolean;
}

export interface OpsStatus {
  tools: OpsToolStatus[];
  ready: number;
  total: number;
  monitor: { started_at: string | null; last_run: string | null; interval_seconds: number | null; runs: number; last_error: string | null };
  kev: KevStatus;
  epss?: EpssStatus;
}

export interface OpsDirectory {
  path: string;
  exists: boolean;
  writable: boolean;
}

export interface OpsEnvironment {
  os: { system: string; release: string; version: string; machine: string };
  cpu_count: number;
  memory: { total: number; available: number; load_percent: number } | null;
  disk: { path: string; total: number; free: number; low: boolean };
  python: string;
  frozen: boolean;
  directories: Record<string, OpsDirectory>;
}

export interface IntelUpdate {
  id: string;
  source: 'clamav' | 'nuclei';
  state: 'running' | 'succeeded' | 'failed';
  message: string | null;
  version: string | null;
  actor: string | null;
  started_at: string | null;
  finished_at: string | null;
}

/* ── Reconnaissance ─────────────────────────────────────────────── */

export type SweepStatus = 'queued' | 'running' | 'completed' | 'partial' | 'failed' | 'cancelled' | 'timed_out';
export type SweepStageName = 'discovery' | 'ports' | 'services' | 'os';
export type SweepStageState = 'pending' | 'running' | 'completed' | 'failed' | 'skipped' | 'cancelled';

export interface SweepStage {
  name: SweepStageName;
  state: SweepStageState;
  started_at: string | null;
  finished_at: string | null;
  detail: string | null;
  /** nmap's own reported percent for the stage, while it runs. */
  percent: number | null;
}

export interface ReconPort {
  port: number;
  protocol: string;
  service: string | null;
  product: string | null;
  version: string | null;
}

export interface ReconHost {
  id: string;
  sweep_id: string;
  address: string;
  hostname: string | null;
  mac: string | null;
  vendor: string | null;
  ports: ReconPort[];
  os_name: string | null;
  os_accuracy: number | null;
  seen_at: string | null;
  /** On a range's current view: the block of the sweep that last saw this host. */
  sweep_cidr?: string;
}

export interface ReconSweep {
  id: string;
  range_id: string;
  cidr: string;
  status: SweepStatus;
  options: { top_ports: 100 | 1000; os_detection: boolean };
  stages: SweepStage[];
  started_at: string | null;
  finished_at: string | null;
  duration_seconds: number | null;
  requested_by: string | null;
  error: string | null;
  hosts_up: number;
  open_ports: number;
  addresses: number;
  scanner_version: string | null;
  hosts?: ReconHost[];
}

export interface ReconRange {
  id: string;
  cidr: string;
  label: string;
  environment: Environment;
  authorized: boolean;
  authorization_ref: string | null;
  authorized_by: string | null;
  authorized_at: string | null;
  created_at: string | null;
  size: number;
  /** Whether the destination policy (lab targets) currently lets VISTA sweep it. */
  policy: { allowed: boolean; reason: string | null };
  latest_sweep: ReconSweep | null;
}

/** A range with each address as the newest sweep that covered it last saw it. */
export interface ReconRangeView extends ReconRange {
  hosts: ReconHost[];
  swept: { cidr: string; finished_at: string | null; sweep_id: string }[];
}

export interface RepairResult {
  action: string;
  ok: boolean;
  changes: string[];
  problems: string[];
}

export type ScheduleCadence = 'daily' | 'weekly';

export interface ReportSchedule {
  id: string;
  name: string;
  /** null: the newest finished scan of any asset */
  asset_id: string | null;
  asset: { host: string; name: string } | null;
  format: ReportFormat;
  options: ReportOptions;
  cadence: ScheduleCadence;
  /** 0 = Monday; null for daily */
  weekday: number | null;
  /** this machine's local time, 0-23 */
  hour: number;
  enabled: boolean;
  created_by: string | null;
  created_at: string | null;
  last_run_at: string | null;
  last_status: 'generated' | 'skipped' | 'failed' | null;
  last_detail: string | null;
  last_report: string | null;
  last_scan_id: string | null;
  next_run_at: string | null;
}

export interface ReportScheduleInput {
  name: string;
  asset_id: string | null;
  format: ReportFormat;
  options: ReportOptions;
  cadence: ScheduleCadence;
  weekday: number | null;
  hour: number;
  actor?: string;
}

export type ScanScheduleStatus = 'started' | 'skipped' | 'missed' | 'paused' | 'failed';

/** A scan VISTA starts by itself, through the same checks as a manual scan.
 * Permission is confirmed once and tied to the asset's authorization
 * reference; if that changes the schedule pauses instead of scanning. */
export interface ScanSchedule {
  id: string;
  name: string;
  asset_id: string | null;
  asset: { host: string; name: string; environment: Environment } | null;
  target: string;
  scanners: ScannerName[];
  options: ScanOptions;
  cadence: ScheduleCadence;
  /** 0 = Monday; null for daily */
  weekday: number | null;
  /** this machine's local time, 0-23 */
  hour: number;
  enabled: boolean;
  confirmed_by: string | null;
  confirmed_at: string | null;
  authorization_ref: string | null;
  created_by: string | null;
  created_at: string | null;
  last_run_at: string | null;
  last_status: ScanScheduleStatus | null;
  last_detail: string | null;
  last_scan_id: string | null;
  next_run_at: string | null;
}

export interface ScanScheduleList {
  schedules: ScanSchedule[];
  scheduler: { running: boolean; last_pass: string | null; last_error: string | null };
  /** how late a slot missed while VISTA was closed may still start */
  catch_up_hours: number;
}

export interface ScanScheduleInput {
  name: string;
  asset_id: string;
  target?: string;
  scanners: ScannerName[];
  options?: ScanOptions;
  cadence: ScheduleCadence;
  weekday: number | null;
  hour: number;
  actor?: string;
}
