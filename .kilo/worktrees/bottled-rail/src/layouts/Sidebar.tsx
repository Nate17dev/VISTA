import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, Activity, CircleDot, LogOut } from 'lucide-react';
import { cn } from '@/utils/cn';
import { NAV_GROUPS } from './navigation';
import { useAppState } from '@/hooks/useAppState';
import { VistaMark } from '@/components/common/VistaMark';
import { Tooltip } from '@/components/ui';
import { timeAgo } from '@/utils/format';

export function Sidebar({ className }: { className?: string }): JSX.Element {
  const { sidebarCollapsed, toggleSidebar, counts, session, signOut } = useAppState();
  const collapsed = sidebarCollapsed;
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);

  // A single indicator that travels between items, rather than one that blinks
  // out here and in over there. Measured on navigation only — never per frame.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active) {
      setPill(null);
      return;
    }
    setPill({ top: active.offsetTop, height: active.offsetHeight });
  }, [location.pathname, collapsed]);

  // Collapsing changes every row's geometry; re-measure once it has settled.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const active = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
      if (active) setPill({ top: active.offsetTop, height: active.offsetHeight });
    }, 320);
    return () => window.clearTimeout(t);
  }, [collapsed]);

  return (
    <aside
      className={cn(
        'vista-sidebar relative z-30 flex h-full shrink-0 flex-col border-r backdrop-blur-2xl transition-[width] duration-300 ease-swift',
        collapsed ? 'w-[64px]' : 'w-[240px]',
        className,
      )}
    >
      {/* Brand */}
      <div
        className={cn(
          'flex h-[52px] shrink-0 items-center border-b border-hairline/40',
          collapsed ? 'justify-center px-2' : 'gap-2.5 px-4',
        )}
      >
        <Link to="/dashboard" data-cursor="action" className="flex items-center gap-2.5">
          <VistaMark size={22} />
          {!collapsed ? (
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-[0.18em] text-ink">VISTA</span>
              <span className="mt-1 text-[9px] uppercase tracking-[0.14em] text-ink-dim">Security Console</span>
            </span>
          ) : null}
        </Link>
      </div>

      {/* Navigation */}
      <nav ref={navRef} className="relative flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 scrollbar-none">
        {/* The travelling active indicator */}
        {pill ? (
          <span
            aria-hidden="true"
            className="vista-nav-pill pointer-events-none absolute left-2 right-2"
            style={{ transform: `translateY(${pill.top}px)`, height: pill.height }}
          />
        ) : null}
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-3 last:mb-0">
            {!collapsed ? <p className="eyebrow mb-1.5 px-2">{group.label}</p> : <div className="mx-2 mb-2 h-px bg-hairline/30" />}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const badge = item.badgeKey ? counts[item.badgeKey] : 0;
                const link = (
                  <NavLink
                    to={item.to}
                    end={item.end}
                    data-cursor="action"
                    className={({ isActive }) =>
                      cn(
                        'group relative z-10 flex items-center rounded-md text-[13px] font-medium transition-all duration-150',
                        collapsed ? 'h-9 w-9 justify-center' : 'h-9 gap-2.5 px-2.5',
                        isActive ? 'text-accent' : 'text-ink-muted hover:bg-white/[0.05] hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className={cn('shrink-0 transition-transform duration-200', isActive && 'vista-nav-icon')}>
                          {item.icon}
                        </span>
                        {!collapsed ? <span className="flex-1 truncate">{item.label}</span> : null}
                        {!collapsed && badge > 0 ? (
                          <span
                            className={cn(
                              'mono rounded px-1.5 py-px text-[10px]',
                              isActive ? 'bg-accent/20 text-accent' : 'bg-white/[0.07] text-ink-faint',
                            )}
                          >
                            {badge}
                          </span>
                        ) : null}
                        {collapsed && badge > 0 ? (
                          <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-accent" />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                );

                return (
                  <li key={item.to}>
                    {collapsed ? (
                      <Tooltip side="right" content={`${item.label}${badge > 0 ? ` · ${badge}` : ''}`}>
                        {link}
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* System status */}
      <div className="shrink-0 border-t border-hairline/40 px-2 py-2.5">
        {collapsed ? (
          <Tooltip side="right" content="All scanner engines operational">
            <div className="flex h-8 w-9 items-center justify-center">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-state-ok opacity-60 motion-optional" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-state-ok" />
              </span>
            </div>
          </Tooltip>
        ) : (
          <Link
            to="/settings"
            data-cursor="target"
            className="block rounded-md border border-hairline/40 bg-white/[0.02] px-2.5 py-2 transition-colors hover:border-accent/25"
          >
            <div className="flex items-center justify-between">
              <span className="eyebrow">System status</span>
              <Activity className="h-3 w-3 text-state-ok" />
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-state-ok opacity-60 motion-optional" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-state-ok" />
              </span>
              <span className="text-[11px] text-ink-muted">All engines operational</span>
            </div>
            <div className="mono mt-1 flex items-center gap-2 text-[10px] text-ink-dim">
              <span>5/5 scanners</span>
              <CircleDot className="h-2 w-2" />
              <span>queue {counts.activeScans}</span>
            </div>
          </Link>
        )}
      </div>

      {/* User */}
      <div className="shrink-0 border-t border-hairline/40 p-2">
        <div className={cn('flex items-center gap-2.5 rounded-md px-1.5 py-1.5', collapsed && 'justify-center px-0')}>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10 text-[11px] font-semibold text-accent">
            {session?.user.initials ?? 'NA'}
          </span>
          {!collapsed ? (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-ink">{session?.user.name ?? 'Security Engineer'}</span>
                <span className="block truncate text-[10px] text-ink-dim">
                  Session expires {timeAgo(session?.expiresAt ?? null)}
                </span>
              </span>
              <button
                onClick={signOut}
                aria-label="Sign out"
                title="Sign out"
                data-cursor="action"
                className="shrink-0 rounded p-1 text-ink-dim transition-colors hover:bg-white/[0.06] hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Collapse handle */}
      <button
        onClick={toggleSidebar}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        data-cursor="action"
        className="absolute -right-3 top-[68px] z-40 hidden h-6 w-6 items-center justify-center rounded-full border border-hairline/70 bg-surface-2 text-ink-faint shadow-panel transition-colors hover:border-accent/40 hover:text-accent lg:flex"
      >
        {collapsed ? <PanelLeftOpen className="h-3 w-3" /> : <PanelLeftClose className="h-3 w-3" />}
      </button>
    </aside>
  );
}
