import { T } from '../days/kit.js';
import { animal, trot } from '../../engine/actors.js';
// The two goats and the bull, with what this day needs from them: a way to walk, a head that bends under his hands, and the red wool. They face +x like everybody else.
const HEAD = { goat: [.06, .16], bull: [.1, .22], ram: [.06, .16], lamb: [.06, .14] };
export function beast(kind, s, i = 0) {
  const g = animal(kind, s, kind === 'goat' ? 0 : i), u = g.userData, bones = u.bones, big = kind === 'bull', [cx, cy] = HEAD[kind]; u.phase = 3 + i * 11.3; // the two goats look the same, and don't move at the same moment
  const f = { g, bones, kind, k: 0, path: [], speed: 4, turn: 0, low: 0, look: 0, up: 0, then: null, // low: the head goes down to the ground. look: it turns its head to a side. up: it lifts its head, to bleat
    put(x, y, z, turn) { g.position.set(x, y, z); if (turn != null) f.turn = g.rotation.y = turn; f.path = []; return f; },
    crown: () => bones[2].localToWorld(new T.Vector3(cx, cy, 0)), // the top of the head, between the horns
    tie(neck) { const w = new T.Mesh(new T.TorusGeometry(big ? .2 : .1, .035, 8, 18).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#c4142a', roughness: 1 })); w.position.set(.02, .2, 0); const e = new T.Mesh(new T.CylinderGeometry(.03, .012, .5, 6), w.material); e.position.set(.05, -.24, .06); w.add(e); if (neck) { w.scale.set(2.1, 1.4, 2.1); w.position.set(0, .16, 0); w.rotation.z = .5; bones[1].add(w); } else bones[2].add(w); f.wool = w; return f; }, // the red wool, on the head, or on the neck
    tick(dt, t, floor) {
      const p = f.path[0], q = g.position; let go = 0; if (p) { const dx = p[0] - q.x, dz = p[1] - q.z, l = Math.hypot(dx, dz), v = Math.min(l, f.speed * dt); go = 1; if (l > 1e-4) { q.x += dx / l * v; q.z += dz / l * v; f.turn = Math.atan2(-dz, dx); } q.y = p[2] ?? floor?.(q.x, q.z, q.y + 1.4) ?? q.y; u.walk += v / s * (big ? .9 : 1.4); if (l < .15) { const e = f.path.shift(); if (e[3] != null) f.turn = e[3]; if (!f.path.length) { const n = f.then; f.then = null; n?.(); } } }
      const r = f.turn - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 4); f.k += (go - f.k) * Math.min(1, dt * 6); trot(g, f.k, t); if (f.low > .01) for (const [n, z] of [[1, -.32], [2, -.2]]) { const a = bones[n].rotation; a.set(a.x * (1 - f.low), a.y * (1 - f.low), a.z * (1 - f.low) + z * f.low); } if (f.look || f.up) for (const [n, y, z] of [[1, .55, .22], [2, .6, .3]]) { const a = bones[n].rotation; a.y += f.look * y; a.z += f.up * z; }
    } };
  return f;
}
