import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Bell, CheckCircle2, Info, Menu, Search } from 'lucide-react';
import { eventLink } from '@/components/ActivityTimeline';
import { cn, timeAgo } from '@/lib/format';
import type { ActivityEvent } from '@/lib/types';
import { IconButton } from '@/ui';
import { useActivity } from './data';
import { navGroupFor, navItemFor } from './nav';

export function TopBar({
  onOpenPalette,
  onOpenNav,
  slotRef,
}: {
  onOpenPalette: () => void;
  onOpenNav: () => void;
  /** Receives the element where the current page's actions render. */
  slotRef: (el: HTMLDivElement | null) => void;
}): JSX.Element {
  const { pathname } = useLocation();
  const item = navItemFor(pathname);
  const group = navGroupFor(pathname);

  return (
    <header className="relative z-topbar flex h-[64px] shrink-0 items-center gap-3 border-b border-line px-4 sm:px-7">
      <IconButton label="Open navigation" onClick={onOpenNav} className="lg:hidden">
        <Menu className="h-4 w-4" />
      </IconButton>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate text-[12.5px]">
        {group && <span className="text-ink-muted">{group.label} / </span>}
        <span className="text-ink">{item?.label ?? 'VISTA'}</span>
      </nav>

      <button
        onClick={onOpenPalette}
        aria-label="Search (Ctrl+K)"
        className="mr-[1px] hidden h-[36px] w-[340px] items-center gap-2.5 rounded-lg border border-line-strong bg-panel pl-3.5 pr-2.5 text-[12.5px] text-ink-faint transition-all hover:border-accent/40 hover:text-ink-muted hover:shadow-glow md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="flex-1 truncate whitespace-nowrap text-left">Search assets, CVEs, scans, reports...</span>
        <kbd className="rounded border border-line-strong bg-raised px-1.5 font-mono text-[10px] leading-[18px]">Ctrl K</kbd>
      </button>
      <IconButton label="Search (Ctrl+K)" onClick={onOpenPalette} className="md:hidden">
        <Search className="h-4 w-4" />
      </IconButton>

      <Notifications />
      <div ref={slotRef} className="flex items-center gap-3" />
    </header>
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
      <IconButton
        label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        onClick={toggle}
        active={open}
        aria-expanded={open}
        className="relative h-[30px] w-[30px] rounded-[6px] border border-line-strong bg-panel/60"
      >
        <Bell className="h-[13px] w-[13px]" />
        {unread > 0 && <span className="absolute right-[7px] top-[6px] h-[5px] w-[5px] rounded-full bg-sev-critical" aria-hidden />}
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
