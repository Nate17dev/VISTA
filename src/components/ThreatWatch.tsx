import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShieldAlert } from 'lucide-react';
import { useThreats } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, plural, timeAgo } from '@/lib/format';
import { epssPercent } from '@/lib/priority';
import { invalidate } from '@/lib/query';
import type { Threat } from '@/lib/types';
import { Badge, Button, Card, CardHeader, ErrorState, SeverityBadge, SkeletonRows, Toggle, useToast } from '@/ui';

const SHOWN = 3;

/** What the lists say, in one line. */
export function threatFact(t: Threat): string {
  if (t.kind === 'attacked') return `Attacks confirmed by CISA${t.kev?.known_ransomware_use === 'Known' ? ', also by ransomware' : ''}`;
  return t.epss ? `${epssPercent(t.epss.epss)} chance of an attack within 30 days` : 'Likely to be attacked within 30 days';
}

/** Flaws VISTA already knew about that turned dangerous. Shows nothing on a quiet day. */
export function ThreatBanner(): JSX.Element | null {
  const threats = useThreats().data?.threats ?? [];
  const [all, setAll] = useState(false);
  if (!threats.length) return null;
  const attacked = threats.filter((t) => t.kind === 'attacked').length;
  return (
    <section aria-label="Threat watch" className={cn('card border !p-0', attacked ? '!border-bad/45' : '!border-warn/45')}>
      <header className="flex items-start gap-3 px-5 pb-3 pt-4">
        <ShieldAlert className={cn('mt-0.5 h-5 w-5 shrink-0', attacked ? 'text-bad' : 'text-warn')} aria-hidden />
        <div>
          <h2 className="text-[15px] font-semibold text-ink">
            {attacked ? `${plural(attacked, 'flaw')} you already have ${attacked === 1 ? 'is' : 'are'} now being attacked` : `${plural(threats.length, 'flaw')} you already have ${threats.length === 1 ? 'is' : 'are'} now likely to be attacked`}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">Found by an earlier scan. {attacked ? 'Attacks were confirmed after that.' : 'The chance of an attack went up after that.'}</p>
        </div>
      </header>
      <ul className="divide-y divide-line border-t border-line">
        {threats.slice(0, all ? undefined : SHOWN).map((t) => (
          <li key={`${t.target} ${t.cve_id}`}>
            <Link to={`/vulnerabilities/${t.finding_id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3 transition-colors hover:bg-raised/60">
              <span className="min-w-0 flex-1 basis-64">
                <span className="block break-words text-[13px] font-medium text-ink">{t.title}</span>
                <span className="mt-0.5 block break-all text-xs text-ink-faint">
                  {t.target} · {t.cve_id}
                </span>
              </span>
              <span className="text-xs text-ink-muted">
                {threatFact(t)}
                <span className="text-ink-faint"> · {timeAgo(t.noticed_at)}</span>
              </span>
              <span className="flex items-center gap-1.5">
                {t.accepted && <Badge>Accepted risk</Badge>}
                <SeverityBadge severity={t.severity} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {threats.length > SHOWN && !all && (
        <div className="border-t border-line px-5 py-2.5">
          <Button size="sm" variant="ghost" onClick={() => setAll(true)}>
            Show {threats.length - SHOWN} more
          </Button>
        </div>
      )}
    </section>
  );
}

/** The daily updates of both lists, and the switch for them. */
export function ThreatWatchCard(): JSX.Element {
  const query = useThreats();
  const toast = useToast();
  const { mode } = useSession();
  const [pending, setPending] = useState(false);
  const w = query.data;

  const change = async (on: boolean): Promise<void> => {
    setPending(true);
    try {
      await api.setThreatWatch(on);
      await invalidate('/api/threats');
    } catch (err) {
      toast.error('Could not change threat watch', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Threat watch" subtitle="Tells you when a flaw you already have starts being attacked" icon={<Eye className="h-4 w-4" />} />
      {query.loading ? (
        <SkeletonRows rows={2} />
      ) : query.error || !w ? (
        <ErrorState error={query.error} onRetry={query.refresh} />
      ) : (
        <div className="space-y-4 px-5 py-4">
          <Toggle
            checked={w.auto_update}
            disabled={mode !== 'live' || pending}
            onChange={(v) => void change(v)}
            label="Update both lists every day"
            description="While VISTA is running. The lists are downloaded whole; nothing about your findings is sent."
          />
          <ul className="space-y-1.5 text-xs text-ink-muted">
            {w.lists.map((l) => (
              <li key={l.source} className="break-words">
                <span className="text-ink">{l.label}</span>: {l.updating ? 'updating now' : l.updated_at ? `updated ${timeAgo(l.updated_at)}` : l.available ? 'on this computer' : 'not downloaded yet'}
                {l.problem && <span className="block text-warn">Last try failed: {l.problem}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
