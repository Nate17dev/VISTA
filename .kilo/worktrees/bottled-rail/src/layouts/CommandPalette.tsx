import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft, ArrowUp, ArrowDown, Sparkles } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppState } from '@/hooks/useAppState';
import { FLAT_NAV } from './navigation';
import { MOCK_FINDINGS } from '@/services/mock/findings';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { MOCK_SCANS } from '@/services/mock/scans';
import { MOCK_REPORTS } from '@/services/mock/org';
import { SEVERITY_DOT, SEVERITY_LABEL } from '@/utils/severity';
import { fuzzyBest } from '@/utils/fuzzy';
import { summonAssistant } from '@/services/assistant-bus';
import { quickActionsFor } from '@/services/ai.service';
import { screenContextFor } from '@/components/robot/context';

interface Entry {
  id: string;
  group: string;
  label: string;
  detail: string;
  /** Where Enter goes — or what it runs, for an assistant command. */
  to?: string;
  run?: () => void;
  /** Extra terms that should match but are not worth showing. */
  keywords?: string;
  accent?: JSX.Element;
}

const AI_DOT = <Sparkles className="h-3 w-3 shrink-0 text-accent" />;

export function CommandPalette(): JSX.Element | null {
  const { paletteOpen, setPaletteOpen } = useAppState();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const listRef = useRef<HTMLDivElement>(null);

  const entries = useMemo<Entry[]>(() => {
    // The assistant's own commands come from the same quick actions the chat
    // panel offers, so the palette cannot drift out of step with it.
    const screen = screenContextFor(location.pathname);
    const aiCommands: Entry[] = quickActionsFor(screen).map((action) => ({
      id: `ai-${action.id}`,
      group: 'VISTA AI',
      label: action.label,
      detail: action.prompt,
      keywords: 'ask vista ai assistant',
      accent: AI_DOT,
      run: () => summonAssistant({ prompt: action.prompt }),
    }));

    return [
      ...aiCommands,
      ...FLAT_NAV.map((item) => ({
        id: `nav-${item.to}`,
        group: 'Go to',
        label: item.label,
        detail: item.to,
        to: item.to,
      })),
      {
        id: 'action-new-target',
        group: 'Actions',
        label: 'Add a target',
        detail: 'Register an authorized asset',
        to: '/targets/new',
      },
      {
        id: 'action-new-scan',
        group: 'Actions',
        label: 'Configure a scan',
        detail: 'Choose scanners, scope and intensity',
        to: '/scans/configure',
      },
      ...MOCK_FINDINGS.map((f) => ({
        id: f.id,
        group: 'Findings',
        label: `${f.reference} · ${f.title}`,
        detail: `${SEVERITY_LABEL[f.severity]} · CVSS ${f.cvss.toFixed(1)} · ${f.assetName}`,
        to: `/vulnerabilities/${f.id}`,
        keywords: f.severity,
        accent: <span className={cn('h-1.5 w-1.5 rounded-full', SEVERITY_DOT[f.severity])} />,
      })),
      ...MOCK_ASSETS.map((a) => ({
        id: a.id,
        group: 'Assets',
        label: a.name,
        detail: `${a.host} · ${a.environment}`,
        to: `/assets/${a.id}`,
      })),
      ...MOCK_SCANS.map((s) => ({
        id: s.id,
        group: 'Scans',
        label: `${s.reference} · ${s.assetName}`,
        detail: `${s.type} scan · ${s.status}`,
        to: `/scans/${s.id}`,
      })),
      ...MOCK_REPORTS.map((r) => ({
        id: r.id,
        group: 'Reports',
        label: r.name,
        detail: `${r.kind} · ${r.format.toUpperCase()}`,
        to: '/reports',
      })),
    ];
  }, [location.pathname]);

  const results = useMemo(() => {
    const needle = query.trim();
    if (!needle) {
      return entries.filter((e) => e.group === 'VISTA AI' || e.group === 'Go to' || e.group === 'Actions').slice(0, 40);
    }

    /* Fuzzy, ranked: the label matters most, the detail line less, and the
       hidden keywords least — a severity word should surface a finding without
       out-ranking a finding whose title actually contains the query. */
    const scored = entries
      .map((entry) => ({
        entry,
        score: fuzzyBest(needle, [
          { text: entry.label, weight: 1 },
          { text: entry.detail, weight: 0.55 },
          { text: entry.keywords ?? '', weight: 0.4 },
          { text: entry.group, weight: 0.3 },
        ]),
      }))
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40);

    // Regroup after ranking so the headers still read in relevance order.
    const buckets = new Map<string, Entry[]>();
    for (const row of scored) {
      const bucket = buckets.get(row.entry.group) ?? [];
      bucket.push(row.entry);
      buckets.set(row.entry.group, bucket);
    }
    const ranked = [...buckets.values()].flat();

    // Anything can be handed to the assistant, including a question that
    // matches nothing in the workspace. It goes last on purpose: Enter should
    // still open the best match rather than divert every query into the chat.
    if (needle.length >= 3) {
      ranked.push({
        id: 'ai-freeform',
        group: 'VISTA AI',
        label: `Ask VISTA AI: “${needle}”`,
        detail: 'Opens the assistant with this question',
        accent: AI_DOT,
        run: () => summonAssistant({ prompt: needle }),
      });
    }
    return ranked;
  }, [entries, query]);

  useEffect(() => setIndex(0), [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      }
      if (e.key === 'Escape' && paletteOpen) setPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen, setPaletteOpen]);

  useEffect(() => {
    if (!paletteOpen) setQuery('');
  }, [paletteOpen]);

  // Keep the highlighted row in view when arrowing past the fold.
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [index, results]);

  if (!paletteOpen) return null;

  const commit = (entry: Entry): void => {
    setPaletteOpen(false);
    if (entry.run) entry.run();
    else if (entry.to) navigate(entry.to);
  };

  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[index]) {
      e.preventDefault();
      commit(results[index]);
    }
  };

  let lastGroup = '';
  const active = results[index];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[1500] flex items-start justify-center p-6 pt-[12vh]"
    >
      <div className="absolute inset-0 animate-fade-in bg-canvas-deep/80 backdrop-blur-sm" onClick={() => setPaletteOpen(false)} />
      <div className="panel relative w-full max-w-[640px] animate-scale-in overflow-hidden shadow-lift">
        <div className="flex items-center gap-3 border-b border-hairline/50 px-4">
          <Search className="h-4 w-4 shrink-0 text-ink-faint" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            data-cursor="text"
            placeholder="Search findings, assets and scans, jump to a screen — or ask VISTA AI"
            className="h-12 flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink-dim focus:outline-none"
          />
          <kbd className="mono shrink-0 rounded border border-hairline/60 px-1.5 py-0.5 text-[10px] text-ink-dim">esc</kbd>
        </div>

        <div ref={listRef} className="max-h-[52vh] overflow-y-auto py-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-[13px] text-ink-faint">Nothing in the workspace matches “{query}”.</p>
              <button
                onClick={() => {
                  setPaletteOpen(false);
                  summonAssistant({ prompt: query.trim() });
                }}
                data-cursor="action"
                className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/[0.07] px-2.5 py-1.5 text-[12px] text-accent transition-colors hover:bg-accent/[0.12]"
              >
                <Sparkles className="h-3 w-3" />
                Ask VISTA AI instead
              </button>
            </div>
          ) : (
            results.map((entry, i) => {
              const showGroup = entry.group !== lastGroup;
              lastGroup = entry.group;
              return (
                <div key={entry.id}>
                  {showGroup ? <p className="eyebrow px-4 pb-1 pt-2.5">{entry.group}</p> : null}
                  <button
                    data-active={i === index ? 'true' : undefined}
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => commit(entry)}
                    data-cursor="action"
                    className={cn(
                      'flex w-full items-center gap-3 px-4 py-2 text-left transition-colors',
                      i === index ? 'bg-accent/[0.09]' : 'hover:bg-white/[0.035]',
                    )}
                  >
                    {entry.accent ?? <span className="h-1.5 w-1.5 rounded-full bg-ink-dim/60" />}
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate text-[13px]', i === index ? 'text-ink' : 'text-ink-muted')}>
                        {entry.label}
                      </span>
                      <span className="block truncate text-[11px] text-ink-dim">{entry.detail}</span>
                    </span>
                    {i === index ? <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-accent" /> : null}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-hairline/50 bg-canvas-deep/40 px-4 py-2 text-[10px] text-ink-dim">
          <span className="inline-flex items-center gap-1">
            <ArrowUp className="h-2.5 w-2.5" />
            <ArrowDown className="h-2.5 w-2.5" />
            navigate
          </span>
          <span className="inline-flex items-center gap-1">
            <CornerDownLeft className="h-2.5 w-2.5" />
            {active?.run ? 'ask' : 'open'}
          </span>
          <span className="ml-auto">
            {results.length} result{results.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
