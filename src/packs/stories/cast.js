// The people and things that several stories share. `c` is the cast of the days' kit: add(), thing(), drop().
import { T, std, metal, lathe, mesh, ease } from '../days/kit.js';
import { character, hash, palette } from '../../people/figure.js';
import { seated } from '../court/seats.js';
import { face } from '../../engine/actors.js';
// The first number from `i` on whose man is old, or not. A number is always the same person.
export const man = (i, old = false, clean = 1) => { for (let n = i; n < i + 200; n++) if (hash(n + 2) >= .22) { const a = character('man', n).age; if (old ? a > .8 : a > .15 && a < .6 * clean) return n; } return i; };
// Lies on his back on the floor, or gets up again, a little at a time. `f` is somebody of the cast.
export const lying = (g, k) => { const t = g.userData.tilt; t.rotation.z = 1.5 * k; t.position.set(1.2 * k, .34 * k, 0); };
export function sleeper(f) { let k = f.down ? 1 : 0; f.each = (_, t, dt) => { k += Math.sign((f.down ? 1 : 0) - k) * Math.min(Math.abs((f.down ? 1 : 0) - k), dt * 1.3); lying(f.g, ease(k)); }; f.rest = (on, now) => { f.down = on; if (now) k = on ? 1 : 0; face(f.g, on ? 'asleep' : 'calm', 1e9); return f; }; return f; }
export function crown() {
  const g = new T.Group(), gold = metal('#ffc64f', .22), r = .245; g.add(mesh(new T.CylinderGeometry(r, r * .96, .09, 32, 1, true), gold)); g.children[0].material = gold;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, p = mesh(new T.ConeGeometry(.045, .15, 4), gold, Math.cos(a) * r, .11, Math.sin(a) * r), s = mesh(new T.SphereGeometry(.022, 8, 6), std(i % 2 ? '#2a55b8' : '#b3202c', { roughness: .2 }), Math.cos(a + .39) * r * 1.02, 0, Math.sin(a + .39) * r * 1.02); g.add(p, s); }
  return g;
}
// Puts it on somebody's head. The head's own middle is at the neck.
export const crowned = g => { const h = g.userData.bones.head; if (h.userData.crown) return; const q = h.userData.crown = crown(); q.position.set(.03, .43, 0); h.add(q); };
export const mat = (color = '#8a6a4a') => { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(3.7, .09, 1.35), std(color, { roughness: 1 }), 0, .045, 0), mesh(new T.CylinderGeometry(.16, .16, 1.1, 12).rotateX(Math.PI / 2), std('#d9cdb4', { roughness: 1 }), -1.55, .2, 0)); for (const x of [-1.2, .1, 1.4]) g.add(mesh(new T.BoxGeometry(.12, .1, 1.36), std('#e2d3b4', { roughness: 1 }), x, .046, 0)); return g; };
export const jar = (color = '#a5694a', sealed = true) => { const g = new T.Group(); g.add(lathe([[0, 0], [.17, 0], [.27, .22], [.28, .4], [.2, .58], [.11, .66], [.11, .76], [.15, .8], [.12, .8], [.08, .74], [0, .7]], std(color, { roughness: .85 }), 26)); const h = mesh(new T.TorusGeometry(.09, .022, 6, 14, Math.PI), std(color, { roughness: .85 }), .16, .6, 0); h.rotation.z = -1.1; g.add(h); if (sealed) { g.add(mesh(new T.CylinderGeometry(.125, .125, .06, 18), std('#8f2430', { roughness: .5 }), 0, .81, 0), mesh(new T.TorusGeometry(.07, .012, 6, 18).rotateX(Math.PI / 2), std('#d8878d', { roughness: .5 }), 0, .845, 0)); } else { const s = mesh(new T.CylinderGeometry(.12, .12, .05, 9, 1, false, 0, 3.6), std('#8f2430', { roughness: .6 }), .34, .03, .2); s.rotation.y = 1; g.add(s); } return g; };
// A small light that stands in the scene, for a lamp in the night or for a place that the building leaves dark.
export const lamp = (c, x, y, z, power = 40, color = '#ffb060', far = 22) => { const l = new T.PointLight(color, power, far, 1.8); l.position.set(x, y, z); c.group.add(l); return l; };
export const flame = (c, x, y, z) => { const g = new T.Group(); g.add(lathe([[0, 0], [.14, 0], [.2, .07], [.12, .13], [0, .1]], std('#b5754a')), mesh(new T.SphereGeometry(.05, 10, 8).scale(1, 2, 1), new T.MeshBasicMaterial({ color: new T.Color('#ffc36a').multiplyScalar(2.4) }), .15, .2, 0)); return c.thing(g, x, y, z); };
// Gives the player's own body the face, beard and colors of man number `n`, so that somebody looks the same in every story he is in.
export function asPerson(g, n) {
  const d = g.userData; if (d.like === n) return; if (d.looks.kind !== 'man') return; d.relook?.({}); const c = character('man', n), x = d.mat.userData.u; d.like = n; x.pal.value = palette(c, 'man', n); x.shA.value.set(c.width, c.jaw, c.nose, c.long); x.shB.value.set(c.beard, c.full, c.belly, c.age);
}
// Bends a standing figure onto a chair, `k` of the way. It is called after the figure was drawn standing, and with 0 it gives him his whole robe back.
const whole = new WeakMap();
export function sit(g, k, t = 0) {
  const m = g.userData.mesh, b = g.userData.bones; if (k < .5) { if (whole.has(m)) { m.geometry = whole.get(m); whole.delete(m); } } else if (!whole.has(m)) { whole.set(m, m.geometry); m.geometry = seated(m.geometry); }
  if (!k) return; b.hips.position.y -= .83 * k; for (const l of [b.lL, b.lR]) l.rotation.z += 1.42 * k; for (const l of [b.sL, b.sR]) l.rotation.z -= 1.42 * k; b.spine.rotation.z -= (.05 + .01 * Math.sin(t * 1.3)) * k;
  for (const [q, z] of [[b.aL, .36], [b.aR, .36], [b.fL, .22], [b.fR, .22]]) q.rotation.z += (z - q.rotation.z) * k;
}
