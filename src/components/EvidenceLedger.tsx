import { CheckCircle2, Sparkles } from 'lucide-react';
import { Badge } from '@/ui';

/**
 * Claims the AI makes, each labelled by how it is grounded - never displayed
 * as one undifferentiated block of text. "Scanner fact" rows come straight
 * from `evidence_facts` (statements the analysis schema requires to be
 * directly supported by scanner data). "AI inference" rows are the model's
 * own narrative (attack scenario / root cause) - real model output, but
 * explicitly not scanner-verified. Nothing here is invented structure: no
 * numbered step pathway is drawn, because the AI response has no such field.
 */
export function EvidenceLedger({
  facts,
  inferences,
  conclusive,
}: {
  facts: string[];
  inferences: { label: string; text: string }[];
  conclusive?: boolean;
}): JSX.Element | null {
  if (facts.length === 0 && inferences.length === 0) return null;
  return (
    <section className="rounded-lg border border-line bg-canvas/50 p-4">
      <h3 className="label mb-2">Claims ↔ evidence</h3>
      <ul className="space-y-2">
        {facts.map((fact) => (
          <li key={fact} className="flex items-start gap-2 text-xs leading-relaxed text-ink">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
            <span className="min-w-0 flex-1">{fact}</span>
            <Badge tone="ok" className="shrink-0">
              Scanner fact
            </Badge>
          </li>
        ))}
        {inferences.map((inf) => (
          <li key={inf.label} className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ai" />
            <span className="min-w-0 flex-1">
              <span className="text-ink-faint">{inf.label}: </span>
              {inf.text}
            </span>
            <Badge tone="ai" className="shrink-0">
              AI inference
            </Badge>
          </li>
        ))}
      </ul>
      {conclusive === false && (
        <p className="mt-3 rounded-md border border-warn/25 bg-warn/[0.06] px-3 py-2 text-2xs leading-relaxed text-warn">
          <strong className="font-semibold">Not claimed:</strong> the evidence above is not conclusive on its own - no exploit was run and nothing beyond the scanner data above and the
          model&apos;s reasoning was confirmed.
        </p>
      )}
    </section>
  );
}
