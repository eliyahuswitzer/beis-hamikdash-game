import * as THREE from '../../../vendor/three.module.min.js';
import { helpers } from './place.js';
// How the Levi's actions are staged. The shapes are those of SCENES and SHOWS in the engine: places are [forward, up, right] in amos.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, on = (k, a, b, s = .06) => ease((k - a) / s) * ease((b - k) / s), sin = Math.sin;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...o }), mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; return q; };
export const props = {
  // Two arms, a bar across the top, and seven strings, as in Arachin 13b. The Rambam gives no number.
  'levi-kinor'() { const g = new THREE.Group(), wood = std('#8a4f24', { roughness: .45 }), gut = std('#efe3c4'); for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(0, 0, s * .16), V(0, .35, s * .34), V(0, .75, s * .3), V(0, 1.02, s * .4)]); g.add(mesh(new THREE.TubeGeometry(c, 16, .035, 8), wood)); }
    const box = mesh(new THREE.BoxGeometry(.13, .24, .46), wood, 0, .04, 0); g.add(box, mesh(new THREE.CylinderGeometry(.03, .03, .86, 8).rotateX(Math.PI / 2), wood, 0, .98, 0)); for (let i = 0; i < 7; i++) g.add(mesh(new THREE.CylinderGeometry(.005, .005, .86, 4), gut, .02, .55, -.2 + i * .066)); return g; },
  'levi-torch'() { const g = new THREE.Group(), f = mesh(new THREE.ConeGeometry(.13, .42, 10), new THREE.MeshBasicMaterial({ color: '#ffb347' }), 0, .92, 0); f.castShadow = false; g.add(mesh(new THREE.CylinderGeometry(.035, .028, 1.3, 8), std('#5b3b22'), 0, .1, 0), f); return g; },
  'levi-cloth'() { const g = new THREE.PlaneGeometry(1, .8, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * .07); g.computeVertexNormals(); return mesh(g, std('#fbf6ea', { side: THREE.DoubleSide })); },
};
export const scenes = {
  // He holds the kinor out, and the other Levi takes it as if it were his firstborn.
  'levi-give': { len: 4, talk: 1, pose: () => null, shots: [[0, [.9, 3.1, 4], [.9, 2.2, 0], { to: [.9, 2.9, 3.4] }], [.55, [-.4, 3.3, 2.3], [1.8, 2.5, 0], { to: [0, 3.2, 2] }]],
    root: (a, c, k) => { const d = (a.S.d - 1.75 * a.s) * ease(k / .15); return { x: a.S.x + a.S.f.x * d, z: a.S.z + a.S.f.z * d }; },
    spot: (a, c, k) => { const p = a.B(.7, 1.95, 0); return c.partner ? p.lerp(a.near(c.partner, .5, 2, 0), ease((k - .3) / .3)) : p; }, hands: (a, c, k) => ({ L: scenes['levi-give'].spot(a, c, k).addScaledVector(a.right, -.3), R: scenes['levi-give'].spot(a, c, k).addScaledVector(a.right, .3), k: on(k, .01, .62) }),
    partner(g, k, t, a) { const p = scenes['levi-give'].spot(a, a.c, k), q = on(k, .24, 1.2); a.reach(g, 'L', p.clone().addScaledVector(a.right, .3), q); a.reach(g, 'R', p.addScaledVector(a.right, -.3), q); g.userData.bones.head.rotation.z -= .3 * on(k, .6, .95); }, tick(a, c, k) { a.hold('levi-kinor', scenes['levi-give'].spot(a, c, k).add(V(0, -.35, 0)), { size: 1.1 }); a.at(.7, 'pluck', () => a.sound.fx?.('harp', { vol: .5 })); } },
  // The southwest corner of the Mizbeach: he bends, the cloth waves, and the cymbal sounds.
  'levi-signal': { len: 7, shots: [[0, [6, 7, 7], [0, 6.5, 0], { of: 'aim', to: [5, 6.5, 6] }], [.62, [-4.6, 6.6, .6], [9, 2.6, 0], { to: [-4.2, 6.2, .4] }]],
    tick(a, c, k) { const p = helpers.get('pourer'), s = helpers.get('segan'), z = helpers.get('cymbal'); a.at(.06, 't1', () => a.sound.fx?.('trumpets')); a.at(.46, 'cy', () => a.sound.fx?.('cymbal')); const b = ease((k - .32) / .12); if (p) { p.userData.bones.spine.rotation.z -= .5 * b; a.reach(p, 'R', a.near(p, 1.1, 2 - .5 * b, .1), 1); a.reach(p, 'L', a.near(p, 1.1, 2 - .5 * b, -.1), 1); a.hold('jug', a.near(p, 1.1, 1.8 - .5 * b, 0), { tip: -1.5 * b, turn: p.rotation.y, grip: false }); }
      if (s) { const w = sin(a.t * 9) * .5 * on(k, .36, .95); a.reach(s, 'R', a.near(s, .6, 3.7, .4 + w), 1); a.hold('levi-cloth', a.near(s, .7, 3.8, .5 + w * 1.2), { turn: s.rotation.y + Math.PI / 2, size: 1.3, grip: false }); }
      if (z) { const q = Math.abs(sin(a.t * 6)) * on(k, .42, .95); a.reach(z, 'L', a.near(z, .9, 2.4, -.1 - .4 * q), 1); a.reach(z, 'R', a.near(z, .9, 2.4, .1 + .4 * q), 1); } } },
  // He takes his place, straightens up, and looks along the wall.
  'levi-post': { len: 3, pose: () => null, shots: [[0, [3.4, 2.9, 1.8], [0, 2.5, 0], { to: [3, 2.8, 1.4] }]], limbs(b, k, t, q) { b.head.rotation.y += .8 * sin(k * 6.3) * q; b.spine.rotation.z += .06 * q; } },
  // Standing up straight, a hand raised, while the torches come close.
  'levi-greet': { len: 3.6, talk: 1, pose: () => null, shots: [[0, [.9, 3.1, 4.2], [1, 2.4, 0], { to: [.9, 2.9, 3.5] }], [.55, [-.5, 3.3, 2.2], [1.8, 2.6, 0]]], hands: (a, c, k) => ({ R: a.B(.8, 3.1 + .08 * sin(a.t * 6), .6), k: on(k, .1, .8) }), partner(g, k) { g.userData.bones.head.rotation.z -= .3 * on(k, .55, .9); } },
};
export const shows = { 'levi-give': {}, 'levi-signal': {}, 'levi-post': {}, 'levi-greet': {} };
export const cues = { 'levi-post': [[.2, 'cloth']], 'levi-greet': [[.15, 'cloth']] };
