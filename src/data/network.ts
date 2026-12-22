import { pair, type Lang } from '../i18n';
/** Places on the homepage network map. Warehouse cities and road destinations. */
export const getPlaces = (lang: Lang) => { const T = pair(lang);
  const store = { kind: 'store' as const, role: T('Storage city, with road transport', 'مدينة تخزين مع نقل بري'), link: T('See storage', 'التخزين'), href: '/logistics#warehousing' }, road = { kind: 'road' as const, role: T('Road delivery destination, no Airzone office', 'وجهة توصيل بري، دون مكتب لإيرزون'), link: T('See GCC transport', 'النقل الخليجي'), href: '/logistics#gcc' };
  return [
    { id: 'riyadh', name: T('Riyadh', 'الرياض'), gulf: 'sa', ...store }, { id: 'jeddah', name: T('Jeddah', 'جدة'), gulf: 'sa', ...store }, { id: 'jubail', name: T('Jubail', 'الجبيل'), gulf: 'sa', ...store }, { id: 'dammam', name: T('Dammam', 'الدمام'), gulf: 'sa', ...store },
    { id: 'kuwait', name: T('Kuwait', 'الكويت'), gulf: 'kw', ...road }, { id: 'bahrain', name: T('Bahrain', 'البحرين'), gulf: 'bh', ...road }, { id: 'qatar', name: T('Qatar', 'قطر'), gulf: 'qa', ...road }, { id: 'uae', name: T('UAE', 'الإمارات'), gulf: 'ae', ...road }, { id: 'oman', name: T('Oman', 'عُمان'), gulf: 'om', ...road },
  ]; };
