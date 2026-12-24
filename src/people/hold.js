import * as THREE from '../../vendor/three.module.min.js';
// Holding things. An object says where it can be held (GRIPS), and grasp() brings a hand there: the wrist arrives so that the palm lies on that spot,
// the hand turns to the way the object wants it, the elbow follows, and the fingers close.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), CM = 1 / 51.3;
// The left hand as it was sculpted: along the fingers, toward the thumb, and out of the palm. The right hand is its mirror.
const E = [-.5, 115.5, -30], H = [5, 95, -39.5], X = V(H[0] - E[0], H[1] - E[1], H[2] - E[2]).normalize(), Y = V(1, 0, 0).addScaledVector(X, -X.x).normalize(), N = V().crossVectors(X, Y);
const HANDS = { L: hand(1), R: hand(-1) };
function hand(m) { const f = v => V(v.x, v.y, v.z * m), d = f(X), n = f(N); return { d, n, palm: d.clone().multiplyScalar(7 * CM).addScaledVector(n, 1.5 * CM), rest: basis(d, n).invert() }; }
function basis(d, n) { const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x)).normalize(), y = V().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }

// Where each thing is held, measured on the thing itself. Its front is +x, and the right hand is at +z.
//   p: where the palm goes     n: what the palm faces     d: where the fingers point     curl: how far they close, 0 to 1
const both = (p, n, d, curl) => ({ L: { p: [p[0], p[1], -p[2]], n: [n[0], n[1], -n[2]], d: [d[0], d[1], -d[2]], curl }, R: { p, n, d, curl } });
const around = (r, y, lift = .25, curl = .22) => both([0, y, r], [0, lift, -1], [1, -.12, -.25], curl); // one hand on each side
export const GRIPS = {
  bowl: { ...around(.34, .17, .5, .1), under: { p: [-.04, .005, .05], n: [0, 1, 0], d: [.95, 0, -.3], curl: .16 } },
  basket: around(.38, .3), flour: around(.36, .12, .6), breads: around(.44, .06, .7), dish: around(.42, .07, .7), emurim: { ...around(.42, .07, .7), under: { p: [-.04, 0, .05], n: [0, 1, 0], d: [.95, 0, -.3], curl: .12 } }, jug: around(.27, .32, .1, .3), kaf: { ...around(.28, .14, .5), under: { p: [-.04, .01, 0], n: [0, 1, 0], d: [.95, 0, .3], curl: .2 } },
  cup: { ...both([0, .4, .16], [0, .1, -1], [1, 0, -.3], .4) }, mug: around(.19, .2, 0, .42),
  portion: both([0, -.07, .2], [0, 1, -.35], [1, 0, -.2], .2), ...Object.fromEntries(['headleg', 'arms', 'tailleg', 'breast', 'sides'].map(k => [k, both([0, k === 'headleg' ? -.02 : -.03, .3], [0, 1, -.2], [1, 0, -.12], .25)])), innards: { ...around(.42, .07, .7), under: { p: [-.04, 0, .05], n: [0, 1, 0], d: [.95, 0, -.3], curl: .12 } }, logs: { L: { p: [.42, -.17, 0], n: [0, 1, 0], d: [0, 0, 1], curl: .4 }, R: { p: [-.42, -.17, 0], n: [0, 1, 0], d: [0, 0, 1], curl: .4 }, turn: Math.PI / 2 },
  pan: { L: { p: [-.62, .06, 0], n: [0, 1, 0], d: [0, 0, 1], curl: .85 }, R: { p: [-1, .06, 0], n: [0, 1, 0], d: [0, 0, -1], curl: .85 } },
  pouch: { R: { p: [0, .32, .05], n: [0, 0, -1], d: [.4, -1, 0], curl: .85 } }, seal: { R: { p: [-.06, -.03, 0], n: [0, 1, 0], d: [1, 0, -.2], curl: .5 } }
};
// Where he carries it when he walks: forward, up from the floor, and to the right, in the size of the one who carries. `one` is held in the right hand alone.
export const CARRY = { bowl: { at: [.68, 2.12, .4], one: 1 }, portion: { at: [.7, 1.96, 0], size: 1.2 }, ...Object.fromEntries(['headleg', 'arms', 'tailleg', 'breast', 'sides', 'innards'].map(k => [k, { at: [.74, 1.98, 0], size: k === 'innards' ? 1.1 : 1 }])), emurim: { at: [.72, 2.02, 0], size: 1.15 }, logs: { at: [.58, 1.95, 0] }, pan: { at: [1.5, 1.95, .16] }, jug: { at: [.6, 1.8, 0] }, basket: { at: [.72, 1.75, 0] }, flour: { at: [.72, 2, 0] }, breads: { at: [.74, 2.05, 0] } };
export const mix = (a, b, k) => k <= 0 ? a : k >= 1 ? b : { p: a.p.map((v, i) => v + (b.p[i] - v) * k), n: a.n.map((v, i) => v + (b.n[i] - v) * k), d: a.d.map((v, i) => v + (b.d[i] - v) * k), curl: a.curl + (b.curl - a.curl) * k };

const S = V(), M = V(), W = V(), T = V(), D = V(), P = V(), A = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion();
// Brings one hand of a figure to {p, n, d, curl}, in the world, by `amt`. Returns how far the palm fell short, as a vector.
export function grasp(g, side, to, amt = 1, out = V()) {
  const b = g.userData.bones, l = side === 'L', h = HANDS[side], up = l ? b.aL : b.aR, lo = l ? b.fL : b.fR, hd = l ? b.hL : b.hR; g.updateWorldMatrix(true, true);
  up.getWorldPosition(S); lo.getWorldPosition(M); hd.getWorldPosition(W); hd.getWorldQuaternion(q2); const u = S.distanceTo(M), f = M.distanceTo(W), size = g.scale.x;
  q1.copy(basis(to.d, to.n)).multiply(h.rest); q3.copy(q2).slerp(q1, amt); // how the hand is turned in the world
  T.copy(to.p).sub(P.copy(h.palm).multiplyScalar(size).applyQuaternion(q1)); T.lerp(W, 1 - amt);
  D.subVectors(T, S); const far = D.length(), d = Math.max(Math.abs(u - f) + .02, Math.min(far, (u + f) * .992)); D.normalize(); const c = Math.max(-1, Math.min(1, (u * u + d * d - f * f) / (2 * u * d)));
  P.set(-.5, -1, l ? -.42 : .42).transformDirection(b.spine.matrixWorld); P.addScaledVector(D, -P.dot(D)).normalize(); M.copy(S).addScaledVector(D, u * c).addScaledVector(P, u * Math.sqrt(1 - c * c)); T.copy(S).addScaledVector(D, d);
  aim(up, lo, A.subVectors(M, S)); lo.getWorldPosition(M); aim(lo, hd, A.subVectors(T, M));
  lo.getWorldQuaternion(q2).invert(); hd.quaternion.copy(q2.multiply(q3)); hd.updateMatrixWorld(true);
  const z = l ? -1 : 1, fg = b.fing; if (fg) [1.25, 1.35, 1.25, 1.35, .55].forEach((v, i) => { const x = fg[(l ? 0 : 5) + i].rotation; x.x += (v * z * to.curl - x.x) * amt; });
  hd.getWorldPosition(W); hd.getWorldQuaternion(q2); return out.copy(h.palm).multiplyScalar(size).applyQuaternion(q2).add(W).sub(to.p);
}
const q4 = new THREE.Quaternion(), q5 = new THREE.Quaternion(), C = V();
function aim(bone, child, dir) { bone.getWorldQuaternion(q4); C.copy(child.position).applyQuaternion(q4).normalize(); q5.setFromUnitVectors(C, dir.normalize()); q5.multiply(q4); bone.parent.getWorldQuaternion(q4).invert(); bone.quaternion.copy(q4.multiply(q5)); bone.updateMatrixWorld(true); }
