import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
  type TooltipProps,
} from 'recharts';
import { ACCENT_HEX, SEVERITIES, SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import type { Severity } from '@/lib/types';

const AXIS = { stroke: '#6b7a90', fontSize: 11, tickLine: false, axisLine: false } as const;
const GRID = { stroke: 'rgb(255 255 255 / 0.06)', vertical: false } as const;

function ChartTooltip({ active, payload, label, unit }: TooltipProps<number, string> & { unit?: string }): JSX.Element | null {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line-strong bg-elevated/95 px-3 py-2 text-xs shadow-pop backdrop-blur">
      {label !== undefined && <p className="mb-1 font-medium text-ink">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey ?? p.name)} className="flex items-center gap-2 text-ink-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: (p.color ?? p.payload?.fill) as string }} />
          {p.name}: <span className="font-semibold text-ink tabular">{p.value}{unit ?? ''}</span>
        </p>
      ))}
    </div>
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
              paddingAngle={total > 1 ? 2 : 0}
              stroke="none"
              isAnimationActive
              animationDuration={700}
            >
              {(total ? data : [{ severity: 'none' }]).map((d) => (
                <Cell key={d.severity} fill={d.severity === 'none' ? '#1d1d22' : SEVERITY_HEX[d.severity as Severity]} />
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
            <span className="h-2 w-2 rounded-full" style={{ background: SEVERITY_HEX[s] }} />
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
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="score-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT_HEX} stopOpacity={0.32} />
            <stop offset="100%" stopColor={ACCENT_HEX} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid {...GRID} />
        <XAxis dataKey="label" {...AXIS} minTickGap={24} />
        <YAxis domain={[0, 100]} {...AXIS} width={40} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgb(34 211 238 / 0.3)' }} />
        <Area type="monotone" dataKey="score" name="Security score" stroke={ACCENT_HEX} strokeWidth={2} fill="url(#score-fill)" animationDuration={800} />
      </AreaChart>
    </ResponsiveContainer>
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
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }} barCategoryGap={8}>
        <CartesianGrid stroke="rgb(255 255 255 / 0.06)" horizontal={false} />
        <XAxis type="number" allowDecimals={false} {...AXIS} />
        <YAxis type="category" dataKey="label" {...AXIS} width={140} tick={{ fill: '#9aa7bb', fontSize: 11 }} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgb(255 255 255 / 0.04)' }} />
        {SEVERITIES.map((s, i) => (
          <Bar
            key={s}
            dataKey={s}
            name={SEVERITY_LABEL[s]}
            stackId="sev"
            fill={SEVERITY_HEX[s]}
            radius={i === SEVERITIES.length - 1 ? [0, 4, 4, 0] : 0}
            animationDuration={700}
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
        <CartesianGrid stroke="rgb(255 255 255 / 0.06)" />
        <XAxis type="number" dataKey="cvss" name="CVSS" domain={[0, 10]} {...AXIS} label={{ value: 'CVSS base', position: 'insideBottom', offset: -4, fill: '#6b7a90', fontSize: 11 }} />
        <YAxis type="number" dataKey="priority" name="Priority" domain={[0, 10]} {...AXIS} width={40} />
        <ZAxis range={[70, 70]} />
        <Tooltip
          cursor={{ strokeDasharray: '3 3', stroke: 'rgb(255 255 255 / 0.25)' }}
          content={({ active, payload }) => {
            const p = active && payload?.[0]?.payload as MatrixPoint | undefined;
            if (!p) return null;
            return (
              <div className="max-w-xs rounded-lg border border-line-strong bg-elevated/95 px-3 py-2 text-xs shadow-pop">
                <p className="font-medium text-ink">{p.title}</p>
                <p className="mt-1 text-ink-muted">
                  CVSS {p.cvss.toFixed(1)} · Priority {p.priority.toFixed(1)}
                </p>
              </div>
            );
          }}
        />
        <Scatter data={points} onClick={(p: MatrixPoint) => onSelect?.(p.id)} className="cursor-pointer" animationDuration={600}>
          {points.map((p) => (
            <Cell key={p.id} fill={SEVERITY_HEX[p.severity]} fillOpacity={0.85} stroke={SEVERITY_HEX[p.severity]} />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
