import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AttackScenario, firstWords, scenarioSteps, type EvidenceItem } from '@/components/AttackScenario';
import { CiaTriangleGauge, parseCiaFromVector, type CiaValues } from '@/components/CiaTriangleGauge';
import { ReasoningLayers } from '@/components/ReasoningLayers';
import { RingGauge } from '@/components/RingGauge';
import { cn, formatClock, SCANNER_LABEL, SEVERITY_HEX, SEVERITY_LABEL, tint } from '@/lib/format';
import type { Analysis, Finding, ScannerName } from '@/lib/types';
import { exposureLabel } from '../vulnerabilities/shared';

/* ────────────────────────────────────────────────────────────────────
 * AI Analysis views (design/references 10 Attack scenario, 11 Reasoning
 * stack), drawn only from the stored analysis record:
 *  - observed = the record's evidence_facts (statements the model ties to
 *    the scanner data it was given);
 *  - inferred = everything else the model wrote (attack scenario, impact,
 *    recommendation);
 *  - speculative is not shown: the analysis schema has no such label.
 * The model does not cite which fact supports which step, so no line joins a
 * specific fact to a specific step.
 * ──────────────────────────────────────────────────────────────────── */

const scannerOf = (f: Finding): string => (f.scanner ? SCANNER_LABEL[f.scanner as ScannerName] ?? f.scanner : 'scanner');

export function evidenceOf(f: Finding, a: Analysis): EvidenceItem[] {
  return (a.analysis.evidence_facts ?? []).map((text) => ({ tag: scannerOf(f).toLowerCase(), text }));
}

export function stepsOf(a: Analysis): { title: string; text: string }[] {
  return scenarioSteps(a.analysis.attack_scenario, 4);
}

/** The finding line shown at the top of both views. */
export function FindingTitle({ finding: f, kind }: { finding: Finding; kind: string }): JSX.Element {
  const cvss = f.cvss_score ?? f.ai_cvss_score;
  const color = SEVERITY_HEX[f.severity];
  return (
    <div className="flex flex-wrap items-center gap-[8px]">
      <span className="rounded-[3px] border border-ai/50 bg-ai/15 px-[6px] text-[9.5px] leading-[16px] text-ai-soft">✦ {kind}</span>
      <span className="rounded-[3px] border px-[6px] text-[9.5px] uppercase leading-[16px]" style={{ color, borderColor: `${tint(color, 0.40)}`, background: `${tint(color, 0.12)}` }}>
        {SEVERITY_LABEL[f.severity]}
        {cvss !== null ? ` · ${cvss.toFixed(1)}` : ''}
      </span>
      <Link to={`/vulnerabilities?selected=${f.id}`} className="text-[13px] font-semibold text-ink hover:text-accent">
        {f.title}
      </Link>
      <span className="font-mono text-[9.5px] text-ink-muted">{[f.cve_ids[0] ?? f.cwe_ids[0], `${f.target ?? '—'}${f.port ? `:${f.port}` : ''}`].filter(Boolean).join(' · ')}</span>
    </div>
  );
}

const LETTER: Record<number, string> = { 0: 'None', 50: 'Low', 100: 'High' };

function ImpactRings({ cia }: { cia: CiaValues }): JSX.Element {
  const items: [string, number | null][] = [
    ['Confidentiality', cia.confidentiality],
    ['Integrity', cia.integrity],
    ['Availability', cia.availability],
  ];
  return (
    <div className="flex justify-around">
      {items.map(([label, v]) => (
        <div key={label} className="flex flex-col items-center">
          <RingGauge fraction={v === null ? null : v / 100} value={v === null ? '—' : LETTER[v]} color="rgb(var(--c-ai))" size={74} />
          <span className="mt-[4px] text-[10px] text-ink-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}

function Facts({ rows }: { rows: [string, React.ReactNode][] }): JSX.Element {
  return (
    <dl className="space-y-[7px] text-[10.5px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <dt className="text-ink-muted">{k}</dt>
          <dd className="truncate text-right text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const latency = (a: Analysis): string => (a.latency_ms ? `${(a.latency_ms / 1000).toFixed(1)} s` : '—');

function impactRows(f: Finding, a: Analysis): [string, React.ReactNode][] {
  return [
    ['Affected asset', `${f.target ?? '—'} · ${exposureLabel(f)}`],
    ['Affected component', a.analysis.affected_component || '—'],
    ['Scanner', f.sources.map((s) => SCANNER_LABEL[s as ScannerName] ?? s).join(' · ') || '—'],
    ['Generated', `${formatClock(a.created_at).slice(0, 5)} · ${latency(a)}`],
  ];
}

function NotClaimed({ a }: { a: Analysis }): JSX.Element | null {
  if (!a.analysis.limitations && a.analysis.evidence_conclusive !== false) return null;
  return (
    <div className="rounded-[6px] border border-dashed border-line-strong px-[12px] py-[9px] text-[10px] leading-[15px] text-ink-muted">
      <span className="font-semibold text-ink">Not claimed: </span>
      {a.analysis.limitations || 'the model marked its evidence as not conclusive.'}
    </div>
  );
}

function Recommendation({ f, a, children }: { f: Finding; a: Analysis; children?: React.ReactNode }): JSX.Element {
  return (
    <section className="card flex flex-col px-5 pb-[13px] pt-[12px]" aria-label="Recommendation">
      <h2 className="panel-title text-ai-soft">✦ Recommendation</h2>
      <p className="mt-[9px] text-[11px] leading-[17px] text-ink">
        {a.analysis.recommended_mitigation || 'The model gave no mitigation for this finding.'} <span className="text-ink-muted">VISTA will not apply the change.</span>
      </p>
      {children}
      <Link to={`/remediation/${f.id}`} className="mt-auto flex h-[30px] items-center justify-center rounded-[6px] bg-primary text-[12px] text-on-primary shadow-glow-primary hover:bg-primary-soft">
        Plan remediation
      </Link>
    </section>
  );
}

/* ── 10 · attack scenario ────────────────────────────────────────── */

export function ScenarioView({ finding: f, analysis: a }: { finding: Finding; analysis: Analysis }): JSX.Element {
  const [step, setStep] = useState(0);
  const steps = stepsOf(a);
  const evidence = evidenceOf(f, a);
  const cia = parseCiaFromVector(a.analysis.cvss_vector ?? f.cvss_vector);
  return (
    <>
      <section className="card relative flex h-[473px] flex-col overflow-hidden px-[20px] pb-[12px] pt-[14px]" aria-label="Attack scenario">
        <FindingTitle finding={f} kind="Attack scenario" />
        <div className="flex min-h-0 flex-1 items-center">
          {steps.length ? (
            <AttackScenario steps={steps} evidence={evidence} startLabel={exposureLabel(f) === 'HTTP-reachable' ? 'Internet' : f.target ?? 'Start'} selected={step} onSelect={setStep} />
          ) : (
            <p className="mx-auto max-w-md text-center text-[11px] text-ink-muted">The model described no attack scenario for this finding, so there is no pathway to draw. The scanner facts it was given are listed below.</p>
          )}
        </div>
      </section>
      <div className="mt-5 grid gap-5 xl:h-[358px] xl:grid-cols-[527px_minmax(0,1fr)_405px]">
        <section className="card px-[17px] pb-[13px] pt-[12px]" aria-label="Explanation">
          <h2 className="panel-title text-ai-soft">✦ Explanation</h2>
          <p className="mt-[9px] text-[11px] leading-[19px] text-ink">{a.analysis.summary}</p>
          <p className="panel-title mt-[12px]">Evidence referenced</p>
          <ul className="mt-[7px] space-y-[6px]">
            {evidence.length ? (
              evidence.map((e, i) => (
                <li key={i} className="flex h-[30px] items-center gap-[10px] rounded-[5px] border border-line-strong bg-canvas/30 px-[8px] font-mono text-[9.5px] text-ink">
                  <span className="rounded-[3px] bg-elevated px-[5px] text-ink-muted">{e.tag}</span>
                  <span className="truncate" title={e.text}>
                    {e.text}
                  </span>
                </li>
              ))
            ) : (
              <li className="text-[10px] text-ink-faint">The model listed no evidence facts.</li>
            )}
          </ul>
          <div className="mt-[10px]">
            <NotClaimed a={a} />
          </div>
        </section>
        <section className="card px-[17px] pb-[13px] pt-[12px]" aria-label="Potential impact">
          <h2 className="panel-title">Potential impact</h2>
          <div className="mt-[14px]">
            <ImpactRings cia={cia} />
          </div>
          <div className="mt-[22px]">
            <Facts rows={impactRows(f, a)} />
          </div>
          <p className="mt-[14px] text-[9px] text-ink-faint">C / I / A from the CVSS vector&apos;s own letters · {a.analysis.cvss_vector ? 'AI-proposed vector' : 'scanner vector'}</p>
        </section>
        <Recommendation f={f} a={a}>
          {(a.analysis.verification_steps ?? []).length > 0 && (
            <>
              <p className="panel-title mt-[12px]">Verify by</p>
              <ol className="mt-[6px] list-decimal space-y-[3px] pl-[16px] text-[10.5px] text-ink-muted">
                {a.analysis.verification_steps!.slice(0, 3).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </>
          )}
        </Recommendation>
      </div>
    </>
  );
}

/* ── 11 · reasoning stack ────────────────────────────────────────── */

export function StackView({ finding: f, analysis: a }: { finding: Finding; analysis: Analysis }): JSX.Element {
  const [step, setStep] = useState(0);
  const steps = stepsOf(a);
  const evidence = evidenceOf(f, a);
  const cia = parseCiaFromVector(a.analysis.cvss_vector ?? f.cvss_vector);
  const claims = useMemo(
    () => [
      ...evidence.map((e) => ({ text: e.text, source: e.tag, label: 'observed' as const })),
      ...steps.map((s) => ({ text: s.text, source: 'no scanner fact cited', label: 'inferred' as const })),
    ],
    [evidence, steps],
  );
  const sel = steps[step];
  return (
    <>
      <section className="card relative grid overflow-hidden xl:h-[531px] px-[17px] pb-[12px] pt-[14px] xl:grid-cols-[minmax(0,1fr)_282px]" aria-label="Reasoning stack">
        <div className="flex min-h-0 flex-col">
          <FindingTitle finding={f} kind="Reasoning stack" />
          <div className="min-h-0 flex-1">
            <ReasoningLayers evidence={evidence} steps={steps} cia={cia} selected={step} onSelect={setStep} />
          </div>
          <div className="flex flex-wrap items-center gap-x-[14px] gap-y-1 text-[10px] text-ink-muted">
            <span className="flex items-center gap-[6px]">
              <span className="w-[22px] border-t" style={{ borderColor: 'rgb(var(--c-viz))' }} /> observed
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="w-[22px] border-t border-dashed border-ai" /> AI inference
            </span>
            <span className="min-w-0 basis-full text-ink-faint sm:basis-auto">solid = scanner fact · dashed = AI inference · facts rise to the reasoning layer, not to a step · no claim is labelled speculative by the record</span>
          </div>
        </div>
        <aside className="mt-4 flex min-w-0 flex-col rounded-[8px] border border-ai/40 bg-ai/[0.05] px-5 py-[14px] xl:my-[38px] xl:ml-[20px]" aria-label="Selected step">
          <p className="panel-title text-ai-soft">
            Selected · step {steps.length ? step + 1 : 0} of {steps.length}
          </p>
          <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <h3 className="mt-[8px] text-[14px] font-semibold text-ink">{sel ? firstWords(sel.text, 4) : 'No scenario'}</h3>
            <p className="mt-[8px] text-[10.5px] leading-[16px] text-ink-muted">{sel?.text ?? 'The model described no attack scenario.'}</p>
          </motion.div>
          <p className="panel-title mt-[14px]">Evidence given to the model</p>
          <ul className="mt-[7px] space-y-[6px]">
            {evidence.slice(0, 3).map((e, i) => (
              <li key={i} className="rounded-[5px] border border-l-2 border-line-strong border-l-accent bg-canvas/30 px-[9px] py-[5px]">
                <p className="truncate font-mono text-[9.5px] text-ink">{e.text}</p>
                <p className="text-[8.5px] text-ink-faint">{e.tag} · scanner fact</p>
              </li>
            ))}
            {sel && (
              <li className="rounded-[5px] border border-l-2 border-dashed border-line-strong border-l-ai bg-canvas/30 px-[9px] py-[5px]">
                <p className="truncate text-[9.5px] text-ink">&quot;{firstWords(sel.text, 6)}&quot;</p>
                <p className="text-[8.5px] text-ai-soft">AI inference · the record cites no fact for this step</p>
              </li>
            )}
          </ul>
          <p className="mt-auto border-t border-line pt-[8px] text-[9px] text-ink-faint">
            Provider request · {a.model}
            <br />
            <span className="font-mono">response {latency(a)}</span>
          </p>
        </aside>
      </section>
      <div className="mt-5 grid gap-5 xl:h-[300px] xl:grid-cols-[580px_minmax(0,1fr)_400px] [&>*]:min-w-0">
        <section className="card px-5 pb-[12px] pt-[12px]" aria-label="Claims and evidence">
          <h2 className="panel-title text-ai-soft">✦ Claims ↔ evidence</h2>
          <ul className="mt-[9px] space-y-[6px]">
            {claims.slice(0, 5).map((c, i) => (
              <li key={i} className="flex h-[29px] items-center gap-[10px] rounded-[5px] border border-line-strong bg-canvas/30 px-[10px] text-[10.5px]">
                <span className={cn('h-[6px] w-[6px] shrink-0 rounded-full', c.label === 'observed' ? 'bg-ok' : 'bg-sev-medium')} aria-hidden />
                <span className="min-w-0 flex-1 truncate text-ink" title={c.text}>
                  {c.text}
                </span>
                <span className="max-w-[38%] shrink-0 truncate font-mono text-[8.5px] text-ink-faint" title={c.source}>{c.source}</span>
                <span className={cn('shrink-0 rounded-[3px] border px-[5px] text-[8.5px] leading-[14px]', c.label === 'observed' ? 'border-ok/40 bg-ok/10 text-ok' : 'border-sev-medium/40 bg-sev-medium/10 text-sev-medium')}>{c.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-[8px]">
            <NotClaimed a={a} />
          </div>
        </section>
        <section className="card px-5 pb-[12px] pt-[12px]" aria-label="Potential impact">
          <h2 className="panel-title">Potential impact</h2>
          <div className="mt-[8px] flex items-center gap-[18px]">
            <CiaTriangleGauge values={cia} />
          </div>
          <p className="mt-[8px] text-[10px] text-ink-muted">
            Affected asset <span className="text-ink">{f.target}</span> · {exposureLabel(f)}
          </p>
        </section>
        <Recommendation f={f} a={a}>
          <p className="panel-title mt-[12px]">Analysis run</p>
          <ul className="mt-[6px] space-y-[5px] text-[10.5px]">
            {[
              ['Response received', `${formatClock(a.created_at)} · ${latency(a)}`],
              ['Parsed & schema-checked', 'stored only after validation'],
              ['Grounding', `${evidence.length} scanner facts · evidence ${a.analysis.evidence_conclusive === false ? 'not conclusive' : a.analysis.evidence_conclusive ? 'conclusive' : 'not assessed'}`],
            ].map(([k, v]) => (
              <li key={k} className="flex justify-between gap-3">
                <span className="text-ink">✓ {k}</span>
                <span className="truncate font-mono text-[9px] text-ink-faint">{v}</span>
              </li>
            ))}
          </ul>
        </Recommendation>
      </div>
    </>
  );
}

