// The people and the lamb, described as smooth solids. Origin between the feet, facing +x, centimetres.
import { abs, min, max, sin, cos, atan2, hypot, PI, clamp, mix, ss, smin, smax, ball, egg, limb, box, noise, cells } from './sdf.mjs';
export const BONE = { hips: 0, spine: 1, head: 2, armL: 3, foreL: 4, armR: 5, foreR: 6, legL: 7, shinL: 8, legR: 9, shinR: 10, handL: 11, handR: 12 };
export const JOINT = [[0, 92, 0], [-1, 102, 0], [-1.5, 146, 0], [-1, 138, -16.5], [-.5, 115.5, -30], [-1, 138, 16.5], [-.5, 115.5, 30], [0, 88, -9], [1, 47, -9], [0, 88, 9], [1, 47, 9], [5, 95, -39.5], [5, 95, 39.5]];
export const PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 4, 6];
export const MAT = { skin: 0, lip: 1, hair: 2, white: 3, iris: 4, pupil: 5, robe: 6, mantle: 7, belt: 8, belt2: 9, wrap: 10, nail: 11, band: 12, shoe: 13 };
const HX = 2.5, HY = 160.8; // centre of the head, level with the eyes
const B = BONE;

export function person(o) {
  const w = o.woman, kohen = o.kohen, beard = w ? 0 : o.beard ?? 1;
  // ---- head, in its own frame
  const face = (x, y, z) => { const a = abs(z); let d = egg(x, y, z, -1, 3.1, 0, 9.5, 8.6, 7.4);
    d = smin(d, egg(x, y, z, 2.1, -4.4, 0, 6.3, 7.4, 5.9), 3); d = smin(d, limb(x, y, a, [-1, -6, 4.9], [6.4, -10, 1.4], 1.5, 1.7), 2.4); d = smin(d, ball(x, y, z, 6.7, w ? -9.6 : -10, 0, w ? 1.7 : 2.1), 2.2);
    d = smin(d, limb(x, y, a, [7.75, 1.75, .8], [6.1, 1.9, 4.7], w ? .7 : 1, .8), 1.5); d = smin(d, egg(x, y, a, 5.3, -2.6, 4.4, 2, 1.7, w ? 1.3 : 1.8), 2.2); d = smin(d, egg(x, y, z, 6.6, -6.7, 0, 2.3, 2.7, 3.2), 1.8);
    d = smax(d, -egg(x, y, a, w ? 9.2 : 8.9, -.1, 3.25, 1.9, 1.25, 1.75), 1.3);
    d = smin(d, limb(x, y, z, [7.9, 1.2, 0], [w ? 9.55 : 10.4, -3.3, 0], .62, w ? .8 : 1), 1.1); d = smin(d, ball(x, y, z, w ? 9.6 : 10.45, -3.5, 0, w ? .82 : 1.05), .7); d = smin(d, egg(x, y, a, 9.2, -4, 1.3, 1.1, .75, .7), .55); d = smax(d, -egg(x, y, a, w ? 9 : 9.6, -4.6, .72, .6, .5, .38), .3);
    d = smin(d, limb(x, y, a, [9.05, -6.45, 0], [7.75, -6.85, 2.3], .5, .2), .55); d = smin(d, limb(x, y, a, [8.85, -7.55, 0], [7.7, -7.1, 2.1], .6, .2), .5); d = smax(d, -limb(x, y, a, [9.6, -6.95, 0], [8, -6.97, 2.5], .16, .1), .3); d = smax(d, -egg(x, y, z, 9.5, -5.4, 0, .5, .8, .35), .5);
    // eyelids over the eyeball
    const e = ball(x, y, a, 6.35, 0, 3.2, 1.42), slit = egg(x, y, a, 7.7, -.2, 3.25, 1.7, .55, 1.36); d = smin(d, smax(e, -slit, .12), .35);
    // ears
    const t = .35, ex = x + 1.2, ey = y + 1.2, ez = a - 7.55, rx = ex * cos(t) + ez * sin(t), rz = -ex * sin(t) + ez * cos(t); let q = egg(rx, ey, rz, 0, 0, 0, 1.9, 3.1, .7); q = smax(q, -egg(rx, ey, rz, .4, .3, .75, 1.1, 2.1, .5), .4); d = smin(d, q, .8);
    // neck
    d = smin(d, limb(x, y, z, [-2.2, -6, 0], [-4, -21, 0], w ? 5 : 5.7, w ? 5.4 : 6.4), 2.5); d = smin(d, limb(x, y, a, [-3, -5, 6], [-.5, -18, 1.6], 1, 1.2), 1.8); return d; };
  const H = f => (x, y, z) => f(x - HX, y - HY, z), strands = (x, y, z, k) => { const a = atan2(z, x - 1); return sin(a * 34 + y * .55 + 3 * noise(x * .3, y * .16, z * .3) * 2) * k + (noise(x * 1.1, y * .32, z * 1.5) - .5) * k * 2.2; };
  const L = o.long ? 1 : 0;
  const beardF = (x, y, z) => { const a = abs(z); let d = smax(face(x, y, z) - mix(.55, 1.7, ss(-3, -9, y)), y + 3.4 - max(0, a - 4.2) * 1.55, .9); d = smax(d, -(x - 1.2 + (y + 9) * .2), 1); d = smax(d, -(y + 12), 1);
    d = smin(d, egg(x, y, z, 6.2, -12 - L * 3, 0, 3.7, 5 + L * 4.6, 4.8 - L * .4), 2.4); d = smin(d, limb(x, y, a, [5, -9, 4], [6.4, -14 - L * 4, 1.8], 1.7, 1.3), 1.8);
    d = smax(d, -egg(x, y, z, 9.6, -7.05, 0, 1.7, .72, 2.1), .5); d = smin(d, limb(x, y, a, [9.25, -5.55, .3], [7.6, -8, 3.5], .72, .85), .6); return d + strands(x, y, z, .19); };
  const hairF = (x, y, z) => { const a = abs(z); let d = smax(egg(x, y, z, -1.2, 2.6, 0, 9.9, 9.4, 7.9), y - 3.5, .8); d = smax(d, x - 3.4 + max(0, -y) * .75, .9); d = smax(d, -(y + 9.5), .8); if (!w) d = smin(d, limb(x, y, a, [3.6, 2, 7], [3.2, -6.5 - 2, 6.6], .75, .4), .8); return d + strands(x, y, z, .24); };
  const browF = (x, y, z) => limb(x, y, abs(z), [8.05, 2.05, 1.3], [6.5, 2.35, 4.9], .52, .24) + (noise(x * 3, y * 3, z * 1.5) - .5) * .25;
  // ---- head coverings
  const wind = (x, y, z, n, k) => { const a = atan2(z, x), p = (y + sin(a + 1) * 2.2 + sin(2 * a) * .8) / n, q = (y - sin(a - .8) * 2.6) / n; const h = v => Math.sqrt(sin(v * PI) ** 2 + .07); return -k * (h(p) * .8 + h(q) * .4) - (noise(x * .3, y * .6, z * .3) - .5) * .45 - .1 * sin(p * PI * 5 + noise(x * .2, y * .2, z * .2) * 4); };
  const turban = (x, y, z) => { let d = egg(x, y, z, -1.3, 7.3, 0, 11, 6.6, 9.3); d = smin(d, egg(x, y, z, -1.6, 11, 0, 8.4, 5, 7.2), 2.5); d = smax(d, -(y - 2.9 + (x) * -.11), 1.6); return d + .7 + wind(x, y, z, 4, 1.15); };
  const migbaas = (x, y, z) => { let d = egg(x, y, z, -1.2, 7, 0, 10.8, 13, 9.2); d = smax(d, -(y - 2.7 + x * -.1), 1.4); return d + .7 + wind(x, y, z, 3.4, 1.05); };
  const drape = (x, y, z) => { let d = limb(x, y, z, [-7, 4, 0], [-11, -22, 0], 5.5, 8); d = max(d, abs(hypot((x + 1) * 1, z * 1) - (11 - y * .1)) - .9); d = smax(d, y - 5, 1); d = smax(d, -(y + 27), .6); return d + sin(z * 1.1 + y * .05) * .35; };
  // ---- body
  const prof = [[6, 19.5, 23.5], [45, 16.5, 21], [90, 14, 18.6], [106, 11.8, 16], [126, 12.6, 17.6], [135, 11.4, 17.2], [141, 9.4, 13.6], [146, 7.4, 9.4], [152, 6.4, 7]], R = (y, i) => { if (y <= prof[0][0]) return prof[0][i]; for (let k = 1; k < prof.length; k++) if (y < prof[k][0]) { const t = (y - prof[k - 1][0]) / (prof[k][0] - prof[k - 1][0]); return mix(prof[k - 1][i], prof[k][i], mix(t, t * t * (3 - 2 * t), .35)); } return prof[8][i]; };
  const ridge = v => { const s = Math.sqrt(sin(v) ** 2 + .015); return 1 - s * s * .35 - s * .65; };
  const folds = (th, y, sd) => { const low = ss(104, 12, y), hi = ss(108, 128, y); const n = 2.2 * noise(th * 1.3 + 7 + sd, y * .018, sd); return low * (2.7 * ridge(th * 4.5 + n + y * .006) + 1.5 * ridge(th * 8.5 - n * 1.7 + 1 + sd)) + hi * .7 * ridge(th * 5 + y * .09 + n) + Math.exp(-(((y - 103) / 9) ** 2)) * .55 * (.5 + .5 * sin(th * 22 + n * 3)); };
  const core = (x, y, z, g, sd) => { const a = R(y, 1) + g, b = R(y, 2) + g, k = hypot(x / a, z / b), th = atan2(z / b, x / a); const f = folds(th, y, sd); return (k - 1) * min(a, b) * .97 - f + mix(.9, .2, ss(98, 110, y)); };
  const cinch = y => 1.6 * Math.exp(-(((y - (kohen ? 111 : 106)) / (kohen ? 6 : 4)) ** 2)); // the belt pulls the cloth in, and it blouses above
  const hem = kohen ? 7 : 8;
  const tunicBody = (x, y, z) => smax(smax(core(x, y, z, 0, 1) + cinch(y), hem + sin(atan2(z, x) * 5) * .7 - y, 1.2), y - 149, 2);
  const A = s => JOINT[s < 0 ? B.armL : B.armR], E = s => JOINT[s < 0 ? B.foreL : B.foreR], W = s => JOINT[s < 0 ? B.handL : B.handR];
  // a tube down the arm that ends in an open cuff `t1` of the way along the forearm (or before the elbow when `t1` is negative)
  const tube = (r0, r1, r2, t1, wall) => (x, y, z) => { const s = z < 0 ? -1 : 1, a = A(s), e = E(s), h = W(s), fore = t1 > 0, p = fore ? e : a, q = fore ? h : e, T = fore ? t1 : 1 + t1, l = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), u = ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1]) + (z - p[2]) * (q[2] - p[2])) / l, end = u - T * l, c = [mix(p[0], q[0], 1.25), mix(p[1], q[1], 1.25), mix(p[2], q[2], 1.25)];
    let d = fore ? smin(limb(x, y, z, a, e, r0, r1), limb(x, y, z, e, c, r1, r2), 3) : limb(x, y, z, a, c, r0, r2); const n = 2 * noise(x * .1, y * .1, z * .1), w = hypot(x - a[0], y - a[1], z - a[2]);
    d += .8 - .75 * ridge(w * .22 + n + z * .03 * s) - .6 * ridge(w * .12 - n * 1.6 + x * .12); d = smax(d, end + sin(x * .5) * .4, .8); return o.low ? d : smax(d, -max(d + wall, -(end + 5)), .8); };
  const slv = kohen ? tube(6.6, 6, 6.8, .86, 3) : tube(6.6, 6, 9.2, .82, 3), tunic = (x, y, z) => smin(tunicBody(x, y, z), slv(x, y, z), mix(.4, 7, ss(124, 138, y)));
  const cloakBody = (x, y, z) => { const th = atan2(z, x), a = abs(th), g = mix(5.2, 2.6, ss(20, 128, y)); let d = core(x, y, z, g, 5);
    if (w) return smax(d, 14 + 4 * cos(th * 2) - y, 1.3);
    const open = mix(.34, .62, ss(125, 30, y)) + .05 * sin(y * .09), arc = (a - open) * (R(y, 2) + 3), low = o.short ? 44 : 27, round = arc < 16 ? low + 16 - Math.sqrt(max(0, 256 - (16 - max(arc, 0)) ** 2)) : low; d = smax(d, x > -4 ? -arc : -9, 1.4); return smax(d, round - y, 1.2); };
  const cap = tube(8.6, 9, 12.4, -.06, 3), yoke = (x, y, z) => limb(x, y, abs(z), [-1.5, 141, 3], [-1, 137.5, 16.5], 7.4, 8.4);
  const mantle = (x, y, z) => { const th = abs(atan2(z, x)); let d = smin(cloakBody(x, y, z), smin(cap(x, y, z), smax(yoke(x, y, z), !w && x > -3 ? 6.2 - abs(z) : -9, 1.4), 3), mix(.5, 6, ss(112, 130, y))); d = smax(d, y - 149.5, 1.5); return smax(d, -(limb(x, y, z, [-1, 138, 0], [1, 158, 0], 6.6, 9.4)), 1.2); };
  const veil = (x, y, z) => { let d = egg(x, y, z, -1.5, 3.4, 0, 11, 9.7, 8.9); d = smin(d, limb(x, y, z, [-3, 0, 0], [-4, -16, 0], 9.3, 11), 4); d = smin(d, egg(x, y, z, -3, -19.5, 0, 16.5, 9.5, 23.5), 6); d = smax(d, -egg(x, y, z, 11, -1.7, 0, 9.6, 8.4, 6.2), 1.2); d = smax(d, -egg(x, y, z, 10, -12, 0, 7, 9, 3.6), 1.6); const th = atan2(z, x); return d + .5 - .8 * ridge(th * 5 + y * .1 + 2 * noise(x * .1, y * .1, z * .1)) * ss(4, -14, y); };
  // ---- belt
  const by = kohen ? 112 : 106, bh = kohen ? 5.6 : 2.6, beltRow = (x, y, z) => { const th = atan2(z, x); return (y - by + sin(th * 2 + 1) * .5) / (kohen ? 2.8 : 2.6); };
  const belt = (x, y, z) => { const a = R(y, 1) + 1.1, b = R(y, 2) + 1.1, k = hypot(x / a, z / b), r = beltRow(x, y, z); let d = (k - 1) * min(a, b); d = smax(d, abs(y - by + sin(atan2(z, x) * 2 + 1) * .5) - bh, 1) - .55 * abs(sin(r * PI)) ** .6;
    const kn = egg(x, y, z, a + .8, by, 2.5, 2, 2.4, 2.6); d = smin(d, kn, 1); for (const [zz, l] of kohen ? [[1.2, 78], [5, 72]] : [[1.5, 30], [4.4, 25]]) { const t = clamp((by - y) / l, 0, 1), cx = mix(a + 1, R(by - l, 1) + (kohen ? 2.6 : 2.3), t) + sin(t * 5 + zz) * .4; d = smin(d, box(x - cx, y - (by - l / 2), z - zz - t * 1.2 * (zz - 2), .55, l / 2, kohen ? 1.9 : 1.2, .45), .5); } return o.low ? d - .7 : d; };
  // ---- hands: palm at the wrist joint, fingers along the forearm
  const hand = s => { const e = E(s), h = W(s), l = hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2]), X = [(h[0] - e[0]) / l, (h[1] - e[1]) / l, (h[2] - e[2]) / l]; let Y = [1, 0, 0]; const q = X[0]; Y = [Y[0] - q * X[0], -q * X[1], -q * X[2]]; const m = hypot(...Y); Y = Y.map(v => v / m); const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]].map(v => v * s); // u down the hand, v to the thumb, t to the back of the hand
    return (x, y, z) => { x -= h[0]; y -= h[1]; z -= h[2]; const u = x * X[0] + y * X[1] + z * X[2], v = x * Y[0] + y * Y[1] + z * Y[2], t = -(x * Z[0] + y * Z[1] + z * Z[2]) ; let d = limb(u, v, t * .8, [-16, 0, 0], [0, 0, 0], 3.9, 2.35); let p = box(u - 4.6, v - .1, t, 5, 3.9 - .1 * u * .4, 1.35, 1.3); d = smin(d, p, 2);
      [[2.9, 7.1], [1, 7.9], [-.95, 7.3], [-2.75, 5.7]].forEach(([c, n], i) => { const cu = -.8 - i * .25, k0 = [8.8 - abs(c - .6) * .35, c, 0], k1 = [k0[0] + n * .45, c * 1.04, cu], k2 = [k0[0] + n * .74, c * 1.05, cu * 2.4], k3 = [k0[0] + n * .93, c * 1.05, cu * 3.9]; d = smin(d, min(limb(u, v, t, k0, k1, .95, .85), limb(u, v, t, k1, k2, .85, .78), limb(u, v, t, k2, k3, .78, .62)), .45); });
      d = smin(d, limb(u, v, t, [1.6, 2.4, -.6], [5.2, 5, -1.9], 1.35, 1.05), 1.3); return smin(d, limb(u, v, t, [5.2, 5, -1.9], [8.4, 5.7, -2.7], 1.02, .75), .3); }; };
  // ---- feet
  const foot = s => (x, y, z) => { z = (z - s * 9.5) * s - x * .1; let d = egg(x, y, z, -4, 3.4, 0, 4.4, 4, 3.4); d = smin(d, limb(x, y, z, [-3, 7, 0], [9, 2.6, .2], 3.5, 2.4), 2.5); d = smin(d, egg(x, y, z, 9.5, 2.2, .2, 5.5, 2.2, 4.7), 2); d = smin(d, limb(x, y, z, [-3, 6, 0], [-1, 30, -.5], 3.6, 5), 3); d = smin(d, ball(x, y, abs(z), -2.6, 7.6, 2.9, 1.1), 1); d = smax(d, -egg(x, y, z, 3, -.6, -3.6, 5, 1.9, 2.3), 1); [[-3, 15.7, 1.5], [-.75, 15.9, 1.02], [1.15, 15, .95], [2.85, 13.8, .9], [4.4, 12.4, .85]].forEach(([c, l, r]) => { d = smin(d, limb(x, y, z, [9.5, 2.2, c * .9], [l, r + .15, c], r * 1.05, r), .4); }); return smax(d, -y, .5); };
  const shoe = s => (x, y, z) => { const f = foot(s)(x, y, z); let d = smax(f - 1.1, y - 11 - x * -.25, .8); const zz = (z - s * 9.5) * s - x * .1; d = smin(d, smax(max(egg(x, 0, zz, 4.5, 0, 0, 14, 9, 5.6), y - 1.6), -y - .2, .4), .5); return d; };
  // ---- skinning
  const legs = (x, y, z, most) => { const t = most * ss(94, 34, y), r = ss(-9, 9, z), k = ss(54, 38, y) * .55; return [[B.hips, 1 - t], [B.legL, t * (1 - r) * (1 - k)], [B.shinL, t * (1 - r) * k], [B.legR, t * r * (1 - k)], [B.shinR, t * r * k]]; };
  const trunk = (x, y, z, most = .8) => { if (y < 94) return legs(x, y, z, most); const s = ss(94, 116, y), h = ss(143, 153, y); return [[B.hips, 1 - s], [B.spine, s * (1 - h)], [B.head, s * h]]; };
  const along = (x, y, z, s) => { const a = A(s), e = E(s), u = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], l = hypot(...u), t = ((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / l; return [t, l]; };
  const armW = (x, y, z) => { const s = z < 0 ? -1 : 1, [t, l] = along(x, y, z, s), f = ss(l - 5, l + 5, t); return s < 0 ? [[B.armL, 1 - f], [B.foreL, f]] : [[B.armR, 1 - f], [B.foreR, f]]; };
  const blend = (a, b, t) => [...a.map(e => [e[0], e[1] * (1 - t)]), ...b.map(e => [e[0], e[1] * t])].reduce((l, e) => { const q = l.find(v => v[0] === e[0]); q ? q[1] += e[1] : l.push([...e]); return l; }, []);
  const clothW = (body, arm, most) => (x, y, z) => { const s = z < 0 ? -1 : 1, [t] = along(x, y, z, s), db = body(x, y, z), da = arm(x, y, z); return blend(trunk(x, y, z, most), armW(x, y, z), ss(-1.5, 9, db - da + min(0, (t - 8) * .55) + 1)); };
  const rigid = b => () => [[b, 1]], P = [];
  const add = (name, f, lo, hi, h, mat, skin, x = {}) => P.push({ name, f, lo, hi, h, mat, skin, ...x });
  const headBox = (a, b) => [[a[0] + HX, a[1] + HY, a[2]], [b[0] + HX, b[1] + HY, b[2]]];
  const lip = (x, y, z) => { x -= HX; y -= HY; return x > 7.2 && egg(x, y, z, 8.6, -6.98, 0, 1.6, 1.02, 2.35) < 0 ? MAT.lip : MAT.skin; };
  add('face', H(face), ...headBox([-11, -21, -10], [12.5, 12, 10]), .4, lip, (x, y, z) => blend([[B.spine, 1]], [[B.head, 1]], ss(143, 152, y)), { k: 3.4 });
  if (beard) add('beard', H(beardF), ...headBox([-1, -26, -8.5], [12.5, 1, 8.5]), .62, MAT.hair, rigid(B.head), { k: 3 });
  if (!w) add('hair', H(hairF), ...headBox([-12, -11, -10], [5.5, 5, 10]), .75, MAT.hair, rigid(B.head), { k: 3 });
  add('brows', H(browF), ...headBox([5.5, 1, -5.5], [9.2, 3.2, 5.5]), .3, MAT.hair, rigid(B.head), { hiOnly: 1, keep: 1, noAO: 1 });
  if (w) add('veil', H(veil), ...headBox([-22, -31, -26], [16, 14.5, 26]), 1.2, MAT.wrap, (x, y, z) => blend([[B.spine, 1]], [[B.head, 1]], ss(138, 156, y)), { k: 2.6 });
  else if (kohen) add('migbaas', H(migbaas), ...headBox([-13, 1, -11], [11, 21, 11]), .85, MAT.wrap, rigid(B.head), { k: 3 });
  else { add('turban', H(turban), ...headBox([-14, 0, -12], [12, 17, 12]), .85, MAT.wrap, rigid(B.head), { k: 3 }); add('drape', H(drape), ...headBox([-22, -28, -11], [-4, 6, 11]), 1.1, MAT.wrap, (x, y, z) => blend([[B.spine, 1]], [[B.head, 1]], ss(132, 156, y)), { k: 2, sink: 1.5 }); }
  add('tunic', tunic, [-27, 5, -46], [27, 151, 46], 1.75, (x, y, z) => !w && !kohen && y > hem + 3.4 && y < hem + 6 ? MAT.band : MAT.robe, clothW(tunicBody, slv, .8), { k: 2.7 });
  if (!kohen) add('mantle', mantle, [-30, 10, -42], [30, 153, 42], 1.75, (x, y, z) => !w && y < 40 && y > 34 ? MAT.band : MAT.mantle, clothW(cloakBody, cap, .72), { k: 2.7, sink: .8 });
  if (!w) add('belt', belt, [-17, by - (kohen ? 82 : 34), -22], [24, by + 9, 22], .85, (x, y, z) => { if (!kohen) return MAT.belt; if (y < by - bh - 1.5) return Math.floor((by - y) / 3.2) % 2 ? MAT.belt : MAT.belt2; return Math.floor(beltRow(x, y, z) + 50) % 2 ? MAT.belt : MAT.belt2; }, (x, y, z) => y < by - bh - 1 ? trunk(x, y, z, .8) : trunk(x, y, z), { k: 1.8 });
  for (const s of [-1, 1]) { const h = W(s), f = hand(s); add('hand' + s, f, [-3, 72, s < 0 ? -56 : 33], [18, 102, s < 0 ? -33 : 56], .6, MAT.skin, (x, y, z) => { const t = ss(97.5, 93, y); return s < 0 ? [[B.foreL, 1 - t], [B.handL, t]] : [[B.foreR, 1 - t], [B.handR, t]]; }, { k: 2.6 });
    add('foot' + s, foot(s), [-9, -.5, s < 0 ? -18 : 2], [19, 22, s < 0 ? -2 : 18], .75, MAT.skin, rigid(s < 0 ? B.shinL : B.shinR), { k: 3 }); }
  // eyeballs: rings round the gaze so iris and pupil have crisp edges
  const raw = { P: [], N: [], M: [], I: [] }, ring = [[0, 5], [.24, 5], [.24, 4], [.54, 4], [.54, 3], [.9, 3], [1.5, 3]], n = 16; for (const s of [-1, 1]) { const b = raw.P.length / 3; for (const [a, m] of ring) for (let i = 0; i < n; i++) { const t = i / n * 2 * PI, v = [cos(a), sin(a) * sin(t), sin(a) * cos(t)]; raw.P.push(HX + 6.35 + v[0] * 1.3, HY + v[1] * 1.3, s * 3.2 + v[2] * 1.3); raw.N.push(...v); raw.M.push(m); } for (let r = 0; r < ring.length - 1; r++) for (let i = 0; i < n; i++) { const p = b + r * n + i, q = b + r * n + (i + 1) % n; raw.I.push(p, q, p + n, q, q + n, p + n); } }
  P.push({ name: 'eyes', raw, f: () => 1e9, lo: [0, 0, 0], hi: [0, 0, 0], h: 1, skin: rigid(B.head), hiOnly: 1, keep: 1, noAO: 1 });
  const shoes = [-1, 1].map(s => ({ name: 'shoe' + s, f: shoe(s), lo: [-11, -.5, s < 0 ? -19 : 1], hi: [21, 14, s < 0 ? -1 : 19], h: .9, mat: MAT.shoe, skin: rigid(s < 0 ? B.shinL : B.shinR) }));
  return { parts: P, shoes };
}

export const LB = { body: 0, neck: 1, head: 2, fl: 3, flk: 4, fr: 5, frk: 6, bl: 7, blk: 8, br: 9, brk: 10, tail: 11, eL: 12, eR: 13 };
export const LJOINT = [[0, 48, 0], [20, 56, 0], [35, 72, 0], [18, 42, -7], [18, 23, -7], [18, 42, 7], [18, 23, 7], [-19, 44, -7], [-22, 24, -7], [-19, 44, 7], [-22, 24, 7], [-29, 54, 0], [35, 77, -4.5], [35, 77, 4.5]];
export const LPARENT = [-1, 0, 1, 0, 3, 0, 5, 0, 7, 0, 9, 0, 2, 2];
export function lamb() { // materials: 0 wool, 1 face and legs, 2 hoof and nostril, 3 eye, 4 pink of the ear
  const curl = (x, y, z, k) => { const n = noise(x * .12, y * .12, z * .12) * 2; return k * (1.5 * cells(x * .3 + n, y * .3, z * .3 + n) + .5 * cells(x * .7, y * .7 + n, z * .7) - 1.3); };
  const body = (x, y, z) => { let d = egg(x, y, z, 0, 50, 0, 29, 14.5, 13); d = smin(d, egg(x, y, z, 17, 50, 0, 13, 15.5, 12), 5); d = smin(d, egg(x, y, z, -17, 51, 0, 13.5, 14.5, 13), 5); d = smin(d, limb(x, y, z, [20, 55, 0], [32, 71, 0], 10.5, 7), 6); for (const [a, b] of [[18, 40], [-20, 41]]) d = smin(d, limb(x, y, abs(z), [a, b, 7], [a, b - 9, 7], 6.4, 4.4), 4); return d + curl(x, y, z, 1.25); };
  const tail = (x, y, z) => smin(egg(x, y, z, -30, 46, 0, 4.6, 10.5, 8), egg(x, y, z, -31, 35, 0, 2.8, 5, 4), 3) + curl(x, y, z, .9); // the broad tail of the sheep of the land
  const head = (x, y, z) => { const a = abs(z); let d = egg(x, y, z, 37, 75, 0, 8, 6.8, 5.7); d = smin(d, limb(x, y, z, [40, 74, 0], [51, 67.5, 0], 5, 3.3), 3); d = smin(d, limb(x, y, z, [39, 70, 0], [49.5, 65, 0], 3.6, 2.4), 2); d = smin(d, limb(x, y, z, [30, 70, 0], [37, 74, 0], 6, 5.5), 3); d = smax(d, -egg(x, y, a, 43.5, 76, 4.9, 2, 1.5, 1.4), 1); const e = ball(x, y, a, 42.6, 75.9, 3.95, 1.45); d = smin(d, smax(e, -egg(x, y, a, 43.5, 75.9, 5.3, 1.5, .75, 1.2), .15), .4); d = smax(d, -limb(x, y, a, [54.3, 68.2, .5], [53, 69.6, 1.8], .42, .3), .4); d = smax(d, -limb(x, y, a, [54, 65.4, 0], [48.5, 65.8, 3], .22), .3); return d; };
  const wool = (x, y, z) => smax(egg(x, y, z, 34, 79, 0, 6.8, 5, 6), x - 40, 1.5) + curl(x, y, z, .8);
  const ear = (x, y, z) => { const a = abs(z), t = clamp((a - 4.5) / 11, 0, 1); let d = limb(x, y, a, [35, 77, 4.5], [34.5, 71.5, 14.5], 2.1, 1.5); d = smax(d, abs((y - 77 + t * 5.5) * .85 + (x - 35) * .3) - .75, .6); return d; };
  const leg = (f, s) => (x, y, z) => { z -= s * 7; const b = f ? [[18, 38, 0], [18, 23, 0], [17.5, 7, 0], [19, 3, 0]] : [[-20, 38, 0], [-24, 24, 0], [-21.5, 7, 0], [-20, 3, 0]]; let d = limb(x, y, z, b[0], b[1], 3.6, 2.3); d = smin(d, ball(x, y, z, ...b[1], 2.5), 1); d = smin(d, limb(x, y, z, b[1], b[2], 1.95, 1.75), 1); d = smin(d, ball(x, y, z, ...b[2], 2.15), 1); d = smin(d, limb(x, y, z, b[2], b[3], 1.9, 2.1), 1); const h = smax(egg(x, y, z, b[3][0] + .6, 0, 0, 3.8, 5, 2.7), -y, .3); d = smin(d, smax(h, y - 3.6, .3), .3); return smax(d, -(box(x - b[3][0] - 3, y, z, 3, 3.2, .3, .2)), .2); };
  const bw = (x, y, z) => { const n = ss(14, 26, x + (y - 55) * .4), h = ss(30, 36, x + (y - 72) * .3), l = ss(43, 34, y), out = [[LB.body, 1 - n], [LB.neck, n * (1 - h)], [LB.head, n * h]].map(e => [e[0], e[1] * (1 - l)]); out.push([x > 0 ? (z < 0 ? LB.fl : LB.fr) : z < 0 ? LB.bl : LB.br, l]); return out; };
  const P = [{ name: 'body', f: body, lo: [-36, 22, -18], hi: [42, 84, 18], h: 1.15, mat: 0, skin: bw, k: 2.8 }, { name: 'tail', f: tail, lo: [-39, 27, -11], hi: [-22, 60, 11], h: 1.15, mat: 0, skin: () => [[LB.tail, 1]], k: 2.6 },
    { name: 'head', f: head, lo: [24, 60, -8], hi: [56, 84, 8], h: .52, mat: (x, y, z) => x > 51.5 && y > 66.8 && y < 70 && abs(z) < 1.9 ? 4 : 1, skin: () => [[LB.head, 1]], k: 2.8 }, { name: 'wool', f: wool, lo: [26, 72, -8], hi: [43, 87, 8], h: .8, mat: 0, skin: () => [[LB.head, 1]], k: 2.6 },
    { name: 'horns', f: (x, y, z) => smin(limb(x, y, abs(z), [35.5, 79, 2.6], [33, 86.5, 4], 1.5, 1.15), limb(x, y, abs(z), [33, 86.5, 4], [28.5, 88.5, 6], 1.15, .55), .6) + .1 * sin(y * 4), lo: [26, 77, -8], hi: [38, 90, 8], h: .5, mat: 2, skin: () => [[LB.head, 1]], k: 2 },
    { name: 'ears', f: ear, lo: [30, 67, -18], hi: [39, 80, 18], h: .55, mat: 1, skin: (x, y, z) => [[z < 0 ? LB.eL : LB.eR, 1]], k: 2.6 }];
  for (const f of [1, 0]) for (const s of [-1, 1]) { const u = f ? (s < 0 ? LB.fl : LB.fr) : s < 0 ? LB.bl : LB.br; P.push({ name: 'leg' + f + s, f: leg(f, s), lo: [f ? 12 : -29, -.3, s * 7 - 5], hi: [f ? 25 : -14, 42, s * 7 + 5], h: .65, mat: (x, y) => y < 3.7 ? 2 : 1, skin: (x, y) => { const t = ss(26, 21, y); return [[u, 1 - t], [u + 1, t]]; }, k: 2.8 }); }
  const raw = { P: [], N: [], M: [], I: [] }, n = 14; for (const s of [-1, 1]) { const b = raw.P.length / 3; for (let r = 0; r <= 8; r++) for (let i = 0; i < n; i++) { const a = r / 8 * PI, t = i / n * 2 * PI, v = [sin(a) * cos(t), sin(a) * sin(t), cos(a)]; raw.P.push(42.6 + v[0] * 1.3, 75.9 + v[1] * 1.3, s * 3.95 + v[2] * 1.3); raw.N.push(...v); raw.M.push(3); } for (let r = 0; r < 8; r++) for (let i = 0; i < n; i++) { const p = b + r * n + i, q = b + r * n + (i + 1) % n; raw.I.push(p, p + n, q, q, p + n, q + n); } }
  P.push({ name: 'eyes', raw, f: () => 1e9, lo: [0, 0, 0], hi: [0, 0, 0], h: 1, skin: () => [[LB.head, 1]], hiOnly: 1, keep: 1, noAO: 1 });
  return { parts: P };
}

export function capital(low) { // a column capital with two rings of leaves and curling corners; 50 units are one column radius, foot at y = 0
  const f = (x, y, z) => { const r = hypot(x, z), th = atan2(z, x), t = clamp(y / 90, 0, 1); let d = max(r - mix(42, 47, t * t), abs(y - 45) - 47);
    d = smin(d, hypot(r - 43, y - 2) - 3.4, 1); // ring under the leaves
    if (low) { d = smin(d, max(r - 46 - 14 * clamp(y / 62, 0, 1) ** 2.5, y - 62, -y), 3); const e = max(abs(x), abs(z)); return min(d, max(e - 40 - (y - 70) * 1.05, abs(y - 82) - 12), max(e - 62, abs(y - 97) - 8)); } // plain far version: coarse leaves could look like a face
    const ring = (n, off, h, base, lean, w) => { const p = 2 * PI / n, a = ((th + off) % p + p * 1.5) % p - p / 2, u = clamp((y - 4) / h, 0, 1), side = abs(a) * r, out = base + lean * u ** 3.2, curl = h + 4; const wide = w * (1 - .55 * u ** 4) + 1.6 * abs(sin(y * .42)); // lobed edge
      let l = max(abs(r - out - 1.5 + side * side * .012) - 2.6 + .9 * cos(side * 1.05) * (side < w ? 1 : 0) * .8, side - wide, y - curl); l = smin(l, max(hypot(r - out - 5.5, y - h) - 4.6, side - w * .62), 2.5); return max(l, -y); };
    d = smin(d, ring(8, 0, 34, 44, 11, 14.5), 1.5); d = smin(d, ring(8, PI / 8, 60, 43, 15, 13), 1.5);
    const q = PI / 2, a = ((th + PI / 4) % q + q * 1.5) % q - q / 2, sx = r * cos(a), sz = r * sin(a), vol = hypot(sx - 66, y - 80), ang = atan2(y - 80, sx - 66); let v = max(vol - 11.5 + 1.6 * sin(vol * 1.5 - ang), abs(sz) - 5.5 + vol * .12); v = smin(v, limb(sx, y, sz, [46, 54, 0], [58, 84, 0], 4.5, 5), 4); d = smin(d, v, 2);
    const m = ((th) % q + q * 1.5) % q - q / 2, fx = r * cos(m), fz = r * sin(m); d = smin(d, max(hypot(fz, y - 90) - 8 + 1.6 * cos(atan2(y - 90, fz) * 6), abs(fx - 56) - 4), 1); // flower in the middle of each side
    const ab = (g) => { const c = 118 - g; return max(max(abs(x), abs(z)) - 64 - g, -(hypot(fx - c - 48, fz) - 104), (abs(x) + abs(z)) * .7071 - 80 - g); }; d = min(d, smax(ab(0), abs(y - 93.5) - 3.4, 1), smax(ab(2.5), abs(y - 100.5) - 4.3, 1)); return d; };
  return { parts: [{ name: 'capital', f, lo: [-72, -2, -72], hi: [72, 105, 72], h: 3.4, k: 1.9, mat: 0, skin: () => [[0, 1]] }] };
}
