// Bayis Shlishi by Yechezkel 40-46, in amos. +x is east, +z is south, y is up.
// x = 0 is the inside of the eastern wall of the inner court; z = 0 is the inside of its northern wall. y = 0 is the floor of Har Habayis.
// The plan follows Rashi, with Tzuras HaBayis (by the author of Tosafos Yom Tov). NOTES.md lists where it leaves them, and what is a guess.
import { Plan } from '../../engine/plan.js';

export const info = { name: 'Bayis Shlishi', source: 'Yechezkel 40-46' };

export function layout(prefs) {
  const p = new Plan();
  const T = 6, MID = 50, W = -100, S = 100, CX = -50;          // court walls of one rod (40:6, Tzuras HaBayis 8); the inner court is 100 by 100 (40:47)
  const OC = 3.5, EY = OC + 4, EK = EY + (prefs.step === 'chachamim' ? 0 : 2.5), UL = EK + 6; // 7 steps (40:22, and at the east by the Malbim), 8 steps (40:31), then as in Middos
  const AZ = 34;                                               // north edge of the Mizbeach: in the middle (Malbim 40:47)
  const HT = prefs.s3height === '120' ? 120 : 100;             // not in the pasuk. Rashi 41:8 points to the 100 of Middos
  const east = prefs.s3east || 'rashi';                        // which gates 44:2 and 46:1 speak of
  const big = prefs.s3har !== '500';                           // 500 rods (Rashi, Malbim) or 500 amos (Radak)

  // ---- Har Habayis ----
  const ox0 = -211, ox1 = 106, oz0 = -106, oz1 = 206;          // inside of the outer court: 317 by 312 (Tzuras HaBayis 1, 28)
  const [mE, mW, mN, mS] = big ? [1732, 939, 942, 1734] : [111, 60, 62, 114]; // most on the south, then east, north, west: borrowed from Middos 2:1
  const hx0 = ox0 - T - mW, hx1 = ox1 + T + mE, hz0 = oz0 - T - mN, hz1 = oz1 + T + mS;
  p.bounds = big ? { x0: ox0 - 170, x1: ox1 + 170, z0: oz0 - 170, z1: oz1 + 170 } : { x0: hx0 - 20, x1: hx1 + 20, z0: hz0 - 20, z1: hz1 + 20 }; // the map shows what can be walked
  // With 3,000 amos to a side, only the part around the courts can be walked: the rest is seen, and a kerb marks the edge.
  const far = 150, wk = big ? { x0: ox0 - T - far - 1, x1: ox1 + T + far, z0: oz0 - T - far, z1: oz1 + T + far } : { x0: hx0 - T - 1, x1: hx1 + T, z0: hz0 - T, z1: hz1 + T }; // an even west edge, so that the path-finder's squares sit inside the ramp and not on its edge
  p.box('pave', wk.x0, wk.x1, -1, 0, wk.z0, wk.z1, { walk: 1, src: 's3har' });
  if (big) { p.box('pave', hx0 - T, hx1 + T, -1.2, -.02, hz0 - T, hz1 + T); p.s3big = true;
    for (const [x0, x1, z0, z1] of [[wk.x0, wk.x1, wk.z0, wk.z0 + 1], [wk.x0, wk.x1, wk.z1 - 1, wk.z1], [wk.x0, wk.x0 + 1, wk.z0, wk.z1], [wk.x1 - 1, wk.x1, wk.z0, wk.z1]]) { p.box('marble', x0, x1, 0, .3, z0, z1); p.guard({ x0, x1, z0, z1 }); } }
  p.wall('z', hx1, hx1 + T, hz0 - T, hz1 + T, 0, 6, [{ c: MID, w: 10, h: 6 }], { plain: 1, src: 's3har' });
  p.wall('z', hx0 - T, hx0, hz0 - T, hz1 + T, 0, 6, [], { plain: 1 });
  p.wall('x', hz0 - T, hz0, hx0, hx1, 0, 6, [{ c: CX, w: 10, h: 6 }], { plain: 1 });
  p.wall('x', hz1, hz1 + T, hx0, hx1, 0, 6, [{ c: CX, w: 10, h: 6 }], { plain: 1 });

  // ---- A gate, as Rashi and Tzuras HaBayis (2-7, 19-24) read it: fifty amos is its height ----
  // Doorposts that cover the wall of one rod, an opening of 10, an ulam of 8 with eilim of 2, and three cells on each side along the wall (40:6-16).
  // `at` is the middle of the wall's face on the side of the cells, `dir` the way through. u runs along `dir` from that face, v along the wall.
  // An outer gate has its cells outside and its ulam inside. An inner gate has both toward the outer court, the ulam beyond the cells (40:31).
  const gate = (at, dir, L, o = {}) => {
    const alongX = dir[0] !== 0, sgn = alongX ? dir[0] : dir[1], c = alongX ? at[1] : at[0], o0 = alongX ? at[0] : at[1], U = u => o0 + sgn * u;
    const B = (m, u0, u1, y0, y1, v0, v1, k) => { const a = Math.min(U(u0), U(u1)), b = Math.max(U(u0), U(u1)), lo = Math.min(v0, v1), hi = Math.max(v0, v1); alongX ? p.box(m, a, b, y0, y1, c + lo, c + hi, k) : p.box(m, c + lo, c + hi, y0, y1, a, b, k); };
    const steps = (uTop, uLow, y0, y1, hw) => alongX ? p.stairsX('marble', c - hw, c + hw, U(uTop), U(uLow), y0, y1) : p.stairs('marble', c - hw, c + hw, U(uTop), U(uLow), y0, y1);
    const base = o.inner ? OC : 0, rise = o.rise || 0, top = L + 50, a0 = o.inner ? -19 : 6, a1 = a0 + 8, e = o.inner ? -20 : 15; // the ulam and its eilim. At an inner gate its wall begins where the cell ends (Tzuras HaBayis 20)
    if (o.inner) { B('court', -11, 0, base, L, -7.5, 7.5, { walk: 1, src: 's3gate' }); B('court', -21, -11, base, L, -12.5, 12.5, { walk: 1 }); steps(-21, -25, base, L, 6.5);
      if (rise) { for (let i = 0; i < rise * 2; i++) B('marble', -2.5 + i * .5, 0, L + i * .5, L + (i + 1) * .5, -5, 5, { walk: 1, noBottom: 1 }); for (const s of [-1, 1]) B('stone', -2.5, 0, L, L + rise + 1, s * 5, s * 7.5, { solid: 1 }); } }
    else steps(0, -3.5, base, L, 7.5);
    p.wall(alongX ? 'z' : 'x', Math.min(U(0), U(T)), Math.max(U(0), U(T)), c - 12.5, c + 12.5, base, top, [{ c, w: 10, h: 20, y: L + rise, door: o.door || 'open', shut: o.shut, say: o.say, src: o.src || 's3gate' }], { plain: 1, src: 's3gate' });
    B('lime', -.4, T + .4, top, top + 1.2, -13, 13);
    for (const s of [-1, 1]) {
      B('stone', a0, a1, L, top, s * 6.5, s * 12.5, { solid: 1, src: 's3gate' });                       // the ulam: 13 across, its walls one rod thick
      const px = U(e), pv = c + s * 7.5; p.column('lime', alongX ? px : pv, alongX ? pv : px, L, 60, 1);  // eilim of two amos, sixty high (40:14)
      B('stone', -11, 0, base, base + 10, s * 7.5, s * 45.5, { solid: 1, src: 's3cells' }); B('cedar', -11.3, 0, base + 10, base + 10.6, s * 7.2, s * 45.8); // three cells of 6 by 6 with walls of 5
      B('dark', -7.5, -4.5, base, base + 6, s * 7.44, s * 7.5);                                          // the way into the first cell
      for (const v of [15.5, 26.5, 37.5]) B('dark', -11.06, -11, base + 4, base + 7, s * (v - 1), s * (v + 1));
    }
    B('ceiling', a0, a1, top - 1, top, -6.5, 6.5, { over: 1 });
  };
  const shutSay = 'This gate is shut. "No man shall come in by it, because Hashem, the G-d of Yisrael, has come in by it."';
  const weekSay = 'This gate is shut on the six working days. It is opened on Shabbos and on Rosh Chodesh.';

  // ---- The outer court: a wall 6 thick, and three gates. There is no gate on the west. The height of this wall is a guess ----
  p.box('stone', ox0 - T, ox1 + T, 0, OC - 1, oz0 - T, oz1 + T, { noTop: 1 });
  p.box('pave', ox0 - T, ox1 + T, OC - 1, OC, oz0 - T, oz1 + T, { walk: 1, src: 's3outer' });
  const hole = c => ({ c, w: 25, h: 999 }), WH = OC + 6;                      // where a gate building stands in a wall
  p.wall('z', ox1, ox1 + T, oz0 - T, oz1 + T, 0, WH, [hole(MID)], { plain: 1, src: 's3wall' });
  p.wall('z', ox0 - T, ox0, oz0 - T, oz1 + T, 0, WH, [], { plain: 1, src: 's3wall' });
  p.wall('x', oz0 - T, oz0, ox0, ox1, 0, WH, [hole(CX)], { plain: 1, src: 's3wall' });
  p.wall('x', oz1, oz1 + T, ox0, ox1, 0, WH, [hole(CX)], { plain: 1, src: 's3wall' });
  gate([ox1 + T, MID], [-1, 0], OC, east === 'malbim' ? { door: 'closed', shut: 1, say: shutSay, src: 's3shut' } : {});
  gate([CX, oz0 - T], [0, 1], OC); gate([CX, oz1 + T], [0, -1], OC);
  // The pavement under the chambers (40:17-18), on the north, east and south. Its width here is a guess
  for (const [a, b, c, d] of [[ox1 - 16, ox1, oz0, oz1], [ox0, ox1 - 16, oz0, oz0 + 16], [ox0, ox1 - 16, oz1 - 16, oz1]]) p.box('marble', a, b, OC, OC + .05, c, d, { src: 's3chambers' });
  // Thirty chambers on the pavement (40:17), five on each side of each gate (Malbim there). Their size is a guess. Rashi has them on a gallery above
  const room = (x0, x1, z0, z1, face) => { p.box('lime', x0, x1, OC, OC + 9, z0, z1, { solid: 1, src: 's3chambers' }); p.box('cedar', x0 - .4, x1 + .4, OC + 9, OC + 9.7, z0 - .4, z1 + .4);
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (face[0]) p.box('dark', face[0] < 0 ? x0 - .06 : x1, face[0] < 0 ? x0 : x1 + .06, OC, OC + 6, mz - 1.6, mz + 1.6); else p.box('dark', mx - 1.6, mx + 1.6, OC, OC + 6, face[1] < 0 ? z0 - .06 : z1, face[1] < 0 ? z0 : z1 + .06); };
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const a = 20 + i * 20, e0 = MID + s * a, n0 = CX + s * a;
    room(ox1 - 12, ox1, Math.min(e0, e0 + s * 16), Math.max(e0, e0 + s * 16), [-1, 0]);
    room(Math.min(n0, n0 + s * 16), Math.max(n0, n0 + s * 16), oz0, oz0 + 12, [0, 1]); room(Math.min(n0, n0 + s * 16), Math.max(n0, n0 + s * 16), oz1 - 12, oz1, [0, -1]);
  }
  // Four courts in the corners, 40 by 30 and open to the sky, where the people's shelamim are cooked (46:21-24)
  for (const [x, z, sx, sz] of [[ox0, oz0, 1, 1], [ox1 - 40, oz0, -1, 1], [ox0, oz1 - 30, 1, -1], [ox1 - 40, oz1 - 30, -1, -1]]) {
    const wx = sx > 0 ? x + 38.5 : x, wz = sz > 0 ? z + 28.5 : z;
    p.wall('z', wx, wx + 1.5, z, z + 30, OC, OC + 8, [{ c: z + 15, w: 6, h: 8 }], { plain: 1, src: 's3corners' });
    p.wall('x', wz, wz + 1.5, sx > 0 ? x : x + 1.5, sx > 0 ? x + 38.5 : x + 40, OC, OC + 8, [], { plain: 1 });
    const rz = sz > 0 ? z + 1 : z + 27; p.box('stone', x + 4, x + 36, OC, OC + 1.6, rz, rz + 2, { solid: 1, src: 's3corners' }); for (let i = 0; i < 5; i++) p.box('dark', x + 6 + i * 6.4, x + 8.4 + i * 6.4, OC + .2, OC + 1.1, sz > 0 ? rz + 2 : rz - .05, sz > 0 ? rz + 2.05 : rz);
  }

  // ---- The inner court: 100 by 100, walls of one rod, gates opposite the outer gates with their ulam outward (40:28-37) ----
  p.box('stone', W, T, OC, EY - 1, -T, S + T, { noTop: 1 });
  p.box('court', W, T, EY - 1, EY, -T, S + T, { walk: 1, src: 's3inner' });
  const IH = EY + 20, rise = EK - EY, dry = east === 'rashi' ? {} : { door: 'closed', shut: 1, say: weekSay, src: 's3shut' }; // the height of this wall is a guess
  p.wall('z', 0, T, -T, S + T, OC, IH, [hole(MID)], { src: 's3inner' });
  p.wall('x', -T, 0, W, 0, OC, IH, [hole(CX)], { src: 's3inner' });
  p.wall('x', S, S + T, W, 0, OC, IH, [hole(CX)], { src: 's3inner' });
  gate([T, MID], [-1, 0], EY, { inner: 1, ...dry }); gate([CX, -T], [0, 1], EY, { inner: 1, rise }); gate([CX, S + T], [0, -1], EY, { inner: 1, rise });
  // Eight tables for shechitah by the northern gate, four on each side (40:39-41)
  for (const s of [-1, 1]) for (const [z, y] of [[-24, EY], [-20, EY], [-37, OC], [-41, OC]]) { const x = CX + s * (y > OC ? 5.3 : 9.5); p.box('marble', x - .75, x + .75, y + 1, y + 1.3, z - .75, z + .75, { solid: 1, src: 's3tables' }); p.box('marble', x - .5, x + .5, y, y + 1, z - .5, z + .5); }
  // The chamber beside the northern gate, inside the inner court and facing south (40:44). The goral is held here, since Yechezkel names no Lishkas HaGazis
  { const gx = -31, x0 = gx - 9.5, x1 = gx + 9.5, zf = 19.5;
    for (const x of [x0 - 1.5, x1]) p.box('stone', x, x + 1.5, EK, EK + 15, 0, zf, { solid: 1, src: 's3watch' });
    p.wall('x', zf - 1.5, zf, x0, x1, EK, EK + 15, [{ c: gx, w: 5, h: 9, door: 'open', mat: 'cedar' }], { plain: 1, src: 's3watch' });
    p.box('ceiling', x0 - 1.5, x1 + 1.5, EK + 15, EK + 15.6, 0, zf, { over: 1 }); p.box('lime', x0 - 2.2, x1 + 2.2, EK + 15.6, EK + 16.6, 0, zf + .7);
    p.box('marble', x0, x0 + 1.6, EK, EK + 1.4, 1.5, 16.5, { solid: 1 });
    p.gazis = { x: gx + 1.6, z: 9, y: EK, o: -1, elder: { x: x0 + 1.2, z: 9.4 } }; p.spots.gazis = { x: p.gazis.x, z: p.gazis.z, r: 4, y: EK }; p.spots.gazisDoor = { x: gx, z: zf + 3, r: 3, y: EK };
    p.zones.push({ id: 'gazis', name: 'Chamber by the northern gate', x0: x0 - 1, x1: x1 + 1, z0: 0, z1: zf, src: ['s3watch'], needs: 'never', say: 'Those who keep the charge of the Bayis gather in here.', saySrc: 's3watch' }); }
  // Seventeen amos for Yisrael and seventeen for the kohanim, with the duchan between them (Tzuras HaBayis 26; Malbim 40:47)
  const DX = -17;
  if (rise) { p.box('marble', W, DX, EY, EY + 1, 0, S, { walk: 1, src: 's3duchan' }); p.box('marble', W, DX - 2, EY + 1, EY + 1.5, 0, S, { walk: 1 }); p.box('marble', W, DX - 2.5, EY + 1.5, EY + 2, 0, S, { walk: 1 }); p.box('court', W, DX - 3, EY + 2, EK, 0, S, { walk: 1, src: 's3inner' }); }
  else p.box('redstone', DX - .25, DX + .25, EY, EY + .04, 0, S, { src: 's3duchan' });

  // ---- Mizbeach: 34 amos from the east and 34 from the Ulam, in the middle from north to south (43:13-17) ----
  const ax0 = CX - 16, ax1 = CX + 16, A = 'plaster', q = prefs.size === 'six' ? 1 : 5 / 6, sv = q + 5, hearth = sv + 3;
  p.box(A, ax0, ax1, EK, EK + q, AZ, AZ + q, { solid: 1, walk: 1, src: 's3altar' }); p.box(A, ax0, ax0 + q, EK, EK + q, AZ + q, AZ + 32, { solid: 1, walk: 1 });
  p.box(A, ax0 + q, ax1 - q, EK, EK + sv, AZ + q, AZ + 32 - q, { solid: 1, walk: 1 });
  p.box(A, ax0 + 2 * q, ax1 - 2 * q, EK + sv, EK + hearth, AZ + 2 * q, AZ + 32 - 2 * q, { solid: 1, walk: 1 }); p.guard({ x0: CX + 1.6, x1: CX + 10.4, z0: AZ + 11.6, z1: AZ + 20.4, y0: EK + hearth, y1: EK + hearth + 4, fire: 1 });
  p.drain = { holes: [[ax0 + q / 2, AZ + 31.6], [ax0 + q / 2, AZ + 30.9]], y: EK + q, floor: EK, slab: [ax0 - .9, AZ + 32.6] };
  p.fires = [{ x: ax0 + 2 * q + 3.4, y: EK + hearth, z: AZ + 25 - 2 * q }, { x: ax0 + 2 * q + 5, y: EK + hearth, z: AZ + 7 }]; for (const f of p.fires) p.guard({ x0: f.x - 1.6, x1: f.x + 1.6, z0: f.z - 1.6, z1: f.z + 1.6, y0: f.y, y1: f.y + 3, fire: 1 });
  const line = EK + (q === 1 ? 5 : sv - 1);
  p.box('red', ax0 + q - .07, ax1 - q + .07, line - .1, line + .1, AZ + q - .07, AZ + 32 - q + .07, { src: 's3altar' });
  for (const x of [ax0 + 2 * q, ax1 - 2 * q - 1]) for (const z of [AZ + 2 * q, AZ + 31 - 2 * q]) p.box(A, x, x + 1, EK + hearth, EK + hearth + q, z, z + 1);
  p.ramp(A, CX - 8, CX + 8, AZ + 62, AZ + 32 - 2 * q, EK, EK + hearth, { src: 's3ramp' });
  for (const x of [CX + 8, CX - 9.4]) p.box(A, x, x + 1.4, EK, EK + sv, AZ + 32 - q, AZ + 32 - 2 * q + 11.5, { solid: 1, src: 's3ramp' }); // to the sovev on the east, and back on the west
  p.fire(CX + 6, EK + hearth, AZ + 16);
  // North of it: rings, tables and pillars as in Middos, pressed into the 34 amos that are there
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) p.ring(CX - 14 + i * 4, EK, AZ - 29 + j * 6);
  const tz = 4.4, pz = 1.4;
  for (let i = 0; i < 8; i++) { const x = W + 8 + i * 4;                    // west of the northern gate
    p.box('marble', x - 1.2, x + 1.2, EK + 1.3, EK + 1.7, tz - .8, tz + .8, { solid: 1, src: 's3borrowed' }); p.box('marble', x - .9, x - .5, EK, EK + 1.3, tz - .4, tz + .4); p.box('marble', x + .5, x + .9, EK, EK + 1.3, tz - .4, tz + .4);
    p.column('lime', x, pz, EK, 3.4, .55); p.box('cedar', x - .8, x + .8, EK + 3.4, EK + 4.4, pz - .8, pz + .8); }
  const KX = -80, KZ = 80; p.laver(KX, EK, KZ);                  // between the Ulam and the Mizbeach, toward the south (Middos 3:6; Tzuras HaBayis 45)
  for (const [m, z] of [['marble', AZ + 41], ['silver', AZ + 46.5]]) { p.box(m, CX - 13, CX - 10.6, EK + 1.35, EK + 1.7, z - 1.6, z + 1.6, { solid: 1, src: 's3borrowed' }); for (const d of [-1.3, 1.3]) p.box(m, CX - 12.7, CX - 10.9, EK, EK + 1.35, z + d - .2, z + d + .2); }

  // ---- The steps, the Ulam and the building (40:48-41:26) ----
  const tread = prefs.treads === 'middos' ? [1, 1, 3, 1, 1, 3, 1, 1, 3, 1, 1, 4] : Array(12).fill(.5); let sx = W + tread.reduce((a, b) => a + b);
  tread.forEach((d, i) => { p.box('marble', W, sx, EK + i * .5, EK + (i + 1) * .5, MID - 20, MID + 20, { walk: 1, noBottom: 1, src: 's3ulam' }); sx -= d; });
  const F = 'heichal', roof = EK + HT, top = roof - 4, b0 = 15, b1 = 85, h0 = MID - 10, h1 = MID + 10, hc = UL + 40; // 100 wide at the front, 70 behind (41:12-14)
  const UE = W - 5, UW = UE - 11, HE = UW - 6, HW = HE - 40, KW = HW - 2 - 20, back = W - 100; // Ulam 11, wall 6, Heichal 40, wall 2, Kodesh HaKodashim 20
  p.box('marble', W - 10, W, EK, UL, 0, S, { walk: 1, solid: 1 }); p.box('marble', back, W - 10, EK, UL, b0, b1, { solid: 1, walk: 1 });
  p.wall('z', UE, W, 0, S, UL, top, [{ c: MID, w: 14, h: 40 }], { mat: F, plain: 1, src: 's3ulam' }); // 14 open of the 20: three closed on each side (40:48)
  for (const [z0, z1] of [[0, b0], [b1, S]]) p.box(F, W - 10, UE, UL, top, z0, z1, { solid: 1 });      // the front part: fifteen stand out on each side, ten deep
  for (const [z0, z1] of [[b0, h0], [h1, b1]]) { p.box(F, UW, UE, UL, top, z0, z1, { solid: 1 }); p.box(F, back, HE, UL, top, z0, z1, { solid: 1 }); }
  p.box(F, UW, UE, UL + 44, top, h0, h1, { over: 1 });
  p.wall('z', HE, UW, b0, b1, UL, top, [{ c: MID, w: 10, h: 20, door: 'open', y: UL }], { mat: F, plain: 1, src: 's3heichal' });
  for (const z of [MID - 8.5, MID + 8.5]) p.column('bronze', W + 1.6, z, UL, 23, 1);                 // pillars by the doorposts (40:49). Their height is borrowed from Yachin and Boaz
  p.box(F, HW, HE, hc, top, h0, h1, { solid: 1 }); p.box(F, back, KW, UL, top, h0, h1, { solid: 1 }); p.box(F, KW, HW, hc, top, h0, h1, { solid: 1 });
  p.box('marble', HW, HE, UL, UL + .04, h0, h1, { walk: 1, src: 's3heichal' }); p.box('ceiling', HW, HE, hc - .4, hc, h0, h1, { over: 1 });
  // Panelled with wood all around (41:16), with a doorway to the Kodesh HaKodashim six high and seven wide (41:3, Rashi) and its two doors (41:23-24)
  for (const [z, Z, w] of [[h0, h0 + .15, h0 + .4], [h1 - .15, h1, h1 - .4]]) { p.box('cedar', HW, HE, UL, hc, z, Z, { src: 's3panel' }); for (let i = 0; i <= 5; i++) p.box('gold', HE - i * 8 - .3, HE - i * 8 + .3, UL, hc, Math.min(z, w), Math.max(Z, w)); for (const y of [0, 20, 38.6]) p.box('gold', HW, HE, UL + y, UL + y + .5, Math.min(z, w), Math.max(Z, w)); }
  p.box('cedar', HE - .15, HE, UL, hc, h0, MID - 5); p.box('cedar', HE - .15, HE, UL, hc, MID + 5, h1); p.box('cedar', HE - .15, HE, UL + 20, hc, MID - 5, MID + 5);
  p.wall('z', HW - 2, HW, h0, h1, UL, hc, [{ c: MID, w: 7, h: 6, door: 'closed', mat: 'gold', say: 'These are the two doors of the Kodesh HaKodashim.', src: 's3kodesh' }], { mat: 'cedar', plain: 1, src: 's3kodesh' });
  // The Kodesh HaKodashim: 20 by 20 (41:4). The vision names nothing inside it, and nothing is drawn there. Its height inside is a guess
  p.box('marble', KW, HW - 2, UL, UL + .04, h0, h1, { walk: 1, src: 's3kodesh' }); p.box('ceiling', KW, HW - 2, hc - .4, hc, h0, h1, { over: 1 });
  for (const [z, Z] of [[h0, h0 + .15], [h1 - .15, h1]]) p.box('cedar', KW, HW - 2, UL, hc, z, Z, { src: 's3panel' }); p.box('cedar', KW, KW + .15, UL, hc, h0, h1, { src: 's3panel' });
  // The table of wood "that is before Hashem" (41:22), and the menorah, each five amos from its wall (Tzuras HaBayis 56-57)
  p.extra('shulchan', HE - 23, UL, h0 + 5); p.guard({ x0: HE - 24, x1: HE - 22, z0: h0 + 4.5, z1: h0 + 5.5, y0: UL, y1: UL + 3 }); p.extra('menorah', HE - 23, UL, h1 - 5); p.guard({ x0: HE - 23.6, x1: HE - 22.4, z0: h1 - 5.6, z1: h1 - 4.4, y0: UL, y1: UL + 4 });
  for (let i = 0; i < 3; i++) p.box('marble', HE - 22, HE - 20.7 + (2 - i) * .55, UL + i * .28, UL + (i + 1) * .28, h1 - 6, h1 - 4, { walk: 1, src: 's3keilim' });
  p.extra('goldaltar', HE - 16.5, UL, MID); p.guard({ x0: HE - 17, x1: HE - 16, z0: MID - .5, z1: MID + .5, y0: UL, y1: UL + 2 });
  p.lamps = Array.from({ length: 7 }, (_, i) => ({ x: HE - 23, y: UL + 3.02, z: h1 - 5 + (i - 3) * .42 }));
  p.glow = [{ zone: 'heichal', x: HE - 18, y: UL + 11, z: h1 - 8, color: '#ffb866', power: 110, dark: .6 }, { zone: 'kodesh', x: HW - 12, y: UL + 12, z: MID, color: '#ffd9a0', power: 60, dark: .8 }];
  // Outside: the roof, and three rows of eleven windows for the thirty-three side cells (41:6)
  for (const [a, b, c, d] of [[W - 10, W + .6, -.6, S + .6], [back - .6, W - 10, b0 - .6, b1 + .6]]) { p.box(F, a, b, top, roof - 1, c, d); p.box('gold', a - .3, b + .3, top - .6, top, c - .3, d + .3); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) for (const z of [b0 - .3, b1]) p.box('dark', back + 5 + i * 7.6, back + 7 + i * 7.6, UL + 5 + j * 9, UL + 8 + j * 9, z, z + .3);
  // The chambers of the kohanim, north and south of the building: 100 by 50, in three stories that grow narrower (42:1-14)
  for (const s of [-1, 1]) { const near = s < 0 ? -5 : S + 5; for (let k = 0; k < 3; k++) { const z0 = near + s * k * 5, z1 = near + s * 50, y = OC + k * 10; p.box('lime', back, W, y, y + 10, Math.min(z0, z1), Math.max(z0, z1), { solid: 1, walk: 1, src: 's3holy' }); p.box('cedar', back - .3, W + .3, y + 9.4, y + 10, Math.min(z0, z1) - .3, Math.max(z0, z1) + .3);
      for (let i = 0; i < 10; i++) p.box('dark', back + 4 + i * 10, back + 6 + i * 10, y + 3, y + 7, z1 - (s > 0 ? 0 : .06), z1 + (s > 0 ? .06 : 0)); }
    p.label('Lishkos HaKodesh', W - 50, OC + 6, near + s * 50.2, s);
    // An entrance on the east (42:9, 42:12). Where on the eastern side it stands is a guess, and the room behind it is not built
    const dz = near + s * 25; p.box('marble', W, W + .3, OC, OC + 7.6, dz - 2.6, dz + 2.6, { src: 's3holy' }); p.box('cedar', W + .3, W + .42, OC, OC + 7, dz - 2, dz + 2, { src: 's3holy' }); }

  // ---- Places that a mission may use. The names are those of Bayis Sheini wherever the place exists here ----
  Object.assign(p.spots, {
    's3-bow': { x: -8, z: MID, r: 2.6, y: EY }, 's3-robes': { x: W + 2.6, z: -30, r: 2.4, y: OC }, 's3-cornerDoor': { x: ox0 + 45, z: oz0 + 15, r: 4, y: OC }, 's3-cook': { x: ox0 + 21, z: oz0 + 4.8, r: 2.2, y: OC },
    's3-post': { x: CX + 3.5, z: oz0 + 9, r: 2.5, y: OC }, 's3-eastIn': { x: ox1 - 22, z: MID, r: 6, y: OC }, 's3-southIn': { x: CX, z: oz1 - 22, r: 6, y: OC },
    start: { x: CX, z: oz0 - T - 40, yaw: Math.PI }, s3east: { x: ox1 + T + 30, z: MID, r: 7 }, s3north: { x: CX, z: oz0 - T - 8, r: 7 }, s3south: { x: CX, z: oz1 + T + 8, r: 7 },
    courtYisrael: { x: -8, z: MID, r: 5.2, y: EY, hw: 44 }, lamb: { x: CX, z: AZ - 14, y: EK }, lambSide: { x: CX + 1.8, z: AZ - 14, r: 1.9, y: EK }, westSide: { x: ox0 + 5, z: MID, r: 30 },
    kohenStart: { x: CX - 21, z: 88, yaw: .5 }, kiyor: { x: KX + 3.4, z: KZ, r: 2.4 }, meet: { x: -7.6, z: MID + 9, r: 2.6, y: EY }, owner: { x: -4.6, z: MID + 9 }, kohenSide: { x: CX - 1.5, z: AZ - 10.6, r: 2.4, y: EK }, neCorner: { x: ax1 + 2.2, z: AZ - 2.2, r: 2.4, y: EK }, swCorner: { x: ax0 - 2.2, z: AZ + 34.2, r: 2.4, y: EK }, rampFoot: { x: CX, z: AZ + 64, r: 2.6, y: EK }, yesod: { x: ax0 + .7, z: AZ + 34.4, r: 2.4, y: EK }, pan: { x: CX - 11.4, z: AZ + 34.2, r: 2, y: EK }, deshen: { x: CX + 10.8, z: AZ + 52, r: 2.2, y: EK }, tamidRing: { x: CX - 14, z: AZ - 15.8, r: 2.4, y: EK }, tamidEast: { x: CX - 14 + 2.6, z: AZ - 17.4, r: 2.4, y: EK }, tamidCatch: { x: CX - 14 - 1.6, z: AZ - 17, r: 2.4, y: EK }, limbs: { x: W + 36, z: tz + 2.6, r: 2.6, y: EK }, rampTable: { x: CX - 14.9, z: AZ + 46.5, r: 2, y: EK }, rampLow: { x: CX - 4, z: AZ + 52, r: 2.4 }, rampFire: { x: CX, z: AZ + 64, r: 2.6, y: EK },
    innerAltar: { x: HE - 14.4, z: MID, r: 1.8, y: UL }, menorah: { x: HE - 20.9, z: h1 - 5, r: 1.7 }, tamidLamb: { x: CX - 14, z: AZ - 18.2, y: EK }, bowing: { x: HE - 9, z: MID, r: 2.6, y: UL }, heichalOut: { x: UE - 5, z: MID, r: 4, y: UL }, tenufah: { x: ax1 + 4.6, z: AZ + 16, r: 2.4, y: EK }, fireSide: { x: CX + 6, z: AZ + 23.5, r: 2.4, y: EK + hearth }, limbTable: { x: CX - 14.9, z: AZ + 41, r: 2, y: EK }, wineTable: { x: CX - 14.9, z: AZ + 45.6, r: 2, y: EK }, wineCorner: { x: ax0 + 2 * q + 1.1, z: AZ + 29.1 - 2 * q, r: 1.8, y: EK + hearth },
    altarFire: { x: CX + 6, y: EK + hearth, z: AZ + 16 },
  });
  p.aims = { 's3-robes': { x: W + .4, y: OC + 1.4, z: -30 }, 's3-cook': { x: ox0 + 21, y: OC + 1.6, z: oz0 + 2 }, pan: { x: CX - 11, y: EK + .3, z: AZ + 32 }, deshen: { x: CX + 8.7, y: EK, z: AZ + 52 }, tamid: { x: CX - 14, y: EK + 1.6, z: AZ - 17.8 }, tamidNeck: { x: CX - 14, y: EK + .6, z: AZ - 17 }, limbs: { x: W + 36, y: EK + 1.75, z: tz }, rampTable: { x: CX - 11.8, y: EK + 1.72, z: AZ + 46.5 }, rampLow: { x: CX - 5.6, y: EK + hearth * (62 - 51) / (30 + 2 * q), z: AZ + 51, close: 6 }, innerAltar: { x: HE - 16.5, y: UL + 2.05, z: MID, close: 6 }, menorah: { x: HE - 23, y: UL + 3, z: h1 - 5, from: 2.1, close: 5 }, menorah5: { x: HE - 23, y: UL + 3, z: h1 - 5, from: 2.1, close: 5, lamps: p.lamps.slice(0, 5) }, menorah2: { x: HE - 23, y: UL + 3, z: h1 - 5, from: 2.1, close: 5, lamps: p.lamps.slice(5) }, west: { x: HW, y: UL + 3, z: MID },
    kiyor: { x: KX + 2.54, y: EK + 2.62, z: KZ, from: 1.45, close: 5.2 }, owner: { x: -4.6, y: EY, z: MID + 9 }, lamb: { x: CX - 2.6, y: EK + 1.6, z: AZ - 14 },
    neCorner: { x: ax1 - q, y: EK + 3.6, z: AZ + q, sx: 1, sz: -1 }, swCorner: { x: ax0 + q, y: EK + 3.6, z: AZ + 32 - q, sx: -1, sz: 1 }, yesod: { x: ax0 + q / 2, y: EK + q, z: AZ + 31.5, ledge: [ax0 + .04, ax0 + q - .04, AZ + 32 - 4, AZ + 32 - .04] }, east: { x: ax1 + 7.2, y: EK, z: AZ + 16 }, fire: { x: CX + 6, y: EK + hearth + 1.6, z: AZ + 17 }, wine: { x: ax0 + q / 2, y: EK + q, z: AZ + 29.1 - 2 * q }, limbTable: { x: CX - 11.8, y: EK + 1.72, z: AZ + 41 }, wineTable: { x: CX - 11.8, y: EK + 1.72, z: AZ + 45.6 }, bowlTable: { x: CX - 11.8, y: EK + 1.72, z: AZ + 47.4 } };
  p.horn = (x, z) => { const sx = Math.sign(x - CX), sz = Math.sign(z - AZ - 16); return { x: sx > 0 ? ax1 - 2 * q : ax0 + 2 * q, y: EK + hearth + q * .55, z: sz > 0 ? AZ + 32 - 2 * q : AZ + 2 * q, sx, sz }; };
  { const m = 1.5 * q, y = EK + sv, r = AZ + 62, e = ax1 - m, w = ax0 + m, n = AZ + m, s = AZ + 32 - m, side = AZ + 32 - 2 * q + 10.5;
    p.exit = [[CX - 8.7, s, y], [CX - 8.7, side, y], [CX - 6, side, null]]; p.loop = { c: [CX + 6, AZ + 16], pts: [[CX + 12.4, AZ + 24], [CX + 12.4, AZ + 5], [CX - 3, AZ + 5], [CX - 3, AZ + 25]] };
    p.corners = [[CX + 4.5, r + 1.5, EK], [CX + 4.5, side, null], [CX + 7.4, side, null], [CX + 8.7, side, y], [CX + 8.7, s, y], [e, s, y, 1], [e, n, y, 1], [w, n, y, 1], [w, s, y, 1]]; }

  // ---- Rules by place. The first match wins, so inner places come first ----
  const noYisrael = 'Only kohanim, for their avodah, go in here.';
  p.zones.push(
    { id: 'kodesh', name: 'Kodesh HaKodashim', x0: KW, x1: HW - .9, z0: h0, z1: h1, src: ['s3kodesh', 's3panel'], needs: 'kodesh', say: 'Nobody goes in here, except the Kohen Gadol on Yom Kippur.', saySrc: 's3kodesh' },
    { id: 'heichal', name: 'Heichal', x0: back, x1: UW, z0: b0, z1: b1, src: ['s3heichal', 's3panel', 's3keilim', 's3kodesh', 's3height'], needs: 'heichal', say: noYisrael, saySrc: 's3who' },
    { id: 'ulam', name: 'Ulam', x0: UW, x1: W, z0: 0, z1: S, src: ['s3ulam', 's3height'], needs: 'never', say: noYisrael, saySrc: 's3who' },
    { id: 'between', name: 'Between the Ulam and the Mizbeach', x0: W, x1: ax0 - .5, z0: 0, z1: S, src: ['s3inner', 's3borrowed'], needs: 'never', say: 'A Yisrael does not go between the Ulam and the Mizbeach.', saySrc: 's3who' },
    { id: 'south', name: 'South of the Mizbeach', x0: ax0 - .5, x1: DX, z0: AZ - .5, z1: S, src: ['s3altar', 's3ramp', 's3place', 's3altarheight'], needs: 'never', say: 'Your korban is in the north. You have no need on this side.', saySrc: 's3who' },
    { id: 'kohanim', name: 'Court of the kohanim', x0: ax0 - .5, x1: DX, z0: 0, z1: AZ - .5, src: ['s3inner', 's3duchan', 's3altar', 's3place', 's3borrowed'], needs: 'avodah', say: 'A Yisrael stops here. He goes in only when his korban needs him.', saySrc: 's3who' },
    { id: 'yisrael', name: 'Court of Yisrael', x0: DX, x1: T, z0: -T, z1: S + T, src: ['s3inner', 's3duchan', 's3shut'] },
    { id: 'kohanim', name: 'Chambers of the kohanim', x0: back, x1: W, z0: -55, z1: S + 55, src: ['s3holy'], needs: 'never', say: 'The kohanim eat kodshei kodashim here, and leave the clothes of their avodah here.', saySrc: 's3holy' },
    { id: 'nashim', name: 'The outer court', x0: ox0 - T, x1: ox1 + T, z0: oz0 - T, z1: oz1 + T, src: ['s3outer', 's3wall', 's3gate', 's3cells', 's3steps', 's3chambers', 's3corners', 's3tables', 's3shut', 's3moed'] },
    { id: 'har', name: 'Har Habayis', x0: hx0, x1: hx1, z0: hz0, z1: hz1, src: ['s3har', 's3unclear'] },
    { id: 'out', name: 'Outside Har Habayis', x0: hx0 - 60, x1: hx1 + 60, z0: hz0 - 60, z1: hz1 + 60, src: ['s3har'] });
  p.holy = ['kodesh', 'heichal', 'ulam', 'between', 'south', 'kohanim'];
  // People: [x, z, dress, facing in degrees from east]
  p.people.push([-27, AZ - 9, 'kohen', 90], [CX + 5, AZ - 22, 'kohen', 20], [CX - 19, AZ + 40, 'kohen', 0], [CX + 12, AZ + 58, 'kohen', 90], [CX - 4, 8, 'kohen', 270], [-30, 90, 'kohen', 180],
    [-8, 30, 'man', 180], [-9, 38, 'man', 180], [-7, 72, 'man', 180], [-10, 80, 'man', 180], [-8, 62, 'man', 170], [40, MID + 14, 'levi', 0], [CX + 16, -60, 'levi', 270],
    [80, 90, 'man', 200], [84, 92, 'man', 30], [70, 20, 'woman', 190], [74, 23, 'woman', 170], [60, 130, 'man', 180], [-30, -80, 'man', 0], [-34, -84, 'man', 180], [20, 160, 'woman', 120], [-120, 180, 'man', 90], [-150, -80, 'man', 60], [90, -70, 'man', 200], [94, -66, 'woman', 20],
    [CX + 14, oz0 - 30, 'man', 270], [CX - 16, oz0 - 22, 'man', 300], [ox1 + 40, MID + 20, 'man', 180], [CX + 10, oz1 + 30, 'man', 90], [CX - 12, oz1 + 36, 'woman', 80]);
  // The way from the start to the inner court: through the northern gates, as the people come in on a moed (46:9)
  Object.assign(p.routes, { gate: [[CX, oz0 - T - 8]], court: [[CX, -60], [-8, -58], [44, -30], [44, MID], [14, MID]], semichah: [[-9, 44], [-9, AZ - 14]], stand: [[-9, AZ - 14]], out: [[44, MID], [44, 160], [CX, 160], [CX, oz1 + T + 8]] });
  p.walkers.push([[CX + 4, oz0 - 60], [CX + 4, oz0 - 16]], [[58, -40], [58, 140]], [[80, -90], [80, 190], [-40, 190]], [[-40, -90], [60, -90]], [[CX - 30, 180], [-190, 180]], [[-9, 20], [-9, 48]], [[ox1 + 30, MID - 30], [ox1 + 30, MID + 40]], [[CX - 6, oz1 + 20], [CX - 6, oz1 + 70]]);
  p.levels = { ground: 0, OC, EN: OC, EY, EK, UL, AZ };
  p.front = { x: W, y: EK, z: MID }; p.home = { pos: [215, 130, -175], look: [-70, 25, 45] };
  p.air = { har: { crowd: .3, birds: .5 }, nashim: { crowd: .6, birds: .3 }, yisrael: { crowd: .5 } };
  return p;
}
