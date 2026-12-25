import { prioritize, SEVERITY_ORDER } from './priority';
import type { Asset, Finding, Scan, Severity } from './types';

/* ────────────────────────────────────────────────────────────────────
 * The attack surface as a layered graph, built only from VISTA's records:
 *
 *   Internet → Domain → Host → Port / service → Technology | Vulnerability
 *
 * Ports are the ones findings were reported on (nmap stores sensitive
 * exposed services as findings; other open ports exist only as the scan's
 * open-port count, shown on the host). Technologies are Nuclei technology
 * detections. A "potential exposure path" is drawn from the Internet to every
 * open critical or high finding - it marks what is reachable and severe; it
 * is not an exploit that was demonstrated.
 * ──────────────────────────────────────────────────────────────────── */

export type NodeKind = 'internet' | 'domain' | 'host' | 'port' | 'tech' | 'vuln' | 'more';

export interface SurfaceNode {
  id: string;
  kind: NodeKind;
  label: string;
  sub?: string;
  layer: number;
  x: number;
  y: number;
  severity?: Severity;
  findingId?: string;
  findingIds?: string[];
  assetId?: string;
  host?: string;
  authorized?: boolean;
  environment?: string | null;
  openPorts?: number;
  scanned?: boolean;
  onPath: boolean;
}

export interface SurfaceEdge {
  from: string;
  to: string;
  onPath: boolean;
}

export interface Surface {
  nodes: SurfaceNode[];
  edges: SurfaceEdge[];
  width: number;
  height: number;
  /** Open critical/high findings reachable from the Internet. */
  paths: number;
}

export const LAYER_LABEL = ['Internet', 'Domain', 'Host', 'Port · service', 'Technology · vulnerability'];

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
const isIp = (host: string): boolean => IPV4.test(host) || host.includes(':');

/** The registrable-looking part of a hostname (last two labels). */
export function domainOf(host: string): string | null {
  if (isIp(host)) return null;
  const labels = host.split('.').filter(Boolean);
  return labels.length <= 2 ? host : labels.slice(-2).join('.');
}

export function portOf(f: Finding): number | null {
  if (f.port) return f.port;
  if (!f.url) return null;
  const m = /^(https?):\/\/(?:\[[^\]]+\]|[^/:]+)(?::(\d+))?/i.exec(f.url);
  if (!m) return null;
  return m[2] ? Number(m[2]) : m[1].toLowerCase() === 'https' ? 443 : 80;
}

const isTech = (f: Finding): boolean => f.scanner === 'nuclei' && f.tags.some((t) => t.toLowerCase() === 'tech');

const ATTACK_SEVERITIES = new Set<Severity>(['critical', 'high']);

export interface SurfaceOptions {
  /** Vulnerabilities shown per port before the rest fold into "+N more". */
  maxPerPort?: number;
  rowHeight?: number;
  columnWidth?: number;
}

export function buildSurface(allAssets: Asset[], findings: Finding[], scans: Scan[], opts: SurfaceOptions = {}): Surface {
  const maxPerPort = opts.maxPerPort ?? 4;
  const rowH = opts.rowHeight ?? 40;
  const colW = opts.columnWidth ?? 210;

  // Project folders are not reachable from a network, so they are not on this map.
  const folders = new Set(allAssets.filter((a) => a.kind === 'folder').map((a) => a.host));
  const assets = allAssets.filter((a) => a.kind !== 'folder');
  const open = findings.filter((f) => f.verify_status !== 'FIXED' && !(f.target && folders.has(f.target)));
  const latestScan = new Map<string, Scan>();
  for (const s of scans) {
    if (!['completed', 'partial'].includes(s.status)) continue;
    const seen = latestScan.get(s.target);
    if (!seen || (s.started_at ?? '') > (seen.started_at ?? '')) latestScan.set(s.target, s);
  }

  const nodes = new Map<string, SurfaceNode>();
  const children = new Map<string, string[]>();
  const edges: SurfaceEdge[] = [];
  const add = (node: Omit<SurfaceNode, 'x' | 'y' | 'onPath'>, parent: string | null): void => {
    if (!nodes.has(node.id)) {
      nodes.set(node.id, { ...node, x: 0, y: 0, onPath: false });
      if (parent) {
        children.set(parent, [...(children.get(parent) ?? []), node.id]);
        edges.push({ from: parent, to: node.id, onPath: false });
      }
    }
  };

  add({ id: 'internet', kind: 'internet', label: 'Internet', layer: 0 }, null);

  // Hosts: every registered asset, plus any scanned target that is not one.
  const hosts = new Map<string, Asset | null>();
  for (const a of assets) hosts.set(a.host, a);
  for (const f of open) if (f.target && !hosts.has(f.target)) hosts.set(f.target, null);

  for (const [host, asset] of [...hosts.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const domain = domainOf(host);
    let parent = 'internet';
    if (domain) {
      add({ id: `domain:${domain}`, kind: 'domain', label: domain, layer: 1 }, 'internet');
      parent = `domain:${domain}`;
    }
    const scan = latestScan.get(host);
    add(
      {
        id: `host:${host}`,
        kind: 'host',
        label: asset?.name && asset.name !== host ? asset.name : host,
        sub: asset?.name && asset.name !== host ? host : asset?.environment ?? undefined,
        layer: 2,
        host,
        assetId: asset?.id,
        authorized: asset?.authorized,
        environment: asset?.environment ?? null,
        openPorts: scan?.open_ports,
        scanned: Boolean(scan),
      },
      parent,
    );
  }

  // Group each host's open findings by port.
  const byPort = new Map<string, { host: string; port: number | null; list: Finding[] }>();
  for (const f of open) {
    if (!f.target) continue;
    const port = portOf(f);
    const key = `port:${f.target}|${port ?? 'none'}`;
    const group = byPort.get(key) ?? { host: f.target, port, list: [] };
    group.list.push(f);
    byPort.set(key, group);
  }

  const groups = [...byPort.entries()].sort(
    (a, b) => a[1].host.localeCompare(b[1].host) || (a[1].port ?? 1e6) - (b[1].port ?? 1e6),
  );
  for (const [key, { host, port, list }] of groups) {
    const service = list.find((f) => f.service)?.service ?? (port === 443 ? 'https' : port === 80 ? 'http' : null);
    add(
      { id: key, kind: 'port', label: port === null ? 'Unspecified port' : `:${port}`, sub: service ?? undefined, layer: 3, host },
      `host:${host}`,
    );
    const tech = list.filter(isTech);
    const vulns = list
      .filter((f) => !isTech(f))
      .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || prioritize(b).score - prioritize(a).score);
    for (const t of tech) {
      add({ id: `tech:${t.id}`, kind: 'tech', label: t.title, sub: 'technology', layer: 4, findingId: t.id, host }, key);
    }
    for (const v of vulns.slice(0, maxPerPort)) {
      add({ id: `vuln:${v.id}`, kind: 'vuln', label: v.title, sub: v.cve_ids[0] ?? v.cwe_ids[0], severity: v.severity, layer: 4, findingId: v.id, host }, key);
    }
    const rest = vulns.slice(maxPerPort);
    if (rest.length) {
      add(
        { id: `more:${key}`, kind: 'more', label: `+${rest.length} more`, sub: 'lower severity', layer: 4, findingIds: rest.map((f) => f.id), host, severity: rest[0].severity },
        key,
      );
    }
  }

  // Potential exposure paths: walk up from every open critical/high finding.
  const parentOf = new Map(edges.map((e) => [e.to, e.from]));
  let paths = 0;
  const edgeInto = new Map(edges.map((e) => [e.to, e]));
  for (const n of nodes.values()) {
    if (n.kind !== 'vuln' || !n.severity || !ATTACK_SEVERITIES.has(n.severity)) continue;
    paths += 1;
    for (let id: string | undefined = n.id; id; id = parentOf.get(id)) {
      nodes.get(id)!.onPath = true;
      const edge = edgeInto.get(id);
      if (edge) edge.onPath = true;
    }
  }

  // Layout: leaves take successive rows; every parent sits centred on its children.
  let row = 0;
  const place = (id: string): number => {
    const node = nodes.get(id)!;
    const kids = children.get(id) ?? [];
    node.x = 40 + node.layer * colW;
    if (kids.length === 0) {
      node.y = 30 + row * rowH;
      row += 1;
      return node.y;
    }
    const ys = kids.map(place);
    node.y = (Math.min(...ys) + Math.max(...ys)) / 2;
    return node.y;
  };
  place('internet');

  return {
    nodes: [...nodes.values()],
    edges,
    width: 40 + 4 * colW + 220,
    height: Math.max(row, 1) * rowH + 40,
    paths,
  };
}
