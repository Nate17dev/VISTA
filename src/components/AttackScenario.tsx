import { useId } from 'react';
import { cn } from '@/lib/format';

export interface ScenarioStep {
  /** A neutral label: "Step N" plus the sentence's own first words. */
  title: string;
  /** The model's own sentence - never rewritten. */
  text: string;
}

export interface EvidenceItem {
  /** The scanner that produced the fact, or "scanner". */
  tag: string;
  text: string;
}

/**
 * Splits the model's free-text attack scenario into its own sentences, so the
 * pathway shows exactly what the model wrote, numbered in its order. The AI
 * schema has no structured steps: nothing here is a step the model did not
 * write, and no step is named for a phase (e.g. "lateral movement") it did not name.
 */
export function scenarioSteps(text: string | undefined | null, max = 4): ScenarioStep[] {
  const sentences = (text ?? '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);
  if (sentences.length > max) sentences.splice(max - 1, sentences.length, sentences.slice(max - 1).join(' '));
  return sentences.map((s, i) => ({ title: `Step ${i + 1} · ${firstWords(s, 4)}`, text: s }));
}

export function firstWords(text: string, n: number): string {
  const words = text.replace(/[.!?]+$/, '').split(/\s+/);
  return words.length > n ? `${words.slice(0, n).join(' ')}…` : words.join(' ');
}

/** Breaks text into at most `lines` lines of ~`width` characters, ellipsizing the last. */
export function wrap(text: string, width: number, lines: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if ((line + ' ' + word).trim().length > width && line) {
      out.push(line);
      line = word;
      if (out.length === lines) break;
    } else line = `${line} ${word}`.trim();
  }
  if (out.length < lines && line) out.push(line);
  const used = out.join(' ').split(/\s+/).length;
  if (used < text.split(/\s+/).length && out.length) out[out.length - 1] = `${out[out.length - 1].replace(/[.,;:]?$/, '')}…`;
  return out;
}

const W = 1300;
const H = 430;
const X0 = 70;
const X1 = 1250;

/** Smooth path through points (Catmull-Rom to cubic Bezier). */
function smooth(points: [number, number][]): string {
  if (points.length < 2) return '';
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Linear y on the polyline at x - good enough to anchor a connector to the curve. */
function yAt(points: [number, number][], x: number): number {
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    if (x >= ax && x <= bx) return ay + ((x - ax) / (bx - ax || 1)) * (by - ay);
  }
  return points[points.length - 1][1];
}

/**
 * The model's attack scenario as a left-to-right pathway: numbered nodes are
 * its own sentences (AI inference); the boxes below are the scanner facts it
 * was given (observed). Connectors meet the curve, not a node - the model
 * does not say which fact supports which sentence, so none is implied.
 */
export function AttackScenario({
  steps,
  evidence,
  startLabel,
  selected,
  onSelect,
}: {
  steps: ScenarioStep[];
  evidence: EvidenceItem[];
  startLabel: string;
  selected: number;
  onSelect: (i: number) => void;
}): JSX.Element {
  const gid = `as-${useId().replace(/:/g, '')}`;
  const n = steps.length;
  const nodes: [number, number][] = steps.map((_, i) => {
    const x = X0 + 130 + ((X1 - X0 - 260) * (n === 1 ? 0.5 : i / (n - 1)));
    return [x, 222 - 42 * Math.sin((Math.PI * (i + 1)) / (n + 1))];
  });
  const points: [number, number][] = [[X0, 238], ...nodes, [X1, nodes.length ? nodes[nodes.length - 1][1] + 16 : 238]];
  const ev = evidence.slice(0, 5);
  const boxW = 180;
  const gap = ev.length > 1 ? (X1 - X0 - boxW * ev.length) / (ev.length - 1) : 0;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="The model's attack scenario, sentence by sentence, above the scanner evidence it was given">
      <defs>
        <linearGradient id={`${gid}-line`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="rgb(var(--c-ai))" />
          <stop offset="0.55" stopColor="#c04fd0" />
          <stop offset="1" stopColor="rgb(var(--sev-critical))" />
        </linearGradient>
        <filter id={`${gid}-glow`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <text x={X0} y={points[0][1] - 10} className="fill-ink-faint font-mono" fontSize={11}>
        {startLabel.length > 28 ? `${startLabel.slice(0, 27)}…` : startLabel}
      </text>
      {n > 0 && (
        <>
          <path d={smooth(points)} fill="none" stroke={`url(#${gid}-line)`} strokeWidth={6} opacity={0.45} filter={`url(#${gid}-glow)`} />
          <path d={smooth(points)} fill="none" stroke={`url(#${gid}-line)`} strokeWidth={2.2} />
        </>
      )}

      {ev.map((e, i) => {
        const x = X0 + i * (boxW + gap);
        const cx = x + boxW / 2;
        return (
          <g key={i}>
            <path d={`M ${cx} 340 Q ${cx} ${(340 + yAt(points, cx)) / 2 + 20} ${cx} ${yAt(points, cx) + 6}`} fill="none" stroke="rgb(var(--c-line) / 0.28)" strokeDasharray="3 4" />
            <rect x={x} y={340} width={boxW} height={40} rx={6} fill="rgb(var(--c-panel))" stroke="rgb(var(--c-line) / 0.25)" />
            <text x={x + 10} y={356} className="fill-ink font-mono" fontSize={11}>
              {`${e.tag} · ${e.text}`.slice(0, 26)}
              {`${e.tag} · ${e.text}`.length > 26 ? '…' : ''}
              <title>{e.text}</title>
            </text>
            <text x={x + 10} y={371} className="fill-ink-faint font-mono" fontSize={9.5}>
              evidence · scanner fact
            </text>
          </g>
        );
      })}
      {ev.length > 0 && (
        <text x={X0} y={326} className="fill-ink-faint font-mono" fontSize={10} letterSpacing={1.4}>
          SCANNER EVIDENCE GIVEN TO THE MODEL
        </text>
      )}

      {steps.map((s, i) => {
        const [x, y] = nodes[i];
        const active = i === selected;
        const above = i % 2 === 0;
        return (
          <g key={i} className="cursor-pointer" onClick={() => onSelect(i)} role="button" tabIndex={0} aria-label={`${s.title}: ${s.text}`} aria-pressed={active}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(i))}>
            {active && <circle cx={x} cy={y} r={27} fill="none" stroke="rgb(var(--sev-critical))" strokeOpacity={0.45} strokeDasharray="3 3" />}
            <circle cx={x} cy={y} r={18} fill="rgb(var(--c-panel))" stroke={i === n - 1 ? 'rgb(var(--c-ai))' : 'rgb(var(--sev-critical))'} strokeWidth={2.2} />
            <circle cx={x} cy={y} r={18} fill="none" stroke={i === n - 1 ? 'rgb(var(--c-ai))' : 'rgb(var(--sev-critical))'} strokeWidth={8} opacity={0.15} />
            <text x={x} y={y + 5} textAnchor="middle" className="fill-ink font-semibold" fontSize={14}>
              {i + 1}
            </text>
            <text x={x} y={above ? y - 40 : y + 44} textAnchor="middle" className={cn('font-semibold', active ? 'fill-ink' : 'fill-ink/90')} fontSize={13.5}>
              {s.title.replace(/^Step \d+ · /, '')}
            </text>
            {wrap(s.text, 40, 3).map((line, li) => (
              <text key={li} x={x} y={(above ? y + 44 : y + 64) + li * 15} textAnchor="middle" className="fill-ink-muted" fontSize={11.5}>
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
