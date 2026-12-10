import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Moon, Sun, X } from 'lucide-react';
import { cn, timeAgo } from '@/lib/format';
import { IconButton, VistaMark } from '@/ui';
import { useMediaQuery } from './useMediaQuery';
import { useAiConfig, useAssets, useCurrentFindings, useRemediations, useScans } from './data';
import { NAV, type BadgeKey } from './nav';
import { useSession } from './session';

export const SIDEBAR_WIDE = 228;
export const SIDEBAR_NARROW = 64;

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
  assets: 'bg-ink/[0.07] text-ink-muted',
  runningScans: 'bg-accent/[0.14] text-accent',
  openFindings: 'bg-sev-critical/[0.14] text-sev-critical',
  remediations: 'bg-ink/[0.07] text-ink-muted',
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
      // A floating panel: inset from the window edge, rounded, softly lit from the top.
      className={cn(
        'relative flex shrink-0 flex-col overflow-hidden bg-sidebar',
        drawer ? 'h-full border-r border-line' : 'my-3 ml-3 h-[calc(100%-24px)] rounded-2xl border border-line-panel shadow-card',
      )}
      style={{ backgroundImage: 'linear-gradient(180deg, rgb(var(--c-accent) / 0.05), transparent 220px)' }}
      initial={false}
      animate={{ width: collapsed ? SIDEBAR_NARROW : SIDEBAR_WIDE }}
      transition={{ type: 'spring', stiffness: 380, damping: 38 }}
      aria-label="Main navigation"
    >
      <div className={cn('flex h-[68px] shrink-0 items-center gap-3 pl-5 pr-3', collapsed && 'justify-center px-0')}>
        <motion.div whileHover={{ rotate: 90, scale: 1.06 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
          <VistaMark size={30} />
        </motion.div>
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-none">
            <p className="font-display text-[18px] font-bold tracking-[0.22em] text-ink">VISTA</p>
            <p className="mt-[6px] text-[10.5px] tracking-[0.02em] text-ink-faint">Security intelligence</p>
          </div>
        )}
        {drawer && (
          <IconButton label="Close navigation" onClick={onNavigate}>
            <X className="h-4 w-4" />
          </IconButton>
        )}
      </div>

      <div className="mx-4 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />
      {!collapsed && (
        <div className="px-4 pt-4">
          <WorkspaceSwitcher />
        </div>
      )}

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 pt-4">
        {NAV.map((group, gi) => (
          <div key={group.label} className={cn(gi > 0 && 'mt-4')}>
            {!collapsed ? (
              <div className="mb-1.5 flex h-4 items-center justify-between px-3 text-[10px] font-semibold uppercase leading-none tracking-[0.14em] text-ink-faint">
                <span>{group.label}</span>
                {group.step && <span className="font-mono text-[9.5px] tracking-normal opacity-70">{group.step}</span>}
              </div>
            ) : (
              gi > 0 && <div className="mx-auto mb-3 h-px w-7 bg-line-strong" />
            )}
            <ul className="space-y-0.5">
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
                          'group relative flex h-[34px] items-center gap-2.5 rounded-lg pl-1.5 pr-2 text-[13px] transition-colors duration-200',
                          isActive ? 'font-semibold text-white' : 'text-ink-muted hover:bg-ink/[0.05] hover:text-ink',
                          collapsed && 'justify-center px-0',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            // One pill glides between items as the route changes.
                            <motion.span
                              layoutId={drawer ? 'nav-active-drawer' : 'nav-active'}
                              className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary to-accent-deep shadow-[0_8px_20px_-8px_rgb(var(--c-primary)/0.8)]"
                              transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                            />
                          )}
                          <span
                            className={cn(
                              'relative flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-md transition-colors duration-200',
                              isActive ? 'bg-white/20 text-white' : 'text-ink-faint group-hover:text-ink',
                            )}
                          >
                            <Icon className="nav-icon h-[15px] w-[15px]" strokeWidth={isActive ? 2 : 1.75} />
                          </span>
                          {!collapsed && <span className="relative flex-1 truncate">{item.label}</span>}
                          {count > 0 &&
                            (collapsed ? (
                              <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-sidebar" />
                            ) : (
                              <span className={cn('relative min-w-[20px] rounded-full px-[7px] text-center text-[10px] font-semibold leading-[17px] tabular', isActive ? 'bg-white/20 text-white' : BADGE_TONE[item.badge!])}>
                                {item.badge === 'runningScans' && <span className="mr-1 inline-block h-[5px] w-[5px] animate-pulse rounded-full bg-accent align-middle" aria-hidden />}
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

      {!collapsed ? (
        <div className="space-y-3 px-4 pb-4 pt-3">
          <AiProviderCard />
          <ThemeSwitch />
          <OperatorCard />
        </div>
      ) : (
        <div className="flex justify-center pb-4">
          <ThemeSwitch compact />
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
        className="flex h-[34px] w-full items-center gap-2 rounded-lg border border-line-strong bg-panel/70 pl-3 pr-2.5 text-[12.5px] text-ink transition-colors hover:border-accent/40"
      >
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
          {mode === 'live' && <span className={cn('absolute inset-0 animate-ping rounded-full opacity-60', view.dot)} />}
          <span className={cn('relative h-2 w-2 rounded-full', view.dot)} />
        </span>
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
    <NavLink to="/settings" className="block rounded-lg border border-line-strong bg-gradient-to-br from-ai/[0.08] to-transparent px-3 py-2.5 transition-colors hover:border-ai/40">
      <div className="flex items-center justify-between gap-2 text-[11.5px] leading-[15px]">
        <span className="flex items-center gap-2 text-ink-muted">
          <span className={cn('h-1.5 w-1.5 rounded-full', ready ? 'bg-ok' : 'bg-ink-faint')} aria-hidden />
          AI provider
        </span>
        <span className="font-medium text-ink">NVIDIA NIM</span>
      </div>
      <p className="mt-1 truncate text-[10.5px] leading-[14px] text-ink-faint">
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
    <div className="group flex items-center gap-2.5 border-t border-line pt-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-ai text-[12px] font-semibold uppercase text-white shadow-glow-primary" title={operator}>
        {operator.slice(0, 1)}
      </div>
      <div className="min-w-0 flex-1 leading-[15px]">
        <p className="truncate text-[12.5px] font-medium text-ink">{operator}</p>
        <p className="text-[11px] text-ink-faint">Security analyst</p>
      </div>
      <IconButton label="Sign out" onClick={signOut} className="opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100">
        <LogOut className="h-3.5 w-3.5" />
      </IconButton>
    </div>
  );
}

/** Dark / light theme switch: a sliding thumb, the icon turns as it changes. */
export function ThemeSwitch({ compact }: { compact?: boolean }): JSX.Element {
  const { prefs, setPrefs } = useSession();
  const light = prefs.theme === 'light';
  const toggle = (): void => setPrefs({ theme: light ? 'dark' : 'light' });
  const size = compact ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5';
  const icon = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={prefs.theme}
        initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="flex"
      >
        {light ? <Sun className={size} strokeWidth={2.25} /> : <Moon className={size} strokeWidth={2.25} />}
      </motion.span>
    </AnimatePresence>
  );
  if (compact)
    return (
      <button onClick={toggle} aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} title="Theme" className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong text-ink-muted transition-colors hover:border-accent/40 hover:text-accent">
        {icon}
      </button>
    );
  return (
    <button
      onClick={toggle}
      role="switch"
      aria-checked={light}
      aria-label="Light theme"
      className="flex h-[34px] w-full items-center justify-between rounded-lg border border-line-strong px-3 text-[12px] text-ink-muted transition-colors hover:border-accent/40 hover:text-ink"
    >
      <span>{light ? 'Light theme' : 'Dark theme'}</span>
      <span className={cn('relative flex h-[20px] w-[38px] items-center rounded-full p-[2px] transition-colors duration-300', light ? 'bg-warn/25' : 'bg-primary/25')}>
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          className={cn('flex h-4 w-4 items-center justify-center rounded-full shadow-sm', light ? 'ml-auto bg-warn text-white' : 'bg-primary text-white')}
        >
          {icon}
        </motion.span>
      </span>
    </button>
  );
}
