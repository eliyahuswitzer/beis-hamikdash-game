// The plan of the city as data: streets, blocks of houses, and the places. No drawing here, so it is cheap enough to be there from the start.
// Yerushalayim went down from Har Habayis to the Shiloach, and its streets went down in steps. That much is known; which street was where is a guess, marked in NOTES.md.
// The quarter is cut again and again by a street, so blocks are always rectangles and every street ends at another one.
import { terrainHeight } from '../scenery/yerushalayim.js';
export const SOUTH = 471, STEP = .5, POOL = { x: -112, z: 952, y: -68, hw: 25, hd: 19 }, GATE = { x: -112, z: 1002, y: -74, w: 11 };
export const AREA = { x0: -345, x1: 150, z0: SOUTH, z1: 905 };
const T = (x, z) => Math.min(0, terrainHeight(x, z) + 1.1);

// ---- how the quarter is cut. [axis, where, how wide, options, first part, second part]. 'z' is a street from north to south, at that x; 'x' goes from west to east, at that z.
const B = (o = {}) => ({ block: 1, ...o });
const CUT = ['x', 645, 11, { id: 'upper', name: 'The street of the weavers' },
  ['z', -60, 14, { id: 'main', market: 1 },
    ['z', -200, 9, {}, ['x', 556, 7, {}, B(), B({ place: 'host' })], ['x', 572, 8, {}, B(), B({ place: 'cheder' })]],
    ['z', 60, 9, {}, ['x', 548, 7, {}, B(), ['z', 2, 7, {}, B(), B()]], B({ place: 'rose' })]],
  ['x', 815, 11, { id: 'lower', to: 82 },
    ['z', -112, 15, { id: 'market', market: 1 },
      ['z', -236, 9, {}, B(), ['x', 735, 8, {}, B(), B()]],
      ['z', 25, 9, {}, ['x', 727, 8, {}, ['z', -46, 7, {}, B(), B()], B({ place: 'mikveh' })], B()]],
    ['z', -112, 17, { id: 'steps' }, ['z', -226, 9, {}, B(), B()], ['z', -8, 8, {}, B(), B({ to: 60 })]]]];

export function city() {
  const streets = [], blocks = [];
  const cut = (n, r, side) => {
    if (n.block) { blocks.push({ ...r, ...n, x1: Math.min(r.x1, n.to ?? 1e9), side: { ...side } }); return; }
    const [axis, at, w, o, a, b] = n, z = axis === 'z', s = { axis, at, w, ...o, x0: z ? at - w / 2 : r.x0, x1: z ? at + w / 2 : Math.min(r.x1, o.to ?? 1e9), z0: z ? r.z0 : at - w / 2, z1: z ? r.z1 : at + w / 2, kids: [], ends: z ? [side.n, side.s] : [side.w, side.e] };
    streets.push(s); for (const e of s.ends) e?.kids?.push(s);
    cut(a, z ? { ...r, x1: s.x0 } : { ...r, z1: s.z0 }, { ...side, [z ? 'e' : 's']: s }); cut(b, z ? { ...r, x0: s.x1 } : { ...r, z0: s.z1 }, { ...side, [z ? 'w' : 'n']: s });
  };
  const top = { flat: 0, kids: [] }, plaza = { flat: POOL.y, kids: [] };
  cut(CUT, { ...AREA }, { n: top, s: null, w: null, e: null });
  streets.find(s => s.id === 'steps').ends[1] = plaza;
  for (const s of streets) level(s);
  return { streets, blocks };
}
// How high a street is along its length. Where another street meets it, it is level, and between two of those it goes down in steps.
function level(s) {
  const z = s.axis === 'z', a = z ? s.z0 : s.x0, b = z ? s.z1 : s.x1, raw = t => z ? T(s.at, t) : T(t, s.at), meet = e => e.flat ?? high(e, s.at);
  const pts = [{ t: a, w: 1, y: s.ends[0] ? meet(s.ends[0]) : raw(a), fix: !!s.ends[0] }, ...s.kids.map(k => ({ t: k.at, w: k.w / 2 + .5, y: raw(k.at) })), { t: b, w: 1, y: s.ends[1] ? meet(s.ends[1]) : raw(b), fix: !!s.ends[1] }].sort((p, q) => p.t - q.t), MAX = .34;
  const near = pts.filter((p, i) => i === 0 || i === pts.length - 1 || !pts.slice(0, i).some(q => Math.abs(q.t - p.t) < 1)); // two lanes may meet it at the same place
  for (const l of [near, [...near].reverse()]) for (let i = 1; i < l.length; i++) { if (l[i].fix) continue; const d = Math.max(0, Math.abs(l[i].t - l[i - 1].t) - l[i].w - l[i - 1].w) * MAX; l[i].y = Math.max(l[i - 1].y - d, Math.min(l[i - 1].y + d, l[i].y)); }
  for (const p of near) p.y = Math.round(p.y * 2) / 2;
  s.treads = []; const put = (u, v, y) => { if (v - u > .01) s.treads.push({ a: u, b: v, y }); };
  for (let i = 0; i < near.length - 1; i++) { const p = near[i], q = near[i + 1], u = Math.max(p.t === a ? a : p.t + p.w, a), v = Math.min(q.t === b ? b : q.t - q.w, b), n = Math.round(Math.abs(q.y - p.y) / STEP); if (i) put(Math.max(a, p.t - p.w), u, p.y); for (let k = 0; k <= n; k++) put(u + (v - u) * k / (n + 1), u + (v - u) * (k + 1) / (n + 1), p.y + (q.y - p.y) * (n ? k / n : 0)); }
}
export const high = (s, t) => { if (s.flat != null) return s.flat; const l = s.treads; let i = 0, j = l.length - 1; while (i < j) { const m = (i + j) >> 1; if (t > l[m].b) i = m + 1; else j = m; } return l[i].y; };

export const WEST = { x0: -311, x1: -292 }, MID = 67.5; // the street along the western wall
// The wall of the city in the south, the same line as in the scenery. Houses and streets stay inside it.
const WALL = [[238, 445], [212, 560], [160, 710], [85, 860], [10, 965], [-95, 1005], [-210, 985], [-340, 935], [-520, 865]];
export const wallAt = x => { for (let i = 1; i < WALL.length; i++) if (x >= WALL[i][0]) { const [a, b] = WALL[i - 1], [c, d] = WALL[i]; return d + (b - d) * (x - c) / (a - c); } return 865; };

export function place(p) {
  const C = p.city = city(), S = p.spots, A = p.aims ||= {}, deep = (x, z) => Math.min(-6, T(x, z) - 22), solid = (x0, x1, z0, z1, y0 = deep((x0 + x1) / 2, (z0 + z1) / 2), y1 = y0 + 84) => p.solid.push({ x0, x1, z0, z1, y0, y1 });
  // The invisible borders in the south and the west are taken away. `shut` takes their place until the houses are there.
  p.solid = p.solid.filter(b => !(b.y1 === 999 && (b.z0 >= 453 && b.x0 >= -112 && b.x1 <= 62 || b.x1 <= -109 && b.x0 >= -112 && b.z0 >= 384 || b.x1 < -287)));
  // ---- level ground: along the southern wall, along the western wall, and in front of the houses
  const flat = (x0, x1, z0, z1, y = 0) => p.walk.push({ x0, x1, z0, z1, y });
  C.flats = [[-311, -110, 390, 432, 0], [-311, AREA.x1, 455, SOUTH, 0], [WEST.x0, WEST.x1, 34, 390, 0], [-311, -292, 432, 455, 0]]; for (const f of C.flats) flat(...f);
  for (const s of C.streets) p.walk.push({ x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1, y: 0, at: s.axis === 'z' ? (x, z) => high(s, z) : x => high(s, x) });
  // ---- blocks along the edges
  C.edge = [{ x0: -345, x1: WEST.x0, z0: 20, z1: SOUTH, side: { e: { flat: 0 } } }, { x0: WEST.x0, x1: WEST.x1, z0: 18, z1: 34, side: { s: { flat: 0 } } }, { x0: -292, x1: -122, z0: 432, z1: 455, side: { n: { flat: 0 }, s: { flat: 0 } }, low: 1 }, { x0: 62, x1: AREA.x1, z0: 404, z1: 455, side: { s: { flat: 0 }, w: { flat: 0 } }, low: 1 }];
  solid(-292, -287, 34, MID - 16.5); solid(-292, -287, MID + 16.5, 390); solid(-122, -110, 432, 455, -8, 3); C.flats.push([-122, -110, 432, 455, 0]); // beside the landing of Kiponus
  for (const b of C.edge) solid(b.x0, b.x1, b.z0, b.z1);
  for (const [x0, x1, z0, z1] of [[AREA.x0 - 3, AREA.x0, 0, 1000], [AREA.x1, AREA.x1 + 3, 455, 660], [82, 85, 805, 825], [60, 62, 390, 455]]) solid(x0, x1, z0, z1);
  // ---- the pool
  const { x, z, y, hw, hd } = POOL, X0 = x - 58, X1 = x + 58, Z0 = AREA.z1, Z1 = 986; C.plaza = { X0, X1, Z0, Z1 };
  for (const f of [[X0, X1, Z0, z - hd], [X0, X1, z + hd, Z1], [X0, x - hw, z - hd, z + hd], [x + hw, X1, z - hd, z + hd]]) flat(...f, y);
  C.poolSteps = 9; const fall = 1; // broad steps go down on all four sides; the lowest ones are under the water
  p.walk.push({ x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd, y: 0, at: (u, v) => y - fall * Math.min(C.poolSteps, 1 + Math.floor(Math.min(hw - Math.abs(u - x), hd - Math.abs(v - z)) / 1.5)) });
  C.water = y - 5.4; solid(x - hw + 10.4, x + hw - 10.4, z - hd + 10.4, z + hd - 10.4, y - 30, C.water + 1.6); // deeper than that he doesn't go
  solid(X0 - 3, X0, Z0, Z1 + 4); solid(X1, X1 + 3, Z0, Z1 + 4);
  // ---- the gate of the city, and outside it the high stone
  const g = GATE, n = Math.round((y - g.y) / STEP), run = 12; C.down = Array.from({ length: n }, (_, i) => ({ z0: Z1 + run * i / n, z1: Z1 + run * (i + 1) / n, y: y - STEP * (i + 1) }));
  for (const d of C.down) flat(g.x - g.w / 2, g.x + g.w / 2, d.z0, d.z1, d.y); C.out = { x0: g.x - 46, x1: g.x + 46, z0: g.z + 8, z1: g.z + 52 }; flat(g.x - g.w / 2, g.x + g.w / 2, Z1 + run, g.z + 8, g.y); flat(C.out.x0, C.out.x1, C.out.z0, C.out.z1, g.y);
  for (const s of [-1, 1]) { const e = g.x + s * g.w / 2, f = g.x + s * 62; solid(Math.min(e, f), Math.max(e, f), Z1, g.z + 8); }
  { const o = C.out; solid(o.x0 - 2, o.x0, o.z0, o.z1); solid(o.x1, o.x1 + 2, o.z0, o.z1); solid(o.x0, o.x1, o.z1, o.z1 + 2); }
  C.stone = { x: g.x + 20, z: g.z + 32, y: g.y }; for (const [i, r] of [5.2, 4.2, 3.2, 2.3].entries()) p.walk.push({ x0: C.stone.x - r, x1: C.stone.x + r, z0: C.stone.z - r, z1: C.stone.z + r, y: g.y + i + 1 });
  // ---- the blocks, and the places inside some of them
  const by = id => C.blocks.find(b => b.place === id);
  C.rooms = { rose: rose(p, by('rose')), host: court(p, by('host'), C), cheder: cheder(p, by('cheder')), mikveh: mikveh(p, by('mikveh')) };
  for (const b of C.blocks) if (!b.hole) solid(b.x0, b.x1, b.z0, b.z1); else around(b, b.hole, solid);
  C.shut = [{ x0: -110, x1: 60, z0: 454, z1: 455 }, { x0: -111, x1: -110, z0: 385, z1: 455 }, { x0: -317, x1: -316, z0: 45, z1: 90 }, { x0: -316, x1: -287, z0: 50, z1: 51.5 }, { x0: -316, x1: -287, z0: 83.5, z1: 85 }].map(r => ({ ...r, y0: -9, y1: 999 })); p.solid.push(...C.shut);
  // ---- where things are done
  const main = C.streets.find(s => s.id === 'main'), mk = C.streets.find(s => s.id === 'market'), at = (x, z, o) => ({ x, z, y: ground(p, x, z), r: 2.4, ...o });
  S['city-way'] = at(-60, 462, { r: 8 }); S['city-kiponus'] = at(-300, MID, { r: 7 }); S['city-main'] = at(-60, 500, { r: 6 }); S['city-turn'] = at(-60, 645, { r: 6 }); S['city-turn2'] = at(-112, 645, { r: 6 }); S['city-lower'] = at(-112, 815, { r: 7 }); S['city-pool'] = at(-112, 922, { r: 7 }); S['city-gate'] = at(g.x, g.z, { r: 6 }); S['city-gateIn'] = at(g.x, Z1 - 4, { r: 6 }); S['city-stone'] = at(C.stone.x - 8, C.stone.z, { r: 3 }); S['city-west'] = at(-301, 200, { r: 6 });
  A['city-stone'] = { x: C.stone.x, y: C.stone.y + 6, z: C.stone.z }; void main; void mk;
  // ---- names of the places. The smaller ones come first
  const zone = (name, x0, x1, z0, z1, src) => ({ id: 'city', name, x0, x1, z0, z1, src: ['city-' + src] }), names = [];
  for (const [id, name, src] of [['rose', 'The rose garden', 'rose'], ['host', 'A courtyard that takes in guests', 'host'], ['cheder', 'The cheder', 'cheder'], ['mikveh', 'A mikveh for people going up', 'mikveh']]) { const b = C.rooms[id].zone; names.push(zone(name, b.x0, b.x1, b.z0, b.z1, src)); }
  names.push(zone('The Shiloach', X0, X1, Z0, Z1, 'pool'), zone('A gate of Yerushalayim', g.x - g.w / 2, g.x + g.w / 2, Z1, g.z + 8, 'gate'), zone('Outside the city, at the high stone', C.out.x0, C.out.x1, C.out.z0, C.out.z1, 'stone'));
  const say = { main: ['The market street', 'market'], market: ['The lower market', 'market'], steps: ['The steps to the Shiloach', 'steps'], upper: ['A street in Yerushalayim', 'houses'], lower: ['A street in Yerushalayim', 'houses'] };
  for (const s of C.streets) if (say[s.id]) names.push(zone(say[s.id][0], s.x0, s.x1, s.z0, s.z1, say[s.id][1]));
  names.push(zone('Along the southern wall', -311, -110, 385, 455, 'wall'), zone('Under the southern wall', -345, AREA.x1, 455, SOUTH, 'wall'), zone('Along the western wall', -345, -316, 0, 455, 'wall'), zone('An alley in Yerushalayim', AREA.x0, AREA.x1, SOUTH, AREA.z1, 'houses'));
  p.zones.push(...names); p.open = [...(p.open || []), 'city']; p.air.city = { crowd: .35, birds: .5 };
  Object.assign(p.bounds, { x0: Math.min(p.bounds.x0, -350), z1: 1060 });
}
export const ground = (p, x, z) => { let y = -1e9; for (const w of p.walk) if (x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1) y = Math.max(y, w.at ? w.at(x, z) : w.y ?? -1e9); return y > -1e8 ? y : 0; };
// What is solid around the open part of a block. `hole` has the rectangles in which one can walk.
function around(b, holes, solid) {
  const xs = [...new Set([b.x0, b.x1, ...holes.flatMap(h => [h.x0, h.x1])])].filter(v => v >= b.x0 && v <= b.x1).sort((p, q) => p - q), zs = [...new Set([b.z0, b.z1, ...holes.flatMap(h => [h.z0, h.z1])])].filter(v => v >= b.z0 && v <= b.z1).sort((p, q) => p - q);
  for (let i = 0; i < xs.length - 1; i++) { let from = null; for (let j = 0; j < zs.length; j++) { const x = (xs[i] + xs[i + 1]) / 2, z = j < zs.length - 1 ? (zs[j] + zs[j + 1]) / 2 : 1e9, full = j < zs.length - 1 && !holes.some(h => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1); if (full && from == null) from = zs[j]; if (!full && from != null) { solid(xs[i], xs[i + 1], from, zs[j]); from = null; } } }
}
// An open yard behind a doorway in the row of houses. `door` is where it opens to the street.
function yard(p, b, side, t, o) { // side: which street it opens to; t: where along it
  const s = b.side[side], y = high(s, t), z = side === 'w' || side === 'e', { deep, wide, thick = 3, gap = 5 } = o, sign = side === 'w' || side === 'n' ? 1 : -1, edge = { w: b.x0, e: b.x1, n: b.z0, s: b.z1 }[side];
  const box = (d0, d1, u0, u1) => { const a = edge + sign * d0, c = edge + sign * d1, l = Math.min(a, c), h = Math.max(a, c); return z ? { x0: l, x1: h, z0: t + u0, z1: t + u1 } : { x0: t + u0, x1: t + u1, z0: l, z1: h }; };
  const pass = box(0, thick, -gap / 2, gap / 2), room = box(thick, thick + deep, -wide / 2, wide / 2); b.hole = [pass, room]; for (const r of b.hole) p.walk.push({ ...r, y });
  const at = (d, u) => { const c = edge + sign * d; return z ? { x: c, z: t + u, y } : { x: t + u, z: c, y }; };
  return { b, side, t, y, box, at, pass, room, thick, deep, wide, gap, z, sign, zone: box(-.1, thick + deep, -wide / 2, wide / 2) };
}
const spot = (p, id, q, o) => { p.spots[id] = { ...q, r: 2.4, ...o }; };
function rose(p, b) { const r = yard(p, b, 'w', 520, { deep: 30, wide: 42 }); spot(p, 'city-rose', r.at(12, 0), { r: 4 }); return r; }
function court(p, b, C) { const r = yard(p, b, 'e', 604, { deep: 24, wide: 26 }); void C; spot(p, 'city-host', r.at(9, 0), { r: 3 }); spot(p, 'city-hostAt', r.at(13, 1)); p.solid.push({ ...r.box(21, 24.5, -9, -4), y0: r.y, y1: r.y + 3 }); return r; }
function cheder(p, b) { const r = yard(p, b, 'w', 610, { deep: 18, wide: 20, gap: 4 }); spot(p, 'city-cheder', r.at(6, 0), { r: 2.6 }); return r; }
// Two ways lead to the water, one down and one up, so that whoever comes up clean doesn't touch someone going down (Shekalim 8:2).
function mikveh(p, b) {
  const r = yard(p, b, 'w', 772, { deep: 12, wide: 22 }), holes = b.hole; p.walk.pop(); r.steps = 8; r.low = r.y - 8 * .75;
  p.walk.push({ ...r.box(3, 15, -11, 11), y: r.y }); // the front room
  const hall = r.box(15, 31, -5, 5); holes.push(hall); p.walk.push({ ...hall, y: 0, at: (x, z) => { const d = Math.abs((r.z ? x : z) - (r.z ? b.x0 : b.z0)) - 15; return r.y - .75 * Math.min(8, Math.floor(Math.max(0, d) / 1.4) + 1); } });
  r.hall = hall; r.divide = r.box(15.6, 26.2, -.22, .22); p.solid.push({ ...r.divide, y0: r.low - 2, y1: r.y + 1.4 }); r.zone = r.box(-.1, 31, -11, 11);
  spot(p, 'city-mikveh', r.at(11, 0), { r: 3 }); return r;
}
