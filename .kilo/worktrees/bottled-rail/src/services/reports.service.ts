import type { Report, ReportFormat, ReportKind } from '@/types';
import { MOCK_REPORTS } from './mock/org';
import { ENDPOINTS, resolve } from './http';

let reports: Report[] = [...MOCK_REPORTS];

export const list = () => resolve(ENDPOINTS.reports.list, () => reports);
export const get = (id: string) => resolve(ENDPOINTS.reports.detail(id), () => reports.find((r) => r.id === id) ?? null);

export const generate = (input: { kind: ReportKind; assetId: string | null; assetName: string; format: ReportFormat }) =>
  resolve(ENDPOINTS.reports.generate, () => {
    const kindNames: Record<ReportKind, string> = {
      executive: 'Executive Report',
      technical: 'Technical Report',
      compliance: 'Compliance Report',
      scan: 'Scan Report',
    };
    const report: Report = {
      id: `rpt-${5010 + reports.length}`,
      name: `${input.assetName} — ${kindNames[input.kind]}`,
      kind: input.kind,
      assetId: input.assetId,
      assetName: input.assetName,
      generatedAt: new Date().toISOString(),
      generatedBy: 'Nate A.',
      format: input.format,
      status: 'generating',
      sizeKb: 0,
      sections: ['Scope and authorization', 'Methodology', 'Findings detail', 'Remediation plan'],
      summary: { findings: { critical: 0, high: 0, medium: 0, low: 0, info: 0 }, postureScore: 0, period: 'Current' },
      classification: 'internal',
    };
    reports = [report, ...reports];
    return report;
  });
