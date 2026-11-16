import { Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { UNSAFE_LocationContext as LocationContext, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { Database, PlugZap } from 'lucide-react';
import { invalidate } from '@/lib/query';
import type { Finding, Scan } from '@/lib/types';
import { Button, ErrorBoundary, SkeletonRows, useToast } from '@/ui';
import { Assistant } from './Assistant';
import { CommandPalette } from './CommandPalette';
import { isActiveScan, useFindings, useScans } from './data';
import { useSession } from './session';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

/**
 * While a page animates out, keep rendering exactly what it showed. Both the
 * element and the location are frozen: a page that read the *next* URL during
 * its exit (e.g. a ?tab= it no longer has) would re-render mid-animation,
 * which leaves AnimatePresence waiting and the next page never mounts.
 */
function FrozenOutlet(): JSX.Element | null {
  const outlet = useOutlet();
  const location = useContext(LocationContext);
  const present = useIsPresent();
  const frozen = useRef({ outlet, location });
  if (present) frozen.current = { outlet, location };
  return <LocationContext.Provider value={frozen.current.location}>{frozen.current.outlet}</LocationContext.Provider>;
}

export function Shell(): JSX.Element {
  const { pathname } = useLocation();
  const { prefs, setPrefs } = useSession();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const section = pathname.split('/')[1] ?? '';
  const closeNav = useCallback(() => setNavOpen(false), []);

  useCompletionWatcher();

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
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenPalette={() => setPaletteOpen(true)} onToggleAssistant={() => setAssistantOpen((o) => !o)} onOpenNav={() => setNavOpen(true)} />
        <ModeBanner />
        <main className="relative min-h-0 flex-1 overflow-y-auto outline-none" id="main" tabIndex={-1}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={section}
              className="mx-auto w-full max-w-[1480px] px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <ErrorBoundary resetKey={pathname}>
                <Suspense fallback={<SkeletonRows rows={8} />}>
                  <FrozenOutlet />
                </Suspense>
              </ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      {prefs.assistant && <Assistant open={assistantOpen} onOpenChange={setAssistantOpen} />}
    </div>
  );
}

/** Offline and sample-data states are always visible, never implied. */
function ModeBanner(): JSX.Element | null {
  const { mode, backend, openDemo, closeDemo } = useSession();
  if (mode === 'demo') {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-warn/20 bg-warn/[0.06] px-5 py-2 text-xs text-warn" role="status">
        <Database className="h-3.5 w-3.5 shrink-0" />
        <span className="font-mono uppercase tracking-[0.14em]">Sample workspace</span>
        <span className="min-w-0 flex-1 text-ink-muted">Every figure here is sample data. Scanning, verification, reports and AI need the backend.</span>
        <Button size="sm" variant="ghost" onClick={closeDemo}>
          Leave sample workspace
        </Button>
      </div>
    );
  }
  if (mode === 'offline') {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-bad/20 bg-bad/[0.05] px-5 py-2 text-xs" role="alert">
        <PlugZap className="h-3.5 w-3.5 shrink-0 text-bad" />
        <span className="font-mono uppercase tracking-[0.14em] text-bad">Backend offline</span>
        <span className="min-w-0 flex-1 text-ink-muted" title={backend.detail ?? undefined}>
          {backend.detail ?? 'The VISTA backend is not running.'} No data is shown.
        </span>
        <Button size="sm" variant="ghost" onClick={openDemo}>
          Open sample workspace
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
      if (s.status === 'completed') toast.success(`Scan of ${s.target} completed`, `${s.finding_count} findings · score ${s.core_score ?? '—'}`);
      else if (s.status === 'partial') toast.error(`Scan of ${s.target} partly completed`, s.error ?? undefined);
      else if (s.status === 'failed') toast.error(`Scan of ${s.target} failed`, s.error ?? undefined);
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
