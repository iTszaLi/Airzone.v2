import { pair, type Lang } from '../i18n';
/** Places on the homepage network map. Same eight locations and facts as before: warehouse cities and road destinations. */
export const getPlaces = (lang: Lang) => { const T = pair(lang);
  const store = { role: T('Warehousing and road transport', 'التخزين والنقل البري'), link: T('See storage', 'التخزين'), href: '/logistics#warehousing' }, road = { role: T('Cross-border road freight from Saudi Arabia', 'شحن بري عابر للحدود من المملكة'), link: T('See GCC transport', 'النقل الخليجي'), href: '/logistics#gcc' };
  return [
    { id: 'riyadh', name: T('Riyadh', 'الرياض'), gulf: 'sa', ...store }, { id: 'jeddah', name: T('Jeddah', 'جدة'), gulf: 'sa', ...store }, { id: 'jubail', name: T('Jubail', 'الجبيل'), gulf: 'sa', ...store },
    { id: 'kuwait', name: T('Kuwait', 'الكويت'), gulf: 'kw', ...road }, { id: 'bahrain', name: T('Bahrain', 'البحرين'), gulf: 'bh', ...road }, { id: 'qatar', name: T('Qatar', 'قطر'), gulf: 'qa', ...road }, { id: 'uae', name: T('UAE', 'الإمارات'), gulf: 'ae', ...road }, { id: 'oman', name: T('Oman', 'عُمان'), gulf: 'om', ...road },
  ]; };
