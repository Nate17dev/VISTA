import { useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronsLeft, ChevronsRight, LogOut, X } from 'lucide-react';
import { cn } from '@/lib/format';
import { rank } from '@/lib/priority';
import { IconButton, VistaMark } from '@/ui';
import { useMediaQuery } from './useMediaQuery';
import { isActiveScan, useCurrentFindings, useRemediations, useScans } from './data';
import { NAV, type BadgeKey } from './nav';
import { useSession } from './session';

export const SIDEBAR_WIDE = 248;
export const SIDEBAR_NARROW = 64;

function useBadges(): Record<BadgeKey, number> {
  const scans = useScans().data;
  const findings = useCurrentFindings().data;
  const remediations = useRemediations().data;
  return useMemo(
    () => ({
      runningScans: scans?.filter(isActiveScan).length ?? 0,
      p1: findings ? rank(findings.filter((f) => f.verify_status !== 'FIXED')).filter((r) => r.priority.tier === 'P1').length : 0,
      awaitingApproval: remediations?.filter((r) => r.status === 'proposed').length ?? 0,
    }),
    [scans, findings, remediations],
  );
}

const BADGE_TONE: Record<BadgeKey, string> = {
  runningScans: 'bg-accent/15 text-accent-soft',
  p1: 'bg-sev-critical/15 text-sev-critical',
  awaitingApproval: 'bg-ai/15 text-ai-soft',
};

const BADGE_DOT: Record<BadgeKey, string> = {
  runningScans: 'bg-accent',
  p1: 'bg-sev-critical',
  awaitingApproval: 'bg-ai',
};

const BADGE_LABEL: Record<BadgeKey, string> = {
  runningScans: 'running',
  p1: 'P1 findings',
  awaitingApproval: 'awaiting approval',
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
  const { prefs, setPrefs, operator, signOut } = useSession();
  const collapsed = !drawer && prefs.sidebarCollapsed;
  const badges = useBadges();

  return (
    <motion.aside
      className="relative flex h-full shrink-0 flex-col border-r border-line bg-panel/80 backdrop-blur-xl"
      initial={false}
      animate={{ width: collapsed ? SIDEBAR_NARROW : SIDEBAR_WIDE }}
      transition={{ type: 'spring', stiffness: 380, damping: 38 }}
      aria-label="Main navigation"
    >
      <div className={cn('flex h-14 shrink-0 items-center gap-2.5 border-b border-line px-4', collapsed && 'justify-center px-0')}>
        <VistaMark size={22} />
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-none">
            <p className="text-[13px] font-semibold tracking-[0.24em] text-ink">VISTA</p>
            <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">Command center</p>
          </div>
        )}
        {drawer && (
          <IconButton label="Close navigation" onClick={onNavigate}>
            <X className="h-4 w-4" />
          </IconButton>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-3">
        {NAV.map((group, gi) => (
          <div key={group.label} className={cn(gi > 0 && 'mt-4')}>
            <div className="mb-1 h-4 px-2.5">
              {!collapsed ? (
                <span className="block whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.2em] text-ink-faint/80">
                  {String(gi + 1).padStart(2, '0')} · {group.label}
                </span>
              ) : (
                gi > 0 && <div className="mx-auto mt-1.5 h-px w-6 bg-line-strong" />
              )}
            </div>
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
                          'group relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-[13px] font-medium transition-colors',
                          isActive ? 'text-ink' : 'text-ink-muted hover:bg-raised/70 hover:text-ink',
                          collapsed && 'justify-center px-0',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId={drawer ? 'nav-active-drawer' : 'nav-active'}
                              className="absolute inset-0 rounded-lg border border-accent/20 bg-accent/[0.08] shadow-inset-accent"
                              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                            />
                          )}
                          <Icon className={cn('relative h-[17px] w-[17px] shrink-0', isActive ? 'text-accent' : 'text-ink-faint group-hover:text-ink-muted')} />
                          {!collapsed && <span className="relative flex-1 truncate">{item.label}</span>}
                          {count > 0 &&
                            (collapsed ? (
                              <span className={cn('absolute right-2 top-1.5 h-2 w-2 rounded-full', BADGE_DOT[item.badge!])} />
                            ) : (
                              <span className={cn('relative rounded-full px-1.5 text-2xs font-semibold tabular', BADGE_TONE[item.badge!])}>{count}</span>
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

      <div className="border-t border-line p-2.5">
        {operator && (
          <div className={cn('mb-2 flex items-center gap-2.5 rounded-lg px-1.5 py-1.5', collapsed && 'justify-center px-0')}>
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-xs font-semibold uppercase text-accent"
              title={operator}
            >
              {operator.slice(0, 1)}
            </div>
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-ink">{operator}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">Operator</p>
                </div>
                <IconButton label="Sign out" onClick={signOut}>
                  <LogOut className="h-3.5 w-3.5" />
                </IconButton>
              </>
            )}
          </div>
        )}
        {!drawer && (
          <button
            onClick={() => setPrefs({ sidebarCollapsed: !collapsed })}
            className={cn(
              'flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-xs text-ink-faint transition-colors hover:bg-raised hover:text-ink',
              collapsed && 'justify-center px-0',
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        )}
      </div>
    </motion.aside>
  );
}
