export type Lang = 'en' | 'ar';
/** Inline pair of strings: T('English', 'العربية'). */
export const pair = (lang: Lang) => (en: string, ar: string) => (lang === 'ar' ? ar : en);
/** Site address in the visitor's language: '/logistics#note' or '/ar/logistics#note'. */
export const to = (lang: Lang) => (p: string) => (lang === 'ar' ? (p === '/' ? '/ar' : `/ar${p}`) : p);
/** The same page in the other language. */
export const twin = (pathname: string, lang: Lang) => { const p = pathname.replace(/\.html$/, '').replace(/\/(index)?$/, '') || '/'; return lang === 'ar' ? p.replace(/^\/ar/, '') || '/' : p === '/' ? '/ar' : `/ar${p}`; };
