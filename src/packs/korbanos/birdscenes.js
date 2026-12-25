import * as THREE from '../../../vendor/three.module.min.js';
import { GRIPS, CARRY, grasp } from '../../people/hold.js';
import { animal, peck } from '../../people/animals.js';
import { ease, on, bell, toss, heave, std, lathe, mesh, FIRESIDE } from '../days/kit.js';
// The scenes with birds. The melikah is seen from behind the kohen, and what his hands do is told and not shown close up.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, cos, PI, max } = Math, part = (k, a, b) => ease((k - a) / (b - a)), BLOOD = '#8e1410', rnd = a => (Math.random() - .5) * 2 * a;
GRIPS.dove = { L: { p: [-.02, -.1, -.13], n: [0, .7, .7], d: [1, .1, .35], curl: .35 }, R: { p: [-.02, -.1, .13], n: [0, .7, -.7], d: [1, .1, -.35], curl: .35 } };
GRIPS.birdBasket = { L: { p: [0, .16, -.4], n: [0, .2, 1], d: [1, -.1, .25], curl: .25 }, R: { p: [0, .16, .4], n: [0, .2, -1], d: [1, -.1, -.25], curl: .25 } };
GRIPS.doveHead = { R: { p: [0, -.09, 0], n: [0, 1, 0], d: [1, 0, -.2], curl: .5 } };
CARRY.dove = { at: [.56, 2.02, 0], size: 1 };
const LOOK = { dove: 1, pigeon: 2 }; let coat = 'dove';
// One bird in the hands. show(state) makes it look as it does after that part of the avodah (see birds.js).
function dove() {
  const g = new THREE.Group(), all = {}, drawn = g.userData; for (const k in LOOK) { const b = animal('dove', 1, LOOK[k]); b.position.y = -b.userData.high; all[k] = b; g.add(b); }
  const head = new THREE.Group(), skin = std('#8d7f86'); head.add(mesh(new THREE.SphereGeometry(.075, 14, 10).scale(1.15, 1, .9), skin), mesh(new THREE.ConeGeometry(.02, .08, 8).rotateZ(-PI / 2), std('#4a4038'), .115, -.01, 0)); head.position.set(.12, -.02, -.2); g.add(head);
  drawn.show = (state, t = 0) => { for (const k in all) all[k].visible = k === coat; const b = all[coat], n = b.userData.bones; b.userData.fly = 0; peck(b, 0, state ? 11.3 : t); if (state) { n[1].rotation.set(0, 0, -1.25); n[0].rotation.z = 0; } n[1].scale.setScalar(state >= 2 ? .001 : 1); head.visible = state === 2; n[0].scale.y = state === 5 ? .55 : 1;
    if (state === 5) for (const [i, s] of [[2, -1], [4, 1]]) { n[i].scale.set(1, 1, 1); n[i].rotation.set(s * .15, s * -.25, 0); n[i + 1].rotation.set(0, 0, 0); } }; drawn.show(0); return g;
}
const headOnly = () => { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(.08, 14, 10).scale(1.15, 1, .9), std('#8d7f86')), mesh(new THREE.ConeGeometry(.02, .08, 8).rotateZ(-PI / 2), std('#4a4038'), .115, -.01, 0)); return g; };
const crop = () => { const g = new THREE.Group(), m = std('#a98f88'); g.add(mesh(new THREE.SphereGeometry(.09, 12, 9).scale(1.3, .8, 1), std('#a8736a'))); for (let i = 0; i < 9; i++) { const f = mesh(new THREE.SphereGeometry(.05, 8, 5).scale(1.4, .2, .5), m, cos(i * 2.4) * .08, .03 + .012 * i, sin(i * 2.4) * .07); f.rotation.y = i; g.add(f); } return g; };
const birdBasket = () => { const g = lathe([[0, 0], [.3, 0], [.38, .3], [.41, .31], [.35, .28], [.27, .03], [0, .03]], std('#a5804e', { roughness: 1, side: THREE.DoubleSide }), 26); g.userData.birds = [[-.1, -.12, .4, 0], [.08, .13, -.5, 2], [.12, -.08, 2.4, 1]].map(([x, z, r, c]) => { const b = animal('dove', .92, c); peck(b, 0, r * 9); b.position.set(x, .04, z); b.rotation.y = r; g.add(b); return b; }); return g; };
export const props = { dove, doveHead: headOnly, birdBasket };

// ---- which state the bird is in, from the steps that are done
let now = 0, next = 0; // before and after the present step
const stateOf = (d, i) => { let n = 0; for (let j = 0; j < i; j++) n = d.steps[j]?.bird ?? n; return n; };
const held = (a, p, o = {}) => a.hold('dove', p, { size: 1, ...o });
const palms = (a, s, p, n, d, amt, curl = .4) => { a.want[s] = { p, n: n.normalize(), d: d.normalize(), curl, amt }; };
const bow = (b, q, d) => { b.spine.rotation.z -= d * q; b.head.rotation.z -= d * .8 * q; };
const BACK = [[0, [-3.1, 3.7, 1.5], [.6, 2.3, 0], { to: [-2.7, 3.5, 1.1] }]];
// Below he stays off the yesod, which stands out one amah.
const step = (to, low = 2) => (a, c, k) => { const d = max(0, a.S.d - (a.c.aim.y - a.S.y < 2.6 && a.c.aim.sx ? low : to) * a.s) * ease(k / .18); return { x: a.S.x + a.S.f.x * d, z: a.S.z + a.S.f.z * d }; };
const onWall = (a, j, id, y, r) => { a.mark(id + 'x', V(j.x, y, j.z), V(j.sx, 0, 0), BLOOD, r, { opacity: .92, stay: 90, rough: .35 }); a.mark(id + 'z', V(j.x, y, j.z), V(0, 0, j.sz), BLOOD, r, { opacity: .92, stay: 90, rough: .35 }); };
const wallward = (a, j, up = 0) => V(j.x, j.y + up, j.z).addScaledVector(a.fwd, -.42 * a.s);

export const shows = {
  birdHold: { run(a, c) { held(a, a.B(.56, 2.02 + .1 * on(c.k, .3, .9), 0)).userData.show(now); }, limbs(b, k, t, q) { bow(b, q, .22 * on(k, .15, .95, .1)); } },
  melikah: { run(a, c) { const k = c.k, g = held(a, a.B(.5, 1.98 + .03 * sin(k * 60) * on(k, .4, .6, .03), 0)); g.userData.show(k < .6 ? now : next); a.at(.42, 'm', () => a.sound.fx?.('cloth', { vol: .35 })); }, limbs(b, k, t, q) { bow(b, q, .3 * on(k, .15, .95, .1)); b.aR.rotation.z += .12 * on(k, .4, .6, .05) * q; } },
  // The blood is squeezed out against the wall. With the olah the head comes first, and then the body.
  mitzui: { run(a, c, dt) { const k = c.k, low = c.aim.y - c.floor < 1.8, j = { ...c.aim, y: low ? c.aim.y : c.floor + 1.95 * a.s }, f = on(k, .18, .92, .08), p = a.B(.56, 2.02, 0).lerp(low ? a.B(1.05, 1.15, 0) : wallward(a, j, .05), f), g = held(a, p); g.userData.show(now); if (now === 2) g.children.at(-1).visible = k > .44 || k < .3; if (f < .9) return; const y = j.y; if (k < .84 && Math.random() < dt * 34) a.drop(low ? g.position : V(j.x, y, j.z).addScaledVector(a.fwd, -.06 * a.s), V(rnd(.2), -.4, rnd(.2)), BLOOD, .022, { floor: y - 1, life: .5 }); a.at(.32, 'a', () => { onWall(a, j, 'ma' + j.y, y, .15); a.sound.fx?.('cloth', { vol: .3 }); }); a.at(.6, 'b', () => { onWall(a, j, 'mb' + j.y, y - .22, .2); if (low) a.mark('mp', V(j.x + j.sx * .25, j.y - .22, j.z + j.sz * .25), V(0, 1, 0), BLOOD, .26, { opacity: .85, stay: 90 }); }); }, limbs(b, k, t, q) { bow(b, q, .2 * on(k, .15, .95, .08)); } },
  birdSprinkle: { run(a, c) { const k = c.k, w = bell(k, .2, .5) + bell(k, .45, .8), j = c.aim; held(a, a.B(.6 + .22 * w, 2.02 - .1 * w, 0)).userData.show(now); for (const [n, t] of [[0, .36], [1, .64]]) a.at(t, 's' + n, () => { a.sound.fx?.('swish', { vol: .3 }); for (let i = 0; i < 9; i++) { const p = a.B(.95, 2, 0), e = V(j.x, j.y + .9 + rnd(.35), j.z), T = .22; a.drop(p, V((e.x - p.x) / T + rnd(.6), (e.y - p.y) / T + 2.9, (e.z - p.z) / T + rnd(.6)), BLOOD, .024, { life: T }); } onWall(a, j, 'h' + n, j.y + .5 + n * .35, .055); }); } },
  // The head is in his right hand. He salts it from the dish of salt, and throws it.
  birdHead: { run(a, c, dt) { const k = c.k, j = c.aim, p = a.B(.72, 2.2 + .05 * sin(k * 50) * on(k, .08, .42), .22).lerp(a.B(.1, 2.7, .5), part(k, .46, .64)).lerp(a.B(1, 2.75, .3), part(k, .68, .78)); if (k < .78) a.hold('doveHead', p, { size: 1.15, grip: 'R' }); if (k > .08 && k < .42 && Math.random() < dt * 90) a.drop(p.clone().add(V(rnd(.08), .1, rnd(.08))), V(rnd(.2), -.3, rnd(.2)), '#ffffff', .018, { floor: a.y + .02, wet: false, rest: 10, life: 2 });
    a.at(.78, 'x', () => { const o = headOnly(), T = .62, v = V((j.x - p.x) / T, (j.y - p.y + 13 * T * T) / T, (j.z - p.z) / T), end = () => a.scene.remove(o); o.scale.setScalar(a.s * 1.15); a.scene.add(o); a.during(T, t => { o.position.set(p.x + v.x * t, p.y + v.y * t - 13 * t * t, p.z + v.z * t); }, () => { end(); c.flare('doveHead'); }); a.runs.at(-1).drop = end; }); held(a, a.B(.42, 1.86, -.34), { grip: 'L' }).userData.show(3); } },
  // He takes the crop out with his right hand and throws it far, down to the place of the ash.
  birdCrop: { run(a, c) { const k = c.k, j = c.aim, g = held(a, a.B(.5, 1.96, -.1), { grip: 'L' }); g.userData.show(k < .3 ? now : 4); const p = a.B(.5, 2.02, .02).lerp(a.B(-.1, 2.75, .62), part(k, .32, .5)).lerp(a.B(.95, 2.7, .4), part(k, .5, .58)); palms(a, 'R', k < .3 ? a.B(.56, 2.06, .1) : p, V(0, -.3, -1), a.fwd.clone().add(V(0, .3, 0)), part(k, .05, .15) * (1 - part(k, .68, .8)), .6);
    if (!a.lump) { a.lump = crop(); a.lump.scale.setScalar(a.s); } const l = a.lump; if (k < .3 || k >= .58) { if (l.parent && k < .3) a.scene.remove(l); } else { if (!l.parent) a.scene.add(l); l.position.copy(p); } a.at(.31, 'o', () => a.sound.fx?.('cloth', { vol: .4 }));
    a.at(.58, 'x', () => { a.sound.fx?.('swish'); const o = a.lump, s = p.clone(), T = 1.5, v = V((j.x - s.x) / T, (j.y + .1 - s.y + 13 * T * T) / T, (j.z - s.z) / T); a.lump = null; a.during(T, t => { o.position.set(s.x + v.x * t, s.y + v.y * t - 13 * t * t, s.z + v.z * t); o.rotation.set(t * 5, t * 3, t * 4); }, () => { a.sound.fx?.('thud', { vol: .2 }); a.during(20, t => { o.position.y = j.y + .08 - max(0, t - 14) * .03; }, () => a.scene.remove(o)); a.runs.at(-1).drop = () => a.scene.remove(o); }); a.runs.at(-1).drop = () => a.scene.remove(o); }); } },
  birdSplit: { run(a, c) { const k = c.k, o = part(k, .35, .75); const g = held(a, a.B(.6, 2.02, 0), { grip: false }); g.userData.show(o > .35 ? 5 : now); for (const [s, z] of [['L', -1], ['R', 1]]) palms(a, s, a.B(.6, 1.98, z * (.13 + .26 * o)), V(0, .8, -z * .6), a.fwd.clone().addScaledVector(a.right, -.3 * z), part(k, 0, .1), .5); a.at(.5, 'x', () => a.sound.fx?.('cloth')); }, limbs(b, k, t, q) { bow(b, q, .16 * on(k, .1, .95, .1)); } },
  birdFire: { run(a, c, dt) { body.run(a, c, dt); a.props.get('dove')?.userData.show(5); }, limbs: heave },
  // Out of the basket and into his hands.
  birdTake: { run(a, c) { const k = c.k, q = c.partner, b = basketOf(q); const t = part(k, .42, .82), p = (b ? b.localToWorld(V(.1, .2, 0)) : a.B(1.3, 2, 0)).lerp(a.B(.56, 2.02, 0), t).add(V(0, .25 * sin(t * PI), 0)); if (b) b.userData.birds[2].visible = k < .4; if (k > .4) held(a, p).userData.show(0, a.t); else for (const [s, z] of [['L', -1], ['R', 1]]) palms(a, s, p.clone().addScaledVector(a.right, .12 * z), V(0, -.2, -z), a.fwd.clone().addScaledVector(a.right, -.2 * z), part(k, .1, .35), .3); } },
  birdGive: { run(a, c) { const k = c.k, t = part(k, .35, .6), p = a.B(.56, 2.02, 0).lerp(c.partner ? c.partner.localToWorld(V(.6, 2, 0)) : a.B(1.4, 2, 0), t); held(a, p, { grip: k < .62 ? 'LR' : false }).userData.show(1); } },
  birdGreet: {},
};
const body = toss('dove', () => { const g = dove(); g.userData.show(5); return g; });
const basketOf = g => g && hands.find(h => h.g === g && h.kind === 'birdBasket')?.o;
const TALK = [[0, [.9, 3.2, 4.1], [.9, 2.3, 0], { to: [.9, 3, 3.5] }]], pose = () => null;
export const scenes = {
  birdHold: { len: 2.6, pose, shots: BACK, root: step(1.05) }, melikah: { len: 5, pose, shots: BACK, root: step(1.05) },
  mitzui: { len: 5, pose: (k, a) => a.c?.aim.y - a.S?.y < 1.8 && k > .12 && k < .94 ? 'wash' : null, root: step(1.25, 1.75), shots: [[0, [-2.3, 3.5, 2.4], [.5, 2, 0], { to: [-1.9, 3.1, 2.1] }]] },
  birdSprinkle: { len: 3, pose, root: step(1.1), shots: [[0, [-2.4, 3.3, 2.2], [.8, 1.9, 0], { to: [-2, 3, 1.9] }]] },
  birdHead: FIRESIDE, birdFire: FIRESIDE, birdSplit: { len: 4, pose, shots: BACK },
  birdCrop: { len: 5.4, pose, shots: [[0, [-2.4, 3.4, 1.7], [.5, 2.2, 0], { to: [-2.2, 3.2, 1.5] }], [.54, [-3.4, 4.6, 1.6], [8, -1.5, 0]], [.76, [-3.2, 3, 2.2], [0, 0, 0], { of: 'aim', to: [-2.6, 2.3, 1.8] }]] },
  birdTake: { len: 3.8, talk: 1, pose, shots: TALK }, birdGive: { len: 3.4, talk: 1, pose, shots: TALK, partner: (g, k, t, a) => { const p = a.c.partner.localToWorld(V(.6, 2, 0)); for (const [s, z] of [['R', 1], ['L', -1]]) a.reach(g, s, p.clone().add(V(0, -.05, 0)).addScaledVector(a.right, -.14 * z), on(k, .3, 1.1, .08)); } },
  birdGreet: { len: 3.6, talk: 1, pose, shots: TALK, root: step(1.9) },
};

// ---- what other people hold for a while: {who: 'owner' or a helper, kind, from, until: a step, state}
let hands = [];
export const holders = { id: 'korbanos-holders', start(w) { const off = () => { for (const h of hands) w.scene.remove(h.o); hands = []; }; for (const e of ['home', 'build', 'begin']) w.on(e, off); },
  tick(dt, w) { const d = w.def, m = w.mission; if (d?.holds && d.sheep === 'away' && w.beastAt !== 'away') w.beastAt = 'away'; if (d?.bird) { coat = d.bird; now = stateOf(d, m?.i ?? 0); next = stateOf(d, (m?.i ?? 0) + 1); const p = w.acts.props.get('dove'); if (p && !w.acts.name) p.userData.show(now, w.acts.t); } if (!m || !d?.holds) { for (const h of hands) h.o.visible = false; return; }
    if (hands.def !== d) { for (const h of hands) w.scene.remove(h.o); hands = d.holds.map(h => { const o = w.acts.leave(h.kind, V(), { size: h.size || 1 }); w.acts.left.pop(); return { ...h, o }; }); hands.def = d; }
    const at = id => d.steps.findIndex(s => s.id === id); for (const h of hands) { const g = h.g = h.who === 'owner' ? w.owner?.g : w.helper(h.who)?.g; const show = !!g?.visible && (!h.from || m.i > at(h.from)) && (!h.until || m.i < at(h.until) + (h.with ? 1 : 99) && !(h.with && m.i === at(h.until) && w.acts.name === d.steps[m.i]?.show)); h.o.visible = show; if (h.kind === 'birdBasket' && w.acts.name !== 'birdTake') h.o.userData.birds.forEach((b, i) => { b.visible = h.who === 'owner' || h.all || i === 2 && m.i <= at('second'); }); if (h.look) h.o.userData.show(h.look, d.minchah); else h.o.userData.show?.(h.state ?? 0, w.acts.t); h.tune?.(h.o, m, w); if (!show) continue;
      if (h.who !== 'owner' && Math.hypot(w.me.x - g.position.x, w.me.z - g.position.z) < 7) w.helper(h.who).faceTo(w.me); g.updateMatrixWorld(true); const c = CARRY[h.kind]?.at || [.66, 1.9, 0]; h.o.position.copy(g.localToWorld(V(h.kind === 'birdBasket' ? .62 : c[0], h.kind === 'birdBasket' ? 1.72 : c[1], 0))); h.o.rotation.y = g.rotation.y; h.o.updateMatrixWorld(true);
      if (Math.hypot(w.me.x - g.position.x, w.me.z - g.position.z) > 45) continue; for (const s of 'LR') { const q = GRIPS[h.kind]?.[s]; if (!q) continue; const r = h.o.getWorldQuaternion(new THREE.Quaternion()); grasp(g, s, { p: h.o.localToWorld(V(...q.p)), n: V(...q.n).normalize().applyQuaternion(r), d: V(...q.d).normalize().applyQuaternion(r), curl: q.curl }, 1); } } } };
