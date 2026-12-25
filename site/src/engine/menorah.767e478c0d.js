import * as THREE from '../../vendor/three.module.min.js';
// The menorah of the Rambam (Beis HaBechirah 3:1-10), in amos, standing at the origin with its branches along z. Eighteen tefachim, six to an amah, from the floor up:
//   3 the legs and the flower, 2 smooth, 1 with a goblet, a knob and a flower, 2 smooth, then three knobs with two branches each and a smooth tefach between them, 2 smooth, and 3 with three goblets, a knob and a flower.
// Three legs, 22 goblets, 11 knobs and 9 flowers. The branches are straight, as he drew them. Which way the goblets stand isn't in the text: here the wide mouth is up.
const h = 1 / 6, V2 = a => a.map(p => new THREE.Vector2(...p)), lathe = (p, n = 14) => new THREE.LatheGeometry(V2(p), n);
const goblet = s => lathe([[.055, 0], [.06, .03], [.12, .125], [.125, .14], [.1, .13], [.05, .05]].map(([r, y]) => [r * s, y * s])); // wide at the mouth and narrow at the bottom
const knob = s => new THREE.SphereGeometry(.088 * s, 12, 9).scale(1, 1.2, 1); // a little longer than wide, like an egg with two round ends
const flower = s => lathe([[.05, 0], [.12, .045], [.17, .085], [.185, .08], [.175, .1], [.11, .07], [.04, .03]].map(([r, y]) => [r * s, y * s]), 16); // a bowl with its lip folded outward
export const TALL = 18 * h, BRANCH = [8.5, 10.5, 12.5].map(t => t * h), GAP = .42;
let made = null;
export function menorah() {
  if (made) return made; const parts = [], add = (g, y = 0) => { parts.push(g.translate(0, y, 0)); };
  add(lathe([[.062, 1.6 * h], [.062, 17 * h]], 12));
  add(lathe([[0, 1.5 * h], [.09, 1.5 * h], [.13, 1.75 * h], [.08, 2.1 * h], [.062, 2.3 * h]])); add(flower(1.1), 2.3 * h);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, c = new THREE.CatmullRomCurve3([[0, 1.85], [.2, 1.75], [.4, 1.05], [.52, .3], [.62, .12]].map(([r, y]) => new THREE.Vector3(r * Math.cos(a), y * h, r * Math.sin(a)))); parts.push(new THREE.TubeGeometry(c, 14, .055, 8), new THREE.SphereGeometry(.085, 10, 8).scale(1, .75, 1).translate(.62 * Math.cos(a), .38 * h, .62 * Math.sin(a))); }
  add(goblet(.62), 5 * h); add(knob(.62), 5.68 * h); add(flower(.55), 5.85 * h);
  for (const y of BRANCH) add(knob(1.05), y);
  for (let i = 0; i < 3; i++) add(goblet(.85), (15 + i * .66) * h); add(knob(.6), 17.1 * h); add(flower(.62), 17.25 * h);
  // The lowest pair reaches out the farthest, and all of them rise to the height of the middle.
  BRANCH.forEach((y, k) => { for (const s of [-1, 1]) { const z = s * (3 - k) * GAP, up = 17.2 * h - y, l = Math.hypot(z, up), lean = Math.atan2(z, up), arm = [new THREE.CylinderGeometry(.05, .05, l, 10).translate(0, l / 2, 0)];
    for (const [g, d] of [[goblet(.8), .66], [goblet(.8), .53], [goblet(.8), .4], [knob(.66), .22], [flower(.6), .14]]) arm.push(g.translate(0, l - d, 0)); parts.push(...arm.map(g => g.rotateX(lean).translate(0, y, 0))); } });
  for (let i = -3; i <= 3; i++) parts.push(lathe([[0, 0], [.08, .01], [.15, .08], [.16, .13], [.12, .12], [0, .06]]).translate(0, 17.25 * h, i * GAP));
  const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), out = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), uv: new Float32Array(n * 2) }, index = []; let at = 0;
  for (const g of parts) { for (const k in out) out[k].set(g.attributes[k].array, at * out[k].length / n); for (const i of g.index.array) index.push(i + at); at += g.attributes.position.count; g.dispose(); }
  made = new THREE.BufferGeometry(); for (const k in out) made.setAttribute(k, new THREE.BufferAttribute(out[k], k === 'uv' ? 2 : 3)); made.setIndex(index); made.userData.keep = true; return made;
}
