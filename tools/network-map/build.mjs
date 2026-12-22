/**
 * Rebuilds the homepage network map geography (src/data/network-map.json).
 *   npm i --no-save world-atlas topojson-client d3-geo && node tools/network-map/build.mjs
 * Natural Earth borders are projected (Mercator), then tilted once here, so the browser only draws finished 2D shapes.
 * relief.py bakes the terrain picture with the same matrix.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature, mesh } from 'topojson-client';
import { geoMercator, geoPath } from 'd3-geo';
const world = JSON.parse(readFileSync(createRequire(import.meta.url).resolve('world-atlas/countries-50m.json')));
const D = Math.PI / 180, unit = 27, C = [48.2, 23.6], focus = [1060, 500], tilt = 47 * D, turn = -9 * D, f = 2300, lift = 13;
const plane = geoMercator().center(C).translate([0, 0]).scale(unit / D).clipExtent([[-1250, -1150], [1300, 900]]);
const s = Math.sin, c = Math.cos;
// Homography from the flat map to the tilted picture
const H = [
  [c(turn) - focus[0] * s(turn) * s(tilt) / f, -s(turn) - focus[0] * c(turn) * s(tilt) / f, focus[0]],
  [s(turn) * c(tilt) - focus[1] * s(turn) * s(tilt) / f, c(turn) * c(tilt) - focus[1] * c(turn) * s(tilt) / f, focus[1]],
  [-s(turn) * s(tilt) / f, -c(turn) * s(tilt) / f, 1],
];
const bend = (x, y) => { const w = H[2][0] * x + H[2][1] * y + 1; return [(H[0][0] * x + H[0][1] * y + H[0][2]) / w, (H[1][0] * x + H[1][1] * y + H[1][2]) / w]; };
const draw = (geo, min) => { let d = '', px = 0, py = 0, sx = 0, sy = 0; const p = (k, x, y) => { d += `${k}${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`; px = x; py = y; };
  geoPath(plane, { moveTo(x, y) { [sx, sy] = bend(x, y); p('M', sx, sy); }, lineTo(x, y) { const [a, b] = bend(x, y); if (Math.hypot(a - px, b - py) >= min) p('L', a, b); }, closePath() { d += 'Z'; }, arc() {} })(geo); return d; };
const gulf = { 682: 'sa', 784: 'ae', 414: 'kw', 634: 'qa', '048': 'bh', 512: 'om' }, all = world.objects.countries;
const out = { lift, H, plane: { unit, center: C }, gulf: {}, land: draw(feature(world, world.objects.land), 1.6), borders: draw(mesh(world, all, (a, b) => a !== b), 1.6), places: {} };
for (const g of all.geometries) if (gulf[g.id]) out.gulf[gulf[g.id]] = draw(feature(world, g), .9);
for (const [k, lat, lng] of [['riyadh', 24.71, 46.68], ['jeddah', 21.49, 39.19], ['jubail', 27.0, 49.62], ['dammam', 26.43, 50.10], ['kuwait', 29.37, 47.98], ['bahrain', 26.2, 50.55], ['qatar', 25.29, 51.53], ['uae', 24.45, 54.38], ['oman', 23.59, 58.41]]) { const [x, y] = bend(...plane([lng, lat])); out.places[k] = [Math.round(x * 10) / 10, Math.round((y - lift) * 10) / 10]; }
writeFileSync(new URL('../../src/data/network-map.json', import.meta.url), JSON.stringify(out));
console.log(out.places, 'KB', JSON.stringify(out).length / 1024 | 0);
