// Pictures for Tamid that no scene of the game shows: the run to the Kiyor, the work on top of the Mizbeach, the 93 vessels, the small door beside the gate of the Heichal, the nine with the limbs one by one, the Shema, the coals, and the five vessels on the steps. stage.js explains how a picture works.
import { T, std, metal, lathe, mesh, ease } from '../days/kit.js';
import { PROPS } from '../../engine/acts.js';
import { gesture } from '../../engine/actors.js';
import { home } from './home.js';
const PI = Math.PI, EAST = 0, NORTH = PI / 2, SOUTH = -PI / 2, WEST = PI, MID = 67.5;
const YARD = { x: -19, z: 40 }, TOP = { x: -38, z: 76.5 }, GATE = { x: -92, z: 56.6 }, GOLD = { x: -114.5, z: MID }, HILL = { x: 262, z: 110 };
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

export function daily(p) {
  const { EK, UL, EY } = p.levels, top = p.fires[0].y;
  Object.assign(p.spots, { 'daily-yard': { ...YARD, y: EK }, 'daily-top': { ...TOP, y: top }, 'daily-gate': { ...GATE, y: UL }, 'daily-gold': { ...GOLD, y: UL }, 'daily-second': { ...p.fires[0] }, 'daily-steps': { x: -73, z: MID, y: UL - 1 }, 'daily-kiyor': { x: -61.6, z: 100, y: EK }, 'daily-east': { x: 12, z: MID, y: EY }, 'daily-ramp': { x: -38, z: 104, y: (EK + top) / 2 }, 'daily-gazis': { x: p.gazis.x, z: p.gazis.z, y: EK } });
}
export function outside(p) { home(p); p.spots['daily-hill'] = { ...HILL, y: 0 }; }

// ---- things
const GOLDEN = '#ffd45e', SILVER = '#e4e6ea';
const coals = (n, r, size = .1, glow = 2.2) => { const q = new T.InstancedMesh(new T.IcosahedronGeometry(size, 0), std('#2a1710', { emissive: '#ff4a0c', emissiveIntensity: glow }), n), d = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i * 2.4, s = r * Math.sqrt(i / n); d.position.set(Math.cos(a) * s, (i % 3) * size * .6, Math.sin(a) * s); d.rotation.set(i, i * 2, 0); d.updateMatrix(); q.setMatrixAt(i, d.matrix); } return q; };
function pan(color, full) { const g = new T.Group(), m = metal(color, .28); g.add(mesh(new T.BoxGeometry(.9, .05, .74), m)); for (const d of [-1, 1]) g.add(mesh(new T.BoxGeometry(.9, .24, .05), m, 0, .12, d * .35)); g.add(mesh(new T.BoxGeometry(.05, .24, .74), m, -.45, .12, 0), mesh(new T.CylinderGeometry(.04, .04, .9, 10).rotateZ(PI / 2), m, -.9, .1, 0)); if (full) { g.coals = coals(26, .32, .09); g.coals.position.y = .1; g.add(g.coals); } return g; }
const kuz = () => lathe([[0, 0], [.2, 0], [.24, .3], [.2, .52], [.26, .58], [.18, .54], [.17, .08], [0, .06]], metal());
// The small dish that is heaped with ketores, and its cover with a ring to lift it by.
const heaped = () => { const g = lathe([[0, 0], [.24, .02], [.34, .16], [.36, .34], [.32, .33], [.22, .1], [0, .06]], metal(GOLDEN)), q = mesh(new T.SphereGeometry(.33, 20, 10, 0, 7, 0, PI / 2), std('#6a4a30', { roughness: 1 }), 0, .3, 0); q.scale.y = .62; g.add(q); return g; };
const cover = cloth => { const g = new T.Group(), m = metal(GOLDEN); g.add(lathe([[0, .3], [.16, .28], [.36, .1], [.4, 0], [.36, .02], [.14, .24], [0, .26]], m), mesh(new T.TorusGeometry(.09, .022, 8, 20), m, 0, .39, 0)); if (cloth) { const c = lathe([[.1, .31], [.2, .29], [.4, .1], [.46, -.02], [.47, -.1]], std('#7a2f8a', { side: T.DoubleSide, roughness: 1 })); g.add(c); } return g; };
const spoon = () => { const m = metal(GOLDEN), g = new T.Group(); g.add(lathe([[0, 0], [.4, 0], [.56, .3], [.6, .66], [.55, .66], [.5, .32], [.36, .06], [0, .06]], m), mesh(new T.CylinderGeometry(.045, .045, .9, 10).rotateZ(PI / 2), m, -1, .5, 0)); return g; };
const key = long => { const m = metal('#8d8f94', .45), g = new T.Group(), l = long ? 1.7 : .8; g.add(mesh(new T.CylinderGeometry(.04, .04, l, 8).rotateZ(PI / 2), m), mesh(new T.TorusGeometry(.13, .035, 8, 18).rotateX(PI / 2), m, -l / 2 - .12)); for (const d of [0, .14, .28]) g.add(mesh(new T.BoxGeometry(.05, .05, .24), m, l / 2 - .04 - d, 0, .12)); return g; };
// The psachter, with one chain on each side.
const vat = full => { const g = new T.Group(), m = metal('#c98a4a', .35); g.add(lathe([[0, 0], [.62, 0], [.82, .5], [.86, 1.05], [.8, 1.05], [.76, .5], [.58, .06], [0, .06]], m, 30)); if (full) { const q = mesh(new T.SphereGeometry(.8, 22, 10, 0, 7, 0, PI / 2), std('#8b8680', { roughness: 1 }), 0, 1, 0); q.scale.y = .4; g.add(q); } return g; };
const chain = n => { const g = new T.Group(), m = metal('#7c6a54', .5); g.links = Array.from({ length: n }, (_, i) => { const q = mesh(new T.TorusGeometry(.075, .02, 6, 12), m); q.rotation.y = i % 2 ? PI / 2 : 0; g.add(q); return q; }); g.lay = (a, b, sag = .3) => { g.links.forEach((q, i) => { const u = (i + .5) / n; q.position.lerpVectors(a, b, u); q.position.y -= Math.sin(u * PI) * sag; }); }; return g; };
const rake = hook => { const g = new T.Group(), m = metal('#8d8f94', .5); g.add(mesh(new T.CylinderGeometry(.035, .035, 3.4, 8).rotateZ(PI / 2), std('#6d4728'), .9)); if (hook) for (const d of [-.12, .12]) g.add(mesh(new T.CylinderGeometry(.02, .03, .6, 6), m, 2.6, -.26, d)); else g.add(mesh(new T.BoxGeometry(.5, .05, .7), m, 2.7, -.06, 0), mesh(new T.BoxGeometry(.05, .2, .7), m, 2.48, .02, 0)); return g; };
const table = (k, w, d = 2.4, x = YARD.x, z = YARD.z, h = 1.5) => { const { EK } = k.w.plan.levels, m = std('#e9e5dc', { roughness: .35 }); k.put(mesh(new T.BoxGeometry(w, .18, d), m, x, EK + h - .09, z)); for (const a of [-1, 1]) for (const b of [-1, 1]) k.put(mesh(new T.BoxGeometry(.24, h - .1, .24), m, x + a * (w / 2 - .3), EK + (h - .1) / 2, z + b * (d / 2 - .3))); return EK + h; };
const lay = (k, o, x, y, z, turn = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = turn; o.scale.setScalar(s); return k.put(o); };
const ash = (r, h) => { const g = new T.SphereGeometry(1, 40, 16, 0, 7, 0, PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .07 * Math.sin(x * 9 + z * 4) + .06 * Math.sin(z * 11 - x * 5 + 2), c = Math.pow(y, 1.25); p.setXYZ(i, x * n, c * (1 + .05 * Math.sin(x * 14)), z * n); } g.computeVertexNormals(); const q = new T.Mesh(g, std('#8f8b85', { roughness: 1 })); q.scale.set(r, h, r); q.castShadow = q.receiveShadow = true; return q; };
const piece = () => { const g = PROPS.portion(); g.traverse(q => { if (q.material) { q.material = q.material.clone(); q.material.color?.multiplyScalar(.32); q.material.roughness = 1; } }); return g; }; // what the fire didn't finish in the night
// He works with a long tool: it goes out and comes back.
const works = (k, f, tool, i, pace = 1.5) => { f.hold(tool, .5, 1.9, 0).act('reach', .6); k.each(t => { const u = .5 + .5 * Math.sin(t * pace + i * 1.9); tool.position.x = .25 + .7 * u; tool.rotation.z = -.62 + .06 * u; f.act('stoop', .25 + .2 * u); f.reach('R', f.at(.5 + .7 * u, 1.62 - .35 * u, .14), 1); f.reach('L', f.at(1.05 + .7 * u, 1.3 - .35 * u, -.14), 1); }); return f; };
const facing = (x, z, a, b) => Math.atan2(-(b - z), a - x);
const palms = (f, y = 3.75, x = .28) => { f.reach('R', f.at(x, y, .42), 1); f.reach('L', f.at(x, y, -.42), 1); };

export const DAILY = {
  // ---- perek 1: down from the Mizbeach with the coals in the pan, and ten amos to the north along the east side of the ramp
  floor(k) {
    const { EK, AZ } = k.w.plan.levels, x = -27.4, f = k.man('kohen', 14, x, AZ + 59, NORTH, EK), p = pan(SILVER, true), glow = k.put(new T.PointLight('#ff8a3c', 46, 22, 1.5)), far = k.put(new T.PointLight('#9fb4e6', 90, 40, 1.4)); far.position.set(x + 9, EK + 11, AZ + 54); k.hour(23.55); f.hold(p, 1.05, 2, 0).act('carry');
    k.each((t, dt) => { const u = Math.min(1, Math.max(0, (t % 10 - .6) / 7)), go = u > 0 && u < 1; f.g.position.z = AZ + 59 - 10 * u; f.turn = NORTH; f.stride = go ? .5 : 0; if (go) f.g.userData.walk += dt * 4; glow.position.set(x + .6, EK + 3.1, f.g.position.z - 1.4); });
  },
  // ---- perek 2: on top of the Mizbeach
  run(k) { k.hour(23.6); for (let i = 0; i < 11; i++) { const f = k.man('kohen', 20 + i, -61, 100, NORTH), dx = (i % 3 - 1) * 1.7 + rnd(i) * .6, lag = Math.floor(i / 3) * 2.2 + rnd(i + 4); k.each((t, dt) => { const far = Math.max(0, 25 + lag - (t % 9) * 8), go = far > 0 && t % 9 < 6; f.g.position.set(-60.4 + dx, f.g.position.y, 100.5 + lag * .8 + Math.max(0, far)); f.stride = go ? 1.2 : 0; if (go) f.g.userData.walk += dt * 9; f.turn = NORTH; f.act(go ? null : 'stoop', .5); }); } },
  top(k, how) {
    const y = k.w.plan.fires[0].y; k.hour(how === 'heap' ? 2 : 23.8);
    const heap = how === 'heap' ? k.put(ash(5.4, 6.4)) : how === 'ash' ? k.put(ash(3, 1.7)) : null; if (heap) heap.position.set(TOP.x - 4.2, y - .02, TOP.z - 1); if (how === 'heap') return;
    if (how === 'limbs') { [[-26.4, 72], [-26.8, 74.6], [-26.2, 80.4], [-27, 66.6], [-32, 65.6], [-29, 86.4]].forEach(([x, z], i) => { const g = piece(); lay(k, g, x, y + .15, z, i * 1.3, 1.25); }); [[-28.2, 70.2, -31, 74], [-31.4, 68.2, -32, 73], [-28.6, 84.6, -31, 80], [-36.4, 85.6, -34, 80]].forEach(([x, z, a, b], i) => works(k, k.man('kohen', 20 + i * 3, x, z, facing(x, z, a, b), y), rake(i % 2), i)); }
    if (how === 'second') { const s = k.w.plan.fires[0]; [[2.6, 2.4], [-2.2, 2.8]].forEach(([dx, dz], i) => { const f = k.man('kohen', 20 + i * 5, s.x + dx, s.z + dz, facing(s.x + dx, s.z + dz, s.x, s.z), y); if (i) f.hold(PROPS.logs(), .7, 1.98, 0).act('carry'); else works(k, f, rake(true), 0); }); }
    if (how === 'ash') { const c = [TOP.x - 4.2, TOP.z - 1]; [.4, 1.5, 2.7, 3.9, 5.2].forEach((a, i) => { const x = c[0] + Math.cos(a) * 5.4, z = c[1] + Math.sin(a) * 5.4; works(k, k.man('kohen', 20 + i * 3, x, z, facing(x, z, ...c), y), rake(false), i); }); k.each(t => { const u = 1 + .12 * ease((t % 12) / 11); heap.scale.set(3 * u, 1.7 * u, 3 * u); }); }
  },
  // The limbs that don't fit on the sides lie on the ramp, on both sides of the way.
  ramp(k) { k.hour(23.9); const h = z => k.w.phys.floor(-38, z, 1e5) ?? 0; for (let i = 0; i < 10; i++) { const x = -38 + (i % 2 ? 1 : -1) * (5 + (i % 4 > 1 ? 1.3 : 0)), z = 98 + Math.floor(i / 2) * 1.9; const g = piece(); lay(k, g, x, h(z) + .2, z, i * 1.7, 1.2); g.rotation.z = 0; } [[-40.8, 101, WEST], [-35.4, 104, EAST]].forEach(([x, z, a], i) => { const f = k.man('kohen', 23 + i * 5, x, z, a, h(z)); k.each(t => f.act('stoop', .55 + .35 * Math.sin(t * 1.6 + i))); }); },
  // ---- perek 3
  vessels(k) {
    k.hour(.3); const { EK } = k.w.plan.levels, m = std('#e9e5dc', { roughness: .35 }), make = [() => PROPS.basket(), kuz, () => PROPS.jug(), () => PROPS.cup(), () => lathe([[0, 0], [.1, .01], [.25, .1], [.33, .26], [.36, .27], [.3, .25], [.2, .12], [0, .05]], metal(SILVER)), () => PROPS.dish(), () => pan(SILVER), () => lathe([[0, 0], [.18, 0], [.28, .25], [.22, .55], [.1, .7], [.16, .84], [.12, .82], [.06, .7], [0, .6]], metal(SILVER)), () => PROPS.kaf()].map(f => f());
    for (let row = 0; row < 3; row++) { const y = EK + 1.1 + row * .75, z = YARD.z - row * 1.2; k.put(mesh(new T.BoxGeometry(17.6, y - EK, 1.2), m, YARD.x, EK + (y - EK) / 2, z)); for (let i = 0; i < 31; i++) lay(k, make[(i * 4 + row * 2) % 9].clone(), YARD.x - 8.25 + i * .55, y + .02, z + (i % 2 ? .26 : -.26), i % 9 === 6 ? PI / 2 : i, .62); }
    [[-9.8, 0, EAST], [9.8, .6, WEST]].forEach(([dx, dz, a], i) => { const f = k.man('kohen', 23 + i * 5, YARD.x + dx, YARD.z + dz, a); f.hold(PROPS[i ? 'jug' : 'basket'](), .7, 1.98, 0).act('carry'); });
  },
  four(k) { k.hour(.4); const y = table(k, 7.4), { x, z } = YARD, b = PROPS.basket(); lay(k, b, x - 2.5, y, z + .1, 0, 1.25); lay(k, kuz(), x - .7, y, z + .1, 0, 1.3); lay(k, key(true), x + 1.1, y + .06, z - .1, .5); lay(k, key(false), x + 2.7, y + .06, z + .2, .5); [[-1.8, 14], [1.8, 21]].forEach(([d, i], j) => { const f = k.man('kohen', i, x + d, z - 2.6, SOUTH); k.every(6, () => gesture(f.g, 'show'), .5 + j * 3); }); },
  // The two small doors beside the gate of the Heichal. Nobody has ever gone in by the southern one.
  gate(k, how) {
    const { UL } = k.w.plan.levels, x = GATE.x + .24, gold = metal(GOLDEN, .3), door = (z, open) => { const g = new T.Group(); g.position.set(x, UL, z); for (const d of [-1.55, 1.55]) g.add(mesh(new T.BoxGeometry(.4, 7.4, .4), gold, 0, 3.7, d)); g.add(mesh(new T.BoxGeometry(.4, .5, 3.5), gold, 0, 7.4, 0), mesh(new T.PlaneGeometry(2.8, 7.2).rotateY(PI / 2), new T.MeshBasicMaterial({ color: '#0d0905' }), .02, 3.6, 0)); const leaf = new T.Group(), w = std('#7a4a26', { roughness: .6 }); leaf.position.set(.1, 0, -1.36); leaf.add(mesh(new T.BoxGeometry(.16, 7.1, 2.7), w, 0, 3.58, 1.36)); for (const y of [1.2, 3.6, 6]) leaf.add(mesh(new T.BoxGeometry(.22, .3, 2.7), gold, 0, y, 1.36)); leaf.add(mesh(new T.TorusGeometry(.2, .04, 8, 20).rotateY(PI / 2), gold, .18, 3, 2.3)); g.add(leaf); k.put(g); return leaf; };
    k.hour(.35); const north = door(GATE.z), south = door(2 * MID - GATE.z); if (how === 'south') { south.add(mesh(new T.BoxGeometry(.3, .4, 3.1), std('#4d2f1b'), .14, 4.6, 1.36)); return; }
    const f = k.man('kohen', 14, GATE.x + 3, GATE.z + .3, WEST, UL), o = key(false); f.hold(o, .9, 2.2, .3); k.man('kohen', 21, GATE.x + 5.4, GATE.z - 2.2, WEST - .3, UL).hold(PROPS.basket(), .7, 1.98, 0).act('carry');
    k.each((t, dt) => { const u = t % 11, open = ease((u - 2.6) / 1.6) * (1 - ease((u - 10) / .8)), go = ease((u - 4.6) / 2.6); north.rotation.y = -1.9 * -open; f.g.position.x = GATE.x + 3 - 2.7 * go; f.g.position.y = UL; f.g.visible = go < .97 && u < 10.4; f.stride = go > .02 && go < .98 ? .6 : 0; if (f.stride) f.g.userData.walk += dt * 4; o.rotation.x = Math.sin(Math.min(1, Math.max(0, u - 1)) * PI) * 1.4; if (u < 3) f.reach('R', f.at(1.15, 2.4, .3), 1); });
  },
  // The great gate, from the Ulam. The outer pair of its doors is opened from the inside, into the doorway (Middos 4:1).
  great(k) {
    const { UL } = k.w.plan.levels, gold = k.w.mats.gold; k.hour(.3); const leaf = d => { const g = new T.Group(); g.position.set(GATE.x - 1, UL, MID - d * 4.8); g.add(mesh(new T.BoxGeometry(.3, 19.8, 4.94), gold, 0, 9.95, d * 2.5)); for (let i = 0; i < 5; i++) { const y = 2.2 + i * 3.9; for (const [h, w, y0, z0] of [[.24, 4, -1.5, 2.5], [.24, 4, 1.5, 2.5], [3.2, .24, 0, .6], [3.2, .24, 0, 4.4]]) g.add(mesh(new T.BoxGeometry(.2, h, w), gold, .2, y + y0, d * z0)); } g.add(mesh(new T.TorusGeometry(.3, .06, 10, 24).rotateY(PI / 2), gold, .36, 3.4, d * 4.5)); return k.put(g); };
    const a = leaf(1), b = leaf(-1); k.each(t => { const u = ease((t - 1.2) / 3.4); a.rotation.y = -1.55 * u; b.rotation.y = 1.55 * u; });
  },
  // The goats of the house of Rabbi Elazar's father, that sneeze.
  goats(k) {
    k.hour(4); const g = new T.SphereGeometry(1, 40, 16), s = new T.Mesh(g, std('#a08a5a', { roughness: 1 })); s.scale.set(26, 7, 20); s.position.set(HILL.x, -4, HILL.z); s.receiveShadow = true; k.put(s); const at = (x, z) => -4 + 7 * Math.sqrt(Math.max(0, 1 - (x / 26) ** 2 - (z / 20) ** 2));
    for (let i = 0; i < 26; i++) { const x = (rnd(i) - .5) * 30, z = (rnd(i + 40) - .5) * 20, q = mesh(new T.IcosahedronGeometry(.5 + rnd(i + 9) * .5, 0), std(i % 3 ? '#6f7f3a' : '#8a7c62', { roughness: 1 }), HILL.x + x, at(x, z), HILL.z + z); q.scale.y = .55; k.put(q); }
    [[-4, 1], [-1, 3.4], [2.4, .6], [5.4, 3], [.6, -2.4], [-6.6, 4]].forEach(([x, z], i) => { const b = k.beast('goat', HILL.x + x, at(x, z), HILL.z + z, i * 1.1 - .6, i), y = at(x, z), turn = i * 1.1 - .6; k.each(t => { const u = (t + i * 1.37) % 4.2, back = ease(u / .7) * (1 - ease((u - .75) / .12)), out = u > .8 && u < 1.5 ? Math.sin((u - .8) / .7 * PI) : 0; b.low = out * .75; b.g.position.y = y + out * .16; b.g.rotation.set(0, turn, back * .16 - out * .1, 'YXZ'); }); });
    const f = k.man('man', 44, HILL.x - 9, HILL.z + 1.4, EAST - .2, at(-9, 1.4)); k.every(5, () => gesture(f.g, 'laugh'), 1);
  },
  // ---- perek 4: the nine stand in a row with the limbs. 'limbs/3' marks the third.
  limbs(k, a) {
    const { z } = YARD, x = YARD.x - 4, now = a === 'all' ? 0 : +a; k.hour(1.6); const lamp = k.put(new T.PointLight('#fff1d8', 80, 40, 1.2)); lamp.position.set(x, k.w.plan.levels.EK + 8, z + 9); ['headleg', 'arms', 'tailleg', 'breast', 'sides', 'innards', 'flour', 'breads', 'jug'].forEach((what, i) => { const f = k.man('kohen', 20 + i, x + (i - 4) * 2.3, z, SOUTH), o = PROPS[what](); f.hold(o, now === i + 1 ? .86 : .7, 2, 0).act('carry'); const s = k.tag(i + 1, !now || now === i + 1); s.position.set(x + (i - 4) * 2.3, k.w.plan.levels.EK + 4.6, z); k.put(s); });
  },
  // ---- perek 5
  shema(k, how) {
    const { x, z } = k.w.plan.gazis, { EK } = k.w.plan.levels, lamp = k.put(new T.PointLight('#ffcf94', 120, 34, 1.5)); lamp.position.set(x, EK + 9, z); k.hour(1.2);
    if (how === 'shabbos') { for (let i = 0; i < 12; i++) { const side = i < 6 ? -1 : 1, f = k.man('kohen', 20 + i, x + side * (2.2 + (i % 2) * 1.5), z - 4.4 + (i % 6) * 1.6, side < 0 ? EAST : WEST, EK); if (side < 0) k.every(6, () => gesture(f.g, i % 2 ? 'greet' : 'talk'), .3 + i * .1); else k.every(6, () => gesture(f.g, 'nod'), 2.4 + i * .1); } return; }
    for (let i = 0; i < 13; i++) { const f = k.man('kohen', 20 + i, x + 1.2 + Math.floor(i / 5) * 2.2, z - 4.2 + (i % 5) * 2.1 + (i > 9 ? 2 : 0), WEST, EK); if (how === 'shema') k.each(() => { f.reach('R', f.at(.42, 3.02, .1), 1); }); else k.every(5, () => gesture(f.g, 'pray'), .2 + rnd(i)); }
    const m = k.man('kohen', 14, x - 3.4, z, how === 'shema' ? WEST : EAST, EK); if (how !== 'shema') k.every(5, () => gesture(m.g, 'beckon'), .4); else k.each(() => { m.reach('R', m.at(.42, 3.02, .1), 1); });
  },
  kaf(k, how) {
    k.hour(1.2); const y = table(k, 5.4), { x, z } = YARD, f = k.man('kohen', 14, x, z - 2.4, SOUTH); if (how === 'open') { lay(k, spoon(), x - 1.3, y, z + .1, 0, 1.25); lay(k, heaped(), x + .5, y, z + .1, 0, 1.25); lay(k, cover(), x + 1.8, y, z + .1, 0, 1.25); k.every(5, () => gesture(f.g, 'show'), .5); return; }
    const s = lay(k, spoon(), x, y, z + .1, 0, 1.5), q = heaped(), c = cover(true); q.position.y = .1; c.position.y = .44; s.add(q, c); k.each(t => { const u = ease((t % 7 - 1) / 1.4) * (1 - ease((t % 7 - 4.6) / 1.4)); c.position.set(.62 * u, .5 + .75 * u, 0); f.reach('L', c.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .5, -.1)), .4 + .6 * u); });
  },
  // Coals from the silver pan to the golden one, and what falls beside it is swept into the channel.
  coals(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(1.4); lay(k, pan(GOLDEN, true), x + .3, EK + .06, z + 1.5, -PI / 2, 1.5); const spill = k.put(coals(20, .95, .1)); spill.position.set(x + 1.5, EK + .06, z + 1.7);
    if (how !== 'pour') { const m = std('#8b8579', { roughness: 1 }); for (const d of [-.62, .62]) k.put(mesh(new T.BoxGeometry(.24, .16, 9), m, x + 4 + d, EK + .06, z + 1)); k.put(mesh(new T.BoxGeometry(1.02, .06, 9), std('#3f8ea6', { roughness: .05 }), x + 4, EK + .04, z + 1)); }
    if (how === 'sweep') { const f = k.man('kohen', 14, x + .1, z + .2, EAST - .5), b = new T.Group(), s = std('#b09455', { roughness: 1 }); b.add(mesh(new T.CylinderGeometry(.03, .03, 2.6, 8).rotateZ(PI / 2), std('#6d4728'), .6), mesh(new T.CylinderGeometry(.08, .3, .8, 12).rotateZ(PI / 2), s, 2.1)); b.children[1].rotation.set(0, 0, 0); works(k, f, b, 0, 3); k.each(t => { const u = ease((t % 7) / 5.6); spill.position.x = x + 1.5 + 2.5 * u; f.g.position.x = x + .1 + 1.5 * u; }); }
    else if (how === 'cover') { const f = k.man('kohen', 14, x + 1.4, z - .6, SOUTH), v = k.put(vat()); v.rotation.x = PI; spill.position.set(x + 1.4, EK + .06, z + 1.7); k.each(t => { const u = ease((t % 8 - 1.4) / 1.6); v.position.set(x + 1.4, EK + 1.06 + 1.6 * (1 - u), z + 1.7); f.act('stoop', .55 * u); f.reach('R', v.position.clone().add(new T.Vector3(-.75, -.3, -.3)), 1); f.reach('L', v.position.clone().add(new T.Vector3(.75, -.3, -.3)), 1); }); }
    else { const f = k.man('kohen', 14, x + .3, z - .4, SOUTH), p = pan(SILVER, true), drops = coals(1, 0); f.hold(p, 1.05, 2, 0).act('carry'); const fall = Array.from({ length: 9 }, () => k.put(drops.clone())); k.each(t => { const u = t % 7, tip = ease((u - 1.2) / 1.2) * (1 - ease((u - 5) / 1)); p.rotation.z = -.95 * tip; p.coals.visible = u < 3.6; fall.forEach((q, i) => { const s = u - 2 - i * .16, on = s > 0 && s < .42; q.visible = on; q.position.set(x + .3 + (rnd(i) - .5) * 1.2, EK + 1.9 - 10 * s * s, z + 1.4 + (rnd(i + 3) - .5) * .5); }); }); }
  },
  // The psachter with the ash goes down the ramp: one kohen draws it, and one above holds it back.
  psachter(k) {
    k.hour(23.9); const h = z => k.w.phys.floor(-38, z, 1e5) ?? 0, v = k.put(vat(true)), a = k.man('kohen', 14, -38, 110, SOUTH), b = k.man('kohen', 21, -38, 104, SOUTH), c1 = k.put(chain(16)), c2 = k.put(chain(16)), slope = Math.atan2(h(104) - h(108), 4), up = y => new T.Vector3(-38, y, 0);
    k.each((t, dt) => { const u = (t % 14) / 14, z = 100 + 13 * u; v.position.set(-38, h(z), z); v.rotation.x = slope; a.g.position.set(-38, h(z + 3.4), z + 3.4); b.g.position.set(-38, h(z - 3.4), z - 3.4); for (const f of [a, b]) { f.stride = .35; f.g.userData.walk += dt * 2.2; f.act('reach', .5); f.turn = SOUTH; } const pa = up(h(z + 3) + 1.9), pb = up(h(z - 2.6) + 1.7), va = up(h(z) + .95), vb = up(h(z) + 1.05); pa.z = z + 2.8; pb.z = z - 2.6; va.z = z + .85; vb.z = z - .85; c1.lay(va, pa, .25); c2.lay(vb, pb, .1); a.reach('R', pa, 1); b.reach('R', pb, 1); b.reach('L', pb, 1); });
  },
  // At the sound of the magreifah each one runs to his work. Rosh hama'amad stands those who haven't brought their kaparah at the gate of Nikanor, looking in (Rambam, Mechusrei Kaparah 4:2).
  tamei(k) { k.hour(1.5); const { EY } = k.w.plan.levels; for (let i = 0; i < 5; i++) { const f = k.man('man', 30 + i, 5.6 + Math.abs(i - 2) * .3, MID - 3.8 + i * 1.9, WEST, EY); k.every(7, () => gesture(f.g, i % 2 ? 'folded' : 'clasped'), i * .8); } const m = k.man('man', 63, 2.6, MID - 4, SOUTH - .5, EY); k.every(5, () => gesture(m.g, 'show'), .6); },
  // ---- perek 6: at the golden Mizbeach
  gold(k, how) {
    const { UL } = k.w.plan.levels, { x, z } = GOLD, top = UL + 2.02; k.hour(1.6); const q = coals(34, .36, .07); lay(k, q, x, top + .08, z);
    if (how === 'coals') { const f = k.man('kohen', 14, x + 1.75, z, WEST, UL), p = pan(GOLDEN); k.put(p); p.scale.setScalar(.8); k.each(t => { const s = Math.sin(t * 1.7), y = top + .34; p.position.set(x + .35, y, z + s * .22); p.rotation.set(0, PI, .06); q.scale.set(1 + .12 * s, 1 - .25 * ease(t / 6), 1 + .15 * ease(t / 6)); f.reach('R', new T.Vector3(x + 1.05, y + .1, z + s * .22), 1); }); return; }
    const a = k.man('kohen', 14, x + 4.4, z - 1.1, SOUTH, UL), b = k.man('kohen', 21, x + 4.4, z + 1.3, NORTH, UL);
    if (how === 'friend') { const s = spoon(), d = heaped(); s.scale.setScalar(.8); d.scale.setScalar(.8); a.hold(s, .7, 1.98, 0).act('carry'); k.put(d); k.each(t => { const u = ease((t % 8 - 1.2) / 2.2); d.position.set(x + 4.4, UL + 2.25 + .5 * Math.sin(u * PI), z - .4 + .95 * u); b.reach('R', d.position.clone().add(new T.Vector3(.3, .05, .05)), .3 + .7 * u); b.reach('L', d.position.clone().add(new T.Vector3(-.3, .05, .05)), .3 + .7 * u); a.reach('R', d.position.clone().add(new T.Vector3(.2, .1, -.2)), 1 - u); }); }
    else { const c = k.man('kohen', 28, x + 6.2, z + .3, WEST - .1, UL); const heap = k.put(mesh(new T.SphereGeometry(.3, 24, 10, 0, 7, 0, PI / 2), std('#6b3f22', { roughness: 1 }))), dish = heaped(); heap.scale.set(1, .6, .8); dish.children.slice(1).forEach(q => { q.visible = false; }); b.hold(dish, .7, 2, 0).act('carry'); k.each(() => { const p = a.at(.85, 2.2, 0); heap.position.copy(p).add(new T.Vector3(0, .07, 0)); a.reach('R', a.at(.85, 2.14, .16), 1); a.reach('L', a.at(.85, 2.14, -.16), 1); }); a.turn = WEST; a.put(x + 3, z, WEST, UL); b.put(x + 3.6, z + 2.4, NORTH + .3, UL); k.every(5, () => gesture(b.g, 'explain'), .4); k.every(5, () => gesture(c.g, 'talk'), 2.8); }
  },
  // ---- perek 7: the brachah on the steps of the Ulam. 'steps/five' are the five who stand in the south with the vessels.
  steps(k, how) {
    const { UL, EK } = k.w.plan.levels, x = -75, step = i => ({ x, y: k.w.phys.floor(x, MID, 1e5) ?? UL }); k.hour(2.2); const y = step().y, bless = how !== 'five', all = [];
    const things = [() => PROPS.basket(), kuz, () => pan(GOLDEN), heaped, () => { const s = spoon(), c = cover(true); c.position.y = .62; s.add(c); s.scale.setScalar(.8); return s; }];
    for (let i = 0; i < 5; i++) { const f = k.man('kohen', 20 + i, x, MID + 4.4 + i * 2.6, EAST, y), o = things[i](); if (bless) lay(k, o, x + 1.1, y + (how === 'five' ? 0 : .02), MID + 4.4 + i * 2.6, 0, how === 'five' ? 1 : .9); else f.hold(o, .72, 1.98, 0).act('carry'); all.push(f); }
    for (let i = 0; i < 8; i++) { if (how === 'gadol' && i === 3) continue; all.push(k.man('kohen', 40 + i, x + (i % 2) * -1, MID + 1.4 - i * 2.1, EAST, y)); }
    if (bless) k.each(() => { for (const f of all) palms(f); }); if (how === 'gadol') { const g = k.man('gadol', 0, x + 2, MID - 3.4, EAST); k.each(() => palms(g, 2.95, .75)); }
    if (bless) for (let i = 0; i < 14; i++) k.man('kohen', 60 + i, -58 + (i % 2) * 1.6, MID - 12 + i * 1.8, WEST).act('bow', .28);
  },
  // Outside the Mikdash the hands are lifted as high as the shoulders.
  shul(k) { k.hour(3); const { x, z } = k.w.plan.spots['mishnah-street']; for (let i = 0; i < 3; i++) { const f = k.man('man', 41 + i * 2, x - 2.6 + i * 2.6, z - 2.4, SOUTH); k.each(() => palms(f, 2.62, .95)); } for (let i = 0; i < 6; i++) k.man('man', 50 + i, x - 4.4 + i * 1.8, z + 3.4 + (i % 2), NORTH).act('bow', .22); },
  // The Kohen Gadol goes in to bow, and three hold him.
  three(k) { const { UL } = k.w.plan.levels; k.hour(1.9); const at = [[0, 0], [-.35, -1.25], [-.35, 1.25], [-1.35, 0]], men = at.map(([dx, dz], i) => k.man(i ? 'kohen' : 'gadol', i ? 20 + i * 4 : 0, -99 - dx, MID + dz, WEST, UL)); k.each((t, dt) => { const u = Math.min(1, (t % 12) / 9), x = -100 - 8 * u, go = u < 1; men.forEach((f, i) => { const [dx, dz] = at[i]; f.g.position.set(x - dx, UL, MID - dz); f.stride = go ? .4 : 0; if (go) f.g.userData.walk += dt * 2.6; if (i) { const p = i === 3 ? [men[0].at(-.32, 2.9, .34), men[0].at(-.32, 2.9, -.34)] : null; if (p) { f.reach('R', p[0], 1); f.reach('L', p[1], 1); } else f.reach(i === 1 ? 'L' : 'R', men[0].at(.12, 1.95, i === 1 ? .62 : -.62), 1); } }); }); },
  bowing(k) { k.hour(2.6); for (let i = 0; i < 24; i++) { const f = k.man('man', 40 + i, -6.6 + (i % 3) * 2.8 - 1, 42 + Math.floor(i / 3) * 4.6, WEST, k.w.plan.levels.EY); k.each(t => { f.fall = (t % 12) > 2 && (t % 12) < 9.5 ? 1 : 0; }); } },
};
