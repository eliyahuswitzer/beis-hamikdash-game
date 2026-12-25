// The people and animals of Yom Kippur, for the player who is the Kohen Gadol and for the one who watches him.
import { T, V, std, metal, lathe, mesh, ease } from '../days/kit.js';
import { beast } from './beasts.js';
import { reachTo } from '../../engine/actors.js';
import { MID, BULL, KALPI, STANDS, SHEET, READ } from './place.js';
const LEAVE = 4, BACK = 9, NIGHT = 12.25; // hours of the day on the long road
import { Way, W, X, D, WAY, POSTS, boothAt, land } from './way.js';
import { mood } from './goat.js';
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
  const extra = o.lamb ? put(o.lamb.kind || 'lamb', 0, o.lamb.x, o.lamb.z, -PI / 2) : null; // the animal of a korban of its own, in the north
  const table = c.thing(new T.Group(), KALPI.x, EK, KALPI.z); table.visible = o.table !== false; const k0 = kalpi(); k0.position.y = 1.2; table.add(k0); { const leg = std('#7b5230'); table.add(mesh(new T.BoxGeometry(.9, .1, .9), leg, 0, 1.15, 0)); for (const a of [-.35, .35]) for (const b of [-.35, .35]) table.add(mesh(new T.BoxGeometry(.1, 1.1, .1), leg, a, .55, b)); } const wall = { x0: KALPI.x - .5, x1: KALPI.x + .5, z0: KALPI.z - .5, z1: KALPI.z + .5, y0: EK, y1: o.table === false ? EK - 1 : EK + 2 }, bar = { x0: BULL.x - .8, x1: BULL.x + .8, z0: BULL.z - 2.2, z1: BULL.z + 1, y0: bull ? EK : -99, y1: bull ? EK + 3 : -99 }; w.phys.solid.push(wall, bar);
  // ---- the linen sheet
  const SH = o.sheet || SHEET(w.plan), way1 = o.sheet ? 1 : w.plan.parvah.o; const sheet = c.thing(new T.Group(), SH.x, SH.y, SH.z), cloth = mesh(new T.PlaneGeometry(6, 3.7, 24, 6), std('#fbf7ec', { side: T.DoubleSide, roughness: 1 }), 0, 0, 0); cloth.geometry.translate(0, 1.85, 0); sheet.add(cloth); S.sheet = { up: 0, k: 0 }; const hold = [-1, 1].map((d, i) => c.add('kohen', 54 + i, SH.x + d * 3.35, SH.z, way1 * PI / 2, SH.y)); hold.forEach((f, i) => { f.each = () => { const y = SH.y + .3 + 3.3 * S.sheet.k; for (const [h, u] of [['L', 0], ['R', .3]]) f.reach(h, V(f.g.position.x + (i ? -.35 : .35), Math.min(y + u, SH.y + 3.5), SH.z - .15 * way1), .9); }; });
  const bowls = STANDS.map(q => { const b = c.thing(bowl(), q.x, UL + 1.6, q.z); b.visible = false; return b; }); S.bowls = bowls;
  let lay = 0;
  // ---- everybody falls on his face, and gets up again
  const all = () => [...people, ...kohanim]; S.fall = () => { S.low = 1; c.after(4.6, () => { S.low = 0; }); all().forEach((f, i) => c.after(r(i) * .5, () => { f.fall = 1; })); c.after(4.6, () => all().forEach(f => { f.fall = 0; })); };
  S.dress = kind => { if (S.worn === kind || o.watch) return; S.worn = kind; w.wear(kind); if (kind === 'gadol' && !w.body.userData.wear) w.wear('kohen'); }; const hush = f => { if (c.jump) return f(); document.body.classList.add('hush'); setTimeout(() => { f(); setTimeout(() => document.body.classList.remove('hush'), 500); }, 700); };
  const gone = b => { if (b) b.g.visible = false; }, run = {
    fall() { if (!c.jump) S.fall(); }, linen() { S.dress('levi'); }, gold() { S.dress('gadol'); }, own() { S.dress('man'); },
    wool() { if (!S.azazel.wool) S.azazel.tie(); if (S.goat && !S.goat.wool) S.goat.tie(true); }, lots() { table.visible = false; wall.y0 = wall.y1 = -99; const A = S.azazel, G = S.goat; A.speed = G.speed = 7; if (c.jump) { A.put(-19.5, EK, 56.5, 0); G.put(-30, EK, 44.2, -PI / 2); } else { A.path = [[-15.8, 53.4, EK], [-17, 56.6, EK], [-19.4, 56.5, EK, 0]]; G.path = [[-15.8, 46, EK], [-24, 44, EK], [-30, 42.4, EK], [-30, 44.2, EK, -PI / 2]]; } },
    noBull() { gone(bull); bar.y0 = bar.y1 = -99; }, noGoat() { gone(S.goat); }, bowl(i) { bowls[+i].visible = true; }, noBowl(i) { bowls[+i].visible = false; }, put(i) { bowls[+i].visible = true; w.carry = ''; }, takeUp(i) { bowls[+i].visible = false; if (!(w.mission?.step?.id === 'mix' && i === '0')) bowls[1 - i].visible = true; w.carry = 'bowl'; }, both() { bowls.forEach(b => { b.visible = true; }); w.carry = ''; },
    tookBull() { run.noBull(); w.carry = 'bowl'; }, tookGoat() { run.noGoat(); w.carry = 'bowl'; }, tookLamb() { gone(extra); w.carry = 'bowl'; }, tookMusaf() { gone(extra); },
    // His pan waits on the floor while he fills the kaf.
    panDown() { w.carry = ''; if (!S.pan) { const g = mesh(new T.BoxGeometry(.8, .16, .7), metal()); g.add(mesh(new T.BoxGeometry(.6, .1, .5), std('#c4401c', { emissive: '#ff5a1c', emissiveIntensity: .8 }), 0, .06, 0), mesh(new T.CylinderGeometry(.05, .05, 1.3, 8).rotateZ(PI / 2), metal(), 1, 0, 0)); S.pan = c.thing(g, -62.6, EK + .1, 71.4, .4); } S.pan.visible = true; }, panUp() { if (S.pan) S.pan.visible = false; w.carry = 'pan'; },
    // The man who was prepared for it leads the goat out through Nikanor.
    send() { const h = w.helper('ish'), A = S.azazel; if (c.jump) { gone(A); h?.hide(); return; } A.speed = 6; A.path = [[-13, 63, null], [-8, 66, null], [0, 67.5, null], [12, 67.5, null], [40, 67.5, null], [120, 67.5, null]]; h?.go([[-10, 64], [2, 67.5], [14, 67.5], [42, 67.5], [122, 67.5]], 6.2); c.after(24, () => { gone(A); h?.hide(); }); },
    party() { party(w, c); },
    // ---- the player leads the goat
    follow() { S.led = true; w.door(215, MID)?.open(1); if (S.kg) S.kg.lean = false; }, edge() { S.edge = true; }, sent() { S.led = S.edge = S.held = false; hush(() => gone(S.azazel)); }, night() { hush(() => { w.hour = o.road ? BACK : 13; S.eve = o.road; S.sat = 0; run.home?.(); }); },
    // ---- the Kohen Gadol, for the one who watches him
    kgLots() { const f = S.kg; if (!f) return; f.lean = false; f.put(-30, 50, 0, EK); f.go([[KALPI.x - 2, KALPI.z, EK, 0]], 9).then(() => { f.box = true; }); }, kgIn() { const f = S.kg; f.box = f.up = false; f.act('reach', .8).go([[-26, 54, EK], [-52, 47, EK], [-60, 58, null], [-74, MID, null], [-90, MID, UL], [-110, MID, UL, PI]], c.jump ? 9 : 14); }, kgOut() { const f = S.kg; f.act(null).put(-92, MID, 0, UL); if (!c.jump) f.go([[-77.4, MID, UL, 0]], 5); else f.put(-77.4, MID, 0, UL); },
    kgGoat() { const f = S.kg; f.lean = true; f.put(-17, 56.5, PI, EK); run.lots(); run.wool(); }, kgRead() { const f = S.kg; f.lean = false; f.put(READ.x, READ.z, 0, EN); f.hold(sefer(), 1, 2.35).act('reach', .8); gone(S.azazel); }, kgHome() { const f = S.kg; f.hold(null).act(null); S.star = f; party(w, c); f.go([[86, MID, EN], [120, MID, EN]], 1.6); } };
  if (o.watch) { const f = S.kg = c.add('levi', 99, BULL.x + 2.1, BULL.z + 1.7, PI, EK); f.lean = true; f.each = () => { const b = f.lean && (f.g.position.x < -40 ? bull : S.azazel); if (b?.g?.visible) { const p = b.crown(); if (p.distanceTo(f.at(0, 2.4, 0)) < 3.4) for (const [h, d] of [['L', .13], ['R', -.13]]) f.reach(h, p.clone().add(V(0, 0, d)), 1); } if (f.box) for (const [h, d] of [['L', -.5], ['R', .5]]) f.reach(h, f.up && (h === 'R') === (side > 0) ? f.at(.4, 4.2, d) : f.at(.95, 2.3, d * .5), 1); }; }
  if (o.road) way(w, c, run, r);
  return { run, people, kohanim, tick(dt, t) {
    { const h = o.watch && w.helper('friend'); if (h) { lay += ((S.low || 0) - lay) * Math.min(1, dt * 3.2); if (lay > .01 || h.lay) { h.pose(lay > .3 ? 'bow' : null); h.face(S.low ? 180 : 90); h.lay = lay > .01; } } }
    if (S.wave != null) S.wave += dt; S.road?.(dt, t); if (S.edge && S.led && w.me.x > X(W.end) - 18) { S.led = false; const x = X(W.end) + 2.8; S.azazel.speed = 18; S.azazel.path = [[w.me.x + 3, w.me.z + 2], [x, MID, null, PI]]; } if (S.led && S.azazel.g.visible) mood(w, S, dt, t);
    for (const b of beasts) b.tick(dt, t, (x, z, y) => w.phys.floor(x, z, y)); gild(true); const q = S.sheet; q.k += (q.up - q.k) * Math.min(1, dt * 3.4); cloth.scale.y = Math.max(.03, q.k); cloth.visible = q.k > .04; const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.6 + t * 1.6) * .07); p.needsUpdate = true;
  }, end() { S.way?.end(); wall.y0 = wall.y1 = bar.y0 = bar.y1 = -99; gild(false); } };
}
// The people who walk him home, singing. They go along with the player.
export function party(w, c) {
  if (S.party) return; S.party = 1; const { EN } = w.plan.levels; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, f = c.add('man', 90 + i, 62 + Math.cos(a) * 9, MID + Math.sin(a) * 8, a, EN); f.bob = 6 + i % 3; f.act('reach', .9); f.each = (g, t) => { const b = a + t * .16, me = S.star?.g.position || w.me, x = me.x + Math.cos(b) * (4.6 + i % 2 * 2), z = me.z + Math.sin(b) * (4.6 + i % 2 * 2); if (w.phys.floor(x, z, me.y + 2) != null) { const q = f.g.position, k = .03; q.x += (x - q.x) * k; q.z += (z - q.z) * k; f.turn = Math.atan2(-(me.z - q.z), me.x - q.x); } }; } w.hour = 11.7; if (!c.jump) w.sound.song();
}
export { ease };

// ---- the way to the desert: the men on the posts, the people at the gate, two men in every booth, and those who walk along from one booth to the next
function way(w, c, run, r) {
  const V0 = W.side, flag = () => { const q = mesh(new T.PlaneGeometry(1.1, .7, 6, 3), std('#ffffff', { side: T.DoubleSide }), .55, 0, 0), g = new T.Group(); g.add(q); return g; }, N = POSTS.length, scenery = S.way = new Way(w, c.group), at = (x, v) => [x, MID + v];
  S.posts = POSTS.map((d, i) => { const x = X(d), f = c.add('man', 30 + i, x, MID - 14, PI, land(x, MID - 14) + 4.3), h = flag(); c.group.add(h); f.each = () => { const on = S.wave != null && S.wave > (N - 1 - i) * .4, a = on ? Math.sin(c.t * 7 + i) * .9 : 0, p = f.at(on ? .3 : .5, on ? 4.4 : 1.9, a); f.reach('R', p, on ? 1 : .5); h.position.copy(p); h.rotation.set(0, a, on ? .2 : -1.4); }; return f; });
  for (let i = 0; i < 12; i++) { const f = c.add('man', 20 + i, 222 + (i >> 1) * 2.9 + r(i), MID + (i % 2 ? 1 : -1) * (10.4 + r(i + 2) * 3.4), i % 2 ? PI / 2 : -PI / 2, 0); f.bob = i % 3 ? 5 : 0; f.act('reach', .9); }
  for (let i = 0; i < 32; i++) { const s = i % 2 ? 1 : -1, f = c.add('man', 60 + i, 24 + (i >> 1) * 7 + r(i) * 4, MID + s * (13 + r(i + 5) * 12), s * PI / 2, w.plan.levels.EN); f.bob = i % 4 ? 0 : 5; if (i % 3) f.act('reach', .8); } // the people in Ezras Nashim, who look up at him
  // Two men sit in each booth over Yom Kippur. One is a helper of the mission where he has something to say, and the others are here.
  const pairs = Array.from({ length: W.booths }, (_, b) => [0, 1].map(k => { const [x, z] = at(boothAt(b) + (k ? 2.6 : -2.6), V0 + 5); return Object.assign(c.add('man', 40 + b * 2 + k, x, z, PI / 2), { b, home: { x, z } }); })), first = Array.from({ length: 6 }, (_, i) => c.add('man', 8 + i, 268 + r(i) * 3, MID + (i - 2.5) * 1.3, 0));
  let walking = []; const turn = l => { for (const f of walking) if (!l.includes(f)) { const h = f.home || { x: 262, z: MID + 4 }; f.path = []; f.go([[h.x, h.z]], 6); f.act(null); f.back = h; } walking = l; for (const f of l) f.back = null; };
  Object.assign(run, { stay() { for (const f of walking) { f.path = []; f.turn = 0; } const l = walking; walking = []; if (c.jump) pairs[9].forEach((f, k) => { const [x, z] = at(X(W.alone) - 3, k ? 2 : -2); f.put(x, z, 0); }); else l.forEach(f => { f.turn = 0; }); }, walkers(i) { turn(i === 'first' ? first : i === 'none' ? [] : pairs[+i]); if (c.jump) walking.forEach((f, k) => f.put(w.me.x - 2, w.me.z + k, 0)); }, tired() { S.tired = true; }, lift() { S.held = true; S.led = S.tired = false; }, down() { S.held = false; S.led = true; const g = S.azazel; g.g.rotation.x = 0; g.put(w.me.x + 1.4, w.me.y, w.me.z + 1.6); } });
  const was = run.night; run.night = () => { was(); turn([]); }; run.home = () => pairs[9].forEach(f => f.put(f.home.x, f.home.z, PI / 2));
  const wool = mesh(new T.TorusGeometry(1.15, .07, 6, 20).rotateX(PI / 2), std('#c4142a', { roughness: 1 }), scenery.rock[0], scenery.rock[1] + 1.7, scenery.rock[2]); wool.scale.set(1.3, 1, 1.15); wool.visible = false; c.group.add(wool); S.woolOnRock = wool; { const old = run.sent; run.sent = () => { wool.visible = true; old(); }; }
  const cord = mesh(new T.CylinderGeometry(.035, .035, 1, 5).translate(0, .5, 0), std('#b9975c', { roughness: 1 })); cord.visible = false; c.group.add(cord); // the rope, from his hand to its neck
  const leash = () => { const b = S.azazel; cord.visible = !!S.led && b.g.visible; if (!cord.visible) return; const hand = w.body.userData.bones?.hR, from = hand ? hand.getWorldPosition(V()) : w.body.localToWorld(V(.35, 1.75, .62)), to = b.bones[1].getWorldPosition(V()), l = from.distanceTo(to); cord.position.copy(from); cord.scale.y = l; cord.quaternion.setFromUnitVectors(V(0, 1, 0), to.sub(from).normalize()); };
  const zone = w.plan.zones.find(z => z.way);
  S.road = (dt, t) => {
    scenery.tick(); leash(); const d = Math.max(0, Math.min(W.end, D(w.me.x))); zone.name = d ? `${Math.floor(d * 2 + .1) / 2}/12 mil` : WAY; // the sign at the top tells how far he has come
    // The sun goes on while they walk. He is at the cliff in the afternoon, long before evening, since the whole rest of the avodah comes after the sign. Then the hours pass while he sits under the branches.
    if (S.eve === undefined) { const h = LEAVE + (BACK - LEAVE) * Math.floor(d) / W.end; if (h > w.hour + .05) w.hour = h; }
    else if (S.eve && w.me.x < boothAt(9) + 12) { S.sat += dt; const h = Math.min(NIGHT, BACK + Math.floor(S.sat * 5) / 10); if (h > w.hour) w.hour = h; if (h === NIGHT) S.eve = false; }
    if (S.tired && S.led && w.me.x > X(W.lift) - 14) { S.led = false; S.azazel.speed = 20; S.azazel.path = [[X(W.lift) + 2.4, MID, null, PI / 2]]; } // it stands still, and waits to be carried
    walking.forEach((f, i) => { const m = w.me, back = .6 + (i >> 1) * 2.3, s = i % 2 ? 4.4 + (i >> 1) * .5 : -3 - (i >> 1) * .5, x = m.x + Math.sin(m.face) * back + Math.cos(m.face) * s, z = m.z + Math.cos(m.face) * back - Math.sin(m.face) * s, d = Math.hypot(x - f.g.position.x, z - f.g.position.z); if (m.x < W.x0 + 4) return; f.path = d > 2 ? [[x, z]] : []; f.speed = Math.max(3, d * 2.2); if (d > 45) f.put(x, z, 0); if (d <= 2) f.turn = Math.atan2(m.z - f.g.position.z, -(m.x - f.g.position.x)) + PI; });
    for (const f of c.all) if (f.back && !walking.includes(f) && Math.abs(f.g.position.x - w.me.x) > 260) { f.put(f.back.x, f.back.z, PI / 2); f.back = null; }
    if (S.held) { const g = S.azazel, b = w.body, q = b.localToWorld(V(-.22, 2.05, 0)); g.path = []; g.g.position.copy(q); g.turn = g.g.rotation.y = b.rotation.y + PI / 2; g.held = 1; const h = [b.localToWorld(V(.45, 2.55, .5)), b.localToWorld(V(.45, 2.55, -.5))]; reachTo(b, 'R', h[0], .95); reachTo(b, 'L', h[1], .95); }
  };
}
