import * as THREE from '../../vendor/three.module.min.js';
import lambFig from '../figures/lamb.js';
import goatFig from '../figures/goat.js';
import bullFig from '../figures/bull.js';
import doveFig from '../figures/dove.js';
import { CM, C, unpack, join, dressed, rig, skinned, hash } from './figure.js';
// The animals: a lamb, a goat, a bull and a dove, each moved by bones. The lamb, goat and bull have the same bones in the same order, so a scene written for one works for the others:
// 0 body, 1 neck, 2 head, 3-4 front left leg, 5-6 front right, 7-8 back left, 9-10 back right, 11 tail, 12-13 ears.
const { sin, cos, abs, max, min, PI } = Math, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
const KINDS = {
  lamb: { fig: lambFig, r: 2, size: [1, 1], coats: [['#f1e8d6', '#e2cdb0', '#5c4a3a', '#c79a88', '#f1e8d6'], ['#efe3cc', '#cbb08e', '#4d3d30', '#b98676', '#efe3cc'], ['#f4eee2', '#6a5240', '#463629', '#a2776a', '#f4eee2']], kinds: [4, 0, 3, 3, 0, 4] },
  goat: { fig: goatFig, r: 2, size: [1, 1], coats: [['#3a2c22', '#4a382b', '#8a7a66', '#8a6458', '#211912'], ['#a8774c', '#b98a60', '#6d5c4a', '#a87468', '#5a3c26'], ['#d8cbb6', '#cdbb9f', '#75634f', '#b98676', '#8d7458']], kinds: [2, 0, 3, 3, 0, 2] },
  bull: { fig: bullFig, r: 4, size: [1, 1], coats: [['#7a4a2c', '#8a5b3a', '#cbbda2', '#4a3630', '#4a2c1a'], ['#9a6a40', '#a87a50', '#d2c6ae', '#6b4c42', '#6b4426'], ['#3a2a22', '#4a372c', '#bfb196', '#2f2422', '#1f1612']], kinds: [2, 0, 3, 3, 3, 2] },
  dove: { fig: doveFig, r: .9, size: [1, 1], coats: [['#c3beba', '#8d7f86', '#b0584c', '#c3beba', '#6e6a6c'], ['#d9cdbf', '#b59a94', '#a8544a', '#d9cdbf', '#8d7a6a'], ['#8f97a3', '#5f7470', '#b0584c', '#8f97a3', '#4a505a']], kinds: [1, 1, 3, 3, 0, 1] } };
// The same animals by age and sex: which body, whether it has horns, and how big it is next to the one that was sculpted.
const NAMES = { ewe: ['lamb', 0, .97], ram: ['lamb', 2, 1.2], nanny: ['goat', 0, .95], kid: ['goat', 0, .8], cow: ['bull', 1, .9], calf: ['bull', 0, .55] };
const made = new Map(), shapes = (k, bare) => { const id = k + (bare ? '-' : ''); if (!made.has(id)) made.set(id, join(Object.entries(KINDS[k].fig.parts).filter(([n]) => !bare || n !== 'horns').map(([, p]) => unpack(p)))); return made.get(id); };
// The horns of a grown ram, which curl back, down and forward again. `d` is the side.
const curl = d => { const P = Array.from({ length: 26 }, (_, i) => { const u = i / 25, a = 1.05 + u * 5, R = 7.6 - 2.6 * u; return new THREE.Vector3((27.5 + R * cos(a) - 35) * CM, (77 + R * sin(a) - 72) * CM, d * (3 + 8.5 * u ** .8) * CM); }), n = 60, m = 9, g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n, CM, m), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3(); for (let i = 0; i <= n; i++) { g.parameters.path.getPointAt(i / n, c); const w = (2.5 - 2 * (i / n) ** 1.3) * (1 + .07 * sin(i * 2.1)); for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(w).add(c); p.setXYZ(k, v.x, v.y, v.z); } } g.computeVertexNormals(); g.userData.keep = true; return g; }; let curls = null;
// kind: lamb (a male), ewe, ram, goat (a male), nanny, kid, bull, cow, calf, dove. The number decides the coat and small differences.
export function animal(kind, s, i = 0) {
  const name = kind, [body, horns, size] = NAMES[kind] || [kind, 1, 1]; kind = body; s *= size;
  const K = KINDS[kind], lods = shapes(kind, horns !== 1), col = C(...K.coats[i % K.coats.length]), c = [col[0], col[1], col[2], new THREE.Color('#140d08'), col[3], col[4]]; while (c.length < 34) c.push(c[0]);
  const mat = dressed(c.map((q, n) => new THREE.Vector4(q.r, q.g, q.b, K.kinds[n] ?? 1)), { beast: true }), bones = rig(K.fig), mesh = skinned(lods[0], mat, bones, null, K.r), g = new THREE.Group(); let level = 0; g.add(mesh); g.scale.setScalar(s); const J = K.fig.joints;
  const u = g.userData = { kind, name, walk: hash(i) * 6, k: 0, mesh, bones, phase: hash(i + 3) * 40, high: J[0][1] * CM, t: null, tail: 0, vt: 0, ears: [0, 0], look: 0, lookT: 0, at: 0, watch: null, near(d) { const n = d < 10 ? 0 : d < 28 ? 1 : 2; if (n !== level) mesh.geometry = lods[level = n]; }, face() {} };
  if (kind === 'lamb' || kind === 'goat' || kind === 'bull') { const big = kind === 'bull', eye = big ? [98, 120.3, 8.2, 2.75] : [42.4, 75.9, 3.7, 1.6], tip = big ? [112, 95, 0] : [53, 65, 0], tw = big ? 2.4 : 1, skin = new THREE.MeshStandardMaterial({ color: col[1], roughness: .9 }), pink = new THREE.MeshStandardMaterial({ color: '#d9808a', roughness: .35 }), at = (x, y, z) => [(x - J[2][0]) * CM, (y - J[2][1]) * CM, z * CM];
    const lids = [-1, 1].map(d => { const q = new THREE.Mesh(new THREE.SphereGeometry(eye[3] * CM, 12, 10), skin); q.position.set(...at(eye[0], eye[1], d * eye[2])); q.visible = false; bones[2].add(q); return q; }), tongue = new THREE.Mesh(new THREE.CapsuleGeometry(1.05 * CM * tw, 5 * CM * tw, 4, 10).rotateZ(PI / 2).scale(1, .45, 1), pink); tongue.position.set(...at(...tip)); tongue.visible = false; bones[2].add(tongue);
    u.face = (blink, lick) => { for (const q of lids) q.visible = blink > .4; tongue.visible = lick > .05; tongue.position.x = at(...tip)[0] + (lick * 4 - 1) * CM * tw; tongue.rotation.z = -.5 + 1.1 * lick; }; }
  if (horns === 2) { curls ||= [curl(1), curl(-1)]; const m = new THREE.MeshStandardMaterial({ color: '#b59c74', roughness: .7 }); for (const q of curls) { const h = new THREE.Mesh(q, m); h.castShadow = true; bones[2].add(h); } }
  return g;
}
export const lamb = (s, i = 0) => animal('lamb', s, i);
// Lying down after the shechitah: eyes closed, and the legs together.
export function still(g) { const u = g.userData, b = u.bones; for (const q of b.slice(1)) q.rotation.set(0, 0, 0); b[0].rotation.set(0, 0, 0); b[0].position.set(0, u.high, 0); [[3, .35], [5, .25], [7, -.35], [9, -.25]].forEach(([n, r]) => { b[n].rotation.z = -r; b[n + 1].rotation.z = n < 6 ? -.5 : .5; }); b[1].rotation.y = -.35; b[1].rotation.z = .15; b[2].rotation.y = -.1; u.face(1, 0); }
// On the way there: `d` is how far down it is, `q` how still. Until it is still it breathes, and moves its head and feet a little.
export function lay(g, d, q, k) { const u = g.userData, b = u.bones, was = b.map(o => o.rotation.clone()), high = b[0].position.y, live = (1 - q) * d; still(g); b.forEach((o, n) => { const r = o.rotation, w = was[n]; r.set(w.x + (r.x - w.x) * d, w.y + (r.y - w.y) * d, w.z + (r.z - w.z) * d); }); b[0].position.y = high + (u.high - high) * d; const T = k * 40, br = 1 + sin(T * .9) * .012 * live; b[0].scale.set(1, br, br); b[1].rotation.z += sin(T * .35) * .05 * live; for (const n of [3, 5, 7, 9]) b[n].rotation.z += sin(T * .5 + n) * .06 * live; }
// Walking and standing. k is how strong the stride is. Slowly it walks, one foot after another; quickly it trots, in diagonal pairs, and a lamb now and then skips.
// Standing, it breathes, shifts its feet, sniffs at the floor, looks round at people, chews, and flicks its ears and tail.
export function trot(g, k, t) {
  const u = g.userData; if (u.kind === 'dove') return peck(g, k, t); const b = u.bones, T = t + u.phase, dt = max(0, min(.1, t - (u.t ?? t))), i = 1 - k; u.t = t; const big = u.kind === 'bull', step = u.walk - (u.was ?? u.walk); u.was = u.walk; if (dt) u.rate = (u.rate || 0) + (abs(step) / dt - (u.rate || 0)) * min(1, dt * 6); const fast = ease(((u.rate || 0) - 5) / 4) * k, p = u.walk;
  const legs = [[3, 0, 1], [5, PI, 1], [7, PI * (.5 + .5 * fast), 0], [9, PI * (1.5 - .5 * fast) - PI * 2 * 0, 0]]; let low = 0;
  for (const [n, off, front] of legs) { const q = p + off, swing = max(0, cos(q)), a = sin(q) * (.42 + .2 * fast) * k * (big ? .8 : 1), bend = swing * (.75 + .55 * fast) * k; b[n].rotation.set(0, 0, a + (front ? bend * .35 : -bend * .1)); b[n + 1].rotation.set(0, 0, (front ? -1 : 1) * bend * (front ? 1.25 : .85)); }
  const foot = max(0, sin(T * .21) - .93) * 14 * i, hop = u.kind !== 'bull' ? fast * max(0, sin(T * .7) - .55) * 2.2 : 0; if (foot > 0) { const n = [3, 7, 5, 9][Math.floor(T / 30) % 4]; b[n].rotation.z += .5 * foot * abs(sin(T * 5)); b[n + 1].rotation.z += (n < 6 ? -.9 : .7) * foot * abs(sin(T * 5)); } // lifts a foot and puts it down again
  b[0].position.set(0, u.high + (abs(sin(p)) * (.02 + .05 * fast) * k + hop * abs(sin(p)) * .16 - .012 * k) * (big ? 1.6 : 1), 0); b[0].rotation.set(sin(p) * .035 * k + sin(T * .4) * .012 * i, sin(p + 1) * .04 * k, sin(p * 2) * .02 * k + hop * .12 * sin(p)); const br = 1 + sin(T * (big ? 1.5 : 2.3)) * .008; b[0].scale.set(1, br, br); 
  // the head: sniffing at the floor, or looking at something
  const sniff = u.watch ? 0 : ease((sin(T * .17) - .45) * 3) * i * ease(1 - low); let yaw = 0; if (u.watch) { const w = u.wp ||= new THREE.Vector3(); w.copy(u.watch); g.worldToLocal(w); yaw = Math.atan2(-w.z, w.x); if (abs(yaw) > 2) yaw = 0; yaw = max(-1.2, min(1.2, yaw)); } else { if ((u.lookT -= dt) < 0) { u.lookT = 1 + Math.random() * 4; u.at = Math.random() < .35 ? 0 : (Math.random() - .5) * 1.7; } yaw = u.at * i * (1 - sniff) * (big ? .6 : 1); }
  u.look += (yaw - u.look) * min(1, dt * (big ? 2.5 : 6)); b[1].rotation.set(0, u.look * .45, sin(T * .5) * .04 * i + sin(p * 2 + .6) * (big ? .05 : .07) * k - sniff * (big ? .75 : 1.15) + (u.watch ? .1 : 0)); b[2].rotation.set(sin(T * .43) * .05 * i, u.look * .5, sin(T * .8) * .04 - .05 - sin(p * 2 + .6) * .04 * k + sniff * (.25 + .08 * sin(T * 6)) + (big ? .012 : .02) * sin(T * 7) * i * (sin(T * .5) > 0 ? 1 : 0));
  // ears turn and flick, and the tail follows the body and swats
  const fl = (n, a, w) => sin(T * w) * .42 * (sin(T * a + n * 2) > .92 ? 1 : 0); b[12].rotation.set(fl(0, .9, 27) + sin(T * .6) * .12 - fast * .25 + sin(p * 2) * .12 * k, .15 * sin(T * .33), 0); b[13].rotation.set(fl(1, .7, 25) - sin(T * .5 + 1) * .12 + fast * .25 - sin(p * 2) * .12 * k, .15 * sin(T * .41), 0);
  const wag = u.kind === 'goat' ? (sin(T * .8) > .3 ? 1 : .1) * .5 : big ? .3 : .22, goal = (sin(T * (big ? 1.7 : u.kind === 'goat' ? 15 : 7)) * wag * (sin(T * .7) > .1 || k > .3 ? 1 : .2)); u.vt += ((goal - u.tail) * 60 - u.vt * 8) * dt; u.tail += u.vt * dt; b[11].rotation.set(big ? 0 : u.tail * .7, big ? u.tail * .5 : 0, big ? (abs(u.tail) * .3) : 0); if (big) b[11].rotation.x = u.tail;
  u.face(sin(T * 1.1) > .985 || sin(T * .37 + 2) > .996 ? 1 : 0, u.kind !== 'goat' && sin(T * .29) > .97 ? .5 + .5 * sin(T * 9) : 0);
}
// A dove: u.fly from 0 (walking, wings folded) to 1 (flying).
export function peck(g, k, t) {
  const u = g.userData, b = u.bones, T = t + u.phase, f = u.fly || 0, fold = 1 - f, p = ease((sin(T * .9) - .3) * 3) * (1 - k) * fold, tap = p * abs(sin(T * 8)), beat = sin(T * 24) * f, nod = k * fold;
  b[0].position.set(0, u.high + .01 * abs(sin(T * 12)) * nod - f * cos(T * 24) * .03, 0); b[0].rotation.set(0, 0, -.5 * p - .2 * tap + .15 * f); b[1].rotation.set(0, sin(T * 1.7) > .2 ? sin(T * .8) * .8 * fold * (1 - p) : 0, -.9 * p - .5 * tap); b[1].position.x = (7 + 1.6 * sin(T * 12) * nod) * CM;
  for (const [n, s] of [[2, -1], [4, 1]]) { b[n].rotation.order = 'YXZ'; b[n].rotation.set(s * (-.9 * beat + .1 * f) + s * .5 * fold, s * -1.38 * fold, 0); b[n + 1].rotation.set(s * (-.5 * sin(T * 24 - 1) * f), s * -.1 * fold, 0); b[n].scale.set(1, 1, 1 - .42 * fold); }
  b[6].rotation.z = -.15 * p + .2 * f * sin(T * 3); b[6].scale.z = 1 + .8 * f;
}
