// The people and animals of Yom Kippur, for the player who is the Kohen Gadol and for the one who watches him.
import { T, V, std, metal, lathe, mesh, ease } from '../days/kit.js';
import { beast } from './beasts.js';
import { reachTo } from '../../engine/actors.js';
import { WAY, MID, BULL, KALPI, STANDS, SHEET, READ, along, booth, post } from './place.js';
const PI = Math.PI;
export const S = {}; // what the scenes need from the stage that stands now
export const bowl = (color = '#dfe3ea') => { const g = lathe([[0, 0], [.06, .02], [.24, .14], [.33, .3], [.36, .31], [.3, .29], [.2, .16], [0, .05]], metal(color)); g.add(mesh(new T.CircleGeometry(.28, 20).rotateX(-PI / 2), std('#8e1410', { roughness: .08 }), 0, .24, 0)); return g; };
export const kalpi = () => { const g = new T.Group(), m = std('#8a5a32'); g.add(lathe([[0, 0], [.4, 0], [.46, .1], [.46, .62], [.5, .7], [.42, .7], [.38, .1], [0, .08]], m)); return g; };
export const lot = () => mesh(new T.BoxGeometry(.24, .07, .16), metal());
export const kiton = () => { const g = lathe([[0, 0], [.18, 0], [.26, .16], [.24, .42], [.12, .62], [.16, .76], [.13, .76], [.09, .62]], metal()); g.add(mesh(new T.TorusGeometry(.17, .03, 8, 16), metal(), .26, .42, 0)); return g; };
export const sefer = () => { const g = new T.Group(), page = std('#ead9b4', { side: T.DoubleSide }), wood = std('#6b4222'); for (const s of [-1, 1]) { g.add(mesh(new T.CylinderGeometry(.13, .13, 1.05, 14), page, 0, .1, s * .3), mesh(new T.CylinderGeometry(.035, .035, 1.6, 8), wood, 0, .1, s * .3)); } g.add(mesh(new T.BoxGeometry(.02, 1, .5), page, .1, .1, 0)); return g; };
export const rope = () => { const g = mesh(new T.TorusGeometry(.2, .05, 8, 18).rotateX(PI / 2), std('#c9ab72', { roughness: 1 })); return g; };

export function yard(w, c, o = {}) {
  const { EK, EY, EN, UL } = w.plan.levels, s = w.scale, beasts = [], put = (kind, i, x, z, turn) => { const b = beast(kind, s, i); b.put(x, c.floor(x, z), z, turn); c.group.add(b.g); beasts.push(b); return b; }, r = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
  for (const k in S) delete S[k];
  const gild = v => w.acts.props?.get('pan')?.traverse(q => { const m = q.material; if (m?.metalness > .5) m.color.set(v ? '#ffc04a' : '#e4e6ea'); }); // today's pan is a golden one
  const people = [], kohanim = [], add = (list, kind, i, x, z, face) => { const f = c.add(kind, i, x, z, face); list.push(f); return f; }; S.people = people; S.kohanim = kohanim;
  for (let i = 0; i < 13; i++) if (!o.watch || Math.abs((i % 7) * 7.6 + 24 + (i > 6 ? 3 : 0) - 53) > 6) add(people, 'man', 70 + i, -6.5 + (i > 6 ? 5.4 : 0) + r(i), 24 + (i % 7) * 7.6 + (i > 6 ? 3 : 0) + r(i + 3) * 2, PI + (r(i) - .5) * .6);
  for (const [i, x, z, f] of [[0, -58, 33, 0], [1, -57.6, 37, .2], [2, -47, 38, PI], [3, -40, 41, PI], [4, -26, 36, -1.4], [5, -20, 37, -1.6], [6, -16, 40, -1.8], [7, -63, 104, 1.2], [8, -24, 101, 1.8], [9, -17, 97, 2]]) add(kohanim, 'kohen', 40 + i, x, z, f);
  // ---- the bull, with its head turned to the west, and the two goats
  const bull = o.bull === false ? null : put('bull', 0, BULL.x, BULL.z, -PI / 2); if (bull) { const t = bull.tick; bull.tick = (...a) => { t(...a); bull.bones[1].rotation.y -= .35; bull.bones[2].rotation.y -= .75 * (1 - bull.low); }; } S.bull = bull;
  const side = o.side ?? 1; // 1: the lot for Hashem is in his right hand. He faces east, so his right is the south
  const goats = o.goats === false ? [] : [1, -1].map((k, i) => { const g = put('goat', i, KALPI.x + 3.1, KALPI.z + k * 1.7, PI); g.side = k; return g; }); S.goat = goats.find(g => g.side === side); S.azazel = goats.find(g => g.side !== side); S.side = side;
  const table = c.thing(new T.Group(), KALPI.x, EK, KALPI.z); table.visible = o.table !== false; const k0 = kalpi(); k0.position.y = 1.2; table.add(k0); { const leg = std('#7b5230'); table.add(mesh(new T.BoxGeometry(.9, .1, .9), leg, 0, 1.15, 0)); for (const a of [-.35, .35]) for (const b of [-.35, .35]) table.add(mesh(new T.BoxGeometry(.1, 1.1, .1), leg, a, .55, b)); } const wall = { x0: KALPI.x - .5, x1: KALPI.x + .5, z0: KALPI.z - .5, z1: KALPI.z + .5, y0: EK, y1: o.table === false ? EK - 1 : EK + 2 }, bar = { x0: BULL.x - .8, x1: BULL.x + .8, z0: BULL.z - 2.2, z1: BULL.z + 1, y0: bull ? EK : -99, y1: bull ? EK + 3 : -99 }; w.phys.solid.push(wall, bar);
  // ---- the linen sheet
  const SH = o.sheet || { ...SHEET, y: EK };const sheet = c.thing(new T.Group(), SH.x, SH.y, SH.z), cloth = mesh(new T.PlaneGeometry(6, 3.7, 24, 6), std('#fbf7ec', { side: T.DoubleSide, roughness: 1 }), 0, 0, 0); cloth.geometry.translate(0, 1.85, 0); sheet.add(cloth); S.sheet = { up: 0, k: 0 }; const hold = [-1, 1].map((d, i) => c.add('kohen', 54 + i, SH.x + d * 3.35, SH.z, PI / 2, SH.y)); hold.forEach((f, i) => { f.each = () => { const y = SH.y + .3 + 3.3 * S.sheet.k; for (const [h, u] of [['L', 0], ['R', .3]]) f.reach(h, V(f.g.position.x + (i ? -.35 : .35), Math.min(y + u, SH.y + 3.5), SH.z - .15), .9); }; });
  const bowls = STANDS.map(q => { const b = c.thing(bowl(), q.x, UL + 1.6, q.z); b.visible = false; return b; }); S.bowls = bowls;
  let lay = 0;
  // ---- everybody falls on his face, and gets up again
  const all = () => [...people, ...kohanim]; S.fall = () => { S.low = 1; c.after(4.6, () => { S.low = 0; }); all().forEach((f, i) => c.after(r(i) * .5, () => { f.fall = 1; })); c.after(4.6, () => all().forEach(f => { f.fall = 0; })); };
  S.dress = kind => { if (S.worn === kind || o.watch) return; S.worn = kind; w.wear(kind); if (kind === 'gadol' && !w.body.userData.wear) w.wear('kohen'); }; const hush = f => { if (c.jump) return f(); document.body.classList.add('hush'); setTimeout(() => { f(); setTimeout(() => document.body.classList.remove('hush'), 500); }, 700); };
  const gone = b => { if (b) b.g.visible = false; }, run = {
    fall() { if (!c.jump) S.fall(); }, linen() { S.dress('levi'); }, gold() { S.dress('gadol'); }, own() { S.dress('man'); },
    wool() { if (!S.azazel.wool) S.azazel.tie(); }, lots() { table.visible = false; wall.y0 = wall.y1 = -99; const A = S.azazel, G = S.goat; A.speed = G.speed = 7; if (c.jump) { A.put(-19.5, EK, 56.5, 0); G.put(-30, EK, 44.2, -PI / 2); } else { A.path = [[-15.8, 53.4, EK], [-17, 56.6, EK], [-19.4, 56.5, EK, 0]]; G.path = [[-15.8, 46, EK], [-24, 44, EK], [-30, 42.4, EK], [-30, 44.2, EK, -PI / 2]]; } },
    noBull() { gone(bull); bar.y0 = bar.y1 = -99; }, noGoat() { gone(S.goat); }, bowl(i) { bowls[+i].visible = true; }, noBowl(i) { bowls[+i].visible = false; }, put(i) { bowls[+i].visible = true; w.carry = ''; }, takeUp(i) { bowls[+i].visible = false; if (!(w.mission?.step?.id === 'mix' && i === '0')) bowls[1 - i].visible = true; w.carry = 'bowl'; }, both() { bowls.forEach(b => { b.visible = true; }); w.carry = ''; },
    tookBull() { run.noBull(); w.carry = 'bowl'; }, tookGoat() { run.noGoat(); w.carry = 'bowl'; }, tookLamb() { w.carry = 'bowl'; },
    // The man who was prepared for it leads the goat out through Nikanor.
    send() { const h = w.helper('ish'), A = S.azazel; if (c.jump) { gone(A); h?.hide(); return; } A.speed = 6; A.path = [[-13, 63, null], [-8, 66, null], [0, 67.5, null], [12, 67.5, null], [40, 67.5, null], [120, 67.5, null]]; h?.go([[-10, 64], [2, 67.5], [14, 67.5], [42, 67.5], [122, 67.5]], 6.2); c.after(24, () => { gone(A); h?.hide(); }); },
    party() { party(w, c); },
    // ---- the player leads the goat
    follow() { S.led = true; w.door(215, MID)?.open(1); if (S.kg) S.kg.lean = false; }, edge() { S.edge = true; }, sent() { S.led = S.edge = S.held = false; hush(() => gone(S.azazel)); }, night() { hush(() => { w.hour = 13; }); },
    // ---- the Kohen Gadol, for the one who watches him
    kgLots() { const f = S.kg; if (!f) return; f.lean = false; f.put(-30, 50, 0, EK); f.go([[KALPI.x - 2, KALPI.z, EK, 0]], 9).then(() => { f.box = true; }); }, kgIn() { const f = S.kg; f.box = f.up = false; f.act('reach', .8).go([[-26, 54, EK], [-52, 47, EK], [-60, 58, null], [-74, MID, null], [-90, MID, UL], [-110, MID, UL, PI]], c.jump ? 9 : 14); }, kgOut() { const f = S.kg; f.act(null).put(-92, MID, 0, UL); if (!c.jump) f.go([[-77.4, MID, UL, 0]], 5); else f.put(-77.4, MID, 0, UL); },
    kgGoat() { const f = S.kg; f.lean = true; f.put(-17, 56.5, PI, EK); run.lots(); run.wool(); }, kgRead() { const f = S.kg; f.lean = false; f.put(READ.x, READ.z, 0, EN); f.hold(sefer(), 1, 2.35).act('reach', .8); gone(S.azazel); }, kgHome() { const f = S.kg; f.hold(null).act(null); S.star = f; party(w, c); f.go([[86, MID, EN], [120, MID, EN]], 1.6); } };
  if (o.watch) { const f = S.kg = c.add('levi', 99, BULL.x + 2.1, BULL.z + 1.7, PI, EK); f.lean = true; f.each = () => { const b = f.lean && (f.g.position.x < -40 ? bull : S.azazel); if (b?.g?.visible) { const p = b.crown(); if (p.distanceTo(f.at(0, 2.4, 0)) < 3.4) for (const [h, d] of [['L', .13], ['R', -.13]]) f.reach(h, p.clone().add(V(0, 0, d)), 1); } if (f.box) for (const [h, d] of [['L', -.5], ['R', .5]]) f.reach(h, f.up && (h === 'R') === (side > 0) ? f.at(.4, 4.2, d) : f.at(.95, 2.3, d * .5), 1); }; }
  if (o.road) way(w, c, run, r);
  return { run, people, kohanim, tick(dt, t) {
    { const h = o.watch && w.helper('friend'); if (h) { lay += ((S.low || 0) - lay) * Math.min(1, dt * 3.2); const d = lay * lay * (3 - 2 * lay), u = h.g.userData.tilt; if (lay > .01 || h.lay) { h.pose(lay > .3 ? 'bow' : null); h.face(S.low ? 180 : 90); u.rotation.z = -1.5 * d; u.position.set(-1.1 * d, .32 * d, 0); h.lay = lay > .01; } } }
    if (S.wave != null) S.wave += dt; S.road?.(dt, t); if (S.edge && S.led && w.me.z > WAY.z1 + 8) { S.led = false; const q = along(1, 588.8); S.azazel.speed = 18; S.azazel.path = [[w.me.x + 3, w.me.z + 2, 0], [q.x, q.z, 0, PI / 2]]; } if (S.led && S.azazel.g.visible) { const b = S.azazel, p = b.g.position, d = Math.hypot(w.me.x - p.x, w.me.z - p.z); b.speed = Math.max(4, (d - 2) * 3); b.path = d > 3 * s ? [[w.me.x, w.me.z]] : []; if (d > 30) b.put(w.me.x + 1.5, w.me.y, w.me.z + 1.5); }
    for (const b of beasts) b.tick(dt, t, (x, z, y) => w.phys.floor(x, z, y)); gild(true); const q = S.sheet; q.k += (q.up - q.k) * Math.min(1, dt * 3.4); cloth.scale.y = Math.max(.03, q.k); cloth.visible = q.k > .04; const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.6 + t * 1.6) * .07); p.needsUpdate = true;
  }, end() { wall.y0 = wall.y1 = bar.y0 = bar.y1 = -99; gild(false); } };
}
// The people who walk him home, singing. They go along with the player.
export function party(w, c) {
  if (S.party) return; S.party = 1; const { EN } = w.plan.levels; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, f = c.add('man', 90 + i, 62 + Math.cos(a) * 9, MID + Math.sin(a) * 8, a, EN); f.bob = 6 + i % 3; f.act('reach', .9); f.each = (g, t) => { const b = a + t * .16, me = S.star?.g.position || w.me, x = me.x + Math.cos(b) * (4.6 + i % 2 * 2), z = me.z + Math.sin(b) * (4.6 + i % 2 * 2); if (w.phys.floor(x, z, me.y + 2) != null) { const q = f.g.position, k = .03; q.x += (x - q.x) * k; q.z += (z - q.z) * k; f.turn = Math.atan2(-(me.z - q.z), me.x - q.x); } }; } w.hour = 11.7; if (!c.jump) w.sound.song();
}
export { ease };

// ---- the way to the desert: the men on the posts, the people at the gate, a man in every booth, and those who walk along from one booth to the next
function way(w, c, run, r) {
  const V0 = WAY.h, flag = () => { const q = mesh(new T.PlaneGeometry(1.1, .7, 6, 3), std('#ffffff', { side: T.DoubleSide }), .55, 0, 0), g = new T.Group(); g.add(q); return g; }, N = WAY.posts.length;
  S.posts = WAY.posts.map(([leg, u], i) => { const q = along(leg, u, post(leg, u)), f = c.add('man', 30 + i, q.x, q.z, leg ? PI : -PI / 2, 4), h = flag(); c.group.add(h); f.each = () => { const on = S.wave != null && S.wave > (N - 1 - i) * .55, a = on ? Math.sin(c.t * 7 + i) * .9 : 0, p = f.at(on ? .3 : .5, on ? 4.4 : 1.9, a); f.reach('R', p, on ? 1 : .5); h.position.copy(p); h.rotation.set(0, a, on ? .2 : -1.4); }; return f; });
  for (let i = 0; i < 7; i++) { const f = c.add('man', 20 + i, 226 + (i % 4) * 4.2 + r(i), MID + (i % 2 ? 7 : -7) + r(i + 2) * 3, i % 2 ? PI / 2 : -PI / 2, 0); f.bob = i % 3 ? 5 : 0; f.act('wash', .3); }
  const leaf = std('#5e7a3a', { roughness: 1 }), loaf = std('#d9a55a'), cone = new T.ConeGeometry(.3, 2.6, 5);
  WAY.booths.forEach(([leg], b) => { const q = booth(b, 0, V0), g = c.thing(new T.Group(), q.x, 0, q.z, leg ? -PI / 2 : 0), m = new T.InstancedMesh(cone, leaf, 40), d = new T.Object3D(); for (let i = 0; i < 40; i++) { const k = i + b * 40; d.position.set(-5 + r(k) * 10, 6.1 + r(k + 50) * .3, 2.4 + r(k + 90) * 7.2); d.rotation.set(r(k + 7) * 6, r(k + 8) * 6, 1.4); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.castShadow = true; g.add(m); for (const x of [-1, 0, 1]) g.add(mesh(new T.SphereGeometry(.3, 12, 8), loaf, x, 1.7, 7.7)); const j = kiton(); j.position.set(1.8, 1.55, 7.7); g.add(j); });
  // Two men sit in each booth over Yom Kippur. One is a helper of the mission where he has something to say, and the others are here.
  const pairs = WAY.booths.map(([leg], b) => [0, 1].map(k => { const q = booth(b, k ? 3 : -3, V0 + 4); return Object.assign(c.add('man', 40 + b * 2 + k, q.x, q.z, leg ? 0 : PI / 2, 0), { b, home: q }); })), first = Array.from({ length: 6 }, (_, i) => { const f = c.add('man', 8 + i, 246 + r(i) * 3, MID + (i - 2.5) * 1.3, 0, 0); f.bob = 0; return f; });
  let walking = []; const turn = l => { for (const f of walking) if (!l.includes(f)) { const h = f.home || { x: 262, z: MID + 4 }; f.path = []; f.go([[h.x, h.z, 0]], 5); f.act(null); } walking = l; };
  Object.assign(run, { walkers(i) { turn(i === 'first' ? first : i === 'none' ? [] : pairs[+i]); if (c.jump) walking.forEach((f, k) => f.put(w.me.x - 2, w.me.z + k, 0, 0)); }, tired() { S.tired = true; }, lift() { S.held = true; S.led = S.tired = false; }, down() { S.held = false; S.led = true; const g = S.azazel; g.g.rotation.x = 0; g.put(w.me.x + 1.4, 0, w.me.z + 1.6); } });
  const was = run.night; run.night = () => { was(); turn([]); };
  S.road = (dt, t) => {
    if (S.tired && S.led && w.me.z > 176) { const q = along(1, 192.4); S.led = false; S.azazel.speed = 9; S.azazel.path = [[q.x, q.z, 0, 0]]; } // it stands still, and waits to be carried
    walking.forEach((f, i) => { const m = w.me, back = 3.4 + (i >> 1) * 2.4, s = i % 2 ? 1.7 : -1.7, x = m.x + Math.sin(m.face) * back + Math.cos(m.face) * s, z = m.z + Math.cos(m.face) * back - Math.sin(m.face) * s, d = Math.hypot(x - f.g.position.x, z - f.g.position.z); f.path = d > 2 ? [[x, z, 0]] : []; f.speed = Math.max(3, d * 2.2); if (d > 45) f.put(x, z, 0, 0); if (d <= 2) f.turn = Math.atan2(m.z - f.g.position.z, -(m.x - f.g.position.x)) + PI; });
    if (S.held) { const g = S.azazel, b = w.body, q = b.localToWorld(V(-.22, 2.05, 0)); g.path = []; g.g.position.copy(q); g.turn = g.g.rotation.y = b.rotation.y + PI / 2; g.held = 1; const h = [b.localToWorld(V(.45, 2.55, .5)), b.localToWorld(V(.45, 2.55, -.5))]; reachTo(b, 'R', h[0], .95); reachTo(b, 'L', h[1], .95); }
  };
}
