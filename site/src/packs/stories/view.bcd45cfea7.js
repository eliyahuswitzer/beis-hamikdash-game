// Where the view stands while a story is told: across from whoever speaks, over the shoulder of the one who listens, or beside the player.
import { T } from '../days/kit.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
export const eye = { pos: V(), look: V(), goal: V(), at: V(), aim: V(), cut: true, t: 0, slide: V() };
// `eye.room` {x0, x1, z0, z1} keeps the view inside a place whose walls are curtains, because one can walk through those.
const out = p => eye.room && (p.x < eye.room.x0 || p.x > eye.room.x1 || p.z < eye.room.z0 || p.z > eye.room.z1);
const head = g => g.userData.bones.head.getWorldPosition(V());
// The nearest place to `pos` from which nothing stands between it and what it looks at. It tries the other side too, and then comes closer.
function clear(w, look, choices) {
  const seen = p => { const n = Math.ceil(look.distanceTo(p) / .4), q = V(); for (let i = 2; i <= n; i++) { q.copy(look).lerp(p, i / n); if (out(q) || w.phys.inside(q.x, q.y, q.z, .2)) return (i - 1) / n; } return 1; };
  let best = null; for (const p of choices) { const k = seen(p); if (!best || k > best.k + .02) best = { p, k }; if (k === 1) break; } return best.p.lerp(look, 1 - Math.max(.3, best.k));
}
export function aimAt(pos, look, slide = [0, 0, 0], soft) { eye.goal.set(...pos); eye.at.set(...look); eye.slide.set(...slide); eye.t = 0; eye.cut = !soft; if (!soft) { eye.pos.copy(eye.goal); eye.look.copy(eye.at); } }
// `who` speaks to `to`. Both are figures, and `to` may be missing.
export function speaker(w, who, to) {
  const s = w.scale, h = head(who), l = to && to !== who ? head(to) : h.clone().add(V(Math.cos(who.rotation.y), 0, -Math.sin(who.rotation.y)).multiplyScalar(4)), d = h.clone().sub(l).setY(0), far = d.length(); d.divideScalar(far || 1); const side = V().crossVectors(d, UP), back = Math.min(4.6, Math.max(3.4, far * .9 + 1.1)) * s, at = h.clone().add(V(0, -.62 * s, 0));
  const place = k => h.clone().addScaledVector(d, -back).addScaledVector(side, k * 1.7 * s).add(V(0, .35 * s, 0)); aimAt(clear(w, at, [place(1), place(-1)]).toArray(), at.toArray(), side.multiplyScalar(-.12).toArray());
}
// The player and what is around him, a little from the front, or from above and beside him when he lies down.
export function beside(w, down, far = 1) {
  const s = w.scale, g = w.body, p = g.position, f = V(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y)), side = V().crossVectors(f, UP), at = down ? p.clone().add(V(0, .1, 0)) : p.clone().add(V(0, 1.7 * s * g.scale.y / s, 0)); if (down) at.addScaledVector(f, -.2);
  const place = (a, b, y) => p.clone().addScaledVector(f, a * s * far).addScaledVector(side, b * s * far).add(V(0, y * s * (1 + (far - 1) * .6), 0)), list = down ? [place(2.4, 3.4, 3), place(2.4, -3.4, 3)] : [place(4.2, 2.6, 2.9), place(4.2, -2.6, 2.9), place(-4, 2.6, 3.4)]; aimAt(clear(w, at, list).toArray(), at.toArray(), side.multiplyScalar(.1).toArray());
}
export function moveEye(dt) { eye.t += dt; const g = eye.goal.clone().addScaledVector(eye.slide, eye.t); if (eye.cut) { eye.pos.copy(g); eye.look.copy(eye.at); eye.cut = false; } else { const q = Math.min(1, dt * 1.6); eye.pos.lerp(g, q); eye.look.lerp(eye.at, q); } }
// While this scene plays the player stands still, and the story moves the view.
// `eye.body` may bend the player's own body, after he has been drawn standing.
export const seeing = { len: 9, pose: () => null, limbs: (b, k, t, q) => eye.body?.(b, t, q), shots: [[0, [0, 0, 0], [1, 0, 0], { of: v => (v[0] ? eye.look : eye.pos).clone(), free: 1 }]] };
