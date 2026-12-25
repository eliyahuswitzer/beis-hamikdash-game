// Pictures for Bikkurim perek 3: the field, the night in the square, the way up with the ox and the flute, the street of Yerushalayim, the Leviim, the reading beside the Mizbeach, and the baskets. stage.js explains how a picture works.
import { T, std, metal, lathe, mesh, ease } from '../days/kit.js';
import { gesture, animal, trot } from '../../engine/actors.js';
import { crowned, man, mat } from '../stories/cast.js';
import city from '../city/index.js';
import { home } from './home.js';
import { at } from './measure.js';
const PI = Math.PI, EAST = 0, NORTH = PI / 2, SOUTH = -PI / 2, WEST = PI, BLUE = '#1c3f8f', RED = '#a3231c', GOLD = '#b57a00', GREY = '#4c4a45', V = (x, y, z) => new T.Vector3(x, y, z);
export const FIELD = { x: 262, z: 110, rx: 46, rz: 24 }, SQUARE = { x: 262, z: 110, y: 3.3 }, STREET = { x: -60, z: 492 }, PLAZA = { x: 13.5, z: 300 }, COURT = { x: -13, z: 92 }, CORNER = { x: -54, z: 92.5 }, YARD = { x: -19, z: 38 };
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

export const country = p => { home(p); Object.assign(p.spots, { 'bik-field': { x: FIELD.x, z: FIELD.z, y: 3 }, 'bik-square': { ...SQUARE } }); };
export function temple(p) { const { EK, AZ } = p.levels; Object.assign(p.spots, { 'bik-start': { x: -60, z: 462, yaw: 0 }, 'bik-street': { ...STREET, y: -1 }, 'bik-plaza': { ...PLAZA, y: 0 }, 'bik-court': { ...COURT, y: EK }, 'bik-corner': { x: CORNER.x, z: AZ + 32, y: EK }, 'bik-yard': { ...YARD, y: EK } }); }

// ---- fruit. Each is one piece, and a basket is heaped with it.
const COLOR = { fig: '#5d3a5e', grape: '#4c2a55', green: '#9bb24a', rimon: '#b5322b', dryfig: '#8f6b45', raisin: '#3a2320', date: '#6b3a1c', olive: '#5a6334', esrog: '#e8c832', quince: '#cfc04a', leaf: '#4f7136' };
const paint = {}, tint = c => paint[c] ||= std(COLOR[c] || c, { roughness: .55 }), ball = new T.SphereGeometry(1, 14, 10); ball.userData.keep = true;
const FRUIT = {
  fig: c => { const g = new T.Group(), q = mesh(ball, tint(c || 'fig'), 0, 0, 0); q.scale.set(.13, .13, .13); const n = mesh(new T.ConeGeometry(.075, .16, 10), tint(c || 'fig'), 0, .13, 0); g.add(q, n); return g; },
  grape: c => { const g = new T.Group(); for (let i = 0; i < 22; i++) { const r = Math.floor(i / 4), w = .13 * (1 - r / 7), q = mesh(ball, tint(c || 'grape'), Math.cos(i * 2.4) * w, -r * .085, Math.sin(i * 2.4) * w); q.scale.setScalar(.065); g.add(q); } return g; },
  rimon: () => { const g = new T.Group(), q = mesh(ball, tint('rimon')); q.scale.setScalar(.19); g.add(q, mesh(new T.CylinderGeometry(.075, .04, .09, 6, 1, true), tint('rimon'), 0, .21, 0)); return g; },
  one: (c, s = .1, long = 1) => { const q = mesh(ball, tint(c)); q.scale.set(s * long, s, s); return q; },
};
const piece = kind => kind === 'grape' || kind === 'green' ? FRUIT.grape(kind) : kind === 'rimon' ? FRUIT.rimon() : kind === 'fig' ? FRUIT.fig() : kind === 'dryfig' ? (() => { const q = FRUIT.one('dryfig', .13); q.scale.y = .06; return q; })() : kind === 'raisin' ? FRUIT.one('raisin', .055) : kind === 'date' ? FRUIT.one('date', .07, 1.9) : kind === 'olive' ? FRUIT.one('olive', .07, 1.35) : FRUIT.one(kind, .125, 1.25);
const SKIN = { wicker: () => std('#a5804e', { roughness: 1, side: T.DoubleSide }), willow: () => std('#e9dcbc', { roughness: .9, side: T.DoubleSide }), silver: () => metal('#e4e6ea', .2), gold: () => std('#e8ad36', { metalness: .4, roughness: .4, side: T.DoubleSide }) };
// A basket: `kinds` lie in it, and `wreath` goes around its edge.
export function basket(skin = 'wicker', kinds = ['fig'], wreath = null, doves = 0) {
  const g = new T.Group(), m = SKIN[skin](); g.add(lathe([[0, 0], [.34, 0], [.45, .34], [.5, .42], [.46, .43], [.41, .34], [.3, .04], [0, .04]], m, 30)); if (skin === 'wicker' || skin === 'willow') for (let i = 0; i < 4; i++) g.add(mesh(new T.TorusGeometry(.355 + i * .035, .022, 6, 30).rotateX(PI / 2), m, 0, .06 + i * .1, 0));
  const small = kinds.every(k => k === 'raisin' || k === 'olive' || k === 'date'), n = small ? 46 : 20; for (let i = 0; i < n; i++) { const r = .36 * Math.sqrt(i / n), q = piece(kinds[i % kinds.length]); q.position.set(Math.cos(i * 2.4) * r, .36 + (.36 - r) * .55 + rnd(i) * .03, Math.sin(i * 2.4) * r); q.rotation.set(rnd(i) * 2, i, rnd(i + 3)); g.add(q); }
  if (wreath) for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI, q = piece(wreath[i % wreath.length]); q.position.set(Math.cos(a) * .5, .43, Math.sin(a) * .5); g.add(q); const l = mesh(new T.ConeGeometry(.07, .3, 4), tint('leaf'), Math.cos(a + .24) * .52, .4, Math.sin(a + .24) * .52); l.rotation.set(1.4, a, 0); g.add(l); }
  g.birds = Array.from({ length: doves }, (_, i) => { const b = animal('dove', 1, i), a = PI + (i - (doves - 1) / 2) * 1; b.position.set(Math.cos(a) * .66, -.02, Math.sin(a) * .66); b.rotation.y = -a; g.add(b, mesh(new T.CylinderGeometry(.012, .012, .3, 5), std('#7a5a34'), Math.cos(a) * .56, .3, Math.sin(a) * .56)); return b; });
  return g;
}
const lay = (k, o, x, y, z, turn = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = turn; o.scale.setScalar(s); return k.put(o); };
const flap = (k, b) => { for (const q of b.birds) k.each(t => trot(q, 0, t)); return b; };
// On his shoulder, with one hand on it; or before him in both hands.
const shoulder = (k, f, b) => { f.hold(flap(k, b), .02, 2.92, .8); b.scale.setScalar(.82); k.each(() => { f.reach('R', f.at(.36, 3.1, .86), 1); }); return f; };
const before = (k, f, b) => { f.hold(flap(k, b), .98, 1.95, 0); k.each(() => { f.reach('R', f.at(.98, 2.1, .44), 1); f.reach('L', f.at(.98, 2.1, -.44), 1); }); return f; };
const KINDS = [['fig'], ['grape'], ['fig', 'rimon'], ['green'], ['rimon'], ['date', 'olive']], DRY = [['dryfig'], ['raisin'], ['dryfig', 'date']];
const stall = (k, w, x = YARD.x, z = YARD.z) => { const { EK } = k.w.plan.levels, m = std('#8a6238', { roughness: .8 }); k.put(mesh(new T.BoxGeometry(w, .16, 1.9), m, x, EK + 1.42, z)); for (const a of [-1, 1]) for (const b of [-1, 1]) k.put(mesh(new T.BoxGeometry(.18, 1.36, .18), m, x + a * (w / 2 - .3), EK + .68, z + b * .7)); return EK + 1.5; };

// ---- the ox: gold over its horns, and an olive wreath on its head
const HORN = [[.08, .3, .13], [.1, .34, .27], [.13, .37, .38], [.19, .48, .43], [.25, .6, .43], [.34, .74, .42]];
function ox(k) {
  const g = animal('bull', k.w.scale, 0), head = g.userData.bones[2], gold = metal('#ffc64f', .22); for (const d of [-1, 1]) { const n = 22, m = 10, P = new T.CatmullRomCurve3(HORN.map(([x, y, z]) => V(x, y, z * d))), q = new T.TubeGeometry(P, n, 1, m), p = q.attributes.position, c = V(0, 0, 0), v = V(0, 0, 0); for (let i = 0; i <= n; i++) { P.getPointAt(i / n, c); const r = .1 - .075 * i / n; for (let j = 0; j <= m; j++) { const a = i * (m + 1) + j; v.fromBufferAttribute(p, a).sub(c).normalize().multiplyScalar(r).add(c); p.setXYZ(a, v.x, v.y, v.z); } } q.computeVertexNormals(); head.add(mesh(q, gold)); }
  const w = new T.Group(), leaf = tint('leaf'); w.position.set(.1, .27, 0); w.rotation.z = -.25; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, l = mesh(ball, leaf, Math.cos(a) * .2, .03 * (i % 3), Math.sin(a) * .25); l.scale.set(.03, .035, .11); l.rotation.set(.5 * (i % 2 ? 1 : -1), -a, .3); w.add(l); if (i % 4 === 0) { const o = mesh(ball, tint('olive'), Math.cos(a) * .23, -.02, Math.sin(a) * .28); o.scale.setScalar(.035); w.add(o); } } head.add(w); return k.put(g);
}
const flute = () => { const g = new T.Group(), m = std('#c08a4e', { roughness: .5 }); g.add(lathe([[.022, 0], [.035, .1], [.035, 1.05], [.075, 1.3], [.06, 1.3], [.02, 1.05]], m, 14)); g.children[0].rotation.z = -PI / 2; for (let i = 0; i < 6; i++) g.add(mesh(new T.CylinderGeometry(.013, .013, .012, 8), std('#2a1a10'), .35 + i * .11, .036, 0)); return g; };
const plays = (k, f, i = 0) => { const q = flute(); f.hold(q, .3, 3.02, 0); q.rotation.z = -.55; k.each(t => { f.reach('R', f.at(.62 + .05 * Math.sin(t * 6 + i), 2.86, .07), 1); f.reach('L', f.at(.9 + .05 * Math.sin(t * 7 + i), 2.68, -.07), 1); }); return f; };

// ---- the hills outside the city
export const top = (x, z) => -4 + 7 * Math.sqrt(Math.max(0, 1 - ((x - FIELD.x) / FIELD.rx) ** 2 - ((z - FIELD.z) / FIELD.rz) ** 2));
export function hill(k, road) {
  const s = new T.Mesh(new T.SphereGeometry(1, 60, 24), std(road ? '#a08a5a' : '#7d6b3c', { roughness: 1 })); s.scale.set(FIELD.rx, 7, FIELD.rz); s.position.set(FIELD.x, -4, FIELD.z); s.receiveShadow = true; k.put(s);
  if (road) { const n = 60, p = [], ix = [], x0 = FIELD.x - 40; for (let i = 0; i <= n; i++) for (const d of [-3.4, -1.1, 1.1, 3.4]) { const x = x0 + i / n * 80; p.push(x, top(x, FIELD.z + d) + .06, FIELD.z + d); } for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j; ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = new T.Mesh(g, std('#cbb88c', { roughness: 1, side: T.DoubleSide })); q.receiveShadow = true; k.put(q); }
  for (let i = 0; i < 40; i++) { const x = FIELD.x + (rnd(i) - .5) * 74, z = FIELD.z + (rnd(i + 40) - .5) * 38, y = top(x, z); if (y < -2 || road && Math.abs(z - FIELD.z) < 5 || !road && Math.abs(x - FIELD.x) < 7 && Math.abs(z - FIELD.z) < 7) continue; const q = mesh(new T.IcosahedronGeometry(.4 + rnd(i + 9) * .5, 0), std(i % 3 ? '#6f7f3a' : '#8a7c62', { roughness: 1 }), x, y, z); q.scale.y = .55; k.put(q); }
}
export function tree(k, x, z, i, kind, low = 0) {
  const y = top(x, z), g = new T.Group(), bark = std('#6b4c30', { roughness: 1 }), h = 2.3 + rnd(i) * .8 - low, green = std(['#4d7a35', '#5d8a3c', '#476f38'][i % 3], { roughness: 1 }); g.add(mesh(new T.CylinderGeometry(.13, .26, h, 8), bark, 0, h / 2, 0)); for (let j = 0; j < 8; j++) { const a = j * 2.4 + i, r = j ? 1.05 : 0, q = mesh(new T.IcosahedronGeometry(.85 + rnd(i * 7 + j) * .35, 1), green, Math.cos(a) * r, h + .5 + rnd(i + j * 3) * .9, Math.sin(a) * r); g.add(q); }
  for (let j = 0; j < 9; j++) { const a = j * 2.4, q = piece(kind); q.position.set(Math.cos(a) * 1.75, h + rnd(j * 5 + i) * 1.2, Math.sin(a) * 1.75); g.add(q); } return lay(k, g, x, y - .1, z);
}
function vine(k, x, z) { const y = top(x, z), g = new T.Group(), wood = std('#6b4c30', { roughness: 1 }), leaf = std('#5d8a3c', { roughness: 1, side: T.DoubleSide }); for (const d of [-1.7, 1.7]) g.add(mesh(new T.CylinderGeometry(.08, .1, 3, 8), wood, d, 1.5, 0)); g.add(mesh(new T.CylinderGeometry(.06, .06, 3.8, 8).rotateZ(PI / 2), wood, 0, 2.9, 0)); for (let i = 0; i < 40; i++) { const q = mesh(new T.CircleGeometry(.24, 7), leaf, (rnd(i) - .5) * 3.8, 2.4 + rnd(i + 9) * .9, (rnd(i + 20) - .5) * .7); q.rotation.set(rnd(i) * 2 - 1, rnd(i + 4) * 6, 0); g.add(q); } for (const [d, c] of [[-1.2, 'green'], [-.2, 'grape'], [1.1, 'green']]) { const q = FRUIT.grape(c); q.scale.setScalar(1.3); q.position.set(d, 2.42, .42); g.add(q); } return lay(k, g, x, y - .05, z); }

// People, the ox and the flute on their way. `line(s)` gives where somebody is who is `s` amos behind the first one: [x, y, z, face].
function parade(k, line, { n = 14, dry = false, wreath = false, on = 'before', still = false, doves = true, seed = 100 } = {}) {
  const beast = ox(k), go = (o, s, side, f) => k.each((t, dt) => { const v = still ? 0 : 1, [x, y, z, face] = line(s, t), r = o.rotation; o.position.set(x + Math.sin(face) * side, y, z + Math.cos(face) * side); r.y = face; if (f) { f.turn = face; f.stride = v * .6; f.g.userData.walk += v * dt * 4.2; } });
  k.each((t, dt) => { if (!still) beast.userData.walk += dt * 2.6; trot(beast, still ? 0 : .8, t); }); go(beast, 0, 0); const lead = k.man('man', seed + 40, 0, 0, 0); go(lead.g, 1.2, -2, lead); for (const d of [-1.3, 1.3]) { const f = plays(k, k.man('man', seed + 50 + d * 10, 0, 0, 0), d); go(f.g, 5.4, d, f); }
  for (let i = 0; i < n; i++) { const f = k.man('man', seed + i, 0, 0, 0), b = basket(i % 5 === 3 ? 'silver' : 'wicker', (dry ? DRY : KINDS)[i % (dry ? 3 : 6)], wreath ? (dry ? ['fig', 'green'] : ['grape', 'fig', 'rimon']) : null, doves && i % 4 === 1 ? 3 : 0); (on === 'shoulder' ? shoulder : before)(k, f, b); go(f.g, 8.6 + Math.floor(i / 3) * 2.7, (i % 3 - 1) * 1.9 + (rnd(i) - .5) * .4, f); }
  return beast;
}
// The town of the ma'amad: a paved square on a hill, with houses on two sides of it.
export function town(k) {
  hill(k); const { x, z, y } = SQUARE, box = (c, w, h, d, px, py, pz) => { const q = mesh(new T.BoxGeometry(w, h, d), std(c, { roughness: 1 }), px, py, pz); q.receiveShadow = true; return k.put(q); }; box('#b9ab8c', 31, 5, 27, x, y - 2.5, z); for (let i = 0; i < 9; i++) box('#8d8068', i % 2 ? 31 : .1, .02, i % 2 ? .1 : 27, i % 2 ? x : x - 14 + i * 3.6, y + .005, i % 2 ? z - 14 + i * 3.1 : z);
  const house = (px, pz, w, h, d, south) => { box(['#d3c5a4', '#c9b894', '#dccfb2'][Math.abs(Math.round(px + pz)) % 3], w, h, d, px, y + h / 2, pz); box('#e8dfca', w + .5, .4, d + .5, px, y + h + .2, pz); const f = south ? [0, d / 2 + .04] : [-w / 2 - .04, 0], on = (c, a, b, e, u) => box(c, south ? a : .1, b, south ? .1 : a, px + f[0] + (south ? u : 0), y + e, pz + f[1] + (south ? 0 : u)); on('#6d4728', 1.7, 3.6, 1.8, -1.3); on('#2b2118', 1.1, 1.3, h - 1.9, 1.5); };
  [[-11, 7], [-3.6, 9], [4, 6.6], [11.6, 8.4]].forEach(([d, h]) => house(x + d, z - 16, 6.8, h, 6, true)); [[-8, 7.6], [0, 6.4], [7.6, 8.6]].forEach(([d, h]) => house(x + 18, z + d, 6, h, 6.8, false));
}
const onHill = (speed, from) => (s, t) => { const x = FIELD.x + from + s - t * speed; return [x, top(x, FIELD.z), FIELD.z, WEST]; };
const prefetch = k => { if (k.w.choice.building.id === 'sheini') city.systems[0].come?.(); }; // the streets are fetched before the line that shows them

export const FIRST = {
  field(k, how) {
    prefetch(k); hill(k); k.hour(3); const { x, z } = FIELD; tree(k, x - 5.4, z - 3.4, 1, 'fig'); vine(k, x + .2, z - 3.8); tree(k, x + 5.6, z - 3.4, 4, 'rimon'); for (const [dx, dz, i, q] of [[-13, -8, 7, 'fig'], [13, -9, 5, 'rimon'], [-15, 2, 9, 'fig'], [16, 1, 11, 'olive'], [3, -12, 3, 'olive']]) tree(k, x + dx, z + dz, i, q);
    if (how === 'see') { [['תאנה שבכרה', -5.4], ['אשכול שביכר', .2], ['רמון שביכר', 5.6]].forEach(([w, d], i) => { const s = at(k, w, x + d, top(x + d, z) + 5.6, z - 3.4, .8, GOLD); k.each(t => { s.visible = t > .2 + i * .9; }); }); }
    if (how === 'walk' || how === 'see') { const f = k.man('man', 33, x, z, WEST); k.each((t, dt) => { const u = how === 'see' ? 1 : ease(t / 6), px = x + 12 - 10.6 * u, pz = z + 4 - 2.6 * u, go = u > 0 && u < 1; f.g.position.set(px, top(px, pz), pz); f.stride = go ? .6 : 0; if (go) f.g.userData.walk += dt * 4.4; f.turn = u < 1 ? WEST - .2 : NORTH + .3 + Math.sin(t * .7) * .7; }); return; }
    const d = -2.6, bush = lay(k, new T.Group(), x + d, top(x + d, z), z), stem = mesh(new T.CylinderGeometry(.05, .08, 2.6, 7), std('#6b4c30', { roughness: 1 }), 0, 1.3, 0), arm = mesh(new T.CylinderGeometry(.035, .05, 1.5, 7).rotateZ(PI / 2 + .25), std('#6b4c30', { roughness: 1 }), .6, 2.35, 0), fig = FRUIT.fig(); fig.scale.setScalar(1.5); bush.add(stem, arm); for (let i = 0; i < 9; i++) { const l = mesh(ball, tint('leaf'), .1 + rnd(i) * 1.2, 2.5 + rnd(i + 5) * .4, (rnd(i + 2) - .5) * .7); l.scale.set(.24, .03, .2); l.rotation.set(rnd(i) - .5, i, .3); bush.add(l); }
    const f = k.man('man', 33, x + d + 2.05, z, WEST, top(x + d + 2, z)); f.g.position.y = top(x + d + 2, z); const Y = top(x + d, z), P = V(x + d + 1.1, Y + 2.02, z);
    if (how === 'tie') { const ring = mesh(new T.TorusGeometry(.09, .024, 8, 20).rotateX(PI / 2), std('#c9b35a', { roughness: 1 }), P.x, P.y + .17, P.z), ends = [-1, 1].map(s => { const q = mesh(new T.CylinderGeometry(.018, .012, .5, 6), std('#c9b35a', { roughness: 1 }), P.x + .06, P.y - .06, P.z + s * .1); q.rotation.x = -s * .5; return k.put(q); }); k.put(ring); lay(k, fig, P.x, P.y, P.z, 0, 1.5); k.each(t => { const u = Math.sin(t * 2.2) * .5 + .5; f.reach('R', P.clone().add(V(.12, .12, .14 + .16 * u)), 1); f.reach('L', P.clone().add(V(.12, .12, -.14 - .16 * u)), 1); ends.forEach((q, i) => { q.rotation.x = (i ? -1 : 1) * (.4 + .5 * u); }); }); at(k, 'הרי אלו בכורים', x + d + 1.6, Y + 4.4, z, .5, GOLD); }
    else { k.put(fig); const b = basket('wicker', ['fig']); lay(k, b, x + d + 2.2, top(x + d + 2.2, z + 1.4), z + 1.4, 0, 1.25); k.each(t => { const u = t % 5, up = ease((u - .5) / .7) * (1 - ease((u - 2.4) / 1.2)); fig.position.copy(P).lerp(f.at(.9, 2.3, .35), ease((u - 1.4) / .7)); fig.scale.setScalar(1.5); f.reach('R', fig.position.clone().add(V(.1, .1, 0)), Math.max(up, ease((u - 1.2) / .3))); }); at(k, 'בכורים', x + d + 1.6, Y + 4.4, z, .5, BLUE); }
  },
  // The square of the town of the ma'amad: they come together, sleep there, and are called in the morning.
  square(k, how) {
    prefetch(k); const { x, z, y: Y } = SQUARE, night = how === 'sleep'; k.hour(how === 'come' ? 11.2 : night ? 14.4 : how === 'houses' ? 12.1 : .8); town(k); const lamp = k.put(new T.PointLight(night ? '#9db4ff' : '#ffc07a', night ? 60 : how === 'houses' ? 90 : 0, 46, 1.4)); lamp.position.set(x, 14, z + 4);
    for (let i = 0; i < 15; i++) { const px = x - 6.4 + (i % 4) * 4.3 + rnd(i) * .6, pz = z - 8 + Math.floor(i / 4) * 4 + rnd(i + 3) * .5, b = basket('wicker', KINDS[i % 6]); lay(k, b, px + 1.9, Y, pz + .9, i, 1.1); const f = k.man('man', 100 + i, px, pz, rnd(i + 8) * 6, Y);
      if (night) { lay(k, mat(['#8a6a4a', '#6d7a8a', '#7a5a62'][i % 3]), px, Y, pz, 0, .95); f.turn = f.g.rotation.y = 0; k.each(() => { const q = f.g.userData.tilt; q.rotation.z = 1.5; q.position.set(1.2, .4, 0); }); } else if (how === 'come') { b.visible = false; before(k, f, basket('wicker', KINDS[i % 6])); k.each((t, dt) => { const u = Math.min(1, t / 6), dx = (i % 2 ? 1 : -.4) * 15 * (1 - u), dz = 9 * (1 - u); f.g.position.set(px + dx, Y, pz + dz); f.turn = u < 1 ? Math.atan2(dz, -dx) : NORTH + rnd(i) - .5; f.stride = u < 1 ? .6 : 0; if (u < 1) f.g.userData.walk += dt * 4.4; }); }
      else if (how === 'houses') { f.g.userData.sit = .92; if (i % 3 === 0) k.every(6, () => gesture(f.g, 'talk'), rnd(i) * 4); } else { f.turn = NORTH + (rnd(i) - .5) * .5; k.every(6, () => gesture(f.g, i % 3 ? 'nod' : 'cheer'), 2.6 + rnd(i)); } }
    if (how === 'call') { const m = k.man('elder', 60, x - .5, z - 10.6, SOUTH, Y); k.every(5, () => gesture(m.g, 'beckon'), .3); at(k, 'קומו ונעלה ציון', x - .5, Y + 5, z - 10.6, 1, GOLD); }
  },
  // Near Yerushalayim, with the eastern wall of Har Habayis behind them. 'near' has fresh fruit and 'far' dried.
  way(k, how) {
    prefetch(k); hill(k, true); k.hour(4.2); const stop = how === 'send' || how === 'crown';
    if (how === 'fruit') { const { x, z } = FIELD; [['הקרובים', ['fig'], ['grape'], -3.2], ['הרחוקים', ['dryfig'], ['raisin'], 3.2]].forEach(([w, a, b, d], j) => { [a, b].forEach((q, i) => { const px = x + d + (i ? 1.3 : -1.3), f = k.man('man', 100 + j * 4 + i, px, z, SOUTH, top(px, z)); f.g.position.y = top(px, z); before(k, f, basket('wicker', q)); }); at(k, w, x + d, top(x + d, z) + 5, z, .9, GOLD); }); return; }
    if (how === 'ox') { const g = ox(k), { x, z } = FIELD; k.each((t, dt) => { const px = x + 4 - t * .9; g.position.set(px, top(px, z), z); g.rotation.y = WEST; g.userData.walk += dt * 2.6; trot(g, .8, t); }); for (const d of [-1.3, 1.3]) { const f = plays(k, k.man('man', 150 + d * 10, x, z, WEST), d); k.each((t, dt) => { const px = x + 9.4 - t * .9; f.g.position.set(px, top(px, z + d), z + d); f.turn = WEST; f.stride = .5; f.g.userData.walk += dt * 3.6; }); } return; }
    if (!stop) { parade(k, onHill(how === 'flute' ? 1.1 : 1.3, -14), { n: 15 }); return; }
    parade(k, onHill(0, -9), { n: how === 'crown' ? 6 : 12, still: true, wreath: how === 'crown' }); if (how === 'send') for (const d of [-1, 1]) { const f = k.man('man', 160 + d, 0, 0, WEST); k.each((t, dt) => { const px = FIELD.x - 13 - Math.min(26, t * 4); f.g.position.set(px, top(px, FIELD.z + d), FIELD.z + d); f.turn = WEST; f.stride = 1; f.g.userData.walk += dt * 8; }); }
  },
  // The heads of the kohanim and of the Leviim and the treasurers come out to meet them: many for many.
  meet(k, how) {
    prefetch(k); hill(k, true); k.hour(4.6); parade(k, onHill(0, 2), { n: how === 'few' ? 3 : 15, still: true, wreath: true }); const n = how === 'few' ? 3 : 12; for (let i = 0; i < n; i++) { const kind = ['elder', 'man', 'elder'][i % 3], row = Math.floor(i / 3), z = FIELD.z + (i % 3 - 1) * 2.2, to = FIELD.x - 5.4 - row * 2.4, f = k.man(kind, 60 + i, to, z, EAST); k.each((t, dt) => { const u = Math.min(1, t / 4), px = to - 9 * (1 - u); f.g.position.set(px, top(px, z), z); f.turn = EAST; f.stride = u < 1 ? .6 : 0; if (u < 1) f.g.userData.walk += dt * 4.6; }); k.every(5, () => gesture(f.g, 'greet'), 4.2 + rnd(i)); }
  },
};
export const UP = {
  // The street that goes up to Har Habayis, with those who work there standing on both sides.
  street(k, how) {
    prefetch(k); k.hour(4.8); const Y = (x, z) => k.w.phys.floor(x, z, 1e5) ?? 0, { x, z } = STREET; parade(k, (s, t) => { const a = z + 6 + s - (how === 'greet' ? 0 : t * 1.1); return [x, Y(x, a), a, NORTH]; }, { n: 12, wreath: true, still: how === 'greet' });
    for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, a = z + Math.floor(i / 2) * 3.4 + rnd(i) * .8, b = x + side * (4.7 + rnd(i + 3) * .7), f = k.man(i % 3 ? 'worker' : 'man', 170 + i, b, a, side > 0 ? WEST : EAST, Y(b, a)); k.every(5, () => gesture(f.g, i % 3 ? 'greet' : 'wave'), .3 + rnd(i) * 1.6); } if (how === 'greet') at(k, 'באתם לשלום', x, Y(x, z) + 7.4, z + 4, 1.3, GOLD);
  },
  // On Har Habayis everybody takes his own basket on his shoulder. The king is in the first row.
  mount(k, how) {
    prefetch(k); k.hour(5); const { x, z } = PLAZA, line = (s, t) => { const a = z + 8 + s - t * 1.1; return [x, 0, a, NORTH]; }; if (how !== 'king') { parade(k, line, { n: 12, wreath: true, on: how === 'flute' ? 'before' : 'shoulder' }); return; }
    const king = k.man('man', man(44, true), x, z, NORTH, 0); crowned(king.g); shoulder(k, king, basket('gold', ['fig', 'rimon'], ['grape', 'fig'])); k.each((t, dt) => { king.g.position.set(x, 0, z + 5 - t * .8); king.turn = NORTH; king.stride = .55; king.g.userData.walk += dt * 3.4; }); for (let i = 0; i < 8; i++) { const f = k.man('man', 100 + i, x, z, NORTH, 0), dx = (i % 4 - 1.5) * 2.4, dz = 9 + Math.floor(i / 4) * 2.8; shoulder(k, f, basket('wicker', KINDS[i % 6], ['fig', 'grape'])); k.each((t, dt) => { f.g.position.set(x + dx, 0, z + dz - t * .8); f.turn = NORTH; f.stride = .55; f.g.userData.walk += dt * 3.6; }); }
  },
  // In the Azarah: the Leviim on their platform sing for those who have come in.
  leviim(k) { const { EK } = k.w.plan.levels; k.hour(5.2); for (let i = 0; i < 12; i++) { const f = k.man('levi', 90 + i, COURT.x - (i % 2) * 1.9, COURT.z - 11 + i * 2, EAST - .1); k.each(t => { f.g.userData.bones.head.rotation.z += Math.sin(t * 2.2 + i) * .06; }); k.every(5.4, () => gesture(f.g, 'pray'), 1 + rnd(i) * 3); } for (let i = 0; i < 6; i++) shoulder(k, k.man('man', 100 + i, COURT.x + 8.6 + (i % 2) * 1.6, COURT.z - 8 + i * 3, WEST), basket(i === 2 ? 'gold' : 'wicker', KINDS[i], ['fig', 'grape'])); at(k, 'ארוממך', COURT.x, EK + 6.4, COURT.z, 1.3, GOLD); },
  // The doves that hang on the baskets go up as olos; what they have in their hands goes to the kohanim.
  doves(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(5.3); const hang = how === 'hang', f = k.man('man', 33, hang ? x - .6 : x + 2, z, hang ? EAST : WEST), c = k.man('kohen', 20, hang ? x + 3 : x - 1.7, z, hang ? WEST : EAST), b = basket('wicker', ['fig'], ['grape', 'rimon'], how === 'hang' ? 4 : 0);
    if (hang) { shoulder(k, f, b); k.every(5, () => gesture(c.g, 'show'), .4); at(k, 'עולות', x, EK + 5, z, .9, GOLD); return; } shoulder(k, f, b); const d = animal('dove', 1.05, 2); k.put(d); k.each(t => { trot(d, 0, t); const u = ease((t % 6 - 1) / 1.6), p = f.at(1.1, 2.1, -.2).lerp(c.at(1, 2.15, .1), u); d.position.copy(p); d.rotation.y = WEST; f.reach('L', p.clone().add(V(.1, -.05, .1)), 1 - ease((u - .8) / .2)); c.reach('R', p.clone().add(V(-.1, -.05, -.1)), 1); c.reach('L', p.clone().add(V(-.1, -.08, .14)), 1); }); at(k, 'לכהנים', x, EK + 5, z, .9, GOLD);
  },
  // He reads beside the Mizbeach, with the basket on his shoulder; then in his hands, with the hand of the kohen under it; and then he puts it down at the south-western corner.
  read(k, how) {
    const { EK, AZ } = k.w.plan.levels, x = CORNER.x + 1.6, z = AZ + 36.6, f = k.man('man', 33, x, z, NORTH), b = basket('wicker', ['fig', 'rimon'], ['grape', 'fig']); k.hour(5.5); const say = (w, c = GOLD) => at(k, w, x, EK + 5.2, z, .85, c);
    if (how === 'shoulder' || how === 'yehudah') { shoulder(k, f, b); const c = k.man('kohen', 20, x - 2.6, z - 1, EAST - .4); k.every(6, () => gesture(c.g, 'nod'), 2); say(how === 'yehudah' ? 'עד ארמי אובד אבי' : 'הגדתי היום', how === 'yehudah' ? BLUE : GOLD); return; }
    if (how === 'down' || how === 'wave') { const c = k.man('kohen', 20, x, z - 2.2, SOUTH); f.turn = NORTH; k.put(flap(k, b)); if (how === 'wave') say('ארמי אובד אבי'); k.each(t => { const u = how === 'down' ? ease((t - .6) / 2) : 1, s = how === 'wave' ? t * 1.25 : 0, p = f.at(.02, 2.92, .62).lerp(V(x, EK + 2.05, z - 1.1), u); p.z += Math.sin(s) * .3 * u; p.y += Math.sin(s * 2) * .16 * u; b.position.copy(p); f.reach('R', p.clone().add(V(.44, .42, .1)), 1); f.reach('L', p.clone().add(V(-.44, .42, .1)), u); c.reach('R', p.clone().add(V(-.12, -.02, -.1)), u); c.reach('L', p.clone().add(V(.14, -.02, -.1)), u); }); return; }
    const px = CORNER.x + .9, pz = AZ + 34; if (how === 'put') { k.put(b); f.g.position.set(px, f.g.position.y, pz + 1.3); k.each(t => { const u = ease((t - .5) / 1.6); f.g.position.set(px, EK, pz + 1.3); b.position.copy(f.at(1, 1.95, 0)).lerp(V(px, EK + .02, pz), u); f.act('stoop', u * (1 - ease((t - 2.8) / 1))); f.reach('R', b.position.clone().add(V(.44, .35, .1)), 1 - ease((t - 2.6) / .6)); f.reach('L', b.position.clone().add(V(-.44, .35, .1)), 1 - ease((t - 2.6) / .6)); }); return; }
    lay(k, b, px, EK + .02, pz, 0, 1); k.each(() => { f.g.position.set(px, EK, pz + 3.6); f.act('bow', 1); });
  },
  // Those who can read and those who can't.
  prompt(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(5.4); const one = (dx, helped, word, color, sad) => { const f = k.man('man', dx < 0 ? 33 : 47, x + dx, z, SOUTH); if (sad) { k.every(5, () => gesture(f.g, 'shrug'), .5); } else shoulder(k, f, basket('wicker', dx < 0 ? ['fig'] : ['green'], ['rimon', 'fig'])); if (helped) { const c = k.man('kohen', dx < 0 ? 20 : 26, x + dx - 1.9, z + .4, EAST - .4); k.every(4, () => gesture(c.g, 'explain'), .3); } at(k, word, x + dx, EK + 5, z, .8, color); };
    one(-3, how === 'all', 'יודע לקרות', BLUE); if (how !== 'can') one(3, how !== 'stay', 'אינו יודע לקרות', how === 'stay' ? RED : BLUE, how === 'stay');
  },
  // Baskets on a table. The words under and above them are those of the mishnah.
  baskets(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD, put = (o, d, y, s = 1.5) => lay(k, o, x + d, y, z, 0, s), S = (w, d, c = GOLD, h = 4.4) => at(k, w, x + d, EK + h, z, .72, c); k.hour(5.6);
    const seven = ['fig', 'grape', 'rimon', 'date', 'olive'], other = ['esrog', 'quince'], y = stall(k, how === 'three' ? 8.6 : 6.6), rich = how === 'rich', poor = how === 'poor';
    if (rich) { put(basket('silver', ['fig', 'rimon']), -1.5, y); put(basket('gold', ['grape', 'fig']), 1.5, y); S('קלתות של כסף ושל זהב', 0); } else if (poor) { put(basket('willow', ['fig']), -1.5, y); put(basket('willow', ['green']), 1.5, y); S('סלי נצרים', 0); }
    else if (how === 'give') { put(basket('willow', ['fig']), 0, y); const f = k.man('man', 33, x + 2.6, z - 2, SOUTH + .4), c = k.man('kohen', 20, x - 1.6, z - 1.9, SOUTH - .3); k.every(5, () => gesture(f.g, 'show'), .4); k.each(t => { c.reach('R', V(x - .62, y + .6, z - .2), ease((t - 1.4) / 1)); }); S('לכהנים', 0); return; }
    else if (how === 'other') { put(basket('wicker', ['fig'], other), 0, y, 1.9); S('חוץ משבעת המינים', 0, BLUE); } else if (how === 'seven') { put(basket('wicker', ['fig'], seven), 0, y, 1.9); S('משבעת המינים', 0, GOLD); }
    else if (how.startsWith('three') || how.startsWith('part')) { const now = +how.slice(-1) || 0; [['הבכורים', ['fig'], null, 1], ['תוספת הבכורים', ['fig'], ['fig'], 2], ['עיטור הבכורים', ['fig'], ['rimon', 'grape'], 3]].forEach(([w, a, b, i]) => { const d = (2 - i) * 2.6; put(basket('wicker', a, b), d, y, i === 2 ? 1.7 : 1.5); at(k, w, x + d, EK + 4.2 + (i === 2 ? .8 : 0), z, .66, !now || now === i ? GOLD : GREY); }); }
    else if (how === 'land') { put(basket('wicker', ['fig'], ['fig']), -1.7, y); put(basket('wicker', ['fig'], ['fig']), 1.7, y); S('מן הארץ', 1.7, BLUE); S('אינה מן הארץ', -1.7, RED); }
    k.man('man', 33, x + 1.6, z - 2.1, SOUTH); k.man('kohen', 20, x - 1.6, z - 2.1, SOUTH);
  },
  // What the kohen may do with them, as with anything he owns.
  owns(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(5.8); const words = { buy: ['עבדים', 'וקרקעות', 'ובהמה טמאה'], debt: ['בעל חוב'], kesubah: ['כתובה', 'ספר תורה'] }[how], y = stall(k, 5.4); lay(k, basket('willow', ['fig', 'rimon']), x - 1, y, z, 0, 1.4); const c = k.man('kohen', 20, x - 1.2, z - 2, SOUTH), m = k.man('man', 47, x + 1.7, z - 2, SOUTH - .3); k.every(5, () => gesture(c.g, 'show'), .4); k.every(5, () => gesture(m.g, 'nod'), 2.4);
    if (how === 'kesubah') { const g = new T.Group(), par = std('#efe2c2', { roughness: 1 }), wood = std('#6d4728'); for (const d of [-.36, .36]) g.add(mesh(new T.CylinderGeometry(.16, .16, 1.15, 18), par, d, .95, 0), mesh(new T.CylinderGeometry(.045, .045, 1.9, 10), wood, d, .95, 0), mesh(new T.CylinderGeometry(.2, .2, .06, 18), wood, d, 1.55, 0), mesh(new T.CylinderGeometry(.2, .2, .06, 18), wood, d, .35, 0)); g.add(mesh(new T.BoxGeometry(.6, 1.05, .03), par, 0, .95, .13)); for (let i = 0; i < 9; i++) g.add(mesh(new T.BoxGeometry(.38, .025, .01), std('#4a4038'), 0, 1.35 - i * .1, .15)); lay(k, g, x + 1.2, y, z, 0, .85); }
    words.forEach((w, i) => at(k, w, x + (words.length - 1) / 2 * 2.9 - i * 2.9, EK + 4.9, z - 1.6, .78, GOLD));
  },
  share(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(5.9); if (how === 'one') { const f = k.man('kohen', 26, x + 1.7, z, WEST), c = k.man('kohen', 20, x - 1.7, z, EAST), b = k.put(basket('willow', ['fig', 'rimon'])); at(k, 'חבר', x - 1.7, EK + 4.7, z, .85, GOLD); k.each(t => { const u = ease((t - .8) / 1.6), p = f.at(1, 1.95, 0).lerp(c.at(1, 1.95, 0), u); b.position.copy(p); for (const [q, s, v] of [[f, 1, 1 - ease((u - .8) / .2)], [c, -1, ease(u / .5)]]) { q.reach('R', p.clone().add(V(0, .15, -.44 * s)), v); q.reach('L', p.clone().add(V(0, .15, .44 * s)), v); } }); return; }
    const y = stall(k, 7); for (let i = 0; i < 5; i++) lay(k, basket(i % 2 ? 'willow' : 'wicker', KINDS[i]), x - 2.6 + i * 1.3, y, z, i, 1.05); for (let i = 0; i < 7; i++) { const c = k.man('kohen', 20 + i * 2, x - 4.6 + i * 1.55, z - 2 - (i % 2) * .7, SOUTH); if (i % 2) k.every(6, () => gesture(c.g, 'talk'), i * .6); else k.each(t => { c.reach('R', V(x - 4.2 + i * 1.4, y + .55, z - .5), .5 + .5 * Math.sin(t * 1.3 + i)); }); } at(k, 'אנשי משמר', x, EK + 5, z - 1.8, .95, GOLD);
  },
};
export { ox, plays, shoulder }; // the mission of the bikkurim uses them too
// Every picture that bikkurim.js shows
export const firsts = ['field/walk', 'field/see', 'field/tie', 'field/pick', 'square/come', 'square/sleep', 'square/houses', 'square/call', 'way/fruit', 'way/ox', 'way/flute', 'way/send', 'way/crown', 'meet/many', 'meet/few'];
export const ups = ['mount/flute', 'mount/all', 'mount/king', 'leviim', 'doves/hang', 'doves/hand', 'read/shoulder', 'read/yehudah', 'read/down', 'read/wave', 'read/put', 'read/bow', 'prompt/can', 'prompt/both', 'prompt/stay', 'prompt/all', 'baskets/rich', 'baskets/poor', 'baskets/give', 'baskets/other', 'baskets/seven', 'baskets/three', 'baskets/part1', 'baskets/part2', 'baskets/part3', 'baskets/land', 'owns/buy', 'owns/debt', 'owns/kesubah', 'share/one', 'share/all'], streets = ['street/walk', 'street/greet'];
