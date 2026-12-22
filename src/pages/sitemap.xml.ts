import { abs } from '../seo';
import { twin } from '../i18n';
import { servicePages } from '../data/services';
/** English and Arabic addresses, each naming the other. Pages awaiting confirmation and the photo credits are left out. */
const paths = ['/', '/logistics', ...servicePages.logistics.filter(p => !p.confirm).map(p => `/logistics/${p.slug}`), '/travel', ...servicePages.travel.filter(p => !p.confirm).map(p => `/travel/${p.slug}`), '/about', '/contact', '/privacy', '/terms'];
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${paths.flatMap(en => { const ar = twin(en, 'en'), alt = [['en', en], ['ar', ar], ['x-default', en]].map(([l, p]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(p)}"/>`).join(''); return [en, ar].map(p => `<url><loc>${abs(p)}</loc>${alt}</url>`); }).join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
