/** Same company details as the current Airzone Group website. Change them here only. */
const wa = (digits: string, text: string) => `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

export const logistics = {
  name: 'Airzone Logistics',
  phone: { label: '+966 50 226 0256', href: 'tel:+966502260256' },
  phone2: { label: '058 367 1739', href: 'tel:0583671739' },
  whatsapp: '966502260256',
  whatsappLabel: '+966 50 226 0256',
  email: 'info@airzonelogistics.net',
  hello: wa('966502260256', 'Hello Airzone Logistics, I would like to enquire about your logistics services.'),
};
export const travel = {
  name: 'Airzone Travel & Tourism',
  phone: { label: '+966 59 356 7526', href: 'tel:+966593567526' },
  whatsapp: '966543457665',
  whatsappLabel: '+966 54 345 7665',
  email: 'Ticketing@airzonetravel.net',
  address: 'Prince Fahad Bin Ibrahim Al Saud, Al Malaz, Riyadh 12642, Saudi Arabia',
  map: 'https://www.google.com/maps/search/?api=1&query=AirZone+Travel+%26+Tourism%2C+Al+Malaz%2C+Riyadh+12642%2C+Saudi+Arabia',
  hello: wa('966543457665', 'Hello Airzone Travel, I would like to enquire about your travel services.'),
};
export const ask = (who: 'logistics' | 'travel', text: string) => wa(who === 'logistics' ? logistics.whatsapp : travel.whatsapp, text);
