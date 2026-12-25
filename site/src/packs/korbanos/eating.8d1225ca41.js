import * as THREE from '../../../vendor/three.module.min.js';
import { GRIPS, CARRY } from '../../people/hold.js';
import { piece } from '../../people/korban.js';
import { eatsAt } from '../../data/missions/eating.js';
import { give } from '../days/kit.js';
// The meat that is left after the emurim are on the fire (the steps are in src/data/missions/eating.js): it lies on the marble table, and is given to the owner or to another kohen.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lay = list => () => { const g = new THREE.Group(); for (const [kind, x, y, z, r] of list) { const m = piece(kind), h = new THREE.Group(); m.geometry.boundingBox || m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(V()); m.position.copy(c).negate(); h.add(m); h.position.set(x, y + c.y, z); h.rotation.y = r; g.add(h); } return g; };
// The kohanim's part of shelamim: the chest on one hand and the right thigh on the other. And the meat that is eaten, without any of the fat that was burned.
const dues = lay([['chest', .02, 0, .3, 0], ['leg', .06, 0, -.3, .1]]), left = lay([['ribs', 0, 0, 0, 0], ['leg', .04, .12, .15, .15], ['arm', -.02, .13, -.17, Math.PI - .2]]);
GRIPS.dues = GRIPS.breast; CARRY.dues = CARRY.breast; GRIPS.meat = GRIPS.portion; CARRY.meat = CARRY.portion;
const meat = give('meat');
export const eatProps = { dues, meat: left }, eatScenes = { meatGive: meat.scene }, eatShows = { meatGive: meat.show };
export const table = { id: 'korbanos-table', tick(dt, w) { const d = w.def, m = w.mission, at = m && eatsAt(d?.type) ? d.steps.findIndex(s => s.id === 'share') : -1; if (at < 0) return; const up = d.steps.findIndex(s => s.id === 'haktarah'), there = m.i > up;
    for (const g of w.acts.left) if (g.userData.kind === 'meat') g.visible = there;
    if (there) for (const g of w.scene.children) if (g.userData.kind === 'hanging') g.visible = false; // it was taken down from the hooks and cut up
    // The owner goes back to his place in the Ezras Yisrael, and waits there for his meat.
    const o = w.owner, p = w.plan.spots.owner; if (there && eatsAt(d.type) === 'home' && o && p && !o.path.length && Math.hypot(o.g.position.x - p.x, o.g.position.z - p.z) > 1) { o.pose = null; o.path = [[p.x, p.z]]; } } };
