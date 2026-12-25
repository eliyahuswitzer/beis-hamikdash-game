// Pictures for Sukkah perakim 4 and 5 that no scene of the game shows: the lulavim on Har Habayis, the golden basins, the korbanos of the 24 mishmaros, the tekios one by one, the loaves, and a sukkah in the street. stage.js explains how a picture works.
import { T, std, metal, lathe, mesh, ease, trumpets } from '../days/kit.js';
import { lulav, esrog, aravah, trumpet } from '../sukkos/things.js';
import { bread } from '../shabbos/index.js';
import { gesture } from '../../engine/actors.js';
import { home } from './home.js';
import { tag, span } from './stage.js';
const PI = Math.PI, EAST = 0, NORTH = PI / 2, SOUTH = -PI / 2, WEST = PI;
const STOA = { x: 42, z: 326, w: 26, h: 1.6 }, YARD = { x: -19, z: 40 }, SOUTHERN = { x: -22, z: 116 }, PLAZA = { x: 13.5, z: 300 }, SUKKAH = { x: -57, z: 433 }, ROOM = { x: 74, z: 326 }, WALL = { x: 94, z: 326 };
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

// ---- the places
export function festival(p) {
  const { x, z, w, h } = STOA, { EK } = p.levels, x0 = x - w / 2, x1 = x + w / 2, solid = { solid: 1 };
  p.box('stone', x0, x1, 0, h, z - 2.6, z, solid); p.box('stone', x0, x1, 0, 10, z - 9, z - 8, solid); p.box('cedar', x0 - 1, x1 + 1, 9.6, 10.2, z - 9, z + 1); for (let i = 0; i < 5; i++) p.box('stone', x0 + i * (w - 1.2) / 4, x0 + i * (w - 1.2) / 4 + 1.2, 0, 9.6, z - 4.4, z - 3.2, solid);
  p.box('cedar', x1 - 7, x1 - 4, 0, 6, z - 8, z - 7.9); // the door of a chamber
  const r = ROOM; p.box('stone', r.x - 5, r.x + 5, 0, 7, r.z - 4, r.z - 3, solid); p.box('stone', r.x - 5, r.x - 4, 0, 7, r.z - 3, r.z + 2.6, solid); p.box('stone', r.x + 4, r.x + 5, 0, 7, r.z - 3, r.z + 2.6, solid); p.box('stone', WALL.x - 7, WALL.x + 7, 0, 7, WALL.z - 4, WALL.z - 3, solid);
  Object.assign(p.spots, { 'fest-room': { ...ROOM, y: 0 }, 'fest-wall': { ...WALL, y: 0 }, 'fest-altar': { x: -38, z: 76.5, y: EK + 6 }, 'fest-stoa': { x, z, y: h }, 'fest-door': { x: x1 - 5.5, z: z - 6, y: 0 }, 'fest-yard': { ...YARD, y: EK }, 'fest-plaza': { ...PLAZA, y: 0 }, 'fest-north': { ...YARD, y: EK }, 'fest-south': { ...SOUTHERN, y: EK } });
}
export function booth(p) {
  home(p); const { x, z } = SUKKAH, solid = { solid: 1 }, x0 = x - 4.4, x1 = x + 4.4, z0 = z - 3.6, z1 = z + 3.6; // the three walls of a sukkah that stands in the street, open to the south
  p.box('cedar', x0 - .2, x1 + .2, 0, 6, z0 - .2, z0, solid); p.box('cedar', x0 - .2, x0, 0, 6, z0, z1, solid); p.box('cedar', x1, x1 + .2, 0, 6, z0, z1, solid); for (let i = 0; i < 6; i++) p.box('cedar', x0 - .4, x1 + .4, 6, 6.18, z0 + .3 + i * 1.3, z0 + .5 + i * 1.3);
  p.box('cedar', x - 2, x + 2, 1.35, 1.5, z - 1.4, z + .4, solid); for (const a of [-1.8, 1.8]) for (const b of [-1.2, .2]) p.box('cedar', x + a - .1, x + a + .1, 0, 1.35, z + b - .1, z + b + .1);
  Object.assign(p.spots, { 'fest-booth': { x, z, y: .06 } });
}

// ---- the lulavim on Har Habayis (4:4)
const holdLulav = (f, i = 0) => { const l = lulav(); l.rotation.z = -.12; f.hold(l, .8, 2.35, .2).act('carry'); return f; };
const rows = (k, n) => { for (let i = 0; i < n; i++) { const l = lulav(); l.position.set(STOA.x - 12 + i * .72, STOA.h + .16, STOA.z - .5 - (i % 3) * .1); l.rotation.set(PI / 2 - .05, 0, (rnd(i) - .5) * .12); l.rotation.order = 'ZYX'; k.put(l); } };
const attendants = k => [-8, 0, 8].map((d, i) => k.man('levi', 30 + i, STOA.x + d, STOA.z - 3.4 + .6, SOUTH, STOA.h));
const crowd = (k, n, near = 3.4) => Array.from({ length: n }, (_, i) => k.man('man', 40 + i, STOA.x - 11 + (i % 8) * 3.1 + rnd(i) * .8, STOA.z + near + Math.floor(i / 8) * 3 + rnd(i + 5) * .8, NORTH + (rnd(i + 9) - .5) * .5));
// Lulavim that fly from the attendants to the crowd, and come again.
const flying = (k, n) => { for (let i = 0; i < n; i++) { const l = k.put(lulav()), x = STOA.x + [-8, 0, 8][i % 3], to = STOA.x - 11 + rnd(i) * 22, d = 5 + rnd(i + 3) * 6; k.each(t => { const u = (t * .42 + i / n) % 1; l.position.set(x + (to - x) * u, STOA.h + 2.4 + Math.sin(u * PI) * 4.4 - u * 1.2, STOA.z - 2 + d * u); l.rotation.set(u * 5 + i, i, u * 7); }); } };
const stoa = (k, how) => {
  k.hour(how === 'bring' || how === 'lay' || how === 'elders' || how === 'say' ? 9.4 : 1.2); const at = attendants(k);
  if (how === 'bring') { rows(k, 9); crowd(k, 16).forEach((f, i) => { holdLulav(f, i); const p = f.g.position, x = p.x, z = p.z; k.each((t, dt) => { const u = Math.min(1, t / 6), off = 13 * (1 - u); f.g.position.set(x, f.g.position.y, z + off); f.stride = u < 1 ? .7 : 0; if (u < 1) f.g.userData.walk += dt * 5; }); }); at.forEach(f => f.act('reach', .8)); }
  else if (how === 'lay') { rows(k, 34); at.forEach((f, i) => { k.each(t => f.act('stoop', .4 + .4 * Math.sin(t * 1.8 + i * 2))); }); crowd(k, 8, 5).forEach((f, i) => k.every(6, () => gesture(f.g, 'show'), i * .7)); }
  else if (how === 'elders') { rows(k, 34); const d = { x: STOA.x + STOA.w / 2 - 5.5, z: STOA.z - 6 }; for (let i = 0; i < 4; i++) { const l = lulav(); l.position.set(d.x - 2.6 - i * .5, .75, d.z - 1.5); l.rotation.z = .1 * i; k.put(l); } [0, 1, 2].forEach(i => holdLulav(k.man('elder', 60 + i, d.x + 1.4 - i * 2.6, d.z + .6 + (i % 2) * 1.4, NORTH, 0))); }
  else if (how === 'say') { rows(k, 34); const j = k.man('elder', 64, STOA.x, STOA.z + 2.2, SOUTH, 0); k.every(5, () => gesture(j.g, 'explain'), .4); crowd(k, 24, 6).forEach((f, i) => { if (i % 3 === 0) k.every(5, () => gesture(f.g, 'nod'), 2.6 + i * .05); }); }
  else if (how === 'wait') { rows(k, 34); crowd(k, 24); }
  else if (how === 'throw') { rows(k, 20); flying(k, 9); at.forEach((f, i) => k.each(t => f.act('reach', .5 + .5 * Math.sin(t * 5 + i)))); crowd(k, 24).forEach((f, i) => { f.act('reach', .9); if (i % 3 === 0) f.bob = 6; }); }
  else { rows(k, 8); if (how === 'grab') flying(k, 5); const m = crowd(k, 24, 4); m.forEach((f, i) => { const j = i ^ 1, o = m[j]; f.turn = Math.atan2(-(o.g.position.z - f.g.position.z), o.g.position.x - f.g.position.x); if (i % 2 === 0) { const l = lulav(); f.hold(l, .8, 2.4, 0); k.each(t => { l.rotation.z = -.5 + Math.sin(t * 6 + i) * (how === 'hit' ? .6 : .25); }); } k.each(t => f.act('reach', .65 + .35 * Math.sin(t * 6 + i))); if (i % 5 === 0) f.bob = 6; }); }
};

// ---- basins, palm branches, children, and the barrel (4:6, 4:7, 4:10)
const tub = () => { const g = new T.Group(), m = metal('#ffd45e', .2); g.add(lathe([[0, 0], [1, 0], [1.25, 1.1], [1.32, 1.12], [1.22, 1.16], [.96, .1], [0, .1]], m)); const w = mesh(new T.CircleGeometry(1.18, 30).rotateX(-PI / 2), std('#8fc2d2', { roughness: .08 }), 0, .95, 0); g.add(w); return g; };
const keg = () => { const m = metal('#ffd45e', .2), g = lathe([[0, 0], [.62, 0], [.84, .5], [.9, 1.05], [.8, 1.6], [.6, 1.95], [.66, 2.06], [.58, 2.06], [.5, 1.9], [0, 1.88]], m); return g; };
export const FESTIVAL = {
  stoa,
  basins(k) { const { EK } = k.w.plan.levels; k.hour(9.6); [[-3.4, 0], [0, .8], [3.4, 0]].forEach(([dx, dz], i) => { const g = tub(); g.position.set(YARD.x + dx, EK, YARD.z + dz); k.put(g); for (let j = 0; j < 7; j++) { const a = aravah(), t = j / 7 * 2 * PI; a.scale.setScalar(.62); a.position.set(YARD.x + dx + Math.cos(t) * .55, EK + .2, YARD.z + dz + Math.sin(t) * .55); a.rotation.y = -t; k.put(a); } }); const f = k.man('kohen', 14, YARD.x - 5.4, YARD.z + 2.6, EAST + .4); f.act('reach', .7); k.man('kohen', 21, YARD.x + 5.6, YARD.z + 2.4, WEST - .3); },
  // Palm branches that are struck on the ground at the sides of the Mizbeach, as Rabbi Yochanan ben Berokah says.
  palms(k) { k.hour(1.3); const stem = std('#8a7a3c'), leaf = std('#6f8f3a', { side: T.DoubleSide }); for (let i = 0; i < 7; i++) { const f = k.man('kohen', 60 + i, -15.4 + (i % 2) * 1.2, 62 + i * 3.4, WEST), g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.03, .06, 3.6, 7).rotateZ(-PI / 2), stem, 1.5)); for (let j = 0; j < 22; j++) { const q = mesh(new T.PlaneGeometry(.9, .07), leaf, .7 + j * .12, 0, 0); q.rotation.set(0, (j % 2 ? 1 : -1) * .8, 0); q.position.z = (j % 2 ? -1 : 1) * .3; g.add(q); } f.hold(g, .7, 2.1, 0); k.each(t => { const u = (t * .9 + i * .13) % 1, up = u < .6 ? ease(u / .6) : 1 - ease((u - .6) / .14); g.rotation.z = -.62 + 1.5 * up; g.position.y = 1.6 + .9 * up; f.act('reach', .5 + .5 * up); }); } },
  children(k) { k.hour(3.4); const { x, z } = YARD, { EK } = k.w.plan.levels; [0, 1, 2, 3, 4].forEach(i => { const px = x - 4.4 + i * 2.2, pz = z + (i % 2) * 1.6, f = k.man('boy', 40 + i * 3, px, pz, SOUTH + (rnd(i) - .5) * .8), e = esrog(), l = lulav(); f.hold(e, .5, 2.2, 0); l.position.set(px + .3, EK + .14, pz + 1.7); l.rotation.set(PI / 2, 0, rnd(i) * 3); k.put(l); k.each(t => { const u = .5 + .5 * Math.sin(t * 2.2 + i * 1.4); e.position.set(.62 - .24 * u, 1.9 + .75 * u, 0); f.act('reach', .35 + .5 * u); }); if (i % 2) f.bob = 4; }); const m = k.man('man', 44, x + 6.6, z + .6, WEST); k.every(5, () => gesture(m.g, 'laugh'), .6); },
  barrel(k) { chamber(k, false); }, spilled(k) { chamber(k, true); },
  // The 24 mishmaros, each with what it brings. '3.two' is the third day, with those who bring two lambs marked. The bulls get one fewer every day.
  mishmaros(k, a) {
    k.hour(2.2); if (a === '8' || a === 'next') { const list = a === '8' ? ['bull', 'ram', ...Array(7).fill('lamb'), 'goat'] : null; if (list) { list.forEach((q, i) => k.beast(q, PLAZA.x - 14 + i * 3.1, 0, PLAZA.z - 3, SOUTH, i)); for (let i = 0; i < 24; i++) { const f = k.man('kohen', 60 + i, PLAZA.x - 17 + (i % 12) * 3.1, PLAZA.z + 4 + Math.floor(i / 12) * 2.6, NORTH); f.act('point'); } } else { grid(k, 1, 'next'); } return; }
    const [d, part] = a.split('.'); grid(k, +d, part);
  },
  // Every tekiah of the day as a number, in the groups of the mishnah. '48.3-3' marks the fourth group.
  tekios(k, a) {
    const [n, g] = a.split('.'), [p, q] = span(g), list = { 3: [3], 21: [3, 9, 9], 30: [3, 9, 9, 9], 27: [3, 9, 9, 3, 3], 48: [3, 3, 3, 3, 3, 9, 9, 9, 3, 3] }[n], { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(1.6);
    const rows = { 3: [1], 21: [1, 2], 30: [1, 3], 27: [1, 2, 2], 48: [3, 2, 3, 2] }[n]; let first = 0, count = 0, y = EK + (n === '3' ? 6 : 11.6); // how many groups stand in each row
    for (const w of rows) { let px = x - (w * 2.76 + (w - 1) * .7) / 2 + .46, deep = 1; for (let i = first; i < first + w; i++) { const now = i >= p && i <= q; if (list[i] === 9) deep = 3; for (let j = 0; j < list[i]; j++) { const s = tag(++count, now); s.position.set(px + (j % 3) * .92, y - Math.floor(j / 3) * .92, z - 2); s.scale.setScalar(.76); k.put(s); if (now) k.each(t => { s.scale.setScalar(.9 + .08 * Math.sin(t * 5 - j * .7)); }); } px += 3.46; } first += w; y -= deep * .92 + .32; }
    [-1.7, 1.7].forEach((d, i) => { const f = k.man('kohen', 60 + i, x + d, z, SOUTH - d * .1), h = trumpet(); f.g.add(h); h.position.set(.42, 2.98, 0); h.rotation.z = .16; k.each(t => { const on = ease(Math.sin(t * 1.1) * 3); h.position.set(.42 + .14 * (1 - on), 2 + .98 * on, 0); h.rotation.z = -.5 + .66 * on; f.reach('R', f.at(.95, 1.8 + 1.3 * on, .16), .95); f.reach('L', f.at(1.25, 1.65 + 1.55 * on, -.12), on); }); }); trumpets(k.w);
  },
  loaves(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD, m = std('#e9e5dc', { roughness: .35 }), b = bread(); k.hour(6.4); k.put(mesh(new T.BoxGeometry(9.4, .22, 2.6), m, x, EK + 1.49, z)); for (const dx of [-4.4, 4.4]) for (const dz of [-1, 1]) k.put(mesh(new T.BoxGeometry(.24, 1.4, .24), m, x + dx, EK + .7, z + dz));
    const lay = (n, cx, far) => { for (let i = 0; i < n; i++) { const q = mesh(b.g, b.m[i % 3], x + cx + (Math.floor(i / 2) - (Math.ceil(n / 2) - 1) / 2) * .86, EK + 1.62, z - .55 + (i % 2) * 1.05); q.rotation.y = 0; q.scale.setScalar(far || .78); k.put(q); } };
    if (how === 'chametz') { lay(2, -2.3); for (const d of [0, 1]) { const o = new T.Shape(); o.moveTo(-.51, -.26); o.lineTo(.51, -.26); o.lineTo(.51, .26); o.lineTo(-.51, .26); o.closePath(); const q = k.put(mesh(new T.ExtrudeGeometry(o, { depth: .05, bevelEnabled: true, bevelSize: .075, bevelThickness: .06, bevelSegments: 5 }).rotateX(-PI / 2), b.m[d], x + 2.2, EK + 1.74, z - .55 + d * 1.1)); q.rotation.y = d * .1; } const f = k.man('kohen', 14, x - 2.4, z - 2.4, SOUTH), g = k.man('kohen', 21, x + 2.2, z - 2.4, SOUTH); k.every(5, () => gesture(f.g, 'show'), .4); k.every(5, () => gesture(g.g, 'show'), 2.6); return; }
    const [l, r] = { all: [6, 6], six: [6, 6], ten: [10, 2], two: [10, 2], seven: [7, 5], five: [7, 5] }[how]; lay(l, l === 10 ? -1.6 : -2.3); lay(r, l === 10 ? 3.2 : 2.5); const f = k.man('kohen', 14, x - 2.2, z - 2.4, SOUTH), g = k.man('kohen', 21, x + (l === 10 ? 3.2 : 2.5), z - 2.4, SOUTH); const now = how === 'two' || how === 'five' ? g : f; if (how !== 'all') { const s = tag({ ten: 10, two: 2, six: 6, seven: 7, five: 5 }[how], true); s.position.set(now.g.position.x, EK + 4.4, z - 2.4); k.put(s); if (how === 'six') { const s2 = tag(6, true); s2.position.set(g.g.position.x, EK + 4.4, z - 2.4); k.put(s2); } } k.every(5, () => gesture(now.g, 'show'), .5);
  },
  // Those who come in divide in the north, and those who go out in the south, on the two sides of the Mizbeach.
  share(k, how) {
    k.hour(6.4); const group = (x, z, i0, n) => { const { EK } = k.w.plan.levels, b = bread(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, f = k.man('kohen', i0 + i, x + Math.cos(a) * 3.2, z + Math.sin(a) * 2.6, Math.atan2(Math.sin(a), -Math.cos(a))), q = mesh(b.g, b.m[i % 3]); q.scale.setScalar(.55); f.hold(q, .85, 1.95).act('carry'); } k.put(mesh(new T.CylinderGeometry(1, 1, .16, 22), std('#8a6a48'), x, EK + 1.4, z)); k.put(mesh(new T.CylinderGeometry(.16, .22, 1.4, 12), std('#8a6a48'), x, EK + .7, z)); for (let i = 0; i < 3; i++) { const q = mesh(b.g, b.m[i], x - .3 + i * .3, EK + 1.5, z - .3 + (i % 2) * .5); q.scale.setScalar(.6); k.put(q); } };
    if (how !== 'south' && how !== 'bilgah') group(YARD.x, YARD.z, 60, 7); if (how !== 'north') group(SOUTHERN.x, SOUTHERN.z, 80, 7);
  },
  // The rings in the floor, north of the Mizbeach. Each turns over to hold an animal's neck, and one is fixed.
  rings(k) { k.hour(2); const { EK } = k.w.plan.levels, x = YARD.x, z = YARD.z; for (let i = 0; i < 5; i++) { const px = x - 4.4 + i * 2.2, fixed = i === 2, r = mesh(new T.TorusGeometry(.56, .09, 9, 26, fixed ? PI : PI * 1.72), metal(fixed ? '#6f6a62' : '#c99a4a', .4)); r.position.set(px, EK + .1, z); k.put(r); k.put(mesh(new T.CylinderGeometry(.9, .9, .06, 28), std('#b9ad97'), px, EK + .02, z)); if (fixed) { for (const d of [-.56, .56]) k.put(mesh(new T.BoxGeometry(.42, .3, .42), std('#7d7a76', { metalness: .4, roughness: .6 }), px + d, EK + .12, z)); } else k.each(t => { const u = .5 + .5 * Math.sin(t * 1.2 + i); r.rotation.x = -1.2 + u * 1.5; }); } const f = k.man('kohen', 14, x + 5.6, z + 1.6, WEST - .3); k.every(5, () => gesture(f.g, 'no'), .6); },
  // The niches where the mishmaros kept their knives, with one of them closed up.
  windows(k) { k.hour(2); const { x } = WALL, z = WALL.z - 3, dark = std('#2a241c'), rim = std('#b7a988', { roughness: 1 }); for (let i = 0; i < 5; i++) { const px = x - 4.4 + i * 2.2; k.put(mesh(new T.BoxGeometry(1.6, 1.6, .1), rim, px, 3, z)); if (i === 2) { for (let j = 0; j < 6; j++) k.put(mesh(new T.BoxGeometry(.62, .4, .14), std(['#a08f70', '#93836a', '#ab9b7c'][j % 3], { roughness: 1 }), px - .34 + (j % 2) * .67, 2.56 + Math.floor(j / 2) * .44, z + .05)); continue; } k.put(mesh(new T.BoxGeometry(1.34, 1.34, .06), dark, px, 3, z + .03)); for (let j = 0; j < 2; j++) { const y = 2.76 + j * .38; k.put(mesh(new T.BoxGeometry(.7, .1, .03), metal('#dfe3ea', .2), px - .1, y, z + .09)); k.put(mesh(new T.BoxGeometry(.28, .09, .06), std('#5a3820'), px + .36, y, z + .09)); } } const f = k.man('kohen', 14, x + 2.7, z + 2, NORTH + .4, 0); k.every(5, () => gesture(f.g, 'think'), .6); },
};
function chamber(k, spilled) {
  const { x, z } = ROOM, g = k.put(keg()); k.hour(spilled ? 1 : 9.8);
  if (!spilled) { g.position.set(x, 0, z - 1); k.put(mesh(new T.CylinderGeometry(.6, .6, .08, 26), std('#8a6a48'), x, 2.1, z - 1)); k.man('kohen', 14, x + 2.3, z + .5, PI - .5, 0).act('reach', .5); return; }
  g.position.set(x + .5, .8, z - .8); g.rotation.z = 1.62; const w = k.put(mesh(new T.CircleGeometry(1.7, 30).rotateX(-PI / 2), std('#9fc6d6', { roughness: .05, transparent: true, opacity: .75 }), x - 1.8, .06, z)); w.scale.z = .7; const f = k.man('kohen', 14, x + 2.6, z + .9, PI - .4, 0); k.every(5, () => gesture(f.g, 'startle'), .6);
}
// 24 kohanim, one for each mishmar, with the animals of the day: 13 bulls and fewer every day, two rams, a goat and 14 lambs.
function grid(k, d, part) {
  const bulls = 14 - d, single = bulls + 3, two = 24 - single >= 14 ? 0 : 14 - (24 - single), brings = i => i < bulls ? ['bull'] : i < bulls + 2 ? ['ram'] : i < single ? ['goat'] : i < single + two ? ['lamb', 'lamb'] : ['lamb'];
  for (let i = 0; i < 24; i++) { const col = i % 6, row = Math.floor(i / 6), x = PLAZA.x - 14 + col * 5.1, z = PLAZA.z - 9 + row * 6.4, now = part === 'left' ? i >= single : part === 'two' ? i >= single && i < single + two : part === 'one' ? i >= single + two : part === 'next' ? i >= bulls : i < single; k.man('kohen', 60 + i, x, z, SOUTH, 0); const s = tag(i + 1, now); s.scale.setScalar(now ? 1.5 : 1.05); s.position.set(x, 4.8, z); k.put(s); if (now) k.each(t => { s.scale.setScalar(1.42 + .14 * Math.sin(t * 4 + i)); }); brings(i).forEach((q, j) => k.beast(q, x + 2.2 + j * 1.5, 0, z + (j ? .5 : 0), SOUTH, i + j)); }
}

// ---- a sukkah in the street (4:1, 4:8)
const table = (k, o, dx, dz, s = 1) => { o.position.set(SUKKAH.x + dx, 1.5, SUKKAH.z - .5 + dz); o.scale.multiplyScalar(s); return k.put(o); }, clay = (p, c = '#a4623c') => lathe(p, std(c, { roughness: .9 })), dish = () => clay([[0, 0], [.44, 0], [.56, .1], [.5, .1], [.4, .04], [0, .04]]), jug = () => clay([[0, 0], [.22, 0], [.36, .3], [.3, .62], [.13, .8], [.18, .96], [.14, .94], [.08, .8]]), cup = () => lathe([[0, 0], [.13, 0], [.19, .36], [.16, .36], [.11, .06], [0, .06]], metal('#dfe4ec', .2));
const loaf = () => { const q = mesh(new T.SphereGeometry(.36, 14, 10), std('#d9a55a')); q.scale.set(1.2, .62, .9); return q; }, meat = () => { const g = new T.Group(), q = mesh(new T.SphereGeometry(.34, 14, 10), std('#8a4a2c', { roughness: .7 })); q.scale.set(1.3, .7, .9); g.add(q, mesh(new T.CylinderGeometry(.05, .06, .7, 8).rotateZ(PI / 2), std('#efe6d2'), .55)); g.position.y = .2; return g; };
const schach = k => { const { x, z } = SUKKAH, leaf = [std('#6f8f3a', { side: T.DoubleSide }), std('#86a24c', { side: T.DoubleSide }), std('#a09a4a', { side: T.DoubleSide })]; for (let i = 0; i < 130; i++) { const q = mesh(new T.PlaneGeometry(2.6, .34), leaf[i % 3], x - 4.4 + rnd(i) * 8.8, 6.24 + rnd(i + 50) * .22, z - 3.6 + rnd(i + 90) * 7.2); q.rotation.set(-PI / 2 + (rnd(i + 7) - .5) * .4, 0, rnd(i + 31) * PI); k.put(q); } for (let i = 0; i < 6; i++) { const e = mesh(new T.SphereGeometry(.16, 10, 8), std(['#b5352c', '#d58f2a', '#6d2a4c'][i % 3])); e.position.set(x - 3.4 + i * 1.35, 5.4 - rnd(i) * .4, z - 1.4 + (i % 2) * 1.6); k.put(e); } };
const mats = k => { const c = [std('#7a3f52', { roughness: 1 }), std('#3f5a7a', { roughness: 1 })]; k.put(mesh(new T.BoxGeometry(2.4, .26, 1.3), c[0], SUKKAH.x - 3, .2, SUKKAH.z - 2.4)); k.put(mesh(new T.BoxGeometry(2.4, .26, 1.3), c[1], SUKKAH.x + 3, .2, SUKKAH.z - 2.4)); };
const laid = k => { table(k, dish(), -1); table(k, loaf(), -1, 0, .9).position.y = 1.74; table(k, jug(), 1.4, -.3); table(k, cup(), .4, .2); table(k, cup(), -.2, -.4); };
const people = (k, busy) => [[-1.1, -2.2, SOUTH], [1.2, -2.2, SOUTH], [-2.9, -.2, EAST], [2.9, -.2, WEST]].map(([dx, dz, f], i) => { const kid = i === 3, m = k.man(kid ? 'boy' : 'man', 24 + i * 5, SUKKAH.x + dx, SUKKAH.z + dz, f); if (busy) k.every(6, () => gesture(m.g, ['laugh', 'explain', 'nod', 'show'][i]), i * 1.3); return m; });
export const BOOTH = {
  'sukkah': k => { k.hour(11); schach(k); mats(k); laid(k); people(k, true); },
  'simchah': k => { k.hour(6.6); schach(k); mats(k); laid(k); table(k, dish(), .3, 0, 1.2); const m = meat(); m.position.set(SUKKAH.x + .3, 1.78, SUKKAH.z - .5); k.put(m); people(k, true); },
  'after': k => { k.hour(7.4); schach(k); mats(k); table(k, dish(), -1); table(k, cup(), .4, .2); const f = k.man('man', 24, SUKKAH.x + 1.2, SUKKAH.z - 2.2, SOUTH); k.every(5, () => gesture(f.g, 'think'), .5); },
  'vessels': k => { k.hour(9); schach(k); const a = k.man('man', 24, SUKKAH.x, SUKKAH.z + 5, WEST), b = k.man('man', 29, SUKKAH.x + 5, SUKKAH.z + 4, WEST), c = k.man('boy', 44, SUKKAH.x + 8, SUKKAH.z + 5, WEST), d = dish(), j = jug(), e = loaf(); a.hold(j, .8, 1.8).act('carry'); b.hold(d, .8, 1.95).act('carry'); c.hold(e, .7, 1.9).act('carry'); e.scale.multiplyScalar(.7); [a, b, c].forEach((f, i) => { const x0 = f.g.position.x; k.each((t, dt) => { const u = (t * .9 + i * 3.4) % 15; f.g.position.x = x0 + 4 - u; f.stride = .5; f.g.userData.walk += dt * 3; }); }); },
  // A man at home with his lulav, as beis din arranged it.
  'lulav': k => { k.hour(1.4); const f = k.man('man', 24, SUKKAH.x, SUKKAH.z + 4.6, SOUTH), l = lulav(), e = esrog(); schach(k); f.g.add(l, e); k.each(t => { const y = 2.4 + .14 * Math.sin(t * 3); l.position.set(.85, y, .26); l.rotation.z = -.1 + Math.sin(t * 20) * .05; e.position.set(.85, y - .1, -.14); f.reach('R', f.at(.85, y - .1, .26), .95); f.reach('L', f.at(.85, y - .2, -.16), .95); }); },
};

