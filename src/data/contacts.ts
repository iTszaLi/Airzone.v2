import type { Lang } from '../i18n';
/** Same company details as the current Airzone Group website. Change them here only. */
const wa = (digits: string, text: string) => `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

export const logistics = { phone: { label: '+966 58 367 1739', href: 'tel:+966583671739' }, whatsapp: '966502260256', whatsappLabel: '+966 50 226 0256', email: 'info@airzonelogistics.net' };
export const travel = {
  phone: { label: '+966 59 356 7526', href: 'tel:+966593567526' }, whatsapp: '966543457665', whatsappLabel: '+966 54 345 7665', email: 'Ticketing@airzonetravel.net',
  address: 'Prince Fahad Bin Ibrahim Al Saud, Al Malaz, Riyadh 12642, Saudi Arabia', addressAr: 'شارع الأمير فهد بن إبراهيم آل سعود، حي الملز، الرياض 12642، المملكة العربية السعودية',
  map: 'https://www.google.com/maps/search/?api=1&query=AirZone+Travel+%26+Tourism%2C+Al+Malaz%2C+Riyadh+12642%2C+Saudi+Arabia',
};
export const names = { en: { logistics: 'Airzone Logistics', travel: 'Airzone Travel & Tourism' }, ar: { logistics: 'إيرزون للخدمات اللوجستية', travel: 'إيرزون للسفر والسياحة' } };
export const hello = (who: 'logistics' | 'travel', lang: Lang) => who === 'logistics'
  ? wa(logistics.whatsapp, lang === 'ar' ? 'مرحباً إيرزون للخدمات اللوجستية، أود الاستفسار عن خدماتكم اللوجستية.' : 'Hello Airzone Logistics, I would like to enquire about your logistics services.')
  : wa(travel.whatsapp, lang === 'ar' ? 'مرحباً إيرزون للسفر، أود الاستفسار عن خدمات السفر لديكم.' : 'Hello Airzone Travel, I would like to enquire about your travel services.');
export const ask = (who: 'logistics' | 'travel', text: string) => wa(who === 'logistics' ? logistics.whatsapp : travel.whatsapp, text);
