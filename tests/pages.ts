import { servicePages } from '../src/data/services';
const base = ['/', '/logistics', '/travel', '/about', '/contact', '/credits', '/privacy', '/terms', ...servicePages.logistics.map(p => `/logistics/${p.slug}`), ...servicePages.travel.map(p => `/travel/${p.slug}`)];
export const hiddenPages = [...servicePages.travel, ...servicePages.logistics].filter(p => p.confirm).map(p => p.slug);
export const pairs = base.map(en => [en, en === '/' ? '/ar' : `/ar${en}`] as const);
export const all = pairs.flat();
