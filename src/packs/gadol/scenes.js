import * as THREE from '../../../vendor/three.module.min.js';
import { helpers } from './place.js';
// How the Kohen Gadol's actions are staged. Places are [forward, up, right] in amos.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, on = (k, a, b, s = .06) => ease((k - a) / s) * ease((b - k) / s), sin = Math.sin;
// Puts a person of the mission beside the player, looking the way he looks.
const beside = (a, c, id, f, r, amt = 1) => { const g = helpers.get(id); if (!g) return null; const p = a.B(f, 0, r); g.position.lerp(V(p.x, a.y, p.z), Math.min(1, amt)); g.rotation.y = c.me.face + Math.PI / 2; return g; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o }), mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; return q; };
const lathe = (p, m) => { const q = new THREE.Mesh(new THREE.LatheGeometry(p.map(v => new THREE.Vector2(...v)), 28), m); q.castShadow = true; return q; };
export const props = {
  'gadol-dough'() { const g = new THREE.Group(), q = mesh(new THREE.SphereGeometry(.42, 20, 14), std('#ecdcb2'), 0, .24, 0); q.scale.set(1.15, .6, 1); g.add(q); return g; },
  'gadol-tray'() { const g = new THREE.Group(), m = std('#dfae66'); g.add(mesh(new THREE.BoxGeometry(1.7, .07, 1.2), std('#8a5a36'))); for (let i = 0; i < 12; i++) g.add(mesh(new THREE.CylinderGeometry(.16, .17, .1, 16), m, (i % 4 - 1.5) * .38, .09, (Math.floor(i / 4) - 1) * .37)); return g; },
  'gadol-pan'() { return lathe([[0, 0], [.5, 0], [.56, .09], [.52, .09], [.47, .03], [0, .03]], std('#3a3a40', { metalness: .8, roughness: .5, side: THREE.DoubleSide })); },
};
const work = (kind, o = {}) => ({ len: o.len || 4, pose: () => null, shots: [[0, [.7, 3.1, 3.1], [1.2, 1.8, 0], { to: [.9, 2.8, 2.5] }], [.5, [-.2, 3.6, 1.2], [1.6, 1.7, 0], { to: [.1, 3.3, 1] }]],
  hands(a, c, k) { const w = sin(a.t * (o.speed || 6)); return { L: V(c.aim.x, c.aim.y + .35 + .12 * w, c.aim.z).addScaledVector(a.right, -.32 + .1 * w), R: V(c.aim.x, c.aim.y + .35 - .12 * w, c.aim.z).addScaledVector(a.right, .32 + .1 * w), k: on(k, .03, .97) }; },
  limbs(b, k, t, q) { b.spine.rotation.z -= (.16 + .05 * sin(t * 6)) * q; b.head.rotation.z -= .15 * q; },
  tick(a, c, k) { const g = a.hold(kind, V(c.aim.x, c.aim.y + .05, c.aim.z), { size: 1.1 }); if (o.knead) g.scale.y *= 1 + .16 * sin(a.t * 6); if (o.steam && Math.random() < .3) a.puff(V(c.aim.x, c.aim.y + .4, c.aim.z), V((Math.random() - .5) * .4, 1.5, (Math.random() - .5) * .4), '#f4f1ea', .22, 1.6, { opacity: .5, grow: 1.4 }); if (o.oil && k > .1 && k < .6) { a.hold('jug', a.R.clone().add(V(0, .1, 0)), { size: .8, tip: -1.2 }); a.drop(a.R.clone(), V(0, -.5, 0), '#e8c040', .03, { floor: c.aim.y + .1, life: .8 }); } } });
export const scenes = {
  // Three hold him: one at the right, one at the left, and one behind him by the stones of the ephod.
  'gadol-bow': { len: 6, pose: k => k > .22 && k < .82 ? 'bow' : null, shots: [[0, [4, 3.2, 3.4], [0, 2.2, 0], { to: [3.6, 3, 3] }], [.24, [3.4, 1.8, 3], [.3, 1.2, 0], { to: [3.8, 1.4, 2.4] }], [.55, [-5.4, 5.6, 1.6], [1, 1, 0], { to: [-6, 6.2, 1] }]],
    tick(a, c, k) { const in_ = ease(k / .12); for (const [id, f, r, s] of [['right', -.1, 1.15, 'L'], ['left', -.1, -1.15, 'R'], ['behind', -1.35, 0, 'R']]) { const g = beside(a, c, id, f, r, in_); if (!g) continue; const h = 1 - on(k, .26, .82), low = V(0, -1.5 * on(k, .26, .82), 0); a.reach(g, s, a.B(id === 'behind' ? -.25 : 0, 2.6, r * .3).add(low), on(k, .1, .98)); if (id === 'behind') a.reach(g, 'L', a.B(-.25, 2.6, -.25).add(low), on(k, .1, .98)); g.userData.bones.spine.rotation.z -= .45 * (1 - h); } } },
  // In the middle of the ramp the segan takes his right hand, and brings him up.
  'gadol-hand': { len: 3.4, pose: () => null, shots: [[0, [3.4, 3.2, 2.6], [0, 2.2, .4], { to: [3, 3, 2] }]], tick(a, c, k) { const g = beside(a, c, 'segan', .05, 1.2, ease(k / .2)); if (g) { a.reach(g, 'L', a.B(.55, 2.05, .62), on(k, .15, 1.1)); g.userData.bones.head.rotation.y -= .4 * on(k, .2, .7); } }, hands: (a, c, k) => ({ R: a.B(.55, 2.1, .55), k: on(k, .15, 1.1) }) },
  // The first kohen hands him the limbs, and he leans on them with both hands.
  'gadol-lean': { len: 4.2, pose: () => null, shots: [[0, [2.8, 3.3, 2.8], [.8, 2, 0], { to: [2.5, 3, 2.2] }]], hands: (a, c, k) => ({ L: a.B(1.15, 2.05 - .1 * on(k, .35, .95), -.24), R: a.B(1.15, 2.05 - .1 * on(k, .35, .95), .24), k: on(k, .2, 1.1) }), limbs(b, k, t, q) { b.spine.rotation.z -= .2 * on(k, .35, .95) * q; },
    tick(a, c, k) { const g = helpers.get('first'); if (g) { const p = a.B(2.3, 0, .35), f = ease(k / .16); g.position.lerp(V(p.x, a.y, p.z), f); g.rotation.y = c.me.face - Math.PI / 2; for (const s of 'LR') a.reach(g, s, a.B(1.35, 1.72, s === 'L' ? .3 : -.3), 1); } a.hold('portion', a.B(1.25, 1.8, 0), { size: 1.4 }); } },
  // On the steps of the Ulam: the other kohanim lift their hands above their heads, and he lifts his no higher than the tzitz.
  'gadol-bracha': { len: 9, pose: () => null, beats: [[.08, 'One brachah, from beginning to end'], [.68, '“Baruch Hashem, the G-d of Yisrael, from always and forever”']], shots: [[0, [7.5, 3.4, 2.4], [0, 2.9, 0], { to: [6, 3.2, 1.6] }], [.36, [-4.4, 5, 2.4], [6, 1.4, 0], { to: [-5.4, 5.6, 1.6] }], [.68, [13, 2.6, 5], [0, 3.4, 0], { to: [14.5, 3, 4] }]],
    hands: (a, c, k) => ({ L: a.B(.85, 3.1, -.36), R: a.B(.85, 3.1, .36), k: on(k, .05, .9) }), limbs(b, k, t, q) { b.head.rotation.z -= .1 * q; }, tick(a, c, k) { ['right', 'left', 'behind', 'first'].forEach((id, i) => { const g = beside(a, c, id, 0, [2.2, -2.2, 4.2, -4.2][i], 1); if (g) for (const s of 'LR') a.reach(g, s, a.near(g, .55, 4.05, s === 'L' ? -.32 : .32), on(k, .05, .9)); }); } },
  'gadol-mix': work('gadol-dough', { oil: 1, knead: 1, len: 5 }), 'gadol-scald': work('gadol-dough', { steam: 1, speed: 3 }), 'gadol-shape': work('gadol-tray', { speed: 9 }), 'gadol-bake': work('gadol-tray', { steam: 1, speed: 1.5 }), 'gadol-fry': work('gadol-pan', { steam: 1, oil: 1, speed: 5 }),
};
export const shows = Object.fromEntries(Object.keys(scenes).map(id => [id, {}]));
export const cues = { 'gadol-bow': [[.2, 'cloth'], [.8, 'cloth']], 'gadol-hand': [[.2, 'cloth']], 'gadol-lean': [[.2, 'cloth']], 'gadol-mix': [[.15, 'pour']], 'gadol-scald': [[.2, 'pour'], [.5, 'sizzle']], 'gadol-shape': [[.3, 'tap'], [.6, 'tap']], 'gadol-bake': [[.2, 'scrape']], 'gadol-fry': [[.1, 'sizzle'], [.5, 'sizzle']] };
