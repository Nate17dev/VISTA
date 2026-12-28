import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlugZap } from 'lucide-react';
import { invalidate } from '@/lib/query';
import type { Finding, Scan, Threat } from '@/lib/types';
import { targetName } from '@/lib/pipeline';
import { Button, ErrorBoundary, SkeletonRows, TopBarSlotContext, useToast } from '@/ui';
import { Assistant } from './Assistant';
import { CommandPalette } from './CommandPalette';
import { isActiveScan, useFindings, useScans, useThreats } from './data';
import { useSession } from './session';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function Shell(): JSX.Element {
  const { pathname } = useLocation();
  const { prefs, setPrefs } = useSession();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const section = pathname.split('/')[1] ?? '';
  const closeNav = useCallback(() => setNavOpen(false), []);

  useCompletionWatcher();
  useThreatWatcher();
  useCardSpotlight();

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (key === 'b') {
        e.preventDefault();
        setPrefs({ sidebarCollapsed: !prefs.sidebarCollapsed });
      } else if (key === 'j' && prefs.assistant) {
        e.preventDefault();
        setAssistantOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prefs.sidebarCollapsed, prefs.assistant, setPrefs]);

  return (
    <div className="flex min-h-0 flex-1">
      <a href="#main" className="skip-link" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      <Sidebar mobileOpen={navOpen} onMobileClose={closeNav} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="aurora" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <TopBar onOpenPalette={() => setPaletteOpen(true)} onOpenNav={() => setNavOpen(true)} slotRef={setSlot} />
        <ModeBanner />
        <TopBarSlotContext.Provider value={slot}>
        <main className="relative z-[1] min-h-0 flex-1 overflow-y-auto outline-none" id="main" tabIndex={-1}>
          {/* Pages fade in but never out. Waiting for an exit animation before showing the
              next page left the console blank for good when a busy computer missed its end. */}
          <motion.div
            key={section}
            className="mx-auto w-full max-w-[1760px] px-5 pb-8 pt-1 sm:px-7"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<SkeletonRows rows={8} />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </motion.div>
        </main>
        </TopBarSlotContext.Provider>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onOpenAssistant={prefs.assistant ? () => setAssistantOpen(true) : undefined} />
      {prefs.assistant && <Assistant open={assistantOpen} onOpenChange={setAssistantOpen} />}
    </div>
  );
}

/**
 * The offline state is always visible, never implied. The demo workspace is
 * labelled by the amber workspace selector in the sidebar and by the
 * "illustrative demo workspace · not live data" line on every visualization,
 * as the approved references draw it - not by a banner.
 */
function ModeBanner(): JSX.Element | null {
  const { mode, backend, openDemo } = useSession();
  if (mode === 'offline') {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-bad/20 bg-bad/[0.05] px-5 py-2 text-xs" role="alert">
        <PlugZap className="h-3.5 w-3.5 shrink-0 text-bad" />
        <span className="font-mono uppercase tracking-[0.14em] text-bad">Backend offline</span>
        <span className="min-w-0 flex-1 text-ink-muted" title={backend.detail ?? undefined}>
          {backend.detail ?? 'The VISTA backend is not running.'} No data is shown.
        </span>
        <Button size="sm" variant="ghost" onClick={openDemo}>
          Open demo workspace
        </Button>
      </div>
    );
  }
  return null;
}

/** Notifies when a scan or a verification re-test finishes, and refreshes what depends on it. */
function useCompletionWatcher(): void {
  const toast = useToast();
  const scans = useScans().data;
  const findings = useFindings().data;
  const lastScans = useRef<Map<string, Scan['status']> | null>(null);
  const lastVerify = useRef<Map<string, Finding['verify_status']> | null>(null);

  useEffect(() => {
    if (!scans) return;
    const previous = lastScans.current;
    lastScans.current = new Map(scans.map((s) => [s.id, s.status]));
    if (!previous) return;
    for (const s of scans) {
      const was = previous.get(s.id);
      if (!was || !['pending', 'running'].includes(was) || isActiveScan(s)) continue;
      void invalidate('/api/findings', '/api/dashboard', '/api/activity', `/api/scans/${s.id}`);
      if (s.status === 'completed') toast.success(`Scan of ${targetName(s)} completed`, `${s.finding_count} findings · score ${s.core_score ?? '—'}`);
      else if (s.status === 'partial') toast.error(`Scan of ${targetName(s)} partly completed`, s.error ?? undefined);
      else if (s.status === 'failed') toast.error(`Scan of ${targetName(s)} failed`, s.error ?? undefined);
    }
  }, [scans, toast]);

  useEffect(() => {
    if (!findings) return;
    const previous = lastVerify.current;
    lastVerify.current = new Map(findings.map((f) => [f.id, f.verify_status]));
    if (!previous) return;
    for (const f of findings) {
      if (previous.get(f.id) !== 'VERIFYING' || f.verify_status === 'VERIFYING') continue;
      // `/api/findings/:id` also covers that finding's open plan and analysis views.
      void invalidate('/api/remediations', '/api/activity', `/api/findings/${f.id}`);
      if (f.verify_status === 'FIXED') toast.success('Fix verified', `${f.title} is no longer detected.`);
      else if (f.verify_status === 'STILL_DETECTED') toast.error('Still detected', `${f.title} was found again on re-test.`);
      else toast.error('Verification failed to run', f.title);
    }
  }, [findings, toast]);
}

/** Says so when a known flaw starts being attacked, and re-ranks findings when a list was updated. */
function useThreatWatcher(): void {
  const toast = useToast();
  const watch = useThreats().data;
  const last = useRef<{ told: Set<string>; lists: string } | null>(null);

  useEffect(() => {
    if (!watch) return;
    const key = (t: Threat): string => `${t.kind} ${t.target} ${t.cve_id}`;
    const now = { told: new Set(watch.threats.map(key)), lists: watch.lists.map((l) => l.updated_at).join() };
    const previous = last.current;
    last.current = now;
    if (!previous) return;
    if (previous.lists !== now.lists) void invalidate('/api/findings', '/api/activity');
    const fresh = watch.threats.filter((t) => !previous.told.has(key(t)));
    if (fresh.length) toast.error(fresh.some((t) => t.kind === 'attacked') ? 'Now being attacked' : 'Now likely to be attacked', fresh.length === 1 ? `${fresh[0].title} on ${fresh[0].target}` : `${fresh.length} flaws found earlier. See the dashboard.`);
  }, [watch, toast]);
}

/** Cards light up under the cursor: the card under the pointer gets data-lit and --mx/--my. */
function useCardSpotlight(): void {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let lit: HTMLElement | null = null;
    let raf = 0;
    let last: PointerEvent | null = null;
    const apply = (): void => {
      raf = 0;
      const e = last;
      if (!e) return;
      const card = (e.target as Element | null)?.closest?.('main .card') as HTMLElement | null;
      if (card !== lit) {
        lit?.removeAttribute('data-lit');
        lit = card;
        lit?.setAttribute('data-lit', '');
      }
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent): void => {
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = (): void => {
      lit?.removeAttribute('data-lit');
      lit = null;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);
}
