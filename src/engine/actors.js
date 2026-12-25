import * as THREE from '../../vendor/three.module.min.js';
import { CM, DRESS, outfit, vestments, dressed, rig, skinned, character, palette, heads, unpack, join, hash } from '../people/figure.js';
import { move, memory, gesture, face, talk, watch, GESTURES, FACES } from '../people/motion.js';
// The people as the rest of the game uses them. How they look is in src/people/figure.js, and how they move in src/people/motion.js.
export { move, gesture, face, talk, watch, GESTURES, FACES };
export { lamb, still, lay, trot, animal } from '../people/animals.js';
export const carving = f => { return { hi: join([unpack(f.parts.capital)], .02)[0], lo: join([unpack(f.parts.far)], .02)[0] }; }; // stonework sculpted with one column radius as 50 units
const std = (col, r = .8, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: r, ...o });
// kind: man, worker, youth, boy, woman, girl, kohen, levi, gadol. `i` is his number: the same number is always the same person. `s` scales him to the amah, `live` is the player.
// look: {age 0..1, beard, belly, skin, hair, cloth, height, width, jaw, nose, full, lines, young} changes how he looks. `relook` does it later, for the player.
export function person(kind, i, s, live, look) {
  const c = character(kind, i, live, look), pick = kind === 'gadol' ? vestments(['kesones', 'avnet', 'meil', 'ephod', 'choshen', 'mitznefes', 'tzitz']) : DRESS[kind === 'man' && live ? (look?.young ? 'youth' : 'man') : kind === 'man' ? (hash(i + 2) < .22 ? 'worker' : c.age < .1 ? 'youth' : 'man') : kind] || DRESS.man, bones = rig(heads), mat = dressed(palette(c, kind, i, live)), g = new THREE.Group(), tilt = new THREE.Group();
  let lods = outfit(...pick), level = live ? 0 : 1; const mesh = skinned(lods[level], mat, bones, null, 3.4), [hips, spine, head, aL, fL, aR, fR, lL, sL, lR, sR, hL, hR, ftL, ftR, ...fing] = bones; tilt.add(mesh); g.add(tilt); g.scale.setScalar(s * c.height);
  const x = mat.userData.u, wide = live || c.child ? 1 : .96 + .1 * hash(i + 7), hs = c.child ? 1.06 + (.8 - c.height) * .55 : c.woman ? 1.03 : 1.06; x.shA.value.set(c.width, c.jaw, c.nose, c.long); x.shB.value.set(c.beard, c.full, c.belly, c.lines ?? c.age); head.scale.set(hs / wide, hs, hs / wide);
  const u = g.userData = { phase: i * 1.7 % 6.283, tilt, mesh, mat, wide, looks: c, act: memory(), bones: { hips, spine, head, aL, fL, aR, fR, lL, sL, lR, sR, hL, hR, ftL, ftR, fing }, walk: i, near(d) { const n = live || d < 11 ? 0 : d < (level === 2 ? 26 : 30) ? 1 : 2; u.act.near = live || d < 40; if (n !== level) { level = n; mesh.geometry = lods[n]; } } }; Object.defineProperty(u, 'fig', { get: () => ({ hi: lods[0], lo: lods[2] }) });
  u.dress = (body, worn) => { lods = outfit(body, worn); mesh.geometry = lods[level]; }; if (live) u.relook = q => { // another look for the same figure, without making it again
    u.like = null; const n = character(kind, i, true, q); u.looks = n; palette(n, kind, i, true).forEach((v, k) => x.pal.value[k].copy(v)); x.shA.value.set(n.width, n.jaw, n.nose, n.long); x.shB.value.set(n.beard, n.full, n.belly, n.lines); g.scale.setScalar(s * n.height); if (kind === 'man') u.dress(...DRESS[q?.young ? 'youth' : 'man']); };
  if (kind === 'gadol') u.wear = list => u.dress(...vestments(list));
  if (live && !['levi', 'kohen', 'gadol'].includes(kind)) { // things to be left behind at the bench
    const put = (geo, m, to, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; to.add(q); return q; };
    const pts = []; for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(Math.sin(k * 1.9) * .025, k / 12 * 3.3, Math.cos(k * 1.3) * .025)); const staff = new THREE.Group(); put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .042, 8), std('#6d4728'), staff, 0, -1.72, 0); put(new THREE.SphereGeometry(.075, 12, 10), std('#5a3820'), staff, 0, 1.58, 0); staff.position.set(.02, -.17, 0); hR.add(staff); u.staff = staff;
    const pouch = new THREE.Group(); put(new THREE.LatheGeometry([[0, 0], [.13, .02], [.17, .12], [.14, .24], [.05, .31], [.08, .37], [0, .37]].map(a => new THREE.Vector2(...a)), 18), std('#8a5a30'), pouch, 0, 0, 0).scale.z = .75; put(new THREE.TorusGeometry(.055, .014, 6, 16).rotateX(Math.PI / 2), std('#d8b56a'), pouch, 0, .31, 0); pouch.position.set(.26, -.12, .3); hips.add(pouch);
    const shoes = [skinned(outfit('man', ['shoeL', 'shoeR'])[1], mat, bones, mesh.skeleton, 3.4)]; tilt.add(...shoes); u.kit = { staff, pouch, shoes };
  }
  move(g, 0, 0); return g;
}
// Puts a hand on a point in the world: the elbow bends down and outward, and the arm turns from the pose it is in by `amt`.
const T3 = () => new THREE.Vector3(), tS = T3(), tE = T3(), tD = T3(), tP = T3(), tA = T3(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
export function reachTo(g, side, to, amt = 1) {
  if (!to || amt < .01) return; const b = g.userData.bones, l = side === 'L', up = l ? b.aL : b.aR, lo = l ? b.fL : b.fR, hand = l ? b.hL : b.hR; g.updateWorldMatrix(true, true);
  const size = g.scale.x, u = lo.position.length() * size, f = hand.position.length() * size * 1.22; up.getWorldPosition(tS); tD.subVectors(to, tS); const d = Math.min(tD.length(), (u + f) * .985); tD.normalize(); const cos = Math.max(-1, Math.min(1, (u * u + d * d - f * f) / (2 * u * d)));
  tP.set(-.35, -1, l ? -.55 : .55).transformDirection(b.spine.matrixWorld); tP.addScaledVector(tD, -tP.dot(tD)).normalize(); tE.copy(tS).addScaledVector(tD, u * cos).addScaledVector(tP, u * Math.sqrt(1 - cos * cos)); tA.copy(tS).addScaledVector(tD, d);
  const turn = (bone, child, dir) => { bone.parent.getWorldQuaternion(qA).invert(); dir.applyQuaternion(qA).normalize(); qB.setFromUnitVectors(tP.copy(child.position).normalize(), dir); bone.quaternion.slerp(qB, amt); bone.updateMatrixWorld(true); };
  turn(up, lo, tD.subVectors(tE, tS)); lo.getWorldPosition(tE); turn(lo, hand, tD.subVectors(tA, tE)); hand.rotation.z *= 1 - amt;
}
