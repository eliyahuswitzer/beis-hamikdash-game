import * as THREE from '../../../vendor/three.module.min.js';
import { person, move } from '../../engine/actors.js';
import { grasp } from '../../people/hold.js';
import { salt, LIMBS } from '../../people/korban.js';
// The limbs of the tamid. The six kohanim who won them stand in a row with their pieces in their hands, and go one behind another to the lower half of the ramp, on its west side (Tamid 4:3, Rambam, Temidin Umusafin 6:3).
// In a mission where the player carries one of them, the other five are here. In the mission of the fourth goral all six pieces lie on the ramp.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { PI, max, min, hypot, atan2 } = Math, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
const ORDER = Object.keys(LIMBS), SPEED = 5.2, LAY = 1.6; let R = null, W = null;
const slotAt = (w, i) => { const a = w.plan.aims.rampLow, x = a.x - .1 - 1.3 * (i % 2), z = a.z + 1.7 + 1.35 * i; return V(x, floor(w, x, z, a.y), z); }, floor = (w, x, z, y) => w.phys.floor(x, z, (y ?? 0) + 3) ?? y;
function prop(w, kind) { const g = w.acts.leave(kind, V(), { size: w.acts.size(kind) }); w.acts.left.pop(); g.userData.mine = 1; return g; }
function lie(w, g, i) { const p = slotAt(w, i), f = (x, z) => floor(w, p.x + x, p.z + z, p.y); g.position.copy(p).y += .1; g.quaternion.setFromUnitVectors(V(0, 1, 0), V(f(-.4, 0) - f(.4, 0), .8, f(0, -.4) - f(0, .4)).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 2)); salt(g, .5); }
function make(w, d, mine) { drop(); R = { def: d, mine, t: 0, men: [] }; const s = w.scale, p = w.plan.spots, at = p.limbs, west = p.swCorner.x - 1.2;
  ORDER.forEach((kind, i) => { if (kind === mine) return; const g = prop(w, kind); if (!mine) { R.men.push({ kind, g, i }); lie(w, g, i); return; }
    const n = R.men.length, who = person('kohen', 71 + i * 9 + (d.seed || 0) % 40, s), slot = slotAt(w, i), start = [at.x - 3.4 - n * 1.75, at.z + 2.6]; w.scene.add(who);
    const path = [start, [west - .4, at.z + 6], [west, p.swCorner.z], [west, p.rampFoot.z - 6], [w.plan.aims.rampLow.x - 1, p.rampFoot.z + .3], [slot.x + 1.1, slot.z + .5]], back = [[slot.x + 1.1, slot.z + .5], [w.plan.aims.rampLow.x - 1, p.rampFoot.z + .6], [west + 1 + n * 1.5, p.rampFoot.z + 3.5]];
    R.men.push({ kind, g, i, who, n, path, back, len: length(path), home: length(back) }); });
}
const length = l => l.slice(1).reduce((s, q, i) => s + hypot(q[0] - l[i][0], q[1] - l[i][1]), 0);
function along(l, d) { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], s = hypot(b[0] - a[0], b[1] - a[1]); if (d <= s || i === l.length - 1) { const t = min(1, max(0, d / s)); return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, turn: atan2(-(b[1] - a[1]), b[0] - a[0]), end: d >= s && i === l.length - 1 }; } d -= s; } }
function drop() { if (!R) return; for (const m of R.men) { W.scene.remove(m.g); if (m.who) { W.scene.remove(m.who); m.who.traverse(o => o.skeleton?.dispose()); } } R = null; }
const turnTo = (g, a, k) => { const d = a - g.rotation.y; g.rotation.y += atan2(Math.sin(d), Math.cos(d)) * k; };

export const system = { id: 'limbs', start(w) { W = w; w.on('home', drop); w.on('build', drop); },
  tick(dt, w) { W = w; const d = w.def, m = w.mission, s = d?.steps, take = s?.findIndex(q => q.effect && LIMBS[q.effect.slice(6)]) ?? -1; if (!m || take < 0 || !w.plan.aims.rampLow || !w.plan.spots.swCorner) return drop();
    const kind = s[take].effect.slice(6), up = s.findIndex(q => q.show === 'toFire'); if (R?.def !== d) make(w, d, up >= 0 ? null : kind);
    if (up >= 0) { for (const q of R.men) q.g.visible = !(q.kind === kind && m.i > take) && m.i <= up && !(q.kind === kind && w.acts.name === 'take'); return; }
    if (m.i <= take) R.t = 0; else if (dt) R.t += dt; // they set out when he has taken his own
    for (const q of R.men) { const g = q.who, u = g.userData, t = R.t - .7 - q.n * 1.15, go = t * SPEED, there = q.len / SPEED, laid = t - there, home = laid - LAY, last = u.at; let at, k = 0, down = 0;
      if (t <= 0) at = { ...along(q.path, 0), turn: -PI / 2 }; else if (laid < 0) { at = along(q.path, go); k = min(1, t * 3, -laid * 3); } else if (home < 0) { at = { ...along(q.path, 1e9), turn: PI }; down = ease(laid / .5) * ease((LAY - laid) / .5); } else { at = along(q.back, home * SPEED); k = at.end ? 0 : 1; if (at.end) at.turn = PI / 2; }
      g.position.set(at.x, floor(w, at.x, at.z, last ?? w.plan.spots.limbs.y), at.z); u.at = g.position.y; turnTo(g, at.turn, last === undefined ? 1 : min(1, dt * 7)); u.near(hypot(w.me.x - at.x, w.me.z - at.z)); u.walk += k * dt * SPEED * .72 * 1.35 / w.scale; move(g, k * .75, R.t + q.i * 7 + performance.now() / 1000, down > .02 ? 'wash' : null, down);
      if (laid > .55) { if (!q.put) { q.put = 1; lie(w, q.g, q.i); } if (home > 0) continue; } else { q.put = 0; const p = g.localToWorld(V(.74, 1.98 - 1.25 * down, 0)), f = ease(laid / .5); salt(q.g, 0); q.g.rotation.set(0, g.rotation.y, 0); q.g.position.copy(p); if (f > 0) q.g.position.lerp(slotAt(w, q.i), f); }
      const amt = laid > .55 ? 1 - ease((laid - .55) / .3) : 1; if (hypot(w.me.x - at.x, w.me.z - at.z) > 45) continue; q.g.updateMatrixWorld(true); const fwd = V(1, 0, 0).transformDirection(g.matrixWorld), right = V(0, 0, 1).transformDirection(g.matrixWorld), dish = q.kind === 'innards';
      for (const [side, z] of [['L', -1], ['R', 1]]) { const p = q.g.position.clone().addScaledVector(right, (dish ? .42 : .3) * z * w.scale).add(V(0, (dish ? .06 : -.03) * w.scale, 0)); grasp(g, side, { p, n: dish ? V(0, .7, 0).addScaledVector(right, -z).normalize() : V(0, 1, 0), d: fwd.clone().addScaledVector(right, -.12 * z).normalize(), curl: .25 }, amt); } } } };
