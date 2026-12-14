import { firstWords, type EvidenceItem } from '@/components/AttackScenario';
import type { CiaValues } from '@/components/CiaTriangleGauge';
import { easeOut, useFloatClock } from '@/ui/useFloatClock';
import { COMPACT_BELOW, useWidth } from '@/ui/useWidth';

/* ────────────────────────────────────────────────────────────────────
 * The reasoning stack as three floating planes:
 *   L3 impact      - the C / I / A triangle from the CVSS vector
 *   L2 reasoning   - the model's attack steps, chained in order
 *   L1 evidence    - the scanner facts the model was given
 * Each fact rises to the reasoning plane, never to a particular step: the
 * analysis record does not say which fact supports which step, so no line
 * pretends it does. Steps are clickable; hovering a fact shows its text.
 * ──────────────────────────────────────────────────────────────────── */

/** Wide: names left of the planes. Compact (phones): a narrower drawing, names above each plane. */
const geometry = (compact: boolean) =>
  compact ? { W: 620, H: 560, X0: 16, PW: 420, PD: 96, SKEW: 130, GAP: 162, TOP: 70 } : { W: 1040, H: 470, X0: 250, PW: 540, PD: 100, SKEW: 160, GAP: 138, TOP: 34 };

const TONE = ['var(--c-ai-soft)', 'var(--c-ai)', 'var(--c-viz)'];
const TITLE = ['L3 · IMPACT', 'L2 · AI REASONING', 'L1 · SCANNER EVIDENCE'];
const NOTE = ['assessment, from the CVSS vector', 'model inference', 'facts the model was given'];
const LETTER: Record<number, string> = { 0: 'None', 50: 'Low', 100: 'High' };

export function ReasoningLayers({
  evidence,
  steps,
  cia,
  selected,
  onSelect,
}: {
  evidence: EvidenceItem[];
  steps: { title: string; text: string }[];
  cia: CiaValues;
  selected: number;
  onSelect: (i: number) => void;
}): JSX.Element {
  const [box, width] = useWidth<HTMLDivElement>();
  const compact = width > 0 && width < COMPACT_BELOW;
  const { W, H, X0, PW, PD, SKEW, GAP, TOP } = geometry(compact);
  const { t, reduced, tilt, pointer } = useFloatClock();
  const skew = SKEW + tilt.x * 36;
  const appear = (row: number): number => easeOut((t - (2 - row) * 0.18) / 0.75); // evidence first, impact last
  const rowY = (row: number): number => TOP + row * GAP + (reduced ? 0 : Math.sin(t * 0.85 + row * 1.3) * 3.5) + (1 - appear(row)) * 50 + tilt.y * row * 4;
  const at = (row: number, u: number, v: number): { x: number; y: number } => ({
    x: X0 + u * PW + v * skew + tilt.x * row * 5,
    y: rowY(row) + (1 - v) * PD,
  });

  const ev = evidence.slice(0, 6);
  const spread = (i: number, n: number, lo: number, hi: number): number => (n <= 1 ? (lo + hi) / 2 : lo + (i * (hi - lo)) / (n - 1));
  const evPos = ev.map((_, i) => ({ u: spread(i, ev.length, 0.1, 0.86), v: i % 2 ? 0.32 : 0.66 }));
  const stPos = steps.map((_, i) => ({ u: spread(i, steps.length, 0.12, 0.84), v: 0.5 + (i % 2 ? -0.16 : 0.16) }));
  const impact = at(0, 0.5, 0.5);
  const triY = impact.y - 34;
  const values = [cia.confidentiality, cia.integrity, cia.availability];
  const filled = values.filter((v) => v !== null).length;

  return (
    <div ref={box} className="h-full w-full" style={compact ? { aspectRatio: `${W} / ${H}`, height: 'auto' } : undefined}>
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full select-none" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Scanner evidence, the model's reasoning and the impact, as three floating layers" {...pointer}>
      <defs>
        {TONE.map((tone, row) => (
          <linearGradient key={row} id={`rl-plane-${row}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={`rgb(${tone})`} stopOpacity={0.17} />
            <stop offset="1" stopColor={`rgb(${tone})`} stopOpacity={0.03} />
          </linearGradient>
        ))}
        <filter id="rl-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="rl-blur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        <radialGradient id="rl-orb" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="white" stopOpacity={0.8} />
          <stop offset="0.4" stopColor="white" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* planes, lowest first */}
      {[2, 1, 0].map((row) => {
        const c = [at(row, 0, 0), at(row, 1, 0), at(row, 1, 1), at(row, 0, 1)];
        const tone = TONE[row]!;
        return (
          <g key={row} opacity={appear(row)}>
            <polygon points={c.map((p) => `${p.x + 10},${p.y + 24}`).join(' ')} fill="rgb(var(--shadow))" opacity={0.16} filter="url(#rl-blur)" />
            <polygon points={c.map((p) => `${p.x},${p.y}`).join(' ')} fill={`url(#rl-plane-${row})`} stroke={`rgb(${tone})`} strokeOpacity={0.5} />
            {Array.from({ length: 7 }, (_, k) => {
              const a = at(row, (k + 1) / 8, 0);
              const b = at(row, (k + 1) / 8, 1);
              return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={`rgb(${tone})`} strokeOpacity={0.08} />;
            })}
            <line x1={c[0]!.x} y1={c[0]!.y} x2={c[1]!.x} y2={c[1]!.y} stroke={`rgb(${tone})`} strokeWidth={2} strokeOpacity={0.85} />
            {!reduced && <circle cx={c[0]!.x + (c[1]!.x - c[0]!.x) * ((t * 0.13 + row * 0.3) % 1)} cy={c[0]!.y} r={2.4} fill={`rgb(${tone})`} filter="url(#rl-glow)" />}
            <text x={compact ? c[3]!.x : X0 - 22} y={compact ? c[3]!.y - 10 : c[0]!.y - PD / 2 + 2} textAnchor={compact ? 'start' : 'end'} fill={`rgb(${tone})`} fontSize={compact ? 15 : 11.5} fontWeight={700} letterSpacing="0.08em" paintOrder="stroke" stroke="rgb(var(--c-panel))" strokeWidth={compact ? 5 : 0} strokeLinejoin="round">
              {TITLE[row]}
            </text>
            <text x={X0 - 22} y={c[0]!.y - PD / 2 + 17} textAnchor="end" className="fill-ink-faint" fontSize={10} display={compact ? 'none' : undefined}>
              {NOTE[row]}
            </text>
          </g>
        );
      })}

      {/* every fact rises to the reasoning plane (not to a step) */}
      {ev.map((e, i) => {
        const a = at(2, evPos[i]!.u, evPos[i]!.v);
        const b = at(1, evPos[i]!.u, evPos[i]!.v);
        const s = reduced ? 0.6 : (t * 0.45 + i * 0.23) % 1;
        return (
          <g key={`rise-${i}`} opacity={Math.min(appear(2), appear(1))}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgb(var(--c-viz))" strokeOpacity={0.45} strokeWidth={1.2} />
            <ellipse cx={b.x} cy={b.y} rx={9} ry={3} fill="none" stroke="rgb(var(--c-viz))" strokeOpacity={0.6} />
            {!reduced && <circle cx={a.x + (b.x - a.x) * s} cy={a.y + (b.y - a.y) * s} r={2.6} fill="rgb(var(--c-viz))" filter="url(#rl-glow)" />}
            <title>{`${e.tag} · ${e.text}`}</title>
          </g>
        );
      })}

      {/* the inference chain, step to step, then up to the impact */}
      {steps.map((_, i) => {
        if (i === 0) return null;
        const a = at(1, stPos[i - 1]!.u, stPos[i - 1]!.v);
        const b = at(1, stPos[i]!.u, stPos[i]!.v);
        const s = (t * 0.5 + i * 0.3) % 1;
        return (
          <g key={`chain-${i}`} opacity={appear(1)}>
            <line x1={a.x} y1={a.y - 14} x2={b.x} y2={b.y - 14} stroke="rgb(var(--c-ai))" strokeWidth={1.6} strokeDasharray="5 4" className={reduced ? undefined : 'animate-flow'} />
            {!reduced && <circle cx={a.x + (b.x - a.x) * s} cy={a.y - 14 + (b.y - a.y) * s} r={2.4} fill="rgb(var(--c-ai))" filter="url(#rl-glow)" />}
          </g>
        );
      })}
      {steps.length > 0 &&
        (() => {
          const last = at(1, stPos[steps.length - 1]!.u, stPos[steps.length - 1]!.v);
          const s = (t * 0.4) % 1;
          return (
            <g opacity={Math.min(appear(1), appear(0))}>
              <path d={`M${last.x},${last.y - 14} C${last.x},${last.y - 80} ${impact.x},${triY + 90} ${impact.x},${triY + 26}`} fill="none" stroke="rgb(var(--c-ai))" strokeOpacity={0.6} strokeDasharray="5 4" className={reduced ? undefined : 'animate-flow'} />
              {!reduced && (
                <circle
                  cx={(1 - s) ** 3 * last.x + 3 * (1 - s) ** 2 * s * last.x + 3 * (1 - s) * s * s * impact.x + s ** 3 * impact.x}
                  cy={(1 - s) ** 3 * (last.y - 14) + 3 * (1 - s) ** 2 * s * (last.y - 80) + 3 * (1 - s) * s * s * (triY + 90) + s ** 3 * (triY + 26)}
                  r={2.6}
                  fill="rgb(var(--c-ai))"
                  filter="url(#rl-glow)"
                />
              )}
            </g>
          );
        })()}

      {/* L1 facts: diamonds lying on the plane, a short label beside */}
      {ev.map((e, i) => {
        const p = at(2, evPos[i]!.u, evPos[i]!.v);
        const label = firstWords(e.text, 4);
        const w = Math.min(170, label.length * 5.6 + 18);
        return (
          <g key={`ev-${i}`} opacity={appear(2)}>
            <polygon points={`${p.x},${p.y - 5} ${p.x + 9},${p.y} ${p.x},${p.y + 5} ${p.x - 9},${p.y}`} fill="rgb(var(--c-viz))" fillOpacity={0.85} stroke="rgb(var(--c-viz))" />
            <rect x={p.x - w / 2} y={p.y + 10} width={w} height={17} rx={8.5} fill="rgb(var(--c-panel))" fillOpacity={0.94} stroke="rgb(var(--c-viz))" strokeOpacity={0.45} />
            <text x={p.x} y={p.y + 22} textAnchor="middle" className="fill-ink-muted" fontSize={9.5}>
              {label}
            </text>
            <title>{`${e.tag} · ${e.text}`}</title>
          </g>
        );
      })}

      {/* L2 steps: orbs floating over the plane */}
      {steps.map((st, i) => {
        const p = at(1, stPos[i]!.u, stPos[i]!.v);
        const y = p.y - 14;
        const active = i === selected;
        const ring = (t * 1.1 + i * 0.4) % 1;
        return (
          <g
            key={`st-${i}`}
            opacity={appear(1)}
            className="cursor-pointer outline-none"
            role="button"
            tabIndex={0}
            aria-pressed={active}
            aria-label={`Step ${i + 1}: ${st.text}`}
            onClick={() => onSelect(i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(i))}
          >
            <ellipse cx={p.x} cy={p.y} rx={10} ry={3.2} fill="rgb(var(--c-ai))" opacity={0.3} />
            <line x1={p.x} y1={p.y} x2={p.x} y2={y} stroke="rgb(var(--c-ai))" strokeOpacity={0.5} strokeDasharray="2 2" />
            {active && !reduced && <circle cx={p.x} cy={y} r={15 + ring * 14} fill="none" stroke="rgb(var(--c-ai))" strokeOpacity={0.7 * (1 - ring)} />}
            <circle cx={p.x} cy={y} r={active ? 15 : 12.5} fill={active ? 'rgb(var(--c-ai))' : 'rgb(var(--c-panel))'} stroke="rgb(var(--c-ai))" strokeWidth={2} filter={active ? 'url(#rl-glow)' : undefined} />
            <circle cx={p.x} cy={y} r={active ? 15 : 12.5} fill="url(#rl-orb)" opacity={0.5} />
            <text x={p.x} y={y + 4} textAnchor="middle" fill={active ? 'rgb(var(--c-panel))' : 'rgb(var(--c-ink))'} fontSize={11.5} fontWeight={700}>
              {i + 1}
            </text>
            {/* titles alternate above and below so neighbours never collide */}
            <text x={p.x} y={i % 2 ? y + 34 : y - 22} textAnchor="middle" className="fill-ink" fontSize={10.5} fontWeight={600} paintOrder="stroke" stroke="rgb(var(--c-panel))" strokeWidth={3} strokeOpacity={0.8}>
              {firstWords(st.text, 3)}
            </text>
          </g>
        );
      })}

      {/* L3 impact: the C / I / A triangle, filled to each letter, floating */}
      <g opacity={appear(0)}>
        <ellipse cx={impact.x} cy={impact.y} rx={58} ry={14} fill="rgb(var(--c-ai))" opacity={0.18} filter="url(#rl-blur)" />
        {!reduced && (
          <circle cx={impact.x} cy={triY} r={52} fill="none" stroke="rgb(var(--c-ai-soft))" strokeOpacity={0.35} strokeDasharray="3 7" transform={`rotate(${(t * 20) % 360} ${impact.x} ${triY})`} />
        )}
        <polygon points={`${impact.x},${triY - 38} ${impact.x - 44},${triY + 32} ${impact.x + 44},${triY + 32}`} fill="rgb(var(--c-ai) / 0.12)" stroke="rgb(var(--c-ai-soft))" strokeWidth={1.6} filter="url(#rl-glow)" />
        {filled > 0 && (
          <polygon
            points={[
              [impact.x, triY - 38 * ((values[0] ?? 0) / 100)],
              [impact.x - 44 * ((values[2] ?? 0) / 100), triY + 32 * ((values[2] ?? 0) / 100)],
              [impact.x + 44 * ((values[1] ?? 0) / 100), triY + 32 * ((values[1] ?? 0) / 100)],
            ]
              .map((q) => q.join(','))
              .join(' ')}
            fill="rgb(var(--c-ai))"
            fillOpacity={0.45}
          />
        )}
        {(
          [
            ['C', values[0], impact.x, triY - 48],
            ['A', values[2], impact.x - 64, triY + 44],
            ['I', values[1], impact.x + 64, triY + 44],
          ] as const
        ).map(([k, v, x, y]) => (
          <g key={k}>
            <rect x={x - 30} y={y - 12} width={60} height={17} rx={8.5} fill="rgb(var(--c-panel))" fillOpacity={0.94} stroke="rgb(var(--c-ai-soft))" strokeOpacity={0.45} />
            <text x={x} y={y + 1} textAnchor="middle" className="fill-ink" fontSize={10} fontWeight={600}>
              {k} {v === null ? '—' : LETTER[v]}
            </text>
          </g>
        ))}
      </g>
    </svg>
    </div>
  );
}
