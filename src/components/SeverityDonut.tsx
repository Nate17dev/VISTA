import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { SEVERITY_HEX, SEVERITY_LABEL, severityCounts } from '@/lib/format';
import type { Finding, Severity } from '@/lib/types';

const MAX_ASSET_SLICES = 6;
const ASSET_HEX = ['rgb(var(--c-accent))', 'rgb(var(--c-ai))', 'rgb(var(--c-ok))', 'rgb(var(--sev-low))', 'rgb(var(--c-warn))', 'rgb(var(--sev-unclassified))'];

interface SeveritySlice {
  key: Severity;
  label: string;
  value: number;
  color: string;
}

interface AssetSlice {
  key: string;
  label: string;
  value: number;
  color: string;
}

/**
 * Nested donut built from a scan's own findings: outer ring = severity
 * breakdown, inner ring = which target each open finding belongs to. For a
 * single-host scan the inner ring collapses to one slice - that's the real
 * shape of the data, not a bug.
 */
export function SeverityDonut({ findings }: { findings: Finding[] }): JSX.Element {
  const [hoverSeverity, setHoverSeverity] = useState<Severity | null>(null);

  const severitySlices = useMemo<SeveritySlice[]>(() => {
    const counts = severityCounts(findings);
    return (Object.entries(counts) as [Severity, number][])
      .filter(([, n]) => n > 0)
      .map(([key, value]) => ({ key, label: SEVERITY_LABEL[key], value, color: SEVERITY_HEX[key] }));
  }, [findings]);

  const assetSlices = useMemo<AssetSlice[]>(() => {
    const byTarget = new Map<string, number>();
    for (const f of findings) {
      const key = f.target || 'unknown target';
      byTarget.set(key, (byTarget.get(key) ?? 0) + 1);
    }
    const sorted = [...byTarget.entries()].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, MAX_ASSET_SLICES);
    const rest = sorted.slice(MAX_ASSET_SLICES).reduce((sum, [, n]) => sum + n, 0);
    const slices: AssetSlice[] = top.map(([key, value], i) => ({ key, label: key, value, color: ASSET_HEX[i % ASSET_HEX.length] }));
    if (rest > 0) slices.push({ key: '__other__', label: `${sorted.length - MAX_ASSET_SLICES} more`, value: rest, color: 'rgb(var(--c-line-solid))' });
    return slices;
  }, [findings]);

  const total = findings.length;

  if (total === 0) {
    return (
      <div className="flex h-[220px] flex-col items-center justify-center text-center">
        <p className="text-xs text-ink-faint">No findings to chart for this scan.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-[200px] w-[200px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<DonutTooltip />} />
            <Pie data={assetSlices} dataKey="value" nameKey="label" innerRadius={34} outerRadius={56} stroke="none" isAnimationActive={false}>
              {assetSlices.map((s) => (
                <Cell key={s.key} fill={s.color} fillOpacity={0.85} />
              ))}
            </Pie>
            <Pie
              data={severitySlices}
              dataKey="value"
              nameKey="label"
              innerRadius={64}
              outerRadius={92}
              paddingAngle={severitySlices.length > 1 ? 1.5 : 0}
              stroke="none"
              isAnimationActive={false}
              onMouseEnter={(d: unknown) => setHoverSeverity((d as { key: Severity }).key)}
              onMouseLeave={() => setHoverSeverity(null)}
            >
              {severitySlices.map((s) => (
                <Cell key={s.key} fill={s.color} fillOpacity={hoverSeverity === null || hoverSeverity === s.key ? 1 : 0.4} className="cursor-pointer transition-[fill-opacity] duration-150" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-semibold text-ink tabular">{total}</span>
          <span className="text-2xs uppercase tracking-wider text-ink-faint">findings</span>
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="text-2xs uppercase tracking-[0.12em] text-ink-faint">Severity</p>
          <ul className="mt-1.5 space-y-1">
            {severitySlices.map((s) => (
              <li
                key={s.key}
                onMouseEnter={() => setHoverSeverity(s.key)}
                onMouseLeave={() => setHoverSeverity(null)}
                className="flex items-center gap-2 text-xs"
                style={{ opacity: hoverSeverity === null || hoverSeverity === s.key ? 1 : 0.45 }}
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
                <span className="text-ink-muted">{s.label}</span>
                <span className="ml-auto font-mono text-2xs text-ink tabular">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>
        {assetSlices.length > 1 && (
          <div>
            <p className="text-2xs uppercase tracking-[0.12em] text-ink-faint">By target</p>
            <ul className="mt-1.5 space-y-1">
              {assetSlices.map((s) => (
                <li key={s.key} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
                  <span className="truncate font-mono text-ink-muted">{s.label}</span>
                  <span className="ml-auto font-mono text-2xs text-ink tabular">{s.value}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function DonutTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: SeveritySlice | AssetSlice }> }): JSX.Element | null {
  if (!active || !payload?.length) return null;
  const slice = payload[0].payload;
  return (
    <div className="rounded-lg border border-line-strong bg-panel px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-ink">{slice.label}</p>
      <p className="mt-0.5 font-mono text-2xs text-ink-faint">{slice.value} finding{slice.value === 1 ? '' : 's'}</p>
    </div>
  );
}
