/** Homepage network map: framing for any screen, the opening sequence, and pointer, touch and keyboard interaction. */
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
gsap.registerPlugin(DrawSVGPlugin);

/** Label offsets from each marker in pixels, and which side of that point the text sits. Hand-set so names never collide. */
type Spot = [x: number, y: number, side: 'l' | 'r' | 'c'];
const spots: Record<'wide' | 'small', Record<string, Spot>> = {
  wide: { riyadh: [-24, 6, 'l'], jeddah: [-20, 8, 'l'], kuwait: [-4, -36, 'c'], jubail: [4, -70, 'r'], bahrain: [44, -46, 'r'], qatar: [10, 74, 'r'], uae: [26, 58, 'r'], oman: [24, -12, 'r'] },
  small: { riyadh: [-15, 4, 'l'], jeddah: [8, 40, 'c'], kuwait: [-14, -18, 'l'], jubail: [2, -62, 'r'], bahrain: [16, -34, 'r'], qatar: [2, 54, 'c'], uae: [18, 44, 'c'], oman: [2, -24, 'c'] },
};

export function startNetwork(net: HTMLElement, calm: boolean) {
  const rtl = document.documentElement.dir === 'rtl';
  const $ = <T extends Element = HTMLElement>(s: string) => net.querySelector<T>(s)!, $$ = <T extends Element = HTMLElement>(s: string) => [...net.querySelectorAll<T>(s)];
  const cam = $('.net-cam'), svg = $<SVGSVGElement>('.net-svg'), items = $$('.net-labels li'), tip = $('.net-tip'), card = $('.net-card');
  const pos: Record<string, [number, number]> = {}; let W = 0;

  const frame = () => {
    W = net.clientWidth; const H = net.clientHeight, wide = W > 900; if (!W || !H) return;
    // Scale so the Gulf fills its share of the screen, then place its centre: right of the headline, or below it on narrow screens
    const s = wide ? Math.min(Math.max(W * .52, 600) / 700, H * .78 / 440) : Math.min(W * .9 / 700, H * .46 / 300);
    const vx = 1108 - W * (wide ? (rtl ? .27 : .73) : .5) / s, vy = 492 - H * (wide ? .54 : .76) / s;
    svg.setAttribute('viewBox', `${vx} ${vy} ${W / s} ${H / s}`); svg.style.setProperty('--k', String(Math.max(1, Math.min(1.35, wide ? 1.15 : .95)) / s)); svg.style.setProperty('--s', String(1 / s));
    items.forEach(li => {
      const id = li.dataset.place!, x = (Number(li.dataset.x) - vx) * s, y = (Number(li.dataset.y) - vy) * s - (id === 'riyadh' ? 24 : 15) * (wide ? 1.15 : 1), [dx, dy, side] = spots[wide ? 'wide' : 'small'][id]; pos[id] = [x, y];
      li.style.transform = `translate(${x}px,${y}px)`; const b = li.querySelector<HTMLElement>('.net-name')!; b.style.translate = `calc(${dx}px + ${side === 'l' ? '-100%' : side === 'c' ? '-50%' : '0%'}) calc(${dy}px - 50%)`;
      const l = $(`.net-leads [data-place=${id}]`), n = Math.hypot(dx, dy); [['x1', x + dx / n * 9], ['y1', y + dy / n * 7], ['x2', x + dx - (side === 'l' ? -4 : side === 'r' ? 4 : 0)], ['y2', y + dy + (side === 'c' ? -13 : 0)]].forEach(([k, v]) => l.setAttribute(String(k), String(v)));
    });
  };
  new ResizeObserver(() => { frame(); close(); }).observe(net); frame();

  // Focus on one place: its marker, route and country step forward, the rest step back
  let open: string | null = null;
  const focus = (id: string | null) => {
    net.classList.toggle('has-focus', !!id); $$('.is-on').forEach(e => e.classList.remove('is-on')); if (!id) return;
    $$(`[data-place="${id}"]`).forEach(e => e.classList.add('is-on')); $$(`[data-to${id === 'riyadh' ? '' : `="${id}"`}]`).forEach(e => e.classList.add('is-on'));
    $(`.net-land[data-gulf="${name(id).dataset.gulf}"]`).classList.add('is-on');
  };
  const name = (id: string) => $<HTMLButtonElement>(`li[data-place="${id}"] .net-name`);
  const place = (el: HTMLElement, id: string, gap: number) => { const [x, y] = pos[id], w = el.offsetWidth, h = el.offsetHeight, H = net.clientHeight; el.style.left = `${Math.min(W - w - 16, Math.max(16, x - w / 2))}px`; const above = y - h - gap; el.style.top = `${above > 92 && !(id === 'jeddah' && !rtl && W > 900) ? above : Math.min(H - h - 16, y + gap)}px`; };
  const show = (id: string) => { if (open) return; focus(id); const b = name(id); tip.querySelector('b')!.textContent = b.textContent; tip.querySelector('span')!.textContent = b.dataset.role!; place(tip, id, 26); tip.classList.add('on'); };
  const hide = () => { tip.classList.remove('on'); if (!open) focus(null); };
  const close = (back = false) => { if (!open) return; const b = name(open); b.setAttribute('aria-expanded', 'false'); open = null; card.hidden = true; focus(null); if (back) b.focus(); };
  const reveal = (id: string) => { if (open === id) return close(true); close(); hide(); const b = name(id); open = id; focus(id); b.setAttribute('aria-expanded', 'true'); card.querySelector('h2')!.textContent = b.textContent; card.querySelector('p')!.textContent = b.dataset.role!; const a = card.querySelector('a')!; a.textContent = b.dataset.link!; a.href = b.dataset.href!; card.hidden = false; place(card, id, 30); };
  items.forEach(li => { const id = li.dataset.place!;
    li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(id); }); li.addEventListener('pointerleave', hide);
    name(id).addEventListener('focus', () => { if (name(id).matches(':focus-visible')) show(id); }); name(id).addEventListener('blur', hide);
    li.addEventListener('click', e => { e.stopPropagation(); reveal(id); }); });
  $('.net-close').addEventListener('click', () => close(true)); document.addEventListener('click', e => { if (!card.contains(e.target as Node)) close(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') close(true); });

  // Opening: fade in, move closer, markers, routes, names, then quiet ambient movement
  if (calm) { net.classList.add('ready', 'still'); return { active: (on: boolean) => { if (!on) close(); net.classList.toggle('off', !on); } }; }
  const byDistance = ['riyadh', 'jubail', 'bahrain', 'kuwait', 'qatar', 'jeddah', 'uae', 'oman'], pick = (s: string) => byDistance.map(id => $(`${s}[data-place="${id}"]`)), routes = byDistance.slice(1).map(id => $(`.net-route[data-to="${id}"]`));
  net.classList.add('ready');
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' }, onComplete: () => net.classList.add('live') });
  tl.fromTo(cam, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power1.out', clearProps: 'opacity' }, 0)
    .from(cam, { scale: .78, rotationX: -18, y: -20, transformPerspective: 1600, duration: 2.9, ease: 'power3.inOut', clearProps: 'transform' }, 0)
    .from('.net-slab', { y: 13, opacity: 0, duration: 1.3 }, 1.1)
    .from(pick('.net-mark').map(m => m.querySelector('.net-pop')), { scale: .4, opacity: 0, duration: .6, stagger: .09, clearProps: 'opacity,transform' }, 2.1)
    .from(routes, { drawSVG: '0%', duration: 1.15, ease: 'power2.inOut', stagger: .13, clearProps: 'strokeDasharray,strokeDashoffset' }, 2.35).from('.net-grounds path, .net-cases path', { opacity: 0, duration: .8, stagger: .13 }, 2.6)
    .from(pick('.net-leads '), { opacity: 0, duration: .4, stagger: .07, clearProps: 'opacity' }, 3).from(pick('.net-labels '), { opacity: 0, duration: .5, stagger: .07, clearProps: 'opacity' }, 3);
  // Starts as the opening screen parts, or at once when there is none
  if (document.documentElement.classList.contains('boot')) { document.addEventListener('airzone:enter', () => tl.play(), { once: true }); setTimeout(() => tl.play(), 6800); } else tl.play();
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) { const mx = gsap.quickTo(cam, 'x', { duration: 1.4, ease: 'power3' }), my = gsap.quickTo(cam, 'y', { duration: 1.4, ease: 'power3' }); net.closest('.hero')!.addEventListener('pointermove', e => { if (!net.classList.contains('live') || net.classList.contains('has-focus')) return; const p = e as PointerEvent; mx((p.clientX / innerWidth - .5) * -14); my((p.clientY / innerHeight - .5) * -9); }); }
  new IntersectionObserver(e => net.classList.toggle('away', !e[0].isIntersecting)).observe(net);
  return { active: (on: boolean) => { if (!on) { close(); hide(); if (tl.progress() < 1) tl.timeScale(6); } net.classList.toggle('off', !on); } };
}
