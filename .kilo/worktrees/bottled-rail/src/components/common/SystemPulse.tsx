import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Cpu, Database, ShieldCheck, Radio, MonitorSmartphone, ArrowUpRight, Server } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppState } from '@/hooks/useAppState';
import { bridge, useAppInfo, useBackendStatus } from '@/hooks/useDesktop';
import { SCANNER_CATALOG } from '@/services/scans.service';
import { VISTA_MODE, API_BASE } from '@/services/http';
import { MOCK_SCANS } from '@/services/mock/scans';
import { timeAgo } from '@/utils/format';

type Health = 'ok' | 'demo' | 'warn' | 'off';

interface Row {
  id: string;
  label: string;
  icon: JSX.Element;
  health: Health;
  state: string;
  detail: string;
}

const HEALTH_CLASS: Record<Health, string> = {
  ok: 'text-state-ok',
  demo: 'text-accent',
  warn: 'text-sev-medium',
  off: 'text-ink-dim',
};

/**
 * System pulse.
 *
 * Reports what is actually true of this installation rather than painting five
 * green dots. The scanner engines come from the real catalogue, the AI row
 * reports the real transport mode, and the data row says plainly that this
 * build runs on the bundled dataset — because claiming "API · Online" for a
 * server that is not there would be the one dishonest thing on the screen.
 */
export function SystemPulse({ className }: { className?: string }): JSX.Element {
  const [open, setOpen] = useState(false);
  const { session, environment } = useAppState();
  const info = useAppInfo();
  const backend = useBackendStatus();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onAway = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onAway);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onAway);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const enabled = SCANNER_CATALOG.filter((s) => s.enabled).length;
  const running = MOCK_SCANS.filter((s) => s.status === 'running').length;
  const queued = MOCK_SCANS.filter((s) => s.status === 'queued').length;
  const live = VISTA_MODE === 'live';

  const rows: Row[] = [
    {
      id: 'ai',
      label: 'AI engine',
      icon: <Cpu className="h-3.5 w-3.5" />,
      health: live ? 'ok' : 'demo',
      state: live ? 'Online' : 'Demo corpus',
      detail: live ? `Connected to ${API_BASE}` : 'Analysis runs against the bundled dataset — no model is called',
    },
    {
      id: 'scanners',
      label: 'Scanner engines',
      icon: <Radio className="h-3.5 w-3.5" />,
      health: enabled === SCANNER_CATALOG.length ? 'ok' : 'warn',
      state: `${enabled}/${SCANNER_CATALOG.length} enabled`,
      detail: running || queued ? `${running} running · ${queued} queued` : 'Idle — no scan in flight',
    },
    {
      id: 'data',
      label: 'Data source',
      icon: <Database className="h-3.5 w-3.5" />,
      health: live ? 'ok' : 'demo',
      state: live ? 'Live API' : 'Bundled demo dataset',
      detail: live ? API_BASE : 'No backend is connected in this build',
    },
    {
      id: 'backend',
      label: 'Local backend',
      icon: <Server className="h-3.5 w-3.5" />,
      // A backend that should be there and is not is worth flagging; running
      // the renderer outside the desktop shell is not.
      health: backend.state === 'ready' ? 'ok' : backend.state === 'starting' ? 'demo' : bridge() ? 'warn' : 'off',
      state: { ready: 'Running', starting: 'Starting', unavailable: 'Unavailable', stopped: 'Stopped' }[backend.state],
      detail: backend.state === 'ready' ? 'Loopback only · token-authenticated' : (backend.detail ?? ''),
    },
    {
      id: 'security',
      label: 'Session',
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
      health: session?.user.mfaEnabled ? 'ok' : 'warn',
      state: session?.user.mfaEnabled ? 'MFA verified' : 'MFA not enrolled',
      detail: session ? `Expires ${timeAgo(session.expiresAt)} · ${environment}` : 'No active session',
    },
    {
      id: 'shell',
      label: 'Desktop shell',
      icon: <MonitorSmartphone className="h-3.5 w-3.5" />,
      health: info?.packaged ? 'ok' : 'demo',
      state: info ? (info.packaged ? 'Packaged build' : 'Development build') : 'Starting',
      detail: info ? `v${info.version} · ${info.platform}/${info.arch}` : '',
    },
  ];

  const degraded = rows.some((r) => r.health === 'warn');

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="System status"
        data-cursor="action"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] transition-colors',
          degraded
            ? 'border-sev-medium/30 bg-sev-medium/[0.07] text-sev-medium hover:bg-sev-medium/[0.12]'
            : 'border-state-ok/25 bg-state-ok/[0.06] text-state-ok hover:bg-state-ok/[0.11]',
        )}
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-50 motion-optional" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
        <span className="hidden xl:inline">{degraded ? 'Attention' : 'Operational'}</span>
      </button>

      {open ? (
        <div className="vista-glass-pop absolute right-0 top-full z-50 mt-1.5 w-[320px] overflow-hidden rounded-panel border border-white/[0.1] backdrop-blur-2xl">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-3.5 py-2.5">
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-ink">
              <Activity className="h-3.5 w-3.5 text-accent" />
              VISTA systems
            </span>
            <span className={cn('text-[10px] uppercase tracking-[0.1em]', degraded ? 'text-sev-medium' : 'text-state-ok')}>
              {degraded ? 'Attention' : 'Operational'}
            </span>
          </div>

          <ul className="divide-y divide-white/[0.05]">
            {rows.map((row) => (
              <li key={row.id} className="flex items-start gap-2.5 px-3.5 py-2.5">
                <span className={cn('mt-0.5 shrink-0', HEALTH_CLASS[row.health])}>{row.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-[12px] text-ink">{row.label}</span>
                    <span className={cn('shrink-0 text-[11px]', HEALTH_CLASS[row.health])}>{row.state}</span>
                  </span>
                  <span className="mt-0.5 block text-[10.5px] leading-relaxed text-ink-dim">{row.detail}</span>
                </span>
              </li>
            ))}
          </ul>

          <Link
            to="/settings/general"
            onClick={() => setOpen(false)}
            data-cursor="action"
            className="flex items-center justify-between border-t border-white/[0.07] px-3.5 py-2.5 text-[11px] text-ink-faint transition-colors hover:bg-white/[0.04] hover:text-accent"
          >
            Configuration
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
