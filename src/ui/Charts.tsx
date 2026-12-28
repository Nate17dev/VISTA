import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
  type TooltipProps,
} from 'recharts';
import { SEVERITIES, SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import type { Severity } from '@/lib/types';
import { SeverityMark } from './SeverityMark';

// One chart language: quiet axes, dashed theme-aware grid, eased draw-in.
const AXIS = { stroke: 'rgb(var(--c-ink-faint))', fontSize: 11, tickLine: false, axisLine: false, tick: { fill: 'rgb(var(--c-ink-faint))', fontSize: 11 } } as const;
const GRID_STROKE = 'rgb(var(--c-line) / 0.14)';
const GRID = { stroke: GRID_STROKE, strokeDasharray: '3 5', vertical: false } as const;
const EASE = 'ease-out' as const;
const DRAW_MS = 1100;

function ChartTooltip({ active, payload, label, unit, absolute }: TooltipProps<number, string> & { unit?: string; absolute?: boolean }): JSX.Element | null {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[132px] rounded-xl border border-line-strong bg-panel/95 px-3.5 py-2.5 shadow-pop backdrop-blur-md">
      {label !== undefined && <p className="mb-1.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-ink-faint">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey ?? p.name)} className="flex items-center justify-between gap-4 text-[12px] text-ink-muted">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full ring-2 ring-panel" style={{ background: (p.color ?? p.payload?.fill) as string }} />
            {p.name}
          </span>
          <span className="font-display text-[15px] font-semibold text-ink tabular">
            {absolute ? Math.abs(p.value ?? 0) : p.value}
            {unit ?? ''}
          </span>
        </p>
      ))}
    </div>
  );
}

/** The hovered point on a curve: a solid dot inside a soft ring. */
function ActiveDot({ cx, cy, stroke }: { cx?: number; cy?: number; stroke?: string }): JSX.Element | null {
  if (cx === undefined || cy === undefined) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={10} fill={stroke} fillOpacity={0.15} />
      <circle cx={cx} cy={cy} r={5} fill="rgb(var(--c-panel))" stroke={stroke} strokeWidth={2.5} />
    </g>
  );
}

export function SeverityDonut({ counts, size = 180 }: { counts: Record<Severity, number>; size?: number }): JSX.Element {
  const data = SEVERITIES.map((s) => ({ name: SEVERITY_LABEL[s], value: counts[s] ?? 0, severity: s })).filter((d) => d.value > 0);
  const total = data.reduce((n, d) => n + d.value, 0);
  const summary = total ? data.map((d) => `${d.value} ${d.name.toLowerCase()}`).join(', ') : 'no open findings';
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Open findings by severity: ${summary}`}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={total ? data : [{ name: 'None', value: 1, severity: 'info' }]}
              dataKey="value"
              innerRadius="70%"
              outerRadius="100%"
              paddingAngle={total > 1 ? 3 : 0}
              cornerRadius={6}
              stroke="none"
              isAnimationActive
              animationDuration={DRAW_MS}
              animationEasing={EASE}
            >
              {(total ? data : [{ severity: 'none' }]).map((d) => (
                <Cell key={d.severity} fill={d.severity === 'none' ? 'rgb(var(--c-panel))' : SEVERITY_HEX[d.severity as Severity]} />
              ))}
            </Pie>
            {total > 0 && <Tooltip content={<ChartTooltip />} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold text-ink tabular">{total}</span>
          <span className="text-2xs text-ink-faint">open findings</span>
        </div>
      </div>
      <ul className="min-w-[140px] flex-1 space-y-2">
        {SEVERITIES.filter((s) => s !== 'unclassified' || (counts[s] ?? 0) > 0).map((s) => (
          <li key={s} className="flex items-center gap-2.5 text-xs">
            <SeverityMark severity={s} size={10} />
            <span className="flex-1 text-ink-muted">{SEVERITY_LABEL[s]}</span>
            <span className="font-semibold text-ink tabular">{counts[s] ?? 0}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScoreTrend({ data, height = 220 }: { data: { label: string; score: number; target: string }[]; height?: number }): JSX.Element {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="score-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--c-viz))" stopOpacity={0.35} />
            <stop offset="60%" stopColor="rgb(var(--c-viz))" stopOpacity={0.08} />
            <stop offset="100%" stopColor="rgb(var(--c-viz))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="score-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgb(var(--c-viz-2))" />
            <stop offset="100%" stopColor="rgb(var(--c-viz))" />
          </linearGradient>
        </defs>
        <CartesianGrid {...GRID} />
        <XAxis dataKey="label" {...AXIS} minTickGap={24} dy={8} />
        <YAxis domain={[0, 100]} {...AXIS} width={40} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgb(var(--c-viz) / 0.5)', strokeDasharray: '4 4' }} />
        <Area
          type="monotone"
          dataKey="score"
          name="Security score"
          stroke="url(#score-stroke)"
          strokeWidth={3}
          strokeLinecap="round"
          fill="url(#score-fill)"
          dot={false}
          activeDot={<ActiveDot stroke="rgb(var(--c-viz))" />}
          animationDuration={DRAW_MS * 1.3}
          animationEasing={EASE}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** One average score per week. Weeks before the first scan are left empty. */
export function ScoreByWeek({ data, height = 220 }: { data: { label: string; score: number | null }[]; height?: number }): JSX.Element {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 12, right: 12, left: -8, bottom: 0 }}>
        <CartesianGrid {...GRID} />
        <XAxis dataKey="label" {...AXIS} minTickGap={24} dy={8} />
        <YAxis domain={[0, 100]} {...AXIS} width={40} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgb(var(--c-viz) / 0.5)', strokeDasharray: '4 4' }} />
        <Line type="linear" dataKey="score" name="Average score" stroke="rgb(var(--c-viz))" strokeWidth={2} dot={false} activeDot={<ActiveDot stroke="rgb(var(--c-viz))" />} animationDuration={DRAW_MS} animationEasing={EASE} />
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Fixed above the line and new below it, so the taller side says who is winning. */
export function FoundFixedBars({ data, height = 196 }: { data: { label: string; found: number; fixed: number }[]; height?: number }): JSX.Element {
  const rows = data.map((d) => ({ ...d, below: -d.found }));
  return (
    <>
      <ul className="mb-1 flex gap-4 text-xs text-ink-muted">
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: 'rgb(var(--c-ok))' }} /> Fixed, above the line
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: 'rgb(var(--sev-critical))' }} /> New, below the line
        </li>
      </ul>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={rows} stackOffset="sign" margin={{ top: 8, right: 12, left: -8, bottom: 0 }} barCategoryGap="25%">
          <CartesianGrid {...GRID} />
          <XAxis dataKey="label" {...AXIS} minTickGap={24} dy={8} />
          <YAxis allowDecimals={false} {...AXIS} width={40} tickFormatter={(v: number) => String(Math.abs(v))} />
          <Tooltip content={<ChartTooltip absolute />} cursor={{ fill: 'rgb(var(--c-ink) / 0.05)' }} />
          <ReferenceLine y={0} stroke="rgb(var(--c-ink-faint))" />
          <Bar dataKey="fixed" name="Fixed" stackId="net" fill="rgb(var(--c-ok))" maxBarSize={24} radius={[4, 4, 0, 0]} animationDuration={DRAW_MS} animationEasing={EASE} />
          <Bar dataKey="below" name="New" stackId="net" fill="rgb(var(--sev-critical))" maxBarSize={24} radius={[4, 4, 0, 0]} animationDuration={DRAW_MS} animationEasing={EASE} />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

export function SeverityBars({
  data,
  height = 240,
}: {
  data: Array<{ label: string } & Record<Severity, number>>;
  height?: number;
}): JSX.Element {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }} barCategoryGap={10}>
        <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 5" horizontal={false} />
        <XAxis type="number" allowDecimals={false} {...AXIS} />
        <YAxis type="category" dataKey="label" {...AXIS} width={140} tick={{ fill: 'rgb(var(--c-ink-muted))', fontSize: 12 }} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgb(var(--c-ink) / 0.04)', radius: 8 } as never} />
        {SEVERITIES.map((s, i) => (
          <Bar
            key={s}
            dataKey={s}
            name={SEVERITY_LABEL[s]}
            stackId="sev"
            fill={SEVERITY_HEX[s]}
            radius={i === SEVERITIES.length - 1 ? [0, 8, 8, 0] : i === 0 ? [8, 0, 0, 8] : 0}
            background={i === 0 ? { fill: 'rgb(var(--c-ink) / 0.04)', radius: 8 } as never : undefined}
            animationDuration={DRAW_MS}
            animationBegin={i * 90}
            animationEasing={EASE}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export interface MatrixPoint {
  id: string;
  title: string;
  cvss: number;
  priority: number;
  severity: Severity;
}

export function PriorityMatrix({ points, height = 280, onSelect }: { points: MatrixPoint[]; height?: number; onSelect?: (id: string) => void }): JSX.Element {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart margin={{ top: 10, right: 16, left: -10, bottom: 8 }}>
        <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 5" />
        {/* the "fix first" quadrant: high CVSS and high priority */}
        <rect x="55%" y="0" width="45%" height="45%" fill="rgb(var(--sev-critical) / 0.05)" />
        <XAxis type="number" dataKey="cvss" name="CVSS" domain={[0, 10]} {...AXIS} label={{ value: 'CVSS base', position: 'insideBottom', offset: -4, fill: 'rgb(var(--c-ink-faint))', fontSize: 11 }} />
        <YAxis type="number" dataKey="priority" name="Priority" domain={[0, 10]} {...AXIS} width={40} />
        <ZAxis range={[70, 70]} />
        <Tooltip
          cursor={{ strokeDasharray: '4 4', stroke: 'rgb(var(--c-ink) / 0.25)' }}
          content={({ active, payload }) => {
            const p = active && payload?.[0]?.payload as MatrixPoint | undefined;
            if (!p) return null;
            return (
              <div className="max-w-xs rounded-xl border border-line-strong bg-panel/95 px-3.5 py-2.5 text-xs shadow-pop backdrop-blur-md">
                <p className="font-medium text-ink">{p.title}</p>
                <p className="mt-1 text-ink-muted">
                  CVSS {p.cvss.toFixed(1)} · Priority {p.priority.toFixed(1)}
                </p>
              </div>
            );
          }}
        />
        <Scatter data={points} onClick={(p: MatrixPoint) => onSelect?.(p.id)} className="cursor-pointer" animationDuration={DRAW_MS} animationEasing={EASE}>
          {points.map((p) => (
            <Cell key={p.id} fill={SEVERITY_HEX[p.severity]} fillOpacity={0.75} stroke={SEVERITY_HEX[p.severity]} strokeWidth={6} strokeOpacity={0.18} />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
