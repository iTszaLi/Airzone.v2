/** Writes vercel.json: security headers, caching, and redirects from the current website's addresses. Run after changing the inline script in Base.astro. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
const csp = ["default-src 'self'", `script-src 'self' ${[...new Set(inline)].join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", "media-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'", 'upgrade-insecure-requests'].join('; ');
// Addresses on the current website that this design does not have. Temporary (307) until the owner approves the switch.
const map = {
  '/logistics/transportation': '/logistics/gcc-transportation', '/logistics/freight-forwarding': '/logistics/sea-freight', '/logistics/import-export': '/logistics/customs-clearance', '/logistics/industries': '/logistics', '/logistics/request-quote': '/logistics', '/logistics/ata-carnet': '/logistics/customs-clearance', '/logistics/exhibition-event-logistics': '/logistics',
  '/logistics/warehousing-riyadh': '/logistics/warehousing', '/logistics/warehousing-dammam': '/logistics/warehousing', '/logistics/warehousing-jeddah': '/logistics/warehousing', '/logistics/warehousing-jubail': '/logistics/warehousing',
  '/travel/hotels': '/travel/flights', '/travel/international-tours': '/travel/holiday-packages', '/travel/domestic-tours': '/travel/holiday-packages', '/travel/airport-transfers': '/travel', '/travel/enquiry': '/travel', '/destinations': '/travel', '/locations': '/contact', '/track': '/logistics',
};
const redirects = Object.entries(map).flatMap(([source, destination]) => [{ source, destination, permanent: false }, { source: `/ar${source}`, destination: `/ar${destination}`, permanent: false }]);
const long = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
writeFileSync('vercel.json', JSON.stringify({ $schema: 'https://openapi.vercel.sh/vercel.json', cleanUrls: true, trailingSlash: false, redirects, headers: [
  { source: '/(.*)', headers: [
    { key: 'Content-Security-Policy', value: csp }, { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' }, { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' } ] },
  { source: '/_astro/(.*)', headers: long }, { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] } ] }, null, 2) + '\n');
console.log(inline.length, 'inline script hash(es)');
