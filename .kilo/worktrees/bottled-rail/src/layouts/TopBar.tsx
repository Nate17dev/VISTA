import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, Command, ChevronDown, Lock, Radio, Focus } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppState } from '@/hooks/useAppState';
import { ENV_CLASS, ENV_LABEL } from '@/utils/severity';
import { Badge, IconButton, Tooltip } from '@/components/ui';
import { SystemPulse } from '@/components/common/SystemPulse';
import { MOCK_SCANS } from '@/services/mock/scans';
import { buildNotifications } from '@/services/notifications.service';
import { timeAgo, clock } from '@/utils/format';
import type { Environment } from '@/types';

const ENVIRONMENTS: Environment[] = ['production', 'staging', 'lab'];

export function TopBar({
  onOpenMobileNav,
  scrollRef,
}: {
  onOpenMobileNav: () => void;
  /** The scrolling content region — the bar thickens as it moves. */
  scrollRef?: React.RefObject<HTMLElement>;
}): JSX.Element {
  const { environment, setEnvironment, setPaletteOpen, session, focusMode, setFocusMode } = useAppState();
  const [scrolled, setScrolled] = useState(false);
  const [envOpen, setEnvOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  // Recomputed whenever the tray opens: triage a finding or approve a
  // remediation and its notification is simply gone the next time you look.
  const notifications = useMemo(() => buildNotifications(), [notifOpen]);
  const urgent = notifications.filter((n) => n.tone === 'bad').length;

  const activeScan = MOCK_SCANS.find((s) => s.status === 'running');
  const [elapsed, setElapsed] = useState(activeScan?.elapsedSec ?? 0);

  useEffect(() => {
    if (!activeScan) return;
    const timer = window.setInterval(() => setElapsed((s) => s + 1), 1_000);
    return () => window.clearInterval(timer);
  }, [activeScan]);

  useEffect(() => {
    const close = (): void => {
      setEnvOpen(false);
      setNotifOpen(false);
    };
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  // The bar sits on glass; once content slides under it, it needs to become
  // more opaque or the text behind it competes with the controls.
  useEffect(() => {
    const el = scrollRef?.current;
    if (!el) return;
    let ticking = false;
    const onScroll = (): void => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(el.scrollTop > 12);
        ticking = false;
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [scrollRef]);

  return (
    <header
      data-scrolled={scrolled ? 'true' : undefined}
      className="vista-topbar relative z-20 flex h-[52px] shrink-0 items-center gap-3 border-b border-hairline/50 px-3 backdrop-blur-xl md:px-4"
    >
      <IconButton label="Open navigation" size="sm" className="lg:hidden" onClick={onOpenMobileNav}>
        <Menu className="h-4 w-4" />
      </IconButton>

      {/* Global search opens the command palette — one entry point, not two. */}
      <button
        onClick={() => setPaletteOpen(true)}
        data-cursor="action"
        className="group flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md border border-hairline/60 bg-canvas-deep/60 px-2.5 text-left transition-colors hover:border-hairline-strong/60 md:max-w-[420px]"
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-ink-dim" />
        <span className="flex-1 truncate text-[12px] text-ink-dim">Search findings, assets, scans, reports…</span>
        <span className="mono hidden shrink-0 items-center gap-0.5 rounded border border-hairline/60 px-1 py-px text-[10px] text-ink-dim sm:inline-flex">
          <Command className="h-2.5 w-2.5" />K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        {/* Active scan indicator */}
        {activeScan ? (
          <Link
            to={`/scans/${activeScan.id}`}
            data-cursor="target"
            className="hidden items-center gap-2 rounded-md border border-accent/25 bg-accent/[0.07] px-2.5 py-1.5 transition-colors hover:border-accent/45 md:flex"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70 motion-optional" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            <span className="text-[11px] font-medium text-accent">{activeScan.reference}</span>
            <span className="mono text-[11px] text-ink-faint">{clock(elapsed)}</span>
            <span className="hidden text-[11px] text-ink-dim xl:inline">{activeScan.assetName}</span>
          </Link>
        ) : (
          <span className="hidden items-center gap-1.5 rounded-md border border-hairline/50 px-2.5 py-1.5 text-[11px] text-ink-dim md:flex">
            <Radio className="h-3 w-3" />
            No active scan
          </span>
        )}

        {/* Environment selector */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => {
              setEnvOpen((v) => !v);
              setNotifOpen(false);
            }}
            data-cursor="action"
            className={cn(
              'flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors',
              ENV_CLASS[environment],
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            <span className="hidden sm:inline">{ENV_LABEL[environment]}</span>
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>
          {envOpen ? (
            <div className="panel vista-popover absolute right-0 top-full z-50 mt-1.5 w-[248px] animate-scale-in overflow-hidden p-1">
              <p className="px-2.5 py-1.5 text-[10px] uppercase tracking-[0.12em] text-ink-dim">Active environment</p>
              {ENVIRONMENTS.map((env) => (
                <button
                  key={env}
                  onClick={() => {
                    setEnvironment(env);
                    setEnvOpen(false);
                  }}
                  data-cursor="action"
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[12px] transition-colors hover:bg-white/[0.06]',
                    env === environment ? 'text-ink' : 'text-ink-muted',
                  )}
                >
                  <span
                    className={cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full',
                      env === 'production' ? 'bg-sev-critical' : env === 'staging' ? 'bg-sev-medium' : 'bg-accent',
                    )}
                  />
                  <span className="flex-1">{ENV_LABEL[env]}</span>
                  {env === environment ? <span className="text-[10px] text-accent">Active</span> : null}
                </button>
              ))}
              <p className="border-t border-hairline/40 px-2.5 py-2 text-[10px] leading-relaxed text-ink-dim">
                Scan intensity, approval requirements and rate limits all follow the selected environment.
              </p>
            </div>
          ) : null}
        </div>

        {/* Notifications */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setEnvOpen(false);
            }}
            aria-label="Notifications"
            data-cursor="action"
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
          >
            <Bell className="h-4 w-4" />
            {notifications.length ? (
              <span
                className={cn(
                  'absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ring-2 ring-canvas-deep',
                  urgent ? 'bg-sev-critical' : 'bg-accent',
                )}
              />
            ) : null}
          </button>
          {notifOpen ? (
            <div className="panel vista-popover absolute right-0 top-full z-50 mt-1.5 w-[336px] animate-scale-in overflow-hidden">
              <div className="flex items-center justify-between border-b border-hairline/50 px-3.5 py-2.5">
                <span className="text-[12px] font-semibold text-ink">Notifications</span>
                <Badge tone={urgent ? 'bad' : 'accent'} size="xs">
                  {notifications.length ? `${notifications.length} open` : 'All clear'}
                </Badge>
              </div>
              {notifications.length === 0 ? (
                <p className="px-3.5 py-6 text-center text-[11.5px] text-ink-faint">
                  Nothing needs attention: no untriaged critical or high findings, no approvals waiting, no failed scans.
                </p>
              ) : null}

              <ul className="max-h-[320px] overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => {
                        navigate(n.to);
                        setNotifOpen(false);
                      }}
                      data-cursor="action"
                      className="flex w-full items-start gap-2.5 border-b border-hairline/25 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.035]"
                    >
                      <span
                        className={cn(
                          'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
                          n.tone === 'bad'
                            ? 'bg-sev-critical'
                            : n.tone === 'warn'
                              ? 'bg-sev-medium'
                              : n.tone === 'accent'
                                ? 'bg-accent'
                                : 'bg-ink-dim',
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12px] font-medium text-ink">{n.title}</span>
                        <span className="mt-0.5 block truncate text-[11px] text-ink-faint">{n.detail}</span>
                      </span>
                      <span className="shrink-0 text-[10px] text-ink-dim">{timeAgo(n.ts)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <Link
                to="/activity"
                onClick={() => setNotifOpen(false)}
                data-cursor="action"
                className="block border-t border-hairline/40 px-3.5 py-2.5 text-center text-[11px] text-accent transition-colors hover:bg-white/[0.04]"
              >
                View full activity log
              </Link>
            </div>
          ) : null}
        </div>

        <SystemPulse className="hidden md:block" />

        <Tooltip side="bottom" content={focusMode ? 'Leave focus mode' : 'Focus mode — quietens everything but the task'}>
          <button
            type="button"
            aria-pressed={focusMode}
            aria-label="Focus mode"
            onClick={() => setFocusMode(!focusMode)}
            data-cursor="action"
            className={cn(
              'hidden h-8 w-8 items-center justify-center rounded-md border transition-colors md:inline-flex',
              focusMode
                ? 'border-accent/40 bg-accent/[0.1] text-accent'
                : 'border-transparent text-ink-muted hover:bg-white/[0.06] hover:text-ink',
            )}
          >
            <Focus className="h-4 w-4" />
          </button>
        </Tooltip>

        {/* Session indicators */}
        <Tooltip side="bottom" content="Local session · TLS 1.3 to the VISTA API · MFA verified">
          <span className="hidden items-center gap-1.5 rounded-md border border-state-ok/25 bg-state-ok/[0.07] px-2 py-1.5 text-[10px] font-medium text-state-ok lg:flex">
            <Lock className="h-3 w-3" />
            Secure
          </span>
        </Tooltip>

        <Link
          to="/settings"
          data-cursor="action"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-accent/30 bg-accent/10 text-[11px] font-semibold text-accent transition-colors hover:border-accent/50"
          title={session?.user.name ?? 'Profile'}
        >
          {session?.user.initials ?? 'NA'}
        </Link>
      </div>
    </header>
  );
}
