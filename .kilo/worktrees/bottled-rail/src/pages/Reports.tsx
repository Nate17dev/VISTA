import { useMemo, useState } from 'react';
import {
  FileText,
  Briefcase,
  Wrench,
  ClipboardCheck,
  ScanLine,
  Download,
  Share2,
  Eye,
  Plus,
  Loader2,
  XCircle,
  Lock,
  Printer,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterBar, FilterSelect } from '@/components/common/FilterBar';
import {
  Panel,
  PanelHeader,
  TableShell,
  Th,
  Td,
  Tr,
  Badge,
  Button,
  DemoBadge,
  EmptyState,
  Modal,
  Tooltip,
  useToast,
} from '@/components/ui';
import { RiskDonut } from '@/components/charts';
import { MOCK_REPORTS } from '@/services/mock/org';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { SEVERITY_HEX, SEVERITY_LABEL } from '@/utils/severity';
import { absoluteTime, bytes, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { Report, ReportFormat, ReportKind, Severity } from '@/types';

const KIND_META: Record<ReportKind, { label: string; icon: JSX.Element; blurb: string; audience: string }> = {
  executive: {
    label: 'Executive Report',
    icon: <Briefcase className="h-4 w-4" />,
    blurb: 'Posture, direction and the two or three things that need a decision.',
    audience: 'Leadership · quarterly',
  },
  technical: {
    label: 'Technical Report',
    icon: <Wrench className="h-4 w-4" />,
    blurb: 'Every finding with evidence, reproduction detail and the remediation plan.',
    audience: 'Engineering · per assessment',
  },
  compliance: {
    label: 'Compliance Report',
    icon: <ClipboardCheck className="h-4 w-4" />,
    blurb: 'Findings mapped to control requirements, with the exceptions register.',
    audience: 'Audit · per cycle',
  },
  scan: {
    label: 'Scan Report',
    icon: <ScanLine className="h-4 w-4" />,
    blurb: 'Raw scanner output normalised into machine-readable findings.',
    audience: 'Tooling · per scan',
  },
};

const FORMAT_CLASS: Record<ReportFormat, string> = {
  pdf: 'border-sev-critical/25 bg-sev-critical/[0.07] text-sev-critical/90',
  html: 'border-accent/25 bg-accent/[0.07] text-accent',
  json: 'border-accent-indigo/25 bg-accent-indigo/[0.07] text-accent-indigo',
};

const CLASSIFICATION_CLASS: Record<Report['classification'], string> = {
  internal: 'border-hairline/60 text-ink-faint',
  confidential: 'border-sev-medium/30 text-sev-medium',
  restricted: 'border-sev-critical/30 text-sev-critical',
};

export function Reports(): JSX.Element {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<ReportKind | 'all'>('all');
  const [format, setFormat] = useState<ReportFormat | 'all'>('all');
  const [preview, setPreview] = useState<Report | null>(null);
  const [share, setShare] = useState<Report | null>(null);
  const { push } = useToast();

  const rows = useMemo(
    () =>
      MOCK_REPORTS.filter((report) => {
        if (kind !== 'all' && report.kind !== kind) return false;
        if (format !== 'all' && report.format !== format) return false;
        if (search) {
          const needle = search.toLowerCase();
          if (![report.name, report.assetName, report.generatedBy].join(' ').toLowerCase().includes(needle)) return false;
        }
        return true;
      }),
    [search, kind, format],
  );

  return (
    <div>
      <PageHeader
        stage="report"
        crumbs={[{ label: 'Reports' }]}
        title="Reports"
        description="Generated evidence packs — for leadership, for the engineers doing the work, and for the auditor who will ask next quarter."
        meta={
          <>
            <DemoBadge label="Demo reports" />
            <span className="text-[11px] text-ink-dim">
              {MOCK_REPORTS.filter((r) => r.status === 'ready').length} ready ·{' '}
              {MOCK_REPORTS.filter((r) => r.status === 'generating').length} generating
            </span>
          </>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* Generate cards */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(KIND_META) as ReportKind[]).map((k) => {
            const meta = KIND_META[k];
            return (
              <div
                key={k}
                data-cursor="target"
                className="panel group relative flex flex-col overflow-hidden px-4 py-4 transition-colors hover:border-accent/25"
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="flex items-start justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-accent/25 bg-accent/[0.07] text-accent">
                    {meta.icon}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.1em] text-ink-dim">{meta.audience}</span>
                </div>
                <h3 className="mt-3 text-[14px] font-medium text-ink">{meta.label}</h3>
                <p className="mt-1.5 flex-1 text-[12px] leading-relaxed text-ink-faint">{meta.blurb}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3.5"
                  icon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() =>
                    push({
                      tone: 'info',
                      title: `${meta.label} queued`,
                      detail: 'A live deployment posts this to /api/reports and streams progress back.',
                    })
                  }
                >
                  Generate
                </Button>
              </div>
            );
          })}
        </section>

        <Panel className="overflow-hidden">
          <PanelHeader title="Generated reports" subtitle="Newest first" actions={<DemoBadge />} />
          <FilterBar
            search={search}
            onSearch={setSearch}
            placeholder="Search by report, asset or author…"
            activeCount={[kind, format].filter((v) => v !== 'all').length}
            onClear={() => {
              setKind('all');
              setFormat('all');
            }}
            right={
              <span className="text-[11px] text-ink-dim">
                {rows.length} of {MOCK_REPORTS.length}
              </span>
            }
          >
            <FilterSelect
              label="Type"
              value={kind}
              onChange={setKind}
              options={[
                { value: 'all', label: 'All types' },
                { value: 'executive', label: 'Executive' },
                { value: 'technical', label: 'Technical' },
                { value: 'compliance', label: 'Compliance' },
                { value: 'scan', label: 'Scan' },
              ]}
            />
            <FilterSelect
              label="Format"
              value={format}
              onChange={setFormat}
              options={[
                { value: 'all', label: 'All formats' },
                { value: 'pdf', label: 'PDF' },
                { value: 'html', label: 'HTML' },
                { value: 'json', label: 'JSON' },
              ]}
            />
          </FilterBar>

          {rows.length === 0 ? (
            <EmptyState
              title="No reports match these filters"
              description="Change the kind or format filter, or generate a new report from the current workspace state."
              ask="What should a report on the current posture cover?"
            />
          ) : (
            <>
              <div className="hidden md:block">
                <TableShell>
                  <thead>
                    <tr>
                      <Th>Report</Th>
                      <Th>Asset</Th>
                      <Th className="hidden xl:table-cell">Generated</Th>
                      <Th>Format</Th>
                      <Th>Status</Th>
                      <Th align="right">Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((report) => (
                      <Tr key={report.id}>
                        <Td className="max-w-[330px]">
                          <span className="block truncate text-[13px] text-ink">{report.name}</span>
                          <span className="mt-0.5 flex items-center gap-2">
                            <span className="text-[10px] text-ink-dim">{KIND_META[report.kind].label}</span>
                            <span
                              className={cn(
                                'rounded border px-1 py-px text-[9px] uppercase tracking-[0.08em]',
                                CLASSIFICATION_CLASS[report.classification],
                              )}
                            >
                              {report.classification}
                            </span>
                          </span>
                        </Td>
                        <Td>
                          <span className="block max-w-[180px] truncate text-[12px]">{report.assetName}</span>
                          {report.scanReference ? (
                            <span className="mono block text-[10px] text-ink-dim">{report.scanReference}</span>
                          ) : null}
                        </Td>
                        <Td className="hidden xl:table-cell" title={absoluteTime(report.generatedAt)}>
                          <span className="block text-[12px]">{timeAgo(report.generatedAt)}</span>
                          <span className="block text-[10px] text-ink-dim">{report.generatedBy}</span>
                        </Td>
                        <Td>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase',
                              FORMAT_CLASS[report.format],
                            )}
                          >
                            {report.format}
                          </span>
                          <span className="mono ml-2 text-[10px] text-ink-dim">{bytes(report.sizeKb)}</span>
                        </Td>
                        <Td>
                          {report.status === 'ready' ? (
                            <Badge size="xs" tone="ok" dot>
                              Ready
                            </Badge>
                          ) : report.status === 'generating' ? (
                            <Badge size="xs" tone="accent">
                              <Loader2 className="h-2.5 w-2.5 animate-spin" />
                              Generating
                            </Badge>
                          ) : report.status === 'failed' ? (
                            <Badge size="xs" tone="bad">
                              <XCircle className="h-2.5 w-2.5" />
                              Failed
                            </Badge>
                          ) : (
                            <Badge size="xs" tone="muted" dot>
                              Queued
                            </Badge>
                          )}
                        </Td>
                        <Td align="right">
                          <div className="flex items-center justify-end gap-1">
                            <Tooltip content="Preview" side="left">
                              <button
                                disabled={report.status !== 'ready'}
                                onClick={() => setPreview(report)}
                                data-cursor={report.status === 'ready' ? 'action' : 'disabled'}
                                aria-label="Preview report"
                                className="rounded p-1.5 text-ink-faint transition-colors hover:bg-white/[0.06] hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                            </Tooltip>
                            <Tooltip content="Download" side="left">
                              <button
                                disabled={report.status !== 'ready'}
                                onClick={() =>
                                  push({
                                    tone: 'success',
                                    title: 'Download started',
                                    detail: `${report.name} (${report.format.toUpperCase()})`,
                                  })
                                }
                                data-cursor={report.status === 'ready' ? 'action' : 'disabled'}
                                aria-label="Download report"
                                className="rounded p-1.5 text-ink-faint transition-colors hover:bg-white/[0.06] hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            </Tooltip>
                            <Tooltip content="Share" side="left">
                              <button
                                disabled={report.status !== 'ready'}
                                onClick={() => setShare(report)}
                                data-cursor={report.status === 'ready' ? 'action' : 'disabled'}
                                aria-label="Share report"
                                className="rounded p-1.5 text-ink-faint transition-colors hover:bg-white/[0.06] hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <Share2 className="h-3.5 w-3.5" />
                              </button>
                            </Tooltip>
                          </div>
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </TableShell>
              </div>

              <ul className="divide-y divide-hairline/25 md:hidden">
                {rows.map((report) => (
                  <li key={report.id} className="px-4 py-3">
                    <p className="text-[13px] text-ink">{report.name}</p>
                    <p className="mt-1 truncate text-[11px] text-ink-faint">{report.assetName}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className={cn('rounded border px-1.5 py-0.5 text-[10px] uppercase', FORMAT_CLASS[report.format])}>
                        {report.format}
                      </span>
                      <span className="text-[10px] text-ink-dim">{bytes(report.sizeKb)}</span>
                      <span className="ml-auto text-[10px] text-ink-dim">{timeAgo(report.generatedAt)}</span>
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <Button size="sm" variant="secondary" disabled={report.status !== 'ready'} onClick={() => setPreview(report)}>
                        Preview
                      </Button>
                      <Button size="sm" variant="quiet" disabled={report.status !== 'ready'}>
                        Download
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      {/* Preview */}
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        size="lg"
        title={preview?.name ?? ''}
        description={
          preview
            ? `${KIND_META[preview.kind].label} · ${preview.format.toUpperCase()} · generated ${timeAgo(preview.generatedAt)}`
            : undefined
        }
        icon={<FileText className="h-5 w-5 text-accent" />}
        footer={
          <>
            <Button variant="ghost" icon={<Printer className="h-3.5 w-3.5" />}>
              Print
            </Button>
            <Button
              variant="secondary"
              icon={<Share2 className="h-3.5 w-3.5" />}
              onClick={() => {
                setShare(preview);
                setPreview(null);
              }}
            >
              Share
            </Button>
            <Button
              variant="primary"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={() => push({ tone: 'success', title: 'Download started', detail: preview?.name })}
            >
              Download {preview?.format.toUpperCase()}
            </Button>
          </>
        }
      >
        {preview ? <ReportPreview report={preview} /> : null}
      </Modal>

      {/* Share */}
      <Modal
        open={Boolean(share)}
        onClose={() => setShare(null)}
        size="sm"
        title="Share report"
        description="Reports carry finding detail and evidence. Sharing is deliberate and recorded."
        icon={<Lock className="h-5 w-5 text-sev-medium" />}
        footer={
          <>
            <Button variant="ghost" onClick={() => setShare(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                push({ tone: 'success', title: 'Share link created', detail: 'Expires in 7 days. Access is logged per view.' });
                setShare(null);
              }}
            >
              Create link
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-[13px] leading-relaxed text-ink-muted">
          <p>
            <span className="text-ink">{share?.name}</span> is classified{' '}
            <span className={cn('font-medium', share?.classification === 'restricted' ? 'text-sev-critical' : 'text-sev-medium')}>
              {share?.classification}
            </span>
            .
          </p>
          <ul className="panel-inset space-y-2 px-3 py-2.5 text-xs">
            {[
              'The link expires after 7 days and can be revoked at any time.',
              'Every view is recorded in the audit log with the viewer and timestamp.',
              'Evidence in the report is already redacted — no working secret is included.',
            ].map((line) => (
              <li key={line} className="flex gap-2 text-ink-muted">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    </div>
  );
}

/** A paper-like preview of the report's first page. */
function ReportPreview({ report }: { report: Report }): JSX.Element {
  const slices = (['critical', 'high', 'medium', 'low'] as Severity[])
    .map((severity) => ({ name: SEVERITY_LABEL[severity], value: report.summary.findings[severity], severity }))
    .filter((s) => s.value > 0);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const asset = MOCK_ASSETS.find((a) => a.id === report.assetId);

  return (
    <div className="space-y-5">
      <div className="rounded-card border border-hairline/50 bg-canvas-deep/50 px-5 py-5">
        <div className="flex items-start justify-between gap-4 border-b border-hairline/40 pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-accent">VISTA</p>
            <h3 className="mt-1.5 text-[17px] font-semibold tracking-tight text-ink">{report.name}</h3>
            <p className="mt-1 text-[11px] text-ink-faint">
              {report.assetName} · {report.summary.period}
            </p>
          </div>
          <div className="text-right text-[10px] text-ink-dim">
            <p
              className={cn(
                'rounded border px-1.5 py-0.5 uppercase tracking-[0.08em]',
                CLASSIFICATION_CLASS[report.classification],
              )}
            >
              {report.classification}
            </p>
            <p className="mt-2">{absoluteTime(report.generatedAt)}</p>
            <p>{report.generatedBy}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[200px_1fr]">
          <div>
            <p className="eyebrow mb-2">Findings</p>
            {total > 0 ? (
              <ul className="space-y-1.5">
                {slices.map((slice) => (
                  <li key={slice.severity} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-[2px]" style={{ background: SEVERITY_HEX[slice.severity] }} />
                    <span className="flex-1 text-[11px] text-ink-muted">{slice.name}</span>
                    <span className="mono text-[11px] text-ink">{slice.value}</span>
                  </li>
                ))}
                <li className="flex items-center gap-2 border-t border-hairline/40 pt-1.5">
                  <span className="flex-1 text-[11px] text-ink-faint">Total</span>
                  <span className="mono text-[11px] text-ink">{total}</span>
                </li>
              </ul>
            ) : (
              <p className="text-[11px] text-ink-dim">No findings in scope.</p>
            )}
            {report.summary.postureScore > 0 ? (
              <div className="mt-4">
                <p className="eyebrow mb-1">Posture score</p>
                <p className="mono text-[24px] font-semibold leading-none text-ink">{report.summary.postureScore}</p>
              </div>
            ) : null}
          </div>

          <div className="min-w-0">{total > 0 ? <RiskDonut data={slices} height={150} /> : null}</div>
        </div>

        <div className="mt-5 border-t border-hairline/40 pt-4">
          <p className="eyebrow mb-2">Contents</p>
          <ol className="grid gap-1.5 sm:grid-cols-2">
            {report.sections.map((section, i) => (
              <li key={section} className="flex items-baseline gap-2 text-[12px] text-ink-muted">
                <span className="mono text-[10px] text-ink-dim">{String(i + 1).padStart(2, '0')}</span>
                {section}
              </li>
            ))}
          </ol>
        </div>

        {asset ? (
          <div className="mt-5 border-t border-hairline/40 pt-4">
            <p className="eyebrow mb-2">Scope &amp; authorization</p>
            <p className="text-[12px] leading-relaxed text-ink-muted">
              Assessment limited to <span className="mono text-ink">{asset.host}</span> in the {asset.environment} environment,
              under authorization recorded by {asset.authorizedBy ?? 'the asset owner'}. Testing outside this scope was not
              performed.
            </p>
          </div>
        ) : null}
      </div>

      <p className="text-[11px] leading-relaxed text-ink-dim">
        Preview of the first page only. The full document contains every section listed above with the complete evidence appendix.
        This preview and its figures come from the bundled demo dataset.
      </p>
    </div>
  );
}
