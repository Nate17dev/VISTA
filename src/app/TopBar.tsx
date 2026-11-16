import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Bell, CheckCircle2, Info, Menu, Radar, Search, Sparkles } from 'lucide-react';
import { eventLink } from '@/components/ActivityTimeline';
import { StatusIndicator } from '@/components/StatusIndicator';
import { cn, timeAgo } from '@/lib/format';
import type { ActivityEvent } from '@/lib/types';
import { IconButton } from '@/ui';
import { isActiveScan, useActivity, useScans } from './data';
import { navItemFor } from './nav';
import { useSession } from './session';

export function TopBar({
  onOpenPalette,
  onToggleAssistant,
  onOpenNav,
}: {
  onOpenPalette: () => void;
  onToggleAssistant: () => void;
  onOpenNav: () => void;
}): JSX.Element {
  const { pathname } = useLocation();
  const { prefs } = useSession();
  const item = navItemFor(pathname);

  return (
    <header className="relative z-topbar flex h-14 shrink-0 items-center gap-3 border-b border-line bg-canvas/60 px-3 backdrop-blur-xl sm:px-5">
      <IconButton label="Open navigation" onClick={onOpenNav} className="lg:hidden">
        <Menu className="h-4 w-4" />
      </IconButton>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-ink">{item?.label ?? 'VISTA'}</p>
        {item && <p className="hidden truncate text-2xs text-ink-faint sm:block">{item.description}</p>}
      </div>

      <button
        onClick={onOpenPalette}
        aria-label="Search (Ctrl+K)"
        className="hidden h-8 w-60 items-center gap-2 rounded-lg border border-line-strong bg-panel/70 px-2.5 text-xs text-ink-faint transition-colors hover:border-accent/30 hover:text-ink-muted md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="flex-1 truncate whitespace-nowrap text-left">Search findings, scans, assets…</span>
        <kbd className="rounded border border-line-strong bg-raised px-1.5 font-mono text-2xs">Ctrl K</kbd>
      </button>
      <IconButton label="Search (Ctrl+K)" onClick={onOpenPalette} className="md:hidden">
        <Search className="h-4 w-4" />
      </IconButton>

      <RunningScans />
      <BackendPill />
      <Notifications />
      {prefs.assistant && (
        <IconButton label="AI analyst (Ctrl+J)" onClick={onToggleAssistant}>
          <Sparkles className="h-4 w-4 text-ai" />
        </IconButton>
      )}
    </header>
  );
}

function RunningScans(): JSX.Element | null {
  const navigate = useNavigate();
  const running = useScans().data?.filter(isActiveScan) ?? [];
  if (running.length === 0) return null;
  const first = running[0];
  const job = first.jobs?.find((j) => j.status === 'running' || j.status === 'initializing');
  return (
    <button
      onClick={() => navigate(running.length === 1 ? `/scans/${first.id}` : '/scans')}
      className="relative hidden h-8 items-center gap-2 overflow-hidden rounded-lg border border-accent/30 bg-accent/10 px-2.5 text-xs font-medium text-accent-soft lg:flex"
    >
      <span className="absolute inset-y-0 left-0 w-1/3 animate-scanline bg-gradient-to-r from-transparent via-accent/20 to-transparent" aria-hidden />
      <Radar className="relative h-3.5 w-3.5" />
      <span className="relative max-w-[220px] truncate">
        {running.length === 1 ? `Scanning ${first.target}${job ? ` · ${job.scanner}` : ''}` : `${running.length} scans running`}
      </span>
    </button>
  );
}

function BackendPill(): JSX.Element {
  const { backend, mode } = useSession();
  const view =
    mode === 'demo'
      ? { tone: 'warn' as const, text: 'Sample data', live: false }
      : mode === 'offline'
        ? { tone: 'bad' as const, text: 'Offline', live: false }
        : backend.state === 'ready'
          ? { tone: 'ok' as const, text: 'Online', live: false }
          : { tone: 'accent' as const, text: 'Starting', live: true };
  return (
    <div className="hidden h-8 items-center rounded-lg border border-line-strong bg-panel/70 px-2.5 sm:flex" title={backend.detail ?? `Backend ${view.text.toLowerCase()}`}>
      <StatusIndicator tone={view.tone} label={view.text} live={view.live} />
    </div>
  );
}

const SEEN_KEY = 'vista:notifications-seen';

const LEVEL_ICON: Record<ActivityEvent['level'], JSX.Element> = {
  info: <Info className="h-3.5 w-3.5 text-accent" />,
  warning: <AlertTriangle className="h-3.5 w-3.5 text-warn" />,
  error: <AlertTriangle className="h-3.5 w-3.5 text-bad" />,
};

function Notifications(): JSX.Element {
  const navigate = useNavigate();
  const events = useActivity(30).data ?? [];
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<string>(() => {
    try {
      return localStorage.getItem(SEEN_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const ref = useRef<HTMLDivElement>(null);
  const unread = events.filter((e) => (e.ts ?? '') > seen).length;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const toggle = (): void => {
    const next = !open;
    setOpen(next);
    if (next && events[0]?.ts) {
      setSeen(events[0].ts);
      try {
        localStorage.setItem(SEEN_KEY, events[0].ts);
      } catch {
        /* ignore */
      }
    }
  };

  const go = (to: string): void => {
    setOpen(false);
    navigate(to);
  };

  return (
    <div ref={ref} className="relative">
      <IconButton label={unread ? `Notifications, ${unread} unread` : 'Notifications'} onClick={toggle} active={open} aria-expanded={open}>
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-canvas">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </IconButton>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 top-10 w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-xl border border-line-strong bg-panel shadow-pop"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-[13px] font-semibold">Activity</p>
              <button className="text-xs text-accent hover:underline" onClick={() => go('/activity')}>
                View all
              </button>
            </div>
            <ul className="max-h-[420px] overflow-y-auto py-1">
              {events.length === 0 && <li className="px-4 py-8 text-center text-xs text-ink-faint">No activity yet.</li>}
              {events.slice(0, 15).map((e) => (
                <li key={e.id}>
                  <button onClick={() => go(eventLink(e) ?? '/activity')} className="flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-raised">
                    <span className="mt-0.5">{e.action === 'fixed' ? <CheckCircle2 className="h-3.5 w-3.5 text-ok" /> : LEVEL_ICON[e.level]}</span>
                    <span className="min-w-0 flex-1">
                      <span className={cn('line-clamp-2 text-xs text-ink')}>{e.message}</span>
                      <span className="mt-0.5 block text-2xs text-ink-faint">
                        {timeAgo(e.ts)}
                        {e.actor ? ` · ${e.actor}` : ''}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
