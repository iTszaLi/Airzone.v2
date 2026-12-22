import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { startNetwork } from './network';
gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.querySelector<HTMLElement>('.hero')!, lines = [...hero.querySelectorAll<HTMLButtonElement>('[data-mode]')], says = [...hero.querySelectorAll<HTMLElement>('[data-say]')];
let globe: { set(m: 'log' | 'trv'): void } | null = null, mode: 'log' | 'trv' = 'log';
const setMode = (m: 'log' | 'trv') => {
  if (m === mode && hero.dataset.now) return; mode = m; hero.dataset.now = m;
  lines.forEach(l => l.setAttribute('aria-pressed', String(l.dataset.mode === m)));
  says.forEach(s => { const on = s.dataset.say === m; s.classList.toggle('on', on); s.inert = !on; });
  network.active(m === 'log'); globe?.set(m);
};
const network = startNetwork(hero.querySelector<HTMLElement>('[data-net]')!, calm);
setMode('log');
const at = () => { const r = hero.getBoundingClientRect(); return Math.max(0, -r.top) / Math.max(1, r.height - innerHeight); };
addEventListener('scroll', () => setMode(at() > .42 ? 'trv' : 'log'), { passive: true }); setMode(at() > .42 ? 'trv' : 'log');
lines.forEach(l => l.addEventListener('click', () => { const run = hero.offsetHeight - innerHeight; scrollTo({ top: hero.offsetTop + run * (l.dataset.mode === 'trv' ? .75 : 0), behavior: calm ? 'auto' : 'smooth' }); setMode(l.dataset.mode as 'log'); }));
// The 3D Earth is only needed once the visitor scrolls on, so it loads after the map has opened or at the first scroll
let asked = false; const earth = () => { if (asked) return; asked = true; removeEventListener('scroll', earth); let gl = false; try { gl = !!document.createElement('canvas').getContext('webgl2'); } catch {} if (!gl) return hero.classList.add('flat'); void import('./globe').then(g => { globe = g.startGlobe(hero.querySelector('.globe')!, hero.querySelector('.pins')!, calm); globe.set(mode); }).catch(() => hero.classList.add('flat')); };
addEventListener('scroll', earth, { passive: true }); setTimeout(earth, 6500); if (scrollY > 40) earth();

if (!calm) {
  gsap.utils.toArray<HTMLElement>('.world').forEach(w => {
    const img = w.querySelector('.world-img');
    gsap.fromTo(w, { clipPath: 'inset(8% 5% 0% 5% round 56px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.fromTo(img, { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.vowline span', { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.vowline', start: 'top 78%', end: 'bottom 52%', scrub: true } });
  gsap.fromTo('.vowscene img', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.vowscene', start: 'top bottom', end: 'bottom top', scrub: true } });
}
// Light follows the pointer across the service tiles
document.querySelectorAll<HTMLElement>('.tile').forEach(t => t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(), g = t.querySelector<HTMLElement>('.shine'); if (g) g.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; }));
const rail = document.querySelector<HTMLElement>('.rail'); document.querySelectorAll<HTMLElement>('[data-rail]').forEach(b => b.addEventListener('click', () => rail?.scrollBy({ left: Number(b.dataset.rail) * (rail.firstElementChild!.clientWidth + 20), behavior: calm ? 'auto' : 'smooth' })));
