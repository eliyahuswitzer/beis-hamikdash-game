import { AIR } from '../cues.js';
// Bayis Sheini by Mishnah Middos, in amos. +x is east, +z is south, y is up.
// x = 0 is the east edge of the 187-amah Azarah; z = 0 is its north edge. y = 0 is the floor of Har Habayis at the east.
// layout(prefs) returns plain data. The engine draws and collides whatever is listed, so another building is another file like this.
import { Plan } from '../../engine/plan.js';

export const info = { name: 'Bayis Sheini', source: 'Mishnah Middos' };

export function layout(prefs) {
  const p = new Plan();
  const N = 0, S = 135, W = -187, MID = 67.5;                  // Middos 5:1
  const EN = 6, EY = EN + 7.5, EK = EY + (prefs.step === 'reby' ? 2.5 : 0), UL = EK + 6; // Rambam 6:1-4
  const AZ = { rambam: 60.5, yehuda: 51.5, reby: 67.5, yosei: 35.5 }[prefs.altar]; // north edge of the Mizbeach
  const T = 5;                                                 // wall thickness: a guess

  // ---- Har Habayis: 500 x 500, spaced by Tosafos Yom Tov ----
  const mx0 = W - 100, mx1 = 213, mz0 = N - 115, mz1 = S + 250, thirteen = prefs.gates === '13';
  p.bounds = { x0: mx0 - 34, x1: mx1 + 34, z0: mz0 - 8, z1: mz1 + 74 };
  p.box('pave', mx0 - T, mx1 + T, -1, 0, mz0 - T, mz1 + T, { walk: 1, src: 'mount' });
  p.box('pave', -110, 60, -1, 0, mz1 + T, mz1 + 70, { walk: 1 }); p.box('stone', -110, 60, -14, -1, mz1 + T, mz1 + 70);
  p.wall('z', mx1, mx1 + T, mz0 - T, mz1 + T, 0, 22, [{ c: MID, w: 10, h: 20, door: 'closed', say: 'This is the eastern gate. The way to Har HaZeisim begins here.', src: 'eastwall' }], { src: 'eastwall' });
  p.wall('z', mx0 - T, mx0, mz0 - T, mz1 + T, 0, 38, [{ c: MID, w: 10, h: 20, door: 'closed', say: 'This is Kiponus, the western gate. People come in and go out here.', src: 'gates' }]);
  p.wall('x', mz1, mz1 + T, mx0, mx1, 0, 38, [{ c: -60, w: 10, h: 20, door: 'open' }, { c: 10, w: 10, h: 20, door: 'open' }]);
  p.wall('x', mz0 - T, mz0, mx0, mx1, 0, 38, [{ c: -60, w: 10, h: 20, door: 'closed', gable: 1, shut: 1, say: 'It stays shut. This is Shaar Tadi, and nobody used it at all. The hinges have forgotten how.', src: 'tadiuse' }]);
  for (const [x0, x1] of [[mx1 + T, mx1 + T + 24], [mx0 - T - 24, mx0 - T]]) { p.box('pave', x0, x1, -1, 0, MID - 16, MID + 16, { walk: 1 }); p.box('stone', x0, x1, -14, -1, MID - 16, MID + 16); const e = x0 > 0 ? x1 : x0; for (const r of [{ x0: e - .5, x1: e + .5, z0: MID - 16, z1: MID + 16 }, { x0, x1, z0: MID - 16.5, z1: MID - 15.5 }, { x0, x1, z0: MID + 15.5, z1: MID + 16.5 }]) p.guard(r); } // a landing outside each
  p.guard({ x0: -110, x1: 60, z0: mz1 + 69, z1: mz1 + 70 }); p.guard({ x0: -111, x1: -110, z0: mz1, z1: mz1 + 70 }); p.guard({ x0: 60, x1: 61, z0: mz1, z1: mz1 + 70 });
  // One colonnade inside another. Gaps in the columns are left in front of the gates.
  // Roofed throughout: rings of columns, each inside the last, up to the open area inside the soreg.
  const H = prefs.roof === 'all' ? 20 : 18, in0 = W - 32, in1 = 171, inN = prefs.chambers === 'south' ? -38 : -34, inS = S + (prefs.chambers === 'south' ? 34 : 38);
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
  }
  const D = 22;
  if (prefs.roof !== 'all') for (const inset of [D, D / 2]) {
    for (let x = mx0 + inset; x <= mx1 - inset + .1; x += 10.6) {
      if (Math.abs(x + 60) > 6 && Math.abs(x - 10) > 6) p.column('lime', x, mz1 - inset, 0, H, 1.15);
      if (Math.abs(x + 60) > 6) p.column('lime', x, mz0 + inset, 0, H, 1.15);
    }
    for (let z = mz0 + inset + 10.6; z < mz1 - inset - 5; z += 10.6) if (Math.abs(z - MID) > 6) { p.column('lime', mx0 + inset, z, 0, H, 1.15); p.column('lime', mx1 - inset, z, 0, H, 1.15); }
  }
  if (prefs.roof !== 'all') for (const [y, m, o] of [[H, 'lime', 0], [H + 1.6, 'cedar', .8]]) {
    const y1 = y + (o ? .7 : 1.6), d = D + 1.4 + o;
    p.box(m, mx0, mx1, y, y1, mz1 - d, mz1, { over: 1 }); p.box(m, mx0, mx1, y, y1, mz0, mz0 + d, { over: 1 });
    p.box(m, mx0, mx0 + d, y, y1, mz0 + d, mz1 - d, { over: 1 }); p.box(m, mx1 - d, mx1, y, y1, mz0 + d, mz1 - d, { over: 1 });
  }

  // ---- Soreg and Cheil ----
  const KG = thirteen ? -60 : -75; // Shaar HaKorban
  const sr = { x0: W - 28, x1: 165, z0: -34, z1: S + (prefs.chambers === 'south' ? 28 : 34) }; // wider on the side of Lishkas HaGazis and on the north, for the steps to their outer doors
  p.lattice(sr, 10 / 6, [{ side: 'e', c: MID, w: 16 }, { side: 'n', c: KG, w: 16 }],
    { e: [20, 96, 122], n: [-150, -20, 40, 110], s: [-150, -75, 0, 90], w: [30, 110] });
  if (prefs.cheil === 'wall') {
    const a = { ...sr, x0: sr.x0 + 2, x1: sr.x1 - 3.5, z0: sr.z0 + 2, z1: sr.z1 - 2 };
    p.wall('z', a.x1 - 1.5, a.x1, a.z0, a.z1, 0, 10, [{ c: MID, w: 14, h: 10 }], { plain: 1 });
    p.wall('z', a.x0, a.x0 + 1.5, a.z0, a.z1, 0, 10, [], { plain: 1 });
    p.wall('x', a.z0, a.z0 + 1.5, a.x0 + 1.5, a.x1 - 1.5, 0, 10, [{ c: KG, w: 14, h: 10 }], { plain: 1 });
    p.wall('x', a.z1 - 1.5, a.z1, a.x0 + 1.5, a.x1 - 1.5, 0, 10, [], { plain: 1 });
  } else {
    p.box('marble', 151, 161, 0, .08, -18, S + 18); p.box('marble', W - 24, 151, 0, .08, -27, -18); p.box('marble', W - 24, 151, 0, .08, S + 18, S + 27);
  }

  // ---- Twelve steps and the Ezras Nashim ----
  for (let i = 1; i <= 12; i++) p.box('marble', 145, 151.5 - i * .5, (i - 1) * .5, i * .5, -T, S + T, { walk: 1, noBottom: 1, src: 'steps12' });
  p.box('pave', T, 145, EN - 1, EN, -T, S + T, { walk: 1, src: 'nashim' });
  p.box('stone', T, 145, 0, EN - 1, -T, S + T, { noTop: 1 });
  p.wall('z', 140, 145, -T, S + T, EN, 34, [{ c: MID, w: 10, h: 20, door: 'open' }]);
  p.wall('x', -T, 0, T, 140, EN, 34, []); p.wall('x', S, S + T, T, 140, EN, 34, []);
  // Corner chambers, 40 x 40, open to the sky
  const ch = [[T, 0, 'nw'], [T, 95, 'sw'], [100, 0, 'ne'], [100, 95, 'se']];
  for (const [x, z] of ch) {
    const west = x === T, north = z === 0, wx = west ? x + 38.5 : x, wz = north ? z + 38.5 : z;
    p.wall('z', wx, wx + 1.5, z, z + 40, EN, EN + 16, [{ c: z + 20, w: 6, h: 11, door: 'open', mat: 'cedar' }], { plain: 1 });
    p.wall('x', wz, wz + 1.5, west ? x : x + 1.5, west ? x + 38.5 : x + 40, EN, EN + 16, [], { plain: 1 });
  }
  for (const [x, z] of [[118, 12], [112, 20], [124, 26]]) p.logs(x, EN, z);      // the wood chamber
  for (let i = 0; i < 9; i++) p.jar(12 + (i % 3) * 5, EN, 112 + Math.floor(i / 3) * 5);  // wine and oil
  // Balcony
  for (const [z0, z1, cz] of [[0, 9, 8.4], [126, 135, 126.6]]) {
    p.box('cedar', 45, 100, EN + 13, EN + 14, z0, z1); p.box('cedar', 45, 100, EN + 14, EN + 17, cz - .15, cz + .15, { slats: 1 });
    for (let x = 48; x < 100; x += 8.5) p.column('cedar', x, cz, EN, 13, .55);
  }

  // ---- Fifteen rounded steps and Nikanor ----
  for (let i = 1; i <= 15; i++) p.half('marble', T, MID, 6 + (15 - i) * .5, EN + (i - 1) * .5, EN + i * .5);
  p.box('stone', W - T, T, 0, EY - 1, -T, S + T, { noTop: 1 });
  p.box('court', W - T, T, EY - 1, EY, -T, S + T, { walk: 1, src: 'yisrael' });
  const top = 42;
  p.wall('z', 0, T, -T, S + T, EY, top, [{ c: MID - 15.3, w: 4, h: 8 }, { c: MID, w: 10, h: 20, door: 'open', mat: 'bronze' }, { c: MID + 15.3, w: 4, h: 8 }], { src: 'nikanor' }); // the narrow openings lead to the chambers of Pinchas the dresser and of the makers of the chavitin, in src/packs/rooms/
  p.wall('z', W - T, W, -T, S + T, EY, top + 4, thirteen ? [30, 105].map(c => ({ c, w: 10, h: 20, y: EK, door: 'closed', say: 'This is one of the two western gates of the Azarah.', src: 'gates13' })) : []);
  if (thirteen) { for (const c of [30, 105]) p.stairsX('stone', c - 7, c + 7, W - T, W - T - 12, 0, EK); for (const c of [MID - 10, MID + 10]) p.box('bronze', T, T + .3, EY, EY + 8, c - 2, c + 2); }
  const nx = thirteen ? [-120, -80, -40] : [-128, -100, -56], sx = thirteen ? [-120, -80, -40] : [-128, -70, -19.5];
  const gz = { north: prefs.chambers === 'south', x: 0, door: 0 }; gz.x = (gz.north ? nx : sx)[2]; gz.door = Math.min(gz.x + 3.5, -17.4); // Lishkas HaGazis, the only chamber the player can go into. East of gz.x it has the holiness of the Azarah, and west of it not (Yoma 25a). This door is in the holy half
  // Lishkas HaParvah and Lishkas HaMedichin stand side by side, because a winding stair went from the second up to the roof of the first (Middos 5:3). Lishkas HaMedichin is on the west (Tosafos Yom Tov). They are between two gates, and src/packs/rooms/ builds them.
  const wet = { south: prefs.chambers === 'south', x: thirteen ? -93 : prefs.chambers === 'south' ? -87.9 : -110, wide: thirteen ? 26 : 27.4 }; wet.half = wet.wide - 14.4; wet.doors = [wet.x + wet.wide - wet.half / 2 - .5, wet.x + 4.6]; p.parvah = wet;
  const gola = { south: !wet.south, c: (wet.south ? nx : sx)[1], wide: 14.6 }; gola.x = gola.c - 5.4; gola.door = gola.x + gola.wide / 2; p.golah = gola; // Lishkas HaGolah, with the well for the whole Azarah. It is also in src/packs/rooms/
  const mel = { south: wet.south, c: (wet.south ? sx : nx)[2], wide: 16 }; mel.x = mel.c - 8; mel.door = mel.c - (thirteen && !mel.south ? 2 : 0); p.melach = mel; // Lishkas HaMelach, also in src/packs/rooms/. Its door stands between two of the pillars.
  const named = thirteen ? {} : { n0: 'Shaar HaNitzotz', n1: 'Shaar HaKorban', n2: 'the gate of Beis HaMoked', s0: 'Shaar HaMayim', s1: 'Shaar HaBechoros', s2: 'Shaar HaDelek' };
  const mk = thirteen ? -154 : -162; // the gate of Beis HaMoked, in the middle of its hall. The hall itself is in src/packs/rooms/
  const side = (z0, z1, gates, out) => {
    p.wall('x', z0, z1, W, 0, EY, top, [...gates.map((c, i) => c === mk ? { c, w: 10, h: 20, y: EK, door: 'open' } : ({ c, w: 10, h: 20, y: EK, door: 'closed', say: `This is ${named[(out < 0 ? 'n' : 's') + i] || 'one of the side gates of the Azarah'}. It leads between the Azarah and the Cheil.`, src: 'sidegates' })), ...(gz.north === out < 0 ? [{ c: gz.door, w: gz.x > -25 ? 3.6 : 5, h: 9, y: EK, door: 'open', mat: 'cedar' }] : []), ...(wet.south === out > 0 ? [...wet.doors, mel.door] : [gola.door]).map(c => ({ c, w: 4, h: 8, y: EK }))]);
    for (const c of gates) if (c !== mk) p.stairs('stone', c - 7, c + 7, out < 0 ? z0 : z1, out < 0 ? z0 - 12 : z1 + 12, 0, EK);
  };
  side(-T, 0, thirteen ? [-20, -60, -100, mk] : [-38, -75, mk], -1); side(S, S + T, thirteen ? [-20, -60, -100, -140] : [-38, -95, -150], 1);
  p.moked = { x: mk, z1: -T, z0: sr.z0 };
  const salt = ['Lishkas HaMedichin', 'Lishkas HaParvah', 'Lishkas HaMelach'] /* from west to east: the Mishnah counts them from the east (Tosafos Yom Tov, Middos 5:3) */, wood = ['Lishkas HaEitz', 'Lishkas HaGolah', 'Lishkas HaGazis'], north = prefs.chambers === 'south' ? wood : salt, south = prefs.chambers === 'south' ? salt : wood;
  nx.forEach((x, i) => (wet.south && i !== 1) && p.label(north[i], x, 18, gz.north && i === 2 ? -T - 19.7 : -14.2, -1)); sx.forEach((x, i) => (!wet.south && i !== 1) && p.label(south[i], x, 18, !gz.north && i === 2 ? S + T + 19.7 : S + 14.2, 1));
  { // the goral is on its east side, in the half that has the holiness of the Azarah
    const x0 = gz.x - 9.5, x1 = gz.x + 9.5, o = gz.north ? -1 : 1, a = gz.north ? -T : S + T, Z = d => a + o * d, B = (m, x, X, y, Y, d, D, k) => p.box(m, x, X, y, Y, Math.min(Z(d), Z(D)), Math.max(Z(d), Z(D)), k);
    B('stone', x0 - 1.5, x1 + 1.5, 0, EK - .5, 0, 19.5); B('court', x0, x1, EK - .5, EK, -.2, 18, { walk: 1, src: 'gazis' });
    B('stone', x0 - 1.5, x0, EK - .5, EK + 15, 0, 19.5, { solid: 1 }); B('stone', x1, x1 + 1.5, EK - .5, EK + 15, 0, 19.5, { solid: 1 });
    // The door on the side that is not holy leads out to the Cheil, down a flight of steps along the wall.
    const m = gz.x, d0 = m - 4.2, d1 = m - .2;
    for (const [q, Q] of [[x0, d0], [d1, x1]]) B('stone', q, Q, EK - .5, EK + 6, 18, 19.5, { solid: 1 }); B('court', d0, d1, EK - .5, EK, 17.9, 19.6, { walk: 1 }); for (const q of [d0, d1 - .2]) B('cedar', q, q + .2, EK, EK + 6, 18.2, 19.3);
    B('stone', x0, x1, EK + 11, EK + 15, 18, 19.5); for (let i = 0; i <= 4; i++) B('stone', Math.max(x0, x0 + i * 4.75 - 1.4), Math.min(x1, x0 + i * 4.75 + 1.4), EK + 6, EK + 11, 18, 19.5); // a row of high windows
    B('court', d0 - .8, m + .4, 0, EK, 19.5, 22.9, { walk: 1 }); { const a = Z(19.5), c = Z(22.9); p.stairsX('stone', Math.min(a, c), Math.max(a, c), m + .4, m + 14.4, 0, EK); }
    B('stone', d0 - .8, m + .4, EK, EK + 1.1, 22.6, 22.9); B('stone', d0 - .8, d0 - .5, EK, EK + 1.1, 19.5, 22.6); // a parapet around the landing
    B('ceiling', x0 - 1.5, x1 + 1.5, EK + 15, EK + 15.6, 0, 19.5, { over: 1 }); B('lime', x0 - 2.2, x1 + 2.2, EK + 15.6, EK + 16.6, 0, 20.2);
    B('marble', m - .12, m + .12, EK, EK + .03, 0, 18); // a line in the floor where the holy half begins
    // The Sanhedrin sits like half of a round threshing floor, open to the east. The two rows, the raised one behind and the sizes are guesses. An angle is counted from the west, and south is positive.
    const C = Z(9), row = (n, r, y, w) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) * 2 - 1) * w * Math.PI / 180; return { x: m - Math.cos(a) * r, z: C + Math.sin(a) * r, y: EK + y, a }; });
    const outer = row(13, 8.1, .8, 54), inner = row(10, 6.2, 0, 54); p.court = { x: m, z: C, y: EK, o, spread: 59, rows: [[8.1, .8], [6.2, 0]], seats: [...outer, ...inner], nasi: 6, av: 7, clerks: [{ x: m - 3, z: C + 3.5 }, { x: m - 3, z: C - 3.5 }], stand: { x: m - 1.5, z: C }, witnesses: [{ x: m - 1.6, z: C + 1.9 }, { x: m - 1.6, z: C - 1.9 }] };
    for (const q of p.court.seats) p.solid.push({ x0: q.x - .6, x1: q.x + .6, z0: q.z - .6, z1: q.z + .6, y0: EK, y1: EK + 3 });
    p.gazis = { x: gz.x + 4.9, z: Z(9.2), y: EK, o, narrow: 3.6, elder: { x: x0 + 1.2, z: C, seated: 1 } }; p.spots.gazis = { x: p.gazis.x, z: p.gazis.z, r: 4, y: EK }; p.spots.gazisDoor = { x: gz.door, z: gz.north ? 3 : S - 3, r: 3, y: EK }; p.spots.court = { ...p.court.stand, r: 2.4, y: EK }; p.spots.courtStart = { x: thirteen ? -60 : -75, z: -62, yaw: Math.PI };
    const zs = (d, D) => ({ z0: Math.min(Z(d), Z(D)), z1: Math.max(Z(d), Z(D)) });
    p.zones.push({ id: 'sanhedrin', name: 'Lishkas HaGazis, where the Sanhedrin sits', x0: x0 - 1, x1: m, ...zs(-.2, 19.5), src: ['gazis', 'sanhedrin'] },
      { id: 'gazis', name: 'Lishkas HaGazis, the holy half', x0: m, x1: x1 + 1, ...zs(-.2, 18), src: ['gazis'], needs: 'never', say: 'From this line on, the room has the holiness of the Azarah, and its door leads in to the Ezras Kohanim.', saySrc: 'gazis' }); p.open = ['sanhedrin'];
  }
  if (wet.south) { const x = nx[0]; p.box('stone', x - 8, x + 8, 0, 24, -14, -T, { solid: 1 }); p.box('lime', x - 8.6, x + 8.6, 24, 25, -14.6, -T); }
  if (!wet.south) { const x = sx[0]; p.box('stone', x - 8, x + 8, 0, 24, S + T, S + 14, { solid: 1 }); p.box('lime', x - 8.6, x + 8.6, 24, 25, S + T, S + 14.6); }

  // ---- Ezras Yisrael to Ezras Kohanim ----
  if (prefs.step === 'reby') {
    p.box('marble', W, -11, EY, EY + 1, N, S, { walk: 1, src: 'duchan' });
    p.box('marble', W, -13, EY + 1, EY + 1.5, N, S, { walk: 1 }); p.box('marble', W, -13.5, EY + 1.5, EY + 2, N, S, { walk: 1 });
    p.box('court', W, -14, EY + 2, EK, N, S, { walk: 1, src: 'kohanim' });
  } else {
    p.box('redstone', -11.25, -10.75, EY, EY + .04, N, S);
    for (const [z0, z1] of [[0, 3], [132, 135]]) for (let i = 0; i < 3; i++) p.box('cedar', -12.2 + i * 1.1, -11.6 + i * 1.1, EY + 9, EY + 9.8, z0, z1);
  }

  // ---- Mizbeach: x -54..-22 ----
  const ax0 = -54, ax1 = -22, A = 'plaster', q = prefs.size === 'rambam' ? 5 / 6 : 1, sv = q + 5, hearth = sv + 3; // q: the rise and insets
  p.box(A, ax0, ax1, EK, EK + q, AZ, AZ + q, { solid: 1, walk: 1, src: 'mizbeach' }); p.box(A, ax0, ax0 + q, EK, EK + q, AZ + q, AZ + 32, { solid: 1, walk: 1 });
  p.box(A, ax0 + q, ax1 - q, EK, EK + sv, AZ + q, AZ + 32 - q, { solid: 1, walk: 1 });
  p.box(A, ax0 + 2 * q, ax1 - 2 * q, EK + sv, EK + hearth, AZ + 2 * q, AZ + 32 - 2 * q, { solid: 1, walk: 1 }); p.guard({ x0: -36.4, x1: -27.6, z0: AZ + 11.6, z1: AZ + 20.4, y0: EK + hearth, y1: EK + hearth + 4, fire: 1 }); // the fire
  p.drain = { holes: [[ax0 + q / 2, AZ + 31.6], [ax0 + q / 2, AZ + 30.9]], y: EK + q, floor: EK, slab: [ax0 - .9, AZ + 32.6] }; // two narrow holes at the southwest corner, and the slab over the way down
  // Three fires (Rambam, Temidin Umusafin 2:4-8): the second, for the ketores, is four amos north of the southwest corner. The third has no stated place, so its place here is a guess.
  p.fires = [{ x: ax0 + 2 * q + 3.4, y: EK + hearth, z: AZ + 25 - 2 * q }, { x: ax0 + 2 * q + 5, y: EK + hearth, z: AZ + 7 }]; for (const f of p.fires) p.guard({ x0: f.x - 1.6, x1: f.x + 1.6, z0: f.z - 1.6, z1: f.z + 1.6, y0: f.y, y1: f.y + 3, fire: 1 });
  const line = EK + (q === 1 ? 5 : sv - 1);
  p.box('red', ax0 + q - .07, ax1 - q + .07, line - .1, line + .1, AZ + q - .07, AZ + 32 - q + .07, { src: 'redline' });
  for (const x of [ax0 + 2 * q, ax1 - 2 * q - 1]) for (const z of [AZ + 2 * q, AZ + 31 - 2 * q]) p.box(A, x, x + 1, EK + hearth, EK + hearth + q, z, z + 1);
  p.ramp(A, -46, -30, AZ + 62, AZ + 32 - 2 * q, EK, EK + hearth, { src: 'ramp' });
  p.box(A, -30, -28.6, EK, EK + sv, AZ + 32 - q, AZ + 32 - 2 * q + 11.5, { solid: 1, src: 'smallramp' }); p.box(A, -47.4, -46, EK, EK + sv, AZ + 32 - q, AZ + 32 - 2 * q + 11.5, { solid: 1, src: 'smallramp' }); // from the ramp to the sovev on the east, and back on the west, which Tosafos suggests (Zevachim 64a) and Rashi denies
  p.fire(-32, EK + hearth, AZ + 16); // on the east of the top (Rambam, Temidin Umusafin 2:7). How far to the east isn't stated
  // North of it: rings, tables, pillars
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) p.ring(-48 + i * 4, EK, AZ - 29 + j * 6);
  const tz = Math.max(AZ - 36, 4.4), pz = Math.max(AZ - 41, 1.4); // squeezed when the Mizbeach is in the north
  for (let i = 0; i < 8; i++) {
    const x = -52 + i * 4; if (gz.north && tz < 12 && Math.abs(x - gz.door) < 4.6) continue; p.box('marble', x - 1.2, x + 1.2, EK + 1.3, EK + 1.7, tz - .8, tz + .8, { solid: 1 });
    p.box('marble', x - .9, x - .5, EK, EK + 1.3, tz - .4, tz + .4); p.box('marble', x + .5, x + .9, EK, EK + 1.3, tz - .4, tz + .4);
    p.column('lime', x, pz, EK, 3.4, .55); p.box('cedar', x - .8, x + .8, EK + 3.4, EK + 4.4, pz - .8, pz + .8); (p.hooks ||= []).push({ x, y: EK + 3.9, z: pz + .8 });
  }
  p.laver(-65, EK, 97);
  // Two tables west of the ramp: marble for the limbs, and silver for the vessels
  for (const [m, z] of [['marble', AZ + 41], ['silver', AZ + 46.5]]) { p.box(m, -51, -48.6, EK + 1.35, EK + 1.7, z - 1.6, z + 1.6, { solid: 1, src: 'ramptables' }); for (const d of [-1.3, 1.3]) p.box(m, -50.7, -48.9, EK, EK + 1.35, z + d - .2, z + d + .2); }

  // ---- Twelve steps, Ulam, Heichal ----
  const tread = prefs.treads === 'rambam' ? Array(12).fill(.5) : [1, 1, 3, 1, 1, 3, 1, 1, 3, 1, 1, 4]; let x = -76 + tread.reduce((a, b) => a + b);
  tread.forEach((d, i) => { p.box('marble', -76, x, EK + i * .5, EK + (i + 1) * .5, MID - 20, MID + 20, { walk: 1, noBottom: 1 }); x -= d; });
  const F = 'heichal', roof = EK + 100, u0 = 17.5, u1 = 117.5, b0 = prefs.outline === 'full' ? u0 : 32.5, b1 = 135 - b0;
  p.box('marble', -92, -76, EK, UL, u0, u1, { walk: 1, solid: 1 }); p.box('marble', -176, -92, EK, UL, b0, b1, { solid: 1, walk: 1 });
  p.wall('z', -81, -76, u0, u1, UL, roof - 4, [{ c: MID, w: 20, h: 40 }], { mat: 'blue', plain: 1, src: 'ulam' });
  p.box(F, -92, -81, UL, roof - 4, u0, u0 + 5, { solid: 1 }); p.box(F, -92, -81, UL, roof - 4, u1 - 5, u1, { solid: 1 });
  p.wall('z', -98, -92, u0, u1, UL, roof - 4, [{ c: MID, w: 10, h: 20, door: 'open', y: UL }], { mat: F, plain: 1 });
  p.box(F, -92, -81, UL + 46, UL + 48, u0 + 5, u1 - 5); p.box('gold', -92, -91.8, UL, UL + 30, MID - 14, MID - 5); p.box('gold', -92, -91.8, UL, UL + 30, MID + 5, MID + 14); p.box('gold', -92, -91.8, UL + 20, UL + 30, MID - 5, MID + 5);
  // The Heichal: 40 long, 20 wide and 40 high, all lined with gold. West of it are the two curtains and the Kodesh Hakodashim, which src/packs/yk/kodesh.js builds.
  const h0 = MID - 10, h1 = MID + 10, top2 = UL + 40; p.box(F, -176, -98, UL, roof - 4, b0, h0, { solid: 1 }); p.box(F, -176, -98, UL, roof - 4, h1, b1, { solid: 1 }); p.box(F, -176, -98, top2, roof - 4, h0, h1, { solid: 1 }); p.box(F, -176, -159.2, UL, top2, h0, h1, { solid: 1 });
  for (const [z, Z, w] of [[h0, h0 + .15, h0 + .4], [h1 - .15, h1, h1 - .4]]) { p.box('goldwall', -138, -98, UL, top2, z, Z); for (let i = 0; i <= 5; i++) p.box('gold', -98 - i * 8 - .45, -98 - i * 8 + .45, UL, top2, Math.min(z, w), Math.max(Z, w)); for (const y of [0, 2.4, 20, 38.6]) p.box('gold', -138, -98, UL + y, UL + y + .6, Math.min(z, w), Math.max(Z, w)); }
  p.box('goldwall', -98.15, -98, UL, top2, h0, MID - 5); p.box('goldwall', -98.15, -98, UL, top2, MID + 5, h1); p.box('goldwall', -98.15, -98, UL + 20, top2, MID - 5, MID + 5); p.box('ceiling', -138, -98, top2 - .4, top2, h0, h1, { over: 1 });
  p.box('marble', -138, -98, UL, UL + .04, h0, h1, { walk: 1, src: 'heichal' });
  // All three stand in the inner two thirds: the table in the north, the menorah in the south, and the golden Mizbeach between them, drawn toward the east.
  p.extra('shulchan', -121, UL, h0 + 3); p.guard({ x0: -122, x1: -120, z0: h0 + 2.5, z1: h0 + 3.5, y0: UL, y1: UL + 3 }); p.extra('menorah', -121, UL, h1 - 3.6); p.guard({ x0: -121.6, x1: -120.4, z0: h1 - 4.2, z1: h1 - 3, y0: UL, y1: UL + 4 });
  for (let i = 0; i < 3; i++) p.box('marble', -120, -118.7 + (2 - i) * .55, UL + i * .28, UL + (i + 1) * .28, h1 - 4.6, h1 - 2.6, { walk: 1, src: 'menorah' });
  p.extra('goldaltar', -114.5, UL, MID); p.guard({ x0: -115, x1: -114, z0: MID - .5, z1: MID + .5, y0: UL, y1: UL + 2 });
  p.lamps = Array.from({ length: 7 }, (_, i) => ({ x: -121, y: UL + 3.02, z: h1 - 3.6 + (i - 3) * .42 }));
  p.extra('drape', -97.5, UL, MID, { w: 10, h: 20 });
  if (prefs.curtain === 'hung') { p.extra('drape', -78.1, UL, MID, { w: 20, h: 39 }); p.box('gold', -78.4, -77.8, UL + 39, UL + 39.6, MID - 10, MID + 10); }
  // Projecting bands on the front (Rambam 4:9), cut around the entrance
  for (let y = UL + 1; y < roof - 5; y += 4) {
    if (y < UL + 47) { p.box(F, -76, -75.4, y, y + 3, u0, MID - 16); p.box(F, -76, -75.4, y, y + 3, MID + 16, u1); } else p.box(F, -76, -75.4, y, y + 3, u0, u1);
  }
  for (const z of [MID - 12, MID + 10]) p.box('gold', -76, -75.5, UL, UL + 40, z, z + 2);
  for (let i = 0; i < 5; i++) { p.box('cedar', -76, -74.8, UL + 40 + i * 1.5, UL + 41 + i * 1.5, MID - 11 - i, MID + 11 + i); if (i < 4) p.box('marble', -76, -75.2, UL + 41 + i * 1.5, UL + 41.5 + i * 1.5, MID - 11 - i, MID + 11 + i); }
  p.vine(-90.9, UL, MID);
  // Roof: parapet, gold cornice, and the guard against birds
  for (const [a, b, c, d] of [[-92, -75, u0 - .6, u1 + .6], [-176.6, -92, b0 - .6, b1 + .6]]) {
    p.box(F, a, b, roof - 4, roof - 1, c, d); p.box('gold', a - .3, b + .3, roof - 4.6, roof - 4, c - .3, d + .3);
    for (let z = c + 1; z < d; z += 2.4) { p.spike(b - .6, roof - 1, z); p.spike(a + .6, roof - 1, z); }
    for (let q = a + 2; q < b; q += 2.4) { p.spike(q, roof - 1, c + .6); p.spike(q, roof - 1, d - .6); }
  }
  for (let y = UL + 52; y < UL + 86; y += 16) for (let q = -166; q < -100; q += 13) for (const z of [b0 - .3, b1]) p.box('dark', q, q + 3, y, y + 6, z, z + .3); // upper windows

  // ---- Places the mission uses ----
  Object.assign(p.spots, {
    start: { x: -25, z: mz1 + 56, yaw: 0 }, chuldahEast: { x: 10, z: mz1 - 1, r: 7 }, chuldahWest: { x: -60, z: mz1 - 1, r: 7 }, chuldahMid: { x: -25, z: mz1 + 4, y: 12 },
    breach: { x: 168.5, z: 96, r: 3.2 }, helper: { x: 156.5, z: 62, r: 3 }, bench: { x: -19, z: 426.5, r: 3, any: 1 }, basin: { x: -5, z: 416.5, r: 3, any: 1 }, seals: { x: 74, z: 42.5, r: 3, y: EN }, achiyah: { x: 88, z: 42.5, r: 3, y: EN }, courtYisrael: { x: -5, z: MID, r: 5.2, y: EY, hw: 60 },
    lamb: { x: -38, z: AZ - 14, y: EK }, lambSide: { x: -36.2, z: AZ - 14, r: 1.9, y: EK }, nikanorOut: { x: 11, z: MID, r: 7, y: EY }, westSide: { x: -250, z: 60, r: 40 },
    kohenStart: { x: -59, z: 108, yaw: .5 }, kiyor: { x: -61.6, z: 97, r: 2.4 }, muchni: { x: -63.05, z: 100.72, r: 2.4, y: EK }, meet: { x: -7.6, z: MID + 9, r: 2.6, y: EY }, owner: { x: -4.6, z: MID + 9 }, kohenSide: { x: -39.5, z: AZ - 10.6, r: 2.4, y: EK }, neCorner: { x: ax1 + 2.2, z: AZ - 2.2, r: 2.4, y: EK }, swCorner: { x: ax0 - 2.2, z: AZ + 34.2, r: 2.4, y: EK }, rampFoot: { x: -38, z: AZ + 64.5, r: 3, y: EK }, yesod: { x: ax0 + .7, z: AZ + 34.4, r: 2.4, y: EK }, pan: { x: -49.4, z: AZ + 34.2, r: 2, y: EK }, deshen: { x: -27.2, z: AZ + 52, r: 2.2, y: EK }, tamidRing: { x: -48, z: AZ - 15.8, r: 2.4, y: EK }, tamidEast: { x: -48 + 2.6, z: AZ - 17.4, r: 2.4, y: EK }, tamidCatch: { x: -48 - 1.6, z: AZ - 17, r: 2.4, y: EK }, limbs: { x: -44, z: tz + 2.6, r: 2.6, y: EK }, hooks: { x: -44, z: (pz + tz) / 2, r: 1.7, y: EK }, rampTable: { x: -52.9, z: AZ + 46.5, r: 2, y: EK }, rampLow: { x: -42, z: AZ + 52, r: 2.4 }, rampFire: { x: -38, z: AZ + 64.5, r: 3, y: EK },
    innerAltar: { x: -112.4, z: MID, r: 1.8, y: UL }, menorah: { x: -118.9, z: h1 - 3.6, r: 1.7 }, tamidLamb: { x: -48, z: AZ - 18.2, y: EK }, bowing: { x: -107, z: MID, r: 2.6, y: UL }, heichalOut: { x: -84, z: MID, r: 4, y: UL }, tenufah: { x: -17.4, z: AZ + 16, r: 2.4, y: EK }, fireSide: { x: -32, z: AZ + 23.5, r: 2.4, y: EK + hearth }, limbTable: { x: -52.9, z: AZ + 41, r: 2, y: EK }, wineTable: { x: -52.9, z: AZ + 45.6, r: 2, y: EK }, wineCorner: { x: ax0 + 2 * q + 1.1, z: AZ + 29.1 - 2 * q, r: 1.8, y: EK + hearth },
    altarFire: { x: -32, y: EK + hearth, z: AZ + 16 },
  });
  // Where each action is aimed: the thing the hands work on. sx and sz say which way a corner of the Mizbeach faces.
  p.aims = { pan: { x: -49, y: EK + .3, z: AZ + 32 }, deshen: { x: -29.3, y: EK, z: AZ + 52 }, tamid: { x: -48, y: EK + 1.6, z: AZ - 17.8 }, tamidNeck: { x: -48, y: EK + .6, z: AZ - 17 }, limbs: { x: -44, y: EK + 1.75, z: tz }, hooks: { x: -44, y: EK + 3.9, z: pz + 1 }, rampTable: { x: -49.8, y: EK + 1.72, z: AZ + 46.5 }, rampLow: { x: -43.6, y: EK + hearth * (62 - 51) / (30 + 2 * q), z: AZ + 51, close: 6 }, innerAltar: { x: -114.5, y: UL + 2.05, z: MID, close: 6 }, menorah: { x: -121, y: UL + 3, z: h1 - 3.6, from: 2.1, close: 5 }, menorah5: { x: -121, y: UL + 3, z: h1 - 3.6, from: 2.1, close: 5, lamps: p.lamps.slice(0, 5) }, menorah2: { x: -121, y: UL + 3, z: h1 - 3.6, from: 2.1, close: 5, lamps: p.lamps.slice(5) }, west: { x: -138, y: UL + 3, z: MID },
    kiyor: { x: -62.46, y: EK + 2.62, z: 97, from: 1.45, close: 5.2 }, bench: { x: -19, y: 1.5, z: 424 }, basin: { x: -5, y: 1.2, z: 413.4 }, seals: { x: 74, y: EN + 1.8, z: 39.6 }, achiyah: { x: 88, y: EN + 1.8, z: 39.6 }, helper: { x: 153.5, y: EN, z: 59.5 }, owner: { x: -4.6, y: EY, z: MID + 9 }, lamb: { x: -40.6, y: EK + 1.6, z: AZ - 14 },
    neCorner: { x: ax1 - q, y: EK + 3.6, z: AZ + q, sx: 1, sz: -1 }, swCorner: { x: ax0 + q, y: EK + 3.6, z: AZ + 32 - q, sx: -1, sz: 1 }, yesod: { x: ax0 + q / 2, y: EK + q, z: AZ + 31.5, ledge: [ax0 + .04, ax0 + q - .04, AZ + 32 - 4, AZ + 32 - .04] }, east: { x: -14.8, y: EK, z: AZ + 16 }, fire: { x: -32, y: EK + hearth + 1.6, z: AZ + 17 }, wine: { x: ax0 + q / 2, y: EK + q, z: AZ + 29.1 - 2 * q }, limbTable: { x: -49.8, y: EK + 1.72, z: AZ + 41 }, wineTable: { x: -49.8, y: EK + 1.72, z: AZ + 45.6 }, bowlTable: { x: -49.8, y: EK + 1.72, z: AZ + 47.4 } };
  p.horn = (x, z) => { const sx = Math.sign(x + 38), sz = Math.sign(z - AZ - 16); return { x: sx > 0 ? ax1 - 2 * q : ax0 + 2 * q, y: EK + hearth + q * .55, z: sz > 0 ? AZ + 32 - 2 * q : AZ + 2 * q, sx, sz }; };
  { // round the sovev: up the ramp, along the small ramp, then southeast, northeast, northwest, southwest
    const m = 1.5 * q, y = EK + sv, r = AZ + 62, e = ax1 - m, w = ax0 + m, n = AZ + m, s = AZ + 32 - m, side = AZ + 32 - 2 * q + 10.5;
    p.exit = [[-46.7, s, y], [-46.7, side, y], [-44, side, null]]; p.loop = { c: [-32, AZ + 16], pts: [[-25.6, AZ + 24], [-25.6, AZ + 5], [-41, AZ + 5], [-41, AZ + 25]] };
    p.corners = [[-33.5, r + 2, EK], [-33.5, side, null], [-30.6, side, null], [-29.3, side, y], [-29.3, s, y], [e, s, y, 1], [e, n, y, 1], [w, n, y, 1], [w, s, y, 1]];
  }
  // What only this building needs to tell the engine: how it is lit and heard, how the first screen sees it, and where the owner of a korban walks.
  p.levels = { EN, EY, EK, UL, AZ, ground: 0, sovev: EK + 3 }; // above this the player is up on the Mizbeach
  p.glow = [...['gazis', 'sanhedrin'].map(zone => ({ zone, x: p.gazis.x, y: p.gazis.y + 11, z: p.gazis.z, color: '#ffe2b4', power: 130, dark: .95 })), { zone: 'heichal', x: -116, y: UL + 11, z: h1 - 8.6, color: '#ffb866', power: 90, lamps: 30, dark: 1.02, before: -98 }];
  p.air = { ...AIR, sanhedrin: AIR.gazis }; p.holy = ['yisrael', 'kohanim', 'south', 'between', 'ulam', 'heichal', 'gazis'];
  p.front = { x: -76, y: EK, z: MID };
  p.home = q => { const a = -.13 + Math.sin(q * .05) * .2; return { pos: [-10 + Math.cos(a) * 128, 88 + Math.sin(q * .04) * 5, 67 + Math.sin(a) * 210 + 34], look: [-70, 30, 67] }; };
  p.stand = { pos: [53, EN, 80], look: [-76, 52, 66] }; // in the Ezras Nashim, at the height of a person's eyes
  p.ways = { ownerNorth: [[-7.5, 70], [-7.5, AZ - 14], [p.spots.lambSide.x + 1, AZ - 14], [p.spots.lambSide.x + .8, AZ - 16.6]], ownerBack: [[-33, AZ - 14], [-7.5, AZ - 14], [-5, 60]] };
  // Rules by place. The first match wins, so inner places come first.
  p.zones.push(
    { id: 'heichal', name: 'Heichal', x0: -176.6, x1: -92, z0: b0, z1: b1, src: ['heichal', 'shulchan', 'menorah', 'goldaltar', 'curtain', 'outline', 'marble'], needs: 'heichal', say: 'Only kohanim, for their avodah, go in here.', saySrc: 'between' },
    { id: 'ulam', name: 'Ulam', x0: -92, x1: -76, z0: u0, z1: u1, src: ['ulam', 'treads', 'ulamcurtain'], needs: 'never', say: 'Only kohanim, for their avodah, go in here.', saySrc: 'between' },
    { id: 'kohanim', name: 'Azarah beside the Heichal', x0: W, x1: -76, z0: 0, z1: S, src: ['kohanim', 'outline', 'sidegates'], needs: 'never', say: 'A Yisrael stops here. He goes in only when his korban needs him.', saySrc: 'kohanim' },
    { id: 'between', name: 'Between the Ulam and the Mizbeach', x0: -76, x1: ax0 - .5, z0: 0, z1: S, src: ['between', 'laver'], needs: 'never', say: 'A Yisrael does not go between the Ulam and the Mizbeach.', saySrc: 'between' },
    { id: 'south', name: 'South of the Mizbeach', x0: ax0 - .5, x1: -11, z0: AZ - .5, z1: S, src: ['mizbeach', 'altarsize', 'ramp', 'redline'], needs: 'never', say: 'Your korban is in the north. You have no need on this side.', saySrc: 'kohanim' },
    { id: 'kohanim', name: 'Ezras Kohanim', x0: ax0 - .5, x1: -11, z0: 0, z1: AZ - .5, src: ['kohanim', 'duchan', 'mizbeach', 'altarplace', 'rings', 'tables'], needs: 'avodah', say: 'A Yisrael stops here. He goes in only when his korban needs him.', saySrc: 'kohanim' },
    { id: 'yisrael', name: 'Ezras Yisrael', x0: -11, x1: T, z0: 0, z1: S, src: ['yisrael', 'nikanor', 'duchan', 'sidegates', 'gates13', 'chambers6'] },
    { id: 'nashim', name: 'Ezras Nashim', x0: T, x1: 145, z0: -T, z1: S + T, src: ['nashim', 'chambers4', 'balcony', 'steps15', 'sealplace'] },
    { id: 'cheil', name: 'Cheil', x0: sr.x0, x1: sr.x1, z0: sr.z0, z1: sr.z1, src: ['cheil', 'soreg', 'steps12', 'korbangate', 'moked'] },
    { id: 'har', name: 'Har Habayis', x0: mx0, x1: mx1, z0: mz0, z1: mz1 + 1, src: ['mount', 'placement', 'stoa', 'gates', 'tadi', 'eastwall', 'right', 'wallsize'] },
    { id: 'out', name: 'Outside the eastern gate', x0: mx1, x1: mx1 + 40, z0: mz0, z1: mz1, src: ['eastwall', 'gates'] }, { id: 'out', name: 'Outside Kiponus', x0: mx0 - 40, x1: mx0, z0: mz0, z1: mz1, src: ['gates'] },
    { id: 'out', name: 'Outside the Chuldah gates', x0: -110, x1: 60, z0: mz1, z1: mz1 + 70, src: ['gates', 'respect', 'immerse', 'price'] });
  // People: [x, z, dress, facing in degrees from east]
  p.people.push([-19, AZ - 9, 'kohen', 90], [-33, AZ - 22, 'kohen', 20], [-57, AZ + 40, 'kohen', 0], [-28, AZ + 58, 'kohen', 90], [-42, AZ - 32, 'kohen', 270], [-20, 100, 'kohen', 180],
    [153.5, 59.5, 'levi', 320], [74, 37.4, 'levi', 270], [88, 37.4, 'levi', 270], [-5, 30, 'man', 180], [-6, 38, 'man', 180], [-4, 102, 'man', 180], [-7, 110, 'man', 180], [-5, 88, 'man', 170],
    [60, 90, 'man', 200], [64, 92, 'man', 30], [90, 60, 'woman', 190], [94, 63, 'woman', 170], [40, 80, 'man', 180], [30, 50, 'man', 180], [180, 16, 'man', 260], [184, 24, 'man', 80], [178, 130, 'woman', 120], [186, 200, 'man', 90], [120, 250, 'man', 60], [124, 253, 'woman', 240], [40, 290, 'man', 50], [-20, 330, 'man', 80], [-100, 300, 'woman', 20], [-230, 120, 'man', 270], [-236, 124, 'man', 260], [-230, -60, 'man', 180], [20, 340, 'man', 45], [-90, 220, 'man', 10], [60, 200, 'woman', 45]);
  p.tables.push({ x: 74, z: 39.6, y: EN }, { x: 88, z: 39.6, y: EN });
  p.box('cedar', -23, -15, 1.1, 1.5, 423, 425, { solid: 1 }); for (const x of [-22.6, -15.8]) p.box('cedar', x, x + .4, 0, 1.1, 423.2, 424.8);
  p.box('marble', -7, -3, 0, 1.2, 412, 414.4, { solid: 1 }); p.box('water', -6.6, -3.4, 1.2, 1.23, 412.4, 414);
  // The way to each place, as turning points. Lanes run between the rows of columns.
  Object.assign(p.routes, { gate: [[10, 400]], breach: [[10, 371], [10, 176], [175, 176], [174, 104]], lamb: [[172, 84], [170, MID], [160, MID]], seal: [[142, MID], [100, MID], [78, 56]], court: [[78, 58], [44, MID], [14, MID]],
    semichah: [[-7.5, 64], [-7.5, AZ - 14]], stand: [[-7.5, AZ - 14]], out: [[30, MID], [150, MID], [175, MID], [175, -50], [-243, -50], [-243, 176], [-60, 176], [-60, 371]] });
  // People who walk about, each back and forth along a lane
  p.walkers.push([[4, 370], [4, 200], [-40, 176]], [[-66, 200], [-66, 365]], [[190, 200], [190, 60], [190, -40]], [[175, 150], [175, 178], [60, 176]], [[-243, -20], [-243, 150]], [[-200, -50], [-60, -50], [80, -50]], [[60, 260], [60, 236], [-30, 236]], [[106, 90], [60, 62], [34, 90]], [[95, 50], [125, 67], [95, 88]], [[-8, 20], [-8, 50]], [[-150, 257], [-90, 257]], [[130, 300], [40, 300]]);
  return p;
}
