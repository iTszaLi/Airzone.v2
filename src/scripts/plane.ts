/** A small twin-engine passenger jet, one unit long, nose along +X and up along +Y. Built in code, so nothing extra is downloaded. */
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const paint = (g: T.BufferGeometry, c: string, edit?: (x: number, y: number, z: number) => string | null) => { const n = g.index ? g.toNonIndexed() : g, p = n.getAttribute('position'), a = new Float32Array(p.count * 3), k = new T.Color(); for (let i = 0; i < p.count; i++) k.set(edit?.(p.getX(i), p.getY(i), p.getZ(i)) ?? c).toArray(a, i * 3); n.setAttribute('color', new T.BufferAttribute(a, 3)); n.deleteAttribute('uv'); return n; };
/** A flat tapered panel (wing or tail) from a root and tip edge: [front, back] positions along the body */
const panel = (root: [number, number], tip: [number, number], reach: number, thick: number) => { const s = new T.Shape(); s.moveTo(root[0], 0); s.lineTo(tip[0], reach); s.lineTo(tip[1], reach); s.lineTo(root[1], 0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: thick * .4, bevelSize: thick * .5, bevelSegments: 1 }); g.translate(0, 0, -thick / 2); return g; };

export function makePlane() {
  const white = '#ffffff', grey = '#c3ccd8', parts: T.BufferGeometry[] = [], R = .052;
  const outline = [[-.5, .006], [-.44, .018], [-.34, .036], [-.22, R], [0, R], [.3, R], [.38, .047], [.44, .036], [.48, .02], [.497, .008], [.5, 0]].map(([x, r]) => new T.Vector2(r, x));
  const tube = new T.LatheGeometry(new T.SplineCurve(outline).getPoints(44).map(v => new T.Vector2(Math.max(0, v.x), v.y)), 22); tube.rotateZ(-Math.PI / 2);
  // Tail sweeps up; cabin windows and cockpit glass are painted on
  const p = tube.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x < -.2) p.setY(i, p.getY(i) + (-.2 - x) * .1); } tube.computeVertexNormals();
  parts.push(paint(tube, white, (x, y, z) => x > .425 && x < .47 && y > .012 ? '#15243c' : y < -.03 ? grey : x > -.3 && x < .39 && y > .006 && y < .02 && Math.abs(z) > .04 ? '#7f92ad' : null));
  for (const s of [-1, 1]) {
    const wing = panel([.12, -.09], [-.12, -.17], .46, .011); wing.rotateX(Math.PI / 2 * s); wing.rotateX(-.09 * s); wing.translate(0, -.022, .02 * s); parts.push(paint(wing, '#eef2f7'));
    const tip = panel([-.12, -.17], [-.165, -.2], .055, .005); tip.translate(0, .02, .478 * s); parts.push(paint(tip, '#ff7a35'));
    const fin = panel([-.385, -.47], [-.47, -.505], .165, .007); fin.rotateX(Math.PI / 2 * s); fin.translate(0, .03, .008 * s); parts.push(paint(fin, '#eef2f7'));
    const pod = new T.CylinderGeometry(.026, .019, .115, 16); pod.rotateZ(-Math.PI / 2); pod.translate(.085, -.055, .165 * s); parts.push(paint(pod, '#dfe5ed')); const lip = new T.CylinderGeometry(.0268, .0268, .012, 16); lip.rotateZ(-Math.PI / 2); lip.translate(.145, -.055, .165 * s); parts.push(paint(lip, '#5d6b80'));
  }
  const tail = panel([-.35, -.475], [-.475, -.525], .17, .009); tail.translate(0, .045, 0); parts.push(paint(tail, white, (_x, y) => y > .1 ? '#ff7a35' : null));
  return mergeGeometries(parts.map(g => { g.computeVertexNormals(); return g; }))!;
}
/** The same outline pressed flat, for the shadow on the ground */
export function makeShadow(plane: T.BufferGeometry) { const g = plane.clone(); g.scale(1, .001, 1); g.deleteAttribute('color'); g.deleteAttribute('normal'); return g; }
