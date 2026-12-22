import { logistics, travel } from '../data/contacts';
import { track } from './track';
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const ar = document.documentElement.lang === 'ar', T = (en: string, a: string) => (ar ? a : en);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu
const menu = $<HTMLDialogElement>('#menu'), mb = $('.menu-btn');
mb?.addEventListener('click', () => { menu?.showModal(); mb.setAttribute('aria-expanded', 'true'); });
menu?.addEventListener('close', () => mb?.setAttribute('aria-expanded', 'false'));
$('[data-close]')?.addEventListener('click', () => { if (!menu || calm) return menu?.close(); menu.classList.add('bye'); setTimeout(() => { menu.classList.remove('bye'); menu.close(); }, 260); });

// Contact dock
const dock = $('[data-dock]'), db = $('.dock-btn'), dp = $('#dock-panel');
const setDock = (o: boolean) => { if (dp) dp.hidden = !o; db?.setAttribute('aria-expanded', String(o)); };
db?.addEventListener('click', () => setDock(!!dp?.hidden));
document.addEventListener('click', e => { if (!dock?.contains(e.target as Node)) setDock(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dp && !dp.hidden) { setDock(false); db?.focus(); } });

// Open the service named in the address
const openHash = () => { const d = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; if (d instanceof HTMLDetailsElement) { d.open = true; d.scrollIntoView({ block: 'center' }); } };
addEventListener('hashchange', openHash); openHash();

// Cargo note and boarding pass
const bars = (el: Element | null, text: string) => {
  if (!el) return; let h = 2166136261; const next = (n: number) => { h = Math.imul(h ^ n, 16777619) >>> 0; return h; };
  for (const c of text) next(c.charCodeAt(0));
  el.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="flex-grow:${1 + (next(i) >>> 8) % 4};opacity:${i % 2 ? 0 : 1}"></i>`).join('');
};
const link = (via: string, c: { whatsapp: string; email: string }, subject: string, body: string) => via === 'mail' ? `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(body)}`;
const send = (via: string, url: string) => { const a = Object.assign(document.createElement('a'), { href: url, rel: 'noopener' }); if (via !== 'mail') a.target = '_blank'; document.body.append(a); a.click(); a.remove(); };
const form = $<HTMLFormElement>('[data-doc]');
const field = (n: string) => form?.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement | null;
const sync = () => {
  if (!form) return; const d = new FormData(form); d.delete('files');
  bars($('.bars', form), [...d.values()].join('|'));
  $$('[data-m]', form).forEach(m => { m.textContent = String(d.get(m.dataset.m!) || '') || (m.dataset.m === 'to' ? form.dataset.any! : '-'); });
};
if (form) {
  const err = $('.doc-err', form)!, isLog = form.dataset.doc === 'logistics';
  sync();
  form.addEventListener('input', e => { sync(); const t = e.target as HTMLInputElement; if (t.value.trim()) t.removeAttribute('aria-invalid'); if (!$('[aria-invalid]', form)) err.hidden = true; });
  // Dates cannot be in the past, and a return cannot come before the departure
  const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, date = field('date') as HTMLInputElement, back = field('back') as HTMLInputElement | null;
  date.min = today; if (back) { back.min = today; date.addEventListener('change', () => { back.min = date.value || today; }); }
  const label = (i: Element) => i.closest('label')!.firstChild!.textContent!.trim(), done = $('.doc-done', form.parentElement!)!, buttons = $$<HTMLButtonElement>('.doc-send button', form);
  const fail = (i: HTMLInputElement, text: string) => { i.setAttribute('aria-invalid', 'true'); i.closest('details')?.setAttribute('open', ''); err.textContent = text; err.hidden = false; done.hidden = true; i.focus(); };
  form.addEventListener('submit', e => {
    e.preventDefault(); const all = $$<HTMLInputElement>('input[name],select[name]', form); all.forEach(i => i.removeAttribute('aria-invalid'));
    const missing = all.filter(i => i.required && !i.value.trim());
    if (missing.length) { missing.forEach(i => i.setAttribute('aria-invalid', 'true')); const names = missing.map(i => label(i).toLowerCase()); return fail(missing[0], T(`Fill in ${names.join(names.length > 2 ? ', ' : ' and ')} so we can help you.`, `يرجى تعبئة: ${names.join('، ')}`)); }
    const v = (n: string) => field(n)?.value.trim() ?? '', bad = (n: string) => field(n) as HTMLInputElement;
    if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) return fail(bad('email'), T('Check the email address, for example name@company.com.', 'تحقق من البريد الإلكتروني، مثل name@company.com.'));
    if (v('phone') && v('phone').replace(/[^0-9\u0660-\u0669]/g, '').length < 8) return fail(bad('phone'), T('Check the mobile number. It looks too short.', 'تحقق من رقم الجوال، يبدو قصيراً.'));
    if (v('date') && v('date') < today) return fail(bad('date'), T('Choose a date from today onwards.', 'اختر تاريخاً من اليوم فصاعداً.'));
    if (v('back') && v('back') < (v('date') || today)) return fail(bad('back'), T('The return date is before the departure date.', 'تاريخ العودة قبل تاريخ المغادرة.'));
    if (v('people') && !(Number(v('people')) >= 1 && Number(v('people')) <= 99)) return fail(bad('people'), T('Enter between 1 and 99 travellers.', 'أدخل عدداً بين 1 و99 مسافراً.'));
    err.hidden = true;
    const files = [...((field('files') as HTMLInputElement | null)?.files ?? [])].map(f => f.name.slice(0, 80)).slice(0, 8);
    const lines = all.filter(i => i.type !== 'file' && i.value.trim()).map(i => `${label(i)}: ${i.value.trim().slice(0, 300)}`); if (files.length) lines.push(`${T('Documents to attach', 'مستندات للإرفاق')}: ${files.join(', ')}`);
    const via = ((e as SubmitEvent).submitter as HTMLButtonElement | null)?.value ?? 'wa', team = isLog ? logistics : travel;
    const subject = isLog ? T(`Quote request: ${v('from')} to ${v('to')}`, `طلب عرض سعر: من ${v('from')} إلى ${v('to')}`) : `${T('Trip request', 'طلب رحلة')}: ${v('to')}`;
    const body = `${isLog ? T('Hello Airzone Logistics, please quote for this cargo.', 'مرحباً إيرزون للخدمات اللوجستية، أرجو تسعير هذه الشحنة.') : T('Hello Airzone Travel, please help me plan this trip.', 'مرحباً إيرزون للسفر، أرجو مساعدتي في التخطيط لهذه الرحلة.')}\n\n${lines.join('\n')}`, url = link(via, team, subject, body);
    buttons.forEach(b => { b.disabled = true; }); setTimeout(() => buttons.forEach(b => { b.disabled = false; }), 1500); // no accidental double send
    send(via, url); track(isLog ? 'quote_request' : 'trip_request', { via });
    // The visitor still has to press send in their own app, so say so, and offer a way through if nothing opened
    const app = via === 'mail' ? T('your email app', 'تطبيق البريد') : T('WhatsApp', 'واتساب'), p = document.createElement('p'), title = document.createElement('b'), again = Object.assign(document.createElement('a'), { href: url, className: 'link', rel: 'noopener', textContent: T('Open it again', 'افتحه مرة أخرى') }), copy = Object.assign(document.createElement('button'), { type: 'button', className: 'link', textContent: T('Copy the message', 'انسخ الرسالة') });
    if (via !== 'mail') again.target = '_blank'; title.textContent = T('One more step: press send', 'خطوة أخيرة: اضغط إرسال');
    p.textContent = T(`Your request is ready in ${app}. We receive it only after you send it there.`, `طلبك جاهز في ${app}، ولن يصلنا إلا بعد إرساله من هناك.`) + (files.length ? ` ${T('Attach your documents before sending:', 'أرفق مستنداتك قبل الإرسال:')} ${files.join(', ')}.` : '');
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(body); copy.textContent = T('Copied', 'تم النسخ'); } catch { copy.textContent = T(`Could not copy. Call ${team.phone.label}`, `تعذر النسخ. اتصل على ${team.phone.label}`); } });
    done.replaceChildren(title, p, again, copy); done.hidden = false;
  });
  // Links such as /travel?to=Paris#pass or /logistics?service=heavy#note arrive with that choice already made
  new URLSearchParams(location.search).forEach((value, key) => { const f = field(key); if (!f || !['to', 'from', 'service', 'vehicle', 'purpose'].includes(key)) return; if (f instanceof HTMLSelectElement) { const o = [...f.options].find(x => x.dataset.id === value || x.value === value); if (o) f.value = o.value; } else f.value = value.slice(0, 80); });
  sync();
}
const toForm = (name: string, value: string) => { const f = field(name); if (!f || !form) return; f.closest('details')?.setAttribute('open', ''); f.value = value; f.removeAttribute('aria-invalid'); sync(); form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); f.focus({ preventScroll: true }); };
$$('[data-vehicle]').forEach(b => b.addEventListener('click', () => toForm('vehicle', b.dataset.vehicle!)));
const garage = $('[data-garage]');
if (garage) {
  const picks = $$<HTMLButtonElement>('.stage-pick button', garage), pics = $$<HTMLImageElement>('.stage-view img', garage);
  picks.forEach((p, n) => p.addEventListener('click', () => {
    picks.forEach(x => x.setAttribute('aria-pressed', String(x === p)));
    pics.forEach((x, i) => { x.classList.toggle('on', i === n); x.alt = i === n ? p.dataset.name! : ''; });
    (['name', 'body', 'best'] as const).forEach(k => { $(`[data-g=${k}]`, garage)!.textContent = p.dataset[k]!; });
    $('[data-vehicle]', garage)!.dataset.vehicle = p.dataset.name;
  }));
}
$$('[data-purpose]').forEach(b => b.addEventListener('click', () => toForm('purpose', b.dataset.purpose!)));
$$('.link[data-place]').forEach(b => b.addEventListener('click', () => toForm('to', b.dataset.place!)));
$<HTMLFormElement>('[data-lookup]')?.addEventListener('submit', e => { e.preventDefault(); const ref = $<HTMLInputElement>('#ref')!.value.trim(); if (!ref) return; send('wa', link('wa', logistics, '', `${T('Hello Airzone Logistics, please send me an update on shipment', 'مرحباً إيرزون للخدمات اللوجستية، أرجو تزويدي بتحديث عن الشحنة')} ${ref}`)); track('shipment_update'); });

// Cabin windows
const cabin = $('[data-cabin]');
if (cabin) {
  const wins = $$<HTMLButtonElement>('.win', cabin); let cur = wins[0];
  wins.forEach(w => w.addEventListener('click', () => {
    cur = w; wins.forEach(x => x.setAttribute('aria-pressed', String(x === w)));
    const h = $('[data-c=place]')!; h.firstChild!.textContent = w.dataset.place!; h.lastElementChild!.textContent = w.dataset.region!;
    $('[data-c=text]')!.textContent = w.dataset.text!; $('[data-c=btn]')!.textContent = w.dataset.place!;
    if (cabin.scrollWidth > cabin.clientWidth) w.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  }));
  $('[data-choose]')?.addEventListener('click', () => toForm('to', cur.dataset.place!));
}

// Service menus: open on hover with a mouse, or with the arrow button by touch and keyboard
$$('.has-mega').forEach(li => { const b = $<HTMLButtonElement>('.mega-btn', li)!; let wait = 0;
  const set = (o: boolean) => { if (o) $$('.has-mega.open').forEach(x => { if (x !== li) { x.classList.remove('open'); $('.mega-btn', x)!.setAttribute('aria-expanded', 'false'); } }); li.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); };
  li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(wait); wait = window.setTimeout(() => set(true), $('.has-mega.open') ? 0 : 90); } });
  li.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(wait); wait = window.setTimeout(() => set(false), 180); } });
  b.addEventListener('click', e => { clearTimeout(wait); set((e as PointerEvent).pointerType === 'mouse' ? true : !li.classList.contains('open')); });
  li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget as Node)) set(false); }); li.addEventListener('keydown', e => { if (e.key === 'Escape' && li.classList.contains('open')) { set(false); b.focus(); } });
  document.addEventListener('click', e => { if (!li.contains(e.target as Node)) set(false); }); $$('.mega a', li).forEach(a => a.addEventListener('click', () => set(false))); });
