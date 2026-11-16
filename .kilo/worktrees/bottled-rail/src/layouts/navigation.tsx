import {
  LayoutDashboard,
  Crosshair,
  ScanLine,
  ShieldAlert,
  BrainCircuit,
  Wrench,
  BadgeCheck,
  FileText,
  Boxes,
  ScrollText,
  Settings2,
} from 'lucide-react';
import type { ReactNode } from 'react';

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  /** Shown as a count chip when non-zero. */
  badgeKey?: 'criticals' | 'activeScans' | 'pendingApprovals' | 'verificationsDue';
  end?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-[17px] w-[17px]" />, end: true }],
  },
  {
    label: 'Attack surface',
    items: [
      { to: '/targets', label: 'Targets', icon: <Crosshair className="h-[17px] w-[17px]" /> },
      { to: '/assets', label: 'Assets', icon: <Boxes className="h-[17px] w-[17px]" /> },
    ],
  },
  {
    label: 'Testing',
    items: [
      { to: '/scans', label: 'Scans', icon: <ScanLine className="h-[17px] w-[17px]" />, badgeKey: 'activeScans' },
      {
        to: '/vulnerabilities',
        label: 'Vulnerabilities',
        icon: <ShieldAlert className="h-[17px] w-[17px]" />,
        badgeKey: 'criticals',
      },
    ],
  },
  {
    label: 'Intelligence',
    items: [{ to: '/ai', label: 'AI Intelligence', icon: <BrainCircuit className="h-[17px] w-[17px]" /> }],
  },
  {
    label: 'Response',
    items: [
      { to: '/remediation', label: 'Remediation', icon: <Wrench className="h-[17px] w-[17px]" />, badgeKey: 'pendingApprovals' },
      {
        to: '/verification',
        label: 'Verification',
        icon: <BadgeCheck className="h-[17px] w-[17px]" />,
        badgeKey: 'verificationsDue',
      },
    ],
  },
  {
    label: 'Records',
    items: [
      { to: '/reports', label: 'Reports', icon: <FileText className="h-[17px] w-[17px]" /> },
      { to: '/activity', label: 'Activity', icon: <ScrollText className="h-[17px] w-[17px]" /> },
    ],
  },
  {
    label: 'Configuration',
    items: [{ to: '/settings', label: 'Settings', icon: <Settings2 className="h-[17px] w-[17px]" /> }],
  },
];

export const FLAT_NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** Bottom bar on phones — the five destinations that carry the daily loop. */
export const MOBILE_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard className="h-5 w-5" />, end: true },
  { to: '/scans', label: 'Scans', icon: <ScanLine className="h-5 w-5" /> },
  { to: '/vulnerabilities', label: 'Findings', icon: <ShieldAlert className="h-5 w-5" /> },
  { to: '/remediation', label: 'Fix', icon: <Wrench className="h-5 w-5" /> },
  { to: '/ai', label: 'Ask', icon: <BrainCircuit className="h-5 w-5" /> },
];

export const BREADCRUMB_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  targets: 'Targets & Assets',
  assets: 'Asset Inventory',
  new: 'Add Target',
  scans: 'Scans',
  configure: 'Scan Configuration',
  vulnerabilities: 'Vulnerabilities',
  ai: 'VISTA Intelligence',
  remediation: 'Remediation Center',
  verification: 'Verification',
  reports: 'Reports',
  activity: 'Activity & Audit Log',
  settings: 'Settings',
};
