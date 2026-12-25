// Bayis Rishon, in amos. +x is east, +z is south, y is up, with the same origin as Bayis Sheini:
// x = 0 is the east edge of the Azarah, z = 0 its north edge, y = 0 the floor of Har Habayis at the east.
// The building itself follows Melachim I 6-7 and Divrei Hayamim II 3-4. The pesukim give no size for the courtyards,
// so those are borrowed from Mishnah Middos. NOTES.md in this folder lists every guess, marked GUESS.
import { Plan } from '../../engine/plan.js';

export const info = { name: 'Bayis Rishon', source: 'Melachim I 6-7; Divrei Hayamim II 3-4' };

export function layout(prefs) {
  const p = new Plan();
  const N = 0, S = 135, W = -187, MID = 67.5;                  // GUESS: the Azarah of Middos 5:1
  const EN = 6, EY = EN + 7.5, EK = EY + (prefs.step === 'reby' ? 2.5 : 0), UL = EK + 6; // GUESS: the levels of Middos 2:3-6 and 3:6
  const AZ = { rambam: 60.5, yehuda: 51.5, reby: 67.5, yosei: 35.5 }[prefs.altar] ?? 60.5; // north edge of the Mizbeach, kept where Bayis Sheini has it
  const T = 5, tall = prefs.rishonHeight !== 'ulam', front = prefs.rishonPillars === 'front', allLit = prefs.rishonLit === 'all', yamNorth = prefs.rishonYam === 'north';

  // ---- Har Habayis: 500 x 500 (Middos 2:1; Rambam, Beis HaBechirah 5:1). GUESS: where the Azarah stands on it ----
  const mx0 = W - 100, mx1 = 213, mz0 = N - 115, mz1 = S + 250;
  p.bounds = { x0: mx0 - 34, x1: mx1 + 34, z0: mz0 - 8, z1: mz1 + 74 };
  p.box('pave', mx0 - T, mx1 + T, -1, 0, mz0 - T, mz1 + T, { walk: 1, src: 'rishon-mount' });
  p.box('pave', -110, 60, -1, 0, mz1 + T, mz1 + 70, { walk: 1 }); p.box('stone', -110, 60, -14, -1, mz1 + T, mz1 + 70);
  p.wall('z', mx1, mx1 + T, mz0 - T, mz1 + T, 0, 22, [{ c: MID, w: 10, h: 20, door: 'closed', say: 'This is the eastern gate of Har Habayis. Six Leviim guard the east every day.', src: 'rishon-guards' }], { src: 'rishon-mount' });
  p.wall('z', mx0 - T, mx0, mz0 - T, mz1 + T, 0, 38, [{ c: MID, w: 10, h: 20, door: 'closed', say: 'This is Shaar Shalleches, on the west, where the road comes up.', src: 'rishon-guards' }]);
  p.wall('x', mz1, mz1 + T, mx0, mx1, 0, 38, [{ c: -60, w: 10, h: 20, door: 'open' }, { c: 10, w: 10, h: 20, door: 'open' }]);
  p.wall('x', mz0 - T, mz0, mx0, mx1, 0, 38, [{ c: -60, w: 10, h: 20, door: 'closed', say: 'This is the northern gate of Har Habayis. Four Leviim guard the north every day.', src: 'rishon-guards' }]);
  for (const [x0, x1] of [[mx1 + T, mx1 + T + 24], [mx0 - T - 24, mx0 - T]]) { p.box('pave', x0, x1, -1, 0, MID - 16, MID + 16, { walk: 1 }); p.box('stone', x0, x1, -14, -1, MID - 16, MID + 16); const e = x0 > 0 ? x1 : x0; for (const r of [{ x0: e - .5, x1: e + .5, z0: MID - 16, z1: MID + 16 }, { x0, x1, z0: MID - 16.5, z1: MID - 15.5 }, { x0, x1, z0: MID + 15.5, z1: MID + 16.5 }]) p.guard(r); }
  p.guard({ x0: -110, x1: 60, z0: mz1 + 69, z1: mz1 + 70 }); p.guard({ x0: -111, x1: -110, z0: mz1, z1: mz1 + 70 }); p.guard({ x0: 60, x1: 61, z0: mz1, z1: mz1 + 70 });
  // The roof on columns follows the shared setting, as in Bayis Sheini. GUESS that Bayis Rishon had it too.
  const H = prefs.roof === 'all' ? 20 : 18, in0 = W - 32, in1 = 171, inN = -34, inS = S + 34;
  if (prefs.roof === 'all') {
    for (let k = 1; k < 12; k++) {
      const d = 21 * k - 9, xs = [mx0 + d, mx1 - d], zs = [mz0 + d, mz1 - d], clear = (x, z) => (x < in0 || x > in1 || z < inN || z > inS) && !(Math.abs(x + 60) < 7 || Math.abs(x - 10) < 7 || Math.abs(z - MID) < 9);
      if (xs[0] >= xs[1] || zs[0] >= zs[1]) break;
      const nx = Math.round((xs[1] - xs[0]) / 21), nz = Math.round((zs[1] - zs[0]) / 21);
      for (let i = 0; i <= nx; i++) for (const z of zs) { const x = xs[0] + (xs[1] - xs[0]) * i / nx; if (clear(x, z)) p.column('lime', x, z, 0, H, 1.15); }
      for (let i = 1; i < nz; i++) for (const x of xs) { const z = zs[0] + (zs[1] - zs[0]) * i / nz; if (clear(x, z)) p.column('lime', x, z, 0, H, 1.15); }
    }
    for (const [a, b, c, d] of [[mx0, mx1, mz0, inN], [mx0, mx1, inS, mz1], [mx0, in0, inN, inS], [in1, mx1, inN, inS]]) { p.box('ceiling', a, b, H, H + 1, c, d, { over: 1 }); p.box('lime', a, b, H + 1, H + 1.8, c, d); }
    for (const [a, b, c, d] of [[in0 - 1, in1 + 1, inN - 1, inN], [in0 - 1, in1 + 1, inS, inS + 1], [in0 - 1, in0, inN, inS], [in1, in1 + 1, inN, inS]]) p.box('lime', a, b, H - 1.4, H + 2.4, c, d);
  } else {
    const D = 22;
    for (const inset of [D, D / 2]) {
      for (let x = mx0 + inset; x <= mx1 - inset + .1; x += 10.6) { if (Math.abs(x + 60) > 6 && Math.abs(x - 10) > 6) p.column('lime', x, mz1 - inset, 0, H, 1.15); if (Math.abs(x + 60) > 6) p.column('lime', x, mz0 + inset, 0, H, 1.15); }
      for (let z = mz0 + inset + 10.6; z < mz1 - inset - 5; z += 10.6) if (Math.abs(z - MID) > 6) { p.column('lime', mx0 + inset, z, 0, H, 1.15); p.column('lime', mx1 - inset, z, 0, H, 1.15); }
    }
    for (const [y, m, o] of [[H, 'lime', 0], [H + 1.6, 'cedar', .8]]) {
      const y1 = y + (o ? .7 : 1.6), d = D + 1.4 + o;
      p.box(m, mx0, mx1, y, y1, mz1 - d, mz1, { over: 1 }); p.box(m, mx0, mx1, y, y1, mz0, mz0 + d, { over: 1 });
      p.box(m, mx0, mx0 + d, y, y1, mz0 + d, mz1 - d, { over: 1 }); p.box(m, mx1 - d, mx1, y, y1, mz0 + d, mz1 - d, { over: 1 });
    }
  }

  // ---- Soreg and Cheil. GUESS: as in Middos 2:3, whole, since the breaches were made much later ----
  const GN = -60;                                            // the northern and southern gates of the Azarah
  const sr = { x0: W - 28, x1: 165, z0: -28, z1: S + 28 };
  p.lattice(sr, 10 / 6, [{ side: 'e', c: MID, w: 16 }, { side: 'n', c: GN, w: 16 }, { side: 's', c: GN, w: 16 }], {});
  if (prefs.cheil === 'wall') {
    const a = { ...sr, x0: sr.x0 + 2, x1: sr.x1 - 3.5, z0: sr.z0 + 2, z1: sr.z1 - 2 };
    p.wall('z', a.x1 - 1.5, a.x1, a.z0, a.z1, 0, 10, [{ c: MID, w: 14, h: 10 }], { plain: 1 });
    p.wall('z', a.x0, a.x0 + 1.5, a.z0, a.z1, 0, 10, [], { plain: 1 });
    p.wall('x', a.z0, a.z0 + 1.5, a.x0 + 1.5, a.x1 - 1.5, 0, 10, [{ c: GN, w: 14, h: 10 }], { plain: 1 });
    p.wall('x', a.z1 - 1.5, a.z1, a.x0 + 1.5, a.x1 - 1.5, 0, 10, [{ c: GN, w: 14, h: 10 }], { plain: 1 });
  } else {
    p.box('marble', 151, 161, 0, .08, -18, S + 18); p.box('marble', W - 24, 151, 0, .08, -27, -18); p.box('marble', W - 24, 151, 0, .08, S + 18, S + 27);
  }

  // The walls of the courts: three rows of hewn stone and a row of cedar beams (Melachim I 6:36). GUESS: three such sets, 27 amos in all.
  const WH = 27, course = (axis, a0, a1, b0, b1, y0) => { for (let k = 0; k < 3; k++) { const y = y0 + k * 9 + 6.75; axis === 'z' ? p.box('cedar', a0 - .14, a1 + .14, y, y + 2.25, b0, b1) : p.box('cedar', b0, b1, y, y + 2.25, a0 - .14, a1 + .14); } };

  // ---- Twelve steps and the outer court. Rashi (Melachim I 6:36) speaks of an Ezras Nashim. GUESS: its size, from Middos 2:5, without the chambers and the balcony of Bayis Sheini ----
  for (let i = 1; i <= 12; i++) p.box('marble', 145, 151.5 - i * .5, (i - 1) * .5, i * .5, -T, S + T, { walk: 1, noBottom: 1 });
  p.box('pave', T, 145, EN - 1, EN, -T, S + T, { walk: 1, src: 'rishon-courts' });
  p.box('stone', T, 145, 0, EN - 1, -T, S + T, { noTop: 1 });
  p.wall('z', 140, 145, -T, S + T, EN, EN + WH, [{ c: MID, w: 10, h: 20, door: 'open', mat: 'bronze' }], { plain: 1, src: 'rishon-wall' }); course('z', 140, 145, -T, S + T, EN);
  p.wall('x', -T, 0, T, 140, EN, EN + WH, [], { plain: 1 }); course('x', -T, 0, T, 140, EN);
  p.wall('x', S, S + T, T, 140, EN, EN + WH, [], { plain: 1 }); course('x', S, S + T, T, 140, EN);

  // ---- Fifteen steps and the inner court (Melachim I 6:36; Divrei Hayamim II 4:9) ----
  for (let i = 1; i <= 15; i++) p.half('marble', T, MID, 6 + (15 - i) * .5, EN + (i - 1) * .5, EN + i * .5);
  p.box('stone', W - T, T, 0, EY - 1, -T, S + T, { noTop: 1 });
  p.box('court', W - T, T, EY - 1, EY, -T, S + T, { walk: 1, src: 'rishon-courts' });
  const top = EY + WH;
  p.wall('z', 0, T, -T, S + T, EY, top, [{ c: MID, w: 10, h: 20, door: 'open', mat: 'bronze' }], { plain: 1, src: 'rishon-eastgate' }); course('z', 0, T, -T, S + T, EY);
  p.wall('z', W - T, W, -T, S + T, EY, top, [], { plain: 1 }); course('z', W - T, W, -T, S + T, EY);
  const gz = { x: -24, door: -24 };                           // GUESS: a chamber for the goral, carried over from Bayis Sheini so that the goral can be played
  p.wall('x', -T, 0, W, 0, EY, top, [{ c: GN, w: 10, h: 20, y: EK, door: 'closed', mat: 'bronze', say: 'This is the northern gate of the inner court. It leads out to the Cheil.', src: 'rishon-gates' }, { c: gz.door, w: 5, h: 9, y: EK, door: 'open', mat: 'cedar' }], { plain: 1, src: 'rishon-wall' }); course('x', -T, 0, W, 0, EY);
  p.wall('x', S, S + T, W, 0, EY, top, [{ c: GN, w: 10, h: 20, y: EK, door: 'closed', mat: 'bronze', say: 'This is the southern gate of the inner court. It leads out to the Cheil.', src: 'rishon-gates' }], { plain: 1 }); course('x', S, S + T, W, 0, EY);
  p.stairs('stone', GN - 7, GN + 7, -T, -T - 12, 0, EK); p.stairs('stone', GN - 7, GN + 7, S + T, S + T + 12, 0, EK);
  { // the chamber of the goral, on the north
    const x0 = gz.x - 9.5, x1 = gz.x + 9.5, Z = d => -T - d, B = (m, x, X, y, Y, d, D, k) => p.box(m, x, X, y, Y, Math.min(Z(d), Z(D)), Math.max(Z(d), Z(D)), k);
    B('stone', x0 - 1.5, x1 + 1.5, 0, EK - .5, 0, 19.5); B('court', x0, x1, EK - .5, EK, -.2, 18, { walk: 1, src: 'rishon-goral' });
    B('stone', x0 - 1.5, x0, EK - .5, EK + 15, 0, 19.5, { solid: 1 }); B('stone', x1, x1 + 1.5, EK - .5, EK + 15, 0, 19.5, { solid: 1 });
    B('stone', x0, x1, EK - .5, EK + 6, 18, 19.5, { solid: 1 }); B('stone', x0, x1, EK + 11, EK + 15, 18, 19.5); for (let i = 0; i <= 4; i++) B('stone', Math.max(x0, x0 + i * 4.75 - 1.4), Math.min(x1, x0 + i * 4.75 + 1.4), EK + 6, EK + 11, 18, 19.5);
    B('ceiling', x0 - 1.5, x1 + 1.5, EK + 15, EK + 15.6, 0, 19.5, { over: 1 }); B('lime', x0 - 2.2, x1 + 2.2, EK + 15.6, EK + 16.6, 0, 20.2);
    B('marble', x0, x0 + 1.6, EK, EK + 1.4, 1, 17, { solid: 1 });
    p.gazis = { x: gz.x + 1.6, z: Z(9.4), y: EK, o: -1, elder: { x: x0 + 1.2, z: Z(9) } }; p.spots.gazis = { x: p.gazis.x, z: p.gazis.z, r: 4, y: EK }; p.spots.gazisDoor = { x: gz.door, z: 3, r: 3, y: EK };
    p.zones.push({ id: 'gazis', name: 'Chamber of the goral', x0: x0 - 1, x1: x1 + 1, z0: Z(18), z1: Z(-.2), src: ['rishon-goral'], needs: 'never', say: 'The kohanim gather in here for the goral.', saySrc: 'rishon-goral' });
  }
  // The chamber of Gemaryahu ben Shafan, in the upper court by the entrance of the new gate (Yirmiyahu 36:10). GUESS: its exact place and size.
  p.box('stone', -20, -3, EY, EY + 14, S - 12, S, { solid: 1, src: 'rishon-gemaryahu' }); p.box('cedar', -20.6, -2.4, EY + 14, EY + 15, S - 12.6, S); p.box('cedar', -13.5, -9.5, EY, EY + 7, S - 12.25, S - 12); p.label('Lishkas Gemaryahu', -11.5, EY + 10.5, S - 12.2, -1);

  // ---- Ezras Yisrael to Ezras Kohanim: the shared setting ----
  if (prefs.step === 'reby') {
    p.box('marble', W, -11, EY, EY + 1, N, S, { walk: 1 }); p.box('marble', W, -13, EY + 1, EY + 1.5, N, S, { walk: 1 }); p.box('marble', W, -14, EY + 1.5, EY + 2, N, S, { walk: 1 });
    p.box('court', W, -15, EY + 2, EK, N, S, { walk: 1, src: 'rishon-courts' });
  } else p.box('redstone', -11.25, -10.75, EY, EY + .04, N, S);

  // ---- Mizbeach: 28 by 28 at the base and 20 by 20 at the fire (Middos 3:1, Rabbi Yosei; Divrei Hayamim II 4:1) ----
  // Bayis Sheini added 4 amos on the south and 4 on the west, so this one is its north-east part: x -50..-22.
  const ax0 = -50, ax1 = -22, AS = AZ + 28, cx = -36, A = 'plaster', q = prefs.size === 'rambam' ? 5 / 6 : 1, sv = q + 5, hearth = sv + 3;
  p.box(A, ax0, ax1, EK, EK + q, AZ, AZ + q, { solid: 1, walk: 1, src: 'rishon-altar' }); p.box(A, ax0, ax0 + q, EK, EK + q, AZ + q, AS, { solid: 1, walk: 1 });
  p.box(A, ax0 + q, ax1 - q, EK, EK + sv, AZ + q, AS - q, { solid: 1, walk: 1 });
  p.box(A, ax0 + 2 * q, ax1 - 2 * q, EK + sv, EK + hearth, AZ + 2 * q, AS - 2 * q, { solid: 1, walk: 1 }); p.guard({ x0: cx + .6, x1: cx + 9.4, z0: AZ + 9.6, z1: AZ + 18.4, y0: EK + hearth, y1: EK + hearth + 4, fire: 1 });
  // The wine ran down the side to a pit in the floor next to the south-west corner: the holes through the Mizbeach came only with Bayis Sheini (Zevachim 61b).
  p.drain = { holes: [[ax0 - .55, AS + .35], [ax0 - .55, AS + 1.05]], y: EK, floor: EK, slab: [ax0 - 1.9, AS + .7] };
  p.fires = [{ x: ax0 + 2 * q + 3.4, y: EK + hearth, z: AS - 7 - 2 * q }, { x: ax0 + 2 * q + 5, y: EK + hearth, z: AZ + 6 }]; for (const f of p.fires) p.guard({ x0: f.x - 1.6, x1: f.x + 1.6, z0: f.z - 1.6, z1: f.z + 1.6, y0: f.y, y1: f.y + 3, fire: 1 });
  const line = EK + (q === 1 ? 5 : sv - 1);
  p.box('red', ax0 + q - .07, ax1 - q + .07, line - .1, line + .1, AZ + q - .07, AS - q + .07);
  for (const x of [ax0 + 2 * q, ax1 - 2 * q - 1]) for (const z of [AZ + 2 * q, AS - 1 - 2 * q]) p.box(A, x, x + 1, EK + hearth, EK + hearth + q, z, z + 1);
  p.ramp(A, cx - 8, cx + 8, AS + 30, AS - 2 * q, EK, EK + hearth, { src: 'rishon-altar' });      // GUESS: the ramp of Middos 3:3
  for (const x of [cx + 8, cx - 9.4]) p.box(A, x, x + 1.4, EK, EK + sv, AS - q, AS - 2 * q + 11.5, { solid: 1, src: 'smallramp' }); // to the sovev on the east, and back on the west
  p.fire(cx + 5, EK + hearth, AZ + 14);
  // Eight tables north of it (Yechezkel 40:41). The rings and the low pillars of Bayis Sheini are left out: the rings were made by Yochanan Kohen Gadol.
  const tz = Math.max(AZ - 36, 4.4);
  for (let i = 0; i < 8; i++) { const x = ax0 + 2 + i * 3.4; if (tz < 12 && Math.abs(x - gz.door) < 4.6) continue; p.box('marble', x - 1.2, x + 1.2, EK + 1.3, EK + 1.7, tz - .8, tz + .8, { solid: 1 }); p.box('marble', x - .9, x - .5, EK, EK + 1.3, tz - .4, tz + .4); p.box('marble', x + .5, x + .9, EK, EK + 1.3, tz - .4, tz + .4); }
  // GUESS: the two tables west of the ramp are those of Bayis Sheini (Shekalim 6:4), kept so that what a kohen uses is taken from a real place
  for (const [m, z] of [['marble', AS + 9], ['silver', AS + 14.5]]) { p.box(m, cx - 13, cx - 10.6, EK + 1.35, EK + 1.7, z - 1.6, z + 1.6, { solid: 1 }); for (const d of [-1.3, 1.3]) p.box(m, cx - 12.7, cx - 10.9, EK, EK + 1.35, z + d - .2, z + d + .2); }

  // ---- The copper vessels of the court (Melachim I 7:23-39). All of them are drawn in decorate.js ----
  const KX = -64, KZ = 94;                                    // the kiyor of Moshe, between the Ulam and the Mizbeach, drawn to the south
  const yam = yamNorth ? { x: -70, z: 22 } : { x: -70, z: 113 };
  const mech = []; for (let i = 0; i < 5; i++) for (const z of [35, 100]) mech.push({ x: -84 - i * 8, y: EK, z });
  p.guard({ x0: KX - 1.3, x1: KX + 1.3, z0: KZ - 1.3, z1: KZ + 1.3, y0: EK, y1: EK + 4 });
  p.guard({ x0: yam.x - 6.4, x1: yam.x + 6.4, z0: yam.z - 6.4, z1: yam.z + 6.4, y0: EK, y1: EK + 9 });
  for (const m of mech) p.guard({ x0: m.x - 2.2, x1: m.x + 2.2, z0: m.z - 2.2, z1: m.z + 2.2, y0: EK, y1: EK + 7 });

  // ---- Twelve steps, the Ulam and the Bayis ----
  // Inside: Ulam 10 deep and 20 wide, and a Bayis of 60: Heichal 40 and Dvir 20, with the wall of one amah between them inside the 60 (Melachim I 6:2-3, 6:16-20; Rambam, Beis HaBechirah 4:2).
  // Which side lost the amah is the very doubt of Bayis Sheini. It is taken from the Dvir here, which is not drawn. The setting rishonWall adds the amah instead (Yoma 52a).
  // GUESS: walls of 5 and 6 amos, as in Middos 4:7. Around the Heichal and the Dvir, on three sides, is the yatzia, three floors of 5 amos.
  const tread = prefs.treads === 'rambam' ? Array(12).fill(.5) : [1, 1, 3, 1, 1, 3, 1, 1, 3, 1, 1, 4]; let sx = -76 + tread.reduce((a, b) => a + b);
  tread.forEach((d, i) => { p.box('marble', -76, sx, EK + i * .5, EK + (i + 1) * .5, MID - 15, MID + 15, { walk: 1, noBottom: 1 }); sx -= d; });
  const F = 'lime', h0 = MID - 10, h1 = MID + 10, u0 = MID - 15, u1 = MID + 15, c0 = MID - 16, c1 = MID + 16, y0 = MID - 26, y1 = MID + 26;
  const xU = -81, xH = -91, xI = -97, xD = -137, xB = prefs.rishonWall === 'beside' ? -158 : -157, xC = xB - 6, xY = xC - 10;     // Ulam inside, Heichal wall, Heichal inside, Dvir wall, Dvir end, back wall, back of the yatzia
  const ceil = UL + 30, roofU = UL + 120, roofH = tall ? roofU : UL + 33, openH = 30, openW = 14;
  p.box('marble', xH - 1, -76, EK, UL, u0, u1, { walk: 1, solid: 1 }); p.box('marble', xY, xH, EK, UL, y0, y1, { solid: 1, walk: 1 });
  p.wall('z', xU, -76, u0, u1, UL, roofU, [{ c: MID, w: openW, h: openH }], { mat: F, plain: 1, src: 'rishon-ulam' });
  p.box(F, xH, xU, UL, roofU, u0, h0, { solid: 1 }); p.box(F, xH, xU, UL, roofU, h1, u1, { solid: 1 }); p.box(F, xH, xU, roofU - 2, roofU, h0, h1, { solid: 1 });
  p.box('goldwall', xH, xU, roofU - 2.4, roofU - 2, h0, h1, { over: 1 }); p.box('goldwall', xH, xU, UL, roofU - 2.4, h0, h0 + .15); p.box('goldwall', xH, xU, UL, roofU - 2.4, h1 - .15, h1); p.box('goldwall', xU - .15, xU, UL + openH, roofU - 2.4, h0, h1); p.box('goldwall', xU - .15, xU, UL, UL + openH, h0, MID - openW / 2); p.box('goldwall', xU - .15, xU, UL, UL + openH, MID + openW / 2, h1); // gold inside the Ulam (Divrei Hayamim II 3:4)
  p.wall('z', xI, xH, c0, c1, UL, roofH, [{ c: MID, w: 10, h: 20, door: 'open', y: UL }], { mat: F, plain: 1, src: 'rishon-doors' });
  if (roofH < roofU) p.box(F, xH - 1, xH, roofH, roofU, u0, u1, { solid: 1 });
  // The Heichal: all cedar overlaid with gold, and a floor of cypress overlaid with gold (Melachim I 6:15-22, 6:30)
  p.box(F, xC, xI, UL, roofH, c0, h0, { solid: 1, src: 'rishon-house' }); p.box(F, xC, xI, UL, roofH, h1, c1, { solid: 1 }); p.box(F, xC, xI, ceil, roofH, h0, h1, { solid: 1 }); p.box(F, xC, xB, UL, ceil, h0, h1, { solid: 1 });
  // The Dvir, behind a wall of one amah (Rambam, Beis HaBechirah 4:2): 20 by 20 and 20 high (Melachim I 6:20), all gold. GUESS: a doorway of 8 by 14 for its doors of olive wood (6:31).
  const dW = xD - 1, dTop = UL + 20, dw = 8, dh = 14;
  p.wall('z', dW, xD, h0, h1, UL, ceil, [{ c: MID, w: dw, h: dh }], { mat: 'goldwall', plain: 1, src: 'rishon-dvir' });
  for (const s of [-1, 1]) p.box('gold', xD, xD + .14, UL, UL + dh, MID + s * (dw / 2 + .1), MID + s * (dw / 2 + 3.9));      // the two doors, open against the wall
  p.box('gold', dW - .1, xD + .2, UL + dh, UL + dh + .5, MID - dw / 2 - .4, MID + dw / 2 + .4);
  p.box(F, xB, dW, dTop, ceil, h0, h1, { solid: 1 }); p.box('goldwall', xB, dW, dTop - .3, dTop, h0, h1, { over: 1 }); p.box('goldwall', xB, dW, UL, UL + .04, h0, h1, { walk: 1, src: 'rishon-dvir' });
  p.box('goldwall', xB, dW, UL, dTop, h0, h0 + .15); p.box('goldwall', xB, dW, UL, dTop, h1 - .15, h1); p.box('goldwall', xB, xB + .15, UL, dTop, h0, h1);
  for (const y of [0, 2.4, 18.2]) for (const [z, Z] of [[h0 + .15, h0 + .4], [h1 - .4, h1 - .15]]) p.box('gold', xB, dW, UL + y, UL + y + .6, z, Z);
  // The Aron is in the west, on the stone (Rambam 4:1), under the inner wings of the two keruvim that Shlomo made (Melachim I 6:23-28, 8:6-7). Its poles reach the paroches (8:8; Yoma 54a).
  const aron = { x: xB + 4.5, y: UL, z: MID, poles: dW - .2 - (xB + 4.5) };
  p.guard({ x0: aron.x - .85, x1: aron.x + .85, z0: MID - 1.35, z1: MID + 1.35, y0: UL, y1: UL + 4 }); for (const s of [-1, 1]) p.guard({ x0: aron.x - .9, x1: aron.x + .9, z0: MID + s * 5 - .9, z1: MID + s * 5 + .9, y0: UL, y1: UL + 10 });
  p.zones.push({ id: 'kodesh', name: 'Kodesh Hakodashim', x0: xB, x1: xD, z0: h0, z1: h1, src: ['rishon-dvir', 'rishon-aron', 'rishon-keruvim', 'rishon-length'], needs: 'kodesh', say: 'Only the Kohen Gadol goes in here, on Yom Kippur, for the avodah.', saySrc: 'rishon-dvir' });
  for (const [z, Z, w] of [[h0, h0 + .15, h0 + .4], [h1 - .15, h1, h1 - .4]]) { p.box('goldwall', xD, xI, UL, ceil, z, Z); for (let i = 0; i <= 5; i++) p.box('gold', xI - i * 8 - .45, xI - i * 8 + .45, UL, ceil, Math.min(z, w), Math.max(Z, w)); for (const y of [0, 2.4, 15, 28.6]) p.box('gold', xD, xI, UL + y, UL + y + .6, Math.min(z, w), Math.max(Z, w)); }
  p.box('goldwall', xI - .15, xI, UL, ceil, h0, MID - 5); p.box('goldwall', xI - .15, xI, UL, ceil, MID + 5, h1); p.box('goldwall', xI - .15, xI, UL + 20, ceil, MID - 5, MID + 5); p.box('goldwall', xD, xI, ceil - .4, ceil, h0, h1, { over: 1 });
  p.box('goldwall', xD, xI, UL, UL + .04, h0, h1, { walk: 1, src: 'rishon-house' });
  p.extra('drape', xD + .35, UL, MID, { w: dw, h: dh });                                   // the one paroches (Divrei Hayamim II 3:14; Rambam 4:2)
  // The vessels stand in the inner half (Menachos 98b). Shlomo's ten tables are in two rows in the north, and Moshe's is west of them, between the rows (Menachos 99a). The menoros are the same in the south.
  const moshe = { x: -132, tz: h0 + 4.75, mz: h1 - 4.75 }, bare = [];
  p.extra('shulchan', moshe.x, UL, moshe.tz); p.guard({ x0: moshe.x - 1, x1: moshe.x + 1, z0: moshe.tz - .5, z1: moshe.tz + .5, y0: UL, y1: UL + 3 });
  p.extra('menorah', moshe.x, UL, moshe.mz); p.guard({ x0: moshe.x - .6, x1: moshe.x + .6, z0: moshe.mz - .6, z1: moshe.mz + .6, y0: UL, y1: UL + 4 });
  p.lamps = Array.from({ length: 7 }, (_, i) => ({ x: moshe.x, y: UL + 3.02, z: moshe.mz + (i - 3) * .42 }));
  for (let i = 0; i < 5; i++) for (const d of [3, 6.5]) {
    const x = -118.6 - i * 2.2;
    if (allLit) p.extra('shulchan', x, UL, h0 + d); else bare.push({ x, y: UL, z: h0 + d }); p.guard({ x0: x - 1, x1: x + 1, z0: h0 + d - .5, z1: h0 + d + .5, y0: UL, y1: UL + 3 });
    p.extra('menorah', x, UL, h1 - d); p.guard({ x0: x - .5, x1: x + .5, z0: h1 - d - .6, z1: h1 - d + .6, y0: UL, y1: UL + 4 });
    if (allLit) for (let k = 0; k < 7; k++) p.lamps.push({ x, y: UL + 3.02, z: h1 - d + (k - 3) * .42 });
  }
  p.extra('goldaltar', -114.5, UL, MID); p.guard({ x0: -115, x1: -114, z0: MID - .5, z1: MID + .5, y0: UL, y1: UL + 2 });
  p.glow = [{ zone: 'kodesh', x: xB + 9, y: UL + 9, z: MID, color: '#ffc88a', power: 40, dark: .66 }, { zone: 'heichal', x: -122, y: UL + 12, z: MID, color: '#ffb866', power: allLit ? 150 : 100, dark: .6 }];
  // The yatzia: 5, 6 and 7 amos wide inside as the wall steps back, each floor 5 high (Melachim I 6:5-10). Its door is on the south (6:8). Not entered.
  const yt = UL + 16;
  p.box(F, xY, xH, UL, yt, y0, c0, { solid: 1, src: 'rishon-yatzia' }); p.box(F, xY, xH, UL, yt, c1, y1, { solid: 1 }); p.box(F, xY, xC, UL, yt, c0, c1, { solid: 1 });
  for (const [a, b, c, d] of [[xY - .4, xH + .4, y0 - .4, c0], [xY - .4, xH + .4, c1, y1 + .4], [xY - .4, xC, c0, c1]]) p.box('cedar', a, b, yt, yt + .7, c, d);
  for (const y of [5, 10]) { p.box('cedar', xY - .12, xH + .12, UL + y - .2, UL + y + .2, y0 - .12, y0); p.box('cedar', xY - .12, xH + .12, UL + y - .2, UL + y + .2, y1, y1 + .12); p.box('cedar', xY - .12, xY, UL + y - .2, UL + y + .2, y0, y1); }
  p.box('cedar', xH - 9, xH - 6, UL, UL + 4.4, y1, y1 + .2); p.box('marble', xH - 10.5, xH - 4.5, EK, UL, y1, y1 + 3, { solid: 1 }); p.stairs('stone', xH - 9.5, xH - 5.5, y1 + 3, y1 + 9, EK, UL);
  // Windows above the yatzia (Melachim I 6:4)
  const ww = prefs.rishonWindows === 'targum' ? .7 : 2.6;
  for (let x = xI - 6; x > xC + 4; x -= 8) for (const z of [c0 - .3, c1]) p.box('dark', x - ww / 2, x + ww / 2, UL + 19, UL + 26, z, z + .3, { src: 'rishon-windows' });
  if (tall) for (let y = UL + 44; y < UL + 105; y += 22) for (let x = xI - 6; x > xC + 4; x -= 8) for (const z of [c0 - .3, c1]) p.box('dark', x - 1, x + 1, y, y + 5, z, z + .3); // GUESS: windows of the upper floors. The floors themselves: Divrei Hayamim II 3:9
  // Roofs, each with a parapet and a band of gold
  const roofs = tall ? [[xC, -76, c0, c1, roofU]] : [[xH - 1, -76, u0, u1, roofU], [xC, xH - 1, c0, c1, roofH]];
  if (tall) { p.box(F, xH, -76, UL + openH + 6, roofU, c0, u0, { solid: 1 }); p.box(F, xH, -76, UL + openH + 6, roofU, u1, c1, { solid: 1 }); p.box(F, xH, -76, UL, UL + openH + 6, c0, u0, { solid: 1 }); p.box(F, xH, -76, UL, UL + openH + 6, u1, c1, { solid: 1 }); }
  for (const [a, b, c, d, y] of roofs) { p.box(F, a - .5, b + .5, y, y + 3, c - .5, d + .5); p.box('gold', a - .8, b + .8, y - .6, y, c - .8, d + .8); }
  p.box('gold', xC - .2, (tall ? -76 : xH) + .2, ceil - .3, ceil + .3, c0 - .2, c1 + .2);
  // Yachin on the right, the south, and Boaz on the left, the north (Melachim I 7:21)
  const px = front ? -73.6 : -86, pz = front ? 11.5 : 6.4, py = UL;
  if (front) for (const s of [-1, 1]) p.box('marble', -76, -71.2, EK, UL, MID + s * pz - 2.6, MID + s * pz + 2.6, { solid: 1, walk: 1 });
  const pillars = [{ x: px, y: py, z: MID + pz, name: 'Yachin' }, { x: px, y: py, z: MID - pz, name: 'Boaz' }];
  for (const c of pillars) p.guard({ x0: c.x - 1.9, x1: c.x + 1.9, z0: c.z - 1.9, z1: c.z + 1.9, y0: UL, y1: UL + 24, round: { x: c.x, z: c.z, r: 1.95 } });
  p.rishon = { dvir: { aron, y: UL, n: h0, s: h1 }, yam: { ...yam, y: EK }, mechonos: mech, kiyor: { x: KX, y: EK, z: KZ }, pillars, tables: bare };

  // ---- Places that missions use. The names are those of Bayis Sheini, so its missions for a kohen can be played here. ----
  // Left out on purpose: the seals and their officers, the repaired breaches of the soreg and the rings, which all belong to Bayis Sheini.
  Object.assign(p.spots, {
    start: { x: -25, z: mz1 + 56, yaw: 0 }, chuldahEast: { x: 10, z: mz1 - 1, r: 7 }, chuldahWest: { x: -60, z: mz1 - 1, r: 7 }, chuldahMid: { x: -25, z: mz1 + 4, y: 12 },
    helper: { x: 156.5, z: 62, r: 3 }, bench: { x: -19, z: 426.5, r: 3, any: 1 }, basin: { x: -5, z: 416.5, r: 3, any: 1 }, courtYisrael: { x: -5, z: MID, r: 5.2, y: EY, hw: 60 },
    lamb: { x: cx, z: AZ - 14, y: EK }, lambSide: { x: cx + 1.8, z: AZ - 14, r: 1.9, y: EK }, nikanorOut: { x: 11, z: MID, r: 7, y: EY }, westSide: { x: -250, z: 60, r: 40 },
    kohenStart: { x: -57, z: 104, yaw: .5 }, kiyor: { x: KX + 3.2, z: KZ, r: 2.4 }, meet: { x: -7.6, z: MID + 9, r: 2.6, y: EY }, owner: { x: -4.6, z: MID + 9 }, kohenSide: { x: cx - 1.5, z: AZ - 10.6, r: 2.4, y: EK }, neCorner: { x: ax1 + 2.2, z: AZ - 2.2, r: 2.4, y: EK }, swCorner: { x: ax0 - 2.2, z: AS + 2.2, r: 2.4, y: EK }, rampFoot: { x: cx, z: AS + 32.5, r: 3, y: EK }, yesod: { x: ax0 + .7, z: AS + 2.4, r: 2.4, y: EK }, pan: { x: cx - 11.4, z: AS + 2.2, r: 2, y: EK }, deshen: { x: cx + 10.8, z: AS + 20, r: 2.2, y: EK }, tamidRing: { x: cx - 10, z: AZ - 15.8, r: 2.4, y: EK }, tamidEast: { x: cx - 10 + 2.6, z: AZ - 17.4, r: 2.4, y: EK }, tamidCatch: { x: cx - 10 - 1.6, z: AZ - 17, r: 2.4, y: EK }, limbs: { x: ax0 + 8.8, z: tz + 2.6, r: 2.6, y: EK }, rampTable: { x: cx - 14.9, z: AS + 14.5, r: 2, y: EK }, rampLow: { x: cx - 4, z: AS + 20, r: 2.4 }, rampFire: { x: cx, z: AS + 32.5, r: 3, y: EK },
    innerAltar: { x: -112.4, z: MID, r: 1.8, y: UL }, menorah: { x: moshe.x + 2.1, z: moshe.mz, r: 1.7 }, tamidLamb: { x: cx - 10, z: AZ - 18.2, y: EK }, bowing: { x: -107, z: MID, r: 2.6, y: UL }, heichalOut: { x: -86, z: MID, r: 4, y: UL }, tenufah: { x: ax1 + 4.6, z: AZ + 14, r: 2.4, y: EK }, fireSide: { x: cx + 5, z: AZ + 21.5, r: 2.4, y: EK + hearth }, limbTable: { x: cx - 14.9, z: AS + 9, r: 2, y: EK }, wineTable: { x: cx - 14.9, z: AS + 13.6, r: 2, y: EK }, wineCorner: { x: ax0 + 2 * q + 1.1, z: AS - 2.9 - 2 * q, r: 1.8, y: EK + hearth },
    altarFire: { x: cx + 5, y: EK + hearth, z: AZ + 14 },
  });
  p.aims = { pan: { x: cx - 11, y: EK + .3, z: AS }, deshen: { x: cx + 8.7, y: EK, z: AS + 20 }, tamid: { x: cx - 10, y: EK + 1.6, z: AZ - 17.8 }, tamidNeck: { x: cx - 10, y: EK + .6, z: AZ - 17 }, limbs: { x: ax0 + 8.8, y: EK + 1.75, z: tz }, rampTable: { x: cx - 11.8, y: EK + 1.72, z: AS + 14.5 }, rampLow: { x: cx - 5.6, y: EK + hearth * 11 / (30 + 2 * q), z: AS + 19, close: 6 }, innerAltar: { x: -114.5, y: UL + 2.05, z: MID, close: 6 }, menorah: { x: moshe.x, y: UL + 3, z: moshe.mz, from: 2.1, close: 5 }, menorah5: { x: moshe.x, y: UL + 3, z: moshe.mz, from: 2.1, close: 5, lamps: p.lamps.slice(0, 5) }, menorah2: { x: moshe.x, y: UL + 3, z: moshe.mz, from: 2.1, close: 5, lamps: p.lamps.slice(5, 7) }, west: { x: xD, y: UL + 3, z: MID },
    kiyor: { x: KX + 1.45, y: EK + 2.25, z: KZ, from: 1.75, single: 1, close: 5.2 }, bench: { x: -19, y: 1.5, z: 424 }, basin: { x: -5, y: 1.2, z: 413.4 }, helper: { x: 153.5, y: EN, z: 59.5 }, owner: { x: -4.6, y: EY, z: MID + 9 }, lamb: { x: cx - 2.6, y: EK + 1.6, z: AZ - 14 },
    neCorner: { x: ax1 - q, y: EK + 3.6, z: AZ + q, sx: 1, sz: -1 }, swCorner: { x: ax0 + q, y: EK + 3.6, z: AS - q, sx: -1, sz: 1 }, yesod: { x: ax0 + q / 2, y: EK + q, z: AS - .5, ledge: [ax0 + .04, ax0 + q - .04, AS - 4, AS - .04] }, east: { x: ax1 + 7.2, y: EK, z: AZ + 14 }, fire: { x: cx + 5, y: EK + hearth + 1.6, z: AZ + 15 }, wine: { x: ax0 - .55, y: EK, z: AS + .7 }, limbTable: { x: cx - 11.8, y: EK + 1.72, z: AS + 9 }, wineTable: { x: cx - 11.8, y: EK + 1.72, z: AS + 13.6 }, bowlTable: { x: cx - 11.8, y: EK + 1.72, z: AS + 15.4 } };
  p.horn = (x, z) => { const sx = Math.sign(x - cx), sz = Math.sign(z - AZ - 14); return { x: sx > 0 ? ax1 - 2 * q : ax0 + 2 * q, y: EK + hearth + q * .55, z: sz > 0 ? AS - 2 * q : AZ + 2 * q, sx, sz }; };
  { const m = 1.5 * q, y = EK + sv, r = AS + 30, e = ax1 - m, w = ax0 + m, n = AZ + m, s = AS - m, side = AS - 2 * q + 10.5;
    p.exit = [[cx - 8.7, s, y], [cx - 8.7, side, y], [cx - 6, side, null]]; p.loop = { c: [cx + 5, AZ + 14], pts: [[cx + 11, AZ + 21], [cx + 11, AZ + 5], [cx - 3, AZ + 5], [cx - 3, AZ + 22]] };
    p.corners = [[cx + 4.5, r + 2, EK], [cx + 4.5, side, null], [cx + 7.4, side, null], [cx + 8.7, side, y], [cx + 8.7, s, y], [e, s, y, 1], [e, n, y, 1], [w, n, y, 1], [w, s, y, 1]]; }
  // Rules by place. The first match wins, so inner places come first.
  p.zones.push(
    { id: 'heichal', name: 'Heichal', x0: xY - .6, x1: xH, z0: y0, z1: y1, src: ['rishon-house', 'rishon-dvir', 'rishon-length', 'rishon-vessels', 'rishon-lit', 'rishon-yatzia', 'rishon-windows', 'rishon-height'], needs: 'heichal', say: 'Only kohanim, for their avodah, go in here.', saySrc: 'rishon-courts' },
    { id: 'ulam', name: 'Ulam', x0: xH, x1: -76, z0: c0, z1: c1, src: ['rishon-ulam', 'rishon-pillars', 'rishon-height', 'rishon-doors'], needs: 'never', say: 'Only kohanim, for their avodah, go in here.', saySrc: 'rishon-courts' },
    { id: 'kohanim', name: 'Court beside the Bayis', x0: W, x1: -76, z0: 0, z1: S, src: ['rishon-courts', 'rishon-mechonos', 'rishon-yatzia'], needs: 'never', say: 'A Yisrael stops here. He goes in only when his korban needs him.', saySrc: 'rishon-courts' },
    { id: 'between', name: 'Between the Ulam and the Mizbeach', x0: -76, x1: ax0 - .5, z0: 0, z1: S, src: ['rishon-yam', 'rishon-kiyor', 'rishon-mechonos'], needs: 'never', say: 'A Yisrael does not go between the Ulam and the Mizbeach.', saySrc: 'rishon-courts' },
    { id: 'south', name: 'South of the Mizbeach', x0: ax0 - .5, x1: -11, z0: AZ - .5, z1: S, src: ['rishon-altar', 'rishon-drain'], needs: 'never', say: 'Your korban is in the north. You have no need on this side.', saySrc: 'rishon-courts' },
    { id: 'kohanim', name: 'Chatzar HaKohanim', x0: ax0 - .5, x1: -11, z0: 0, z1: AZ - .5, src: ['rishon-courts', 'rishon-altar', 'rishon-tables'], needs: 'avodah', say: 'A Yisrael stops here. He goes in only when his korban needs him.', saySrc: 'rishon-courts' },
    { id: 'yisrael', name: 'The inner court', x0: -11, x1: T, z0: 0, z1: S, src: ['rishon-courts', 'rishon-wall', 'rishon-eastgate', 'rishon-gates', 'rishon-gemaryahu'] },
    { id: 'nashim', name: 'The outer court', x0: T, x1: 145, z0: -T, z1: S + T, src: ['rishon-courts', 'rishon-wall'] },
    { id: 'cheil', name: 'Cheil', x0: sr.x0, x1: sr.x1, z0: sr.z0, z1: sr.z1, src: ['rishon-cheil', 'rishon-gates'] },
    { id: 'har', name: 'Har Habayis', x0: mx0, x1: mx1, z0: mz0, z1: mz1 + 1, src: ['rishon-mount', 'rishon-guards'] },
    { id: 'out', name: 'Outside the eastern gate', x0: mx1, x1: mx1 + 40, z0: mz0, z1: mz1, src: ['rishon-guards'] }, { id: 'out', name: 'Outside Shaar Shalleches', x0: mx0 - 40, x1: mx0, z0: mz0, z1: mz1, src: ['rishon-guards'] },
    { id: 'out', name: 'Outside the southern gates', x0: -110, x1: 60, z0: mz1, z1: mz1 + 70, src: ['rishon-mount', 'rishon-guards'] });
  p.holy = ['kohanim', 'between', 'south', 'ulam', 'heichal', 'kodesh'];
  // People: [x, z, dress, facing in degrees from east]
  p.people.push([ax1 + 3, AZ - 9, 'kohen', 90], [cx + 5, AZ - 22, 'kohen', 20], [-55, AS + 6, 'kohen', 0], [cx + 10, AS + 26, 'kohen', 90], [cx - 4, AZ - 32, 'kohen', 270], [-20, 100, 'kohen', 180],
    [153.5, 59.5, 'levi', 320], [-5, 30, 'man', 180], [-6, 38, 'man', 180], [-4, 102, 'man', 180], [-7, 110, 'man', 180], [-5, 88, 'man', 170],
    [60, 90, 'man', 200], [64, 92, 'man', 30], [90, 60, 'woman', 190], [94, 63, 'woman', 170], [40, 80, 'man', 180], [30, 50, 'man', 180], [180, 16, 'man', 260], [184, 24, 'man', 80], [178, 130, 'woman', 120], [186, 200, 'man', 90], [120, 250, 'man', 60], [124, 253, 'woman', 240], [40, 290, 'man', 50], [-20, 330, 'man', 80], [-100, 300, 'woman', 20], [-230, 120, 'man', 270], [-236, 124, 'man', 260], [-230, -60, 'man', 180], [20, 340, 'man', 45], [-90, 220, 'man', 10], [60, 200, 'woman', 45]);
  p.box('cedar', -23, -15, 1.1, 1.5, 423, 425, { solid: 1 }); for (const x of [-22.6, -15.8]) p.box('cedar', x, x + .4, 0, 1.1, 423.2, 424.8);
  p.box('marble', -7, -3, 0, 1.2, 412, 414.4, { solid: 1 }); p.box('water', -6.6, -3.4, 1.2, 1.23, 412.4, 414);
  Object.assign(p.routes, { gate: [[10, 400]], lamb: [[172, 84], [170, MID], [160, MID]], court: [[78, 58], [44, MID], [14, MID]], semichah: [[-7.5, 64], [-7.5, AZ - 14]], stand: [[-7.5, AZ - 14]], out: [[30, MID], [150, MID], [175, MID], [175, -50], [-243, -50], [-243, 176], [-60, 176], [-60, 371]] });
  p.walkers.push([[4, 370], [4, 200], [-40, 176]], [[-66, 200], [-66, 365]], [[190, 200], [190, 60], [190, -40]], [[175, 150], [175, 178], [60, 176]], [[-243, -20], [-243, 150]], [[-200, -50], [-60, -50], [80, -50]], [[60, 260], [60, 236], [-30, 236]], [[106, 90], [60, 62], [34, 90]], [[95, 50], [125, 67], [95, 88]], [[-8, 20], [-8, 50]], [[-150, 257], [-90, 257]], [[130, 300], [40, 300]]);
  p.levels = { ground: 0, EN, EY, EK, UL, AZ };
  p.front = { x: -76, y: EK, z: MID }; p.home = { pos: [58, 66, 176], look: [-104, 62, MID] };
  return p;
}
