/** Site-wide motion. Hidden start states are set here, never in CSS, so the page reads fully if this file fails. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin);
const root = document.documentElement, $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)], $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, wide = matchMedia('(min-width: 901px)').matches;
const T = (en: string, a: string) => (root.lang === 'ar' ? a : en);
gsap.defaults({ ease: 'power4.out' }); gsap.config({ nullTargetWarn: false }); // most targets exist only on some pages

// Opening screen: parts after the logo reveal, or as soon as the visitor scrolls, taps or presses a key
if (root.classList.contains('booting')) {
  const evs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const; let done = false;
  const enter = () => { if (done) return; done = true; evs.forEach(e => removeEventListener(e, enter)); root.classList.add('boot-open'); document.dispatchEvent(new Event('airzone:enter')); setTimeout(() => root.classList.remove('booting', 'boot-open'), 1300); };
  evs.forEach(e => addEventListener(e, enter, { passive: true })); setTimeout(enter, Math.max(0, 4900 - performance.now()));
  if (!calm) gsap.from('.hero h1 button, .hero .says', { y: 60, autoAlpha: 0, duration: 1.2, stagger: .12, delay: Math.max(0, 5.15 - performance.now() / 1000), clearProps: 'transform,opacity,visibility' });
}
// Header turns solid, progress line, back to top
const top = $('.top')!, run = $('.top-run')!, bar = $('.progress')!;
const onScroll = () => { const y = scrollY, m = Math.max(1, root.scrollHeight - innerHeight), p = Math.min(1, y / m); bar.style.transform = `scaleX(${p})`; run.style.strokeDashoffset = String(1 - p); top.classList.toggle('on', y > innerHeight); $('.head')!.classList.toggle('solid', y > 40); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
top.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

// Services: a photo follows the pointer
const peek = $('.peek');
if (peek && mouse && !calm) {
  document.body.append(peek); const px = gsap.quickTo(peek, 'x', { duration: .5, ease: 'power3' }), py = gsap.quickTo(peek, 'y', { duration: .5, ease: 'power3' });
  // `jump` places it at the cursor at once, so it never flies in from the corner of the page
  const follow = (e: PointerEvent, jump = false) => { const x = Math.min(innerWidth - 320, e.clientX + 28), y = Math.max(90, e.clientY - 110); if (jump) { gsap.set(peek, { x, y }); px(x, x); py(y, y); } else { px(x); py(y); } };
  $$('[data-peek] summary').forEach(s => { const d = s.parentElement as HTMLDetailsElement;
    s.addEventListener('pointermove', e => follow(e as PointerEvent));
    s.addEventListener('pointerenter', e => { if (d.open) return; if (!peek.classList.contains('on')) follow(e as PointerEvent, true); $$('div', peek).forEach(x => x.classList.toggle('on', x.dataset.for === d.dataset.peek)); peek.classList.add('on'); });
    ['pointerleave', 'click'].forEach(ev => s.addEventListener(ev, () => peek.classList.remove('on'))); });
}
// Commitments carousel
const deck = $('[data-deck]');
if (deck) {
  const cards = $$('article', deck), hold = $<HTMLButtonElement>('[data-d="0"]', deck)!; let i = 0, on = !calm, over = false;
  const go = (n: number) => { i = (n + cards.length) % cards.length; cards.forEach((c, k) => { c.classList.toggle('on', k === i); c.setAttribute('aria-hidden', String(k !== i)); }); };
  const paint = () => { hold.setAttribute('aria-label', on ? T('Pause', 'إيقاف') : T('Play', 'تشغيل')); $('path', hold)!.setAttribute('d', on ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7Z'); }; paint();
  deck.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('[data-d]'); if (!b) return; const d = Number(b.dataset.d); if (d) { go(i + d); on = false; } else on = !on; paint(); });
  deck.addEventListener('pointerenter', () => { over = true; }); deck.addEventListener('pointerleave', () => { over = false; }); setInterval(() => { if (on && !over && !deck.contains(document.activeElement) && !document.hidden) go(i + 1); }, 4500);
}
// Story: the photo and step change together
const story = $('.story');
if (story) { const li = $$('li', story), im = $$('.story-view > div', story); li.forEach((l, n) => ScrollTrigger.create({ trigger: l, start: 'top 62%', end: 'bottom 62%', onToggle: s => { if (s.isActive) { li.forEach((x, k) => x.classList.toggle('on', k === n)); im.forEach((x, k) => x.classList.toggle('on', k === n)); } } })); }
// Background video only plays while it is on screen
const vid = $<HTMLVideoElement>('[data-video]');
if (vid) { let stop = calm, vis = false; const b = $('.pause')!, sync = () => { vis && !stop ? vid.play().catch(() => {}) : vid.pause(); b.setAttribute('aria-label', stop ? T('Play video', 'شغّل الفيديو') : T('Pause video', 'أوقف الفيديو')); $('path', b)!.setAttribute('d', stop ? 'M8 5l11 7-11 7Z' : 'M8 5v14M16 5v14'); }; new IntersectionObserver(e => { vis = e[0].isIntersecting; sync(); }).observe(vid); b.addEventListener('click', () => { stop = !stop; sync(); }); }

const start = () => {
  // Headings rise word by word out of a mask; intro text comes into focus
  $$('.h2, .h1, .abt h1, .lhero h1, .cabin h1, .world h2, .strip-head h2').forEach(h => { const s = SplitText.create(h, { type: 'words', mask: 'words', wordsClass: 'w' }); gsap.from(s.words, { yPercent: 115, rotate: 5, duration: 1.1, stagger: .06, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }); });
  $$('.world p, .lhero-copy > p, .cabin-head p, .abt p, .lede, .route-copy p').forEach(p => gsap.from(p, { filter: 'blur(14px)', opacity: 0, y: 14, duration: 1.1, clearProps: 'filter', scrollTrigger: { trigger: p, start: 'top 90%', once: true } }));
  // Groups arrive one after another
  ([['.bento', '.tile'], ['.docs', '.doc'], ['.tsvc dl', 'div'], ['.kinds-in', 'button'], ['.stats', 'div'], ['.abt-two', 'article'], ['.faq > div', 'details'], ['.stage-pick', 'button']] as const).forEach(([w, c]) => $$(w).forEach(g => gsap.from($$(`:scope > ${c}`, g), { y: 70, opacity: 0, scale: .95, duration: 1, stagger: .075, clearProps: 'transform,opacity', scrollTrigger: { trigger: g, start: 'top 84%', once: true } })));
  // Counters
  $$('[data-count]').forEach(b => { const o = { v: 0 }, n = Number(b.dataset.count); ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => { b.textContent = String(Math.round(o.v)); } }) }); });
  // Shapes open to reveal pictures: circle, diagonal
  $$('.ideas li').forEach((l, i) => gsap.fromTo(l, { clipPath: i % 2 ? 'polygon(0% 0%, 0% 0%, -45% 100%, 0% 100%)' : 'circle(8% at 50% 60%)' }, { clipPath: i % 2 ? 'polygon(0% 0%, 145% 0%, 100% 100%, 0% 100%)' : 'circle(100% at 50% 60%)', ease: 'none', clearProps: '', scrollTrigger: { trigger: l, start: 'top 96%', end: 'top 34%', scrub: .6 } }));
  $$('.abt-photo').forEach(p => gsap.from(p, { clipPath: 'ellipse(24% 14% at 50% 60%)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 15%', scrub: .6 } }));
  // Depth
  // Moves less and zooms less than the others, so the port photo stays sharp
  const flip = document.documentElement.dir === 'rtl' ? -1.04 : 1.04; $$('.lhero-img').forEach(i => gsap.fromTo(i, { yPercent: 0, rotation: 0, scaleX: flip, scaleY: 1.04, transformOrigin: '50% 0%' }, { yPercent: 5, rotation: 0, scaleX: flip, scaleY: 1.04, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top top', end: 'bottom top', scrub: true } }));
  $$('.ideas img, .abt-photo img, .pass-sky').forEach(i => gsap.fromTo(i, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.note').forEach(n => gsap.from(n, { rotateY: -18, x: 90, opacity: 0, transformPerspective: 1300, duration: 1.4, delay: .15, clearProps: 'transform,opacity' }));
  $$('.stage, .pass').forEach(n => gsap.from(n, { rotateX: 24, y: 90, transformPerspective: 1300, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: n, start: 'top 100%', end: 'top 45%', scrub: .5 } }));
  // Route map draws itself, then the truck drives it
  const map = $('.route-map');
  if (map) { const tl = gsap.timeline({ scrollTrigger: { trigger: map, start: 'top 78%', end: 'bottom 62%', scrub: .8 }, defaults: { ease: 'none' } }); tl.from($$('.ksa', map), { drawSVG: '0%', duration: 1 }).from($$('.gcc', map), { drawSVG: '0%', duration: .7 }, .55).from($$('.stop', map), { scale: .4, opacity: 0, transformOrigin: 'center', stagger: .1, duration: .2 }, .1); tl.from($('.mover', map), { opacity: 0, duration: .2 }, 1); gsap.to($('.mover', map), { duration: 9, repeat: -1, yoyo: true, repeatDelay: .6, ease: 'power1.inOut', motionPath: { path: map.querySelector<SVGPathElement>('.ksa')!, align: map.querySelector<SVGPathElement>('.ksa')!, alignOrigin: [.5, .5] } }); }
  const grow = $('.grow'); if (grow) gsap.from(grow, { scaleY: 0, transformOrigin: 'top', ease: 'none', scrollTrigger: { trigger: grow.parentElement, start: 'top 62%', end: 'bottom 62%', scrub: true } });

  // Moving type: rows react to scroll speed and smear sideways with it
  const blurX = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); blurX.setAttribute('width', '0'); blurX.setAttribute('height', '0'); blurX.style.position = 'absolute'; blurX.innerHTML = '<filter id="mblur" x="-10%" width="120%"><feGaussianBlur stdDeviation="0 0"/></filter>'; document.body.append(blurX); const fe = $('feGaussianBlur', blurX)!;
  const rows = $$('.mq-track').map((t, i) => gsap.fromTo(t, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 60, ease: 'none', repeat: -1 })), smear = $$('.mq-track, .kinetic p'); let sp = 0, was = '';
  // City names: the band holds the screen while every name passes and the truck becomes a ship, then a plane
  const kin = $('.kinetic');
  if (kin) {
    const span = { trigger: kin, start: 'top 70%', end: 'bottom 30%', scrub: .5, invalidateOnRefresh: true };
    $$('[data-kin]', kin).forEach(k => { const far = () => innerWidth * .9 - k.scrollWidth, near = () => innerWidth * .1, go = Number(k.dataset.kin) < 0; gsap.fromTo(k, { x: go ? near : far }, { x: go ? far : near, ease: 'none', scrollTrigger: { ...span } }); });
    const shape = $('#morph', kin)!, caps = $$('.morph b', kin), ship = 'M8 48h104l-14 20H24ZM30 30h16v14H30ZM50 18h16v26H50ZM70 30h16v14H70Z', plane = 'M110 40c0-4-4-6-9-6H76L52 8h-9l12 26H32l-8-9h-7l5 15-5 15h7l8-9h23L43 72h9l24-26h25c5 0 9-2 9-6Z';
    gsap.timeline({ defaults: { ease: 'power2.inOut', duration: .5 }, scrollTrigger: { trigger: kin, start: 'top top', end: 'bottom bottom', scrub: .4, onUpdate: s => { const n = s.progress < .36 ? 0 : s.progress < .7 ? 1 : 2; caps.forEach((c, i) => c.classList.toggle('on', i === n)); } } })
      .fromTo('.morph', { scale: .82 }, { scale: 1, duration: .6 }, 0).to(shape, { morphSVG: ship }, .85).to(shape, { morphSVG: plane }, 1.95).to('.morph', { scale: 1.12, duration: .8 }, 2.4).to('.kin-ring', { rotate: 300, duration: 3.2, ease: 'none' }, 0);
  }
  if (rows.length) { let ly = scrollY; gsap.ticker.add(() => { const d = scrollY - ly; ly = scrollY; sp += (gsap.utils.clamp(-60, 60, d) - sp) * .12; const a = Math.abs(sp); rows.forEach(r => r.timeScale(1 + a * .16)); const b = (a > 1.5 ? Math.min(10, a * .32) : 0).toFixed(1); if (b !== was) { was = b; fe.setAttribute('stdDeviation', `${b} 0`); smear.forEach(s => { s.style.filter = b === '0.0' ? '' : 'url(#mblur)'; }); } $$('.kinetic p').forEach(k => gsap.set(k, { skewX: sp * -.12 })); }); }
  const bl = $('#blob'); if (bl) gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 5, ease: 'sine.inOut' } }).to(bl, { morphSVG: 'M348 190c14 60-24 126-82 146s-136-6-176-56-30-112 6-160 96-74 152-62 86 72 100 132Z' }).to(bl, { morphSVG: 'M318 252c-34 48-88 92-146 82S84 270 60 214s-4-116 46-140 114-32 164-4 82 134 48 182Z' });
  // Destinations travel sideways while the page scrolls down
  const rail = $('.rail'), rw = $('.railwrap');
  if (rail && rw && wide) { rail.style.scrollSnapType = 'none'; const len = () => rail.scrollWidth - rail.clientWidth, cards = $$('a', rail); gsap.set(rail, { perspective: 1400 });
    const tilt = () => cards.forEach(c => { const r = c.getBoundingClientRect(), k = gsap.utils.clamp(-1, 1, ((r.left + r.width / 2) / innerWidth - .5) * 1.5); c.style.transform = `perspective(1300px) rotateY(${-k * 24}deg) scale(${1 - Math.abs(k) * .07})`; });
    const st = gsap.to(rail, { scrollLeft: len, ease: 'none', scrollTrigger: { trigger: rw, start: 'top top', end: () => '+=' + len(), pin: true, scrub: .5, invalidateOnRefresh: true, anticipatePin: 1 }, onUpdate: tilt }); tilt(); $('.railwrap .yard-nav')!.hidden = true; void st; }

  // Pointer: magnetic buttons, tilting cards
  if (mouse) {
    $$('.btn, .yard-nav button, .dock-btn').forEach(b => { const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'elastic.out(1,.5)' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'elastic.out(1,.5)' }); b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .22); y((e.clientY - r.top - r.height / 2) * .3); }); b.addEventListener('pointerleave', () => { x(0); y(0); }); });
    $$('.tile, .doc, .abt-two article').forEach(t => { const rx = gsap.quickTo(t, 'rotationX', { duration: .6 }), ry = gsap.quickTo(t, 'rotationY', { duration: .6 }); t.addEventListener('pointerenter', () => gsap.set(t, { transformPerspective: 1100 })); t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 8); rx(((e.clientY - r.top) / r.height - .5) * -8); }); t.addEventListener('pointerleave', () => { rx(0); ry(0); }); });
  }
  // Light particles that move away from the pointer
  $$<HTMLCanvasElement>('.dust').forEach(cv => { const g = cv.getContext('2d')!; let w = 0, h = 0, seen = false, mx = -999, my = -999; const N = wide ? 110 : 50, P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: .7 + Math.random() * 2, s: .02 + Math.random() * .05, o: Math.random() * 6 })); new ResizeObserver(() => { w = cv.width = cv.clientWidth; h = cv.height = cv.clientHeight; }).observe(cv); new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv); cv.parentElement!.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    gsap.ticker.add((t, dt) => { if (!seen) return; g.clearRect(0, 0, w, h); for (const p of P) { p.y -= p.s * dt / 1000; if (p.y < -.02) p.y = 1.02; let x = p.x * w + Math.sin(t * .4 + p.o) * 18, y = p.y * h; const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy); if (d < 130) { x += dx / (d || 1) * (130 - d) * .5; y += dy / (d || 1) * (130 - d) * .5; } g.globalAlpha = .35 + .35 * Math.sin(t + p.o); g.fillStyle = '#cfe6ff'; g.beginPath(); g.arc(x, y, p.r, 0, 7); g.fill(); } }); });
  ScrollTrigger.refresh();
};
if (!calm) document.fonts.ready.then(start);

// A link to the page you are already on goes to its top instead of reloading
document.addEventListener('click', e => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hash || a.origin !== location.origin || a.pathname !== location.pathname) return;
  e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
});

// Page wipe
if (!calm) document.addEventListener('click', e => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.origin !== location.origin || (a.pathname === location.pathname && a.search === location.search)) return;
  e.preventDefault(); try { sessionStorage.setItem('azWipe', '1'); } catch {} root.classList.add('wipe-out'); setTimeout(() => { location.href = a.href; }, 520);
});
addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('wipe-out'); });
