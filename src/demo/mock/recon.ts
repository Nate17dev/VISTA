import type { ReconHost, ReconPort, ReconRange, ReconRangeView, ReconSweep, SweepStage } from '@/lib/types';

/* Demo-workspace reconnaissance, matching design/references 07: sweep
 * RC-0088 over 10.0.0.0/16 found 18 hosts with 64 open ports; five of them
 * (10.0.4.51, print-01 and the 10.0.12.0/24 block) are not authorized
 * assets. Three more ranges are registered. Illustrative data only. */

const P = (port: number, service: string, product: string | null = null, version: string | null = null): ReconPort => ({ port, protocol: 'tcp', service, product, version });

const minutes = (n: number): string => new Date(Date.now() - n * 60_000).toISOString();

const SWEEP = 'RC-0088';

function host(address: string, hostname: string | null, ports: ReconPort[], os: string | null): ReconHost {
  return { id: `${SWEEP}-${address}`, sweep_id: SWEEP, address, hostname, mac: null, vendor: null, ports, os_name: os, os_accuracy: os ? 92 : null, seen_at: minutes(7) };
}

const ssh = P(22, 'ssh', 'OpenSSH', '9.6');

const HOSTS: ReconHost[] = [
  // 10.0.4.0/24 - 6 hosts, 22 ports
  host('10.0.4.21', 'web-01.lab.internal', [ssh, P(80, 'http', 'nginx', '1.18'), P(443, 'https', 'nginx', '1.18'), P(8080, 'http', 'Apache Tomcat', '9.0.71'), P(8443, 'https-alt', 'Apache Tomcat', '9.0.71')], 'Ubuntu 22.04'),
  host('10.0.4.22', 'api-02.lab.internal', [ssh, P(443, 'https', 'nginx', '1.24'), P(8080, 'http', 'Apache Tomcat', '9.0.71'), P(9090, 'http', 'Prometheus')], 'Ubuntu 22.04'),
  host('10.0.4.40', 'mail-01', [P(25, 'smtp', 'Postfix'), P(110, 'pop3', 'Dovecot'), P(143, 'imap', 'Dovecot'), P(587, 'smtp', 'Postfix'), P(993, 'imaps', 'Dovecot')], 'Debian 12'),
  host('10.0.4.12', 'jump-01', [ssh, P(3389, 'ms-wbt-server', 'xrdp')], 'Ubuntu 22.04'),
  host('10.0.4.51', null, [P(22, 'ssh'), P(9000, 'cslistener')], 'Linux (generic)'),
  host('10.0.4.77', 'print-01', [P(80, 'http', 'HTTP'), P(515, 'printer'), P(631, 'ipp', 'CUPS'), P(9100, 'jetdirect', 'JetDirect')], 'embedded'),
  // 10.0.6.0/24 - 4 hosts, 14 ports
  host('10.0.6.15', 'files-02', [P(139, 'netbios-ssn', 'SMB'), P(445, 'microsoft-ds', 'SMB'), P(80, 'http', 'IIS', '10.0')], 'Windows Srv 2019'),
  host('10.0.6.14', 'files-01', [P(139, 'netbios-ssn', 'SMB'), P(445, 'microsoft-ds', 'SMB'), P(3389, 'ms-wbt-server', 'RDP'), P(5985, 'wsman', 'WinRM')], 'Windows Srv 2022'),
  host('10.0.6.20', 'ci-01', [ssh, P(8080, 'http', 'Jetty', '10.0'), P(50000, 'jenkins-agent')], 'Ubuntu 20.04'),
  host('10.0.6.21', 'git-01', [ssh, P(80, 'http', 'nginx'), P(443, 'https', 'nginx'), P(9418, 'git')], 'Ubuntu 22.04'),
  // 10.0.8.0/24 - 3 hosts, 9 ports
  host('10.0.8.30', 'db-01', [P(22, 'ssh', 'OpenSSH', '8.2'), P(3306, 'mysql', 'MySQL', '5.7.42')], 'Ubuntu 20.04'),
  host('10.0.8.12', 'cache-01', [ssh, P(6379, 'redis', 'Redis', '7.0'), P(16379, 'redis-cluster')], 'Ubuntu 22.04'),
  host('10.0.8.40', 'mq-01', [ssh, P(4369, 'epmd'), P(5672, 'amqp', 'RabbitMQ'), P(15672, 'http', 'RabbitMQ management')], 'Ubuntu 22.04'),
  // 10.0.12.0/24 - outside scope, 3 hosts, 11 ports
  host('10.0.12.9', null, [P(80, 'http', 'HTTP'), P(8080, 'http-proxy')], 'embedded'),
  host('10.0.12.14', null, [P(22, 'ssh'), P(80, 'http'), P(443, 'https'), P(8443, 'https-alt')], 'Linux (generic)'),
  host('10.0.12.30', null, [P(53, 'domain'), P(80, 'http'), P(161, 'snmp'), P(443, 'https'), P(8291, 'winbox')], 'RouterOS'),
  // 10.0.20.0/24 - 2 hosts, 8 ports
  host('10.0.20.31', 'ws-101', [P(135, 'msrpc'), P(139, 'netbios-ssn'), P(445, 'microsoft-ds'), P(3389, 'ms-wbt-server')], 'Windows 11'),
  host('10.0.20.32', 'ws-102', [P(135, 'msrpc'), P(139, 'netbios-ssn'), P(445, 'microsoft-ds'), P(3389, 'ms-wbt-server')], 'Windows 11'),
];

const STAGES: SweepStage[] = [
  { name: 'discovery', detail: '18 of 65,536 addresses answered', seconds: 94 },
  { name: 'ports', detail: '64 open ports on 18 hosts (top 1000 TCP ports)', seconds: 182 },
  { name: 'services', detail: '52 of 64 open ports identified by product', seconds: 88 },
  { name: 'os', detail: '18 OS fingerprints', seconds: 37 },
].map(({ name, detail }) => ({
  name: name as SweepStage['name'],
  state: 'completed' as const,
  started_at: minutes(13),
  finished_at: minutes(6),
  detail,
  percent: 100,
}));

const MAIN_SWEEP: ReconSweep = {
  id: SWEEP,
  range_id: 'range-lab',
  cidr: '10.0.0.0/16',
  status: 'completed',
  options: { top_ports: 1000, os_detection: true },
  stages: STAGES,
  started_at: minutes(12.7),
  finished_at: minutes(6),
  duration_seconds: 401,
  requested_by: 'Neo',
  error: null,
  hosts_up: HOSTS.length,
  open_ports: HOSTS.reduce((n, h) => n + h.ports.length, 0),
  addresses: 65536,
  scanner_version: null,
};

function range(id: string, cidr: string, label: string, authorized: boolean, latest: ReconSweep | null): ReconRange {
  return {
    id,
    cidr,
    label,
    environment: 'lab',
    authorized,
    authorization_ref: authorized ? 'DEMO-LAB-SCOPE' : null,
    authorized_by: authorized ? 'Neo' : null,
    authorized_at: authorized ? minutes(60 * 24 * 30) : null,
    created_at: minutes(60 * 24 * 30),
    size: 2 ** (32 - Number(cidr.split('/')[1])),
    policy: { allowed: authorized, reason: authorized ? null : 'Not authorized for sweeping' },
    latest_sweep: latest,
  };
}

export const MOCK_RECON_RANGES: ReconRange[] = [
  range('range-lab', '10.0.0.0/16', 'lab web tier', true, MAIN_SWEEP),
  range('range-staging', '10.10.0.0/24', 'staging', true, null),
  range('range-hostonly', '192.168.56.0/24', 'host-only lab', true, null),
  range('range-mgmt', '172.16.0.0/24', 'management (pending approval)', false, null),
];

export const MOCK_RECON_VIEWS: Record<string, ReconRangeView> = Object.fromEntries(
  MOCK_RECON_RANGES.map((r) => [
    r.id,
    r.id === 'range-lab'
      ? { ...r, hosts: HOSTS.map((h) => ({ ...h, sweep_cidr: MAIN_SWEEP.cidr })), swept: [{ cidr: MAIN_SWEEP.cidr, finished_at: MAIN_SWEEP.finished_at, sweep_id: SWEEP }] }
      : { ...r, hosts: [], swept: [] },
  ]),
);

export const MOCK_RECON_SWEEPS: Record<string, ReconSweep[]> = Object.fromEntries(MOCK_RECON_RANGES.map((r) => [r.id, r.id === 'range-lab' ? [MAIN_SWEEP] : []]));
