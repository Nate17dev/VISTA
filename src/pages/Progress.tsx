import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, RotateCcw, Target, Timer, TrendingUp } from 'lucide-react';
import { useProgress } from '@/app/data';
import { api, errorMessage } from '@/lib/api';
import { cn, plural, SEVERITY_LABEL } from '@/lib/format';
import { changeText, daysText, FIX_SEVERITIES, trendTone } from '@/lib/progress';
import { invalidate } from '@/lib/query';
import type { FixSeverity, Progress } from '@/lib/types';
import { Badge, Button, Card, CardHeader, EmptyState, ErrorState, Field, HeaderChip, Input, Modal, PageHeader, SeverityBadge, SkeletonRows, useToast } from '@/ui';
import { FoundFixedBars, ScoreByWeek } from '@/ui/Charts';

/* Progress: whether things are getting safer. The backend works everything out
 * (analysis/progress.py); a finding counts as fixed only with proof. */

const PERIODS = [4, 12, 26, 52] as const;
const TONE = { ok: 'text-ok', bad: 'text-bad', none: 'text-ink' } as const;

export function ProgressPage(): JSX.Element {
  const [weeks, setWeeks] = useState<number>(12);
  const [editing, setEditing] = useState(false);
  const q = useProgress(weeks);
  const d = q.data;
  return (
    <div className="space-y-5">
      <PageHeader
        title="Progress"
        description="Whether your targets are getting safer. A finding counts as fixed only when a re-test or an equally wide scan no longer finds it."
        aside={
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((w) => (
              <HeaderChip key={w} active={w === weeks} onClick={() => setWeeks(w)}>
                {w === 52 ? '1 year' : `${w} weeks`}
              </HeaderChip>
            ))}
          </div>
        }
      />
      {q.error && !d ? (
        <ErrorState error={q.error} onRetry={q.refresh} />
      ) : !d ? (
        <Card>
          <SkeletonRows rows={8} />
        </Card>
      ) : d.targets.length === 0 ? (
        <Card>
          <EmptyState icon={<TrendingUp className="h-5 w-5" />} title="Nothing to compare yet" body="Progress appears once scans have finished. Scan the same target again later to see what changed." />
        </Card>
      ) : (
        <Content d={d} onEdit={() => setEditing(true)} />
      )}
      {d && <LimitsDialog key={String(editing)} open={editing} limits={d.limits} onClose={() => setEditing(false)} />}
    </div>
  );
}

function Content({ d, onEdit }: { d: Progress; onEdit: () => void }): JSX.Element {
  const data = d.points.map((p) => ({ ...p, label: new Date(p.end).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) }));
  const scored = data.filter((p) => p.score !== null);
  const tone = trendTone(d.change);
  const net = d.totals.fixed - d.totals.found;
  return (
    <>
      <Card className="p-5">
        <p className="text-[17px] font-semibold leading-snug text-ink">{d.summary}</p>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Score change" value={changeText(d.change)} className={TONE[tone]} hint={d.change ? `${d.change.then} to ${d.change.now}, out of 100` : 'Needs two comparable scans'} />
          <Stat label="Fixed" value={String(d.totals.fixed)} hint={`${d.totals.found} new${d.totals.found || d.totals.fixed ? (net >= 0 ? ', keeping up' : ', falling behind') : ''}`} />
          <Stat label="Open now" value={String(d.totals.open)} hint={d.totals.accepted ? `and ${plural(d.totals.accepted, 'accepted risk')}` : 'in the latest scans'} />
          <Stat label="Overdue" value={String(d.totals.overdue)} className={d.totals.overdue ? 'text-bad' : undefined} hint="open longer than allowed" />
        </dl>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Security score" subtitle="Average of the newest scan of each target, per week" icon={<TrendingUp className="h-4 w-4" />} />
          <div className="p-4">{scored.length > 1 ? <ScoreByWeek data={data} /> : <EmptyState title="One point so far" body="The line starts with the second week that has a scan." />}</div>
        </Card>
        <Card>
          <CardHeader title="Fixed and new" subtitle="Findings per week. First-time discoveries are not counted as new." icon={<Target className="h-4 w-4" />} />
          <div className="p-4">
            <FoundFixedBars data={data.slice(1)} />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Overdue"
          subtitle={d.totals.overdue ? `${plural(d.totals.overdue, 'finding')} open longer than allowed${d.overdue.length < d.totals.overdue ? `, the first ${d.overdue.length} shown` : ''}` : 'Nothing is open longer than allowed'}
          icon={<CalendarClock className="h-4 w-4" />}
          actions={
            <Button size="sm" onClick={onEdit}>
              Days allowed
            </Button>
          }
        />
        {d.overdue.length > 0 && (
          <ul className="max-h-[420px] divide-y divide-line overflow-y-auto">
            {d.overdue.map((o) => (
              <Row key={`${o.target} ${o.finding_id}`} id={o.finding_id} title={o.title} place={o.label} severity={o.severity}>
                <span className="text-xs text-ink-muted">
                  <span className="font-medium text-bad">{plural(o.late_days, 'day')} late</span> · open {o.open_days}, allowed {o.limit_days}
                </span>
                {o.attacked && <Badge tone="bad">Being attacked</Badge>}
              </Row>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Time to fix" subtitle="Typical days from first seen to gone" icon={<Timer className="h-4 w-4" />} />
          <Table head={['Severity', 'Allowed', 'Fixed', 'Typical', 'Period before']}>
            {d.fix_times.map((f) => (
              <tr key={f.severity}>
                <td className="px-5 py-2.5 text-ink">{SEVERITY_LABEL[f.severity]}</td>
                <td className="px-3 py-2.5 tabular">{daysText(d.limits[f.severity])}</td>
                <td className="px-3 py-2.5 tabular">{f.fixed}</td>
                <td className={cn('px-3 py-2.5 tabular', f.days !== null && f.days > d.limits[f.severity] ? 'text-bad' : 'text-ink')}>{daysText(f.days)}</td>
                <td className="px-3 py-2.5 tabular">{daysText(f.days_before)}</td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card>
          <CardHeader title="Keeps coming back" subtitle="Gone once, then found again in this period" icon={<RotateCcw className="h-4 w-4" />} />
          {d.returned.length ? (
            <ul className="max-h-[320px] divide-y divide-line overflow-y-auto">
              {d.returned.map((r) => (
                <Row key={`${r.target} ${r.finding_id}`} id={r.finding_id} title={r.title} place={r.label} severity={r.severity}>
                  <span className="text-xs text-ink-muted">
                    {r.times === 1 ? 'Came back once' : `Came back ${r.times} times`} · {r.open ? 'open now' : 'gone again'}
                  </span>
                </Row>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-xs text-ink-muted">Nothing came back.</p>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title="Each target" subtitle="Lowest score first" />
        <Table head={['Target', 'Then', 'Now', 'Change', 'What the scans looked at']}>
          {d.targets.map((t) => (
            <tr key={t.target}>
              <td className="break-all px-5 py-2.5 text-ink">{t.label}</td>
              <td className="px-3 py-2.5 tabular">{t.then}</td>
              <td className="px-3 py-2.5 text-ink tabular">{t.now}</td>
              <td className="px-3 py-2.5 tabular">{t.looked_at === null ? '-' : changeText(t)}</td>
              <td className="px-3 py-2.5">{LOOKED[t.looked_at ?? 'once']}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

const LOOKED = {
  once: 'Only one scan in this period',
  same: 'The same, so the scores compare',
  more: 'More than before, so a lower score need not be worse',
  less: 'Less than before, so a higher score need not be safer',
  different: 'Different things, so the scores do not compare',
} as const;

function Stat({ label, value, hint, className }: { label: string; value: string; hint: string; className?: string }): JSX.Element {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className={cn('mt-1 text-[28px] font-semibold leading-none text-ink', className)}>{value}</dd>
      <dd className="mt-1.5 text-xs text-ink-faint">{hint}</dd>
    </div>
  );
}

function Row({ id, title, place, severity, children }: { id: string; title: string; place: string; severity: FixSeverity; children: React.ReactNode }): JSX.Element {
  return (
    <li>
      <Link to={`/vulnerabilities/${id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3 transition-colors hover:bg-raised/60">
        <span className="min-w-0 flex-1 basis-56">
          <span className="block break-words text-[13px] font-medium text-ink">{title}</span>
          <span className="mt-0.5 block break-all text-xs text-ink-faint">{place}</span>
        </span>
        {children}
        <SeverityBadge severity={severity} />
      </Link>
    </li>
  );
}

function Table({ head, children }: { head: string[]; children: React.ReactNode }): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[440px] text-left text-xs text-ink-muted">
        <thead>
          <tr className="border-b border-line text-ink-faint">
            {head.map((h, i) => (
              <th key={h} className={cn('py-2.5 font-medium', i ? 'px-3' : 'px-5')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

function LimitsDialog({ open, limits, onClose }: { open: boolean; limits: Record<FixSeverity, number>; onClose: () => void }): JSX.Element {
  const toast = useToast();
  const [values, setValues] = useState(() => Object.fromEntries(FIX_SEVERITIES.map((s) => [s, String(limits[s])])) as Record<FixSeverity, string>);
  const [saving, setSaving] = useState(false);
  const valid = FIX_SEVERITIES.every((s) => /^\d+$/.test(values[s]) && +values[s] >= 1 && +values[s] <= 365);
  const save = async (): Promise<void> => {
    setSaving(true);
    try {
      await api.setFixLimits(Object.fromEntries(FIX_SEVERITIES.map((s) => [s, Number(values[s])])) as Record<FixSeverity, number>);
      await invalidate('/api/progress', '/api/activity');
      toast.success('Days allowed saved');
      onClose();
    } catch (e) {
      toast.error('Could not save', errorMessage(e));
      setSaving(false);
    }
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Days allowed for a fix"
      description="After this many days an open finding is overdue. A flaw that is being attacked gets the days for critical."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!valid || saving} onClick={() => void save()}>
            Save
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        {FIX_SEVERITIES.map((s) => (
          <Field key={s} label={SEVERITY_LABEL[s]}>
            {(id) => <Input id={id} type="number" min={1} max={365} value={values[s]} onChange={(e) => setValues((v) => ({ ...v, [s]: e.target.value }))} />}
          </Field>
        ))}
      </div>
      {!valid && <p className="mt-3 text-xs text-bad">Each must be a whole number from 1 to 365.</p>}
    </Modal>
  );
}
