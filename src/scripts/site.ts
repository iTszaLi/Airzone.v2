import { logistics, travel } from '../data/contacts';
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu
const menu = $<HTMLDialogElement>('#menu'), mb = $('.menu-btn');
mb?.addEventListener('click', () => { menu?.showModal(); mb.setAttribute('aria-expanded', 'true'); });
menu?.addEventListener('close', () => mb?.setAttribute('aria-expanded', 'false'));
$('[data-close]')?.addEventListener('click', () => menu?.close());

// Contact dock
const dock = $('[data-dock]'), db = $('.dock-btn'), dp = $('#dock-panel');
const setDock = (o: boolean) => { if (dp) dp.hidden = !o; db?.setAttribute('aria-expanded', String(o)); };
db?.addEventListener('click', () => setDock(!!dp?.hidden));
document.addEventListener('click', e => { if (!dock?.contains(e.target as Node)) setDock(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dp && !dp.hidden) { setDock(false); db?.focus(); } });

// Homepage: the swoosh leans away from the side being pointed at or focused
const split = $('[data-split]');
if (split) {
  const lean = (v: string) => { split.dataset.lean = v; };
  $$('[data-side]', split).forEach(s => {
    s.addEventListener('pointerenter', e => { if ((e as PointerEvent).pointerType === 'mouse') lean(s.dataset.side!); });
    s.addEventListener('focusin', () => lean(s.dataset.side!));
  });
  split.addEventListener('pointerleave', () => lean(''));
  split.addEventListener('focusout', () => lean(''));
}

// Homepage: photo follows the row being pointed at
const needs = $('[data-needs]');
if (needs) {
  const views = $$('.needs-view > div', needs);
  $$('a[data-photo]', needs).forEach(a => ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => views.forEach((v, i) => v.classList.toggle('on', i === Number(a.dataset.photo))))));
}

// Open the service named in the address
const openHash = () => { const d = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; if (d instanceof HTMLDetailsElement) { d.open = true; d.scrollIntoView({ block: 'center' }); } };
addEventListener('hashchange', openHash); openHash();

// Vehicle row
const yard = $('.yard-row');
$$('[data-yard]').forEach(b => b.addEventListener('click', () => yard?.scrollBy({ left: Number(b.dataset.yard) * (yard.firstElementChild!.clientWidth), behavior: calm ? 'auto' : 'smooth' })));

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
  $$('[data-m]', form).forEach(m => { m.textContent = String(d.get(m.dataset.m!) || '') || (m.dataset.m === 'to' ? 'Anywhere' : '-'); });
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
      err.textContent = `Fill in ${names.join(names.length > 2 ? ', ' : ' and ')} so we can help you.`; err.hidden = false; missing[0].focus(); return;
    }
    const lines = $$<HTMLInputElement>('input[name],select[name]', form).filter(i => i.value.trim()).map(i => `${i.closest('label')!.firstChild!.textContent!.trim()}: ${i.value.trim()}`);
    const via = ((e as SubmitEvent).submitter as HTMLButtonElement | null)?.value ?? 'wa';
    if (isLog) send(via, logistics, `Quote request: ${field('from')!.value} to ${field('to')!.value}`, `Hello Airzone Logistics, please quote for this cargo.\n\n${lines.join('\n')}`);
    else send(via, travel, `Trip request: ${field('to')!.value}`, `Hello Airzone Travel, please help me plan this trip.\n\n${lines.join('\n')}`);
  });
}
const toForm = (name: string, value: string) => { const f = field(name); if (!f || !form) return; f.value = value; f.removeAttribute('aria-invalid'); sync(); form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); f.focus({ preventScroll: true }); };
$$('[data-vehicle]').forEach(b => b.addEventListener('click', () => toForm('vehicle', b.dataset.vehicle!)));
$$('[data-purpose]').forEach(b => b.addEventListener('click', () => toForm('purpose', b.dataset.purpose!)));
$$('.link[data-place]').forEach(b => b.addEventListener('click', () => toForm('to', b.dataset.place!)));
$<HTMLFormElement>('[data-lookup]')?.addEventListener('submit', e => { e.preventDefault(); send('wa', logistics, '', `Hello Airzone Logistics, please send me an update on shipment ${$<HTMLInputElement>('#ref')!.value.trim()}.`); });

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
