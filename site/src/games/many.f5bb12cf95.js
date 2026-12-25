// A crowd that a game moves itself: hundreds of people who all go one way, press together and make room. The people thread's Crowd draws them, near ones as full figures and the rest in one go, and here only their places are worked out.
// A road is {at(s, u): {x, z}, face, half(s), end}: s is how far along, u how far to the right of the middle, half(s) how wide it is there.
import { Crowd } from '../people/crowd.js';
import { animal } from '../people/animals.js';
import { clamp } from './kit.js';
export function many(api, max = 14) {
  const { THREE } = api, c = new Crowd({ scene: api.group }), cam = new THREE.PerspectiveCamera(), hemp = new THREE.MeshStandardMaterial({ color: '#a88a58', roughness: 1 }); c.build({ people: [], walkers: [], zones: [], throng: {} }, { floor: (x, z, y) => api.floor(x, z, y), hit: () => false, zone: () => null, push() {} }, api.scale);
  c.noBirds = true; c.live = () => {}; c.solid = () => {}; c.fixedCount = () => Infinity; c.max = Math.min(innerWidth, innerHeight) < 600 ? Math.ceil(max * .6) : max; let t = 0;
  return { list: c.people, pool: c.pool,
    add(kind, i, more = {}) { const a = c.add({ kind, i, x: 0, z: 0, face: 0, ...more }); a.speed = more.speed ?? a.speed; return a; },
    // He leads a lamb on a rope.
    lead(a) { const g = animal('lamb', api.scale, a.id), rope = g.userData.rope = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 5), hemp); g.position.set(a.x, a.y, a.z); api.group.add(g, rope); c.beasts.push({ g, a, k: 'lamb' }); },
    remove(a) { const b = c.beasts.findIndex(q => q.a === a); if (b >= 0) { const [q] = c.beasts.splice(b, 1); api.group.remove(q.g, q.g.userData.rope); q.g.userData.mesh.skeleton.dispose(); } if (a.g) c.drop(a); c.people.splice(c.people.indexOf(a), 1); },
    tick(dt, eye, look) { t += dt; cam.position.set(...eye); cam.lookAt(...look); cam.updateMatrixWorld(); c.tick(dt, t, { me: api.me, cam, live: false, calm: false, pal: null, busy: false }); }, end() { c.clear(); hemp.dispose(); } };
}
// People who all go up one road. Each has s, u and his own pace. `me` is {s, u, r, wide}: they don't walk into him, and `wide` makes them give more room.
export function stream(api, folk, road, r) {
  const L = folk.list, cells = new Map(), key = (a, b) => a * 64 + b;
  return function flow(dt, me, others = []) {
    cells.clear(); for (const a of L) { if (a.s == null) continue; const k = key(Math.floor(a.s / 3), Math.floor(a.u / 3)); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(a); }
    for (const a of L) {
      if (a.s == null) continue; let go = a.speed, side = 0; const cs = Math.floor(a.s / 3), cu = Math.floor(a.u / 3); if (a.stop > 0) { a.stop -= dt; go = 0; } if (a.aside > 0) a.aside -= dt;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const b of cells.get(key(cs + i, cu + j)) || []) {
        if (a === b) continue; const ds = b.s - a.s, du = b.u - a.u, d = Math.hypot(ds, du) || .01; if (d < 1.45) { const q = (1.45 - d) * 2.2; side -= du / d * q; go -= ds / d * q * 1.4; } if (ds > 0 && ds < 2.6 && Math.abs(du) < 1.05) { go = Math.min(go, Math.max(.2, b.v * .96)); side += (du > 0 ? -1 : 1) * .5; }
      }
      for (const m of [me, ...others]) { const ds = m.s - a.s, du = m.u - a.u, d = Math.hypot(ds, du) || .01, wide = 1.5 + (m.wide || 0); if (d < wide) side -= du / d * (wide - d) * 2.4; if (ds > 0 && ds < 2.2 && Math.abs(du) < 1.1) go = Math.min(go, Math.max(0, m.v || 0)); }
      if (a.aside > 0) side += a.way * 3.4; a.want = (a.want || 0) + (r() - .5) * dt * 1.6; a.want *= 1 - dt * .4; side += a.want;
      const w = road.half(a.s + 5) - .7, now = road.half(a.s) - .6; if (Math.abs(a.u) > w) side -= Math.sign(a.u) * Math.min(3, (Math.abs(a.u) - w) * 1.2); a.v = (a.v ?? go) + (Math.max(0, go) - (a.v ?? go)) * Math.min(1, dt * 4); a.side = (a.side || 0) + (side - (a.side || 0)) * Math.min(1, dt * 5);
      a.s += a.v * dt; a.u = clamp(a.u + clamp(a.side, -3.4, 3.4) * dt, -now, now); for (const [cx, cu2, cr] of road.posts || []) { const ds = a.s - cx, du = a.u - cu2, d = Math.hypot(ds, du); if (d < cr) { a.s = cx + ds / d * cr; a.u = cu2 + du / d * cr; } }
      const p = road.at(a.s, a.u), turn = road.face + Math.PI / 2 - clamp(Math.atan2(a.side * .8, Math.max(.8, a.v)), -.9, .9) - a.face; a.x = p.x; a.z = p.z; a.face += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6); a.y = road.y ? road.y(a.s, a.u) : a.y; const v = Math.hypot(a.v, a.side * .6); a.k += (Math.min(1, v / 2.4) - a.k) * Math.min(1, dt * 6); a.walk += v / api.scale / a.look.height * dt * 1.1;
    }
  };
}
