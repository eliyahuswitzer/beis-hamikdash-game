import * as THREE from '../../vendor/three.module.min.js';
import { CM } from './figure.js';
import { MOTIONS } from './motions.js';
// How people move: walking, running, standing, poses, gestures and faces. All of it is worked out from a clock and the way the body is built; nothing is recorded.
const { sin, cos, abs, max, min, PI, exp, hypot, floor } = Math, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, D = PI / 180;
// A repeating curve through [time, value] points, smooth at each.
const curve = pts => { const n = pts.length, N = 64, tab = new Float32Array(N + 1); for (let q = 0; q <= N; q++) { const t = q / N % 1; let i = pts.findLastIndex(p => p[0] <= t); const g = j => { const w = floor(j / n); return [pts[j - w * n][0] + w, pts[j - w * n][1]]; }, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = c[0] - b[0], u = (t - b[0]) / h, m0 = (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = (d[1] - b[1]) / (d[0] - b[0]) * h, u2 = u * u, u3 = u2 * u; tab[q] = (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[1] + (u3 - u2) * m1; }
  return t => { t = (t - floor(t)) * N; const i = floor(t); return mix(tab[i], tab[i + 1] ?? tab[1], t - i); }; };
// One full step of one leg, from the moment the heel lands: degrees of the thigh (forward), the knee (bent) and the foot (toes up).
const WALK = { thigh: curve([[0, 24], [.12, 19], [.32, 1], [.52, -15], [.6, -10], [.75, 16], [.88, 27]]), knee: curve([[0, 4], [.12, 15], [.3, 6], [.42, 5], [.56, 28], [.7, 50], [.85, 25], [.95, 5]]), foot: curve([[0, 4], [.07, -5], [.25, 4], [.44, 11], [.6, -17], [.74, -2], [.9, 5]]) };
const RUN = { thigh: curve([[0, 34], [.12, 24], [.28, -4], [.4, -22], [.52, -14], [.68, 32], [.8, 52], [.92, 42]]), knee: curve([[0, 20], [.13, 42], [.28, 26], [.38, 18], [.55, 66], [.66, 84], [.8, 62], [.92, 24]]), foot: curve([[0, 6], [.14, 20], [.28, 10], [.4, -26], [.55, -14], [.75, 2], [.92, 8]]) };
// How low a leg reaches under the hip, with the heel and the ball of the foot.
const reachDown = (a, k, f) => { const s = a - k, p = s + f, ankle = 41 * cos(a) + 39 * cos(s); return ankle + max(8 * cos(p) + 5 * sin(p), 8 * cos(p) - 11 * sin(p)); }; // heel, ball

// Poses that the missions ask for: how far the back and the hips bend, and the arms.
const BEND = { bow: [0, 0, 2.75, .1], lean: [.72, .28, .98, .02], stoop: [.95, .42, 1.15, .5], reach: [.12, .02, 1.25, .35], wash: [.62, .3, 1.02, .02], feet: [.95, .95, 1.9, .1], catch: [.8, .6, 1.3, .1], point: [.03, 0, 1.38, .12] };
// Faces: blink, mouth open, smile, brows up; brows sad (+) or stern (-), look aside, look up, squint.
export const FACES = { calm: [.14, 0, 0, 0, 0, 0, 0, 0], happy: [0, .05, .8, .25, 0, 0, 0, .55], laugh: [.15, .75, 1, .4, 0, 0, .05, 1], sad: [.12, 0, -.55, .1, .9, 0, -.18, 0], cry: [.6, .35, -.8, .1, 1.1, 0, -.2, .8], cross: [0, 0, -.35, -.45, -1, 0, 0, .7], startled: [-.35, .5, -.1, 1, .25, 0, 0, 0], awe: [-.2, .28, .15, .8, .2, 0, .15, 0], devout: [.55, 0, .12, .1, .3, 0, -.15, .2], strain: [.35, .1, -.3, -.4, -.5, 0, 0, 1], kind: [0, 0, .45, .3, .35, 0, 0, .3], asleep: [1, .1, 0, 0, 0, 0, 0, 0] };

// ---- arms. Places are in centimeters on the upright figure: [forward, up, out to that side]. The answer is written straight into the two bones.
const SH = [-1, 138, 16.5], UP = [.5, -22.5, 13.5], LO = [5.5, -20.5, 9.5], l1 = hypot(...UP), l2 = hypot(...LO) + 5, v = () => new THREE.Vector3(), a0 = v(), a1 = v(), a2 = v(), a3 = v(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), upL = v().set(UP[0], UP[1], -UP[2]).normalize(), upR = v().set(...UP).normalize(), loL = v().set(LO[0], LO[1], -LO[2]).normalize(), loR = v().set(...LO).normalize();
export function armTo(b, left, to, amt, out = .5) {
  if (amt < .005) return; const s = left ? -1 : 1; a0.set(to[0] - SH[0], to[1] - SH[1], s * (to[2] - SH[2])); const d = min(a0.length(), (l1 + l2) * .99) || 1; a0.normalize(); const c = max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  a1.set(-.55, -1, s * out); a1.addScaledVector(a0, -a1.dot(a0)).normalize(); a2.copy(a0).multiplyScalar(c).addScaledVector(a1, Math.sqrt(1 - c * c)); a3.copy(a0).multiplyScalar(d).addScaledVector(a2, -l1).normalize();
  q0.setFromUnitVectors(left ? upL : upR, a2); q1.copy(q0).invert(); a3.applyQuaternion(q1); q2.setFromUnitVectors(left ? loL : loR, a3); (left ? b.aL : b.aR).quaternion.slerp(q0, amt); (left ? b.fL : b.fR).quaternion.slerp(q2, amt);
}
// ---- gestures: L and R are where the hands go, `grip` how closed they are, `body` what the rest does, `face` a face from the list. k runs from 0 to 1, t is the clock.
const wob = (t, f, p = 0) => sin(t * f + p), bump = (k, a, b) => ease((k - a) / (b - a) * 2) * ease((b - k) / (b - a) * 2);
export const GESTURES = {
  talk: { len: 3.2, L: (k, t) => [27 + 4 * wob(t, 3.1), 112 + 7 * max(0, wob(t, 2.3)), 15 + 3 * wob(t, 1.7)], R: (k, t) => [29 + 5 * wob(t, 2.9, 1), 116 + 9 * max(0, wob(t, 3.3, 2)), 14 + 5 * wob(t, 2.1, 1)], grip: .15, body(b, k, t, q) { b.head.rotation.z -= .06 * wob(t, 3.3) * q; b.head.rotation.x += .05 * wob(t, 1.9) * q; b.spine.rotation.y += .05 * wob(t, 1.3) * q; } },
  explain: { len: 3.6, L: (k, t) => [30, 118, 6], R: (k, t) => [31 + 1.5 * wob(t, 9), 121 + 3 * abs(wob(t, 4.5)), 2], grip: .3, body(b, k, t, q) { b.head.rotation.z -= .07 * wob(t, 4.5) * q; } },
  ask: { len: 2.4, L: [28, 114, 24], R: [28, 114, 24], grip: 0, face: 'kind', body(b, k, t, q) { b.head.rotation.x += .14 * q; b.spine.rotation.z -= .05 * q; } },
  shrug: { len: 1.8, L: k => [24, 114 + 8 * bump(k, .1, .8), 32], R: k => [24, 114 + 8 * bump(k, .1, .8), 32], grip: 0, face: 'kind', body(b, k, t, q) { b.head.rotation.x += .2 * q; b.aL.position.y = b.aR.position.y = 36 * CM + 3.5 * CM * bump(k, .1, .8); } },
  wave: { len: 2, R: (k, t) => [16, 160, 30 + 7 * wob(t, 10)], grip: 0, face: 'happy', body(b, k, t, q) { b.spine.rotation.x += .05 * q; } },
  greet: { len: 2, R: [15, 128, 3], grip: .05, face: 'happy', body(b, k, t, q) { const n = bump(k, .12, .85); b.spine.rotation.z -= .3 * n * q; b.head.rotation.z -= .22 * n * q; } },
  nod: { len: 1.3, body(b, k, t, q) { b.head.rotation.z -= .2 * abs(sin(k * PI * 2)) * q; } }, no: { len: 1.4, face: 'cross', body(b, k, t, q) { b.head.rotation.y += .32 * sin(k * PI * 5) * q; } },
  beckon: { len: 1.8, R: (k, t) => [34 - 7 * max(0, wob(t, 8)), 132 + 6 * wob(t, 8), 12], grip: (k, t) => .5 + .5 * wob(t, 8), face: 'kind' },
  show: { len: 2.6, R: [42, 138, 30], grip: 0, point: 1, body(b, k, t, q) { b.spine.rotation.y -= .22 * q; b.head.rotation.y -= .3 * q; } },
  think: { len: 4.5, R: (k, t) => [13.5, 143 + 2.5 * wob(t, 2.4), 3], L: [15, 112, -4], grip: .5, body(b, k, t, q) { b.head.rotation.z += .05 * q; b.head.rotation.x += .1 * q; } }, // stroking his beard
  scratch: { len: 2.6, R: (k, t) => [3, 171, 11 + 1.6 * wob(t, 16)], grip: .5, body(b, k, t, q) { b.head.rotation.x -= .16 * q; } },
  folded: { len: 7, L: [15.5, 119, -11], R: [16.5, 116, -9], grip: .4, out: .9 }, clasped: { len: 7, L: [17, 106, 1.5], R: [18.5, 107, .5], grip: .55, out: .8 }, behind: { len: 7, L: [-19, 98, 2], R: [-20, 100, 1], grip: .5, out: 1.1 }, hips: { len: 5, L: [3, 105, 22], R: [3, 105, 22], grip: .6, out: 1.8, body(b, k, t, q) { b.spine.rotation.z += .05 * q; } }, heart: { len: 3, R: [15, 128, -3], grip: .1, face: 'kind' },
  laugh: { len: 2.6, L: [16, 111, 3], grip: .3, face: 'laugh', body(b, k, t, q) { const h = abs(wob(t, 13)) * bump(k, 0, 1); b.spine.rotation.z += (.14 - .1 * h) * q; b.head.rotation.z += (.18 - .09 * h) * q; b.aL.position.y = b.aR.position.y = (36 + 1.6 * h) * CM; } },
  cry: { len: 5, L: (k, t) => [11.5, 154 + wob(t, 14) * .5, 3.5], R: (k, t) => [11.5, 154 + wob(t, 14, 1) * .5, 3.5], grip: .25, face: 'cry', out: .7, body(b, k, t, q) { const s = abs(wob(t, 5.5)) * (.6 + .4 * wob(t, 1.1)); b.spine.rotation.z -= (.26 + .06 * s) * q; b.head.rotation.z -= .3 * q; b.aL.position.y = b.aR.position.y = (36 + 1.8 * s) * CM; } },
  weep: { len: 5, R: (k, t) => [12.5, 157 + wob(t, 14) * .4, 1.5], L: [15, 112, -3], grip: .2, face: 'cry', out: .7, body(b, k, t, q) { const s = abs(wob(t, 5.5)) * (.6 + .4 * wob(t, 1.1)); b.spine.rotation.z -= (.16 + .05 * s) * q; b.head.rotation.z -= .34 * q; b.aL.position.y = b.aR.position.y = (36 + 1.6 * s) * CM; } }, // one hand over his eyes
  upset: { len: 5, L: (k, t) => [28, 116 + 2 * wob(t, 2.2), 21], R: (k, t) => [28, 116 + 2 * wob(t, 2.2, 1), 21], grip: 0, face: 'cross', body(b, k, t, q) { b.head.rotation.y += .1 * wob(t, 2.4) * q; b.head.rotation.x += .06 * wob(t, 1.1) * q; } }, // what happened?
  wipe: { len: 2.4, R: k => [12, 160.5, 1 + 5 * k], grip: .7, face: 'sad', body(b, k, t, q) { b.head.rotation.z -= .16 * q; } },
  startle: { len: 1.1, L: [26, 128, 17], R: [26, 128, 17], grip: 0, face: 'startled', body(b, k, t, q) { b.spine.rotation.z += .16 * q; b.aL.position.y = b.aR.position.y = 39 * CM; } },
  stumble: { len: 1.5, L: (k, t) => [22 * cos(k * 9), 138 + 14 * wob(t, 12), 42], R: (k, t) => [22 * sin(k * 9), 136 - 14 * wob(t, 12), 42], grip: 0, face: 'startled', body(b, k, t, q) { const r = bump(k, 0, .9); b.spine.rotation.z += .3 * r * q; b.spine.rotation.x += .22 * sin(k * 12) * r * q; b.lL.rotation.z += .55 * bump(k, 0, .45) * q; b.sL.rotation.z -= .8 * bump(k, 0, .45) * q; b.lR.rotation.z -= .35 * r * q; b.sR.rotation.z -= .3 * r * q; } },
  scold: { len: 2.4, R: (k, t) => [30, 143 + 5 * wob(t, 11), 10], L: [3, 105, 22], grip: .9, point: 1, face: 'cross', out: .9, body(b, k, t, q) { b.spine.rotation.z -= .1 * q; b.head.rotation.x += .05 * wob(t, 5.5) * q; } },
  excuse: { len: 1.6, L: [27, 126, 13], R: [27, 126, 13], grip: 0, face: 'kind', body(b, k, t, q) { b.spine.rotation.z -= .1 * q; b.head.rotation.z -= .12 * q; } },
  cheer: { len: 2.2, L: (k, t) => [8, 182 + 6 * abs(wob(t, 8)), 20], R: (k, t) => [8, 182 + 6 * abs(wob(t, 8)), 20], grip: .2, face: 'laugh', body(b, k, t, q) { b.head.rotation.z += .12 * q; } }, clap: { len: 2.4, L: (k, t) => [27, 126, .5 + 7 * abs(wob(t, 9))], R: (k, t) => [27, 126, .5 + 7 * abs(wob(t, 9))], grip: 0, face: 'happy' },
  pray: { len: 6, L: [21, 124, 5], R: [21, 124, 5], grip: .05, face: 'devout', body(b, k, t, q) { const s = wob(t, 2.6); b.spine.rotation.z -= (.05 + .07 * s) * q; b.head.rotation.z -= .1 * q; } }, awe: { len: 4, R: [14, 126, 0], grip: .05, face: 'awe', body(b, k, t, q) { b.head.rotation.z += .28 * q; b.spine.rotation.z += .05 * q; } },
  shade: { len: 3.4, R: [14, 167, 2], grip: 0, out: 1, body(b, k, t, q) { b.head.rotation.y += .4 * wob(t, .9) * q; } }, yawn: { len: 3, R: [14, 153, 1], grip: .1, face: 'asleep', body(b, k, t, q) { b.head.rotation.z += .2 * bump(k, .1, .9) * q; } }, stretch: { len: 3, L: [-6, 184, 22], R: [-6, 184, 22], grip: .7, body(b, k, t, q) { b.spine.rotation.z += .16 * q; } },
  carry: { len: 1e9, L: [27, 112, 9], R: [27, 112, 9], grip: .45, out: .8 }, shoulder: { len: 1e9, R: [8, 152, 19], grip: .6, out: 1.3 }, basket: { len: 1e9, R: [18, 101, 15], grip: 1, out: .8 }, holdhand: { len: 1e9, R: [6, 84, 30], grip: .6, out: .6 },
};
Object.assign(GESTURES, MOTIONS);
// Starts a gesture. `o.len` changes how long it lasts, `o.hold` keeps it until another one comes, or until gesture(g, null).
export function gesture(g, name, o = {}) { const u = g.userData, a = u.act; if (!a) return; if (name && !GESTURES[name]) return void console.warn(`There is no gesture called "${name}".`); if (a.name && a.name !== name) { a.old = a.now; a.oldAt = a.amt; } a.name = name; if (name) { a.now = GESTURES[name]; a.k = 0; a.len = o.hold ? 1e9 : o.len || a.now.len; } }
// A face from FACES, for some seconds (or until the next one). `talk` moves the mouth for that long.
export function face(g, name, secs = 1e9, amt = 1) { const f = g.userData.act; if (f) { f.face = name; f.faceT = secs; f.faceAmt = amt; } }
export function talk(g, secs) { const f = g.userData.act; if (f) f.talk = max(0, secs); }
// Looks at a point in the world with the eyes first, then the head and a little of the back. null lets him look about again.
export function watch(g, p) { const f = g.userData.act; if (f) f.watch = p; }

const wp = v(), qy = new THREE.Quaternion(), hold8 = new Float32Array(8), pose8 = new Float32Array(8);
// Sets every joint. k is how strong the stride is, `amt` how far into the pose, t the clock.
export function move(g, k, t, pose, amt = 0) {
  const bow = bowing(g, k, t, pose, amt); if (pose === 'bow') pose = null; if (k > .15 && g.userData.act.now?.stand && g.userData.act.name) gesture(g, null);
  if (pose && !BEND[pose] && GESTURES[pose]) { const f = g.userData.act; if (amt > .3 && f.posed !== pose) { gesture(g, pose, { hold: true }); f.posed = pose; } else if (amt <= .3 && f.posed) { gesture(g, null); f.posed = null; } pose = null; } else if (g.userData.act.posed) { gesture(g, null); g.userData.act.posed = null; } // a gesture can be a pose too
  const u = g.userData, b = u.bones, c = u.looks, f = u.act, p = pose ? BEND[pose] : null, a = p ? amt : 0, idle = 1 - k, ph = u.phase, dt = max(0, min(.1, t - (f.t ?? t))); f.t = t;
  const step = u.walk - (f.walk ?? u.walk); f.walk = u.walk; if (dt > 0) f.rate += (abs(step) / dt - f.rate) * min(1, dt * 7); const run = ease((f.rate - 5) / 4) * min(1, k * 1.4), br = sin(t * 1.45 + ph), cyc = u.walk / (2 * PI);
  // legs, and the hips just high enough for whichever foot is lowest
  const lA = [], leg = (at, s) => { const q = k > .01 ? k : 0, th = q ? mix(WALK.thigh(at), RUN.thigh(at), run) * q * D : 0, kn = (q ? mix(WALK.knee(at), RUN.knee(at), run) * q : 0) * D + .03, fo = q ? mix(WALK.foot(at), RUN.foot(at), run) * q * D : 0; lA.push([th, kn, fo]); return s; };
  leg(cyc, -1); leg(cyc + .5, 1); const [[t1, k1, f1], [t2, k2, f2]] = lA;
  // standing: the weight goes from one leg to the other now and then
  const sh = sin(t * .23 + ph * 1.7), lean = idle * (1 - a) * ease(abs(sh) * 2.2) * Math.sign(sh) * (f.still ? .2 : 1), kL = max(0, lean) * .3, kR = max(0, -lean) * .3, hip = p ? -p[1] * a : 0;
  const tL = t1 + kL * .55 + .015, tR = t2 + kR * .55 + .015, nL = k1 + kL, nR = k2 + kR, s1 = reachDown(tL, nL, f1), s2 = reachDown(tR, nR, f2), top = max(s1, s2), soft = top + 2.2 * Math.log(exp((s1 - top) / 2.2) + exp((s2 - top) / 2.2)) * k * .5;
  const drop = sin(u.walk + .5), fly = run * k * 5.5 * max(0, -cos(u.walk * 2 + .55)); // both feet leave the ground in a run
  b.hips.position.set(0, (min(soft, 89.3) + 3.4 + fly + br * .12 * idle) * CM, (lean * -2.4 - drop * 1.3 * k * (1 - run * .5)) * CM); b.hips.rotation.set(lean * .045 + drop * .045 * k, -cos(u.walk) * mix(.1, .16, run) * k + lean * .05, hip - mix(.02, .1, run) * k);
  const flat = -hip + mix(.02, .1, run) * k; b.lL.rotation.set(-lean * .045 - drop * .03 * k, 0, tL + flat); b.lR.rotation.set(-lean * .045 - drop * .03 * k, 0, tR + flat); b.sL.rotation.set(0, 0, -nL); b.sR.rotation.set(0, 0, -nR); b.ftL.rotation.z = f1 * 1 + (k < .02 ? nL - tL : 0) * 1; b.ftR.rotation.z = f2 + (k < .02 ? nR - tR : 0);
  if (pose === 'wash') { b.hips.position.y -= 45 * CM * a; b.hips.position.x = -14 * CM * a; for (const [l, s, e] of [[b.lL, b.sL, b.ftL], [b.lR, b.sR, b.ftR]]) { l.rotation.z += 1.42 * a; s.rotation.z -= 2.08 * a; e.rotation.z += .5 * a; } } // down on his heels
  if (pose === 'feet') { b.hips.position.y -= 31 * CM * a; b.hips.position.x = -19 * CM * a; for (const [l, s, e] of [[b.lL, b.sL, b.ftL], [b.lR, b.sR, b.ftR]]) { l.rotation.z += 1.15 * a; s.rotation.z -= 1.65 * a; e.rotation.z += .5 * a; } } // on his feet, knees bent, bowed down to them
  if (pose === 'catch') { b.hips.position.y -= 14.5 * CM * a; b.hips.position.x = -12 * CM * a; for (const [l, s, e] of [[b.lL, b.sL, b.ftL], [b.lR, b.sR, b.ftR]]) { l.rotation.z += .7 * a; s.rotation.z -= 1.15 * a; e.rotation.z += .45 * a; } } // standing, and bent low
  if (u.mat?.userData.u?.hitch) u.mat.userData.u.hitch.value = pose === 'feet' ? a : pose === 'wash' ? .6 * a : pose === 'catch' ? .3 * a : 0; // the robe rides up when he bends, and his feet show
  const old = c.stoop * (1 - a); b.spine.rotation.set(-lean * .06 - drop * .03 * k, cos(u.walk) * mix(.16, .24, run) * k - lean * .06, -(p ? p[0] * a : 0) - mix(.03, .16, run) * k + br * .012 * idle - old); const chest = 1 + (br * .008 + .004) * (1 + run); b.spine.scale.set(u.wide * chest, 1, u.wide * chest);
  b.head.rotation.set(drop * .02 * k, -cos(u.walk) * .08 * k, (p ? (p[0] + p[1]) * a * .35 : 0) + mix(.03, .13, run) * k + sin(u.walk * 2) * .015 * k - br * .008 + old * .7); if (pose === 'bow') b.head.rotation.z = .25 * a;
  if (u.low > .01) { const q = u.low, h = .95 * q; b.hips.position.y -= 34 * CM * q; for (const [l, s, e] of [[b.lL, b.sL, b.ftL], [b.lR, b.sR, b.ftR]]) { l.rotation.z += h; s.rotation.z -= 1.9 * q; e.rotation.z += .9 * q; } b.spine.rotation.z -= .5 * q; b.head.rotation.z += .4 * q; } // crouching
  if (u.sit > .01) { const q = u.sit; b.hips.position.y -= 78 * CM * q; b.hips.rotation.z += .25 * q; b.lL.rotation.z += 1.35 * q; b.lR.rotation.z += 1.15 * q; b.sR.rotation.z -= .5 * q; b.head.rotation.z += .15 * q; } // on the floor
  if (u.air > .01) { const q = u.air; b.lL.rotation.z += .75 * q; b.sL.rotation.z -= 1.1 * q; b.lR.rotation.z += .2 * q; b.sR.rotation.z -= .8 * q; b.ftL.rotation.z -= .4 * q; b.ftR.rotation.z -= .5 * q; } // off the ground
  // arms: they hang close to the body, swing against the legs, and bend at the elbow when he runs
  const reach = p ? p[2] * a : 0, el = p ? p[3] * a : 0, bowl = u.bowl?.visible ? 1 - a : 0, staff = u.staff?.visible ? 1 - a : 0, hold = max(bowl, staff), sw = mix(.36, .72, run) * k, sL = cos(u.walk + PI + .25), sR = cos(u.walk + .25), inn = mix(-.4, -.33, max(a, hold)) * (1 - a * .4) - run * k * .02, elbow = mix(.2, 1.5, run) * k;
  b.aL.position.y = b.aR.position.y = 36 * CM; b.aL.rotation.set(inn, a * (pose === 'bow' ? .12 : pose === 'wash' ? -.12 : -.5) - run * k * .25, .02 + sL * sw - run * .2 * k + reach + br * .01); b.aR.rotation.set(-inn - hold * .12, a * (pose === 'bow' ? -.12 : pose === 'wash' ? .12 : .5) + run * k * .25, .02 + sR * sw * (1 - hold * .6) - run * .2 * k * (1 - hold) + reach + hold * .18);
  b.fL.rotation.set(-.2 * (1 - a), 0, .14 + elbow + sL * .12 * k + el); b.fR.rotation.set(.2 * (1 - a) * (1 - hold), 0, .14 + (elbow + sR * .12 * k) * (1 - hold) + el + hold * .8); b.hL.rotation.set(0, 0, p && pose !== 'bow' ? .75 * a : 0); b.hR.rotation.set(0, 0, p && pose !== 'bow' ? .75 * a : 0);
  if (u.air > .01) { b.aL.rotation.x -= .5 * u.air; b.aL.rotation.z += .5 * u.air; b.aR.rotation.x += .3 * u.air; }
  if (pose === 'point') { b.aL.rotation.set(-.4, 0, .02 + br * .01); b.fL.rotation.set(-.2, 0, .14); b.hL.rotation.z = 0; b.aR.rotation.y = .12 * a; b.hR.rotation.z = 0; } // one hand held out
  // a gesture on top, unless he is busy with something
  let grL = .3, grR = .3, one = 0; const faceTo = pose8.fill(0); faceTo[0] = .2; faceTo[7] = .15; f.amt += ((f.name ? 1 : 0) - f.amt) * min(1, dt * 7); f.oldAt *= max(0, 1 - dt * 7);
  for (const old of [true, false]) { const z = old ? f.old : f.now, q = (old ? f.oldAt : f.amt * (1 - f.oldAt)) * (1 - a) * (u.air > .01 ? 1 - u.air : 1); if (!z || q < .01) continue; const kk = old ? 1 : min(1, f.k / f.len), at = s => typeof s === 'function' ? s(kk, t) : s; if (z.L) armTo(b, true, at(z.L), q * (1 - bowl), z.out); if (z.R) armTo(b, false, at(z.R), q * (1 - hold), z.out); z.body?.(b, kk, t, q); const gr = at(z.grip) ?? .3; if (z.L) grL = mix(grL, gr, q); if (z.R) grR = mix(grR, gr, q); if (z.point) one = q; if (z.face) for (let i = 0; i < 8; i++) faceTo[i] += FACES[z.face][i] * q; }
  if (bow) { const z = MOTIONS.bowdown, q = min(1, f.bow * 8), kk = bow; z.body(b, kk, t, q); armTo(b, true, z.L(kk), q, z.out); armTo(b, false, z.R(kk), q, z.out); grL = grR = mix(grL, z.grip(kk), q); for (let i = 0; i < 8; i++) faceTo[i] += FACES[z.face][i] * q; b.head.rotation.x *= 1 - q; }
  if (f.name && (f.k += dt) > f.len) { f.name = null; }
  if (hold) grR = staff ? 1.25 : .7; if (a > .05) grL = grR = mix(grL, pose === 'reach' || pose === 'stoop' ? .45 : .12, a); if (run) grL = grR = max(grL, .85 * run * k); if (u.grip) { grL = u.grip[0] ?? grL; grR = u.grip[1] ?? grR; }
  if (b.fing) { const [i1, i2, i3, i4, i5, j1, j2, j3, j4, j5] = b.fing; i1.rotation.x = -1.35 * grL; i2.rotation.x = -1.5 * grL; i3.rotation.x = -1.2 * grL; i4.rotation.x = -1.4 * grL; i5.rotation.x = -.5 * grL; j1.rotation.x = 1.35 * grR; j2.rotation.x = 1.5 * grR; j3.rotation.x = 1.2 * grR * (1 - one); j4.rotation.x = 1.4 * grR * (1 - one); j5.rotation.x = .5 * grR; }
  if (u.bowl) u.bowl.rotation.z = -(b.hips.rotation.z + b.spine.rotation.z + b.aR.rotation.z + b.fR.rotation.z + b.hR.rotation.z) + (pose === 'reach' ? 1.1 * a : 0);
  if (u.staff) u.staff.rotation.z = -(b.hips.rotation.z + b.spine.rotation.z + b.aR.rotation.z + b.fR.rotation.z + b.hR.rotation.z) * .97;
  // where he looks: at somebody, or about him, eyes first and the head after
  let yaw = 0, pit = 0; const free = (1 - a) * (1 - min(1, f.bow * 4)) * (1 - min(1, run)); if (f.watch) { wp.copy(f.watch); g.worldToLocal(wp); const h = wp.y - 159 * CM, d = hypot(wp.x, wp.z); yaw = Math.atan2(-wp.z, wp.x); pit = Math.atan2(h, max(.5, d)); if (abs(yaw) > 1.75) yaw = pit = 0; yaw = max(-1.35, min(1.35, yaw)); pit = max(-.6, min(.6, pit)); }
  else if (dt > 0) { if ((f.lookT -= dt) < 0) { f.lookT = .8 + 3.4 * Math.random() * Math.random() + (k > .3 ? 1 : 0); f.lookY = (Math.random() - .5) * (k > .3 ? .5 : Math.random() < .3 ? 1.8 : .7); f.lookP = (Math.random() - .55) * .28; } yaw = f.lookY * free; pit = f.lookP * free; }
  const e = min(1, dt * 14), hE = min(1, dt * (f.watch ? 5.5 : 3)); f.hy += (yaw * .72 - f.hy) * hE; f.hp += (pit * .7 - f.hp) * hE; const was = f.ey; f.ey += (max(-.55, min(.55, yaw - f.hy)) - f.ey) * e; f.ep += (max(-.35, min(.35, pit - f.hp)) - f.ep) * e; b.head.rotation.y += f.hy * .72 * (1 - a); b.head.rotation.z += f.hp * (1 - a); b.spine.rotation.y += f.hy * .24 * (1 - a);
  if (abs(f.ey - was) > .09 && f.blink <= 0 && Math.random() < .3) f.blink = 1; // people blink when their eyes jump
  // the face
  if (f.near && f.ex) { if ((f.blinkT -= dt) < 0) { f.blink = 1; f.blinkT = 1.4 + Math.random() * 4.2; } if (f.blink > 0) f.blink -= dt * 6.5; const bl = f.blink > 0 ? 1 - abs(f.blink * 2 - 1) ** 2 : 0;
    if (f.face) { const z = FACES[f.face]; for (let i = 0; i < 8; i++) faceTo[i] += z[i] * f.faceAmt; if ((f.faceT -= dt) < 0) f.face = null; } else if (!f.now?.face || f.amt < .1) faceTo[2] += c.mood * .5;
    let jaw = 0; if (f.talk > 0) { f.talk -= dt; jaw = max(0, .5 + .5 * sin(t * 17 + ph) * (.6 + .4 * sin(t * 5.3)) + .35 * sin(t * 29)) * .62 * min(1, f.talk * 5); faceTo[3] += .25 * max(0, sin(t * 2.1 + ph)); }
    const w = min(1, dt * 9); for (let i = 0; i < 8; i++) f.ex[i] += (faceTo[i] - f.ex[i]) * w; f.jaw += (jaw - f.jaw) * min(1, dt * 26); const x = u.mat.userData.u; x.exA.value.set(max(-.4, min(1, max(f.ex[0], bl))), min(1, f.ex[1] + f.jaw), f.ex[2], f.ex[3] + .04 * sin(t * .9 + ph)); x.exB.value.set(f.ex[4], f.ey + f.ex[5], f.ep + f.ex[6], f.ex[7]); }
  // cloth: it hangs back when he moves, swings with the step, and swings on when he turns or stops
  if (dt > 0) { const y = g.rotation.y, r = sin(y - f.y0) / dt; f.y0 = y; const tx = -(mix(3.2, 9, run) * k + min(1, abs(f.rate) * .1)) + sin(u.walk * 2 + .8) * mix(1.6, 3.2, run) * k, tz = max(-9, min(9, r * 2.6)) + sin(u.walk) * mix(1.8, 2.6, run) * k; f.vx += ((tx - f.cx) * 70 - f.vx * 9) * dt; f.vz += ((tz - f.cz) * 70 - f.vz * 9) * dt; f.cx += f.vx * dt; f.cz += f.vz * dt; f.time += dt * (.6 + k * 1.6); u.mat.userData.u.sway.value.set(f.cx, f.cz, .02 * k + .05 * run, f.time); }
}
// Bowing down to the ground: on his knees, on his hands, and flat, and up again the same way. Whoever asks says only whether he bows. How far he is, from 0 to 1, is kept here. Returns where he is in the movement.
function bowing(g, k, t, pose, amt) {
  const u = g.userData, f = u.act, want = pose === 'bow' && amt > .5 ? 1 : 0; if (!want && !f.bow) { f.slow = 0; return 0; } const dt = max(0, min(.1, t - (f.t ?? t))), was = f.bow;
  f.bow = max(0, min(1, f.bow + (want ? 1 : -1) * dt / (k > .15 ? .4 : f.slow ? 1.9 : 1.1))); if (f.bow === 1) f.up = true; if (!was) f.up = false; if (!f.bow) return 0;
  return f.up ? 1 - .44 * f.bow : .02 + .46 * f.bow;
}
// What move() remembers about somebody.
export const memory = () => ({ t: null, bow: 0, up: false, slow: 0, rate: 0, name: null, now: null, old: null, amt: 0, oldAt: 0, k: 0, len: 1, face: null, faceT: 0, faceAmt: 1, talk: 0, jaw: 0, watch: null, lookT: Math.random() * 3, lookY: 0, lookP: 0, hy: 0, hp: 0, ey: 0, ep: 0, blink: 0, blinkT: 1 + Math.random() * 4, ex: new Float32Array(8), near: true, y0: 0, vx: 0, vz: 0, cx: 0, cz: 0, time: Math.random() * 20 });
