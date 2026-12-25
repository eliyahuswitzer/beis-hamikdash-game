import * as THREE from '../../vendor/three.module.min.js';
import { grasp } from './hold.js';
// The instruments of the Leviim, and how they are played. Besides the twelve who sing there are at least two nevalim, nine kinoros, two trumpets, and one tziltzal (Arachin 2:3-5; Rambam, Klei Hamikdash 3:3-4).
// The kinor has seven strings (Arachin 13b). The nevel has the shape of a skin bottle (Rambam on Arachin 2:3); that it is bigger and has more strings, and how they are held, is a guess.
// The tziltzal is one pair of plates that one man strikes together (Arachin 13b), and it was of copper (Divrei Hayamim I 15:19). The trumpets are silver, and kohanim blow them (Klei Hamikdash 3:5).
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, cos, PI, max, min, abs } = Math, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
// What is being played now. Whoever leads the song sets it, and everybody with an instrument follows it.
export const MUSIC = {
  song: false, left: 0, blow: 0, clash: 9, bow: 0, n: 0, since: 9, // `blow` and `bow` count down in seconds, `clash` and `since` count up from the last clash and the last note
  note() { this.n++; this.since = 0; }, sing(on, secs = 1e9) { this.song = on; this.left = secs; }, sound(secs = 3) { this.blow = secs; }, strike() { this.clash = 0; }, prostrate(secs = 2.2) { this.bow = secs; },
  stop() { this.song = false; this.blow = this.bow = 0; }, tick(dt) { this.blow = max(0, this.blow - dt); this.bow = max(0, this.bow - dt); this.clash += dt; this.since += dt; if ((this.left -= dt) < 0) this.song = false; if (this.song && this.since > .62) this.note(); },
};
// ---- shapes: each is one geometry with its colors in the points. y is up, the strings lie across z, and +x is the side that faces away from the player.
const paint = (g, color) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
function join(list) { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3]]) { const a = new Float32Array(list.reduce((s, q) => s + q.attributes[k].array.length, 0)); let i = 0; for (const q of list) { a.set(q.attributes[k].array, i); i += q.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, n)); } return g; }
const tube = (pts, r, color, n = 14) => paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, 7), color), rod = (len, r, color, x, y, z, across) => { const g = new THREE.CylinderGeometry(r, r, len, across ? 8 : 4); if (across) g.rotateX(PI / 2); return paint(g.translate(x, y, z), color); }, turned = (pts, color, n = 20) => paint(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), color);
const WOOD = '#8a4f24', DARK = '#5f3418', GUT = '#efe3c4', SILVER = '#e6eaf0', COPPER = '#d08a4e';
const SHAPES = {
  kinor: () => join([...[-1, 1].map(s => tube([[0, 0, s * .15], [0, .3, s * .31], [0, .62, s * .28], [0, .9, s * .36]], .032, WOOD)), paint(new THREE.BoxGeometry(.13, .24, .44).translate(0, .02, 0), WOOD), paint(new THREE.BoxGeometry(.02, .07, .3).translate(.075, .06, 0), DARK), rod(.84, .028, DARK, 0, .86, 0, 1), ...Array.from({ length: 7 }, (_, i) => rod(.8, .0055, GUT, .06, .46, -.18 + i * .06))]),
  nevel: () => join([paint(new THREE.SphereGeometry(.3, 18, 14).scale(.62, .86, 1).translate(-.03, .12, 0), '#a8713d'), paint(new THREE.SphereGeometry(.262, 18, 10, 0, PI * 2, 0, PI).scale(.1, .8, 1).translate(.155, .13, 0), '#d9b98a'), ...[-1, 1].map(s => tube([[0, .2, s * .25], [0, .55, s * .37], [0, .9, s * .31], [0, 1.22, s * .42]], .038, WOOD)), rod(.98, .034, DARK, 0, 1.18, 0, 1), ...Array.from({ length: 12 }, (_, i) => rod(1.06, .0055, GUT, .1, .66, -.253 + i * .046))]),
  chatzotzrah: () => { const g = turned([[.034, 0], [.02, .015], [.02, .74], [.032, .84], [.06, .92], [.115, .98], [.105, .985], [.05, .925], [.02, .84]], SILVER, 18); g.rotateZ(-PI / 2); return g; }, // from the mouth along +x
  tziltzal: () => { const g = turned([[.001, .055], [.05, .05], [.085, .012], [.26, -.006], [.26, -.016], [.08, 0], [.001, .035]], COPPER, 26); return join([g, paint(new THREE.TorusGeometry(.035, .012, 6, 12).translate(0, .075, 0), DARK)]); }, // the outside is +y
};
const METAL = { chatzotzrah: 1, tziltzal: .55 };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), P = V(), O = V();
// Where a lyre is held, in the size of whoever holds it: forward, up, to the right, and how it is turned.
const HELD = { kinor: { at: [.62, 1.98, -.06], turn: [.1, .42, -.1] }, nevel: { at: [.64, 1.72, -.08], turn: [.08, .36, -.08] } };
// Draws all the instruments of one kind in one go, and moves the hands. Call hold() or far() for each player in every frame, after he has moved, and then done().
export class Band {
  constructor(group) { this.group = group; this.sets = {}; }
  put(kind, m) { const s = this.sets[kind] ||= (() => { const q = new THREE.InstancedMesh(SHAPES[kind](), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: METAL[kind] ? .28 : .5, metalness: METAL[kind] ? (METAL[kind] === 1 ? .8 : .45) : 0, side: METAL[kind] ? THREE.DoubleSide : THREE.FrontSide }), 28); q.frustumCulled = false; q.castShadow = true; q.count = 0; this.group.add(q); return { q, n: 0 }; })(); if (s.n < 28) s.q.setMatrixAt(s.n++, m); }
  done() { for (const k in this.sets) { const s = this.sets[k]; s.q.count = s.n; s.q.visible = s.n > 0; s.q.instanceMatrix.needsUpdate = true; s.n = 0; } }
  far(kind, x, y, z, yaw, s) { if (!HELD[kind]) return; const h = HELD[kind]; M.compose(P.set(x + (h.at[0] * cos(yaw) + h.at[2] * sin(yaw)) * s, y + h.at[1] * s, z + (h.at[2] * cos(yaw) - h.at[0] * sin(yaw)) * s), Q.setFromEuler(E.set(h.turn[0], yaw + h.turn[1], h.turn[2], 'YXZ')), S.setScalar(s)); this.put(kind, M); }
  // g is the figure, `me` keeps what this player remembers, and t is the clock.
  hold(g, kind, me, dt, t) {
    const b = g.userData.bones, s = g.scale.x, to = (v, w = 0) => V(...v).applyMatrix4(M).sub(w ? O.setFromMatrixPosition(M) : O.set(0, 0, 0)), dir = v => to(v, 1).normalize(), ph = g.userData.phase || 0;
    me.k = (me.k || 0) + ((MUSIC.song ? 1 : 0) - (me.k || 0)) * min(1, dt * 3); const k = me.k;
    if (HELD[kind]) { // the left hand holds the frame, and the right hand goes over the strings, one way with each note and back with the next
      const h = HELD[kind], big = kind === 'nevel', sway = sin(t * 1.5 + ph) * k; b.spine.rotation.x += .035 * sway; b.head.rotation.x += -.1 * k + .05 * sway; b.head.rotation.z -= .16 * k + .03 * sin(t * 3 + ph) * k; g.updateMatrixWorld(true);
      me.x = (me.x || 0) + ((MUSIC.n % 2 ? 1 : -1) - (me.x || 0)) * min(1, dt * 11); const up = .06 * sin((me.x + 1) * PI / 2), sw = me.x * (big ? .2 : .15) * k;
      M.compose(V(h.at[0], h.at[1], h.at[2] + .015 * sway), Q.setFromEuler(E.set(h.turn[0] + .05 * sway, h.turn[1], h.turn[2], 'YXZ')), S.setScalar(1)).premultiply(g.matrixWorld); this.put(kind, M);
      grasp(g, 'L', { p: to([-.01, big ? .5 : .4, big ? -.4 : -.335]), n: dir([0, 0, 1]), d: dir([.75, .55, 0]), curl: .62 }, 1);
      const rest = 1 - k, y = big ? .62 : .48; grasp(g, 'R', { p: to([.125 + up * k, y + .1 * sin(MUSIC.n * 1.7) * k, .12 * rest + sw + .02]), n: dir([-1, 0, 0]), d: dir([-.12, .45, -1]), curl: .22 + .25 * (1 - abs(me.x)) * k }, 1);
    } else if (kind === 'chatzotzrah') { // held low, and brought to his mouth to blow
      const u = me.u = (me.u || 0) + ((MUSIC.blow > .25 ? 1 : 0) - (me.u || 0)) * min(1, dt * 5), e = ease(u); b.spine.rotation.z += .07 * e; b.head.rotation.z += .1 * e; if (e > .9) { b.spine.scale.x *= 1.02; g.userData.act.ex[1] = .12; } g.updateMatrixWorld(true);
      const mouth = g.worldToLocal(b.head.localToWorld(V(.235, .17, 0))), a = V(.5, 1.75, .28).lerp(mouth, e), tilt = -.75 + .87 * e + .008 * sin(t * 60) * e; M.compose(a, Q.setFromEuler(E.set(0, .25 * (1 - e), tilt, 'YXZ')), S.setScalar(1)).premultiply(g.matrixWorld); this.put(kind, M);
      grasp(g, 'R', { p: to([.13, -.03, .01]), n: dir([0, 1, -.2]), d: dir([.25, .1, -1]), curl: .8 }, 1); grasp(g, 'L', { p: to([.42, -.03, -.01]), n: dir([0, 1, .2]), d: dir([.25, .1, 1]), curl: .8 }, e * .999 + .001);
    } else if (kind === 'tziltzal') { // held apart, struck together once, and left to ring
      const c = MUSIC.clash, wide = c < .16 ? 1 - ease(c / .1) : ease((c - .2) / .5), ring = c < 3 ? exp3(c) : 0, y = 2.28 + .22 * (c < 2.4 ? wide * ease((c - .2) / .6) * ease((2.4 - c) / .7) : 0), z = .03 + (c > 3.2 ? .3 : .38) * wide; b.spine.rotation.z += .05 * ring; g.updateMatrixWorld(true);
      for (const q of [-1, 1]) { const lean = .22 * wide + .03 * sin(c * 70) * ring; M.compose(V(.82, y, q * (z + .02)), Q.setFromEuler(E.set(q * (PI / 2 - lean), 0, 0)), S.setScalar(1)).premultiply(g.matrixWorld); this.put(kind, M); grasp(g, q < 0 ? 'L' : 'R', { p: to([0, .1, 0]), n: dir([0, -1, 0]), d: dir([.7, 0, -.7]), curl: .75 }, 1); }
    }
  }
}
const exp3 = c => Math.exp(-c * 1.6);
