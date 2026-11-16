import { Activity, BrainCircuit, Bug, Cpu, FileText, Gauge, Network, Radar, Server, SlidersHorizontal, Wrench, type LucideIcon } from 'lucide-react';

export type BadgeKey = 'runningScans' | 'p1' | 'awaitingApproval';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  description: string;
  badge?: BadgeKey;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Grouped by the pipeline: scan → understand → prioritize → remediate → verify. */
export const NAV: NavGroup[] = [
  {
    label: 'Command',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: Gauge, description: 'Security posture and pipeline status' }],
  },
  {
    label: 'Scan',
    items: [
      { to: '/scans', label: 'Scans', icon: Radar, description: 'Launch scans and watch them run', badge: 'runningScans' },
      { to: '/assets', label: 'Assets', icon: Server, description: 'Authorized targets' },
      { to: '/attack-surface', label: 'Attack Surface', icon: Network, description: 'Hosts, ports, services and exposure paths' },
    ],
  },
  {
    label: 'Understand',
    items: [
      { to: '/vulnerabilities', label: 'Vulnerabilities', icon: Bug, description: 'Every finding, ranked by priority', badge: 'p1' },
      { to: '/analyst', label: 'AI Analyst', icon: BrainCircuit, description: 'NVIDIA NIM analysis and briefings' },
    ],
  },
  {
    label: 'Remediate',
    items: [{ to: '/remediation', label: 'Remediation', icon: Wrench, description: 'Plans, approvals and verification', badge: 'awaitingApproval' }],
  },
  {
    label: 'Evidence',
    items: [
      { to: '/reports', label: 'Reports', icon: FileText, description: 'PDF, JSON and CSV reports' },
      { to: '/activity', label: 'Activity', icon: Activity, description: 'Audit timeline' },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/tools', label: 'Tools', icon: Cpu, description: 'Scanner engines and diagnostics' },
      { to: '/settings', label: 'Settings', icon: SlidersHorizontal, description: 'AI provider, scanners, security' },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV.flatMap((g) => g.items);

export const navItemFor = (pathname: string): NavItem | undefined =>
  NAV_ITEMS.find((i) => pathname === i.to || pathname.startsWith(`${i.to}/`));
