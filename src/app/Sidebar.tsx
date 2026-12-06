import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, X } from 'lucide-react';
import { cn, timeAgo } from '@/lib/format';
import { IconButton, VistaMark } from '@/ui';
import { useMediaQuery } from './useMediaQuery';
import { useAiConfig, useAssets, useCurrentFindings, useRemediations, useScans } from './data';
import { NAV, type BadgeKey } from './nav';
import { useSession } from './session';

export const SIDEBAR_WIDE = 197;
export const SIDEBAR_NARROW = 56;

function useBadges(): Record<BadgeKey, number> {
  const assets = useAssets().data;
  const scans = useScans().data;
  const findings = useCurrentFindings().data;
  const remediations = useRemediations().data;
  return useMemo(
    () => ({
      assets: assets?.length ?? 0,
      runningScans: scans?.filter((s) => s.status === 'running').length ?? 0,
      openFindings: findings?.filter((f) => f.verify_status !== 'FIXED').length ?? 0,
      remediations: remediations?.filter((r) => r.status !== 'rejected' && r.outcome !== 'verified').length ?? 0,
    }),
    [assets, scans, findings, remediations],
  );
}

const BADGE_TONE: Record<BadgeKey, string> = {
  assets: 'bg-elevated/80 text-ink-muted',
  runningScans: 'bg-accent/[0.12] text-accent',
  openFindings: 'bg-sev-critical/[0.16] text-sev-critical',
  remediations: 'bg-elevated/80 text-ink-muted',
};

const BADGE_LABEL: Record<BadgeKey, string> = {
  assets: 'assets',
  runningScans: 'running',
  openFindings: 'open findings',
  remediations: 'open remediations',
};

/** Static on wide screens; an off-canvas drawer below the lg breakpoint. */
export function Sidebar({ mobileOpen, onMobileClose }: { mobileOpen: boolean; onMobileClose: () => void }): JSX.Element {
  const wide = useMediaQuery('(min-width: 1024px)');

  useEffect(() => {
    if (!mobileOpen || wide) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onMobileClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, wide, onMobileClose]);

  if (wide) return <SidebarPanel />;
  return (
    <AnimatePresence>
      {mobileOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-sidebar bg-canvas/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onMobileClose}
            aria-hidden
          />
          <motion.div
            className="fixed inset-y-0 left-0 z-sidebar"
            initial={{ x: -SIDEBAR_WIDE }}
            animate={{ x: 0 }}
            exit={{ x: -SIDEBAR_WIDE }}
            transition={{ type: 'spring', stiffness: 420, damping: 40 }}
          >
            <SidebarPanel drawer onNavigate={onMobileClose} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SidebarPanel({ drawer, onNavigate }: { drawer?: boolean; onNavigate?: () => void }): JSX.Element {
  const { prefs } = useSession();
  const collapsed = !drawer && prefs.sidebarCollapsed;
  const badges = useBadges();

  return (
    <motion.aside
      className="relative flex h-full shrink-0 flex-col border-r border-line bg-sidebar"
      initial={false}
      animate={{ width: collapsed ? SIDEBAR_NARROW : SIDEBAR_WIDE }}
      transition={{ type: 'spring', stiffness: 380, damping: 38 }}
      aria-label="Main navigation"
    >
      <div className={cn('flex h-[60px] shrink-0 items-center gap-[10px] pl-[18px] pr-3', collapsed && 'justify-center px-0')}>
        <VistaMark size={26} />
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-none">
            <p className="text-[15px] font-bold tracking-[0.24em] text-ink">VISTA</p>
            <p className="mt-[5px] text-[10px] text-ink-muted">Core Model · Intelligence</p>
          </div>
        )}
        {drawer && (
          <IconButton label="Close navigation" onClick={onNavigate}>
            <X className="h-4 w-4" />
          </IconButton>
        )}
      </div>

      <div className="mx-3 h-px bg-line" />
      {!collapsed && (
        <div className="px-3 pt-[12px]">
          <WorkspaceSwitcher />
        </div>
      )}

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 pt-[12px]">
        {NAV.map((group, gi) => (
          <div key={group.label} className={cn(gi > 0 && 'mt-[9px]')}>
            {!collapsed ? (
              <div className="mb-[3px] flex h-[14px] items-center justify-between px-2 text-[9.5px] font-medium uppercase leading-none tracking-[0.16em] text-ink-faint">
                <span>{group.label}</span>
                {group.step && <span className="font-mono tracking-normal">{group.step}</span>}
              </div>
            ) : (
              gi > 0 && <div className="mx-auto mb-2 h-px w-6 bg-line-strong" />
            )}
            <ul>
              {group.items.map((item) => {
                const count = item.badge ? badges[item.badge] : 0;
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      aria-label={count > 0 && item.badge ? `${item.label}, ${count} ${BADGE_LABEL[item.badge]}` : item.label}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex h-[26px] items-center gap-[9px] rounded-[5px] pl-2 pr-2 text-[12.5px] transition-colors',
                          isActive ? 'bg-elevated/70 text-ink' : 'text-ink-muted hover:bg-raised/60 hover:text-ink',
                          collapsed && 'justify-center px-0',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId={drawer ? 'nav-active-drawer' : 'nav-active'}
                              className="absolute -left-3 top-[2px] h-[22px] w-[2px] bg-accent shadow-[0_0_8px_1px_rgb(34_211_238/0.55)]"
                              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                            />
                          )}
                          <Icon className={cn('relative h-[13px] w-[13px] shrink-0', isActive ? 'text-accent' : 'text-ink-muted group-hover:text-ink')} strokeWidth={1.75} />
                          {!collapsed && <span className="relative flex-1 truncate">{item.label}</span>}
                          {count > 0 &&
                            (collapsed ? (
                              <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-accent" />
                            ) : (
                              <span className={cn('relative rounded-[4px] px-[5px] py-px text-[9.5px] font-medium leading-[13px] tabular', BADGE_TONE[item.badge!])}>
                                {item.badge === 'runningScans' ? `${count} running` : count}
                              </span>
                            ))}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="space-y-[13px] px-3 pb-[10px]">
          <AiProviderCard />
          <OperatorCard />
        </div>
      )}
    </motion.aside>
  );
}

/** Which data the console is showing - the real backend, the sample workspace, or nothing. */
function WorkspaceSwitcher(): JSX.Element {
  const { mode, openDemo, closeDemo } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const view =
    mode === 'live'
      ? { dot: 'bg-ok', label: 'Live workspace' }
      : mode === 'demo'
        ? { dot: 'bg-warn', label: 'Demo workspace' }
        : { dot: 'bg-bad', label: 'Offline' };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-[28px] w-full items-center gap-[7px] rounded-[6px] border border-line-strong bg-panel/70 pl-[10px] pr-2 text-[11.5px] text-ink transition-colors hover:border-accent/30"
      >
        <span className={cn('h-[5px] w-[5px] shrink-0 rounded-full', view.dot)} aria-hidden />
        <span className="flex-1 truncate text-left">{view.label}</span>
        <ChevronDown className="h-3 w-3 text-ink-faint" />
      </button>
      {open && (
        <div role="menu" className="absolute inset-x-0 top-8 z-20 overflow-hidden rounded-lg border border-line-strong bg-panel shadow-pop">
          {mode === 'live' && <p className="px-3 py-2.5 text-xs text-ink-muted">Connected to the VISTA backend. Every figure is from your own scans.</p>}
          {mode === 'offline' && (
            <button role="menuitem" onClick={() => (setOpen(false), openDemo())} className="block w-full px-3 py-2.5 text-left text-xs text-ink hover:bg-raised">
              Open demo workspace
              <span className="mt-0.5 block text-2xs text-ink-faint">Illustrative demo data, not live</span>
            </button>
          )}
          {mode === 'demo' && (
            <button role="menuitem" onClick={() => (setOpen(false), closeDemo())} className="block w-full px-3 py-2.5 text-left text-xs text-ink hover:bg-raised">
              Leave demo workspace
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Real provider state: the configuration the backend reports, and when it was last read. */
function AiProviderCard(): JSX.Element {
  const { mode } = useSession();
  const config = useAiConfig();
  useMinuteTick();
  const ready = Boolean(config.data?.settings.enabled && config.data.key.configured);
  const state =
    mode === 'demo'
      ? 'Not used in demo workspace'
      : mode !== 'live'
        ? 'Unavailable'
        : config.loading
          ? 'Checking…'
          : ready
            ? 'Configured'
            : config.data
              ? config.data.settings.enabled
                ? 'Needs an API key'
                : 'Disabled'
              : 'Unavailable';
  const checked = mode === 'live' && config.updatedAt ? ` · checked ${timeAgo(new Date(config.updatedAt).toISOString())}` : '';
  return (
    <NavLink to="/settings" className="block rounded-[7px] border border-line-strong bg-panel/60 px-[10px] py-[8px] transition-colors hover:border-accent/30">
      <div className="flex items-center justify-between gap-2 text-[10.5px] leading-[14px]">
        <span className="flex items-center gap-[6px] text-ink-muted">
          <span className={cn('h-[5px] w-[5px] rounded-full', ready ? 'bg-ok' : 'bg-ink-faint')} aria-hidden />
          AI provider
        </span>
        <span className="text-ink">NVIDIA NIM</span>
      </div>
      <p className="mt-[3px] truncate text-[10px] leading-[14px] text-ink-faint">
        {state}
        {checked}
      </p>
    </NavLink>
  );
}

/** Re-renders once a minute so relative times ("2 min ago") stay true. */
function useMinuteTick(): void {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), 60_000);
    return () => window.clearInterval(t);
  }, []);
}

function OperatorCard(): JSX.Element | null {
  const { operator, signOut } = useSession();
  if (!operator) return null;
  return (
    <div className="group flex items-center gap-[9px] pl-[3px]">
      <div className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-primary/30 text-[10.5px] font-semibold uppercase text-ink ring-1 ring-primary/40" title={operator}>
        {operator.slice(0, 1)}
      </div>
      <div className="min-w-0 flex-1 leading-[13px]">
        <p className="truncate text-[11px] text-ink">{operator}</p>
        <p className="text-[10px] text-ink-faint">Security analyst</p>
      </div>
      <IconButton label="Sign out" onClick={signOut} className="opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100">
        <LogOut className="h-3.5 w-3.5" />
      </IconButton>
    </div>
  );
}
