/** The ship, trailer and container stack on the home map. Pre-rendered from 3D models with the map's own camera and light (tools/map-vehicles),
 *  moved in map coordinates so they stay on their sea lane and road at every screen size. */
import meta from '../data/map-vehicles.json';
type View = { s: number; vx: number; vy: number; W: number };
type Kind = 'ship' | 'ship-east' | 'ship-west' | 'truck';
/** The part of each route used, [start, end] from 0 to 1, chosen so vehicles never pass under a place name. */
const part: Record<Kind, Record<'big' | 'wide' | 'mid' | 'small', [number, number]>> = { ship: { big: [.12, .93], wide: [.12, .93], mid: [.02, .5], small: [.18, .38] }, 'ship-east': { big: [0, 1], wide: [0, 1], mid: [0, 1], small: [0, 1] }, 'ship-west': { big: [0, 1], wide: [0, 1], mid: [0, 1], small: [0, 1] }, truck: { big: [.43, .68], wide: [.25, .63], mid: [.14, .56], small: [.16, .58] } };
const lap = { ship: 38, 'ship-east': 46, 'ship-west': 52, truck: 26 }, first = { ship: .45, 'ship-east': .4, 'ship-west': .3, truck: .3 }, TILT = Math.sin(43 * Math.PI / 180);

export function startFleet(net: HTMLElement, calm: boolean) {
  let view: View | null = null, clock = 0, last = 0;
  const units = [...net.querySelectorAll<HTMLElement>('[data-ride]')].map(el => {
    const kind = el.dataset.ride as Kind, path = net.querySelector<SVGPathElement>(`[data-way=${kind}]`)!, len = path.getTotalLength(), N = 160;
    const pts = Array.from({ length: N + 1 }, (_, i) => { const p = path.getPointAtLength(len * i / N); return [p.x, p.y]; });
    return { el, kind, m: meta[kind], lit: [...net.querySelectorAll<SVGPathElement>(`[data-lit=${kind}]`)], pts, N, frame: -1 };
  }), still = [...net.querySelectorAll<HTMLElement>('[data-stack]')];
  const width = () => view!.W > 900 ? { ship: 66, 'ship-east': 64, 'ship-west': 58, truck: 54, stack: 25 } : { ship: 38, 'ship-east': 36, 'ship-west': 34, truck: 34, stack: 16 }, grow = () => view!.W > 900 ? Math.min(1.45, Math.max(.9, view!.s / 1.07)) : Math.min(1.5, Math.max(1, view!.s / .5));
  const draw = () => {
    if (!view) return; const { s, vx, vy, W } = view, size = W > 1500 ? 'big' : W > 1240 ? 'wide' : W > 900 ? 'mid' : 'small';
    for (const u of units) {
      const k = calm ? .5 : (clock / lap[u.kind] + first[u.kind]) % 1, [a, b] = part[u.kind][size], t = a + (b - a) * k, f = t * u.N, i = Math.min(u.N - 1, Math.floor(f)), q = f - i, A = u.pts[i], B = u.pts[i + 1];
      const x = (A[0] + (B[0] - A[0]) * q - vx) * s, y = (A[1] + (B[1] - A[1]) * q - vy) * s, C = u.pts[Math.max(0, i - 4)], D = u.pts[Math.min(u.N, i + 5)];
      const deg = (Math.atan2((C[1] - D[1]) / TILT, D[0] - C[0]) * 180 / Math.PI + 360) % 360, n = Math.max(0, Math.min(u.m.n - 1, Math.round((deg - u.m.from) / u.m.step)));
      if (n !== u.frame) { u.frame = n; u.el.style.backgroundPosition = `${u.m.cols > 1 ? n % u.m.cols / (u.m.cols - 1) * 100 : 0}% ${u.m.rows > 1 ? Math.floor(n / u.m.cols) / (u.m.rows - 1) * 100 : 0}%`; }
      const o = Math.min(1, k / .07, (1 - k) / .07); u.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%)`; u.el.style.opacity = o.toFixed(3);
      u.lit.forEach(l => { const long = Number(l.dataset.long); l.style.strokeDasharray = `${long} 300`; l.style.strokeDashoffset = (long - t * 100).toFixed(2); l.style.opacity = (o * .9).toFixed(3); });
    }
  };
  const loop = (now: number) => { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!net.classList.contains('live') || net.classList.contains('off') || net.classList.contains('away') || document.hidden) return; clock += dt; draw(); };
  if (!calm) requestAnimationFrame(loop);
  return (v: View) => { view = v; const w = width(), g = grow();
    units.forEach(u => { const px = w[u.kind] * g * u.m.scale; u.el.style.width = `${px}px`; u.el.style.height = `${px * u.m.h / u.m.w}px`; });
    still.forEach(e => { const m = meta.stack, px = w.stack * g * m.scale; e.style.width = `${px}px`; e.style.height = `${px * m.h / m.w}px`; e.style.transform = `translate(${(Number(e.dataset.x) - v.vx) * v.s}px,${(Number(e.dataset.y) - v.vy) * v.s}px) translate(-50%,-50%)`; }); draw(); };
}
