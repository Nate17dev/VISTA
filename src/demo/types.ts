/* ────────────────────────────────────────────────────────────────────
 * VISTA — domain model
 *
 * These interfaces describe the shapes the UI expects from the future
 * VISTA backend. Every mock service in `src/services` resolves to these
 * types, so swapping the mock transport for a REST client is a change
 * confined to `src/services/http.ts`.
 * ──────────────────────────────────────────────────────────────────── */

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type Environment = 'production' | 'staging' | 'lab';

export type AssetType = 'web-app' | 'api' | 'domain' | 'ip' | 'cloud';

export type AssetStatus = 'active' | 'scanning' | 'paused' | 'unverified' | 'archived';

export type ScannerId = 'nmap' | 'nuclei' | 'nikto' | 'zap' | 'ai-engine';

export type ScanType = 'quick' | 'standard' | 'deep' | 'custom';

export type ScanStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export type ScanPhaseId =
  | 'initializing'
  | 'reconnaissance'
  | 'port-discovery'
  | 'technology-detection'
  | 'vulnerability-scanning'
  | 'ai-analysis'
  | 'risk-prioritization'
  | 'report-generation';

export type FindingStatus =
  'open' | 'triaged' | 'in-remediation' | 'awaiting-verification' | 'resolved' | 'accepted-risk' | 'false-positive';

export type RemediationStatus =
  'recommended' | 'pending-approval' | 'approved' | 'applied' | 'verification-required' | 'verified' | 'rejected' | 'rolled-back';

export type VerificationResult = 'fixed' | 'still-vulnerable' | 'partially-resolved' | 'verification-failed' | 'pending';

export type UserRole = 'owner' | 'security-engineer' | 'analyst' | 'auditor' | 'viewer';

/* ── Identity ─────────────────────────────────────────────────────── */

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  team: string;
  mfaEnabled: boolean;
  lastActiveAt: string;
  sessionExpiresAt: string;
}

export interface Session {
  token: string;
  user: User;
  issuedAt: string;
  expiresAt: string;
  environment: Environment;
}

/* ── Assets ───────────────────────────────────────────────────────── */

export interface PortRecord {
  port: number;
  protocol: 'tcp' | 'udp';
  service: string;
  product?: string;
  version?: string;
  state: 'open' | 'filtered' | 'closed';
  risk: Severity;
}

export interface TechRecord {
  name: string;
  category: string;
  version?: string;
  confidence: number;
  outdated?: boolean;
}

export interface Asset {
  id: string;
  name: string;
  host: string;
  type: AssetType;
  environment: Environment;
  status: AssetStatus;
  riskScore: number;
  owner: string;
  tags: string[];
  description?: string;
  authorized: boolean;
  authorizedBy?: string;
  authorizedAt?: string;
  createdAt: string;
  lastScanAt: string | null;
  lastScanId?: string;
  findingCounts: Record<Severity, number>;
  ports: PortRecord[];
  technologies: TechRecord[];
  riskTrend: { date: string; score: number }[];
}

/* ── Scans ────────────────────────────────────────────────────────── */

export interface ScannerConfig {
  id: ScannerId;
  label: string;
  enabled: boolean;
  timeoutSec: number;
  scope: string;
  intensity: 'passive' | 'balanced' | 'thorough';
  description: string;
}

export interface ScanOptions {
  reconnaissance: boolean;
  portDiscovery: boolean;
  serviceDetection: boolean;
  webVulnerabilityScan: boolean;
  cveDetection: boolean;
  technologyDetection: boolean;
  aiAnalysis: boolean;
  rateLimitRps: number;
  maxConcurrency: number;
  followRedirects: boolean;
  respectRobotsTxt: boolean;
  requestTimeoutSec: number;
  userAgent: string;
}

export interface ScanPhase {
  id: ScanPhaseId;
  label: string;
  status: 'pending' | 'active' | 'complete' | 'skipped' | 'failed';
  progress: number;
  startedAt?: string;
  durationSec?: number;
}

export interface ScanLogLine {
  id: string;
  ts: string;
  level: 'info' | 'ok' | 'warn' | 'error' | 'ai';
  scanner?: ScannerId;
  message: string;
}

export interface Scan {
  id: string;
  reference: string;
  assetId: string;
  assetName: string;
  assetHost: string;
  environment: Environment;
  type: ScanType;
  status: ScanStatus;
  startedAt: string;
  completedAt: string | null;
  elapsedSec: number;
  progress: number;
  currentPhase: ScanPhaseId;
  phases: ScanPhase[];
  scanners: { id: ScannerId; label: string; state: 'idle' | 'running' | 'done' | 'failed' | 'skipped' }[];
  options: ScanOptions;
  triggeredBy: string;
  findingCounts: Record<Severity, number>;
}

/* ── Findings / Vulnerabilities ───────────────────────────────────── */

export interface EvidenceBlock {
  label: string;
  kind: 'request' | 'response' | 'output' | 'config' | 'note';
  content: string;
  redacted?: boolean;
}

export interface AIAnalysis {
  findingId: string;
  model: string;
  generatedAt: string;
  confidence: number;
  summary: string;
  threatInterpretation: string;
  rootCause: string;
  potentialImpact: string;
  exploitability: string;
  businessContext: string;
  relatedFindingIds: string[];
  references: { label: string; url: string }[];
  /** AI output is decision support and must be validated by an engineer. */
  requiresAnalystValidation: true;
}

export interface Finding {
  id: string;
  reference: string;
  title: string;
  severity: Severity;
  cvss: number;
  cvssVector: string;
  epss?: number;
  cve: string | null;
  cwe: string | null;
  assetId: string;
  assetName: string;
  assetHost: string;
  environment: Environment;
  source: ScannerId;
  status: FindingStatus;
  detectedAt: string;
  updatedAt: string;
  scanId: string;
  location: string;
  description: string;
  riskAnalysis: string;
  evidence: EvidenceBlock[];
  remediationId?: string;
  verificationId?: string;
  assignee?: string;
  exploitAvailable: boolean;
  internetFacing: boolean;
  tags: string[];
}

/* ── Remediation ──────────────────────────────────────────────────── */

export interface RemediationStep {
  order: number;
  title: string;
  detail: string;
}

export interface Remediation {
  id: string;
  findingId: string;
  findingTitle: string;
  assetId: string;
  assetName: string;
  severity: Severity;
  status: RemediationStatus;
  summary: string;
  problem: string;
  rootCause: string;
  recommendedFix: string;
  patch: { language: string; filename: string; content: string };
  validationSteps: RemediationStep[];
  rollbackPlan: RemediationStep[];
  impact: 'low' | 'moderate' | 'high';
  requiresApproval: boolean;
  requiresRestart: boolean;
  estimatedEffort: string;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  appliedAt?: string;
  generatedByAI: boolean;
}

/* ── Verification ─────────────────────────────────────────────────── */

export interface Verification {
  id: string;
  findingId: string;
  findingTitle: string;
  remediationId: string;
  assetId: string;
  assetName: string;
  severity: Severity;
  result: VerificationResult;
  rescanId: string | null;
  requestedAt: string;
  completedAt: string | null;
  before: { severity: Severity; cvss: number; status: string; evidence: string };
  after: { severity: Severity | null; cvss: number | null; status: string; evidence: string };
  steps: { id: string; label: string; state: 'complete' | 'active' | 'pending' | 'failed'; at?: string }[];
  notes: string;
}

/* ── Reports ──────────────────────────────────────────────────────── */

export type ReportKind = 'executive' | 'technical' | 'compliance' | 'scan';
export type ReportFormat = 'pdf' | 'html' | 'json';
export type ReportStatus = 'ready' | 'generating' | 'queued' | 'failed';

export interface Report {
  id: string;
  name: string;
  kind: ReportKind;
  assetId: string | null;
  assetName: string;
  scanReference?: string;
  generatedAt: string;
  generatedBy: string;
  format: ReportFormat;
  status: ReportStatus;
  sizeKb: number;
  sections: string[];
  summary: {
    findings: Record<Severity, number>;
    postureScore: number;
    period: string;
  };
  classification: 'internal' | 'confidential' | 'restricted';
}

/* ── Activity / audit ─────────────────────────────────────────────── */

export type ActivityAction =
  | 'scan.started'
  | 'scan.completed'
  | 'scan.cancelled'
  | 'finding.updated'
  | 'finding.triaged'
  | 'remediation.proposed'
  | 'remediation.approved'
  | 'remediation.rejected'
  | 'remediation.applied'
  | 'verification.completed'
  | 'report.generated'
  | 'asset.created'
  | 'asset.authorized'
  | 'settings.changed'
  | 'auth.login'
  | 'auth.logout'
  | 'apikey.rotated';

export interface ActivityLog {
  id: string;
  ts: string;
  actor: string;
  actorRole: UserRole;
  action: ActivityAction;
  label: string;
  target: string;
  environment: Environment;
  result: 'success' | 'failure' | 'pending';
  detail: string;
  ip: string;
  sessionId: string;
}

/* ── Dashboard aggregates ─────────────────────────────────────────── */

export interface PostureSummary {
  score: number;
  delta: number;
  grade: string;
  generatedAt: string;
  breakdown: { label: string; score: number; weight: number }[];
}

export interface DashboardSnapshot {
  greetingName: string;
  posture: PostureSummary;
  severityCounts: Record<Severity, number>;
  severityDelta: Record<Severity, number>;
  activeScans: number;
  assets: number;
  openFindings: number;
  meanTimeToRemediateHours: number;
  trend: { date: string; critical: number; high: number; medium: number; low: number }[];
  riskDistribution: { name: string; value: number; severity: Severity }[];
  scanActivity: { date: string; scans: number; findings: number }[];
  recentFindings: Finding[];
  feed: FeedEvent[];
}

export interface FeedEvent {
  id: string;
  ts: string;
  kind: 'scan' | 'finding' | 'ai' | 'remediation' | 'verification' | 'report' | 'system';
  title: string;
  detail: string;
  severity?: Severity;
  href?: string;
}

/* ── AI assistant ─────────────────────────────────────────────────── */

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ts: string;
  citations?: { label: string; href: string }[];
  pending?: boolean;
  /** The reply could not be completed; the composer offers a retry. */
  failed?: boolean;
}

/* ── Settings ─────────────────────────────────────────────────────── */

export interface ApiKey {
  id: string;
  label: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  status: 'active' | 'revoked' | 'expiring';
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'invited' | 'suspended';
  mfaEnabled: boolean;
  lastActiveAt: string;
}

/* ── Generic envelope used by every service ───────────────────────── */

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiEnvelope<T> {
  data: T;
  meta: {
    /** True whenever the payload came from the bundled demo dataset. */
    demo: boolean;
    source: 'mock' | 'live';
    requestedAt: string;
    latencyMs: number;
  };
}
