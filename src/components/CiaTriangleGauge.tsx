/**
 * Confidentiality/Integrity/Availability as a triangle gauge, parsed from the
 * finding's own CVSS vector string - never a guessed or evenly-split value.
 *
 * CVSS v3.x impact metrics are letter grades (N=None/L=Low/H=High); v2 uses
 * N=None/P=Partial/C=Complete. Both are 3-point scales, so each is mapped onto
 * the same 0/50/100 axis here. A metric absent from the vector (or no vector
 * at all) renders as "—", never as 0 - 0 would wrongly claim "no impact".
 */
const V3_SCALE: Record<string, number> = { N: 0, L: 50, H: 100 };
const V2_SCALE: Record<string, number> = { N: 0, P: 50, C: 100 };

export interface CiaValues {
  confidentiality: number | null;
  integrity: number | null;
  availability: number | null;
}

export function parseCiaFromVector(vector: string | null | undefined): CiaValues {
  if (!vector) return { confidentiality: null, integrity: null, availability: null };
  const isV2 = !vector.startsWith('CVSS:3');
  const scale = isV2 ? V2_SCALE : V3_SCALE;
  const read = (key: string): number | null => {
    const m = vector.match(new RegExp(`(?:^|/)${key}:([A-Z])(?:/|$)`));
    const letter = m?.[1];
    return letter && letter in scale ? scale[letter] : null;
  };
  return { confidentiality: read('C'), integrity: read('I'), availability: read('A') };
}

const SIZE = 180;
const CENTER = SIZE / 2;
const MAX_R = 66;
/** Labels sit outside the triangle (top value above y=0, side labels past
 * x=0/180), so the viewBox is padded to keep them from being clipped. */
const VB = { x: -26, y: -20, w: SIZE + 52, h: SIZE - 10 };
/** 12 o'clock, 4 o'clock, 8 o'clock - one axis per CIA letter. */
const AXES = [
  { key: 'confidentiality', label: 'C', angle: -90 },
  { key: 'integrity', label: 'I', angle: 30 },
  { key: 'availability', label: 'A', angle: 150 },
] as const;

function point(angleDeg: number, r: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [CENTER + r * Math.cos(rad), CENTER + r * Math.sin(rad)];
}

export function CiaTriangleGauge({ values, className }: { values: CiaValues; className?: string }): JSX.Element {
  const ring = (frac: number): string => AXES.map((ax) => point(ax.angle, MAX_R * frac).join(',')).join(' ');
  const known = AXES.filter((ax) => values[ax.key] !== null);
  const shapePoints = known.length ? AXES.map((ax) => point(ax.angle, (MAX_R * (values[ax.key] ?? 0)) / 100).join(',')).join(' ') : '';

  return (
    <div className={className}>
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} width={VB.w} height={VB.h} role="img" aria-label="Confidentiality, integrity and availability impact, from the CVSS vector">
        {[0.33, 0.66, 1].map((f) => (
          <polygon key={f} points={ring(f)} fill="none" stroke="currentColor" className="text-line" strokeWidth={1} />
        ))}
        {AXES.map((ax) => {
          const [x, y] = point(ax.angle, MAX_R);
          return <line key={ax.key} x1={CENTER} y1={CENTER} x2={x} y2={y} stroke="currentColor" className="text-line" strokeWidth={1} />;
        })}
        {shapePoints && <polygon points={shapePoints} fill="var(--tw-color-ai, rgb(var(--c-ai)))" className="fill-ai/25 stroke-ai" strokeWidth={1.5} />}
        {AXES.map((ax) => {
          const [lx, ly] = point(ax.angle, MAX_R + 16);
          const v = values[ax.key];
          return (
            <g key={`${ax.key}-label`}>
              <text x={lx} y={ly - 5} textAnchor="middle" className="fill-ink font-display text-[15px] font-semibold">
                {v !== null ? v : '—'}
              </text>
              <text x={lx} y={ly + 8} textAnchor="middle" className="fill-ink-faint text-[9px] uppercase tracking-wider">
                {ax.label === 'C' ? 'Confidentiality' : ax.label === 'I' ? 'Integrity' : 'Availability'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
