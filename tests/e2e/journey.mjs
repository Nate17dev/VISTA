/* End-to-end journey through the real desktop app: Electron shell, live
 * backend, real scanners. Run with `npm run test:e2e` (builds first).
 *
 * Safety: the app runs with an isolated VISTA_HOME (fresh database and
 * config), and the ONLY scan target is a disposable web server this script
 * starts on 127.0.0.1. Nothing else is ever scanned.
 *
 * Output: screenshots and a JSON summary in test-results/e2e (gitignored).
 */
import { _electron as electron } from 'playwright-core';
import electronPath from 'electron';
import { createServer } from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = process.env.E2E_OUT ?? path.join(ROOT, 'test-results', 'e2e');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vista-e2e-'));
// No daily downloads from CISA and FIRST during a test.
fs.mkdirSync(path.join(HOME, 'config'), { recursive: true });
fs.writeFileSync(path.join(HOME, 'config', 'threats.json'), JSON.stringify({ auto_update: false }));
const PORT = 8099;
const TARGET = `http://127.0.0.1:${PORT}/`;
const SCAN_TIMEOUT_MS = Number(process.env.E2E_SCAN_TIMEOUT_MS ?? 20 * 60_000);
fs.mkdirSync(OUT, { recursive: true });

const results = { steps: [], consoleErrors: [], pageErrors: [], a11y: [], overflow: [], screenshots: [] };
const log = (msg) => console.log(`[e2e] ${msg}`);

// ── the disposable target ────────────────────────────────────────────
// `fixApplied` is the "operator applied the fix" step of the remediation
// workflow: from then on the server sends X-Content-Type-Options.
let fixApplied = false;
const server = createServer((req, res) => {
  const pages = {
    '/': '<html><head><title>VISTA e2e target</title></head><body><h1>Test target</h1><a href="/about.html">about</a><form action="/search"><input name="q"></form></body></html>',
    '/about.html': '<html><body><p>about</p><a href="/">home</a></body></html>',
  };
  const body = pages[(req.url ?? '/').split('?')[0]];
  res.writeHead(body ? 200 : 404, {
    'Content-Type': 'text/html',
    Server: 'VistaE2E/1.0',
    ...(fixApplied ? { 'X-Content-Type-Options': 'nosniff' } : {}),
  });
  res.end(body ?? 'not found');
});
// This journey owns the target: it must be able to change it.
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(PORT, '127.0.0.1', resolve);
});

// ── a local stand-in for the model ───────────────────────────────────
// No NVIDIA key is assumed. VISTA allows an http://localhost endpoint (a
// self-hosted NIM); this stub answers in the same OpenAI-compatible shape so
// the real backend pipeline - schema validation, plan checks, approvals - runs
// end to end. Results that come from it are reported as stub, never as NVIDIA.
const AI_PORT = 8097;
const STUB_KEY = 'e2e-local-stub-key-not-a-secret';
const STUB_MODEL = 'e2e/local-stub';
const LOCAL_MODEL = 'e2e-on-this-computer:1b'; // stands in for Ollama: same stub, no key, a different opinion
const STUB_VECTOR = 'CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N'; // 4.3
const aiCalls = [];
const stub = createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const body = JSON.parse(raw || '{}');
    aiCalls.push({ path: req.url, model: body.model, auth: body.model === LOCAL_MODEL ? !req.headers.authorization : req.headers.authorization === `Bearer ${STUB_KEY}` });
    const prompt = body.messages?.[body.messages.length - 1]?.content ?? '';
    let content;
    if (prompt.startsWith('Analyze this vulnerability finding')) {
      content = JSON.stringify({
        summary: 'Stub analysis: the response is missing a hardening header.',
        technical_detail: 'Root cause (stub): the web server does not set X-Content-Type-Options.',
        impact: 'Stub impact: browsers may MIME-sniff responses.',
        likelihood: body.model === LOCAL_MODEL ? 'high' : 'low',
        attack_scenario: '',
        affected_component: 'HTTP response headers',
        cvss_vector: STUB_VECTOR,
        cvss_rationale: 'Stub rationale.',
        confidence: 'medium',
        false_positive_indicators: '',
        references: ['https://owasp.org/www-project-secure-headers/'],
        evidence_facts: ['The scanner reported the header as missing.'],
        evidence_conclusive: true,
        verification_steps: ['Request the page and check the header.'],
        limitations: 'Stub model output.',
      });
    } else if (prompt.startsWith('Write a remediation plan')) {
      content = JSON.stringify({
        title: 'Send X-Content-Type-Options: nosniff',
        explanation: 'Stub plan: configure the server to send the header on every response.',
        steps: [
          { title: 'Add the header', detail: 'Set X-Content-Type-Options: nosniff in the server configuration.', command: null },
          // flagged by VISTA's plan checks ("restarts or shuts down the system")
          { title: 'Reboot if the server cannot reload', detail: 'Only if a reload does not apply the change.', command: 'sudo reboot' },
        ],
        config_snippet: 'add_header X-Content-Type-Options "nosniff" always;',
        verification: 'Request any page and confirm the header is present.',
        risk_of_change: 'Low.',
        rollback: 'Remove the header line and restart.',
        estimated_effort: 'minutes',
        requires_downtime: false,
      });
    } else if (prompt.includes('Reply with the single word')) {
      content = 'ready';
    } else {
      content = '**Stub briefing.** This answer comes from the local e2e stub model, not NVIDIA.';
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ model: body.model, choices: [{ message: { role: 'assistant', content } }] }));
  });
});
await new Promise((resolve, reject) => {
  stub.once('error', reject);
  stub.listen(AI_PORT, '127.0.0.1', resolve);
});

// ── the app ──────────────────────────────────────────────────────────
// Isolated: backend data in HOME, and a fresh shell profile (no remembered operator).
// E2E_EXECUTABLE runs the same journey against an installed, packaged VISTA.exe.
const PACKAGED = process.env.E2E_EXECUTABLE;
if (PACKAGED) log(`packaged app: ${PACKAGED}`);
const app = await electron.launch({
  executablePath: PACKAGED ?? electronPath,
  args: PACKAGED ? [] : ['.'],
  cwd: PACKAGED ? path.dirname(PACKAGED) : ROOT,
  env: { ...process.env, VISTA_HOME: HOME, VISTA_USER_DATA: path.join(HOME, 'electron-profile'), NVIDIA_API_KEY: STUB_KEY },
});
const page = await app.firstWindow();
page.on('console', (m) => m.type() === 'error' && results.consoleErrors.push(m.text()));
page.on('pageerror', (e) => results.pageErrors.push(String(e)));
// If the window goes away, record how - and stop instead of failing every later step.
results.events = [];
let gone = null;
page.on('crash', () => (gone = 'renderer crashed'));
page.on('close', () => (gone ??= 'window closed'));
// Every route change, with its time, for diagnosing a step that ends up on the wrong page.
results.navigations = [];
page.on('framenavigated', (frame) => {
  if (frame === page.mainFrame()) results.navigations.push(`${new Date().toISOString()} ${frame.url().replace(/^.*?#/, '#')}`);
});
const shellLog = fs.createWriteStream(path.join(OUT, 'electron.log'));
app.process().stdout?.pipe(shellLog);
app.process().stderr?.pipe(shellLog);
await app.evaluate(({ BrowserWindow, app: electronApp }) => {
  const win = BrowserWindow.getAllWindows()[0];
  const note = (what) => console.log(`[shell] ${new Date().toISOString()} ${what}`);
  win.on('close', () => note('window close event'));
  win.webContents.on('render-process-gone', (_e, d) => note(`render-process-gone ${JSON.stringify(d)}`));
  win.webContents.on('unresponsive', () => note('renderer unresponsive'));
  electronApp.on('before-quit', () => note('before-quit'));
});

const api = (method, p, body) => page.evaluate(([m, pp, b]) => window.vista.backend.request(m, pp, b), [method, p, body]);
const go = async (hash) => {
  await page.evaluate((h) => (window.location.hash = h), hash);
  await page.waitForTimeout(700);
};
const shot = async (name) => {
  const file = path.join(OUT, `${String(results.screenshots.length + 1).padStart(2, '0')}-${name}.png`);
  await page.screenshot({ path: file });
  results.screenshots.push(path.basename(file));
};
async function step(name, fn) {
  if (gone) {
    results.steps.push({ name, ok: false, ms: 0, error: `skipped: ${gone}` });
    log(`- ${name}: skipped (${gone})`);
    return;
  }
  const t = Date.now();
  try {
    await fn();
    results.steps.push({ name, ok: true, ms: Date.now() - t });
    log(`✓ ${name}`);
  } catch (err) {
    // Where the app actually was when the step failed (route, heading, windows), for diagnosis.
    const where = await page
      .evaluate(() => `hash=${window.location.hash} h1=${document.querySelector('h1')?.textContent ?? 'none'} dialogs=${document.querySelectorAll('[role=dialog]').length}`)
      .catch((e) => `page unavailable: ${String(e).slice(0, 120)}`);
    const windows = app.windows().length;
    results.steps.push({ name, ok: false, ms: Date.now() - t, error: `${String(err).slice(0, 2500)}\n[at failure] ${where} windows=${windows}` });
    log(`✗ ${name}: ${String(err).slice(0, 300)}`);
    await shot(`FAILED-${name.replace(/\W+/g, '-')}`).catch(() => undefined);
  }
}

/** Controls a screen reader could not name, and horizontal overflow. */
async function audit(label) {
  const r = await page.evaluate(() => {
    const unnamed = [...document.querySelectorAll('button, a[href], input, select, textarea, [role="button"]')]
      .filter((el) => el.getClientRects().length > 0)
      .filter((el) => {
        if (el.getAttribute('aria-hidden') === 'true' || el.type === 'hidden') return false;
        const name = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim();
        const labelled = el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        const wrapped = el.closest('label');
        return !name && !labelled && !wrapped && !el.getAttribute('aria-labelledby') && !el.getAttribute('placeholder');
      })
      .map((el) => el.outerHTML.slice(0, 140));
    const main = document.getElementById('main');
    const edge = main ? main.getBoundingClientRect().right : window.innerWidth;
    // The innermost elements that stick out past the right edge: the cause, not their containers.
    const wide = main
      ? [...main.querySelectorAll('*')]
          .filter((el) => el.getBoundingClientRect().right > edge + 1 && el.getBoundingClientRect().width > 0)
          .filter((el) => ![...el.children].some((c) => c.getBoundingClientRect().right > edge + 1))
          .slice(0, 6)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).slice(0, 90)} w=${Math.round(el.getBoundingClientRect().width)}`)
      : [];
    return {
      unnamed,
      wide,
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      mainOverflow: main ? main.scrollWidth - main.clientWidth : 0,
    };
  });
  if (r.unnamed.length) results.a11y.push({ page: label, unnamed: r.unnamed });
  if (r.pageOverflow > 1 || r.mainOverflow > 1) results.overflow.push({ page: label, ...r });
}

const waitFor = async (fn, timeout, every = 3000) => {
  const end = Date.now() + timeout;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error('timed out');
    await page.waitForTimeout(every);
  }
};

let scanId = null;

await step('backend starts', async () => {
  await waitFor(async () => (await page.evaluate(() => window.vista.backend.status()))?.state === 'ready', 60_000, 500);
  // Which backend: the bundled exe for a packaged app, the venv in development.
  results.backend = await app.evaluate(({ app: a }) => ({ packaged: a.isPackaged, resources: process.resourcesPath }));
  log(`backend ready (packaged=${results.backend.packaged})`);
});
if (results.steps.some((s) => !s.ok)) {
  await app.close();
  throw new Error('the backend did not start; nothing else can be verified');
}

// Before anything could call a model: the endpoint is the local stub, and AI
// starts disabled, so the dummy key can never reach NVIDIA's cloud.
await step('AI provider: local stub endpoint, disabled', async () => {
  const r = await api('PUT', '/api/ai/config', { base_url: `http://127.0.0.1:${AI_PORT}/v1`, model: STUB_MODEL, enabled: false, local_base_url: `http://127.0.0.1:${AI_PORT}/v1`, local_model: LOCAL_MODEL });
  if (!r.ok) throw new Error(r.error);
  if (r.data.settings.base_url !== `http://127.0.0.1:${AI_PORT}/v1` || r.data.settings.enabled) throw new Error('settings not applied');
  if (JSON.stringify(r.data).includes(STUB_KEY)) throw new Error('the AI config response contains the key');
});

await step('cinematic intro and operator check-in', async () => {
  await page.waitForTimeout(400);
  await shot('boot');
  await page.keyboard.press('Space'); // skip the boot card
  await page.getByPlaceholder('e.g. Priya Raman').waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1800); // let the pipeline animation run
  await shot('landing');
  await audit('landing');
  await page.getByPlaceholder('e.g. Priya Raman').fill('E2E Operator');
  await page.getByRole('button', { name: 'Enter command center' }).click();
  await page.getByRole('heading', { name: 'Command Center' }).waitFor({ timeout: 15_000 });
});

await step('dashboard: empty workspace says so', async () => {
  await page.getByText('Nothing has been scanned yet').waitFor({ timeout: 10_000 });
  await shot('dashboard-empty');
  await audit('dashboard-empty');
});

await step('sidebar: a group opens its pages and follows the page on screen', async () => {
  const menu = page.getByLabel('Main navigation');
  const group = (name) => menu.getByRole('button', { name: new RegExp(`^${name}`) });
  await group('Discover').click();
  await menu.getByRole('link', { name: /^Assets/ }).waitFor();
  await group('Analyze').click(); // one group at a time
  await menu.getByRole('link', { name: 'Attack Paths' }).waitFor();
  await menu.getByRole('link', { name: /^Assets/ }).waitFor({ state: 'hidden' });
  await menu.getByRole('link', { name: 'Attack Paths' }).click();
  await page.getByRole('heading', { level: 1, name: 'Attack Paths' }).waitFor();
  await go('#/reports');
  await menu.getByRole('link', { name: 'Reports' }).waitFor();
  if ((await group('Analyze').getAttribute('aria-expanded')) !== 'false') throw new Error('the old group stayed open');
});

await step('settings: lab target for the loopback test server', async () => {
  await go('#/settings/security');
  await page.locator('#lab-target').fill('127.0.0.1');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await waitFor(async () => (await api('GET', '/api/settings/security')).data.lab_targets.includes('127.0.0.1/32'), 10_000, 500);
  await shot('settings-security');
  await audit('settings-security');
});

await step('assets: register and authorize 127.0.0.1', async () => {
  await go('#/assets');
  await page.getByRole('button', { name: /^(Add|Register) asset$/ }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Host', { exact: true }).fill('127.0.0.1');
  await dialog.getByLabel('Display name (optional)').fill('E2E local test server');
  await dialog.getByLabel('Authorization reference').fill('LOCAL-TEST');
  await dialog.getByRole('button', { name: 'Register', exact: true }).click();
  await page.getByText('LOCAL-TEST', { exact: false }).first().waitFor({ timeout: 10_000 });
  await shot('assets');
  await audit('assets');
});

await step('scans: launch nmap + Nuclei + ZAP against the test server only', async () => {
  await go('#/scans?new=1');
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('URL (optional)').fill(TARGET);
  await dialog.locator('label', { hasText: 'OWASP ZAP' }).locator('input[type=checkbox]').check();
  for (const sev of ['medium', 'low']) await dialog.locator('label', { hasText: new RegExp(`^${sev}$`) }).locator('input').uncheck();
  await dialog.getByLabel('Rate limit (req/s)').fill('150');
  await dialog.locator('label', { hasText: 'I confirm I have permission' }).locator('input').check();
  await shot('launch-dialog');
  await audit('launch-dialog');
  await dialog.getByRole('button', { name: 'Start scan' }).click();
  await page.waitForURL(/#\/scans\/[0-9a-f-]{36}/, { timeout: 20_000 });
  scanId = page.url().split('/scans/')[1];
  const scan = (await api('GET', `/api/scans/${scanId}`)).data;
  if (scan.requested_target !== TARGET) throw new Error(`unexpected target ${scan.requested_target}`);
  log(`scan ${scanId} with ${scan.scanners.join(', ')}`);
});

await step('scans: live progress until the scan finishes', async () => {
  if (!scanId) throw new Error('no scan was started');
  await page.waitForTimeout(4000);
  await shot('scan-live');
  await go('#/dashboard');
  await shot('dashboard-live-pipeline');
  await go(`#/scans/${scanId}`);
  const final = await waitFor(async () => {
    const res = await api('GET', `/api/scans/${scanId}`);
    // A failed poll is recorded and polled again; the scan itself must still finish below.
    if (!res.ok || !res.data) {
      const at = new Date().toISOString();
      results.pollErrors = [...(results.pollErrors ?? []), { at, status: res.status, error: res.error }];
      log(`poll failed at ${at} (${res.status}): ${res.error}`);
      return null;
    }
    const s = res.data;
    return ['pending', 'running'].includes(s.status) ? null : s;
  }, SCAN_TIMEOUT_MS, 5000);
  results.scan = { status: final.status, findings: final.finding_count, score: final.core_score, jobs: final.jobs.map((j) => ({ scanner: j.scanner, status: j.status, findings: j.findings_count, error: j.error, started: j.started_at, finished: j.finished_at })) };
  log(`scan ${final.status}: ${final.finding_count} findings; ${final.jobs.map((j) => `${j.scanner}=${j.status}`).join(' ')}`);
  await page.waitForTimeout(3500);
  await shot('scan-detail');
  await audit('scan-detail');
  if (!['completed', 'partial'].includes(final.status)) throw new Error(`scan ${final.status}: ${final.error}`);
});

await step('dashboard: real figures after the scan', async () => {
  await go('#/dashboard');
  await page.waitForTimeout(1500);
  await shot('dashboard');
  await audit('dashboard');
});

await step('routes: every section renders, legacy links redirect', async () => {
  const routes = [
    ['#/dashboard', 'Command Center'],
    ['#/scans', 'Scanning'],
    ['#/blind-spots', 'Blind Spots'],
    ['#/assets', 'Assets'],
    ['#/attack-surface', 'Attack Surface'],
    ['#/vulnerabilities', 'Vulnerabilities'],
    ['#/analyst', 'AI Analysis'],
    ['#/remediation', 'Remediation'],
    ['#/fix-simulator', 'Fix Simulator'],
    ['#/attack-paths', 'Attack Paths'],
    ['#/reports', 'Reports'],
    ['#/activity', 'Activity'],
    ['#/tools', 'Tools'],
    ['#/settings', 'Settings'],
  ];
  for (const [hash, heading] of routes) {
    await go(hash);
    await page.getByRole('heading', { level: 1, name: heading }).waitFor({ timeout: 10_000 });
    const hidden = await page.evaluate(() => {
      const nav = document.querySelector('aside nav');
      const item = nav?.querySelector('[aria-current="page"]')?.getBoundingClientRect();
      const box = nav?.getBoundingClientRect();
      return Boolean(item && box && (item.top < box.top - 1 || item.bottom > box.bottom + 1));
    });
    if (hidden) throw new Error(`${hash}: its menu item is scrolled out of view`);
  }
  const redirects = [
    ['#/overview', '#/dashboard'],
    ['#/scanner', '#/scans'],
    ['#/history', '#/scans'],
    [`#/history/${scanId}`, `#/scans/${scanId}`],
    ['#/analysis', '#/analyst'],
    ['#/prioritization', '#/vulnerabilities?view=priority'],
    ['#/no-such-page', '#/dashboard'],
  ];
  for (const [from, to] of redirects) {
    await go(from);
    await waitFor(async () => (await page.evaluate(() => window.location.hash)).startsWith(to), 5_000, 200);
  }
  results.routes = { sections: routes.length, redirects: redirects.length };
});

let findingId = null;
await step('blind spots: the building turns, and a room can be picked', async () => {
  await go('#/blind-spots');
  const building = page.getByRole('group', { name: /fully checked/ });
  await building.waitFor();
  const room = building.getByRole('button', { name: /^Encryption/ });
  await page.waitForTimeout(1200); // the opening turn
  const before = await room.boundingBox();
  await building.focus();
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(800);
  const after = await room.boundingBox();
  if (Math.hypot(after.x - before.x, after.y - before.y) < 10) throw new Error('the building did not turn');
  await room.click();
  await page.getByLabel('Selected room').getByRole('heading', { name: 'Encryption (TLS)' }).waitFor();
  await shot('blind-spots');
});

await step('fix simulator: switching a fix on changes only the After side', async () => {
  await go('#/fix-simulator');
  const open = async (side) => Number((await page.getByLabel(side).locator('header').innerText()).match(/(\d+)\s+open finding/)[1]);
  const fix = page.getByRole('switch').first();
  await fix.waitFor();
  const today = await open('Today');
  await fix.click();
  await page.getByRole('heading', { name: 'After 1 fix' }).waitFor();
  if ((await open('Today')) !== today || (await open('After 1 fix')) >= today) throw new Error('the two sides do not show the difference');
  await shot('fix-simulator');
  await page.getByRole('button', { name: 'Turn all off' }).click();
  await page.getByText('Switch on a fix to compare').waitFor();
});

await step('accepted risks: a finding leaves the lists and comes back', async () => {
  const open = async () => (await api('GET', '/api/findings')).data.filter((f) => f.severity !== 'info' && !f.decision);
  const before = await open();
  const id = before[0].id;
  await go(`#/vulnerabilities/${id}`);
  const drawer = page.getByRole('dialog').first();
  await drawer.getByRole('button', { name: 'Accept risk' }).click();
  const form = page.getByRole('dialog', { name: 'Accept this risk' });
  await form.getByLabel('Reason').fill('E2E: only on this computer');
  await shot('accept-risk');
  await audit('accept-risk');
  await form.getByRole('button', { name: 'Accept risk' }).click();
  await drawer.getByRole('heading', { name: /^Accepted risk until / }).waitFor({ timeout: 10_000 });
  await shot('accepted-risk');
  const saved = (await api('GET', `/api/findings/${id}`)).data.decision;
  if (saved?.kind !== 'accepted' || !saved.expires_at || (await open()).length !== before.length - 1) throw new Error(`not accepted: ${JSON.stringify(saved)}`);
  await go('#/vulnerabilities?view=table');
  await page.getByRole('button', { name: /1 accepted risk or false alarm not shown/ }).click();
  await page.getByText('Accepted risk', { exact: true }).first().waitFor({ timeout: 5_000 });
  await go(`#/vulnerabilities/${id}`);
  await page.getByRole('dialog').getByRole('button', { name: 'Open again' }).click();
  await page.getByRole('dialog').getByText('1 earlier decision').waitFor({ timeout: 10_000 });
  if ((await open()).length !== before.length) throw new Error('the finding did not open again');
  await page.keyboard.press('Escape');
});

await step('vulnerabilities: register, filters and detail', async () => {
  await go('#/vulnerabilities');
  await page.waitForTimeout(1200);
  await shot('vulnerabilities');
  await audit('vulnerabilities');
  const findings = (await api('GET', `/api/scans/${scanId}/findings`)).data;
  // Not the X-Content-Type-Options finding: that one is fixed by the remediation step later.
  const zapFinding = findings.find((f) => f.scanner === 'zap' && !f.title.includes('X-Content-Type-Options')) ?? findings[0];
  if (!zapFinding) throw new Error('no findings to inspect');
  findingId = zapFinding.id;
  // normalization: every finding has the one shape, whatever the scanner
  for (const f of findings) {
    for (const k of ['title', 'severity', 'scanner', 'target', 'verify_status', 'fingerprint']) if (f[k] === undefined || f[k] === null) throw new Error(`finding ${f.id} lacks ${k}`);
    if (!['critical', 'high', 'medium', 'low', 'info', 'unclassified'].includes(f.severity)) throw new Error(`bad severity ${f.severity}`);
    if (f.scanner === 'zap' && !f.cwe_ids.every((c) => /^CWE-\d+$/.test(c))) throw new Error(`bad CWE ${f.cwe_ids}`);
    if (f.scanner !== 'nuclei' && f.cvss_score !== null) throw new Error(`a ${f.scanner} finding must not get an invented CVSS`);
  }
  results.normalization = { findings: findings.length, scanners: [...new Set(findings.map((f) => f.scanner))], titles: findings.map((f) => `${f.severity} ${f.title}`) };
  await go(`#/vulnerabilities/${findingId}`);
  await page.getByRole('dialog').waitFor({ timeout: 10_000 });
  await page.waitForTimeout(800);
  await shot('vulnerability-detail');
  await audit('vulnerability-detail');
  await page.keyboard.press('Escape');
  await go('#/vulnerabilities?view=priority');
  await shot('priority-queue');
});

await step('AI analyst: unavailable is stated, nothing is generated', async () => {
  await go(`#/analyst/${findingId}`);
  await page.getByRole('button', { name: 'Analyze with AI' }).click();
  await page.getByText('AI analysis unavailable').first().waitFor({ timeout: 30_000 });
  await shot('analyst');
  await audit('analyst');
  await go('#/analyst?tab=briefings');
  await page.getByRole('button', { name: /Executive summary/ }).click();
  await page.getByText('AI analysis unavailable').first().waitFor({ timeout: 30_000 });
  await shot('analyst-briefings');
});

await step('remediation: no plan is invented without AI', async () => {
  await go(`#/remediation/${findingId}`);
  await page.getByRole('button', { name: 'Draft remediation plan' }).click();
  await page.getByText('AI analysis unavailable').first().waitFor({ timeout: 30_000 });
  await shot('remediation');
  await audit('remediation');
});

await step('verification: re-test a finding against the test server', async () => {
  await go(`#/vulnerabilities/${findingId}`);
  await page.getByRole('dialog').getByRole('button', { name: /^Re-test$/ }).click();
  await page.getByRole('button', { name: 'Start re-test' }).click();
  // First see the re-test actually start, then wait for its result.
  await waitFor(async () => {
    const f = (await api('GET', `/api/findings/${findingId}`)).data;
    return f.verify_status !== 'UNVERIFIED';
  }, 30_000, 500);
  const status = await waitFor(async () => {
    const f = (await api('GET', `/api/findings/${findingId}`)).data;
    return f.verify_status === 'VERIFYING' ? null : f.verify_status;
  }, SCAN_TIMEOUT_MS, 4000);
  results.verification = status;
  log(`re-test result: ${status}`);
  if (status !== 'STILL_DETECTED') {
    // The app records why; keep it, because this run's data folder is deleted afterwards.
    const why = (await api('GET', '/api/activity?limit=50&kind=verification')).data;
    throw new Error(`expected STILL_DETECTED (the test server is unchanged), got ${status}: ${JSON.stringify(why).slice(0, 600)}`);
  }
  await page.keyboard.press('Escape');
});

let ctoId = null;
await step('AI provider: enable in Settings and test the connection', async () => {
  await go('#/settings/ai');
  await page.getByRole('switch', { name: 'Enable AI features' }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await waitFor(async () => (await api('GET', '/api/ai/config')).data.settings.enabled, 10_000, 300);
  await page.getByRole('button', { name: 'Test connection' }).click();
  await page.getByText('Connected.').waitFor({ timeout: 30_000 });
  await page.getByText(/Local model answered in/).waitFor({ timeout: 30_000 });
  await shot('settings-ai');
  if (!aiCalls.length || !aiCalls.every((c) => c.auth && c.path === '/v1/chat/completions')) throw new Error('the model was not called correctly');
});

await step('AI analysis (local stub) and AI-proposed CVSS', async () => {
  const findings = (await api('GET', `/api/scans/${scanId}/findings`)).data;
  ctoId = findings.find((f) => f.title.includes('X-Content-Type-Options'))?.id;
  if (!ctoId) throw new Error(`no X-Content-Type-Options finding (got: ${findings.map((f) => f.title).join('; ')})`);
  await go(`#/analyst/${ctoId}`);
  await page.getByRole('button', { name: 'Analyze with AI' }).click();
  await page.getByText('Evidence referenced').waitFor({ timeout: 60_000 });
  await page.getByText(STUB_MODEL).first().waitFor({ timeout: 5_000 });
  await page.getByText(/They disagree on likelihood \(low online, high on this computer\)/).waitFor({ timeout: 30_000 });
  await shot('analyst-analysis');
  await audit('analyst-analysis');
  const f = (await api('GET', `/api/findings/${ctoId}`)).data;
  // The backend recomputes the proposed vector itself; the scanner's (absent) CVSS is not overwritten.
  if (f.ai_cvss_score !== 4.3 || f.ai_cvss_vector !== STUB_VECTOR || f.cvss_score !== null || !f.has_ai_analysis) {
    throw new Error(`unexpected CVSS state: ai=${f.ai_cvss_score} ${f.ai_cvss_vector} scanner=${f.cvss_score}`);
  }
  await go(`#/vulnerabilities/${ctoId}`);
  await page.getByRole('dialog').getByText('Base (AI CVSS)').waitFor({ timeout: 10_000 });
  await page.getByRole('dialog').getByText(/AI-proposed 4\.3/).waitFor({ timeout: 5_000 });
  await shot('cvss-ai-priority');
  await page.keyboard.press('Escape');
  results.cvss = { finding: f.title, ai_cvss_score: f.ai_cvss_score, scanner_cvss: f.cvss_score };
});

await step('AI with no network: the model on this computer answers alone', async () => {
  const config = (await api('GET', '/api/ai/config')).data.settings;
  await api('PUT', '/api/ai/config', { base_url: 'http://127.0.0.1:9/v1' }); // nothing listens here
  try {
    await go(`#/analyst/${ctoId}`);
    await page.getByRole('button', { name: 'Re-run' }).click();
    await page.getByText(/could not be reached/).first().waitFor({ timeout: 60_000 });
    await page.locator('button[aria-pressed="true"]', { hasText: LOCAL_MODEL }).waitFor({ timeout: 30_000 });
    await shot('analyst-offline');
    await audit('analyst-offline');
    await go('#/analyst?tab=briefings');
    await page.getByRole('button', { name: /Executive summary/ }).click();
    await page.getByText(/Answered by the model on this computer/).waitFor({ timeout: 60_000 });
  } finally {
    await api('PUT', '/api/ai/config', { base_url: config.base_url });
  }
});

await step('AI analyst briefing (local stub)', async () => {
  await go('#/analyst?tab=briefings');
  await page.getByRole('button', { name: /Executive summary/ }).click();
  // The no-network step left a briefing here too: this one has to come from the online model.
  await page.getByRole('article').filter({ hasText: STUB_MODEL }).getByText('Stub briefing.').waitFor({ timeout: 30_000 });
  await shot('analyst-briefing');
});

await step('remediation: draft → modify → approve (warnings acknowledged) → applied → verified fixed', async () => {
  await go(`#/remediation/${ctoId}`);
  await page.getByRole('button', { name: 'Draft remediation plan' }).click();
  await page.getByRole('heading', { name: 'Send X-Content-Type-Options: nosniff' }).waitFor({ timeout: 60_000 });
  await page.getByText(/Risk check: 1 warning/).waitFor({ timeout: 5_000 }); // the restart step
  await shot('remediation-recommendation');
  await audit('remediation-recommendation');

  // Modify
  await page.getByRole('button', { name: 'Modify' }).click();
  const editor = page.getByRole('dialog');
  await editor.getByLabel('Title', { exact: true }).fill('Send X-Content-Type-Options: nosniff on every response');
  await editor.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('This plan was edited by E2E Operator.').waitFor({ timeout: 15_000 });

  // Approve: blocked until the warning is acknowledged and APPROVE typed
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  const confirm = page.getByRole('dialog');
  await confirm.getByLabel('Type APPROVE to confirm').fill('APPROVE');
  if (await confirm.getByRole('button', { name: 'Approve', exact: true }).isEnabled()) throw new Error('approval was possible without acknowledging the warning');
  await confirm.locator('label', { hasText: 'I have reviewed the' }).locator('input').check();
  await shot('remediation-approve-dialog');
  await confirm.getByRole('button', { name: 'Approve', exact: true }).click();
  await page.getByText('Approved by E2E Operator').waitFor({ timeout: 15_000 });

  // The operator applies the fix on the target...
  fixApplied = true;
  // ...and records it; VISTA re-scans to verify.
  await page.getByRole('button', { name: /applied this fix/ }).click();
  const applied = page.getByRole('dialog');
  await applied.getByLabel('Type APPLIED to confirm').fill('APPLIED');
  await applied.getByRole('button', { name: 'Confirm and verify' }).click();
  // First see it recorded as applied, then wait for the re-test's verdict.
  await waitFor(async () => (await api('GET', `/api/findings/${ctoId}/remediation`)).data.outcome !== 'approved', 30_000, 500);
  const plan = await waitFor(async () => {
    const r = (await api('GET', `/api/findings/${ctoId}/remediation`)).data;
    return ['applied', 'verifying'].includes(r.outcome) ? null : r;
  }, SCAN_TIMEOUT_MS, 4000);
  results.remediation = { outcome: plan.outcome, approved_by: plan.approved_by, applied_by: plan.applied_by, modified_by: plan.modified_by, warnings: plan.validation?.warnings?.length };
  log(`remediation outcome: ${plan.outcome}`);
  // The open plan view must catch up by itself (no manual refresh).
  if (plan.outcome === 'verified') await page.getByText('No longer detected').first().waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  await shot('remediation-verified');
  if (plan.outcome !== 'verified') throw new Error(`expected verified after the fix was applied, got ${plan.outcome}`);
  if (!plan.original_plan || plan.plan.title === plan.original_plan.title) throw new Error('the AI original was not kept');
});

await step('attack surface', async () => {
  await go('#/attack-surface');
  await page.waitForTimeout(1500);
  await shot('attack-surface');
  await audit('attack-surface');
  await page.getByRole('button', { name: /^host: / }).first().click();
  await shot('attack-surface-inspector');
});

await step('reports: generate PDF, JSON and CSV', async () => {
  await go(`#/reports?scan=${scanId}`);
  for (const fmt of ['pdf', 'json', 'csv']) {
    const r = await api('POST', `/api/scans/${scanId}/report?format=${fmt}`);
    if (!r.ok) throw new Error(`${fmt}: ${r.error}`);
  }
  await page.getByRole('button', { name: 'Generate PDF' }).click();
  await page.getByRole('button', { name: /Save PDF/ }).waitFor({ timeout: 30_000 });
  await shot('reports');
  await audit('reports');
  // What the generated files actually contain.
  const dir = path.join(HOME, 'reports');
  const pdf = fs.readFileSync(path.join(dir, `vista-report-${scanId}.pdf`));
  if (pdf.subarray(0, 4).toString() !== '%PDF') throw new Error('PDF is not a PDF');
  const csv = fs.readFileSync(path.join(dir, `vista-report-${scanId}.csv`), 'utf8');
  if (!csv.startsWith('id,title,scanner,severity,cvss_score')) throw new Error('unexpected CSV header');
  const json = JSON.parse(fs.readFileSync(path.join(dir, `vista-report-${scanId}.json`), 'utf8'));
  const cto = json.findings.find((f) => f.id === ctoId);
  const checks = {
    executive_summary: /not AI/.test(json.executive_summary?.source ?? ''),
    scanners: ['nuclei', 'nmap', 'zap'].every((s) => json.scanners.some((x) => x.scanner === s && x.status === 'completed')),
    ai_labelled: Boolean(cto?.ai_analysis?.source?.includes(STUB_MODEL)),
    ai_cvss_kept_apart: cto?.cvss === null && cto?.ai_proposed_cvss?.score === 4.3,
    remediation: cto?.remediation?.status === 'verified' && /human-approved/.test(cto?.remediation?.source ?? ''),
    verification: cto?.verification === 'FIXED',
    timeline: ['approved', 'applied', 'fixed'].every((a) => json.timeline.some((e) => e.action === a)),
  };
  results.report = checks;
  const failedChecks = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  if (failedChecks.length) throw new Error(`report content checks failed: ${failedChecks.join(', ')}`);
});

await step('scans: schedule a scan, run it now, pause and remove it', async () => {
  await go('#/scans?view=history&new=1&mode=schedule');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('heading', { name: 'Schedule a scan' }).waitFor({ timeout: 10_000 });
  await dialog.getByLabel('URL (optional)').fill(TARGET);
  for (const name of ['Nuclei', 'Nikto', 'OWASP ZAP']) {
    const box = dialog.locator('label', { hasText: name }).locator('input[type=checkbox]');
    if ((await box.count()) && (await box.isChecked())) await box.uncheck();
  }
  await dialog.getByLabel('Schedule name').fill('E2E nightly');
  await dialog.getByLabel('Repeat').selectOption('daily');
  await dialog.locator('label', { hasText: 'I confirm I have permission' }).locator('input').check();
  // The page behind it changes and reloads its lists: what was typed must stay.
  await page.evaluate(() => (window.location.hash = '#/scans?new=1&mode=schedule'));
  await page.waitForTimeout(2_500);
  const kept = [await dialog.getByLabel('Schedule name').inputValue(), await dialog.getByLabel('Repeat').inputValue()];
  if (kept.join() !== 'E2E nightly,daily') throw new Error(`the form was cleared while open: ${kept}`);
  await shot('schedule-dialog');
  await audit('schedule-dialog');
  await dialog.getByRole('button', { name: 'Schedule scan' }).click();
  await dialog.waitFor({ state: 'hidden', timeout: 15_000 });
  const list = (await api('GET', '/api/scans/schedules')).data;
  const made = list.schedules.find((s) => s.name === 'E2E nightly');
  if (!made) throw new Error('the schedule was not created');
  if (made.scanners.join(',') !== 'nmap' || made.target !== TARGET || !made.confirmed_by) throw new Error(`unexpected schedule ${JSON.stringify(made)}`);
  await page.getByRole('button', { name: 'Run E2E nightly now' }).click();
  const started = await waitFor(async () => {
    const s = (await api('GET', '/api/scans/schedules')).data.schedules.find((x) => x.id === made.id);
    return s?.last_status ? s : null;
  }, 20_000, 500);
  if (started.last_status !== 'started') throw new Error(`run now: ${started.last_status} ${started.last_detail}`);
  const scan = await waitFor(async () => {
    const s = (await api('GET', `/api/scans/${started.last_scan_id}`)).data;
    return s && !['pending', 'running'].includes(s.status) ? s : null;
  }, SCAN_TIMEOUT_MS, 3000);
  if (scan.schedule?.name !== 'E2E nightly' || !scan.confirmed_by?.startsWith('schedule “E2E nightly”')) throw new Error(`scan not tied to its schedule: ${JSON.stringify(scan.schedule)} ${scan.confirmed_by}`);
  results.scheduledScan = { status: scan.status, scanners: scan.scanners, confirmed_by: scan.confirmed_by };
  await go('#/scans?view=history');
  await page.waitForTimeout(1500);
  await shot('scan-schedules');
  await audit('scan-schedules');
  await page.getByRole('button', { name: 'Pause E2E nightly' }).click();
  await waitFor(async () => (await api('GET', '/api/scans/schedules')).data.schedules.find((x) => x.id === made.id)?.enabled === false, 10_000, 500);
  const removed = await api('DELETE', `/api/scans/schedules/${made.id}`, { actor: 'E2E Operator' });
  if (!removed.ok) throw new Error(`remove: ${removed.status} ${removed.error}`);
  log(`scheduled scan ${scan.id} ${scan.status}; schedule paused and removed`);
});

await step('activity timeline', async () => {
  await go('#/activity');
  await page.waitForTimeout(1000);
  await shot('activity');
  await audit('activity');
});

await step('tools: ZAP diagnostics', async () => {
  await go('#/tools');
  await page.waitForTimeout(1500);
  const zapCard = page.locator('.card', { hasText: 'OWASP ZAP web application scan' });
  await zapCard.getByRole('button', { name: 'Run diagnostics' }).click();
  await zapCard.getByText(/Diagnostics (passed|failed)/).waitFor({ timeout: 120_000 });
  await shot('tools');
  await audit('tools');
});

await step('settings: scanners', async () => {
  await go('#/settings/scanners');
  await page.waitForTimeout(800);
  await shot('settings-scanners');
  await audit('settings-scanners');
});

await step('responsive: laptop and phone widths', async () => {
  const resize = (w, h) =>
    app.evaluate(({ BrowserWindow }, [ww, hh]) => {
      const win = BrowserWindow.getAllWindows()[0];
      win.unmaximize();
      win.setMinimumSize(320, 480);
      win.setSize(ww, hh);
    }, [w, h]);
  for (const [w, h, name] of [
    [1024, 700, 'laptop'],
    [390, 844, 'phone'],
  ]) {
    await resize(w, h);
    await page.waitForTimeout(600);
    for (const [route, label] of [
      ['#/dashboard', 'dashboard'],
      ['#/vulnerabilities', 'vulnerabilities'],
      [`#/scans/${scanId}`, 'scan'],
    ]) {
      await go(route);
      await page.waitForTimeout(600);
      await shot(`${name}-${label}`);
      await audit(`${name}-${label}`);
    }
  }
  await resize(1440, 900);
});

await step('keyboard: skip link and command palette', async () => {
  await go('#/dashboard');
  await page.keyboard.press('Control+K');
  await page.getByPlaceholder('Search pages, findings and scans').fill('csp');
  await page.waitForTimeout(400);
  await shot('command-palette');
  await page.keyboard.press('Escape');
});

await step('security: no key leak, no server errors, model calls local only', async () => {
  const html = await page.content();
  const aiConfig = JSON.stringify((await api('GET', '/api/ai/config')).data);
  const logLines = (await api('GET', '/api/system/logs?lines=1000')).data.lines;
  const leaks = { page: html.includes(STUB_KEY), aiConfig: aiConfig.includes(STUB_KEY), log: logLines.some((l) => l.includes(STUB_KEY)) };
  // 503 is the designed "AI unavailable" answer of the AI endpoints; any other 5xx is a fault.
  const aiPath = /(\/analysis|\/remediation|\/api\/ai\/)/;
  const serverErrors = logLines.filter((l) => /" 5\d\d /.test(l) && !(/" 503 /.test(l) && aiPath.test(l)));
  // The no-network step makes the provider fail once, on purpose: 502 is the right answer to that one request.
  const planned = serverErrors.findIndex((l) => l.includes(`/api/findings/${ctoId}/analysis`) && /" 502 /.test(l));
  if (planned >= 0) serverErrors.splice(planned, 1);
  const tracebacks = logLines.filter((l) => /Traceback|ERROR/.test(l));
  results.security = { leaks, serverErrors: serverErrors.length, errorLines: tracebacks.slice(0, 10), aiCalls: aiCalls.length };
  if (Object.values(leaks).some(Boolean)) throw new Error(`key leaked: ${JSON.stringify(leaks)}`);
  if (serverErrors.length) throw new Error(`server errors: ${serverErrors.slice(0, 3).join(' | ')}`);
  if (!aiCalls.every((c) => c.auth)) throw new Error('a model call lacked the configured key');
});

await app.close();
server.close();
stub.close();

if (PACKAGED) {
  // Clean shutdown: the bundled backend (and any scanner it ran) must not outlive the app.
  await new Promise((r) => setTimeout(r, 3000));
  const { execSync } = await import('node:child_process');
  // Only this build's own: an installed VISTA may be open at the same time.
  const list = execSync('powershell -NoProfile -Command "Get-Process vista-backend -ErrorAction SilentlyContinue | ForEach-Object Path; exit 0"', { encoding: 'utf8' });
  const folder = path.resolve(path.dirname(process.env.E2E_EXECUTABLE)).toLowerCase();
  const left = list.split(/\r?\n/).filter((l) => l.trim().toLowerCase().startsWith(folder)).join('\n');
  const alive = Boolean(left);
  results.steps.push({ name: 'clean shutdown: no backend process left', ok: !alive, ms: 0, error: alive ? left.trim() : undefined });
  log(`${alive ? '✗' : '✓'} clean shutdown: no backend process left`);
}
// Keep the backend's own log when something failed: the temporary home is deleted next.
if (results.steps.some((s) => !s.ok)) {
  try {
    fs.copyFileSync(path.join(HOME, 'logs', 'backend.log'), path.join(OUT, 'backend.log'));
  } catch {
    /* no backend log */
  }
}
fs.rmSync(HOME, { recursive: true, force: true });

const failed = results.steps.filter((s) => !s.ok);
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(results, null, 2));
log(`${results.steps.length - failed.length}/${results.steps.length} steps passed · ${results.consoleErrors.length} console errors · ${results.pageErrors.length} page errors · ${results.a11y.length} pages with unnamed controls · ${results.overflow.length} overflow · ${(results.pollErrors ?? []).length} failed scan polls`);
process.exit(failed.length || results.pageErrors.length ? 1 : 0);
