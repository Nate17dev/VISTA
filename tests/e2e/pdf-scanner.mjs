/* End-to-end check of the PDF Security Scanner in the real desktop app:
 * Electron shell -> IPC upload -> live backend -> database -> UI.
 * Run after a build: `npm run build && node tests/e2e/pdf-scanner.mjs`.
 *
 * Safety: isolated VISTA_HOME, no network. The "suspicious" fixture is
 * deliberately benign: a script that only does arithmetic and an attachment
 * that only echoes text. It carries the structure the analyzer must flag
 * (auto-run action, script, risky attachment name, masked link) without
 * anything resembling a working exploit, so antivirus has nothing to catch.
 */
import { _electron as electron } from 'playwright-core';
import electronPath from 'electron';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'test-results', 'e2e-pdf');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vista-e2e-pdf-'));
fs.mkdirSync(OUT, { recursive: true });

function pdf(objects) {
  let out = Buffer.from('%PDF-1.7\n');
  objects.forEach((body, i) => {
    out = Buffer.concat([out, Buffer.from(`${i + 1} 0 obj\n`), Buffer.isBuffer(body) ? body : Buffer.from(body, 'latin1'), Buffer.from('\nendobj\n')]);
  });
  return Buffer.concat([out, Buffer.from('trailer\n<< /Root 1 0 R >>\n%%EOF\n')]);
}
const flate = (dict, text) => {
  const data = zlib.deflateSync(Buffer.from(text));
  return Buffer.concat([Buffer.from(`<< ${dict} /Filter /FlateDecode /Length ${data.length} >>\nstream\n`), data, Buffer.from('\nendstream')]);
};
const fixtures = {
  'quarterly-invoice.pdf': pdf([
    '<< /Type /Catalog /OpenAction 2 0 R /Names << /EmbeddedFiles << /Names [(notes.bat) 4 0 R] >> >> >>',
    '<< /S /JavaScript /JS 3 0 R >>',
    flate('', "var total = eval('1 + 1'); app.alert('VISTA test fixture: ' + total);"),
    '<< /Type /Filespec /F (notes.bat) /EF << /F 5 0 R >> >>',
    flate('/Type /EmbeddedFile', 'echo VISTA test fixture'),
    '<< /Type /Annot /A << /S /URI /URI (http://user@192.0.2.10/login) >> >>',
  ]),
  'clean-letter.pdf': pdf(['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [] /Count 0 >>']),
  'not-really.pdf': Buffer.from('PK\x03\x04 a zip wearing a .pdf name'),
};
const dir = path.join(HOME, 'fixtures');
fs.mkdirSync(dir);
for (const [name, bytes] of Object.entries(fixtures)) fs.writeFileSync(path.join(dir, name), bytes);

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

async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`[e2e-pdf] ✓ ${name}`);
  } catch (err) {
    results.push({ name, ok: false, error: String(err).slice(0, 400) });
    console.log(`[e2e-pdf] ✗ ${name}: ${String(err).slice(0, 300)}`);
    await page.screenshot({ path: path.join(OUT, `FAILED-${name.replace(/\W+/g, '-')}.png`) }).catch(() => undefined);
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

// PDF Scanner is not in the sidebar (see EXTRA_NAV in src/app/nav.tsx); people reach it from the command palette.
await step('navigate to PDF Scanner from the command palette', async () => {
  await page.keyboard.press('Control+K');
  await page.getByPlaceholder('Search pages, findings and scans').fill('PDF Scanner');
  await page.getByRole('dialog').getByRole('button', { name: /PDF Scanner/ }).first().click();
  await page.getByRole('heading', { name: 'PDF Security Scanner' }).waitFor({ timeout: 10_000 });
  await page.getByText('No files analysed yet').waitFor({ timeout: 10_000 });
});

await step('upload three files through the real picker', async () => {
  await page.locator('input[type=file]').setInputFiles(Object.keys(fixtures).map((n) => path.join(dir, n)));
  await page.getByText('not a PDF: no %PDF- signature', { exact: false }).first().waitFor({ timeout: 60_000 });
  await page.waitForFunction(() => !document.body.innerText.includes('Analysing…') && !/\bQueued\b/.test(document.body.innerText), null, { timeout: 60_000 });
  await page.screenshot({ path: path.join(OUT, '01-queue-done.png') });
});

await step('history lists exactly the two real PDFs', async () => {
  await page.getByText('2 analysed files').waitFor({ timeout: 10_000 });
});

await step('suspicious sample: high risk, script indicator, attachment and link evidence', async () => {
  await page.getByRole('button', { name: /quarterly-invoice\.pdf/ }).click();
  await page.getByText('Embedded JavaScript').waitFor({ timeout: 10_000 });
  for (const text of ['eval()', 'Risky extension', 'raw IP address host', 'Automatic action on open', 'Embedded file: notes.bat']) {
    await page.getByText(text, { exact: false }).first().waitFor({ timeout: 5_000 });
  }
  const header = await page.locator('h2', { hasText: 'quarterly-invoice.pdf' }).locator('..').innerText();
  if (!/high|critical/i.test(header)) throw new Error(`expected high risk, header says: ${header}`);
  await page.screenshot({ path: path.join(OUT, '02-suspicious-detail.png'), fullPage: true });
});

await step('clean sample: clean, no findings', async () => {
  await page.getByRole('button', { name: /clean-letter\.pdf/ }).click();
  await page.getByText('No security indicators found').waitFor({ timeout: 10_000 });
  await page.screenshot({ path: path.join(OUT, '03-clean-detail.png') });
});

await step('re-upload is recognised as a duplicate', async () => {
  await page.locator('input[type=file]').setInputFiles(path.join(dir, 'clean-letter.pdf'));
  await page.getByText('Already analysed').waitFor({ timeout: 30_000 });
  await page.getByText('2 analysed files').waitFor({ timeout: 10_000 });
});

await step('filter history by name', async () => {
  await page.getByPlaceholder('Filter by file name or SHA-256 prefix').fill('quarterly');
  await page.getByText('1 analysed file').waitFor({ timeout: 10_000 });
  await page.getByPlaceholder('Filter by file name or SHA-256 prefix').fill('');
  await page.getByText('2 analysed files').waitFor({ timeout: 10_000 });
});

await step('activity log records the analyses', async () => {
  const r = await page.evaluate(() => window.vista.backend.request('GET', '/api/activity?kind=pdf'));
  if (!r.ok || r.data.length < 2) throw new Error(`expected 2 pdf events, got ${JSON.stringify(r).slice(0, 200)}`);
  if (!r.data.some((e) => e.level === 'warning' && /high|critical/.test(e.message))) throw new Error('high-risk analysis not logged as a warning');
});

await step('renderer cannot upload through the generic proxy', async () => {
  const r = await page.evaluate(() => window.vista.backend.request('POST', '/api/pdf/analyses', {}));
  if (r.ok || r.status !== 400) throw new Error(`expected refusal, got ${r.status}`);
});

await step('delete an analysis (confirmed)', async () => {
  await page.getByRole('button', { name: /clean-letter\.pdf/ }).click();
  await page.getByRole('button', { name: 'Delete analysis' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByText('1 analysed file').waitFor({ timeout: 10_000 });
});

await step('layout: no horizontal overflow at 1366x768', async () => {
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1366, 768));
  await page.waitForTimeout(600);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: path.join(OUT, '04-1366x768.png') });
  if (over > 1) throw new Error(`page overflows by ${over}px`);
});

await app.close();
const failed = results.filter((r) => !r.ok);
// 4xx responses are expected (the disguised file is rejected with 415).
const realErrors = errors.filter((e) => !/status of 4\d\d/.test(e));
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify({ results, errors: realErrors }, null, 2));
console.log(`[e2e-pdf] ${results.length - failed.length}/${results.length} passed; renderer errors: ${realErrors.length}`);
if (realErrors.length) console.log(realErrors.slice(0, 5).join('\n'));
fs.rmSync(HOME, { recursive: true, force: true });
process.exit(failed.length || realErrors.length ? 1 : 0);
