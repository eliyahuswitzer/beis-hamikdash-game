// The scenes that only this pack has.
import { V, ease, on, bell, step } from '../days/kit.js';
import { animal } from '../../engine/actors.js';
import { scenes as yk, shows as ykShows } from '../yk/scenes.js';
const BLOOD = '#8e1410', G9 = -26, rnd = a => (Math.random() - .5) * 2 * a, SEVEN = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
// Seven times his finger goes into the bowl, and out toward what is in front of him. `at` is where the drops of each one fall.
const flick = (color, at, bowl, face = V(1, 0, 0)) => ({ run(a, c) {
  const u = (c.k - .08) / .84 * 7; bowl(a, c); for (let i = 0; i < 7; i++) if (u > i + .55) a.at(.08, 'f' + i, () => { const p = a.R.clone(), j = at(a, c, i), D = .3; for (let q = 0; q < 9; q++) a.drop(p, V((j.x + rnd(.18) - p.x) / D, (j.y + rnd(.18) - p.y - G9 * D * D / 2) / D, (j.z + rnd(.18) - p.z) / D), color, .025, { life: D }); if (color === BLOOD) a.during(D, () => {}, () => a.mark('un-spot' + i, j, face, color, .07, { opacity: .85, stay: 90 })); a.sound.fx('tap'); }); } });
const dip = (a, c, k) => { const u = Math.max(0, Math.min(7, (k - .08) / .84 * 7)), f = u % 1, up = ease((f - .3) / .25) * ease((1 - f) / .2), hit = bell(f, .45, .75); return { L: a.B(.85, 2.05, -.32), R: a.B(.85 + .7 * hit, 2.2 + 1.1 * up - .3 * hit, -.2 + .4 * up), k: on(k, .02, .98, .05) }; };
const count = SEVEN.map((q, i) => [.1 + i * .12, q]), // They are sprinkled toward the paroches and do not touch it (Yoma 57a).
  before = (a, c, i) => V(c.aim.x + .45 + i * .14, a.y + .03, c.aim.z + (i % 2 ? .14 : -.14));
const silver = a => a.hold('bowl', a.L.clone().add(V(0, -.05, 0)), { size: 1.05 });
export const shows = { 'un-seven': flick(BLOOD, before, silver, V(0, 1, 0)), 'un-gold': ykShows['yk-corners'] };
export const scenes = {
  'un-seven': { len: 11, pose: () => null, root: step(2.5, .06), shots: [[0, [-3.4, 3.6, 2.6], [1.6, 2.2, 0], { to: [-3, 3.4, 2.1] }], [.5, [-2.8, 3.8, -2.4], [1.8, 2.3, 0], { to: [-2.4, 3.6, -1.9] }]], beats: count, hands: dip },
  // He stands between the Mizbeach and the menorah, and reaches all the corners from there (Ma'aseh Hakorbanos 5:14).
  'un-gold': { ...yk['yk-corners'], root: step(1.3, .05), beats: [[.02, 'Northeast'], [.27, 'Northwest'], [.52, 'Southwest'], [.77, 'Southeast']] } };

// ---- the metzora at Shaar Nikanor
const oil = '#d9b23c';
// The three places, on his right: the ridge of the ear, the thumb and the big toe. He himself stands outside, and puts in one after the other.
const right = (g, p) => g.localToWorld(V(...p)), PLACES = { ear: [.12, 3.02, .27], thumb: [1.12, 2.02, .34], toe: [.72, .2, .3], head: [.05, 3.42, 0] }, at = (a, c) => { const g = c.partner, id = c.id; if (!g) return a.B(1.2, 2, 0); if (id !== 'oil') return right(g, PLACES[id] || PLACES.ear); const u = Math.min(2, Math.floor(c.k * 3)); return right(g, PLACES[['ear', 'thumb', 'toe'][u]]); };
const phase = c => c.id === 'oil' ? c.k * 3 % 1 : c.k, low = c => c.id === 'toe' || c.id === 'oil' && c.k > .667, touching = c => on(phase(c), .22, .86, .16);
const lamb = () => { const g = animal('lamb', 1, 3); g.userData.near(0); return g; };
export const props = { 'un-lamb': lamb };
shows['un-touch'] = { run(a, c) { const p = at(a, c); a.at(.02, 'x', () => {}); const n = c.id === 'oil' ? Math.floor(c.k * 3) : 0; if (phase(c) > .55) a.at(0, 'm' + n, () => { a.sound.fx('tap', { vol: .5 }); for (let i = 0; i < 4; i++) a.drop(p.clone(), V(rnd(.15), -.1, rnd(.15)), ['oil', 'head'].includes(c.id) ? oil : BLOOD, .02, { life: .5 }); }); }, limbs(b, k, t, q) { b.head.rotation.z -= .12 * q; } };
scenes['un-touch'] = { len: 3.4, talk: 1, pose: (k, a) => a?.c && low(a.c) && touching(a.c) > .3 ? 'stoop' : null, root: step(1.95, .2), shots: [[0, [.7, 3.3, 3.6], [1.3, 2.2, 0], { to: [.9, 3, 3] }]], hands: (a, c, k) => { const q = touching(c), p = at(a, c); return { L: a.B(.6, 2, -.3), R: a.B(.7, 2.2, .1).lerp(p, q), k: on(k, .02, .98, .06) }; },
  partner: (g, k, t, a) => { const c = a.c; if (c.id === 'thumb' || c.id === 'oil') a.reach(g, 'R', right(g, [1.1, 1.95, .34]), on(k, .05, .97, .08)); if (c.id === 'ear' || c.id === 'head') { g.userData.bones.spine.rotation.z -= .12; } } };
// The lamb is alive. He lifts it together with the log of oil, out and back, up and down.
shows['un-wave'] = { run(a, c) { const p = lift(a, c.k), g = a.hold('un-lamb', p.clone().add(V(0, -.55, 0)), { size: 1 }); g.rotation.y = c.body.rotation.y + Math.PI / 2; a.hold('minchah-oil', p.clone().addScaledVector(a.right, .62).add(V(0, .12, 0)), { size: 1.15 }); } };
const lift = (a, k) => { const u = k * Math.PI * 4; return a.B(1.15 + (k < .5 ? .5 * Math.sin(u) : 0), 2.15 + (k >= .5 ? .6 * Math.sin(u) : 0), 0); };
scenes['un-wave'] = { len: 6, pose: () => null, shots: [[0, [1.2, 3.1, 4.9], [1.2, 2.1, 0], { to: [2.6, 3.4, 4.3] }]], beats: [[.06, 'Out'], [.28, 'And back'], [.54, 'Up'], [.78, 'And down']], hands: (a, c, k) => { const p = lift(a, k); return { L: p.clone().addScaledVector(a.right, -.42).add(V(0, -.1, 0)), R: p.addScaledVector(a.right, .5), k: ease(k / .1) }; } };
// Blood is caught in his own right hand, and poured into the left. It is kept small.
shows['un-palm'] = { run(a, c) { if (c.k > .55 && c.k < .75) a.flow(0, a.R.clone().add(V(0, -.05, 0)), V(0, -.2, 0), a.L.y + .05, .014, BLOOD, false); a.at(.56, 'p', () => a.sound.fx('tap', { vol: .4 })); } };
scenes['un-palm'] = { len: 3.4, pose: () => null, shots: [[0, [2.2, 3.2, 2.3], [.6, 2.1, 0], { to: [1.8, 3, 1.9] }]], beats: [[.08, 'Into the right hand'], [.55, 'And from it into the left']], hands: (a, c, k) => { const d = on(k, .02, .4, .14), p = on(k, .45, .82, .1); return { R: a.B(.85 + .3 * d, 2 - .5 * d + .25 * p, .25 - .5 * p), L: a.B(.85, 1.9, -.28), k: on(k, .02, .98, .06) }; } };
// Oil out of the log into the palm of the other kohen, who stands beside him.
const palm = c => c.partner ? right(c.partner, [.85, 2, -.2]) : c.aim;
shows['un-oil'] = { run(a, c) { const p = palm(c), f = on(c.k, .35, .8, .1), g = a.hold('minchah-oil', a.B(.9, 2.2, .2).lerp(p.clone().add(V(0, .55, 0)), on(c.k, .1, .95, .18)), { size: 1.1, grip: 'R' }); g.rotateZ(1.5 * f); if (f > .7) a.flow(0, g.position.clone().add(V(0, .05, 0)), V(0, -.3, 0), p.y + .05, .014, oil, false); a.at(.4, 'o', () => a.sound.fx('pour', { vol: .3 })); } };
scenes['un-oil'] = { len: 3.6, talk: 1, pose: () => null, shots: [[0, [.9, 3.3, 3.8], [1, 2.2, 0], { to: [.9, 3, 3.2] }]], partner: (g, k, t, a) => a.reach(g, 'L', right(g, [.85, 2, -.2]), on(k, .05, 1.1, .1)) };
// Seven times toward the Kodesh Hakodashim, with a dip of the finger for each.
shows['un-oil7'] = flick(oil, (a, c, i) => a.B(3.4 + i * .12, .06, (i % 2 ? .3 : -.3)), () => {});
scenes['un-oil7'] = { len: 9, pose: () => null, shots: [[0, [-1.6, 3.6, 3.2], [2, 1.6, 0], { to: [-1.2, 3.3, 2.6] }]], beats: count, hands: dip };
// The omer is waved in its kli.
shows['un-omer'] = { run(a, c) { a.hold('minchah', lift(a, c.k), { size: 1.05 }).userData.show('gold', 'soles'); } };
scenes['un-omer'] = { ...scenes['un-wave'], hands: undefined };
// She puts the flour down on a stand, and steps back from it. Then he picks it up.
const onStand = c => V(c.aim.x, c.aim.y, c.aim.z);
shows['un-flour'] = { run(a, c) { const k = c.k, q = c.partner, top = onStand(c), from = (q ? q.localToWorld(V(.72, 1.98, 0)) : top.clone()).lerp(top, ease((k - .06) / .28)); a.hold('minchah', k < .5 ? from : top.lerp(a.B(.72, 1.98, 0), ease((k - .66) / .24)), { amt: on(k, .5, 1.1, .12) }).userData.show('flour', 'soles'); a.at(.33, 'down', () => a.sound.fx('tap', { vol: .5 })); } };
scenes['un-flour'] = { len: 4.6, talk: 1, pose: () => null, root: step(1.35, .3), shots: [[0, [.9, 3.3, 4.6], [1.4, 2, 0], { to: [.9, 3, 4] }]], partner: (g, k, t, a) => { const p = a.props.get('minchah')?.position; if (p) for (const [s, z] of [['R', -1], ['L', 1]]) a.reach(g, s, p.clone().add(V(0, .1, 0)).addScaledVector(a.right, .42 * z), 1 - ease((k - .36) / .1)); } };
