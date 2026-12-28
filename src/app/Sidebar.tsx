import { aiConfigured } from '@/components/AiProviderName';
import { AiProviderName } from '@/components/AiProviderName';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Moon, Sun, X } from 'lucide-react';
import { cn, timeAgo } from '@/lib/format';
import { IconButton, VistaMark } from '@/ui';
import { useMediaQuery } from './useMediaQuery';
import { useAiConfig, useAssets, useCurrentFindings, useRemediations, useScans } from './data';
import { NAV, navGroupFor, type BadgeKey, type NavGroup, type NavItem } from './nav';
import { useSession } from './session';
import { isOpen } from '@/lib/priority';

export const SIDEBAR_WIDE = 244;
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
      openFindings: findings?.filter(isOpen).length ?? 0,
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

/** One page in the menu, with its live count. */
function NavRow({ item, count, collapsed, drawer, hovered, onHover, onNavigate }: {
  item: NavItem;
  count: number;
  collapsed: boolean;
  drawer?: boolean;
  hovered: boolean;
  onHover: () => void;
  onNavigate?: () => void;
}): JSX.Element {
  const Icon = item.icon;
  return (
    <li onMouseEnter={onHover}>
      <NavLink
        to={item.to}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        aria-label={count > 0 && item.badge ? `${item.label}, ${count} ${BADGE_LABEL[item.badge]}` : item.label}
        className={({ isActive }) =>
          cn(
            'group relative flex h-[36px] items-center gap-3 rounded-xl pl-2 pr-2.5 text-[13.5px] transition-colors duration-200',
            isActive ? 'font-semibold text-on-primary' : 'text-ink-muted hover:text-ink',
            collapsed && 'justify-center px-0',
          )
        }
      >
        {({ isActive }) => (
          <>
            {!isActive && hovered && (
              <motion.span
                layoutId={drawer ? 'nav-hover-drawer' : 'nav-hover'}
                className="absolute inset-0 rounded-xl bg-ink/[0.06]"
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
              />
            )}
            {isActive && (
              // One pill glides between items as the route changes.
              <motion.span
                layoutId={drawer ? 'nav-active-drawer' : 'nav-active'}
                className="absolute inset-0 rounded-xl bg-primary"
                transition={{ type: 'spring', stiffness: 480, damping: 38 }}
              />
            )}
            <span
              className={cn(
                'relative flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-md transition-colors duration-200',
                isActive ? 'text-on-primary' : 'text-ink-faint group-hover:text-ink',
              )}
            >
              {/* the icon gives a small spring when its page becomes active */}
              <motion.span key={String(isActive)} className="flex" initial={isActive ? { scale: 0.6, rotate: -20 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
                <Icon className="nav-icon h-[18px] w-[18px]" strokeWidth={isActive ? 2.1 : 1.75} />
              </motion.span>
            </span>
            {!collapsed && <span className="relative flex-1 truncate">{item.label}</span>}
            {count > 0 &&
              (collapsed ? (
                <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-sidebar" />
              ) : (
                <CountBadge badge={item.badge!} count={count} active={isActive} />
              ))}
          </>
        )}
      </NavLink>
    </li>
  );
}

function CountBadge({ badge, count, active }: { badge: BadgeKey; count: number; active?: boolean }): JSX.Element {
  return (
    <span className={cn('relative min-w-[20px] rounded-full px-[7px] text-center text-[10px] font-semibold leading-[17px] tabular', active ? 'bg-on-primary/10 text-on-primary' : BADGE_TONE[badge])}>
      {badge === 'runningScans' && <span className="mr-1 inline-block h-[5px] w-[5px] animate-pulse rounded-full bg-accent align-middle" aria-hidden />}
      {count}
    </span>
  );
}

/** A pipeline step: click it and its pages open underneath. */
function NavSection({ group, open, current, badges, onToggle, children }: {
  group: NavGroup;
  open: boolean;
  /** The page on screen is in this group. */
  current: boolean;
  badges: Record<BadgeKey, number>;
  onToggle: () => void;
  children: ReactNode;
}): JSX.Element {
  const id = `nav-${group.label.toLowerCase()}`;
  const Icon = group.icon!;
  // Folded away, the group still says what needs attention inside it.
  const waiting = open ? [] : group.items.filter((i) => i.badge && badges[i.badge] > 0);
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        aria-label={[group.label, ...waiting.map((i) => `${badges[i.badge!]} ${BADGE_LABEL[i.badge!]}`)].join(', ')}
        className={cn('group flex h-[38px] w-full items-center gap-3 rounded-xl pl-2 pr-2.5 text-[13.5px] transition-colors duration-200 hover:bg-ink/[0.06] hover:text-ink', open || current ? 'font-medium text-ink' : 'text-ink-muted')}
      >
        <span className={cn('flex h-[24px] w-[24px] shrink-0 items-center justify-center', current ? 'text-accent' : 'text-ink-faint group-hover:text-ink')}>
          <Icon className="nav-icon h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>
        <span className="flex-1 truncate text-left">{group.label}</span>
        {waiting.map((i) => <CountBadge key={i.to} badge={i.badge!} count={badges[i.badge!]} />)}
        <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform duration-200', !open && '-rotate-90')} aria-hidden />
      </button>
      {/* CSS opens it, so no animation callback can leave it stuck; hidden rows also leave the tab order */}
      <div id={id} className={cn('grid transition-[grid-template-rows,visibility] duration-200 ease-out motion-reduce:transition-none', open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]')}>
        <div className="min-h-0 overflow-hidden">
          <ul className="ml-[19px] space-y-px border-l border-line-strong py-1 pl-2">{children}</ul>
        </div>
      </div>
    </div>
  );
}

function SidebarPanel({ drawer, onNavigate }: { drawer?: boolean; onNavigate?: () => void }): JSX.Element {
  const { pathname } = useLocation();
  const menu = useRef<HTMLElement>(null);
  // One group is open at a time, and it follows the page on screen.
  const here = navGroupFor(pathname)?.label ?? null;
  const [openGroup, setOpenGroup] = useState<string | null>(here);
  useEffect(() => setOpenGroup(here), [here]);
  // The menu scrolls on shorter windows: keep the current page's item in view, once its group has opened.
  useEffect(() => {
    const t = window.setTimeout(() => menu.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' }), 220);
    return () => window.clearTimeout(t);
  }, [pathname]);

  const { prefs } = useSession();
  const collapsed = !drawer && prefs.sidebarCollapsed;
  const badges = useBadges();
  // The hover highlight glides between items, like the active pill.
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <motion.aside
      // A floating panel: inset from the window edge, rounded, softly lit from the top.
      className={cn(
        'relative flex shrink-0 flex-col overflow-hidden bg-sidebar font-nav',
        drawer ? 'h-full border-r border-line' : 'card my-3 ml-3 h-[calc(100%-24px)]',
      )}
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
            <p className="font-brand text-[17px] font-bold tracking-[0.06em] text-ink">VISTA</p>
            <p className="mt-[6px] text-[10.5px] tracking-[0.02em] text-ink-faint">Security intelligence</p>
          </div>
        )}
        {drawer && (
          <IconButton label="Close navigation" onClick={onNavigate}>
            <X className="h-4 w-4" />
          </IconButton>
        )}
      </div>


      {!collapsed && (
        <div className="px-4 pt-4">
          <WorkspaceSwitcher />
        </div>
      )}

      <nav ref={menu} className="flex-1 overflow-y-auto overflow-x-hidden px-3 pt-4">
        <div className={cn('space-y-[3px]', collapsed && 'space-y-px')} onMouseLeave={() => setHovered(null)}>
          {NAV.map((group, gi) => {
            const rows = group.items.map((item) => (
              <NavRow
                key={item.to}
                item={item}
                count={item.badge ? badges[item.badge] : 0}
                collapsed={collapsed}
                drawer={drawer}
                hovered={hovered === item.to}
                onHover={() => setHovered(item.to)}
                onNavigate={onNavigate}
              />
            ));
            // The narrow rail shows every page as an icon; there is no room to unfold.
            if (collapsed || !group.icon) {
              return (
                <div key={group.label}>
                  {collapsed && gi > 0 && <div className="mx-auto my-2.5 h-px w-7 bg-line-strong" />}
                  <ul className="space-y-px">{rows}</ul>
                </div>
              );
            }
            return (
              <NavSection
                key={group.label}
                group={group}
                open={openGroup === group.label}
                current={here === group.label}
                badges={badges}
                onToggle={() => setOpenGroup((o) => (o === group.label ? null : group.label))}
              >
                {rows}
              </NavSection>
            );
          })}
        </div>
      </nav>

      {!collapsed ? (
        <div className="space-y-3 px-4 pb-4 pt-3">
          <AiProviderCard />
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
        className="flex h-[38px] w-full items-center gap-2 rounded-xl bg-raised pl-3 pr-2.5 text-[13px] text-ink transition-colors hover:bg-elevated"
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
  const ready = Boolean(config.data && aiConfigured(config.data));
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
    <NavLink to="/settings" className="block rounded-xl bg-raised px-3 py-2.5 transition-colors hover:bg-elevated">
      <div className="flex items-center justify-between gap-2 text-[11.5px] leading-[15px]">
        <span className="flex items-center gap-2 text-ink-muted">
          <span className={cn('h-1.5 w-1.5 rounded-full', ready ? 'bg-ok' : 'bg-ink-faint')} aria-hidden />
          AI provider
        </span>
        <span className="font-medium text-ink"><AiProviderName /></span>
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
  if (!operator) return <ThemeSwitch />;
  return (
    <div className="group flex items-center gap-2.5 border-t border-line pt-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-[12px] font-semibold uppercase text-on-primary" title={operator}>
        {operator.slice(0, 1)}
      </div>
      <div className="min-w-0 flex-1 leading-[15px]">
        <p className="truncate text-[12.5px] font-medium text-ink">{operator}</p>
        <p className="text-[11px] text-ink-faint">Security analyst</p>
      </div>
      <ThemeSwitch compact />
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
      <button onClick={toggle} aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} title={light ? 'Switch to dark theme' : 'Switch to light theme'} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-raised text-ink-muted transition-colors hover:bg-elevated hover:text-ink">
        {icon}
      </button>
    );
  return (
    <button
      onClick={toggle}
      role="switch"
      aria-checked={light}
      aria-label="Light theme"
      className="flex h-[38px] w-full items-center justify-between rounded-xl bg-raised px-3 text-[13px] text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
    >
      <span>{light ? 'Light theme' : 'Dark theme'}</span>
      <span className={cn('relative flex h-[20px] w-[38px] items-center rounded-full p-[2px] transition-colors duration-300', light ? 'bg-primary/40' : 'bg-ink/10')}>
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          className={cn('flex h-4 w-4 items-center justify-center rounded-full shadow-sm', light ? 'ml-auto bg-ink text-canvas' : 'bg-primary text-on-primary')}
        >
          {icon}
        </motion.span>
      </span>
    </button>
  );
}
