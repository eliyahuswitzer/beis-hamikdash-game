// What the cases and stories of the Sanhedrin share: the places, the elders who speak from their benches, and people who walk along with the player.
import { ref } from '../stories/tell.js';
import { eye, aimAt } from '../stories/view.js';
import { sit, man } from '../stories/cast.js';
import { Seats } from '../court/seats.js';
import { mesh, T, std } from '../days/kit.js';
export const EAST = 0, NORTH = Math.PI / 2, WEST = Math.PI, SOUTH = -Math.PI / 2;
const RM = 'Mishneh_Torah%2C_', book = (name, page) => at => ref(`Rambam, ${name} ${at}`, `${RM}${page}.${at.replace(':', '.')}`);
export const SAN = book('Sanhedrin', 'The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction'), EDUS = book('Edus', 'Testimony'), TOEN = book('To’en Venit’an', 'Plaintiff_and_Defendant'), BIAS = book('Bias Hamikdash', 'Admission_into_the_Sanctuary'), PESACH = book('Korban Pesach', 'Paschal_Offering'), PEAH = book('Matnos Aniyim', 'Gifts_to_the_Poor'), THEFT = book('Geneivah', 'Theft'), MAMRIM = book('Mamrim', 'Rebels'), ISSUREI = book('Issurei Biah', 'Forbidden_Intercourse');
export const MS = at => ref(`Sanhedrin ${at}`, `Mishnah_Sanhedrin.${at.replace(':', '.')}`);

// The chamber stands on the north or on the south side, by the settings. `o` is 1 when its outer door looks south, and -1 when it looks north.
export const room = p => { const c = p.court, o = c.o ?? 1; return { c, o, x: c.x, z: c.z, y: p.levels.EK, stand: c.stand, side: k => ({ x: c.stand.x, z: c.z + k * 1.9 }), out: d => c.z + o * d }; };
// The places in every one of these stories: before the dayanim, and outside in the Cheil, near the steps to their door.
export function places(p, more = {}) {
  const r = room(p), yard = { x: r.x + 26, z: r.out(27) }; Object.assign(p.spots, { 'story-start': { x: yard.x + 26, z: yard.z, yaw: Math.PI / 2 }, 'story-yard': { ...yard, r: 3 }, 'story-court': { ...r.stand, r: 1.7, y: r.y }, ...more });
  p.aims['story-elder'] = { x: r.x - 6.2, y: r.y + 2, z: r.z }; p.aims['story-yardAt'] = { ...yard, y: 1.6 }; return { ...r, yard };
}
// One of the seated elders as somebody who can speak. The benches are filled only when the player comes near.
export const elder = (w, i, name, voice = 'elder') => ({ f: { get g() { return w.law?.seats?.men[i]; } }, name, voice });
export const scribe = (w, name, voice) => ({ f: { get g() { return w.law?.seats?.clerks[0]; } }, name, voice });
// A second bench of elders somewhere else, such as the beis din at the gate.
export class Bench extends Seats { constructor(w, at) { super(w); this.at = at; } get court() { return this.at; } get sits() { return true; } }
const row = (c, n, r, y, spread) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) * 2 - 1) * spread * Math.PI / 180; return { x: c.x - Math.cos(a) * r, z: c.z + Math.sin(a) * r, y: c.y + y, a }; });
// Where 23 sit in half a circle, open to the east, like those in the chamber.
export const bench = (p, x, z, y) => { const c = { x, z, y, o: 1, spread: 59, rows: [[8.1, .8], [6.2, 0]], nasi: 6, av: 7 }; c.seats = [...row(c, 13, 8.1, .8, 54), ...row(c, 10, 6.2, 0, 54)]; c.clerks = [{ x: x - 3, z: z + 3.5 }, { x: x - 3, z: z - 3.5 }]; c.stand = { x: x - 1.5, z }; for (const q of c.seats) p.solid.push({ x0: q.x - .6, x1: q.x + .6, z0: q.z - .6, z1: q.z + .6, y0: y, y1: y + 3 }); return c; };

// Somebody who walks along with the player, `back` behind him and `side` to his right.
export function along(w, f, back = 2.6, side = 0) {
  const m = w.me, a = m.face, x = m.x + Math.sin(a) * back + Math.cos(a) * side, z = m.z + Math.cos(a) * back - Math.sin(a) * side, d = Math.hypot(x - f.g.position.x, z - f.g.position.z);
  if (d > 40) f.put(x, z, a + Math.PI / 2); else if (d > 1) { f.path = [[x, z]]; f.speed = Math.max(5, d * 2.4); } else { f.path = []; f.turn = Math.atan2(-(m.z - f.g.position.z), m.x - f.g.position.x); }
}
// Sits on a bench, from the moment he is told to. Works for the people of a story, after they were drawn standing.
export const seat = f => { f.each = (_, t) => sit(f.g, f.sits ? 1 : 0, t); f.sits = true; return f; };
export const box = (w, h, d, m, x = 0, y = h / 2, z = 0) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
// The player as one of the talmidim, who sit in rows before the dayanim. Their bench stands `BACK` from the middle, away from the door.
const BACK = 6.2; let sits = false, P = null;
export const getUp = () => { sits = false; };
export function pupilPlace(p) { P = places(p); const z = P.z - P.o * BACK; P.bench = { x: P.x - 1.4, z }; p.spots['story-bench'] = { x: P.bench.x, z: z + P.o * 1.2, r: 1.5, y: P.y }; p.aims['story-bench'] = { x: P.bench.x, y: P.y + 1, z }; return P; }
export function pupils(w, c, q) {
  sits = false; const s0 = w.scale, face = q.o > 0 ? -Math.PI / 2 : Math.PI / 2, wood = std('#7a5230', { roughness: .8 }); for (const k of [0, 1]) c.thing(box(5.4, .66 * s0, .8, wood), q.x - 1.6, q.y, q.z - q.o * (BACK + k * 1.7));
  for (let i = 0; i < 3; i++) seat(c.add('man', man(210 + i * 9), q.x - 2.1 + [-1, .9, 2][i] * 1.15, q.z - q.o * BACK, face, q.y)); for (let i = 0; i < 4; i++) seat(c.add('man', man(240 + i * 9), q.x - 3.5 + i * 1.25, q.z - q.o * (BACK + 1.7), face, q.y));
  eye.body = (b, t) => { if (sits) sit(w.body, 1, t); }; return { up: getUp, down: () => { sits = true; }, end() { eye.body = null; sits = false; sit(w.body, 0); } };
}
// The player sits down: in his place, or where `at` says, as {x, z, yaw}.
export const sitDown = (w, { x, z, yaw }) => { sits = true; w.put(x, z, yaw); w.body.position.set(w.me.x, w.me.y, w.me.z); w.body.rotation.y = w.me.face + Math.PI / 2; };
export const down = (_, w) => sitDown(w, { x: P.bench.x, z: P.z - P.o * BACK, yaw: P.o > 0 ? Math.PI : 0 });
// The view in the chamber, counted from the middle of the half circle: east, up, and toward the outer door.
export const inside = (from, to, slide = [0, 0, 0]) => (s, w) => { const r = room(w.plan); aimAt([r.x + from[0], r.y + from[1], r.z + r.o * from[2]], [r.x + to[0], r.y + to[1], r.z + r.o * to[2]], [slide[0], slide[1], slide[2] * r.o]); };
export const ALL = inside([6.6, 5.6, 4.6], [-4.6, 1.6, -.6], [-.12, 0, 0]);
// The one who speaks from the raised bench, `i` places from its middle, and those who stand before the dayanim, seen from the benches.
const at = (c, i) => () => { const a = i * 9 * Math.PI / 180, x = c.x - Math.cos(a) * 8.1, z = c.z + Math.sin(a) * 8.1; aimAt([c.x - 2.5, c.y + 3.7, c.z + .9], [x, c.y + 2.5, z], [-.06, 0, 0]); };
export const PARTIES = inside([-5.5, 4.3, 1.5], [-1.3, 2.75, 0], [.05, 0, 0]);
// Gives every line in the chamber the view that suits whoever speaks: `seats` says who sits, on which bench and where, and `stand` who stands before them. A line that brings its own view keeps it.
export const seen = (steps, seats, stand = [], only = ['story-court', 'story-bench']) => { for (const s of steps) for (const l of s.lines || []) { if (typeof l === 'function' || l.view || !l.who) continue; const q = seats[l.who]; if (q) l.view = (_, w) => at(q.bench ? q.bench() : w.plan.court, q.i || 0)(); else if (only.includes(s.at) && stand.includes(l.who)) l.view = PARTIES; } return steps; };
export { eye };
