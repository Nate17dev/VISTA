import type { ReconHost, ReconPort, ReconRange, ReconRangeView, ReconSweep, SweepStage } from '@/lib/types';

/* Sample-workspace reconnaissance: two ranges, one finished sweep each.
 * Shown only in the sample workspace, under its "sample data" banner. */

const port = (p: number, service: string, product: string | null = null, version: string | null = null): ReconPort => ({
  port: p,
  protocol: 'tcp',
  service,
  product,
  version,
});

const hours = (n: number): string => new Date(Date.now() - n * 3_600_000).toISOString();

function host(sweepId: string, address: string, hostname: string | null, ports: ReconPort[], os: [string, number] | null = null): ReconHost {
  return {
    id: `${sweepId}-${address}`,
    sweep_id: sweepId,
    address,
    hostname,
    mac: null,
    vendor: null,
    ports,
    os_name: os?.[0] ?? null,
    os_accuracy: os?.[1] ?? null,
    seen_at: hours(2),
  };
}

function stages(details: [string, string, string, string]): SweepStage[] {
  return (['discovery', 'ports', 'services', 'os'] as const).map((name, i) => ({
    name,
    state: name === 'os' && details[3] === 'not requested' ? 'skipped' : 'completed',
    started_at: hours(2.1),
    finished_at: hours(2),
    detail: details[i],
    percent: name === 'os' && details[3] === 'not requested' ? null : 100,
  }));
}

const labHosts = [
  host('sample-sweep-1', '10.40.4.21', 'payments.vista-demo.internal', [port(22, 'ssh', 'OpenSSH', '9.6'), port(80, 'http', 'nginx', '1.24'), port(443, 'https', 'nginx', '1.24'), port(8080, 'http', 'Apache Tomcat', '9.0.71')]),
  host('sample-sweep-1', '10.40.4.22', 'api.vista-demo.internal', [port(22, 'ssh', 'OpenSSH', '9.6'), port(443, 'https', 'nginx', '1.24')]),
  host('sample-sweep-1', '10.40.4.40', 'mail-01.vista-demo.internal', [port(25, 'smtp', 'Postfix smtpd'), port(143, 'imap', 'Dovecot imapd'), port(587, 'smtp', 'Postfix smtpd')]),
  host('sample-sweep-1', '10.40.4.51', null, [port(22, 'ssh'), port(9000, 'cslistener')]),
  host('sample-sweep-1', '10.40.6.15', 'files-02.vista-demo.internal', [port(139, 'netbios-ssn', 'Samba smbd'), port(445, 'microsoft-ds', 'Samba smbd'), port(80, 'http', 'Microsoft IIS httpd', '10.0')]),
  host('sample-sweep-1', '10.40.6.16', null, [port(445, 'microsoft-ds')]),
  host('sample-sweep-1', '10.40.8.30', 'db-01.vista-demo.internal', [port(22, 'ssh', 'OpenSSH', '8.9'), port(3306, 'mysql', 'MySQL', '8.0.36')]),
  host('sample-sweep-1', '10.40.8.31', null, [port(5432, 'postgresql', 'PostgreSQL DB', '15.4')]),
  host('sample-sweep-1', '10.40.12.9', null, [port(80, 'http'), port(8080, 'http-proxy')]),
  host('sample-sweep-1', '10.40.20.3', null, []),
];

const dmzHosts = [
  host('sample-sweep-2', '198.51.100.24', 'edge-gw-01.vista-demo.internal', [port(22, 'ssh', 'OpenSSH', '9.3'), port(443, 'https', 'HAProxy http proxy', '2.8'), port(8443, 'https-alt')]),
  host('sample-sweep-2', '198.51.100.30', null, [port(53, 'domain', 'ISC BIND', '9.18')]),
];

function sweep(id: string, rangeId: string, cidr: string, hosts: ReconHost[], addresses: number, details: [string, string, string, string]): ReconSweep {
  return {
    id,
    range_id: rangeId,
    cidr,
    status: 'completed',
    options: { top_ports: 100, os_detection: false },
    stages: stages(details),
    started_at: hours(2.1),
    finished_at: hours(2),
    duration_seconds: 401,
    requested_by: 'sample',
    error: null,
    hosts_up: hosts.length,
    open_ports: hosts.reduce((n, h) => n + h.ports.length, 0),
    addresses,
    scanner_version: null,
  };
}

const labSweep = sweep('sample-sweep-1', 'sample-range-1', '10.40.0.0/16', labHosts, 65536, [
  '10 of 65,536 addresses answered',
  '20 open ports on 9 hosts (top 100 TCP ports)',
  '15 of 20 open ports identified by product',
  'not requested',
]);
const dmzSweep = sweep('sample-sweep-2', 'sample-range-2', '198.51.100.0/24', dmzHosts, 256, [
  '2 of 256 addresses answered',
  '4 open ports on 2 hosts (top 100 TCP ports)',
  '3 of 4 open ports identified by product',
  'not requested',
]);

function range(id: string, cidr: string, label: string, s: ReconSweep): ReconRange {
  return {
    id,
    cidr,
    label,
    environment: 'lab',
    authorized: true,
    authorization_ref: 'SAMPLE-AUTH',
    authorized_by: 'sample',
    authorized_at: hours(48),
    created_at: hours(48),
    size: 2 ** (32 - Number(cidr.split('/')[1])),
    policy: { allowed: true, reason: null },
    latest_sweep: s,
  };
}

export const MOCK_RECON_RANGES: ReconRange[] = [
  range('sample-range-1', '10.40.0.0/16', 'Sample lab network', labSweep),
  range('sample-range-2', '198.51.100.0/24', 'Sample edge', dmzSweep),
];

export const MOCK_RECON_VIEWS: Record<string, ReconRangeView> = {
  'sample-range-1': {
    ...MOCK_RECON_RANGES[0],
    hosts: labHosts.map((h) => ({ ...h, sweep_cidr: labSweep.cidr })),
    swept: [{ cidr: labSweep.cidr, finished_at: labSweep.finished_at, sweep_id: labSweep.id }],
  },
  'sample-range-2': {
    ...MOCK_RECON_RANGES[1],
    hosts: dmzHosts.map((h) => ({ ...h, sweep_cidr: dmzSweep.cidr })),
    swept: [{ cidr: dmzSweep.cidr, finished_at: dmzSweep.finished_at, sweep_id: dmzSweep.id }],
  },
};

export const MOCK_RECON_SWEEPS: Record<string, ReconSweep[]> = {
  'sample-range-1': [labSweep],
  'sample-range-2': [dmzSweep],
};
