import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { all, hiddenPages, pairs } from './pages';
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8'), site = JSON.parse(readFileSync('src/data/site.json', 'utf8'));
/** Collects anything the browser complains about: script errors, blocked resources, failed requests. */
const watch = (page: Page) => { const bad: string[] = []; page.on('pageerror', e => bad.push(`error: ${e.message}`)); page.on('console', m => { if (['error', 'warning'].includes(m.type())) bad.push(`${m.type()}: ${m.text()}`); }); page.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); }); return bad; };
const through = (page: Page) => page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } });

test.describe('every page', () => { for (const path of all) test(path, async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1366, height: 800 } })).newPage(), bad = watch(page), ar = path.startsWith('/ar');
  expect((await page.goto(path))!.status()).toBe(200); await through(page);
  await expect(page.locator('html')).toHaveAttribute('lang', ar ? 'ar' : 'en'); await expect(page.locator('html')).toHaveAttribute('dir', ar ? 'rtl' : 'ltr');
  await expect(page.locator('h1')).toHaveCount(1);
  const seen = await page.evaluate(() => ({ title: document.title, desc: document.querySelector<HTMLMetaElement>('meta[name=description]')?.content ?? '', canon: document.querySelector<HTMLLinkElement>('link[rel=canonical]')?.href, robots: document.querySelector<HTMLMetaElement>('meta[name=robots]')?.content, alts: [...document.querySelectorAll<HTMLLinkElement>('link[hreflang]')].map(l => [l.hreflang, new URL(l.href).pathname]), ld: document.querySelector('script[type="application/ld+json"]')?.textContent, levels: [...document.querySelectorAll('main :is(h1,h2,h3,h4)')].map(h => +h.tagName[1]), noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length, broken: [...document.images].filter(i => i.complete && !i.naturalWidth && i.currentSrc).map(i => i.currentSrc) }));
  expect(seen.title.length, seen.title).toBeGreaterThan(9); expect(seen.title.length, seen.title).toBeLessThanOrEqual(85); expect(seen.desc.length, seen.desc).toBeGreaterThan(45); expect(seen.desc.length, seen.desc).toBeLessThanOrEqual(190);
  expect(seen.canon).toBe(site.url + path); expect(seen.robots).toContain(site.indexable && !hiddenPages.some(s => path.endsWith(s)) ? 'index, follow' : 'noindex');
  const pair = pairs.find(p => p.includes(path))!; expect(seen.alts).toEqual([['en', pair[0]], ['ar', pair[1]], ['x-default', pair[0]]]);
  expect(JSON.parse(seen.ld!)['@graph'].map((n: any) => n['@type'])).toContain('WebPage'); expect(seen.noAlt).toBe(0); expect(seen.broken).toEqual([]);
  seen.levels.reduce((a, b) => { expect(b - a, `heading jumps from h${a} to h${b}`).toBeLessThanOrEqual(1); return b; }, 1);
  await page.evaluate(axe); const found = await page.evaluate(() => (window as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }).then((r: any) => r.violations.map((v: any) => `${v.id}: ${v.nodes.slice(0, 3).map((n: any) => n.target).join(' | ')}`)));
  expect(found).toEqual([]); expect(bad).toEqual([]);
}); });

test('no sideways scrolling at any common width', async ({ browser }) => { test.setTimeout(600_000);
  for (const width of [1920, 1600, 1440, 1366, 1024, 768, 430, 390, 375, 360]) { const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width, height: width > 800 ? 900 : 800 } })).newPage();
    for (const path of all) { await page.goto(path); expect.soft(await page.evaluate(() => { const w = document.documentElement.clientWidth; return document.documentElement.scrollWidth > w + 1 || [...document.querySelectorAll('main h1, main h2, main p, main a.btn, main li')].filter(e => { const r = e.getBoundingClientRect(); if (!r.width || (r.left >= -1 && r.right <= w + 1)) return false; for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX) && p !== document.body) return false; return true; }).length > 0; }), `${path} at ${width}`).toBe(false); }
    await page.context().close(); } });

test('animations never widen the page', async ({ browser }) => { test.setTimeout(300_000);
  for (const width of [1366, 390]) for (const path of ['/', '/logistics', '/travel', '/about', '/ar', '/ar/logistics', '/ar/travel']) { const page = await (await browser.newContext({ viewport: { width, height: 800 } })).newPage(); await page.goto(path); await page.mouse.click(5, 400); await page.waitForTimeout(1500); expect.soft(await page.evaluate(() => { const d = document.documentElement; return [d.scrollWidth - d.clientWidth, scrollX]; }), `${path} at ${width}`).toEqual([0, 0]); await through(page); expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} at ${width} after scrolling`).toBe(0); await page.context().close(); } });

test('ship and trailer move, and never pass under a place name', async ({ browser }) => { test.setTimeout(200_000);
  for (const path of ['/', '/ar']) for (const width of [1440, 1024, 390]) { const page = await (await browser.newContext({ viewport: { width, height: 844 } })).newPage(); await page.goto(path); await page.waitForTimeout(300); await page.mouse.click(5, 800); await page.waitForSelector('.net.live', { timeout: 15_000 });
    const spot = () => page.$$eval('[data-ride]', v => v.map(e => (e as HTMLElement).style.transform)); const before = await spot(); const hits = new Set<string>();
    for (let i = 0; i < 16; i++) { (await page.evaluate(() => { const R = (e: Element) => e.getBoundingClientRect(), out: string[] = []; document.querySelectorAll('[data-ride]').forEach(v => { if (Number(getComputedStyle(v).opacity) < .1) return; const r = R(v), l = r.left + r.width * .2, q = r.right - r.width * .2, t = r.top + r.height * .27, b = r.bottom - r.height * .25; document.querySelectorAll('.net-name').forEach(n => { const m = R(n); if (l < m.right && q > m.left && t < m.bottom && b > m.top) out.push(`${v.className} over ${n.textContent}`); }); }); return out; })).forEach(x => hits.add(x)); await page.waitForTimeout(500); }
    expect.soft([...hits], `${path} ${width}`).toEqual([]); expect((await spot()).every((s, i) => s !== before[i])).toBe(true); await page.context().close(); } });

test('titles and descriptions are unique', async ({ request }) => { const seen = new Map<string, string>(); for (const path of all) { const h = await (await request.get(path)).text(); for (const re of [/<title>([^<]+)/, /<meta name="description" content="([^"]+)/]) { const v = re.exec(h)![1]; expect(seen.get(v), `${path} repeats "${v}"`).toBeUndefined(); seen.set(v, path); } } });

test('every internal link and anchor works', async ({ request }) => { test.setTimeout(120_000); const pages = new Map<string, string>(), html = async (p: string) => { if (!pages.has(p)) { const r = await request.get(p, { maxRedirects: 0 }); expect(r.status(), p).toBe(200); pages.set(p, await r.text()); } return pages.get(p)!; };
  for (const path of all) for (const [, href] of (await html(path)).matchAll(/href="(\/[^"]*)"/g)) { const u = new URL(href.replaceAll('&amp;', '&'), 'http://x'); if (/^\/(assets|_astro)\//.test(u.pathname)) { expect((await request.head(u.pathname)).status(), href).toBe(200); continue; } const h = await html(u.pathname); if (u.hash) expect(h.includes(`id="${u.hash.slice(1)}"`), `${path} -> ${href}`).toBe(true); if (path.startsWith('/ar') && !/hreflang="en"/.test(href)) expect(u.pathname.startsWith('/ar') || pairs.some(p => p[0] === u.pathname && p[1] === path), `${path} links to English ${href}`).toBe(true); } });

test('only the approved phone numbers and addresses appear', async ({ request }) => { for (const path of all) { const h = await (await request.get(path)).text(); expect(h).not.toContain('tel:+966502260256'); expect(h).not.toContain('wa.me/966583671739'); for (const [, n] of h.matchAll(/(?:tel:|wa\.me\/)\+?(\d+)/g)) expect(['966583671739', '966502260256', '966593567526', '966543457665']).toContain(n); for (const [, m] of h.matchAll(/mailto:([^"?]+)/g)) expect(['info@airzonelogistics.net', 'Ticketing@airzonetravel.net']).toContain(m); expect(h).not.toMatch(/0583671739|058 367|carnet|exhibition cargo|24\/7/i); } });

test('sitemap, robots, redirects and 404', async ({ request }) => {
  const map = await (await request.get('/sitemap.xml')).text(), locs = [...map.matchAll(/<loc>([^<]+)/g)].map(m => m[1].replace(site.url, '') || '/'); expect(new Set(locs).size).toBe(locs.length);
  for (const l of locs) { expect(all).toContain(l); expect(hiddenPages.some(s => l.endsWith(s))).toBe(false); } expect(locs.length).toBe(all.length - hiddenPages.length * 2 - 2);
  const robots = await (await request.get('/robots.txt')).text(); expect(robots).toContain(`Sitemap: ${site.url}/sitemap.xml`); expect(robots).not.toMatch(/Disallow: \/\s*$/m);
  const conf = JSON.parse(readFileSync('vercel.json', 'utf8')); for (const r of conf.redirects) { expect(all, r.source).toContain(r.destination); expect(all).not.toContain(r.source); expect((await request.get(r.source, { maxRedirects: 0 })).status()).toBe(307); }
  const lost = await request.get('/no-such-page'); expect(lost.status()).toBe(404); expect(await lost.text()).toContain('العربية'); });

test('security headers are sent and nothing is blocked by them', async ({ page, request }) => { const h = (await request.get('/')).headers();
  expect(h['content-security-policy']).toContain("object-src 'none'"); expect(h['content-security-policy']).not.toMatch(/script-src[^;]*unsafe/); expect(h['strict-transport-security']).toBeTruthy(); expect(h['x-content-type-options']).toBe('nosniff'); expect(h['x-frame-options']).toBe('SAMEORIGIN'); expect(h['referrer-policy']).toBeTruthy(); expect(h['permissions-policy']).toContain('camera=()');
  const bad = watch(page); for (const p of ['/', '/ar', '/logistics', '/travel']) { await page.goto(p); await page.waitForTimeout(6500); await through(page); } expect(bad).toEqual([]); });
