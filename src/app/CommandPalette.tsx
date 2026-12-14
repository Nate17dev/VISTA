import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, CornerDownLeft, Radar, Search, Server, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/format';
import type { Severity } from '@/lib/types';
import { SeverityDot } from '@/ui';
import { useAssets, useCurrentFindings, useScans } from './data';
import { NAV_ITEMS } from './nav';

interface Result {
  id: string;
  label: string;
  hint: string;
  to: string;
  icon: JSX.Element;
  /** Runs instead of navigating. */
  run?: () => void;
}

export function CommandPalette({ open, onClose, onOpenAssistant }: { open: boolean; onClose: () => void; onOpenAssistant?: () => void }): JSX.Element {
  const navigate = useNavigate();
  const findings = useCurrentFindings().data ?? [];
  const scans = useScans().data ?? [];
  const assets = useAssets().data ?? [];
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
      window.setTimeout(() => input.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    const match = (...parts: Array<string | null | undefined>): boolean => !q || parts.some((p) => p?.toLowerCase().includes(q));
    const pages: Result[] = NAV_ITEMS.filter((i) => match(i.label, i.description)).map((i) => {
      const Icon = i.icon;
      return { id: i.to, label: i.label, hint: 'Page', to: i.to, icon: <Icon className="h-4 w-4 text-ink-faint" /> };
    });
    const commands: Result[] =
      onOpenAssistant && match('Open VISTA assistant', 'AI analyst chat')
        ? [{ id: 'cmd-assistant', label: 'Open VISTA assistant', hint: 'Ctrl J', to: '', icon: <Bot className="h-4 w-4 text-ai-soft" />, run: onOpenAssistant }]
        : [];
    if (!q) return [...pages, ...commands];
    const found: Result[] = findings
      .filter((f) => match(f.title, f.target, f.port?.toString(), ...f.cve_ids, ...f.cwe_ids))
      .slice(0, 8)
      .map((f) => ({
        id: f.id,
        label: f.title,
        hint: `${f.target ?? ''}${f.port ? `:${f.port}` : ''}`,
        to: `/vulnerabilities/${f.id}`,
        icon: <SeverityDot severity={f.severity as Severity} />,
      }));
    const scanned: Result[] = scans
      .filter((s) => match(s.target, s.requested_target, s.status))
      .slice(0, 5)
      .map((s) => ({ id: s.id, label: `Scan of ${s.requested_target}`, hint: s.status, to: `/scans/${s.id}`, icon: <Radar className="h-4 w-4 text-ink-faint" /> }));
    const hosts: Result[] = assets
      .filter((a) => match(a.host, a.name))
      .slice(0, 5)
      .map((a) => ({ id: a.id, label: a.host, hint: `asset · ${a.environment}`, to: `/vulnerabilities?target=${encodeURIComponent(a.host)}`, icon: <Server className="h-4 w-4 text-ink-faint" /> }));
    return [...pages, ...commands, ...hosts, ...found, ...scanned];
  }, [query, findings, scans, assets, onOpenAssistant]);

  useEffect(() => setIndex(0), [query]);

  const choose = (r: Result | undefined): void => {
    if (!r) return;
    onClose();
    if (r.run) r.run();
    else navigate(r.to);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-palette flex items-start justify-center px-6 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
        >
          <div className="absolute inset-0 bg-canvas/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-pop"
            initial={{ y: -8, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -6, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 480, damping: 36 }}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-4 w-4 text-ink-faint" />
              <input
                ref={input}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setIndex((i) => Math.min(i + 1, results.length - 1));
                  }
                  if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setIndex((i) => Math.max(i - 1, 0));
                  }
                  if (e.key === 'Enter') choose(results[index]);
                }}
                placeholder="Search pages, findings and scans"
                className="h-12 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </div>
            <ul className="max-h-[360px] overflow-y-auto p-1.5">
              {results.length === 0 && (
                <li className="flex items-center justify-center gap-2 py-8 text-xs text-ink-faint">
                  <ShieldAlert className="h-4 w-4" /> Nothing matches “{query}”
                </li>
              )}
              {results.map((r, i) => (
                <li key={`${r.hint}-${r.id}`}>
                  <button
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => choose(r)}
                    className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left', i === index ? 'bg-raised' : '')}
                  >
                    {r.icon}
                    <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{r.label}</span>
                    <span className="shrink-0 text-2xs text-ink-faint">{r.hint}</span>
                    {i === index && <CornerDownLeft className="h-3.5 w-3.5 text-ink-faint" />}
                  </button>
                </li>
              ))}
            </ul>
            {/* how to drive it from the keyboard */}
            <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-2xs text-ink-faint" aria-hidden>
              <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
              <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> open</span>
              <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd> close</span>
              <span className="ml-auto flex items-center gap-1.5"><Kbd>Ctrl</Kbd><Kbd>J</Kbd> AI analyst</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Kbd({ children }: { children: React.ReactNode }): JSX.Element {
  return <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border border-line-strong bg-raised px-1 font-code text-[10px] text-ink-muted shadow-[0_1px_0_rgb(var(--c-line-solid))]">{children}</kbd>;
}
