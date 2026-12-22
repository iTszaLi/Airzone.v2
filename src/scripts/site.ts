import { logistics, travel } from '../data/contacts';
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
const send = (via: string, c: { whatsapp: string; email: string }, subject: string, body: string) => {
  const url = via === 'mail' ? `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(body)}`;
  const a = Object.assign(document.createElement('a'), { href: url, rel: 'noopener' }); if (via !== 'mail') a.target = '_blank';
  document.body.append(a); a.click(); a.remove();
};
const form = $<HTMLFormElement>('[data-doc]');
const field = (n: string) => form?.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement | null;
const sync = () => {
  if (!form) return; const d = new FormData(form);
  bars($('.bars', form), [...d.values()].join('|'));
  $$('[data-m]', form).forEach(m => { m.textContent = String(d.get(m.dataset.m!) || '') || (m.dataset.m === 'to' ? form.dataset.any! : '-'); });
};
if (form) {
  const err = $('.doc-err', form)!, isLog = form.dataset.doc === 'logistics';
  sync();
  form.addEventListener('input', e => { sync(); const t = e.target as HTMLInputElement; if (t.value.trim()) t.removeAttribute('aria-invalid'); if (!$('[aria-invalid]', form)) err.hidden = true; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const missing = $$<HTMLInputElement>('[required]', form).filter(i => { const m = !i.value.trim(); m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); return m; });
    if (missing.length) {
      const names = missing.map(i => i.closest('label')!.firstChild!.textContent!.trim().toLowerCase());
      err.textContent = T(`Fill in ${names.join(names.length > 2 ? ', ' : ' and ')} so we can help you.`, `يرجى تعبئة: ${names.join('، ')}`); err.hidden = false; missing[0].focus(); return;
    }
    const lines = $$<HTMLInputElement>('input[name],select[name]', form).filter(i => i.value.trim()).map(i => `${i.closest('label')!.firstChild!.textContent!.trim()}: ${i.value.trim()}`);
    const via = ((e as SubmitEvent).submitter as HTMLButtonElement | null)?.value ?? 'wa';
    if (isLog) send(via, logistics, T(`Quote request: ${field('from')!.value} to ${field('to')!.value}`, `طلب عرض سعر: من ${field('from')!.value} إلى ${field('to')!.value}`), `${T('Hello Airzone Logistics, please quote for this cargo.', 'مرحباً إيرزون للخدمات اللوجستية، أرجو تسعير هذه الشحنة.')}\n\n${lines.join('\n')}`);
    else send(via, travel, `${T('Trip request', 'طلب رحلة')}: ${field('to')!.value}`, `${T('Hello Airzone Travel, please help me plan this trip.', 'مرحباً إيرزون للسفر، أرجو مساعدتي في التخطيط لهذه الرحلة.')}\n\n${lines.join('\n')}`);
  });
}
const toForm = (name: string, value: string) => { const f = field(name); if (!f || !form) return; f.value = value; f.removeAttribute('aria-invalid'); sync(); form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); f.focus({ preventScroll: true }); };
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
$<HTMLFormElement>('[data-lookup]')?.addEventListener('submit', e => { e.preventDefault(); send('wa', logistics, '', `${T('Hello Airzone Logistics, please send me an update on shipment', 'مرحباً إيرزون للخدمات اللوجستية، أرجو تزويدي بتحديث عن الشحنة')} ${$<HTMLInputElement>('#ref')!.value.trim()}`); });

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
