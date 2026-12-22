/** Rebuilds public/assets/map/{ship,truck,stack}.webp from the 3D models in render.html.  node tools/map-vehicles/render.mjs
 *  Each sheet holds the same vehicle at a run of headings (degrees on the ground, 0 = right, anticlockwise), so it turns as its road turns. */
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { writeFileSync } from 'node:fs'; import { chromium } from '@playwright/test'; import sharp from 'sharp';
const root = new URL('../../', import.meta.url), srv = createServer(async (q, r) => { try { const f = await readFile(new URL('.' + q.url, root)); r.setHeader('content-type', /js$/.test(q.url) ? 'text/javascript' : 'text/html').end(f); } catch { r.writeHead(404).end(); } }).listen(4403);
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }), p = await b.newPage(); await p.goto('http://localhost:4403/tools/map-vehicles/render.html'); await p.waitForFunction("document.title==='ready'");
const jobs = { ship: { from: 112, step: 2, n: 14, span: 15, body: 10, w: 240, h: 200, cols: 7 }, truck: { from: 0, step: 2, n: 32, span: 21, body: 16.9, w: 200, h: 150, cols: 8 }, stack: { from: 26, step: 1, n: 1, span: 9, body: 5.4, w: 200, h: 170, cols: 1 } }, meta = {};
for (const [kind, j] of Object.entries(jobs)) {
  const shots = await p.evaluate(a => window.shoot(a), { kind, headings: Array.from({ length: j.n }, (_, i) => (j.from + i * j.step) * Math.PI / 180), span: j.span, w: j.w, h: j.h });
  const tiles = await Promise.all(shots.map(async (s, i) => ({ input: await sharp(Buffer.from(s.split(',')[1], 'base64')).resize(j.w, j.h, { kernel: 'lanczos3' }).png().toBuffer(), left: i % j.cols * j.w, top: Math.floor(i / j.cols) * j.h }))), rows = Math.ceil(j.n / j.cols);
  await sharp({ create: { width: j.cols * j.w, height: rows * j.h, channels: 4, background: '#0000' } }).composite(tiles).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(new URL(`public/assets/map/${kind}.webp`, root).pathname);
  meta[kind] = { from: j.from, step: j.step, n: j.n, cols: j.cols, rows, w: j.w, h: j.h, scale: +(j.span / j.body).toFixed(4) };
}
writeFileSync(new URL('src/data/map-vehicles.json', root), JSON.stringify(meta)); await b.close(); srv.close(); console.log(meta);
