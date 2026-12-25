// Who walks in the city, what can be done at its places, and what changes when the player leaves Har Habayis and comes back.
import { Nav } from '../../engine/nav.js';
import { NAMES, TOWNS, LINES as SAID } from '../../data/people.js';
import { AREA, POOL, GATE } from './layout.js';
import { ORDER, NAME, WORD, PLACE, SHOP, TEASE, HOLIDAY, LINES } from './places.js';
import * as r from './refs.js';
const PI = Math.PI, small = matchMedia('(max-width: 760px), (pointer: coarse)').matches; let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)];
const WORK = ['chol']; // days on which one buys, sells and carries loads
for (const l of LINES) if (!SAID.some(q => q.id === l.id)) SAID.push(l);
const SIDE = z => z.x < -280 ? 'west' : z.x > 200 ? 'east' : 'south';

const quoted = t => [...t.matchAll(/“([^”]+)”/g)].map(m => m[1]).join(' '); // only what is said, without “says the man”. The voices are recorded in this form
export const life = {
  found: new Set(), folk: [], did: new Set(),
  enter(w, root) { this.w = w; this.root = root; this.city = w.plan.city; this.nav = null; this.people(); this.awake = true; this.dress(); },
  // After a refresh, or going back in time: his clothes as they were.
  dress() { const { w } = this; if (!this.awake || !w.def?.free) return; const plain = this.now === 'out' && !!this.was; if (plain !== !!this.worn) { w.wear(plain ? 'man' : w.choice.role.body); this.worn = plain; } this.kit(this.now === 'out'); },
  leave() { this.folk = []; this.nav = null; this.was = this.now = this.came = null; this.worn = this.awake = false; },

  // ---- people. They get numbers below zero, so that they are still there when a small screen shows fewer visitors on Har Habayis
  people() {
    const { w, city } = this, crowd = w.crowd, S = w.plan.spots, day = w.choice.day.id, work = WORK.includes(day), night = w.hour > 12.6 || w.hour < -.6, list = []; seed = 77;
    const add = (kind, x, z, o = {}) => { const at = crowd.people.length, a = crowd.add({ kind, i: 200 + list.length * 7, x, z, face: 0, ...o }); crowd.people.length = at; a.id = -1 - list.length; a.stub.userData.id = a.id; a.who = { name: pick(NAMES), town: rnd() < .4 ? 'Yerushalayim' : pick(TOWNS) }; if (o.y != null) a.y = o.y; list.push(a); return a; };
    const stand = (kind, x, z, face, o) => add(kind, x, z, { face, home: { x, z, face }, ...o }), group = (x, z, n, women) => { const l = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + rnd(); l.push(add(women ? 'woman' : 'man', x + Math.cos(a) * 1.5, z + Math.sin(a) * 1.5)); } crowd.chat(l); }, few = small ? .55 : 1, some = n => Math.max(1, Math.round(n * few * (night ? .35 : 1)));
    // along the streets, keeping to their right
    const walk = (pts, kind, o) => { const a = add(kind, pts[0][0], pts[0][1], { path: pts, leg: 1, dir: 1, speed: 2.2 + rnd() * 1.1, ...o }); const k = 1 + Math.floor(rnd() * (pts.length - 1)), f = rnd(), [p, q] = [pts[k - 1], pts[k]]; a.x = p[0] + (q[0] - p[0]) * f; a.z = p[1] + (q[1] - p[1]) * f; a.leg = k; return a; };
    const M = [[-60, 440], [-60, 645], [-112, 645], [-112, 815], [-112, 915]], ways = [M, M, M, [[-10, 462], [-60, 463], [-60, 645], [60, 645], [60, 463]], [[-200, 464], [-200, 645], [-236, 645], [-236, 815], [-112, 815]], [[-300, 80], [-300, 420], [-300, 463], [-60, 463], [-60, 645]], [[25, 645], [25, 815], [-112, 815], [-112, 645], [25, 645]], [[-112, 815], [-226, 815], [-330, 815], [-236, 815], [-236, 645]], [[-60, 548], [2, 548], [2, 645], [-60, 645]], [[-8, 815], [-8, 900], [-8, 815], [-112, 815]], M];
    for (let i = 0; i < some(46); i++) { const off = (rnd() - .5) * 2, line = ways[i % ways.length], wide = line === M ? 4.4 : 2.2, pts = line.map(([x, z]) => [x + off * wide, z + off * (z > 440 && z < 470 ? 3 : 2.4)]), kind = rnd() < .22 ? 'woman' : work && rnd() < .3 ? 'worker' : 'man', a = walk(pts, kind); if (kind === 'worker') a.load = 'shoulder'; else if (rnd() < .3) { const b = add('boy', a.x, a.z + 1, { with: a, side: rnd() < .5 ? 1.35 : -1.35, hand: rnd() < .6 }); a.child = b; } else if (kind === 'man' && rnd() < .35) { const b = add('man', a.x, a.z + 1, { with: a, side: 1.6 }); a.pal = b; b.pal = a; } }
    // the sellers stand behind their counters
    if (work && !night) for (const [i, s] of this.root.userData.shops.entries()) { if (small && i % 2) continue; stand('man', s.x, s.z, s.face, { y: s.y, shop: s.kind }); if (i % 3 === 0) { const [x, z] = s.stand; stand(i % 2 ? 'man' : 'woman', x, z, s.face + PI); } }
    for (const [x, z, n, q] of [[-64, 480, 3], [-20, 463, 3, 1], [-250, 464, 2], [-104, 640, 3], [-207, 650, 2, 1], [-110, 726, 3], [30, 650, 2], [-104, 816, 3], [POOL.x - 36, 920, 4], [POOL.x + 38, 940, 3, 1], [GATE.x + 28, 978, 3]]) if (!night || n < 3) group(x, z, n, q);
    const at = (id, dx = 0, dz = 0) => { const s = S[id]; return [s.x + dx, s.z + dz]; };
    if (!night) { const { cheder: c, host: h, rose: g } = city.rooms; const face = q => Math.atan2(-(q.to.z - q.z), q.to.x - q.x), put = (kind, q, to, o) => stand(kind, q.x, q.z, face({ ...q, to }), o); { const t = c.at(8, 0); put('man', t, c.at(16, 0)); for (let i = 0; i < 3; i++) for (const u of small ? [-3, 3] : [-5.4, -3, 3, 5.4]) put('boy', c.at(11.6 + i * 2.6, u), t); put('man', c.at(5, 7.6), t); }
      put('man', h.at(13, 1), h.at(5, 0)); for (const u of [-7, -6, 6.4, 7.6]) put('man', h.at(12, u), h.at(9, u)); put('man', g.at(20, 3), g.at(16, 5)); }
    stand('man', ...at('city-mikveh', 3, -2.4), PI / 2); stand('man', GATE.x - 4.2, GATE.z + 1, 0); if (!night) { if (w.def?.id !== 'city-lost') stand('man', city.stone.x, city.stone.z, PI); for (const [dx, dz] of [[-8, -4], [-9.5, 3], [-7.6, 6], [-10.5, -1.5], [2, -9], [7, -8]]) stand('man', city.stone.x + dx, city.stone.z + dz, Math.atan2(dz, -dx)); }
    this.folk = list; crowd.people.unshift(...list); this.night = night;
  },

  // ---- every frame
  tick(dt, w) {
    if (!this.city) return; const { me } = w, zone = w.phys.zone(me.x, me.z, me.y), id = zone?.id, out = id === 'city' || id === 'out'; this.gates(id, out);
    // arrows lead through the streets too. That map is only made when somebody needs it
    const m = w.mission, need = m && (id === 'city' || m.step?.at?.startsWith('city-')); if (need && m.nav && m.nav !== this.nav) { this.core = m.nav; this.nav = this.map(); m.nav = this.nav; m.way = null; } else if (!need && this.nav && m?.nav === this.nav) { m.nav = this.core; m.way = null; }
    const p = this.place = this.where(zone); if (p && w.live && !this.found.has(p) && w.def?.id !== 'city-lost') { this.found.add(p); const n = this.found.size; w.score(3, `Found: ${NAME[p]}`); w.ui.say(`${NAME[p]}. Place ${n} of ${ORDER.length} in the city.${n === ORDER.length ? ' You know your way around Yerushalayim now.' : ''}`); if (n === ORDER.length) w.score(20, 'Found every place in the city'); }
  },
  where(zone) {
    const { me } = this.w, C = this.city; if (zone?.id !== 'city' && !(zone?.id === 'out' && me.x < -287)) return null; const inside = q => me.x > q.x0 && me.x < q.x1 && me.z > q.z0 && me.z < q.z1;
    for (const k of ['host', 'cheder', 'rose', 'mikveh']) if (inside(C.rooms[k].zone)) return k; if (inside(C.out)) return 'stone'; if (me.z > C.plaza.Z1) return 'gate'; if (me.z > C.plaza.Z0) return 'pool'; for (const s of C.streets) if (s.market && inside(s)) return 'market'; if (me.z < AREA.z0 && me.x < -110) return 'wall'; return null;
  },
  shop() { const { me } = this.w; let best = null; for (const s of this.root.userData.shops) { const d = Math.hypot(me.x - s.x, me.z - s.z); if (d < 7 && (!best || d < best.d)) best = { s, d }; } return best?.s || null; },
  // The word on the button for the place where the player is.
  word(w) { const p = this.place; if (!p || w.def?.id === 'city-lost' && w.mission?.step) return ''; if (p === 'market') return this.root.userData.shops.length ? this.shop() ? 'Look at the shop' : '' : 'Look at the shutters'; if (this.night && ['cheder', 'rose', 'stone', 'host'].includes(p)) return ''; return WORD[p] || ''; },
  look(w) {
    const p = this.place; if (!p || !this.word(w)) return; if (p === 'market') { const s = this.shop(); if (!s) return w.ui.say(HOLIDAY); const [who, text, buy, got] = SHOP[s.kind]; return this.offer(who, text, null, [{ id: `buy-${s.kind}`, text: buy, reply: got, points: 2 }, { ...TEASE, id: `tease-${s.kind}` }]); }
    const q = PLACE[p]; this.offer(q.title, q.text, q.src, q.list);
  },
  offer(title, text, src, list) {
    const { w } = this, open = list; const line = text.match(/^“([^”]+)”/); if (line) w.speak(title, line[1]);
    w.ask(title, text, [...open.map(o => ({ text: o.text, mark: w.easy && o.points < 0 ? o.mark : null, go: () => { const back = o.reply.startsWith('“') && quoted(o.reply); if (back) w.speak(title, back); if (!this.did.has(o.id) || o.points < 0) { this.did.add(o.id); if (o.points) w.score(o.points, o.points < 0 ? o.text : `${title}: ${o.text}`, o.src); } w.ask(title, o.reply, [{ text: 'Something else here', go: () => this.offer(title, text, src, list) }, { text: 'Walk on', esc: true, go: () => {} }], null, o.src); } })), { text: 'Walk on', esc: true, go: () => {} }], null, src);
  },

  // ---- out through a gate, and back in
  gates(id, out) {
    const { w } = this, free = !!w.def?.free, side = SIDE(w.me); if (id && !['har', 'out', 'city'].includes(id)) this.reason = true; const now = out ? 'out' : id ? 'in' : this.now; if (now === this.now) return; const first = this.now == null; this.now = now; const yk = w.choice.day.id === 'yk';
    if (first) { this.came = null; if (now === 'in') return; }
    if (now === 'out') {
      const kind = w.choice.role.body; if (free && !this.was && ['kohen', 'gadol'].includes(kind)) { this.was = kind; w.wear('man'); this.worn = true; w.ui.say('You changed into your own clothes. Bigdei kehunah are not worn outside, in the city.', [r.yoma('69a')]); }
      if (free) this.kit(true); if (!first && free && this.came && this.came !== side && !this.reason) { w.score(-5, 'Used Har Habayis as a shortcut', [r.berachos(9, 5), r.bayis(7, 2)]); w.ui.say('In at one side and out at the other, and nothing in between. Har Habayis is not a shortcut. Whoever only wants to get across goes around, on the outside.', [r.berachos(9, 5), r.bayis(7, 2)]); }
    } else { this.came = side; this.reason = !free; if (!free) return;
      const kohen = this.was; if (this.was) { w.wear(this.was); this.was = null; this.worn = false; } this.kit(false); if (!first) w.ui.say(yk ? 'You wiped the dust from your feet before you went up.' : (kohen ? 'You are back in the bigdei kehunah. ' : '') + 'You left ' + (WORK.includes(w.choice.day.id) ? 'your staff, your shoes and your money' : 'your shoes') + ' outside, and wiped the dust from your feet.', [r.berachos(9, 5), r.bayis(7, 2)]); }
  },
  kit(on) { // on Shabbos nobody carries a staff or a pouch
    const k = this.w.body?.userData.kit; if (!k) return; k.staff.visible = k.pouch.visible = on && WORK.includes(this.w.choice.day.id); k.shoes.forEach(s => { s.visible = on && this.w.choice.day.id !== 'yk'; }); },

  // The streets as level pieces, for the search of the arrows.
  map() {
    const { plan, phys } = this.w, walk = plan.walk.filter(q => !q.at); for (const s of this.city.streets) for (const t of s.treads) walk.push(s.axis === 'z' ? { x0: s.x0, x1: s.x1, z0: t.a, z1: t.b, y: t.y } : { x0: t.a, x1: t.b, z0: s.z0, z1: s.z1, y: t.y }); { const { x, y, z, hw, hd } = POOL, n = this.city.poolSteps; for (let i = 0; i < n; i++) { const a = i * 1.5, b = i === n - 1 ? hd : a + 1.5, h = y - i - 1, put = (x0, x1, z0, z1) => walk.push({ x0, x1, z0, z1, y: h }); put(x - hw + a, x + hw - a, z - hd + a, z - hd + b); put(x - hw + a, x + hw - a, z + hd - b, z + hd - a); put(x - hw + a, x - hw + b, z - hd + a, z + hd - a); put(x + hw - b, x + hw - a, z - hd + a, z + hd - a); } } // the steps of the pool
    return new Nav(phys, { walk, solid: plan.solid }, []);
  },
  save() { return { found: [...this.found], did: [...this.did], came: this.came, reason: this.reason, now: this.now, was: this.was }; }, load(d) { if (!d) return; this.found = new Set(d.found); this.did = new Set(d.did); Object.assign(this, { came: d.came, reason: d.reason, now: d.now, was: d.was }); this.dress(); },
};
