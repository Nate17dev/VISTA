import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { TooltipProps } from 'recharts';
import type { Severity } from '@/types';
import { SEVERITY_HEX, SEVERITY_LABEL } from '@/utils/severity';
import { ChartTooltip } from './ChartKit';

export interface RiskSlice {
  name: string;
  value: number;
  severity: Severity;
}

function DonutTooltip({ active, payload }: TooltipProps<number, string>): JSX.Element | null {
  if (!active || !payload?.length) return null;
  const slice = payload[0].payload as RiskSlice & { share: number };
  return (
    <ChartTooltip
      title={SEVERITY_LABEL[slice.severity]}
      rows={[
        { label: 'Findings', value: slice.value, color: SEVERITY_HEX[slice.severity] },
        { label: 'Share', value: `${slice.share.toFixed(0)}%` },
      ]}
    />
  );
}

export function RiskDonut({ data, height = 190 }: { data: RiskSlice[]; height?: number }): JSX.Element {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const enriched = data.map((d) => ({ ...d, share: (d.value / total) * 100 }));

  return (
    <div className="flex items-center gap-5">
      <div className="vista-reveal-spin relative shrink-0" style={{ width: height, height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={enriched}
              dataKey="value"
              nameKey="name"
              innerRadius="66%"
              outerRadius="94%"
              paddingAngle={2}
              stroke="#0a0f19"
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
            >
              {enriched.map((slice) => (
                <Cell key={slice.severity} fill={SEVERITY_HEX[slice.severity]} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="mono text-2xl font-semibold leading-none text-ink">{total}</span>
          <span className="mt-1 text-2xs uppercase tracking-[0.12em] text-ink-faint">Open</span>
        </div>
      </div>

      {/* Direct labels rather than colour alone. */}
      <ul className="min-w-0 flex-1 space-y-2">
        {enriched.map((slice) => (
          <li key={slice.severity} className="flex items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: SEVERITY_HEX[slice.severity] }} />
            <span className="w-16 shrink-0 text-xs text-ink-muted">{SEVERITY_LABEL[slice.severity]}</span>
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
              <span
                className="block h-full rounded-full"
                style={{ width: `${slice.share}%`, background: SEVERITY_HEX[slice.severity] }}
              />
            </span>
            <span className="mono w-6 shrink-0 text-right text-xs text-ink">{slice.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
