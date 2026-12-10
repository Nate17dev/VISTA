// Visual QA against the approved references in design/references-1600.
//
// Launches the desktop shell against the Vite dev server (npx vite, :5273),
// opens each requested route at 1600x1000 @1x, saves a screenshot to
// test-results/ui/<name>.png and, when a reference is named, writes a
// side-by-side image and a pixel-diff image to test-results/ui/diff/.
//
//   UI_MODE=demo|live            demo = bundled sample workspace (default)
//   UI_SHOTS="route|name|ref;…"  ref is a basename in design/references-1600 (optional)
//   UI_REDUCED=1                 emulate prefers-reduced-motion
//   UI_THEME=light|dark          colour theme (default dark); light shots get a -light suffix
//
// No new dependencies: images are composed in the renderer with OffscreenCanvas.
import { _electron as electron } from 'playwright-core';
import electronPath from 'electron';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'test-results', 'ui');
const DIFF = path.join(OUT, 'diff');
const REFS = path.join(ROOT, 'design', 'references-1600');
const MODE = process.env.UI_MODE === 'live' ? 'live' : 'demo';
const REDUCED = process.env.UI_REDUCED === '1';
const THEME = process.env.UI_THEME === 'light' ? 'light' : 'dark';
const SHOTS = (process.env.UI_SHOTS ?? 'vulnerabilities|03-vulnerabilities-priority-wheel|03-vulnerabilities-priority-wheel')
  .split(';')
  .filter(Boolean)
  .map((s) => {
    const [route, name, ref] = s.split('|');
    return { route, name, ref };
  });
const W = 1600;
const H = 1000;

fs.mkdirSync(DIFF, { recursive: true });
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vista-uiref-'));
const env = { ...process.env, VISTA_HOME: HOME, VISTA_USER_DATA: path.join(HOME, 'p'), VISTA_DEV_SERVER: 'http://localhost:5273', NVIDIA_API_KEY: '' };
// Demo mode never needs the backend: point it at a missing interpreter so the app comes up offline.
if (MODE === 'demo') env.VISTA_PYTHON = 'C:\\nope\\python.exe';

const app = await electron.launch({ executablePath: electronPath, args: ['.'], cwd: ROOT, env });
const page = await app.firstWindow();
page.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE-ERROR', m.text().slice(0, 300)));
await app.evaluate(({ BrowserWindow }, [w, h]) => BrowserWindow.getAllWindows()[0].setContentSize(w, h), [W, H]);
await page.setViewportSize({ width: W, height: H });
if (REDUCED) await page.emulateMedia({ reducedMotion: 'reduce' });

await page.getByPlaceholder('e.g. Priya Raman').waitFor({ timeout: 40_000 });
// "Neo" opens the demo workspace by itself; live shots use another name.
await page.getByPlaceholder('e.g. Priya Raman').fill(MODE === 'demo' ? 'Neo' : 'Analyst');
await page.getByRole('button', { name: 'Enter command center' }).click();
if (MODE === 'demo') {
  await page.waitForTimeout(2500);
} else {
  // Wait for the real backend to come up.
  for (let i = 0; i < 60; i++) {
    const ok = await page.evaluate(() => window.vista?.backend.status?.().then((s) => s.state === 'ready').catch(() => false));
    if (ok) break;
    await page.waitForTimeout(1000);
  }
}
await page.waitForTimeout(1500);
await page.evaluate((t) => window.vista?.prefs.set({ theme: t }), THEME);
if ((await page.evaluate(() => document.documentElement.dataset.theme)) !== THEME) {
  await page.getByRole('button', { name: `Switch to ${THEME} theme` }).click();
}
await page.waitForTimeout(600);

const results = [];
for (const shot of SHOTS) {
  await page.evaluate((route) => { window.location.hash = `#/${route}`; }, shot.route);
  await page.waitForTimeout(REDUCED ? 1500 : 3000);
  await page.mouse.move(W - 2, H - 2);
  const file = path.join(OUT, `${shot.name}${MODE === 'live' ? '-live' : ''}${REDUCED ? '-reduced' : ''}${THEME === 'light' ? '-light' : ''}.png`);
  await page.screenshot({ path: file });
  console.log('shot', shot.route, '->', path.relative(ROOT, file));
  if (!shot.ref || MODE === 'live' || REDUCED) continue;
  const refFile = path.join(REFS, `${shot.ref}.png`);
  const [ours, ref] = [fs.readFileSync(file).toString('base64'), fs.readFileSync(refFile).toString('base64')];
  const out = await page.evaluate(
    async ([a, b, label]) => {
      const bitmap = async (b64) => createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
      const [imgA, imgB] = await Promise.all([bitmap(a), bitmap(b)]);
      const w = 1600, h = 1000;
      const read = (img) => {
        const c = new OffscreenCanvas(w, h);
        const x = c.getContext('2d');
        x.drawImage(img, 0, 0, w, h);
        return x.getImageData(0, 0, w, h);
      };
      const da = read(imgA), db = read(imgB);
      const diff = new ImageData(w, h);
      let differing = 0;
      for (let i = 0; i < da.data.length; i += 4) {
        const d = (Math.abs(da.data[i] - db.data[i]) + Math.abs(da.data[i + 1] - db.data[i + 1]) + Math.abs(da.data[i + 2] - db.data[i + 2])) / 3;
        if (d > 32) differing++;
        const v = Math.min(255, d * 3);
        diff.data[i] = v; diff.data[i + 1] = v * 0.25; diff.data[i + 2] = 255 - v > 200 ? 30 : 0; diff.data[i + 3] = 255;
        // ghost of the reference underneath so positions can be read
        const g = (db.data[i] + db.data[i + 1] + db.data[i + 2]) / 12;
        diff.data[i + 1] = Math.min(255, diff.data[i + 1] + g); diff.data[i + 2] = Math.min(255, diff.data[i + 2] + g);
      }
      const sbs = new OffscreenCanvas(w * 2 + 16, h + 36);
      const s = sbs.getContext('2d');
      s.fillStyle = '#000'; s.fillRect(0, 0, sbs.width, sbs.height);
      s.drawImage(imgB, 0, 36, w, h);
      s.drawImage(imgA, w + 16, 36, w, h);
      s.fillStyle = '#fff'; s.font = '600 20px Segoe UI';
      s.fillText(`REFERENCE · ${label}`, 12, 25);
      s.fillText('IMPLEMENTATION (demo workspace)', w + 28, 25);
      const dc = new OffscreenCanvas(w, h);
      dc.getContext('2d').putImageData(diff, 0, 0);
      const toB64 = async (c) => {
        const blob = await c.convertToBlob({ type: 'image/png' });
        const buf = new Uint8Array(await blob.arrayBuffer());
        let bin = '';
        for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
        return btoa(bin);
      };
      return { sbs: await toB64(sbs), diff: await toB64(dc), pct: (differing / (w * h)) * 100 };
    },
    [ours, ref, shot.ref],
  );
  fs.writeFileSync(path.join(DIFF, `${shot.name}-side-by-side.png`), Buffer.from(out.sbs, 'base64'));
  fs.writeFileSync(path.join(DIFF, `${shot.name}-diff.png`), Buffer.from(out.diff, 'base64'));
  results.push({ name: shot.name, differingPixelsPct: Number(out.pct.toFixed(2)) });
  console.log('diff', shot.name, `${out.pct.toFixed(2)}% of pixels differ by >32/255`);
}
if (results.length) fs.writeFileSync(path.join(DIFF, `summary-${Date.now()}.json`), JSON.stringify(results, null, 2));
await app.close();
