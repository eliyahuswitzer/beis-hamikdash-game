// The people, described as smooth solids, in centimeters. The origin is between the feet, and everyone faces +x.
// head() gives the faces, hair and head coverings, body() the clothes, hands and feet. make.mjs decides which parts are baked together.
import { abs, min, max, sin, cos, atan2, hypot, PI, clamp, mix, ss, smin, smax, ball, egg, limb, box, noise } from './sdf.mjs';
export const BONE = { hips: 0, spine: 1, head: 2, armL: 3, foreL: 4, armR: 5, foreR: 6, legL: 7, shinL: 8, legR: 9, shinR: 10, handL: 11, handR: 12, footL: 13, footR: 14, fingL: 15, tipL: 16, pointL: 17, ptipL: 18, thumbL: 19, fingR: 20, tipR: 21, pointR: 22, ptipR: 23, thumbR: 24 };
const B = BONE, ARM = [[-1, 138, -16.5], [-.5, 115.5, -30], [5, 95, -39.5]], flip = p => [p[0], p[1], -p[2]];
// The frame of a hand: u runs down the hand, v to the thumb, t to the back of the hand.
const HAND = (() => { const [, e, h] = ARM, l = hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2]), X = h.map((c, i) => (c - e[i]) / l), q = X[0]; let Y = [1 - q * X[0], -q * X[1], -q * X[2]]; const m = hypot(...Y); Y = Y.map(c => c / m); return { X, Y, Z: [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]].map(c => -c) }; })();
const inHand = (u, v, t) => ARM[2].map((c, i) => c + HAND.X[i] * u + HAND.Y[i] * v + HAND.Z[i] * t);
const FING = [inHand(8.4, -.9, 0), inHand(12, -.95, -.9), inHand(8.7, 2.9, 0), inHand(12, 3, -.85), inHand(1.8, 2.5, -.6)];
export const JOINT = [[0, 92, 0], [-1, 102, 0], [-1.5, 146, 0], ARM[0], ARM[1], flip(ARM[0]), flip(ARM[1]), [0, 88, -9], [1, 47, -9], [0, 88, 9], [1, 47, 9], ARM[2], flip(ARM[2]), [-3, 8, -9.5], [-3, 8, 9.5], ...FING, ...FING.map(flip)].map(p => p.map(v => +v.toFixed(2)));
export const PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 4, 6, 8, 10, 11, 15, 11, 17, 11, 12, 20, 12, 22, 12];
export const MAT = { skin: 0, lip: 1, hair: 2, white: 3, iris: 4, pupil: 5, robe: 6, mantle: 7, belt: 8, belt2: 9, wrap: 10, nail: 11, band: 12, shoe: 13, lid: 14, stache: 15, mouth: 16, gold: 17, blue: 18, weave: 19, stone: 20, glint: 32 };
const HX = 2.5, HY = 160.8; export const EYE = [5.98, .1, 3.25, 1.5]; // the middle of the head, level with the eyes; and where an eye is, seen from there
const rigid = b => () => [[b, 1]], blend = (a, b, t) => [...a.map(e => [e[0], e[1] * (1 - t)]), ...b.map(e => [e[0], e[1] * t])].reduce((l, e) => { const q = l.find(v => v[0] === e[0]); q ? q[1] += e[1] : l.push([...e]); return l; }, []);
const H = f => (x, y, z) => f(x - HX, y - HY, z), headBox = (a, b) => [[a[0] + HX, a[1] + HY, a[2]], [b[0] + HX, b[1] + HY, b[2]]];
const mouthY = a => -7.02 + .035 * a * a; // the line between the lips, a little up at the corners

// w: 0 a man, 1 a woman or a child
const faceF = w => (x, y, z) => { const a = abs(z);
  let d = egg(x, y, z, -1.2, 3.2, 0, 9.6, 8.7, 7.5); d = smin(d, egg(x, y, z, 2, -4.2 + w * .2, 0, 6.2 - w * .1, 7.3 - w * .7, 6 + w * .25), 3.2); if (w) d = smin(d, egg(x, y, a, 4.6, -5.4, 3.5, 2.6, 2.9, 2.3), 2.6);
  d = smin(d, limb(x, y, a, [-1, -5.6, 5.1 - w * .3], [6.3, -10 + w * .5, 1.5], 1.5, 1.6), 2.6); d = smin(d, ball(x, y, z, 6.9 - w * .2, -10 + w * .5, 0, 2 - w * .3), 2.4); // jaw and chin
  d = smin(d, limb(x, y, a, [7.7 - w * .25, 1.95, 1], [6, 2.15, 5], .95 - w * .35, .75), 1.6); // brow
  d = smin(d, egg(x, y, a, 5.35 - w * .2, -2.9 - w * .3, 4.2 - w * .1, 2.1, 1.9 + w * .3, 1.95 - w * .1), 2.4); d = smin(d, egg(x, y, z, 6.5, -6.6, 0, 2.2, 2.7, 3.1), 1.8); // cheeks, and the place of the teeth
  d = smax(d, -egg(x, y, a, 9.3, .05, 3.35, 2.5, 1.5, 2.05), 1.5); // where the eyes lie
  const n1 = mix(10.7, 10, w), nr = mix(.98, .78, w); // nose: bridge, tip, wings and nostrils
  d = smin(d, limb(x, y, z, [7.7, 1.5, 0], [n1 - .75, -2.6, 0], .72 - w * .1, .82 - w * .12), 1.25); d = smin(d, ball(x, y, z, n1 - .1, -3.45, 0, nr), .8); d = smin(d, egg(x, y, a, 9.15 - w * .2, -3.95, 1.28 - w * .15, 1.15, .82, .72), .6); d = smax(d, -egg(x, y, a, 9.75 - w * .35, -4.55, .66, .62, .45, .36), .3);
  d = smax(d, -limb(x, y, z, [9.55, -4.9, 0], [9.6, -6, 0], .3), .5); // above the lip
  const up = limb(x, y, a, [8.85, -6.42, .45], [7.75, -6.88, 2.55], .52 + w * .06, .22), lo = limb(x, y, a, [8.65, -7.68, 0], [7.65, -7.12, 2.3], .68 + w * .08, .24); d = smin(d, up, .5); d = smin(d, lo, .5);
  d = smax(d, -box(x - 8.6, y - mouthY(a), z, 2.1, .09, 2.35 - (9 - x) * .1, .05), .14);
  // the opening of the eye, shaped like an almond; the upper lid is a part of its own
  const [ex, ey, ez, er] = EYE, s = (a - ez) / 1.72, e = ball(x, y, a, ex, ey, ez, er + .16), slit = max((abs(y - ey - .1 - s * .1) - (1 - s * s) * (y > ey ? .98 : .5)) * .7, 5.4 - x); d = smin(d, max(e, x < ex ? 9 : -9), .5); d = smax(d, -slit, .16); d = smax(d, -ball(x, y, a, ex, ey, ez, er + .02), .05);
  { const t = .35, qx = x + 1.2, qy = y + 1.2, qz = a - 7.55, rx = qx * cos(t) + qz * sin(t), rz = -qx * sin(t) + qz * cos(t); let q = egg(rx, qy, rz, 0, 0, 0, 1.9, 3.1, .72); q = smax(q, -egg(rx, qy, rz, .4, .3, .75, 1.1, 2.1, .5), .4); q = smin(q, ball(rx, qy, rz, .3, -2.7, .1, .62), .5); d = smin(d, q, .8); } // ears
  d = smin(d, limb(x, y, z, [-2.2, -6, 0], [-4, -21, 0], 5.6 - w * .8, 6.3 - w * 1), 2.5); return smin(d, limb(x, y, a, [-3, -5, 6], [-.5, -18, 1.6], 1, 1.15 - w * .3), 1.8); };
const strands = (x, y, z, k) => { const a = atan2(z, x - 1); return sin(a * 30 + y * .5 + 6 * noise(x * .3, y * .16, z * .3)) * k + (noise(x * 1.1, y * .3, z * 1.5) - .5) * k * 2.4; };
export function head(skip = []) {
  const P = [], add = (name, f, lo, hi, h, mat, skin, x = {}) => P.push({ name, f, lo, hi, h, mat, skin, ...x }), man = faceF(0), young = faceF(1);
  const neck = (x, y, z) => blend([[B.spine, 1]], [[B.head, 1]], ss(143, 152, y));
  // The beard leaves the cheeks and the lower lip free. How long and how full it is, is set for each person in the shader.
  const beard = (x, y, z) => { const a = abs(z), up = -4.2 - 3.6 * ss(5.6, 1.8, a) + max(0, a - 5.4) * 2.6; let d = smax(man(x, y, z) - mix(.3, 1.6, ss(-4, -9.5, y)), y - up, 1); d = smax(d, -(x - .9 + (y + 9) * .22), 1); d = smax(d, -(y + 12.5), 1);
    d = smin(d, egg(x, y, z, 6.1, -12.4, 0, 3.9, 5.2, 4.9), 2.6); d = smin(d, limb(x, y, a, [4.6, -9, 4.3], [6.3, -14.4, 1.9], 1.7, 1.4), 2); d = smax(d, -egg(x, y, z, 9.4, -7.35, 0, 2, 1.05, 2.5), .7); return d + strands(x, y, z, .2); };
  const stache = (x, y, z) => { const a = abs(z), d = smin(limb(x, y, a, [9.05, -5.55, .35], [8.15, -6.55, 2.7], .62, .72), limb(x, y, a, [8.15, -6.55, 2.7], [6.9, -8.5, 3.9], .72, .55), .5); return d + sin(a * 7 + y * 2.4 + x) * .07 + (noise(x * 2, y * 1.2, z * 2.5) - .5) * .22; };
  const hair = (x, y, z) => { const a = abs(z); let d = smax(egg(x, y, z, -1.2, 2.6, 0, 9.95, 9.4, 7.95), y - 3.5, .8); d = smax(d, x - 3 + max(0, -y) * .8, .9); d = smax(d, -(y + 9.5), .8); return smin(d, limb(x, y, a, [3.4, 2, 7.05], [3, -7, 6.7], .8, .42), .8) + strands(x, y, z, .26); };
  const crop = (x, y, z) => smax(smax(egg(x, y, z, -1.2, 3.1, 0, 10.3, 9.6, 8.3), -(y + 6 - max(0, x + 3) * 1.15 - max(0, x - 4) * 1.2), .8), -(1e3), .1) + strands(x, y, z, .3); // the whole head of hair, for a boy
  const brow = w => (x, y, z) => { const a = abs(z), t = clamp((a - 1.2) / 4.2, 0, 1); return limb(x, y, a, [8.45 - w * .4, 2.42 + w * .1, 1.5], [8 - w * .4, 2.85, 3.3], .42 - w * .14, .52 - w * .2) < limb(x, y, a, [8 - w * .4, 2.85, 3.3], [6.35 - w * .3, 2.1, 5.3], .52 - w * .2, .2) ? limb(x, y, a, [8.45 - w * .4, 2.42 + w * .1, 1.5], [8 - w * .4, 2.85, 3.3], .42 - w * .14, .52 - w * .2) + (noise(x * 3, y * 3, z * 1.5) - .5) * .22 * (1 - w * .6) : limb(x, y, a, [8 - w * .4, 2.85, 3.3], [6.35 - w * .3, 2.1, 5.3], .52 - w * .2, .2) + (noise(x * 3, y * 3, z * 1.5) - .5) * .22 * (1 - w * .6) + t * 0; };
  const wind = (x, y, z, n, k) => { const a = atan2(z, x), p = (y + sin(a + 1) * 2.2 + sin(2 * a) * .8) / n, q = (y - sin(a - .8) * 2.6) / n, h = v => Math.sqrt(sin(v * PI) ** 2 + .07); return -k * (h(p) * .8 + h(q) * .4) - (noise(x * .3, y * .6, z * .3) - .5) * .45 - .1 * sin(p * PI * 5 + noise(x * .2, y * .2, z * .2) * 4); };
  const turban = (x, y, z) => { let d = egg(x, y, z, -1.3, 7.3, 0, 11, 6.6, 9.3); d = smin(d, egg(x, y, z, -1.6, 11, 0, 8.4, 5, 7.2), 2.5); d = smax(d, -(y - 3.7 + x * -.11), 1.6); return d + .7 + wind(x, y, z, 4, 1.15); };
  const migbaas = (x, y, z) => { let d = egg(x, y, z, -1.2, 7, 0, 10.8, 13, 9.2); d = smax(d, -(y - 3.6 + x * -.1), 1.4); return d + .7 + wind(x, y, z, 3.4, 1.05); };
  // wound round and round like a bandage, wide and low, high enough in front that some hair shows between it and the tzitz (Klei Hamikdash 10:3)
  const mitznefes = (x, y, z) => { const a = atan2(z, x); let d = egg(x, y, z, -1.6, 11.4, 0, 12.8, 6.2, 11.2); d = smax(d, -(y - 8.4 + x * .02), 1.5); d = smin(d, smax(egg(x, y, z, -1.2, 5.5, 0, 10.4, 9, 8.6), -(y - 7.6 - min(0, x - 2) * .5), 1), 1.5); return d + .5 + wind(x, y, z, 3.2, .8) - .2 * sin(a * 3 + y); };
  const cap = (x, y, z) => { let d = egg(x, y, z, -1.6, 4.4, 0, 10.6, 9.2, 8.7); d = smax(d, -(y - 4.6 - x * .1), .8); return d + .1 - .3 * Math.sqrt(sin(atan2(z, x) * 4) ** 2 + .02) - .1 * sin(y * 5); };
  const drape = (x, y, z) => { let d = limb(x, y, z, [-7, 4, 0], [-11, -22, 0], 5.5, 8); d = max(d, abs(hypot(x + 1, z) - (11 - y * .1)) - .9); d = smax(d, y - 5, 1); return smax(d, -(y + 27), .6) + sin(z * 1.1 + y * .05) * .35; };
  // colors of the face: lips, and dark inside the mouth
  const color = w => (x, y, z) => { x -= HX; y -= HY; const a = abs(z), m = mouthY(a); if (x > 6 && x < 8.75 - a * a * .19 + (abs(y - m) < .12 ? .02 : -9) && a < 2.6 && abs(y - m) < .35) return MAT.mouth; return x > 7.3 && a < 2.75 && y < -6.02 - .16 * a - .22 * Math.exp(-((a / .4) ** 2)) + .03 * a * a && y > -8.42 + .16 * a * a ? MAT.lip : MAT.skin; };
  const near = (x, y, z) => x - HX > 6.8 && abs(z) < 2.9 && abs(y - HY - mouthY(abs(z))) < .45, skinLod = { near: .035, mid: .16, far: .6 };
  add('face', H(man), ...headBox([-11, -21, -10], [12.5, 12, 10]), .3, color(0), neck, { lod: skinLod, lock: near, not: ['turban', 'cap', 'hair'], sink: 2.4, cut: (x, y, z) => y > HY + 7.2 || (y > HY + 4.6 && x < HX - 2) });
  add('faceB', H(man), ...headBox([-11, -21, -10], [12.5, 12, 10]), .3, color(0), neck, { lod: skinLod, lock: near, alone: 1, sink: 2.4, cut: (x, y, z) => y > HY + 7.2 || (y > HY + 4.6 && x < HX - 2) }); // without a beard over it
  add('faceY', H(young), ...headBox([-11, -21, -10], [12.5, 12, 10]), .3, color(1), neck, { lod: skinLod, lock: near, alone: 1, sink: 2.4, cut: (x, y, z) => y > HY + 8 });
  add('beard', H(beard), ...headBox([-1, -22, -8.5], [12.5, 1, 8.5]), .5, MAT.hair, rigid(B.head), { lod: { near: .06, mid: .25, far: .7 }, not: ['drape', 'stache'] });
  add('stache', H(stache), ...headBox([5, -10, -5.5], [10.5, -4, 5.5]), .3, MAT.stache, rigid(B.head), { lod: { near: .04, mid: .14, far: .4 }, keep: 1 });
  add('hair', H(hair), ...headBox([-12, -11, -10], [5.5, 5, 10]), .65, MAT.hair, rigid(B.head), { lod: { near: .06, mid: .25, far: .8 }, not: ['turban', 'drape'], cut: (x, y, z) => y > HY + 5.5 });
  add('crop', H(crop), ...headBox([-13, -8, -10], [11, 14, 10]), .6, MAT.hair, rigid(B.head), { lod: { near: .06, mid: .25, far: .8 }, alone: 1, cut: (x, y, z) => y > HY + 8.4 });
  add('brows', H(brow(0)), ...headBox([5.5, 1, -6], [9.4, 3.8, 6]), .22, MAT.hair, rigid(B.head), { keep: 1, noAO: 1, lod: { near: .02, mid: .08, far: .2 } });
  add('browsY', H(brow(1)), ...headBox([5.2, 1, -6], [9.2, 3.8, 6]), .2, MAT.hair, rigid(B.head), { keep: 1, noAO: 1, lod: { near: .02, mid: .08, far: .2 }, alone: 1 });
  add('turban', H(turban), ...headBox([-14, 0, -12], [12, 17, 12]), .75, MAT.wrap, rigid(B.head), { keep: 1, lod: { near: .08, mid: .3, far: .9 }, not: ['cap'] });
  add('drape', H(drape), ...headBox([-22, -28, -11], [-4, 6, 11]), 1, MAT.wrap, (x, y, z) => blend([[B.spine, 1]], [[B.head, 1]], ss(132, 156, y)), { sink: 1.5, lod: { near: .08, mid: .3, far: .9 } });
  add('migbaas', H(migbaas), ...headBox([-13, 1, -11], [11, 21, 11]), .75, MAT.wrap, rigid(B.head), { keep: 1, alone: 1, lod: { near: .08, mid: .3, far: .9 } });
  add('mitznefes', H((x, y, z) => mitznefes(x, y - 1.9 * ss(-9, 4, x), z)), ...headBox([-16, 1, -13], [13, 22, 13]), .75, MAT.wrap, rigid(B.head), { keep: 1, alone: 1, lod: { near: .08, mid: .3, far: .9 } });
  add('cap', H(cap), ...headBox([-13, 2, -10], [10, 14.5, 10]), .7, MAT.wrap, rigid(B.head), { keep: 1, alone: 1, lod: { near: .06, mid: .25, far: .9 } });
  // Eyeballs: rings round the direction of the look, so that the iris and pupil have crisp edges, and a small light in each. Lids: a shell that turns down over the ball, with lashes on its edge.
  const [ex, ey, ez, er] = EYE, eyes = { P: [], N: [], M: [], I: [] }, lids = { P: [], N: [], M: [], I: [] }, ring = [[0, 5], [.3, 5], [.3, 4], [.66, 4], [.66, 3], [1, 3], [1.5, 3]], n = 16;
  for (const s of [-1, 1]) { const b = eyes.P.length / 3; for (const [a, m] of ring) for (let i = 0; i < n; i++) { const t = i / n * 2 * PI, v = [cos(a), sin(a) * sin(t), sin(a) * cos(t)]; eyes.P.push(HX + ex + v[0] * er, HY + ey + v[1] * er, s * ez + v[2] * er); eyes.N.push(...v); eyes.M.push(m); } for (let r = 0; r < ring.length - 1; r++) for (let i = 0; i < n; i++) { const p = b + r * n + i, q = b + r * n + (i + 1) % n; eyes.I.push(p, q, p + n, q, q + n, p + n); }
    { const c = eyes.P.length / 3, g = [cos(.36), .24, .26]; for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * PI, v = [g[0], g[1] + .1 * sin(t), g[2] + .1 * cos(t)], l = hypot(...v); eyes.P.push(HX + ex + v[0] / l * (er + .02), HY + ey + v[1] / l * (er + .02), s * ez + v[2] / l * (er + .02)); eyes.N.push(...v.map(q => q / l)); eyes.M.push(MAT.glint); } for (let i = 1; i < 5; i++) eyes.I.push(c, c + i, c + i + 1); }
    const c = lids.P.length / 3, cols = 13, rows = [[-.05, .3, 5], [.0, .13, 5], [.04, .1, 14], [.4, .1, 14], [.8, .1, 14], [1.2, .1, 14], [1.55, .08, 14]];
    for (const [f, r, m] of rows) for (let i = 0; i < cols; i++) { const az = (i / (cols - 1) - .5) * 2.5, e0 = .4 * cos(az * 1.15) - .03, f2 = e0 + f, R = er + r, v = [cos(f2) * cos(az), sin(f2), cos(f2) * sin(az) * s]; lids.P.push(HX + ex + v[0] * R, HY + ey + v[1] * R + (r > .2 ? .06 : 0), s * ez + v[2] * R); lids.N.push(...v); lids.M.push(m); }
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < cols - 1; i++) { const p = c + r * cols + i, q = p + cols; s > 0 ? lids.I.push(p, p + 1, q, p + 1, q + 1, q) : lids.I.push(p, q, p + 1, p + 1, q, q + 1); } }
  // the lids turn as one, so every vertex of them, lashes too, carries the number of the lid; lashes are told apart by their shade
  { const M = lids.M; lids.dark = M.map(m => m === 5); for (let i = 0; i < M.length; i++) M[i] = MAT.lid; }
  P.push({ name: 'eyes', raw: eyes, f: () => 1e9, lo: [0, 0, 0], hi: [0, 0, 0], h: 1, skin: rigid(B.head), keep: 1, noAO: 1, few: 1, lod: { near: 0, mid: .15 }, far: 1 }, { name: 'lids', raw: lids, f: () => 1e9, lo: [0, 0, 0], hi: [0, 0, 0], h: 1, skin: rigid(B.head), keep: 1, noAO: 1, few: 1, lod: { near: 0, mid: .1 }, far: 1, shades: lids.dark.map(d => d ? 0 : .85) });
  return P.filter(p => !skip.includes(p.name));
}

// ---- clothes. Every garment follows the body underneath (`core`), so that whatever is worn over it fits.
const prof = [[6, 19.5, 23.5], [45, 16.5, 21], [90, 14, 18.6], [106, 11.8, 16], [126, 12.6, 17.4], [135, 11.4, 16.6], [141, 9.4, 13.2], [146, 7.4, 9.4], [152, 6.4, 7]], R = (y, i) => { if (y <= prof[0][0]) return prof[0][i]; for (let k = 1; k < prof.length; k++) if (y < prof[k][0]) { const t = (y - prof[k - 1][0]) / (prof[k][0] - prof[k - 1][0]); return mix(prof[k - 1][i], prof[k][i], mix(t, t * t * (3 - 2 * t), .35)); } return prof[8][i]; };
const ridge = v => { const s = Math.sqrt(sin(v) ** 2 + .015); return 1 - s * s * .35 - s * .65; };
const folds = (th, y, sd) => { const low = ss(104, 12, y), hi = ss(108, 128, y), n = 2.2 * noise(th * 1.3 + 7 + sd, y * .018, sd); return low * (2.7 * ridge(th * 4.5 + n + y * .006) + 1.5 * ridge(th * 8.5 - n * 1.7 + 1 + sd)) + hi * .7 * ridge(th * 5 + y * .09 + n) + Math.exp(-(((y - 103) / 9) ** 2)) * .55 * (.5 + .5 * sin(th * 22 + n * 3)); };
const core = (x, y, z, g, sd, f = 1) => { const a = R(y, 1) + g, b = R(y, 2) + g, k = hypot(x / a, z / b), th = atan2(z / b, x / a); return (k - 1) * min(a, b) * .97 - f * folds(th, y, sd) + mix(.9, .2, ss(98, 110, y)); };
const A = s => s < 0 ? ARM[0] : flip(ARM[0]), E = s => s < 0 ? ARM[1] : flip(ARM[1]), W = s => s < 0 ? ARM[2] : flip(ARM[2]);
// A tube down the arm that ends in an open cuff `t1` of the way along the forearm, or before the elbow when `t1` is negative.
const tube = (r0, r1, r2, t1, wall) => (x, y, z) => { const s = z < 0 ? -1 : 1, a = A(s), e = E(s), h = W(s), fore = t1 > 0, p = fore ? e : a, q = fore ? h : e, T = fore ? t1 : 1 + t1, l = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), u = ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1]) + (z - p[2]) * (q[2] - p[2])) / l, end = u - T * l, c = [mix(p[0], q[0], 1.25), mix(p[1], q[1], 1.25), mix(p[2], q[2], 1.25)];
  let d = fore ? smin(limb(x, y, z, a, e, r0, r1), limb(x, y, z, e, c, r1, r2), 3) : limb(x, y, z, a, c, r0, r2); const n = 2 * noise(x * .1, y * .1, z * .1), w = hypot(x - a[0], y - a[1], z - a[2]);
  d += .8 - .75 * ridge(w * .22 + n + z * .03 * s) - .6 * ridge(w * .12 - n * 1.6 + x * .12); d = smax(d, end + sin(x * .5) * .4, .8); return smax(d, -max(d + wall, -(end + 5)), .8); };
// ---- which bones move what
const legs = (x, y, z, most) => { const t = most * ss(94, 34, y), r = ss(-9, 9, z), k = ss(58, 30, y) * .8; return [[B.hips, 1 - t], [B.legL, t * (1 - r) * (1 - k)], [B.shinL, t * (1 - r) * k], [B.legR, t * r * (1 - k)], [B.shinR, t * r * k]]; };
const trunk = (x, y, z, most = .8) => { if (y < 94) return legs(x, y, z, most); const s = ss(94, 116, y), h = ss(143, 153, y); return [[B.hips, 1 - s], [B.spine, s * (1 - h)], [B.head, s * h]]; };
const along = (x, y, z, s) => { const a = A(s), e = E(s), u = e.map((c, i) => c - a[i]), l = hypot(...u); return [((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / l, l]; };
const armW = (x, y, z) => { const s = z < 0 ? -1 : 1, [t, l] = along(x, y, z, s), f = ss(l - 6, l + 6, t); return s < 0 ? [[B.armL, 1 - f], [B.foreL, f]] : [[B.armR, 1 - f], [B.foreR, f]]; };
const clothW = (body, arm, most) => (x, y, z) => { const s = z < 0 ? -1 : 1, [t] = along(x, y, z, s); return blend(trunk(x, y, z, most), armW(x, y, z), ss(-7, 9, body(x, y, z) - arm(x, y, z) + min(0, (t - 8) * .55) + 1)); };

export function body(kind) { // 'man', 'plain' (no mantle), 'kohen', 'woman'
  const P = [], add = (name, f, lo, hi, h, mat, skin, x = {}) => P.push({ name, f, lo, hi, h, mat, skin, ...x }), w = kind === 'woman', kohen = kind === 'kohen', L = (near, mid, far) => ({ near, mid, far });
  const by = kohen ? 112 : 106, bh = kohen ? 5.6 : 2.6, hem = kohen ? 7 : 8, cinch = y => 1.6 * Math.exp(-(((y - by + 1) / (kohen ? 6 : 4)) ** 2)); // the belt pulls the cloth in, and it blouses above
  const tunicBody = (x, y, z) => smax(smax(core(x, y, z, 0, 1) + cinch(y), hem + sin(atan2(z, x) * 5) * .7 - y, 1.2), y - 149, 2);
  const slv = kohen ? tube(6.6, 6, 6.8, .86, 3) : tube(6.6, 6, 9.2, .82, 3), tunic = (x, y, z) => smin(tunicBody(x, y, z), slv(x, y, z), mix(.4, 7, ss(124, 138, y)));
  add('tunic', tunic, [-27, 5, -46], [27, 151, 46], 1.5, (x, y, z) => !w && !kohen && y > hem + 3.4 && y < hem + 6 ? MAT.band : MAT.robe, clothW(tunicBody, slv, .8), { sink: 1.6, lod: L(.12, .5, 1.6) });
  if (kind === 'man' || w) {
    const cloakBody = (x, y, z) => { const th = atan2(z, x), a = abs(th), g = mix(5.2, 2.6, ss(20, 128, y)), d = core(x, y, z, g, 5); if (w) return smax(d, 14 + 4 * cos(th * 2) - y, 1.3);
      const open = mix(.34, .62, ss(125, 30, y)) + .05 * sin(y * .09), arc = (a - open) * (R(y, 2) + 3), low = 44, round = arc < 16 ? low + 16 - Math.sqrt(max(0, 256 - (16 - max(arc, 0)) ** 2)) : low; return smax(smax(d, x > -4 ? -arc : -9, 1.4), round - y, 1.2); }; // the corners in front are round, so it needs no tzitzis
    const cap = tube(8.4, 8.8, 12, -.06, 3), yoke = (x, y, z) => limb(x, y, abs(z), [-1.5, 141, 3], [-1, 137.5, 15.8], 7.2, 8), mantle = (x, y, z) => { const th = abs(atan2(z, x)); let d = smin(cloakBody(x, y, z), smin(cap(x, y, z), smax(yoke(x, y, z), !w && x > -3 ? 6.2 - abs(z) : -9, 1.4), 3), mix(.5, 6, ss(112, 130, y))); d = smax(d, y - 149.5, 1.5); return smax(d, -limb(x, y, z, [-1, 138, 0], [1, 158, 0], 6.6, 9.4), 1.2) + th * 0; };
    add('mantle', mantle, [-30, 10, -42], [30, 153, 42], 1.5, (x, y, z) => !w && y < 52 && y > 47 ? MAT.band : MAT.mantle, clothW(cloakBody, cap, .72), { sink: .8, lod: L(.12, .5, 1.6) });
  }
  if (!w) { // the belt, or the avnet: 32 amos of it, wound round
    const row = (x, y, z) => { const th = atan2(z, x); return (y - by + sin(th * 2 + 1) * .5) / (kohen ? 2.8 : 2.6); };
    const belt = (x, y, z) => { const a = R(y, 1) + 1.1, b = R(y, 2) + 1.1, k = hypot(x / a, z / b), r = row(x, y, z); let d = (k - 1) * min(a, b); d = smax(d, abs(y - by + sin(atan2(z, x) * 2 + 1) * .5) - bh, 1) - .55 * abs(sin(r * PI)) ** .6;
      d = smin(d, egg(x, y, z, a + .8, by, 2.5, 2, 2.4, 2.6), 1); for (const [zz, l] of kohen ? [[1.2, 78], [5, 72]] : [[1.5, 30], [4.4, 25]]) { const t = clamp((by - y) / l, 0, 1), cx = mix(a + 1, R(by - l, 1) + (kohen ? 2.6 : 2.3), t) + sin(t * 5 + zz) * .4; d = smin(d, box(x - cx, y - (by - l / 2), z - zz - t * 1.2 * (zz - 2), .55, l / 2, kohen ? 1.9 : 1.2, .45), .5); } return d; };
    add('belt', belt, [-17, by - (kohen ? 82 : 34), -22], [24, by + 9, 22], .75, (x, y, z) => { if (!kohen) return MAT.belt; if (y < by - bh - 1.5) return Math.floor((by - y) / 3.2) % 2 ? MAT.belt : MAT.belt2; return Math.floor(row(x, y, z) + 50) % 2 ? MAT.belt : MAT.belt2; }, (x, y, z) => trunk(x, y, z, .8), { keep: kohen, lod: L(.08, .35, 1) });
  }
  if (w) { const veil = (x, y, z) => { let d = egg(x, y, z, -1.5, 3.4, 0, 11, 9.7, 8.9); d = smin(d, limb(x, y, z, [-3, 0, 0], [-4, -16, 0], 9.3, 11), 4); d = smin(d, egg(x, y, z, -3, -19.5, 0, 16, 9.5, 22.5), 6); d = smax(d, -egg(x, y, z, 11, -1.5, 0, 9.4, 8.2, 6.5), 1.2); d = smax(d, -egg(x, y, z, 11, -13, 0, 5, 5, 3), 1.6); const th = atan2(z, x); return d + .5 - 1.1 * ridge(th * 6 + y * .13 + 2.6 * noise(x * .1, y * .1, z * .1)) * ss(5, -14, y) - .35 * ridge(y * .5 + th * 2) * ss(2, 8, y); };
    add('veil', H(veil), ...headBox([-22, -31, -26], [16, 14.5, 26]), 1.1, MAT.wrap, (x, y, z) => blend([[B.spine, 1]], [[B.head, 1]], ss(138, 156, y)), { sink: 1.4, lod: L(.1, .4, 1.3) }); }
  if (!w) for (const s of [-1, 1]) limbs(s, add);
  return P;
}
// Hands and feet, with bones in the fingers: three fingers move together, and the pointing finger and the thumb by themselves.
function limbs(s, add) {
  const hand = (x, y, z) => { x -= ARM[2][0]; y -= ARM[2][1]; z = -z * s - ARM[2][2]; const { X, Y, Z } = HAND, u = x * X[0] + y * X[1] + z * X[2], v = x * Y[0] + y * Y[1] + z * Y[2], t = x * Z[0] + y * Z[1] + z * Z[2];
    let d = limb(u, v, t * .85, [-16, 0, 0], [-.5, 0, 0], 3.7, 2.4); d = smin(d, box(u - 4.6, v - .1, t, 5, 3.9 - .1 * u * .4, 1.3, 1.25), 2); d = smin(d, egg(u, v, t, 3.6, 2.1, -.9, 3, 1.5, 1.3), 1.2);
    [[2.9, 7.1], [1, 7.9], [-.95, 7.3], [-2.75, 5.7]].forEach(([c, n], i) => { const cu = -.55 - i * .15, a = [8.8 - abs(c - .6) * .35, c, 0], b = [a[0] + n * .46, c * 1.04, cu], e = [a[0] + n * .75, c * 1.05, cu * 2.2], f = [a[0] + n * .93, c * 1.05, cu * 3.4]; d = smin(d, min(min(limb(u, v, t, a, b, .95, .84), limb(u, v, t, b, e, .84, .76), limb(u, v, t, e, f, .76, .62)), ball(u, v, t, ...b, .93)), .42); });
    d = smin(d, limb(u, v, t, [1.6, 2.4, -.6], [5.2, 5, -1.9], 1.35, 1.05), 1.3); return smin(d, limb(u, v, t, [5.2, 5, -1.9], [8.4, 5.7, -2.7], 1.02, .75), .3); };
  const up = s < 0 ? 0 : 5, bones = (x, y, z) => { const wrist = ss(97.5, 93, y); x -= ARM[2][0]; y -= ARM[2][1]; z = -z * s - ARM[2][2]; const { X, Y } = HAND, u = x * X[0] + y * X[1] + z * X[2], v = x * Y[0] + y * Y[1] + z * Y[2], thumb = ss(3.6, 4.6, v - max(0, u - 6) * .1) * ss(1.5, 4, u) * (u < 10.5 ? 1 : 0), f = ss(8, 9.6, u) * (1 - thumb), g = ss(11.4, 13, u), p = ss(1.85, 2.05, v);
    const palm = [[s < 0 ? B.foreL : B.foreR, 1 - wrist], [s < 0 ? B.handL : B.handR, wrist * (1 - f) * (1 - thumb)]]; return [...palm, [B.thumbL + up, wrist * thumb], [B.fingL + up, wrist * f * (1 - g) * (1 - p)], [B.tipL + up, wrist * f * g * (1 - p)], [B.pointL + up, wrist * f * (1 - g) * p], [B.ptipL + up, wrist * f * g * p]]; };
  add(s < 0 ? 'handL' : 'handR', hand, [-3, 72, s < 0 ? -56 : 33], [18, 102, s < 0 ? -33 : 56], .5, MAT.skin, bones, { lod: { near: .05, mid: .25, far: .8 } });
  const foot = (x, y, z) => { z = (z - s * 9.5) * s - x * .1; let d = egg(x, y, z, -4, 3.4, 0, 4.4, 4, 3.4); d = smin(d, limb(x, y, z, [-3, 7, 0], [9, 2.6, .2], 3.5, 2.4), 2.5); d = smin(d, egg(x, y, z, 9.5, 2.2, .2, 5.5, 2.2, 4.7), 2); d = smin(d, limb(x, y, z, [-3, 6, 0], [-2.2, 32, -.4], 3.5, 5.4), 3); d = smin(d, limb(x, y, z, [-2.2, 32, -.4], [1, 50, -.5], 5.4, 5.8), 3); d = smin(d, ball(x, y, abs(z), -2.6, 7.6, 2.9, 1.1), 1); d = smax(d, -egg(x, y, z, 3, -.6, -3.6, 5, 1.9, 2.3), 1); [[-3, 15.7, 1.5], [-.75, 15.9, 1.02], [1.15, 15, .95], [2.85, 13.8, .9], [4.4, 12.4, .85]].forEach(([c, l, r]) => { d = smin(d, limb(x, y, z, [9.5, 2.2, c * .9], [l, r + .15, c], r * 1.05, r), .4); }); return smax(smax(d, -y, .5), y - 25, 1.5); };
  const shin = s < 0 ? B.shinL : B.shinR, ankle = s < 0 ? B.footL : B.footR, fw = (x, y) => { const t = ss(13, 7, y); return [[shin, 1 - t], [ankle, t]]; };
  add(s < 0 ? 'footL' : 'footR', foot, [-10, -.5, s < 0 ? -18 : 2], [19, 36, s < 0 ? -2 : 18], .7, (x, y) => y > 20.5 ? MAT.robe : MAT.skin, fw, { keep: 1, lod: { near: .06, mid: .3, far: .9 } });
}
// Shoes go over the feet, so they are baked apart from them.
export const shoes = () => [-1, 1].map(s => { const foot = (x, y, z) => { z = (z - s * 9.5) * s - x * .1; let d = egg(x, y, z, -4, 3.4, 0, 4.4, 4, 3.4); d = smin(d, limb(x, y, z, [-3, 7, 0], [9, 2.6, .2], 3.5, 2.4), 2.5); d = smin(d, egg(x, y, z, 9.8, 2.2, .3, 6, 2.4, 5), 2); return smin(d, limb(x, y, z, [-3, 6, 0], [-1, 30, -.5], 3.6, 5), 3); }, shin = s < 0 ? B.shinL : B.shinR, ankle = s < 0 ? B.footL : B.footR;
  return { name: s < 0 ? 'shoeL' : 'shoeR', f: (x, y, z) => { let d = smax(foot(x, y, z) - 1.1, y - 11 + x * .25, .8); const zz = (z - s * 9.5) * s - x * .1; d = smin(d, smax(max(egg(x, 0, zz, 4.5, 0, 0, 14, 9, 5.6), y - 1.6), -y - .2, .4), .5); for (const q of [3, 6.5]) d = smin(d, abs(hypot(x - q, 0) - .1) + max(0, foot(x, y, zz * s + s * 9.5 + x * .1) - 1.6), .4) + 0; return d; }, lo: [-11, -.5, s < 0 ? -19 : 1], hi: [21, 14, s < 0 ? -1 : 19], h: .85, mat: MAT.shoe, skin: (x, y) => { const t = ss(13, 7, y); return [[shin, 1 - t], [ankle, t]]; }, keep: 1, lod: { near: .08, mid: .3, far: .9 } }; });

// ---- the garments of the Kohen Gadol that go over the kesones and avnet, after the Rambam, Klei Hamikdash 9
export function gadol() {
  const P = [], add = (name, f, lo, hi, h, mat, skin, x = {}) => P.push({ name, f, lo, hi, h, mat, skin, keep: 1, ...x }), L = (near, mid, far) => ({ near, mid, far }), hug = (x, y, z, g, f = .35) => core(x, y, z, g, 1, f), side = (x, z) => abs(atan2(z, x)); // 0 in front, PI behind
  // The me'il: no sleeves, joined at the neck and open down both sides, so there is a front and a back. Bells and pomegranates hang from the hem.
  const low = 17, meilBody = (x, y, z) => { const d = hug(x, y, z, 3.4 + 1.6 * ss(120, 40, y), .9), a = side(x, z), gap = abs(a - PI / 2) * (R(y, 2) + 4) - mix(9.5, 3.5, ss(118, 134, y)) * ss(142, 128, y); let q = smax(smax(d, -(d + 2.4), .6), low - y, 1); q = smax(q, -gap, 1.2); return q; };
  const meilYoke = (x, y, z) => { let d = limb(x, y, abs(z), [-1.5, 140, 3], [-1, 137.5, 13], 8.2, 7.6); d = smax(d, abs(z) - 17.5, 1.5); return smax(d, 128 - y, 2); }, meil = (x, y, z) => { let d = smin(meilBody(x, y, z), meilYoke(x, y, z), 4); d = smax(d, y - 149, 1.5); return smax(d, -limb(x, y, z, [-1, 140, 0], [1, 158, 0], 6.8, 9), 1); };
  const meilW = (x, y, z) => trunk(x, y, z, .74);
  add('meil', meil, [-32, 14, -36], [32, 152, 36], 1.35, MAT.blue, meilW, { lod: L(.1, .45, 1.4) });
  const spots = []; for (const f of [0, PI]) for (let i = 0; i < 18; i++) { const u = (i + .5) / 18 * 2 - 1, th = f + u * 1.32, a = R(low, 1) + 5.6, b = R(low, 2) + 5.6; spots.push([a * cos(th), b * sin(th), i]); }
  const drop = (x, y, z, bell) => { let d = 1e9; for (const [px, pz, i] of spots) { if ((i % 2 === 0) !== bell) continue; const dx = x - px, dz = z - pz; if (abs(dx) > 3 || abs(dz) > 3) { d = min(d, hypot(dx, dz) - 2); continue; } const r = hypot(dx, dz); d = min(d, bell ? max(smin(egg(dx, y, dz, 0, 14, 0, 1.05, 1.5, 1.05), r - .35 + max(0, 12.8 - y) * .1, .3), -(y - 12.2)) : smin(ball(dx, y, dz, 0, 13.8, 0, 1.25), max(r - .55, abs(y - 12.1) - .5), .3)); } return d; };
  add('bells', (x, y, z) => drop(x, y, z, true), [-29, 11, -33], [29, 17, 33], .4, MAT.gold, meilW, { noAO: 1, lod: L(.08, .3, .9) }); add('rimonim', (x, y, z) => drop(x, y, z, false), [-29, 11, -33], [29, 17, 33], .45, (x, y, z) => [MAT.stone + 1, MAT.stone + 6, MAT.stone + 11][Math.floor(abs(atan2(z, x)) * 7) % 3] , meilW, { noAO: 1, lod: L(.08, .3, .9) });
  // The ephod: behind, from the height of the elbows to the feet, as wide as the back; its band goes round over the me'il, and two straps go up to the shoulders.
  const ep = (x, y, z) => { const d = hug(x, y, z, 5.2 + 1.8 * ss(110, 30, y), .8), shell = smax(d, -(d + 1), .4), back = smax(smax(shell, x + 1 - max(0, 0), 1), max(abs(z) - 19, max(y - 119, 11 - y)), .8), band = smax(smax(d - .5, -(d + 1), .3), abs(y - 113.5) - 3.3, .5);
    const straps = (() => { const a = abs(z), up = smax(limb(x, y, a, [-1.5, 140, 9.6], [-1, 139, 10.6], 9.2, 9.2) - .6, -(limb(x, y, a, [-1.5, 140, 9.6], [-1, 139, 10.6], 9.2, 9.2) + .5), .3), fr = smax(shell, 111 - y, .5); return smax(min(y > 137 ? up : fr, 1e9), max(abs(a - 10.2) - 2.6, y < 111 ? 9 : -9), .5); })(); return min(smin(back, band, .6), straps); };
  add('ephod', ep, [-34, 9, -34], [26, 152, 34], .95, MAT.weave, meilW, { lod: L(.1, .5, 1.6) });
  // two shoham stones on the shoulders, square, set in gold
  const sho = (g, x, y, z) => box(x + 1, y - 149.3 + (abs(z) - 10) * .22, abs(z) - 10.2, 2.5 + g, .9 + g * .2, 2.5 + g, .35), spineW = rigid(B.spine);
  add('shohamSet', (x, y, z) => smax(sho(.55, x, y, z), -sho(0, x, y - 1.2, z), .1), [-6, 146, -15], [4, 153, 15], .4, MAT.gold, spineW, { lod: L(.06, .3, 1) }); add('shoham', (x, y, z) => smax(sho(-.05, x, y - .75, z), -(y - 147), .1), [-6, 146, -15], [4, 154, 15], .45, MAT.stone + 10, spineW, { lod: L(.06, .3, 1) });
  // The choshen: a zeres square, four rows of three stones, gold chains up to the shoulders and techeiles cords down to the ephod
  const cx = 19.6, cy = 126.5, at = (x, y) => x - cx + (cy - y) * -.05, plate = (x, y, z) => box(at(x, y) + z * z * .012, y - cy, z, .8, 11, 11, .5); const chain = (x, y, z) => { const a = abs(z); return min(limb(x, y, a, [cx - .3, cy + 10, 10], [13.4, 142, 10.4], .42), limb(x, y, a, [13.4, 142, 10.4], [4, 149.3, 10.2], .42)) + .12 * sin(y * 5); };
  const sx = [6.4, 0, -6.4], cell = (x, y, z, g, deep = 0) => { let d = 1e9; for (let r = 0; r < 4; r++) for (const s of sx) d = min(d, box(at(x, y) + z * z * .012 - .9 - deep, y - (cy + 7.6 - r * 5.05), z - s, .75 + g * .3 + deep, 1.75 + g, 2.35 + g, .5)); return d; };
  add('choshen', (x, y, z) => smin(plate(x, y, z), chain(x, y, z), .2), [2, cy - 12, -13], [23, 151, 13], .55, (x, y, z) => y > cy + 11.2 || abs(z) > 10.2 || abs(y - cy) > 10.2 ? MAT.gold : MAT.weave, spineW, { lod: L(.08, .35, 1.1) });
  add('settings', (x, y, z) => smax(cell(x, y, z, .5), -cell(x, y, z, .02, 1.5), .08), [17, cy - 12, -13], [24, cy + 12, 13], .4, MAT.gold, spineW, { lod: L(.06, .3, 1) });
  add('stones', (x, y, z) => cell(x, y, z, -.04), [17, cy - 12, -13], [24, cy + 12, 13], .45, (x, y, z) => { const r = clamp(Math.round((cy + 7.6 - y) / 5.05), 0, 3), c = z < -3.2 ? 0 : z < 3.2 ? 1 : 2; return MAT.stone + r * 3 + c; }, spineW, { noAO: 1, lod: L(.05, .25, .9) }); // read from right to left, as Hebrew is, facing him: his left hand, at z < 0, is on the right of whoever looks at him
  // the tzitz: a gold plate two fingers high from ear to ear on the forehead, tied behind with techeiles
  const tz = (x, y, z) => { const r = hypot((x + 1.2) / 10.35, z / 8.3), d = (r - 1) * 8.6; return max(abs(d - .35) - .3, abs(y - 5.4 + x * .03) - 1.95); };
  add('tzitz', H((x, y, z) => smax(tz(x, y, z), -(x + 1.5), .2)), ...headBox([-3, 2, -10], [12, 9, 10]), .35, MAT.gold, rigid(B.head), { lod: L(.05, .25, .8) });
  add('cord', H((x, y, z) => { const r = hypot((x + 1.2) / 10.6, z / 8.6), d = (r - 1) * 8.6; return max(hypot(d - .2, y - 5.6) - .5, x + 1); }), ...headBox([-13, 3, -10], [0, 8, 10]), .4, MAT.blue, rigid(B.head), { lod: L(.06, .3, .8) });
  return P;
}
