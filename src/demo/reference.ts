import type { Asset, Environment, Finding, Remediation, Scan, ScanJob, ScannerName, Severity, VerifyStatus } from '@/lib/types';
import { daysAgo, hoursAgo, minutesAgo } from './mock/time';

/* ────────────────────────────────────────────────────────────────────
 * The demo workspace, in exactly the shapes the backend returns.
 *
 * This is the dataset the approved UI references were drawn from
 * (design/VISTA_UI_SPEC.md §10): 36 assets, 23 open findings
 * (2 critical · 4 high · 6 medium · 11 low), 2 running scans and
 * 12 remediation plans. It is illustrative sample data for interface
 * design: hosts are lab names on private 10.0.0.0/16 addresses, nothing
 * was scanned, and no record here is AI output. It is only ever shown
 * when the operator opens the demo workspace.
 * ──────────────────────────────────────────────────────────────────── */

interface AssetSeed {
  name: string;
  ip: string;
  role: string;
  environment: Environment;
  authorized?: boolean;
}

/** Grouped as the Assets galaxy groups them: 9 + 6 + 6 + 5 + 7 + 3 = 36. */
const ASSET_SEEDS: AssetSeed[] = [
  // web tier
  { name: 'web-01', ip: '10.0.4.21', role: 'Web tier', environment: 'production' },
  { name: 'api-02', ip: '10.0.4.22', role: 'Web tier', environment: 'production' },
  { name: 'mail-01', ip: '10.0.4.40', role: 'Web tier', environment: 'production' },
  { name: 'app-03', ip: '10.0.4.25', role: 'Web tier', environment: 'staging' },
  { name: 'web-02', ip: '10.0.4.23', role: 'Web tier', environment: 'production' },
  { name: 'web-03', ip: '10.0.4.24', role: 'Web tier', environment: 'staging' },
  { name: 'api-01', ip: '10.0.4.20', role: 'Web tier', environment: 'production' },
  { name: 'portal-01', ip: '10.0.4.31', role: 'Web tier', environment: 'production' },
  { name: 'cdn-edge-01', ip: '10.0.4.30', role: 'Web tier', environment: 'production' },
  // network
  { name: 'jump-01', ip: '10.0.4.12', role: 'Network', environment: 'production' },
  { name: 'sw-core', ip: '10.0.2.1', role: 'Network', environment: 'production' },
  { name: 'bastion-01', ip: '10.0.2.10', role: 'Network', environment: 'production' },
  { name: 'fw-01', ip: '10.0.2.2', role: 'Network', environment: 'production' },
  { name: 'vpn-01', ip: '10.0.2.11', role: 'Network', environment: 'production' },
  { name: 'rtr-edge', ip: '10.0.2.3', role: 'Network', environment: 'production' },
  // file servers
  { name: 'files-02', ip: '10.0.6.15', role: 'File servers', environment: 'production' },
  { name: 'files-01', ip: '10.0.6.14', role: 'File servers', environment: 'production' },
  { name: 'ci-01', ip: '10.0.6.20', role: 'File servers', environment: 'staging' },
  { name: 'git-01', ip: '10.0.6.21', role: 'File servers', environment: 'staging' },
  { name: 'nas-01', ip: '10.0.6.30', role: 'File servers', environment: 'lab' },
  { name: 'backup-01', ip: '10.0.6.31', role: 'File servers', environment: 'production' },
  // databases
  { name: 'db-01', ip: '10.0.8.30', role: 'Databases', environment: 'production' },
  { name: 'db-02', ip: '10.0.8.31', role: 'Databases', environment: 'staging' },
  { name: 'cache-01', ip: '10.0.8.12', role: 'Databases', environment: 'production' },
  { name: 'mq-01', ip: '10.0.8.40', role: 'Databases', environment: 'production' },
  { name: 'search-01', ip: '10.0.8.41', role: 'Databases', environment: 'staging' },
  // endpoints
  ...[101, 102, 103, 104, 105, 106, 107].map((n): AssetSeed => ({ name: `ws-${n}`, ip: `10.0.10.${n}`, role: 'Endpoints', environment: 'lab', })),
  // unknown
  { name: 'print-01', ip: '10.0.4.77', role: 'Unknown', environment: 'lab', authorized: false },
  { name: 'cam-01', ip: '10.0.10.50', role: 'Unknown', environment: 'lab', authorized: false },
  { name: 'iot-hub', ip: '10.0.10.60', role: 'Unknown', environment: 'lab', authorized: false },
];

export const DEMO_ASSET_ROLE: Record<string, string> = Object.fromEntries(ASSET_SEEDS.map((a) => [a.name, a.role]));
export const DEMO_ASSET_IP: Record<string, string> = Object.fromEntries(ASSET_SEEDS.map((a) => [a.name, a.ip]));

/* Illustrative owners and operating systems for the demo workspace only. */
const DEMO_OWNER: Record<string, string | null> = {
  'Web tier': 'Platform team',
  Databases: 'Data team',
  'File servers': 'IT operations',
  Network: 'Network team',
  Endpoints: 'IT operations',
  Unknown: null,
};
const DEMO_OS: Record<string, Asset['os']> = {
  'Web tier': { name: 'Ubuntu 22.04', source: 'operator', accuracy: null, seen_at: null },
  Databases: { name: 'Linux 5.x', source: 'nmap', accuracy: 94, seen_at: null },
  'File servers': { name: 'Windows Server 2019', source: 'operator', accuracy: null, seen_at: null },
  Network: { name: 'Cisco IOS', source: 'nmap', accuracy: 88, seen_at: null },
  Endpoints: { name: 'Windows 11', source: 'nmap', accuracy: 91, seen_at: null },
  Unknown: null,
};

export const DEMO_ASSETS: Asset[] = ASSET_SEEDS.map((a, i) => {
  const authorized = a.authorized ?? true;
  const os = DEMO_OS[a.role] ?? null;
  return {
    owner: DEMO_OWNER[a.role] ?? null,
    os: os && os.source === 'nmap' ? { ...os, seen_at: daysAgo(3) } : os,
    id: `ast-${String(i + 1).padStart(3, '0')}`,
    host: a.name,
    name: a.name,
    environment: a.environment,
    authorized,
    authorization_ref: authorized ? 'DEMO-LAB-SCOPE' : null,
    authorized_by: authorized ? 'Neo' : null,
    authorized_at: authorized ? daysAgo(40) : null,
    created_at: daysAgo(60 - (i % 20)),
  };
});

const assetId = (name: string): string => DEMO_ASSETS.find((a) => a.name === name)!.id;

/* ── findings ─────────────────────────────────────────────────────── */

interface FindingSeed {
  title: string;
  severity: Severity;
  cvss: number;
  vector: string;
  asset: string;
  port: number | null;
  scanner: ScannerName;
  /** Further scanners that reported the same issue. */
  also?: ScannerName[];
  cve?: string;
  cwe?: string;
  /** Path when a web scanner reached it over HTTP. */
  path?: string;
  service?: string;
  verify?: VerifyStatus;
  evidence: string;
  description: string;
}

const V = (s: string): string => `CVSS:3.1/${s}`;

const FINDING_SEEDS: FindingSeed[] = [
  // critical (2)
  {
    title: 'Log4Shell RCE', severity: 'critical', cvss: 10.0, vector: V('AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H'),
    asset: 'web-01', port: 8080, scanner: 'nuclei', cve: 'CVE-2021-44228', cwe: 'CWE-917', path: '/api/login', service: 'http',
    evidence: 'GET /api/login HTTP/1.1\nX-Api-Version: ${jndi:ldap://…}\n→ DNS callback received (oast)',
    description: 'Apache Log4j remote code execution. A JNDI lookup placed in a request header was resolved by the server, confirmed by an out-of-band DNS callback.',
  },
  {
    title: 'Spring4Shell', severity: 'critical', cvss: 9.8, vector: V('AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'),
    asset: 'api-02', port: 8080, scanner: 'nuclei', cve: 'CVE-2022-22965', cwe: 'CWE-94', path: '/', service: 'http',
    evidence: 'POST / HTTP/1.1\nclass.module.classLoader.resources.context.parent.pipeline.first.pattern=…\n→ 200, marker reflected',
    description: 'Spring Framework data binding on JDK 9+ allows class-loader manipulation, leading to remote code execution.',
  },
  // high (4)
  {
    title: 'HTTP request smuggling', severity: 'high', cvss: 8.1, vector: V('AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H'),
    asset: 'api-02', port: 443, scanner: 'zap', also: ['nuclei'], cwe: 'CWE-444', path: '/v1/orders', service: 'https',
    evidence: 'POST /v1/orders HTTP/1.1\nContent-Length: 6\nTransfer-Encoding: chunked\n→ back-end desync observed',
    description: 'The front-end proxy and the application server disagree on request boundaries (CL.TE), allowing a smuggled request to be prefixed to another user\'s.',
  },
  {
    title: 'SMBv1 enabled', severity: 'high', cvss: 8.8, vector: V('AV:A/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'),
    asset: 'files-02', port: 445, scanner: 'nmap', cwe: 'CWE-327', service: 'microsoft-ds',
    evidence: '445/tcp open microsoft-ds\n| smb-protocols:\n|   dialects:\n|_    NT LM 0.12 (SMBv1) [dangerous]',
    description: 'The file server still negotiates the SMBv1 dialect, which is deprecated and the target of several wormable exploits.',
  },
  {
    title: 'Jenkins unauth console', severity: 'high', cvss: 8.6, vector: V('AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:L/A:L'),
    asset: 'ci-01', port: 8080, scanner: 'nuclei', cwe: 'CWE-306', path: '/script', service: 'http',
    evidence: 'GET /script HTTP/1.1\n→ 200 OK, "Script Console" rendered without a login',
    description: 'The Jenkins script console is reachable without authentication. It runs Groovy on the controller.',
  },
  {
    title: 'MySQL weak root auth', severity: 'high', cvss: 7.5, vector: V('AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N'),
    asset: 'db-01', port: 3306, scanner: 'nmap', cwe: 'CWE-521', service: 'mysql',
    evidence: '3306/tcp open mysql MySQL 5.7.42\n| mysql-empty-password:\n|_  root account has empty password',
    description: 'The MySQL root account accepts an empty password from the internal network.',
  },
  // medium (6)
  {
    title: 'Outdated nginx 1.18', severity: 'medium', cvss: 6.1, vector: V('AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N'),
    asset: 'web-01', port: 443, scanner: 'nikto', path: '/', service: 'https',
    evidence: '+ Server: nginx/1.18.0\n+ nginx/1.18.0 appears to be outdated (current is at least 1.24.0).',
    description: 'The web server reports nginx 1.18, which is past end of support and has published advisories.',
  },
  {
    title: 'TLS 1.0 enabled', severity: 'medium', cvss: 5.9, vector: V('AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N'),
    asset: 'api-02', port: 443, scanner: 'nmap', cwe: 'CWE-326', service: 'https',
    evidence: '| ssl-enum-ciphers:\n|   TLSv1.0:\n|     ciphers: TLS_RSA_WITH_AES_128_CBC_SHA - C',
    description: 'The API endpoint still negotiates TLS 1.0, which is deprecated.',
  },
  {
    title: 'CSP header missing', severity: 'medium', cvss: 5.3, vector: V('AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N'),
    asset: 'web-01', port: 443, scanner: 'zap', cwe: 'CWE-693', path: '/', service: 'https', verify: 'VERIFY_FAILED',
    evidence: 'GET / HTTP/1.1\n→ 200 OK (no Content-Security-Policy header)',
    description: 'Responses carry no Content-Security-Policy header, so injected script is not restricted.',
  },
  {
    title: 'SMB signing not required', severity: 'medium', cvss: 6.5, vector: V('AV:A/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N'),
    asset: 'files-02', port: 445, scanner: 'nmap', cwe: 'CWE-347', service: 'microsoft-ds',
    evidence: '| smb2-security-mode:\n|   3:1:1:\n|_    Message signing enabled but not required',
    description: 'SMB message signing is not required, which allows relay attacks on the internal network.',
  },
  {
    title: 'Directory listing enabled', severity: 'medium', cvss: 5.3, vector: V('AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N'),
    asset: 'mail-01', port: 443, scanner: 'nikto', cwe: 'CWE-548', path: '/attachments/', service: 'https',
    evidence: '+ /attachments/: Directory indexing found.',
    description: 'The web server lists the contents of /attachments/.',
  },
  {
    title: 'Weak SSH key exchange', severity: 'medium', cvss: 5.3, vector: V('AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N'),
    asset: 'bastion-01', port: 22, scanner: 'nmap', cwe: 'CWE-327', service: 'ssh',
    evidence: '| ssh2-enum-algos:\n|   kex_algorithms:\n|_    diffie-hellman-group1-sha1',
    description: 'The bastion offers diffie-hellman-group1-sha1 key exchange.',
  },
  // low (11)
  { title: 'Server banner exposed', severity: 'low', cvss: 3.1, vector: V('AV:N/AC:H/PR:N/UI:N/S:U/C:L/I:N/A:N'), asset: 'web-01', port: 443, scanner: 'nikto', cwe: 'CWE-200', path: '/', service: 'https', evidence: '+ Server: nginx/1.18.0 (Ubuntu)', description: 'The Server header discloses the product and version.' },
  { title: 'X-Frame-Options missing', severity: 'low', cvss: 3.7, vector: V('AV:N/AC:H/PR:N/UI:R/S:U/C:N/I:L/A:N'), asset: 'api-02', port: 443, scanner: 'zap', cwe: 'CWE-1021', path: '/docs', service: 'https', evidence: 'GET /docs → 200 OK (no X-Frame-Options)', description: 'The page can be framed by another origin.' },
  { title: 'Cookie without Secure flag', severity: 'low', cvss: 3.1, vector: V('AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N'), asset: 'web-01', port: 443, scanner: 'zap', cwe: 'CWE-614', path: '/login', service: 'https', evidence: 'Set-Cookie: sid=…; HttpOnly', description: 'The session cookie is set without the Secure attribute.' },
  { title: 'Self-signed certificate', severity: 'low', cvss: 2.6, vector: V('AV:A/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N'), asset: 'mail-01', port: 443, scanner: 'nmap', cwe: 'CWE-295', service: 'https', evidence: '| ssl-cert: Subject: commonName=mail-01\n| Issuer: commonName=mail-01', description: 'The TLS certificate is self-signed.' },
  { title: 'ICMP timestamp response', severity: 'low', cvss: 2.1, vector: V('AV:A/AC:H/PR:N/UI:N/S:U/C:L/I:N/A:N'), asset: 'sw-core', port: null, scanner: 'nmap', cwe: 'CWE-200', evidence: 'ICMP timestamp reply received (type 14)', description: 'The switch answers ICMP timestamp requests, disclosing its clock.' },
  { title: 'HTTP TRACE enabled', severity: 'low', cvss: 3.7, vector: V('AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N'), asset: 'app-03', port: 80, scanner: 'nikto', cwe: 'CWE-693', path: '/', service: 'http', evidence: '+ OSVDB-877: HTTP TRACE method is active', description: 'The TRACE method is enabled.' },
  { title: 'Password autocomplete on', severity: 'low', cvss: 2.4, vector: V('AV:P/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N'), asset: 'portal-01', port: 443, scanner: 'zap', cwe: 'CWE-522', path: '/login', service: 'https', evidence: '<input type="password" name="pw"> (autocomplete not disabled)', description: 'The login form allows browsers to store the password.' },
  { title: 'Outdated jQuery 1.12', severity: 'low', cvss: 3.4, vector: V('AV:N/AC:H/PR:N/UI:R/S:C/C:L/I:N/A:N'), asset: 'portal-01', port: 443, scanner: 'nuclei', cwe: 'CWE-1104', path: '/static/js/jquery.min.js', service: 'https', evidence: '/*! jQuery v1.12.4 */', description: 'The portal ships jQuery 1.12.4, which has published advisories.' },
  { title: 'SSH CBC-mode ciphers', severity: 'low', cvss: 2.6, vector: V('AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N'), asset: 'jump-01', port: 22, scanner: 'nmap', cwe: 'CWE-327', service: 'ssh', evidence: '|   encryption_algorithms:\n|_    aes128-cbc', description: 'The jump host offers CBC-mode SSH ciphers.' },
  { title: 'NTP mode 6 queries allowed', severity: 'low', cvss: 3.1, vector: V('AV:N/AC:H/PR:N/UI:N/S:U/C:L/I:N/A:N'), asset: 'rtr-edge', port: 123, scanner: 'nmap', cwe: 'CWE-200', service: 'ntp', evidence: '123/udp open ntp\n| ntp-info:\n|_  version: ntpd 4.2.8p15', description: 'The router answers NTP mode 6 (control) queries, disclosing its configuration.' },
  { title: 'HSTS header missing', severity: 'low', cvss: 3.1, vector: V('AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N'), asset: 'web-02', port: 443, scanner: 'zap', cwe: 'CWE-319', path: '/', service: 'https', evidence: 'GET / → 200 OK (no Strict-Transport-Security)', description: 'Responses carry no Strict-Transport-Security header.' },
];

/** Assets with findings were last fully scanned in these completed scans. */
const COMPLETED_SCAN_OF: Record<string, { id: string; hours: number }> = {};
let scanNo = 120;
for (const seed of FINDING_SEEDS) {
  if (!COMPLETED_SCAN_OF[seed.asset]) {
    scanNo += 1;
    COMPLETED_SCAN_OF[seed.asset] = { id: `SC-0${scanNo}`, hours: 2 + (scanNo % 9) * 3 };
  }
}

export const DEMO_FINDINGS: Finding[] = FINDING_SEEDS.map((s, i) => {
  const scan = COMPLETED_SCAN_OF[s.asset];
  const env = ASSET_SEEDS.find((a) => a.name === s.asset)!.environment;
  const scheme = s.port === 443 ? 'https' : 'http';
  return {
    id: `VULN-${String(42 + i).padStart(4, '0')}`,
    scan_id: scan.id,
    job_id: `${scan.id}-${s.scanner}`,
    target: s.asset,
    title: s.title,
    severity: s.severity,
    port: s.port,
    service: s.service ?? null,
    scanner: s.scanner,
    sources: [s.scanner, ...(s.also ?? [])],
    description: s.description,
    verify_status: s.verify ?? 'UNVERIFIED',
    detected_at: hoursAgo(scan.hours + i * 0.01),
    diagnosis: null,
    remediation: null,
    fingerprint: null,
    host: s.asset,
    ip: DEMO_ASSET_IP[s.asset],
    protocol: s.port === null ? 'icmp' : 'tcp',
    url: s.path ? `${scheme}://${s.asset}${s.port && s.port !== 443 && s.port !== 80 ? `:${s.port}` : ''}${s.path}` : null,
    method: s.path ? 'GET' : null,
    template_id: s.scanner === 'nuclei' ? (s.cve ?? s.title).toLowerCase().replace(/\s+/g, '-') : null,
    matcher_name: null,
    scanner_ref: null,
    cve_ids: s.cve ? [s.cve] : [],
    cwe_ids: s.cwe ? [s.cwe] : [],
    references: [],
    tags: [],
    cvss_score: s.cvss,
    cvss_vector: s.vector,
    cvss_source: 'scanner',
    cvss_version: '3.1',
    cvss_verified: false,
    cvss_note: null,
    ai_cvss_score: null,
    ai_cvss_vector: null,
    environment: env,
    has_ai_analysis: false,
    kev_matches: [],
    epss: null,
    decision: null,
    evidence: s.evidence,
  };
});

/* ── scans ─────────────────────────────────────────────────────────── */

/* What the two running scans (SC-0141 api-02, SC-0142 web-01) have reported so far:
 * the same issues the earlier scans found, re-detected minutes ago. These are not
 * "current" findings (the current picture is each target's latest completed scan). */
const RUNNING: { scan: string; finding: number; scanner: ScannerName; minutes: number }[] = [
  { scan: 'SC-0142', finding: 0, scanner: 'nuclei', minutes: 4.6 }, // Log4Shell on web-01
  { scan: 'SC-0141', finding: 2, scanner: 'nuclei', minutes: 4.2 }, // HTTP request smuggling on api-02
  { scan: 'SC-0141', finding: 7, scanner: 'nuclei', minutes: 3.7 }, // TLS 1.0 on api-02
  { scan: 'SC-0142', finding: 6, scanner: 'nikto', minutes: 2.3 }, // outdated nginx on web-01
  { scan: 'SC-0141', finding: 13, scanner: 'zap', minutes: 1.8 }, // X-Frame-Options on api-02
  { scan: 'SC-0142', finding: 12, scanner: 'nikto', minutes: 0.9 }, // server banner on web-01
];

export const DEMO_RUNNING_FINDINGS: Finding[] = RUNNING.map((r, i) => {
  const base = DEMO_FINDINGS[r.finding];
  return {
    ...base,
    id: `VULN-${String(90 + i).padStart(4, '0')}`,
    scan_id: r.scan,
    job_id: `${r.scan}-${r.scanner}`,
    scanner: r.scanner,
    sources: [r.scanner],
    detected_at: minutesAgo(r.minutes),
    verify_status: 'UNVERIFIED',
  };
});

const ALL_FINDINGS = [...DEMO_FINDINGS, ...DEMO_RUNNING_FINDINGS];

function job(scanId: string, scanner: ScannerName, status: ScanJob['status'], startedMin: number, finishedMin: number | null, progress: ScanJob['progress'], version: string): ScanJob {
  return {
    id: `${scanId}-${scanner}`,
    scan_id: scanId,
    scanner,
    status,
    target: '',
    config: {},
    created_at: minutesAgo(startedMin + 0.1),
    started_at: status === 'queued' ? null : minutesAgo(startedMin),
    finished_at: finishedMin === null ? null : minutesAgo(finishedMin),
    duration_seconds: finishedMin === null ? null : Math.round((startedMin - finishedMin) * 60),
    exit_code: status === 'completed' ? 0 : null,
    error: null,
    stderr_tail: null,
    scanner_version: version,
    findings_count: ALL_FINDINGS.filter((f) => f.job_id === `${scanId}-${scanner}`).length,
    output_bytes: 0,
    output_truncated: false,
    parser: null,
    parse_notes: null,
    requested_by: 'Neo',
    progress,
    warning: null,
  };
}

/** The running scans' engines: nmap and Nikto done, Nuclei and ZAP mid-run with their own reported progress. */
const runningJobs = (scanId: string): ScanJob[] => [
  job(scanId, 'nmap', 'completed', 7.8, 6.2, null, '7.95'),
  job(scanId, 'nikto', 'completed', 6.1, 1.0, null, '2.5.0'),
  job(scanId, 'nuclei', 'running', 6.1, null, { percent: 68, requests: 1402, total: 2060, matched: 4 }, '3.3.2'),
  job(scanId, 'zap', 'running', 6.0, null, { percent: 35, phase: 'spidering · 72 URLs · passive' }, '2.15.0'),
];

function scanRecord(id: string, target: string, status: Scan['status'], started: string, finished: string | null, scanners: ScannerName[]): Scan {
  const own = ALL_FINDINGS.filter((f) => f.scan_id === id);
  return {
    id,
    asset_id: assetId(target),
    target,
    requested_target: target,
    status,
    stage: status === 'running' ? 'scan' : null,
    error: null,
    started_at: started,
    finished_at: finished,
    duration_seconds: null,
    open_ports: new Set(own.map((f) => f.port).filter(Boolean)).size,
    core_score: status === 'completed' ? Math.max(0, 100 - own.reduce((n, f) => n + ({ critical: 40, high: 25, medium: 10, low: 4 } as Record<string, number>)[f.severity], 0)) : null,
    finding_count: own.length,
    scanners,
    confirmed_by: 'Neo',
    environment: DEMO_ASSETS.find((a) => a.name === target)!.environment,
    jobs: [],
  };
}

export const DEMO_SCANS: Scan[] = [
  // Two running scans (one record per target, as the backend stores them) and two queued.
  { ...scanRecord('SC-0142', 'web-01', 'running', minutesAgo(7.8), null, ['nmap', 'nikto', 'nuclei', 'zap']), jobs: runningJobs('SC-0142') },
  { ...scanRecord('SC-0141', 'api-02', 'running', minutesAgo(7.8), null, ['nmap', 'nikto', 'nuclei', 'zap']), jobs: runningJobs('SC-0141') },
  { ...scanRecord('SC-0143', 'db-01', 'pending', minutesAgo(1.5), null, ['nmap', 'nuclei']), started_at: null, jobs: [job('SC-0143', 'nmap', 'queued', 1.5, null, null, '7.95'), job('SC-0143', 'nuclei', 'queued', 1.5, null, null, '3.3.2')] },
  { ...scanRecord('SC-0144', 'files-02', 'pending', minutesAgo(1.2), null, ['nmap', 'nikto']), started_at: null, jobs: [job('SC-0144', 'nmap', 'queued', 1.2, null, null, '7.95'), job('SC-0144', 'nikto', 'queued', 1.2, null, null, '2.5.0')] },
  ...Object.entries(COMPLETED_SCAN_OF).map(([asset, s]) => {
    const scanners = [...new Set(DEMO_FINDINGS.filter((f) => f.scan_id === s.id).flatMap((f) => f.sources))] as ScannerName[];
    return scanRecord(s.id, asset, 'completed', hoursAgo(s.hours + 0.2), hoursAgo(s.hours), scanners);
  }),
  // Clean scans for the rest of the authorized estate; the three unauthorized devices were never scanned.
  ...ASSET_SEEDS.filter((a) => !COMPLETED_SCAN_OF[a.name] && (a.authorized ?? true)).map((a, i) =>
    scanRecord(`SC-0${100 + i}`, a.name, 'completed', daysAgo(1 + (i % 3) + 0.01), daysAgo(1 + (i % 3)), ['nmap']),
  ),
];

/* ── remediation plans (12) ───────────────────────────────────────── */

const PLANNED: { finding: number; status: Remediation['status']; fix: string }[] = [
  { finding: 1, status: 'approved', fix: 'Upgrade Spring Framework to 5.3.18 or later and redeploy api-02.' },
  { finding: 4, status: 'proposed', fix: 'Require authentication on the Jenkins controller and disable the script console for anonymous users.' },
  { finding: 8, status: 'applied', fix: 'Add a Content-Security-Policy header in the nginx site configuration.' },
  { finding: 9, status: 'proposed', fix: 'Set RequireSecuritySignature=1 on the SMB server.' },
  { finding: 10, status: 'approved', fix: 'Turn off autoindex for /attachments/.' },
  { finding: 11, status: 'proposed', fix: 'Remove diffie-hellman-group1-sha1 from KexAlgorithms in sshd_config.' },
  { finding: 12, status: 'proposed', fix: 'Set server_tokens off in nginx.' },
  { finding: 13, status: 'proposed', fix: 'Add DENY or SAMEORIGIN X-Frame-Options for /docs.' },
  { finding: 14, status: 'approved', fix: 'Set the Secure attribute on the session cookie.' },
  { finding: 15, status: 'proposed', fix: 'Replace the self-signed certificate with one issued by the internal CA.' },
  { finding: 17, status: 'proposed', fix: 'Disable the TRACE method in the web server.' },
  { finding: 21, status: 'proposed', fix: 'Remove CBC-mode ciphers from Ciphers in sshd_config.' },
];

export const DEMO_REMEDIATIONS: Remediation[] = PLANNED.map((p, i) => {
  const f = DEMO_FINDINGS[p.finding];
  return {
    id: `REM-${String(301 + i)}`,
    finding_id: f.id,
    finding_title: f.title,
    finding_severity: f.severity,
    target: f.target,
    status: p.status,
    outcome: f.verify_status === 'VERIFY_FAILED' ? 'verify_failed' : p.status,
    model: 'sample data (not AI output)',
    plan: {
      title: p.fix,
      explanation: 'Sample remediation plan in the demo workspace. Not generated by AI and never applied by VISTA.',
      steps: [{ title: p.fix, detail: 'Apply during the agreed maintenance window, then re-scan to verify.', command: null }],
      config_snippet: null,
      verification: `Re-scan ${f.target} and confirm "${f.title}" is no longer reported.`,
      risk_of_change: 'Low',
      rollback: 'Revert the configuration change.',
      estimated_effort: 'hours',
      requires_downtime: false,
    },
    created_at: hoursAgo(20 - i),
    approved_by: p.status === 'proposed' ? null : 'Neo',
    approved_at: p.status === 'proposed' ? null : hoursAgo(18 - i),
    applied_by: p.status === 'applied' ? 'Neo' : null,
    applied_at: p.status === 'applied' ? hoursAgo(6) : null,
    rejected_by: null,
    rejected_reason: null,
    validation: { passed: true, warnings: [] },
    exported_by: null,
    exported_at: null,
    original_plan: null,
    modified_by: null,
    modified_at: null,
  };
});
