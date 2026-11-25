/* End-to-end check of VAOC (Operations Center) in the real desktop app,
 * with the real tools on this machine.
 * Run after a build: `npm run build && node tests/e2e/vaoc.mjs`.
 *
 * Safety: isolated VISTA_HOME. Self-tests target only VISTA's own loopback
 * server and synthetic files. No signature download happens here (the
 * isolated home has none, so ClamAV must report "Configuration required").
 */
import { _electron as electron } from 'playwright-core';
import electronPath from 'electron';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'test-results', 'e2e-vaoc');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vista-e2e-vaoc-'));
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
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const api = (method, p, body) => page.evaluate(([m, pp, b]) => window.vista.backend.request(m, pp, b), [method, p, body]);

async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`[e2e-vaoc] ✓ ${name}`);
  } catch (err) {
    results.push({ name, ok: false, error: String(err).slice(0, 400) });
    console.log(`[e2e-vaoc] ✗ ${name}: ${String(err).slice(0, 300)}`);
    await page.screenshot({ path: path.join(OUT, `FAILED-${name.replace(/\W+/g, '-')}.png`) }).catch(() => undefined);
  }
}
const stateOf = async (tool) => (await api('GET', '/api/ops/status')).data.tools.find((t) => t.name === tool);
async function waitState(tool, timeout) {
  const end = Date.now() + timeout;
  for (;;) {
    const t = await stateOf(tool);
    if (t.state !== 'running' && t.last_check) return t;
    if (Date.now() > end) throw new Error(`${tool} still ${t.state}`);
    await page.waitForTimeout(1500);
  }
}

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

await step('Tools shows the Operations Center; nothing is claimed ready before a self-test', async () => {
  await page.evaluate(() => (window.location.hash = '#/tools'));
  await page.getByText('Operations Center').waitFor({ timeout: 15_000 });
  await page.getByText('0 of 6 tools verified ready', { exact: false }).waitFor({ timeout: 20_000 });
  const s = (await api('GET', '/api/ops/status')).data;
  if (s.tools.some((t) => t.state === 'ready')) throw new Error('a tool is ready without a self-test');
  if (!s.monitor.started_at) throw new Error('monitor is not running in the real backend');
});

await step('Verify all from the UI: real self-tests run', async () => {
  await page.getByRole('button', { name: 'Verify all' }).click();
  for (const [tool, timeout] of [['nuclei', 120_000], ['yara', 60_000], ['nmap', 240_000], ['zap', 600_000], ['nikto', 90_000], ['clamav', 60_000]]) {
    const t = await waitState(tool, timeout);
    console.log(`[e2e-vaoc]   ${tool}: ${t.state} - ${t.last_check.message}`);
  }
});

await step('functional results: nuclei, yara, nmap and zap verified ready', async () => {
  for (const tool of ['nuclei', 'yara', 'nmap', 'zap']) {
    const t = await stateOf(tool);
    if (t.state !== 'ready') throw new Error(`${tool}: ${t.state} - ${t.last_check?.message}`);
    if (!t.last_check.checks.some((c) => /reached the self-test server|Matches the positive sample/.test(c.name) && c.ok)) throw new Error(`${tool}: no functional evidence`);
  }
});

await step('nikto: quarantine reported as unavailable, not bypassed', async () => {
  const t = await stateOf('nikto');
  if (t.state !== 'unavailable' || !/Defender/.test(t.last_check.message)) throw new Error(`${t.state}: ${t.last_check?.message}`);
});

await step('clamav: installed but configuration required (no signatures in this isolated home)', async () => {
  const t = await stateOf('clamav');
  if (t.state !== 'configuration_required') throw new Error(`${t.state}: ${t.last_check?.message}`);
  if (!t.can_update_signatures) throw new Error('freshclam not offered');
  await page.getByRole('button', { name: 'Update signatures' }).waitFor({ timeout: 10_000 });
});

await step('UI shows verified states and check evidence', async () => {
  await page.getByText('Ready - verified').first().waitFor({ timeout: 10_000 });
  await page.getByText('Unavailable').first().waitFor({ timeout: 10_000 });
  await page.getByRole('button', { name: 'Nuclei details' }).click();
  await page.getByText('VISTA parsed the self-test match').waitFor({ timeout: 10_000 });
  await page.screenshot({ path: path.join(OUT, '01-operations-center.png'), fullPage: true });
});

await step('safe repair: recreate folders, recorded in activity', async () => {
  fs.rmSync(path.join(HOME, 'reports'), { recursive: true, force: true });
  const env = (await api('GET', '/api/ops/environment')).data;
  if (env.directories.reports.exists) throw new Error('setup: reports folder still exists');
  await page.locator('li', { hasText: 'Recreate VISTA folders' }).getByRole('button', { name: 'Run' }).click();
  await page.getByText('created reports', { exact: false }).first().waitFor({ timeout: 10_000 });
  if (!fs.existsSync(path.join(HOME, 'reports'))) throw new Error('reports folder not recreated');
  const ev = await api('GET', '/api/activity?kind=ops');
  if (!ev.data.some((e) => e.message.startsWith("Repair 'directories'"))) throw new Error('repair not audited');
  if (!ev.data.some((e) => /Nikto: unavailable/.test(e.message))) throw new Error('quarantine not in the activity log');
});

await step('renderer cannot reach non-allowlisted ops routes', async () => {
  for (const [m, p] of [['POST', '/api/ops/repairs/format-disk'], ['POST', '/api/ops/tools/openvas/verify']]) {
    const r = await api(m, p);
    if (r.ok || r.status !== 400) throw new Error(`${m} ${p} -> ${r.status}`);
  }
});

await step('layout: no horizontal overflow at 1366x768', async () => {
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1366, 768));
  await page.waitForTimeout(600);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: path.join(OUT, '02-1366x768.png') });
  if (over > 1) throw new Error(`page overflows by ${over}px`);
});

await app.close();
const failed = results.filter((r) => !r.ok);
const realErrors = errors.filter((e) => !/status of 4\d\d/.test(e));
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify({ results, errors: realErrors }, null, 2));
console.log(`[e2e-vaoc] ${results.length - failed.length}/${results.length} passed; renderer errors: ${realErrors.length}`);
if (realErrors.length) console.log(realErrors.slice(0, 5).join('\n'));
fs.rmSync(HOME, { recursive: true, force: true });
process.exit(failed.length || realErrors.length ? 1 : 0);
