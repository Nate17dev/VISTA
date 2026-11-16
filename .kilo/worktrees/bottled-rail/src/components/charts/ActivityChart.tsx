import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TooltipProps } from 'recharts';
import { shortDate } from '@/utils/format';
import { AXIS_INK, GRID_INK, ChartLegend, ChartTooltip } from './ChartKit';

export interface ActivityPoint {
  date: string;
  scans: number;
  findings: number;
}

const SCANS = '#38bdf8';
const FINDINGS = '#7c8fe8';

function ActivityTooltip({ active, payload, label }: TooltipProps<number, string>): JSX.Element | null {
  if (!active || !payload?.length) return null;
  return (
    <ChartTooltip
      title={shortDate(String(label))}
      rows={payload.map((p) => ({ label: String(p.name), value: p.value as number, color: p.fill }))}
    />
  );
}

export function ActivityChart({ data, height = 190 }: { data: ActivityPoint[]; height?: number }): JSX.Element {
  return (
    <div>
      <ResponsiveContainer className="vista-reveal-wipe" width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }} barGap={2}>
          <CartesianGrid stroke={GRID_INK} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value: string) => shortDate(value)}
            tick={{ fill: AXIS_INK, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis tick={{ fill: AXIS_INK, fontSize: 10 }} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
          <Tooltip content={<ActivityTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
          <Bar dataKey="scans" name="Scans" fill={SCANS} radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false} />
          <Bar dataKey="findings" name="Findings" fill={FINDINGS} radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
      <ChartLegend
        className="mt-3 pl-2"
        items={[
          { label: 'Scans', color: SCANS },
          { label: 'Findings raised', color: FINDINGS },
        ]}
      />
    </div>
  );
}
