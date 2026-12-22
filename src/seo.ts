/** Search metadata: one place for addresses, language pairs and structured data. Everything stated here is also visible on the pages. */
import site from './data/site.json';
import { logistics as l, travel as t } from './data/contacts';
import { pair, twin, type Lang } from './i18n';
export { site };
export const abs = (path: string) => site.url + (path === '/' ? '/' : path);
export type Crumb = { name: string; path: string };
const id = (k: string) => `${site.url}/#${k}`;
export const org = { logistics: { '@id': id('logistics') }, travel: { '@id': id('travel') } };
export const graph = (o: { lang: Lang; path: string; title: string; description: string; crumbs?: Crumb[]; extra?: object[] }) => {
  const T = pair(o.lang), gulf = ['Saudi Arabia', 'United Arab Emirates', 'Kuwait', 'Qatar', 'Bahrain', 'Oman'];
  const phone = (telephone: string, email: string, contactType: string) => ({ '@type': 'ContactPoint', telephone, email, contactType, availableLanguage: ['en', 'ar'] });
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': id('group'), name: 'Airzone Group', alternateName: 'مجموعة إيرزون', url: abs('/'), logo: abs('/assets/brand/airzone-group-logo-transparent-480.png'), description: 'Saudi business group with two companies: Airzone Logistics and Airzone Travel & Tourism.', subOrganization: [org.logistics, org.travel] },
    { '@type': 'Organization', '@id': id('logistics'), name: 'Airzone Logistics', alternateName: ['Airzone Logistics Services Est', 'إيرزون للخدمات اللوجستية'], url: abs('/logistics'), logo: abs('/assets/brand/airzone-logistics-square-640.png'), parentOrganization: { '@id': id('group') }, areaServed: gulf.map(name => ({ '@type': 'Country', name })), contactPoint: phone(l.phone.href.slice(4), l.email, 'sales') },
    { '@type': 'TravelAgency', '@id': id('travel'), name: 'Airzone Travel & Tourism', alternateName: 'إيرزون للسفر والسياحة', url: abs('/travel'), logo: abs('/assets/brand/airzone-travel-logo-640.webp'), image: abs('/assets/brand/social-share-v2.png'), parentOrganization: { '@id': id('group') }, telephone: t.phone.href.slice(4), email: t.email, address: { '@type': 'PostalAddress', streetAddress: 'Prince Fahad Bin Ibrahim Al Saud, Al Malaz', addressLocality: 'Riyadh', postalCode: '12642', addressCountry: 'SA' }, contactPoint: phone(t.phone.href.slice(4), t.email, 'reservations') },
    { '@type': 'WebSite', '@id': id('website'), url: abs('/'), name: 'Airzone Group', inLanguage: ['en', 'ar'], publisher: { '@id': id('group') } },
    { '@type': 'WebPage', '@id': `${abs(o.path)}#page`, url: abs(o.path), name: o.title, description: o.description, inLanguage: o.lang, isPartOf: { '@id': id('website') }, about: { '@id': id('group') }, ...(o.crumbs ? { breadcrumb: { '@id': `${abs(o.path)}#crumbs` } } : {}) },
    ...(o.crumbs ? [{ '@type': 'BreadcrumbList', '@id': `${abs(o.path)}#crumbs`, itemListElement: [{ name: T('Home', 'الرئيسية'), path: o.lang === 'ar' ? '/ar' : '/' }, ...o.crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })) }] : []),
    ...(o.extra ?? []),
  ] };
};
export const clean = (pathname: string) => pathname.replace(/\.html$/, '').replace(/\/(index)?$/, '') || '/';
export const both = (pathname: string, lang: Lang) => { const here = clean(pathname), other = twin(here, lang); return lang === 'ar' ? { en: other, ar: here } : { en: here, ar: other }; };
