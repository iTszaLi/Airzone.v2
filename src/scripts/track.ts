/** One place for conversion events. Nothing is sent anywhere until analytics is added with visitor consent (docs/MEASUREMENT.md). No names, numbers or messages are ever included. */
export type Event = 'quote_request' | 'trip_request' | 'shipment_update' | 'whatsapp_click' | 'phone_click' | 'email_click';
export const track = (name: Event, detail: Record<string, string> = {}) => document.dispatchEvent(new CustomEvent('airzone:track', { detail: { name, page: location.pathname, ...detail } }));
document.addEventListener('click', e => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]'); if (!a || !e.isTrusted) return;
  const team = /966543457665|966593567526|airzonetravel/.test(a.href) ? 'travel' : 'logistics';
  if (a.href.startsWith('https://wa.me/')) track('whatsapp_click', { team }); else if (a.protocol === 'tel:') track('phone_click', { team }); else if (a.protocol === 'mailto:') track('email_click', { team });
});
