import type { AssetType, Environment, FindingStatus, RemediationStatus, ScannerId, Severity, VerificationResult } from '@/types';

export const SEVERITY_ORDER: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  info: 'Info',
};

/**
 * Severity is an ordered status scale, never a categorical series set: every
 * mark that uses it also carries the severity word, in a legend, a direct
 * label or a badge. These five steps were checked against the #0a0f19 chart
 * surface for colour-vision separation, normal-vision separation and contrast.
 */
export const SEVERITY_HEX: Record<Severity, string> = {
  critical: '#ff5c78',
  high: '#ff9a3c',
  medium: '#ffe066',
  low: '#63a8ff',
  info: '#8296b4',
};

/** Tailwind class trios: text, background wash, border. */
export const SEVERITY_CLASS: Record<Severity, string> = {
  critical: 'text-sev-critical bg-sev-critical/10 border-sev-critical/30',
  high: 'text-sev-high bg-sev-high/10 border-sev-high/30',
  medium: 'text-sev-medium bg-sev-medium/10 border-sev-medium/30',
  low: 'text-sev-low bg-sev-low/10 border-sev-low/30',
  info: 'text-sev-info bg-sev-info/10 border-sev-info/30',
};

export const SEVERITY_DOT: Record<Severity, string> = {
  critical: 'bg-sev-critical',
  high: 'bg-sev-high',
  medium: 'bg-sev-medium',
  low: 'bg-sev-low',
  info: 'bg-sev-info',
};

export function severityFromCvss(cvss: number): Severity {
  if (cvss >= 9) return 'critical';
  if (cvss >= 7) return 'high';
  if (cvss >= 4) return 'medium';
  if (cvss > 0) return 'low';
  return 'info';
}

export const FINDING_STATUS_LABEL: Record<FindingStatus, string> = {
  open: 'Open',
  triaged: 'Triaged',
  'in-remediation': 'In remediation',
  'awaiting-verification': 'Awaiting verification',
  resolved: 'Resolved',
  'accepted-risk': 'Accepted risk',
  'false-positive': 'False positive',
};

export const FINDING_STATUS_CLASS: Record<FindingStatus, string> = {
  open: 'text-sev-critical/90 bg-sev-critical/10 border-sev-critical/25',
  triaged: 'text-accent bg-accent/10 border-accent/25',
  'in-remediation': 'text-accent-blue bg-accent-blue/10 border-accent-blue/25',
  'awaiting-verification': 'text-sev-medium bg-sev-medium/10 border-sev-medium/25',
  resolved: 'text-state-ok bg-state-ok/10 border-state-ok/25',
  'accepted-risk': 'text-ink-muted bg-white/5 border-hairline',
  'false-positive': 'text-ink-faint bg-white/5 border-hairline',
};

export const REMEDIATION_STATUS_LABEL: Record<RemediationStatus, string> = {
  recommended: 'Recommended',
  'pending-approval': 'Pending approval',
  approved: 'Approved',
  applied: 'Applied',
  'verification-required': 'Verification required',
  verified: 'Verified',
  rejected: 'Rejected',
  'rolled-back': 'Rolled back',
};

export const REMEDIATION_STATUS_CLASS: Record<RemediationStatus, string> = {
  recommended: 'text-accent bg-accent/10 border-accent/25',
  'pending-approval': 'text-sev-medium bg-sev-medium/10 border-sev-medium/25',
  approved: 'text-accent-blue bg-accent-blue/10 border-accent-blue/25',
  applied: 'text-accent-blue bg-accent-blue/10 border-accent-blue/25',
  'verification-required': 'text-sev-high bg-sev-high/10 border-sev-high/25',
  verified: 'text-state-ok bg-state-ok/10 border-state-ok/25',
  rejected: 'text-sev-critical bg-sev-critical/10 border-sev-critical/25',
  'rolled-back': 'text-ink-muted bg-white/5 border-hairline',
};

export const VERIFICATION_LABEL: Record<VerificationResult, string> = {
  fixed: 'Fixed',
  'still-vulnerable': 'Still vulnerable',
  'partially-resolved': 'Partially resolved',
  'verification-failed': 'Verification failed',
  pending: 'Pending',
};

export const VERIFICATION_CLASS: Record<VerificationResult, string> = {
  fixed: 'text-state-ok bg-state-ok/10 border-state-ok/30',
  'still-vulnerable': 'text-sev-critical bg-sev-critical/10 border-sev-critical/30',
  'partially-resolved': 'text-sev-medium bg-sev-medium/10 border-sev-medium/30',
  'verification-failed': 'text-sev-high bg-sev-high/10 border-sev-high/30',
  pending: 'text-accent bg-accent/10 border-accent/30',
};

export const ENV_LABEL: Record<Environment, string> = {
  production: 'Production',
  staging: 'Staging',
  lab: 'Lab',
};

export const ENV_CLASS: Record<Environment, string> = {
  production: 'text-sev-critical/90 border-sev-critical/30 bg-sev-critical/10',
  staging: 'text-sev-medium border-sev-medium/30 bg-sev-medium/10',
  lab: 'text-accent border-accent/30 bg-accent/10',
};

export const ASSET_TYPE_LABEL: Record<AssetType, string> = {
  'web-app': 'Web Application',
  api: 'API',
  domain: 'Domain',
  ip: 'IP Address',
  cloud: 'Cloud Asset',
};

export const SCANNER_LABEL: Record<ScannerId, string> = {
  nmap: 'Nmap',
  nuclei: 'Nuclei',
  nikto: 'Nikto',
  zap: 'OWASP ZAP',
  'ai-engine': 'AI Engine',
};

export function riskBand(score: number): { label: string; className: string; hex: string } {
  if (score >= 75) return { label: 'Severe', className: 'text-sev-critical', hex: SEVERITY_HEX.critical };
  if (score >= 55) return { label: 'Elevated', className: 'text-sev-high', hex: SEVERITY_HEX.high };
  if (score >= 35) return { label: 'Moderate', className: 'text-sev-medium', hex: SEVERITY_HEX.medium };
  if (score > 0) return { label: 'Low', className: 'text-sev-low', hex: SEVERITY_HEX.low };
  return { label: 'Not assessed', className: 'text-ink-faint', hex: SEVERITY_HEX.info };
}
