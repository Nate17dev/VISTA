import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TooltipProps } from 'recharts';
import { SEVERITY_HEX } from '@/utils/severity';
import { shortDate } from '@/utils/format';
import { AXIS_INK, GRID_INK, ChartLegend, ChartTooltip } from './ChartKit';

export interface TrendPoint {
  date: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

const SERIES = [
  { key: 'low' as const, label: 'Low', color: SEVERITY_HEX.low },
  { key: 'medium' as const, label: 'Medium', color: SEVERITY_HEX.medium },
  { key: 'high' as const, label: 'High', color: SEVERITY_HEX.high },
  { key: 'critical' as const, label: 'Critical', color: SEVERITY_HEX.critical },
];

function TrendTooltip({ active, payload, label }: TooltipProps<number, string>): JSX.Element | null {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((sum, p) => sum + (Number(p.value) || 0), 0);
  return (
    <ChartTooltip
      title={shortDate(String(label))}
      rows={[...payload].reverse().map((p) => ({ label: String(p.name), value: p.value as number, color: p.color }))}
      footer={`${total} open findings`}
    />
  );
}

export function TrendChart({ data, height = 216 }: { data: TrendPoint[]; height?: number }): JSX.Element {
  const latest = data[data.length - 1];

  return (
    <div>
      <ResponsiveContainer className="vista-reveal-wipe" width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <defs>
            {SERIES.map((s) => (
              <linearGradient key={s.key} id={`trend-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.32} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.05} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={GRID_INK} strokeDasharray="0" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value: string) => shortDate(value)}
            tick={{ fill: AXIS_INK, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            minTickGap={28}
          />
          <YAxis tick={{ fill: AXIS_INK, fontSize: 10 }} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
          <Tooltip content={<TrendTooltip />} cursor={{ stroke: 'rgba(34,211,238,0.35)', strokeWidth: 1 }} />
          {SERIES.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stackId="severity"
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#trend-${s.key})`}
              activeDot={{ r: 3.5, strokeWidth: 2, stroke: '#0a0f19' }}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
      <ChartLegend
        className="mt-3 pl-2"
        items={[...SERIES].reverse().map((s) => ({
          label: s.label,
          color: s.color,
          value: latest ? latest[s.key] : undefined,
        }))}
      />
    </div>
  );
}
