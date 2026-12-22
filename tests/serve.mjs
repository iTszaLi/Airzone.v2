/** Serves dist the way Vercel does: clean addresses, redirects, security headers and the 404 page. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
const root = join(process.cwd(), 'dist'), conf = JSON.parse(readFileSync('vercel.json', 'utf8')), port = Number(process.env.PORT ?? 4321);
const type = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname), to = conf.redirects.find(x => x.source === path);
  for (const h of conf.headers) if (new RegExp(`^${h.source}$`).test(path)) for (const { key, value } of h.headers) r.setHeader(key, value.replace('; upgrade-insecure-requests', ''));
  if (to) return r.writeHead(307, { Location: to.destination }).end();
  if (path.endsWith('.html')) return r.writeHead(308, { Location: path.replace(/(index)?\.html$/, '') || '/' }).end();
  let file = join(root, normalize(path)); if (!file.startsWith(root)) return r.writeHead(400).end();
  if (path === '/') file = join(root, 'index.html'); else if (!extname(file) || !existsSync(file)) file += '.html';
  const ok = existsSync(file) && statSync(file).isFile(); if (!ok) file = join(root, '404.html');
  const size = statSync(file).size, range = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? '');
  r.setHeader('Content-Type', type[extname(file)] ?? 'application/octet-stream');
  if (range && ok) { const a = +range[1], b = range[2] ? +range[2] : size - 1; r.writeHead(206, { 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': b - a + 1, 'Accept-Ranges': 'bytes' }); return createReadStream(file, { start: a, end: b }).pipe(r); }
  r.writeHead(ok ? 200 : 404, { 'Content-Length': size }); createReadStream(file).pipe(r);
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
