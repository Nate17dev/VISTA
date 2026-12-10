import { Link } from 'react-router-dom';
import { cn, SCANNER_LABEL, SEVERITY_HEX, SEVERITY_LABEL, tint } from '@/lib/format';
import type { Ranked } from '@/lib/priority';
import type { ScannerName } from '@/lib/types';
import { exposureLabel, vectorMetrics } from './shared';

/**
 * The right-hand detail panel for the selected finding: severity tag, rank,
 * CVSS v3.1 vector, and the real factors behind its priority. Every line is
 * read from the finding and lib/priority.ts - nothing is inferred here.
 */
export function FindingPanel({ ranked, index, total, onDetails }: { ranked: Ranked; index: number; total: number; onDetails: () => void }): JSX.Element {
  const { finding: f, priority: p } = ranked;
  const cvss = f.cvss_score ?? f.ai_cvss_score;
  const metrics = vectorMetrics(f.cvss_vector ?? f.ai_cvss_vector);
  const critical = f.severity === 'critical';
  const color = SEVERITY_HEX[f.severity];
  const reasons = whyItRanks(ranked);

  return (
    <aside
      className={cn('card flex min-h-0 flex-col px-[15px] pb-[13px] pt-[13px]', critical && 'border-sev-critical/70')}
      style={critical ? { boxShadow: '0 0 0 1px rgb(var(--sev-critical) / 0.25), 0 16px 40px -24px rgb(0 0 0 / 0.9)' } : undefined}
      aria-label="Selected finding"
    >
      <div className="flex items-center justify-between">
        <span
          className="rounded-[3px] border px-[5px] text-[9px] font-medium uppercase leading-[15px] tracking-[0.02em]"
          style={{ color, borderColor: `${tint(color, 0.40)}`, background: `${tint(color, 0.12)}` }}
        >
          {SEVERITY_LABEL[f.severity]}
          {cvss !== null ? ` · ${cvss.toFixed(1)}` : ''}
        </span>
        <span className="font-mono text-[9.5px] text-ink-muted">
          rank #{index + 1} of {total}
        </span>
      </div>
      <button onClick={onDetails} className="mt-[9px] text-left text-[15px] font-semibold leading-[20px] text-ink hover:text-accent" title="Show the full finding">
        {f.title}
      </button>
      <p className="mt-[5px] truncate font-mono text-[9.5px] text-ink-muted">
        {[f.cve_ids[0] ?? f.cwe_ids[0], `${f.target ?? '—'}${f.port ? `:${f.port}` : ''}`].filter(Boolean).join(' · ')}
      </p>

      <p className="panel-title mt-[13px]">CVSS v3.1 vector</p>
      {metrics ? (
        <div className="mt-[7px] grid grid-cols-4 gap-[5px]">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={cn('flex h-[34px] flex-col items-center justify-center rounded-[4px] border', m.severe ? 'border-sev-critical/25 bg-sev-critical/[0.05]' : 'border-line-strong bg-canvas/40')}
            >
              <span className="text-[8px] uppercase leading-[10px] text-ink-faint">{m.label}</span>
              <span className={cn('text-[10.5px] font-medium leading-[14px]', m.severe ? 'text-sev-critical' : 'text-ink')}>{m.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-[7px] text-[11px] text-ink-faint">The scanner reported no CVSS v3 vector for this finding.</p>
      )}

      <p className="panel-title mt-[14px]">{index === 0 ? 'Why it ranks first' : `Why it ranks #${index + 1}`}</p>
      <ul className="mt-[7px] space-y-[9px]">
        {reasons.map((r) => (
          <li key={r.title} className="relative rounded-[5px] border border-line-strong bg-canvas/30 py-[5px] pl-[20px] pr-2">
            <span className="absolute bottom-[7px] left-[9px] top-[7px] w-[2px] rounded-full" style={{ background: r.color }} aria-hidden />
            <p className="text-[11px] font-medium leading-[14px] text-ink">{r.title}</p>
            <p className="text-[9.5px] leading-[13px] text-ink-muted">{r.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-[8px] font-mono text-[9px] text-ink-faint">priority {p.score.toFixed(1)} / 10</p>

      <div className="mt-auto grid grid-cols-2 gap-[8px] pt-3">
        <Link
          to={`/analyst/${f.id}`}
          className="flex h-[30px] items-center justify-center rounded-[5px] bg-primary text-[11.5px] text-white shadow-glow-primary transition-colors hover:bg-primary-soft"
        >
          Open AI analysis
        </Link>
        <Link
          to={`/remediation/${f.id}`}
          className="flex h-[30px] items-center justify-center rounded-[5px] border border-line-strong bg-panel/60 text-[11.5px] text-ink transition-colors hover:border-accent/40"
        >
          Plan fix
        </Link>
      </div>
    </aside>
  );
}

interface Reason {
  title: string;
  detail: string;
  color: string;
}

/** The priority's real working, as cards: base score first, then each adjustment. */
function whyItRanks({ finding: f, priority: p }: Ranked): Reason[] {
  const scanner = f.scanner ? SCANNER_LABEL[f.scanner as ScannerName] ?? f.scanner : 'scanner';
  const reasons: Reason[] = [
    {
      title: p.baseSource === 'severity' ? `Unscored · ${SEVERITY_LABEL[f.severity]} band` : `CVSS ${p.base.toFixed(1)}`,
      detail:
        p.baseSource === 'scanner'
          ? `scanner evidence · ${scanner} match`
          : p.baseSource === 'ai'
            ? 'proposed by AI analysis · not scanner evidence'
            : `no CVSS from ${scanner} · severity midpoint used`,
      color: SEVERITY_HEX[f.severity],
    },
  ];
  const exposure = exposureLabel(f);
  if (exposure !== 'Low signal') {
    reasons.push({
      title: exposure,
      detail: f.url ? `${f.target} answered on ${f.port ? `:${f.port}` : new URL(f.url).protocol.replace(':', '')}` : `port ${f.port} is a remote-access or data service`,
      color: SEVERITY_HEX.high,
    });
  }
  for (const factor of p.factors) {
    if (factor.delta === null || factor.label.startsWith('Sensitive service')) continue;
    reasons.push({
      title: factor.label,
      detail: `${factor.delta > 0 ? '+' : '−'}${Math.abs(factor.delta).toFixed(1)} to priority`,
      color: factor.delta > 0 ? SEVERITY_HEX.high : SEVERITY_HEX.low,
    });
  }
  if (f.sources.length <= 1) {
    reasons.push({ title: `Reported by ${scanner}`, detail: 'one scanner · no corroboration yet', color: SEVERITY_HEX.medium });
  }
  return reasons.slice(0, 4);
}
