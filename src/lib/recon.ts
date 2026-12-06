import type { Asset, ReconHost, ReconPort, ReconRangeView } from './types';

export const ipToInt = (ip: string): number => ip.split('.').reduce((n, part) => n * 256 + Number(part), 0);
export const intToIp = (n: number): string => [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join('.');

export function parseCidr(cidr: string): { start: number; prefix: number; size: number } {
  const [ip, bits] = cidr.split('/');
  const prefix = Number(bits ?? 32);
  const size = 2 ** (32 - prefix);
  return { start: Math.floor(ipToInt(ip) / size) * size, prefix, size };
}

/** Hilbert-curve index → (x, y) on a side×side grid, so adjacent blocks stay adjacent. */
function hilbert(side: number, d: number): [number, number] {
  let x = 0;
  let y = 0;
  let t = d;
  for (let s = 1; s < side; s *= 2) {
    const rx = 1 & Math.floor(t / 2);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    t = Math.floor(t / 4);
  }
  return [x, y];
}

export interface Block {
  index: number;
  cidr: string;
  start: number;
  size: number;
  x: number;
  y: number;
  hosts: ReconHost[];
  openPorts: number;
  /** A finished sweep's discovery covered at least part of this block. */
  probed: boolean;
}

/**
 * Splits a range into at most 256 blocks (a /16 into /24s, a /24 into single
 * addresses) laid out along a Hilbert curve, and places each real host in
 * its block. Nothing is drawn for an address no sweep has reported.
 */
export function layoutBlocks(view: ReconRangeView): { blocks: Block[]; side: number; blockPrefix: number } {
  const range = parseCidr(view.cidr);
  const blockPrefix = Math.min(32, range.prefix + 8);
  const blockSize = 2 ** (32 - blockPrefix);
  const count = range.size / blockSize;
  const side = 2 ** Math.ceil(Math.log2(count) / 2);
  const swept = view.swept.map((s) => parseCidr(s.cidr));
  const blocks: Block[] = [];
  for (let i = 0; i < count; i++) {
    const start = range.start + i * blockSize;
    const [x, y] = hilbert(side, i);
    const end = start + blockSize;
    blocks.push({
      index: i,
      cidr: `${intToIp(start)}/${blockPrefix}`,
      start,
      size: blockSize,
      x,
      y,
      hosts: [],
      openPorts: 0,
      probed: swept.some((s) => s.start < end && start < s.start + s.size),
    });
  }
  for (const host of view.hosts) {
    const i = Math.floor((ipToInt(host.address) - range.start) / blockSize);
    const block = blocks[i];
    if (!block) continue;
    block.hosts.push(host);
    block.openPorts += host.ports.length;
  }
  return { blocks, side, blockPrefix };
}

const WEB_PORTS = new Set([80, 443, 8000, 8008, 8080, 8443, 8888, 9000]);
const DB_PORTS = new Set([1433, 1521, 3306, 5432, 5984, 6379, 9042, 9200, 27017]);
const DB_SERVICES = /^(mysql|postgresql|ms-sql-s|oracle|mongodb|redis|cassandra|elasticsearch|couchdb)/;

export const isWebPort = (p: ReconPort): boolean => WEB_PORTS.has(p.port) || /http/.test(p.service ?? '');
export const isDbPort = (p: ReconPort): boolean => DB_PORTS.has(p.port) || DB_SERVICES.test(p.service ?? '');

/**
 * The registered asset a discovered host corresponds to: by address, by its
 * reverse-DNS name, or - for an asset registered by bare short name such as
 * "web-01" - by the first label of that name ("web-01.lab.internal").
 */
export function assetFor(host: ReconHost, assets: Asset[] | undefined): Asset | undefined {
  const name = host.hostname?.toLowerCase() ?? null;
  const short = name?.split('.')[0] ?? null;
  return assets?.find((a) => {
    const h = a.host.toLowerCase();
    return h === host.address || (name !== null && (h === name || (!h.includes('.') && h === short)));
  });
}

export function serviceSummary(host: ReconHost): string {
  const names = [...new Set(host.ports.map((p) => p.product || p.service).filter(Boolean))];
  return names.length ? names.join(', ') : '—';
}
