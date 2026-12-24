import * as THREE from '../../../vendor/three.module.min.js';
import { GRIPS, CARRY } from '../../people/hold.js';
import { face } from '../../engine/actors.js';
import { life, keys } from './life.js';
// How the actions of the night are staged. The shapes are those of SCENES and SHOWS in the engine: places are [forward, up, right] in amos.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, on = (k, a, b, s = .06) => ease((k - a) / s) * ease((b - k) / s), sin = Math.sin;
const hush = v => document.body.classList.toggle('hush', v);
// The screen goes light and comes back between two moments of the scene. Dressing and immersing are not shown.
const veil = (a, k, from, to) => { const v = k > from && k < to; if (a.veiled !== v) { a.veiled = v; hush(v); } };
Object.assign(GRIPS, { 'rooms-keys': { R: { p: [0, .13, .03], n: [0, 0, -1], d: [1, -.3, 0], curl: .85 } }, 'rooms-torch': { R: { p: [0, -.25, .04], n: [0, 0, -1], d: [1, .1, 0], curl: .9 } } }); Object.assign(CARRY, { 'rooms-keys': { at: [.5, 1.85, .45], one: 1, size: 1 }, 'rooms-torch': { at: [.75, 2.35, .5], one: 1, size: 1 } });
export const props = {
  'rooms-keys': () => keys(THREE),
  'rooms-torch'() { const g = new THREE.Group(), add = (geo, m, y) => { const q = new THREE.Mesh(geo, m); q.position.y = y; g.add(q); return q; }; add(new THREE.CylinderGeometry(.045, .032, 1.4, 8), new THREE.MeshStandardMaterial({ color: '#5b3b22', roughness: .9 }), 0).castShadow = true; add(new THREE.CylinderGeometry(.1, .06, .24, 10), new THREE.MeshStandardMaterial({ color: '#2b2019', roughness: 1 }), .74); add(new THREE.ConeGeometry(.12, .5, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, .62, .1) }), 1.05); add(new THREE.ConeGeometry(.06, .3, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, .5) }), .98); return g; },
};
const kneel = k => k < .84 ? 'wash' : null, up = (a, c, gap, k) => { const d = Math.max(0, a.S.d - gap * a.s) * ease(k / .2); return { x: a.S.x + a.S.f.x * d, z: a.S.z + a.S.f.z * d }; };
const low = [[0, [1.2, 2.3, 3], [.9, .5, 0], { to: [1.1, 1.7, 2.4] }]];
export const scenes = {
  // He lifts the slab by its ring, and the keys hang there on their chain.
  'rooms-keys': { len: 4.4, pose: kneel, shots: low, root: (a, c, k) => up(a, c, 1.35, k), hands: (a, c, k) => ({ R: V(c.aim.x, c.aim.y + .1 + .7 * ease((k - .3) / .25), c.aim.z), L: a.B(.9, .8, -.4), k: on(k, .12, .84) }), tick(a, c, k) { life.lift = ease((k - .3) / .25); life.held = k > .68; a.at(.32, 's', () => a.sound.fx?.('stone')); a.at(.66, 'k', () => a.sound.fx?.('coins', { vol: .4 })); if (k > .68) a.hold('rooms-keys', a.R.clone().add(V(0, -.1, 0)), { grip: false }); if (k > .98) { life.lift = 0; life.held = false; } } },
  'rooms-back': { len: 4.8, pose: kneel, shots: low, root: (a, c, k) => up(a, c, 1.35, k), hands: (a, c, k) => ({ R: V(c.aim.x, c.aim.y + .1 + .7 * (1 - ease((k - .42) / .2)), c.aim.z), L: a.B(.9, .8, -.4), k: on(k, .1, .84) }), tick(a, c, k) { life.lift = 1 - ease((k - .42) / .2); life.held = k < .3; life.spread = k > .74; if (k < .3) a.hold('rooms-keys', a.R.clone().add(V(0, -.1, 0)), { grip: false }); a.at(.3, 'k', () => a.sound.fx?.('coins', { vol: .4 })); a.at(.6, 's', () => a.sound.fx?.('stone')); a.at(.74, 'c', () => a.sound.fx?.('cloth')); if (k > .98) { life.spread = false; life.lift = 0; } } },
  // The lock is on the inside.
  'rooms-lock': { len: 3, pose: () => null, shots: [[0, [-1.4, 3.3, 2.3], [1.6, 2.4, 0], { to: [-.9, 3.1, 1.9] }]], root: (a, c, k) => up(a, c, 1.3, k), hands: (a, c, k) => ({ R: V(c.aim.x, a.y + 2.35 * a.s, c.aim.z - .35), k: on(k, .12, .84) }), tick(a, c, k) { if (k < .9) a.hold('rooms-keys', a.R.clone().add(V(0, -.1, 0)), { grip: false }); a.at(.45, 't', () => a.sound.fx?.('tap')); a.at(.62, 'u', () => a.sound.fx?.('clang', { vol: .25 })); } },
  'rooms-fold': { len: 4.6, pose: k => k > .6 && k < .9 ? 'wash' : null, shots: [[0, [-.9, 3.3, 3.6], [.6, 1.8, 0]], [.36, [.4, 2.2, 2.7], [1.3, .3, 0], { to: [.6, 1.6, 2.2] }]], tick(a, c, k) { veil(a, k, .04, .46); a.at(.2, 'c', () => a.sound.fx?.('cloth')); life.folded = k > .4 && k < .98; } },
  'rooms-dress': { len: 3.6, pose: () => null, shots: [[0, [2.8, 3, 1.8], [0, 2.2, 0], { to: [2.6, 2.9, 1.5] }]], tick(a, c, k) { veil(a, k, .04, .62); a.at(.2, 'c', () => a.sound.fx?.('cloth')); } },
  // He lies down over the slab, with nothing under him but the cloth. The night goes by.
  'rooms-sleep': { len: 8.5, pose: () => null, shots: [[0, [1.6, 2.6, 3.4], [.6, .8, 0], { to: [1.8, 2, 3] }], [.3, [-1.6, 3.4, 5.4], [.6, .6, 0], { to: [-1.9, 4.6, 6.4] }], [.88, [2.6, 2.6, 2.2], [.8, 1.4, 0]]],
    root: (a, c, k) => { const q = ease(k / .1), f = c.aim; return { x: a.S.x + (f.x - a.S.x) * q, z: a.S.z + (f.z - a.S.z) * q, face: Math.PI / 2 }; }, limbs(b, k, t, q, a) { const d = on(k, .08, .9, .08), u = a.c.body.userData; u.tilt.rotation.z = 1.5 * d; u.tilt.position.set(1.2 * d, .34 * d, 0); },
    tick(a, c, k) { const w = life.w; if (k > .12 && k < .86) face(c.body, 'asleep', 1); a.at(.06, 'c', () => a.sound.fx?.('cloth')); if (k > .3) { const h = 12.7 + 8.6 * ease((k - .3) / .5); if (w.hour < h) w.hour = h; } veil(a, k, .46, .78); } },
  // He goes down the steps, and the picture turns away until he is out again.
  'rooms-immerse': { len: 6, pose: () => null, shots: [[0, [-3.4, 3.6, 2.2], [3, 1, 0], { to: [-2.6, 3.4, 1.8] }]], tick(a, c, k) { veil(a, k, .16, .8); a.at(.3, 's', () => a.sound.fx?.('splash')); a.at(.62, 'd', () => a.sound.fx?.('drops')); } },
  'rooms-warm': { len: 4, pose: () => null, shots: [[0, [1, 2.9, 3.6], [.9, 1.9, 0], { to: [.8, 2.6, 2.9] }]], hands: (a, c, k) => ({ L: a.B(1, 2.05 + .05 * sin(a.t * 5), -.3), R: a.B(1, 2.05 - .05 * sin(a.t * 5), .3), k: on(k, .08, .92) }), limbs(b, k, t, q) { b.spine.rotation.z -= .12 * on(k, .1, .9) * q; } },
  'rooms-open': { len: 2.6, pose: () => null, shots: [[0, [-1.6, 3.3, 2.4], [1.8, 2.4, 0], { to: [-1.2, 3.2, 2] }]], hands: (a, c, k) => ({ R: a.B(1.1, 2.3, .3), k: on(k, .1, .8) }), tick(a) { a.at(.4, 'g', () => a.sound.fx?.('gate', { vol: .5 })); } },
  'rooms-greet': { len: 3.4, talk: 1, pose: () => null, shots: [[0, [.9, 3.1, 4.2], [1, 2.4, 0], { to: [.9, 2.9, 3.5] }]], hands: (a, c, k) => ({ L: a.B(.8, 2.7 + .06 * sin(a.t * 6), -.5), k: on(k, .1, .8) }) },
};
export const shows = Object.fromEntries(Object.keys(scenes).map(k => [k, {}]));
