import * as THREE from '../../../vendor/three.module.min.js';
// Washing hands and feet: right hand on right foot and left on left, standing and bowed (Zevachim 19b; Rambam, Bi'as HaMikdash 5:16). It goes with the pose `feet`.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// The top of his foot, where the hand lies on it. s is 1 for the right and -1 for the left.
export const instep = (a, body, s) => { const b = body.userData.bones; return (s > 0 ? b.ftR : b.ftL).getWorldPosition(V()).addScaledVector(a.fwd, .13 * a.s).addScaledVector(a.right, .02 * s); };
// Lays each hand of the player on its foot by `amt`, and rubs.
export function handsOnFeet(a, c, amt) { if (!amt) return; c.body.updateMatrixWorld(true); const rub = Math.sin(a.t * 7) * .035; for (const s of [1, -1]) a.want[s > 0 ? 'R' : 'L'] = { p: instep(a, c.body, s).addScaledVector(a.fwd, rub).add(V(0, -.06 * a.s, 0)), n: V(0, -1, 0).addScaledVector(a.fwd, -.35).normalize(), d: a.fwd.clone().addScaledVector(a.right, -.12 * s).add(V(0, -.45, 0)).normalize(), curl: .12, amt }; }
