import { Activity, Clock, Cpu, EyeOff, Database, FileSearch, FileText, Gauge, ListChecks, Lock, Orbit, ScatterChart, Share2, SlidersHorizontal, Waypoints, Wrench, type LucideIcon } from 'lucide-react';

export type BadgeKey = 'assets' | 'runningScans' | 'openFindings' | 'remediations';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  description: string;
  badge?: BadgeKey;
}

export interface NavGroup {
  label: string;
  /** The pipeline step number shown beside the group label. */
  step?: string;
  items: NavItem[];
}

/** Grouped by the pipeline: discover → scan → analyze → remediate → report. */
export const NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: Gauge, description: 'Security posture and pipeline status' }],
  },
  {
    label: 'Discover',
    step: '01',
    items: [
      { to: '/recon', label: 'Reconnaissance', icon: ScatterChart, description: 'Sweep authorized ranges for live hosts' },
      { to: '/assets', label: 'Assets', icon: Database, description: 'Authorized targets', badge: 'assets' },
      { to: '/attack-surface', label: 'Attack Surface', icon: Share2, description: 'Hosts, ports, services and exposure paths' },
    ],
  },
  {
    label: 'Scan',
    step: '02',
    items: [
      { to: '/scans', label: 'Scanning', icon: Activity, description: 'Launch scans and watch them run', badge: 'runningScans' },
      { to: '/blind-spots', label: 'Blind Spots', icon: EyeOff, description: 'What has not been checked yet' },
    ],
  },
  {
    label: 'Analyze',
    step: '03',
    items: [
      { to: '/vulnerabilities', label: 'Vulnerabilities', icon: Lock, description: 'Every finding, ranked by priority', badge: 'openFindings' },
      { to: '/attack-paths', label: 'Attack Paths', icon: Waypoints, description: 'Findings that are worse together' },
      { to: '/analyst', label: 'AI Analysis', icon: Orbit, description: 'AI analysis and briefings' },
    ],
  },
  {
    label: 'Remediate',
    step: '04',
    items: [
      { to: '/remediation', label: 'Remediation', icon: Wrench, description: 'Plans, approvals and verification', badge: 'remediations' },
      { to: '/fix-simulator', label: 'Fix Simulator', icon: ListChecks, description: 'See what fixing something would change' },
    ],
  },
  {
    label: 'Report',
    step: '05',
    items: [
      { to: '/reports', label: 'Reports', icon: FileText, description: 'PDF, JSON and CSV reports' },
      { to: '/activity', label: 'Activity', icon: Clock, description: 'Audit timeline' },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/settings', label: 'Settings', icon: SlidersHorizontal, description: 'AI provider, scanners, security' },
    ],
  },
];

/**
 * Pages that keep their routes but are not in the sidebar (the approved
 * references don't show them). They are reachable from the command palette
 * (Ctrl K) and from Settings → Scanners. `group` places them in the breadcrumb.
 */
export const EXTRA_NAV: (NavItem & { group: string })[] = [
  { to: '/pdf-scanner', label: 'PDF Scanner', icon: FileSearch, description: 'Static analysis of untrusted PDF files', group: 'Analyze' },
  { to: '/tools', label: 'Tools', icon: Cpu, description: 'Scanner engines and diagnostics', group: 'System' },
];

/** Every page: the sidebar's and the extra ones, for search and breadcrumbs. */
export const NAV_ITEMS: NavItem[] = [...NAV.flatMap((g) => g.items), ...EXTRA_NAV];

const at = (pathname: string, i: NavItem): boolean => pathname === i.to || pathname.startsWith(`${i.to}/`);

export const navItemFor = (pathname: string): NavItem | undefined => NAV_ITEMS.find((i) => at(pathname, i));

export const navGroupFor = (pathname: string): NavGroup | undefined => {
  const extra = EXTRA_NAV.find((i) => at(pathname, i));
  if (extra) return NAV.find((g) => g.label === extra.group);
  return NAV.find((g) => g.items.some((i) => at(pathname, i)));
};
