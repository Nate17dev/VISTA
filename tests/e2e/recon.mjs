/* End-to-end check of Reconnaissance in the real desktop app, with the real
 * nmap on this machine.
 * Run after a build: `npm run build && node tests/e2e/recon.mjs`.
 *
 * Safety: isolated VISTA_HOME. The only lab target is 127.0.0.1, and the only
 * range swept is 127.0.0.1/32 - this machine's own loopback address.
 */
import { _electron as electron } from 'playwright-core';
import electronPath from 'electron';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'test-results', 'e2e-recon');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vista-e2e-recon-'));
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const errors = [];
const app = await electron.launch({
  executablePath: process.env.E2E_EXECUTABLE ?? electronPath,
  args: process.env.E2E_EXECUTABLE ? [] : ['.'],
  cwd: process.env.E2E_EXECUTABLE ? path.dirname(process.env.E2E_EXECUTABLE) : ROOT,
  env: { ...process.env, VISTA_HOME: HOME, VISTA_USER_DATA: path.join(HOME, 'electron-profile'), NVIDIA_API_KEY: '' },
});
const page = await app.firstWindow();
await page.setViewportSize({ width: 1500, height: 1250 }).catch(() => undefined);
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const api = (method, p, body) => page.evaluate(([m, pp, b]) => window.vista.backend.request(m, pp, b), [method, p, body]);

async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`[e2e-recon] ✓ ${name}`);
  } catch (err) {
    results.push({ name, ok: false, error: String(err).slice(0, 400) });
    console.log(`[e2e-recon] ✗ ${name}: ${String(err).slice(0, 300)}`);
    await page.screenshot({ path: path.join(OUT, `FAILED-${name.replace(/\W+/g, '-')}.png`) }).catch(() => undefined);
  }
}

let range = null;
let sweep = null;
// The range's chip - its block on the map is a button with the same name.
const chip = () => page.getByRole('group', { name: 'Address ranges' }).getByRole('button', { name: /127\.0\.0\.1\/32/ });

await step('backend ready and operator checked in', async () => {
  for (let i = 0; i < 120; i++) {
    if ((await page.evaluate(() => window.vista.backend.status()))?.state === 'ready') break;
    await page.waitForTimeout(500);
  }
  await page.keyboard.press('Space');
  await page.getByPlaceholder('e.g. Priya Raman').waitFor({ timeout: 20_000 });
  await page.getByPlaceholder('e.g. Priya Raman').fill('E2E Operator');
  await page.getByRole('button', { name: 'Enter command center' }).click();
  await page.getByRole('heading', { name: 'Command Center' }).waitFor({ timeout: 15_000 });
});

await step('nmap is detected on this machine', async () => {
  const r = await api('GET', '/api/scanners/nmap');
  if (!r.ok || !r.data.available) throw new Error(`nmap not available: ${JSON.stringify(r.data).slice(0, 200)}`);
});

await step('Reconnaissance starts empty and is reachable from the sidebar', async () => {
  await page.getByRole('link', { name: 'Reconnaissance' }).click();
  await page.getByText('No address ranges yet').waitFor({ timeout: 15_000 });
});

await step('an internal range is refused until it is a lab target', async () => {
  const r = await api('POST', '/api/recon/ranges', { cidr: '10.255.255.0/24', authorized: true, authorization_ref: 'E2E', authorized_by: 'E2E Operator' });
  if (r.status !== 201) throw new Error(`register returned ${r.status}`);
  if (r.data.policy.allowed) throw new Error('an unlisted private range is marked sweepable');
  const s = await api('POST', `/api/recon/ranges/${r.data.id}/sweeps`, { confirm_authorized: true });
  if (s.status !== 403) throw new Error(`sweep of an unlisted private range returned ${s.status}`);
  const big = await api('POST', '/api/recon/ranges', { cidr: '10.0.0.0/8' });
  if (big.status !== 400) throw new Error(`a /8 returned ${big.status}`);
});

await step('the IPC allowlist refuses routes recon does not have', async () => {
  const del = await api('DELETE', `/api/recon/ranges/3f2b8c1e-0000-4000-8000-000000000000`);
  if (del.ok) throw new Error('DELETE on a range got through the allowlist');
});

await step('add 127.0.0.1/32 from the UI, with its authorization', async () => {
  const saved = await api('PUT', '/api/settings/security', { lab_targets: ['127.0.0.1'], actor: 'E2E Operator' });
  if (!saved.ok) throw new Error(`could not list the lab target: ${saved.status}`);
  await page.getByRole('button', { name: 'Add range' }).first().click();
  // The dialog focuses its first field shortly after opening; typing before that lands in the wrong field.
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(300);
  await page.getByPlaceholder('10.0.4.0/24').fill('127.0.0.1/32');
  await page.getByPlaceholder('Lab web tier').fill('This machine');
  await page.getByPlaceholder('CHG-2041').fill('E2E-LOOPBACK');
  await page.getByRole('dialog').getByRole('button', { name: 'Add range' }).click();
  await chip().waitFor({ timeout: 15_000 });
  const listed = await api('GET', '/api/recon/ranges');
  if (!listed.ok) throw new Error(`GET /api/recon/ranges: ${JSON.stringify(listed).slice(0, 300)}`);
  range = listed.data.find((r) => r.cidr === '127.0.0.1/32');
  if (!range?.authorized || range.authorization_ref !== 'E2E-LOOPBACK') throw new Error('range not stored as authorized');
  if (!range.policy.allowed) throw new Error(`policy refuses the listed lab target: ${range.policy.reason}`);
});

await step('start a sweep from the UI: the confirmation is required', async () => {
  await chip().click();
  await page.getByRole('button', { name: /^(Sweep range|New reconnaissance)$/ }).click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(150);
  const start = page.getByRole('dialog').getByRole('button', { name: 'Start sweep' });
  if (await start.isEnabled()) throw new Error('Start sweep is enabled before permission is confirmed');
  await page.getByRole('dialog').getByRole('checkbox').check();
  await start.click();
  await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 15_000 });
});

await step('the real nmap sweep completes all stages it ran', async () => {
  const end = Date.now() + 300_000;
  for (;;) {
    sweep = (await api('GET', `/api/recon/ranges/${range.id}/sweeps`)).data[0];
    if (sweep && !['queued', 'running'].includes(sweep.status)) break;
    if (Date.now() > end) throw new Error(`sweep still ${sweep?.status}`);
    await page.waitForTimeout(2000);
  }
  const states = Object.fromEntries(sweep.stages.map((s) => [s.name, s.state]));
  console.log(`[e2e-recon]   sweep ${sweep.status} in ${sweep.duration_seconds}s; stages ${JSON.stringify(states)}; ${sweep.hosts_up} up, ${sweep.open_ports} open ports`);
  for (const s of sweep.stages) console.log(`[e2e-recon]     ${s.name}: ${s.state} - ${s.detail}`);
  if (sweep.status !== 'completed') throw new Error(`sweep ${sweep.status}: ${sweep.error}`);
  if (states.discovery !== 'completed') throw new Error('discovery did not complete');
  if (sweep.hosts_up !== 1) throw new Error(`loopback should answer: hosts_up=${sweep.hosts_up}`);
  if (states.os !== 'skipped') throw new Error('OS detection ran without being requested');
});

await step('what nmap found is what the page shows', async () => {
  const view = (await api('GET', `/api/recon/ranges/${range.id}`)).data;
  if (view.hosts.length !== 1 || view.hosts[0].address !== '127.0.0.1') throw new Error(`view hosts: ${JSON.stringify(view.hosts).slice(0, 200)}`);
  const ports = view.hosts[0].ports.map((p) => p.port);
  console.log(`[e2e-recon]   127.0.0.1 open ports: ${ports.join(', ') || 'none'} · ${view.hosts[0].ports.map((p) => p.product || p.service).join(', ')}`);
  await page.getByText('Discovered hosts').waitFor({ timeout: 15_000 });
  await page.getByRole('cell', { name: '127.0.0.1', exact: true }).waitFor({ timeout: 15_000 });
  for (const p of ports.slice(0, 3)) {
    if (!(await page.getByText(new RegExp(`\\b${p}\\b`)).first().isVisible())) throw new Error(`port ${p} not shown`);
  }
  await page.getByText('Host discovery').waitFor();
  await page.screenshot({ path: path.join(OUT, 'recon-real-sweep.png'), fullPage: true });
});

await step('the sweep is in the audit log', async () => {
  const events = (await api('GET', '/api/activity?limit=50&kind=recon')).data;
  const actions = events.filter((e) => e.ref_id === sweep.id).map((e) => e.action);
  if (!actions.includes('sweep_started') || !actions.includes('sweep_completed')) throw new Error(`audit actions: ${actions}`);
});

await step('no renderer errors', async () => {
  const real = errors.filter((e) => !/Failed to load resource: the server responded with a status of (403|400|404)/.test(e));
  if (real.length) throw new Error(real.slice(0, 3).join(' | '));
});

await app.close();
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok).length;
console.log(`[e2e-recon] ${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
