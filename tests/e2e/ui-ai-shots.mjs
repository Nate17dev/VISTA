// Visual QA for the AI Analysis views (design/references 10 and 11) with a real
// stored analysis. The demo workspace holds no AI output, so this seeds a
// throwaway live VISTA_HOME (tests/e2e/seed_ai_qa.py) with one finding and one
// analysis - the analysis passes the backend's own schema parser first - and a
// local stand-in model answers if Re-run is pressed. Screenshots:
// test-results/ui/10-...-stub.png, 11-...-stub.png (+ side-by-side in
// test-results/ui/diff). Run with the Vite dev server on :5273.
import { _electron as electron } from 'playwright-core';
import electronPath from 'electron';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'test-results', 'ui');
const DIFF = path.join(OUT, 'diff');
fs.mkdirSync(DIFF, { recursive: true });
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vista-uiai-'));
const PORT = 8099;
const AI_PORT = 8097;
const STUB_KEY = 'ui-qa-local-stub-key-not-a-secret';
const STUB_MODEL = 'qa/local-stub';

const target = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html', Server: 'VistaQA/1.0' });
  res.end('<html><head><title>VISTA QA target</title></head><body><h1>QA</h1><form action="/login"><input name="u"></form></body></html>');
});
await new Promise((r) => target.listen(PORT, '127.0.0.1', r));

// Illustrative model answer, shaped like the analysis schema. It is stub output for layout QA only.
const ANALYSIS = {
  summary: 'The web server on this host answers an unauthenticated request and discloses details the scanner matched. An attacker who can reach the port can use those details to pick a working exploit.',
  technical_detail: 'The response headers reveal the server software and the page accepts input without any hardening headers.',
  impact: 'Information disclosure that narrows an attacker’s search; combined with a known flaw it could lead to code execution.',
  likelihood: 'medium',
  attack_scenario:
    'An attacker sends a crafted request to the exposed web port. The server reflects its software version in the response headers. The attacker matches the version against public exploits and runs one against the service. From the compromised service they read files reachable by its account.',
  affected_component: 'HTTP service on the scanned port',
  cvss_vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:L/A:L',
  cvss_rationale: 'Network reachable without authentication; impact mostly on confidentiality.',
  confidence: 'medium',
  false_positive_indicators: 'None seen in the evidence.',
  references: ['https://owasp.org/www-project-secure-headers/'],
  evidence_facts: ['Server header discloses VistaQA/1.0', 'The page answered on tcp/8099 without authentication', 'No Content-Security-Policy header was returned'],
  evidence_conclusive: false,
  risk_context: 'Lab target on loopback.',
  recommended_mitigation: 'Remove the version from the Server header and add standard hardening headers, then re-scan to verify.',
  verification_steps: ['Request the page and check the Server header.', 'Re-run the scan.'],
  limitations: 'No exploit was run and no credentials were tested. Steps 3–4 are inferences, not confirmed compromise.',
};
const stub = createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    setTimeout(() => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: STUB_MODEL, choices: [{ message: { role: 'assistant', content: JSON.stringify(ANALYSIS) } }] }));
    }, 1200);
  });
});
await new Promise((r) => stub.listen(AI_PORT, '127.0.0.1', r));

// Seed one finding and its analysis (validated by the backend's own schema) before the app starts.
const seeded = spawnSync(path.join(ROOT, 'backend', '.venv', 'Scripts', 'python.exe'), [path.join(ROOT, 'tests', 'e2e', 'seed_ai_qa.py'), JSON.stringify(ANALYSIS), STUB_MODEL], {
  env: { ...process.env, VISTA_HOME: HOME },
  encoding: 'utf-8',
});
if (seeded.status !== 0) throw new Error(`seed failed: ${seeded.stderr || seeded.stdout}`);
const findingId = /seeded (\S+)/.exec(seeded.stdout)?.[1];
console.log('seeded', findingId);

const app = await electron.launch({
  executablePath: electronPath,
  args: ['.'],
  cwd: ROOT,
  env: { ...process.env, VISTA_HOME: HOME, VISTA_USER_DATA: path.join(HOME, 'p'), VISTA_DEV_SERVER: 'http://localhost:5273', NVIDIA_API_KEY: STUB_KEY },
});
const page = await app.firstWindow();
page.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setContentSize(1600, 1000));
// UI_PHONE=1: phone width, full-page shots and an overflow check instead of the reference diff
const PHONE = process.env.UI_PHONE === '1';
await page.setViewportSize(PHONE ? { width: 375, height: 812 } : { width: 1600, height: 1000 });
const api = (m, p, b) => page.evaluate(([mm, pp, bb]) => window.vista.backend.request(mm, pp, bb), [m, p, b]);
for (let i = 0; i < 60; i++) {
  if ((await page.evaluate(() => window.vista?.backend.status?.().then((s) => s.state))) === 'ready') break;
  await page.waitForTimeout(1000);
}
await page.getByPlaceholder('e.g. Priya Raman').waitFor({ timeout: 40_000 });
await page.getByPlaceholder('e.g. Priya Raman').fill('Analyst'); // not "Neo": that name opens the demo workspace
await page.getByRole('button', { name: 'Enter command center' }).click();
// UI_THEME=light shoots the light theme (files get a -light suffix)
const THEME = process.env.UI_THEME === 'light' ? 'light' : 'dark';
await page.waitForTimeout(1500);
await page.evaluate((t) => window.vista?.prefs.set({ theme: t }), THEME);
if ((await page.evaluate(() => document.documentElement.dataset.theme)) !== THEME) {
  await page.getByRole('button', { name: `Switch to ${THEME} theme` }).click();
}

const f = { id: findingId };

const shots = [
  [`#/analyst/${f.id}`, '10-ai-analysis-attack-scenario-stub', '10-ai-analysis-attack-scenario'],
  [`#/analyst/${f.id}?view=stack`, '11-ai-analysis-reasoning-stack-stub', '11-ai-analysis-reasoning-stack'],
];
for (const [hash, name, ref] of shots) {
  await page.evaluate((h) => (window.location.hash = h), hash);
  // wait for the view itself, then for its entrance animation
  await page.locator('section[aria-label="Reasoning stack"], section[aria-label="Attack scenario"]').first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(2000);
  if (PHONE) {
    // the page scrolls inside <main>, so check every scroller, not just the document
    const width = await page.evaluate(() => [
      Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('main, main *')].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowX)).map((e) => e.scrollWidth - e.clientWidth + window.innerWidth)),
      window.innerWidth,
    ]);
    const phoneFile = path.join(OUT, `${name}-phone${THEME === 'light' ? '-light' : ''}.png`);
    await page.screenshot({ path: phoneFile, fullPage: true });
    const culprit = width[0] > width[1]
      ? await page.evaluate(() => {
          const wide = [...document.querySelectorAll('main *')]
            .map((e) => ({ e, r: e.getBoundingClientRect() }))
            .filter(({ r }) => r.right > window.innerWidth + 1 && r.width > 0)
            .sort((a, b) => a.r.width - b.r.width)[0];
          return wide ? `${wide.e.tagName.toLowerCase()}.${String(wide.e.className?.baseVal ?? wide.e.className).slice(0, 90)} right=${Math.round(wide.r.right)} w=${Math.round(wide.r.width)}` : 'unknown';
        })
      : '';
    console.log('shot', name, 'phone', width[0] > width[1] ? `OVERFLOW ${width[0]}px > ${width[1]}px · ${culprit}` : 'no overflow');
    continue;
  }
  await page.mouse.move(1598, 998);
  const file = path.join(OUT, `${name}${THEME === 'light' ? '-light' : ''}.png`);
  await page.screenshot({ path: file });
  console.log('shot', name);
  const [a, b] = [fs.readFileSync(file).toString('base64'), fs.readFileSync(path.join(ROOT, 'design', 'references-1600', `${ref}.png`)).toString('base64')];
  const out = await page.evaluate(
    async ([ours, refB64, label]) => {
      const bitmap = async (s) => createImageBitmap(new Blob([Uint8Array.from(atob(s), (c) => c.charCodeAt(0))], { type: 'image/png' }));
      const [imgA, imgB] = await Promise.all([bitmap(ours), bitmap(refB64)]);
      const sbs = new OffscreenCanvas(3216, 1036);
      const s = sbs.getContext('2d');
      s.fillStyle = '#000';
      s.fillRect(0, 0, 3216, 1036);
      s.drawImage(imgB, 0, 36, 1600, 1000);
      s.drawImage(imgA, 1616, 36, 1600, 1000);
      s.fillStyle = '#fff';
      s.font = '600 20px Segoe UI';
      s.fillText(`REFERENCE · ${label}`, 12, 25);
      s.fillText('IMPLEMENTATION (live backend, local stub model)', 1628, 25);
      const blob = await sbs.convertToBlob({ type: 'image/png' });
      const buf = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return btoa(bin);
    },
    [a, b, ref],
  );
  fs.writeFileSync(path.join(DIFF, `${name}-side-by-side.png`), Buffer.from(out, 'base64'));
}
await app.close();
target.close();
stub.close();
