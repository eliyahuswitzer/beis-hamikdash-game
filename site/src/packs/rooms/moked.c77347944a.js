// Beis HaMoked: the domed hall on the north side, its four chambers, and the tunnel under it to the place of immersion.
// Mishnah Middos 1:6-9 and Tamid 1:1-3; Rambam, Beis Habechirah 5:9-11 and 8:5-11. The measurements are guesses, and NOTES.md lists them.
const R = 24, IN = 22.5, HALL = 11.5, N = -22.5, S = -5, LINE = -13.75; // half the length of the hall, inside the walls, and the middle room; its north and south walls, and where the holy half begins
export const TUN = 4, HIGH = 6.5; // the floor of the tunnel, and how high it is
export function moked(p, prefs, w) {
  const X = p.moked.x, K = p.levels.EK, B = (m, x0, x1, y0, y1, z0, z1, o) => p.box(m, X + x0, X + x1, y0, y1, z0, z1, o), roof = K + 14, room = K + 9;
  // ---- the walls and the roof
  B('stone', -R, R, 0, K - .5, N - 1.5, S, { noTop: 1, no: 's' });
  p.wall('x', N - 1.5, N, X - R, X + R, K - .5, roof, [{ c: X + 7.5, w: 4, h: 7, y: K, door: 'open', mat: 'cedar' }], { plain: 1 });
  for (const s of [-1, 1]) {
    p.box('stone', ...(s < 0 ? [X - R, X - IN] : [X + IN, X + R]), K - .5, roof, N, S, { solid: 1 });
    const a = s < 0 ? [X - HALL - 1, X - HALL] : [X + HALL, X + HALL + 1]; p.wall('z', ...a, N, S, K - .5, roof, [{ c: -16.6, w: 3.4, h: 6.6, y: K }, { c: -9.4, w: 3.4, h: 6.6, y: K }], { plain: 1 });
    const c = s < 0 ? [-IN, -HALL - 1] : [HALL + 1, IN]; B('stone', ...c, K, room, LINE - .5, LINE + .5, { solid: 1 }); B('cedar', ...c, room, room + .5, N, S, { over: 1 });
  }
  { const q = 6.6, o = { over: 1 }; B('lime', -HALL, -q, roof, roof + 1, N, S, o); B('lime', q, HALL, roof, roof + 1, N, S, o); B('lime', -q, q, roof, roof + 1, N, LINE - q, o); B('lime', -q, q, roof, roof + 1, LINE + q, S, o); }
  for (const [a, b] of [[-R, -HALL], [HALL, R]]) B('lime', a, b, roof, roof + 1, N - 1.5, S, { over: 1 }); B('lime', -HALL, HALL, roof, roof + 1, N - 1.5, N, { over: 1 }); B('lime', -R - .6, R + .6, roof - .6, roof + .2, N - 2.1, N - 1.5);
  p.dome('lime', X, roof + 1, LINE, 7.3); p.solid.push({ x0: X - 8, x1: X + 8, z0: LINE - 8, z1: LINE + 8, y0: roof + 6.6, y1: roof + 12, over: 1 }); p.label('Beis HaMoked', X, 26, N - 1.7, -1);
  // ---- the floor, with a hole for the stairs in the northwestern chamber
  const hole = { x0: -20, x1: -HALL - 1, z1: N + 3.2 }, F = (a, b, c, d) => B('court', a, b, K - .5, K, c, d, { walk: 1 }); F(-IN, hole.x0, N, S); F(hole.x0, hole.x1, hole.z1, S); F(hole.x1, IN, N, S);
  B('stone', hole.x0 + .6, hole.x1, K, K + 1.1, hole.z1, hole.z1 + .3, { solid: 1 }); // a low wall beside the stairs
  // The line that shows which half is holy. The Rambam explains pispasin as a small lattice of reeds or wood that is set on the floor, so a low one is drawn over a row of stones.
  for (let i = 0, x = -HALL; x < HALL - .01; x += .5, i++) for (const j of [0, 1]) B((i + j) % 2 ? 'redstone' : 'marble', x, x + .5, K, K + .025, LINE - .5 + j * .5, LINE + j * .5);
  for (const j of [0, 1]) B('cedar', -HALL, HALL, K + .03, K + .09, LINE - .42 + j * .8, LINE - .36 + j * .8); for (let x = -HALL + .25; x < HALL; x += .5) B('cedar', x, x + .07, K + .03, K + .08, LINE - .42, LINE + .44);
  // Tiers of hewn stone go around the walls. The elders sleep on the ones in the north.
  const tier = (a, b, c, d, y) => B('stone', a, b, K, K + y, c, d, { solid: 1, walk: 1 }); tier(-HALL, 4.4, N, N + 1.9, 1.8); tier(-HALL, 4.4, N + 1.9, N + 3.7, .9); for (const [a, b] of [[-HALL, -7.4], [7.4, HALL]]) tier(a, b, S - 1.8, S, .9);
  // The fire, on the side that is not holy.
  const f = { x: X - 3, z: -16.1 }; p.box('stone', f.x - 1.9, f.x + 1.9, K, K + .45, f.z - 1.5, f.z + 1.5, { solid: 1 }); p.fires.push({ x: f.x, y: K + .45, z: f.z }); p.solid.push({ x0: f.x - 1.9, x1: f.x + 1.9, z0: f.z - 1.5, z1: f.z + 1.5, y0: K, y1: K + 3 });
  // ---- the great gate to the Azarah, with a small door in the body of it
  p.wall('x', -3, -2.4, X - 5, X + 5, K, K + 20, [{ c: X, w: 3, h: 6, y: K, door: 'closed', mat: 'cedar', say: 'The great gate stays shut at night. The small door in it is the pishpesh, and through it they go in before dawn to look over the Azarah.', src: 'mokeddoors' }], { mat: 'cedar', plain: 1 });
  for (const x of [-4.9, -1.9, 1.5, 4.5]) for (const z of [-3.15, -2.4]) B('gold', x, x + .4, K, K + 20, z, z + .15); for (const y of [6.4, 12.5, 19]) for (const z of [-3.12, -2.4]) B('gold', -5, 5, K + y, K + y + .5, z, z + .12);
  // ---- from the Cheil: a landing, and steps along the wall
  { const a = N - 1.5, b = a - 3.4; B('court', 4.6, 10.4, 0, K, b, a, { walk: 1 }); p.stairsX('stone', b, a, X + 10.4, X + 24.4, 0, K); B('stone', 4.6, 10.4, K, K + 1.3, b, b + .3, { solid: 1 }); B('stone', 4.6, 4.9, K, K + 1.3, b, a, { solid: 1 }); }
  // ---- the four chambers
  // Lishkas HaTelaim, in the southwest: a fence, straw and a trough.
  B('cedar', -IN, -14.6, K + 1.5, K + 1.7, -9.5, -9.3); for (const x of [-IN + .1, -19.9, -17.3, -14.8]) B('cedar', x, x + .22, K, K + 1.9, -9.5, -9.28); B('cedar', -IN, -14.6, K + .7, K + .9, -9.5, -9.3); p.solid.push({ x0: X - IN, x1: X - 14.6, z0: -9.6, z1: -9.2, y0: K, y1: K + 1.9 }); B('cedar', -21.8, -18.6, K, K + .7, -6.1, -5.3); B('dark', -21.6, -18.8, K + .7, K + .71, -5.95, -5.45);
  // The makers of the lechem hapanim, in the southeast: a table, an oven and shelves.
  B('cedar', 15.4, 19.8, K + 1.6, K + 1.8, -9.8, -8.2, { solid: 1 }); for (const x of [15.6, 19.3]) for (const z of [-9.7, -8.5]) B('cedar', x, x + .25, K, K + 1.6, z, z + .25); B('stone', 18.7, 22.4, K, K + .7, -7.1, S, { solid: 1 }); p.solid.push({ x0: X + 18.7, x1: X + 22.4, z0: -7.1, z1: S, y0: K, y1: K + 3.4 }); // the oven stands on it, and life.js draws it
  for (const y of [.8, 2.2, 3.6]) B('cedar', 13.2, 17.6, K + y, K + y + .15, -6.1, S); B('cedar', 13.1, 13.2, K, K + 4.6, -6.1, S); B('cedar', 17.6, 17.7, K, K + 4.6, -6.1, S);
  // The stones of the Mizbeach that the kings of Greece defiled, put away in the northeast.
  for (const [x, y, z, a, b, c] of [[18.4, 0, -21.6, 2.4, 1.1, 1.6], [20.6, 0, -19.4, 1.5, 1.2, 2.2], [15.6, 0, -21.9, 1.9, .9, 1.4], [18.7, 1.1, -21.5, 1.7, .9, 1.3], [20.7, 1.2, -19, 1.2, .8, 1.4], [17.2, 0, -19.6, 1.3, .8, 1.2], [20.6, 0, -16.6, 1.4, 1, 1.5]]) B('marble', x, x + a, K + y, K + y + b, z, z + c, { solid: 1 });
  // ---- under the floor
  const lamps = under(p, X, K);
  // ---- places
  const at = (x, z, r = 2.2, y = K) => ({ x: X + x, z, r, y }), bed = { x: X + 6.2, z: -16.2 };
  Object.assign(p.spots, { 'moked-start': { x: X + 27.5, z: N - 3.2, yaw: Math.PI / 2, y: 0 }, 'moked-in': at(6.6, -18.4, 3), 'moked-slab': at(6.2, -14.9, 2), 'moked-wicket': at(0, -6.6, 2.4), 'moked-fire': at(.8, -15, 2.2), 'moked-door': at(7.5, -21, 2.2), 'moked-landing': { x: X + 7.5, z: N - 3.2, y: K }, 'moked-down': at(-2.2, -17, 3.2, TUN), 'moked-pool': at(41.6, 6.2, 2, TUN), 'moked-dry': at(36.4, 6.2, 2.2, TUN), 'moked-out': at(3, 3.4, 3) });
  Object.assign(p.aims, { 'moked-slab': { ...bed, y: K + .1 }, 'moked-wicket': { x: X + .8, y: K + 2.4, z: -3 }, 'moked-fire': { ...f, y: K + 1.4 }, 'moked-door': { x: X + 7.5, y: K + 2.4, z: N - .5 }, 'moked-pool': { x: X + 46, y: TUN - 1, z: 6.2 }, 'moked-dry': { x: X + 36.4, y: TUN + 1.2, z: 3 } });
  p.moked = { ...p.moked, K, bed, fire: f, line: LINE, roof, room, lamps, hall: HALL, inner: IN, n: N, s: S };
  // ---- who goes where, how it is lit, and what is heard
  const Z = (id, name, a, b, c, d, o) => ({ id, name, x0: X + a, x1: X + b, z0: c, z1: d, src: ['moked'], ...o }), stop = { needs: 'never', say: 'From the line in the floor on, the hall has the holiness of the Azarah.', saySrc: 'mokedrooms' };
  p.zones.unshift(Z('tevilah', 'The place of immersion', 32, 50, 1.5, 14, { top: 11, src: ['mesibah'] }), Z('mesibah', 'The tunnel under the Beis Hamikdash', -4.6, 32, N, 12.6, { top: 10, src: ['mesibah'] }), Z('mesibah', 'The tunnel under the Beis Hamikdash', -20, -4, N, hole.z1, { top: K - 1.6, src: ['mesibah'] }),
    Z('telaim', 'Lishkas HaTelaim, the lambs for the tamid', -IN - 1, -HALL - .5, LINE, S, { src: ['mokedrooms', 'telaim'], ...stop }), Z('lechem', 'The makers of the lechem hapanim', HALL + .5, IN + 1, LINE, S, { src: ['mokedrooms'], ...stop }),
    Z('avanim', 'The stones of the old Mizbeach', HALL + .5, IN + 1, N - 1, LINE, { src: ['mokedrooms', 'avanim'] }), Z('yerida', 'The way down to the place of immersion', -IN - 1, -HALL - .5, N - 1, LINE, { src: ['mokedrooms', 'mesibah'] }),
    Z('mokedKodesh', 'Beis HaMoked, the holy half', -HALL - .5, HALL + .5, LINE, .4, { src: ['moked', 'mokedline', 'mokeddoors'], ...stop }), Z('moked', 'Beis HaMoked', -HALL - .5, HALL + .5, N - 1.5, LINE, { src: ['moked', 'mokedguard', 'mokedline'] }));
  p.open = [...(p.open || []), 'moked', 'avanim', 'yerida', 'mesibah', 'tevilah', ...(['kohen', 'gadol'].includes(w?.choice.role.id) ? ['mokedKodesh', 'telaim', 'lechem'] : [])]; p.holy.push('mokedKodesh', 'telaim', 'lechem');
  const hearth = { color: '#ffa65a', dark: .95 }, L = (zone, x, y, z, power, o) => ({ ...hearth, zone, x: X + x, y, z, power, ...o }), me = w?.me || { x: X, z: 0, y: TUN };
  p.glow.unshift(...['moked', 'mokedKodesh'].map(z => L(z, -2.4, K + 5.4, -14.8, 190)), L('telaim', -17, K + 6.5, -9, 60), L('lechem', 17.5, K + 6.5, -9.4, 60), L('avanim', 17, K + 6.5, -17, 55), L('yerida', -17, K + 6.5, -17.5, 60), L('tevilah', 38, TUN + 5.4, 6.2, 90),
    { ...hearth, zone: 'mesibah', get x() { return me.x + 1.2; }, get y() { return me.y + 5; }, get z() { return Math.max(N + 1, me.z); }, power: 34 }); // the lamps on both sides are drawn, and one light that goes along with him stands for them
  for (const z of ['moked', 'mokedKodesh', 'tevilah']) p.air[z] = { fire: .5 }; p.air.telaim = { fire: .12 }; p.air.lechem = { fire: .3 }; p.air.mesibah = p.air.avanim = p.air.yerida = {};
}
// The stairs, the tunnel with its bends, and the room at its end. Each part is a rectangle; walls stand on every edge that doesn't open into another part.
function under(p, X, K) {
  const C = TUN + HIGH, up = K - .5, top = Math.min(C + 1, p.levels.EY - 1.2), parts = [{ x0: -20, x1: -4, z0: N, z1: N + 3.2, c: up, stairs: 1 }, { x0: -4, x1: -.4, z0: N, z1: N + 3.2, c: up }, { x0: -4, x1: -.4, z0: N + 3.2, z1: 6.6, c: C }, { x0: -.4, x1: 14, z0: 3, z1: 6.6, c: C }, { x0: 10.4, x1: 14, z0: 6.6, z1: 12, c: C }, { x0: 14, x1: 32, z0: 8.4, z1: 12, c: C }, { x0: 32, x1: 50, z0: 1.5, z1: 14, c: top, room: 1 }], t = .6, B = (m, x0, x1, y0, y1, z0, z1, o) => p.box(m, X + x0, X + x1, y0, y1, z0, z1, o), deep = o => ({ walk: 1, deep: HIGH, ...o });
  // The wall of the platform is opened where the tunnel goes through it. A thin skin stands around the opening, and nobody sees the back of it.
  const hull = p.boxes.find(b => b.mat === 'stone' && b.y0 === 0 && b.z0 === -5 && b.x0 < X - 40 && b.x1 > 0 && b.noTop); if (hull) { hull.no = 'n'; for (const [a, b] of [[hull.x0, X - 4 - t], [X - .4 + t, hull.x1]]) p.box('stone', a, b, 0, hull.y1, -5, -4.8); p.box('stone', X - 4 - t, X - .4 + t, C, hull.y1, -5, -4.8); }
  for (const r of parts) {
    if (r.stairs) { const n = Math.round((K - TUN) / .5), d = (r.x1 - r.x0) / n; for (let i = 0; i < n; i++) B('stone', r.x0 + i * d, r.x0 + (i + 1) * d, TUN - .5, K - i * (K - TUN) / n, r.z0, r.z1, deep()); }
    else if (r.room) for (const [a, b, c, d] of [[32, 43, 1.5, 14], [43, 48.6, 1.5, 3], [43, 48.6, 9.4, 14], [48.6, 50, 1.5, 14]]) B('pave', a, b, .6, TUN, c, d, deep()); else B('stone', r.x0, r.x1, TUN - .5, TUN, r.z0, r.z1, deep());
    if (r.c !== up) B('stone', r.x0, r.x1, r.c, r.c + .4, r.z0, r.z1, { over: 1 });
    for (const [axis, at, a, b, out] of [['x', r.z0, r.x0, r.x1, -1], ['x', r.z1, r.x0, r.x1, 1], ['z', r.x0, r.z0, r.z1, -1], ['z', r.x1, r.z0, r.z1, 1]]) {
      const cuts = parts.filter(q => q !== r).map(q => axis === 'x' ? [q.x0, q.x1, q.z0, q.z1, q.c] : [q.z0, q.z1, q.x0, q.x1, q.c]).filter(q => at + out * .1 > q[2] && at + out * .1 < q[3]).map(q => [Math.max(a, q[0]), Math.min(b, q[1]), q[4]]).filter(q => q[1] > q[0] + .01).sort((m, n) => m[0] - n[0]);
      const put = (m, n, y0, y1) => { if (n - m < .01 || y1 - y0 < .01) return; const u = out < 0 ? at - t : at, v = out < 0 ? at : at + t; axis === 'x' ? B('stone', m, n, y0, y1, u, v, { solid: 1 }) : B('stone', u, v, y0, y1, m, n, { solid: 1 }); };
      let s = a; for (const [m, n, c] of cuts) { put(s, m, TUN - .5, r.c); put(m, n, c, r.c); s = n; } put(s, b, TUN - .5, r.c);
    }
  }
  // The pool, with steps down on the west. The water is three amos deep, as a mikveh needs (Eruvin 14b).
  B('water', 43, 48.6, 0, TUN - .75, 3, 9.4); B('marble', 43, 44, TUN - 1, TUN - .4, 3, 9.4); for (const [a, b, c, d] of [[43, 48.9, 2.7, 3], [43, 48.9, 9.4, 9.7], [48.6, 48.9, 3, 9.4]]) B('marble', a, b, TUN, TUN + .4, c, d);
  p.solid.push({ x0: X + 43, x1: X + 48.9, z0: 2.7, z1: 9.7, y0: 0, y1: TUN + 1.6 });
  const f = { x: X + 36.4, z: 3 }; p.box('stone', f.x - 1.9, f.x + 1.9, TUN, TUN + .4, f.z - 1.5, f.z + 1.4, { solid: 1 }); p.fires.push({ x: f.x, y: TUN + .4, z: f.z }); p.solid.push({ x0: f.x - 1.9, x1: f.x + 1.9, z0: f.z - 1.5, z1: f.z + 1.4, y0: TUN, y1: TUN + 3 });
  B('cedar', 33.4, 40, TUN + .9, TUN + 1.1, 12.7, 13.9, { solid: 1 }); for (const x of [33.6, 39.4]) B('cedar', x, x + .3, TUN, TUN + .9, 12.8, 13.8); // a bench
  B('cedar', 49.8, 50, TUN, TUN + 5, 10.6, 13); for (const z of [10.3, 13]) B('marble', 49.6, 50, TUN, TUN + 5.4, z, z + .3); B('marble', 49.6, 50, TUN + 5, TUN + 5.4, 10.3, 13.3); B('bronze', 49.7, 49.8, TUN + 2.2, TUN + 2.8, 10.9, 11.3); // the small room that could be locked
  // Lamps on both sides, in pairs.
  const l = []; const pair = (x, z, along) => { for (const s of [-1, 1]) l.push(along === 'x' ? { x: X + x, y: 0, z: z + s * 1.58 } : { x: X + x + s * 1.58, y: 0, z }); };
  for (const x of [-17, -12, -7]) { const y = K - (x + 20) / 16 * (K - TUN); l.push({ x: X + x, z: N + .25, y: y + 3.4 }, { x: X + x + 1.6, z: N + 2.95, y: y + 2.8 }); } const low = l.length; for (const z of [-17, -11, -5, 1]) pair(-2.2, z, 'z'); for (const x of [3, 8.5]) pair(x, 4.8, 'x'); for (const x of [17, 23, 29]) pair(x, 10.2, 'x'); for (let i = low; i < l.length; i++) l[i].y = TUN + 3.6; l.push({ x: X + 41, z: 13.75, y: TUN + 3.8 }, { x: X + 46, z: 1.75, y: TUN + 3.8 });
  return l;
}
