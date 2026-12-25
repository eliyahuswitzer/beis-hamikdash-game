import * as THREE from '../../../vendor/three.module.min.js';
// The Kiyor. Its water runs only while someone washes: he opens a spout, washes his hands and feet from it, and closes it.
// In Bayis Sheini it has the twelve spouts of Ben Katin, and his muchni, by Abaye in Yoma 37a, with Rashi there and Bias HaMikdash 5:14: a wheel that lets the Kiyor down into its pit at night, so that its water doesn't become pasul by staying overnight, and brings it up in the morning.
// The Rambam (commentary on Yoma 3:10 and Tamid 1:4) describes the muchni as a vessel around the Kiyor in which there is always water. How a spout was opened, and how the wheel, the ropes and the pit looked, is a guess.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, PI, max, min } = Math, G = -9.8 * 2.08, WATER = '#cfeaf2', DEPTH = 5.1;
const ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); }, part = (k, a, b) => ease((k - a) / (b - a)), on = (k, a, b, soft = .04) => ease((k - a) / soft) * ease((b - k) / soft);
let K = null, W = null; // what is drawn here: the taps, and the wheel with its ropes
const palm = (a, side, p, n, d, amt, curl) => { a.want[side] = { p, n: n.normalize(), d: d.normalize(), curl, amt }; };
const spread = c => c.aim.single ? 0 : .68;
const tap = (a, c, s) => V(c.aim.x, c.aim.y, c.aim.z).addScaledVector(a.right, s * spread(c)).addScaledVector(a.fwd, .2).add(V(0, .3, 0));
const open = (k, s) => part(k, s > 0 ? .13 : .2, s > 0 ? .18 : .25) * (1 - part(k, s > 0 ? .86 : .79, s > 0 ? .91 : .84));

// The top of his foot, where the hand lies on it.
const instep = (a, body, s) => { const b = body.userData.bones; return (s > 0 ? b.ftR : b.ftL).getWorldPosition(V()).addScaledVector(a.fwd, .13 * a.s).addScaledVector(a.right, .02 * s); };

let F = null; // where he stands while he washes, for the view
const FEET = v => F.at.clone().addScaledVector(F.f, v[0] * F.s).addScaledVector(F.r, v[2] * F.s).add(V(0, v[1] * F.s, 0));

const scenes = {
  kiyor: { len: 8.6, beats: [[.08, 'He opens the spouts'], [.3, 'Hand and foot together'], [.77, 'And closes them']], pose: k => k > .25 && k < .76 ? 'feet' : null,
    shots: [[0, [-.7, 3.6, 2.5], [1.2, 2.5, 0], { to: [-.4, 3.3, 2.2] }], [.27, [1.3, 1.5, 3], [.3, .95, 0], { of: FEET, to: [1.3, 1, 2.4] }], [.42, [1.1, .85, 1.5], [.15, .4, 0], { of: FEET, to: [1.15, .75, 1.15] }], [.75, [-.8, 3.5, -2.4], [1.2, 2.5, 0], { to: [-.6, 3.2, -2.2] }], [.93, [1.1, 3.1, 2.7], [0, 2.3, 0]]],
    // He steps up to the spouts, back a little so that the water comes down on his feet, and up again to close them.
    root(a, c, k) { const dx = c.aim.x - a.S.x, dz = c.aim.z - a.S.z, l = Math.hypot(dx, dz) || 1, near = max(on(k, -1, .28, .05), on(k, .74, .95, .04)), d = l - (1.72 - .72 * near) * 1, t = part(k, 0, .06), w = Math.atan2(-dx, -dz), f = V(dx / l, 0, dz / l); F = { at: V(c.aim.x - f.x * 1.72, a.S.y, c.aim.z - f.z * 1.72), f, r: V(-f.z, 0, f.x), s: a.s }; return { x: a.S.x + dx / l * d * t, z: a.S.z + dz / l * d * t, face: a.S.face + Math.atan2(sin(w - a.S.face), Math.cos(w - a.S.face)) * t }; },
    hands(a, c, k) { const w = sin(a.t * 26) * .1; return k > .93 && { L: a.B(.95 + w, 2.15 + w, -.35), R: a.B(.95 + w, 2.15 - w, .35), k: on(k, .935, 1.1, .02) }; },
    tick(a, c, k) { turnTaps(a, c, k); for (const [i, s, from, to] of [[0, 1, .07, .85], [1, -1, .14, .78]]) for (const [f, t] of [[from, from + .13], [to, to + .13]]) if (k > f && k < t) { const p = tap(a, c, s), o = open(k, s); palm(a, s > 0 ? 'R' : 'L', p.add(V(0, .05, 0)).addScaledVector(a.right, .1 * sin(o * 1.4) * s), V(0, -1, 0).addScaledVector(a.fwd, .3), a.fwd.clone().addScaledVector(a.right, -1.1 * o * s), on(k, f, t, .035), .6); }
      // Right hand on right foot, left on left, standing and bowed (Zevachim 19b; Rambam, Bi'as HaMikdash 5:16).
      const held = on(k, .28, .79, .05); if (held) { c.body.updateMatrixWorld(true); const rub = sin(a.t * 7) * .035; for (const s of [1, -1]) palm(a, s > 0 ? 'R' : 'L', instep(a, c.body, s).addScaledVector(a.fwd, rub).add(V(0, -.06 * a.s, 0)), V(0, -1, 0).addScaledVector(a.fwd, -.35), a.fwd.clone().addScaledVector(a.right, -.12 * s).add(V(0, -.45, 0)), held, .12); }
      a.at(.13, 'o1', () => a.sound.fx?.('spout', { vol: .5 })); a.at(.2, 'o2', () => a.sound.fx?.('spout', { vol: .5 })); a.at(.8, 'c1', () => a.sound.fx?.('spout', { vol: .5 })); a.at(.87, 'c2', () => a.sound.fx?.('spout', { vol: .5 }));
      if (k > .94 && k < .985) for (const h of [a.L, a.R]) for (let i = 0; i < 2; i++) a.drop(h, V((Math.random() - .5) * 7, 1.5 + Math.random() * 3, (Math.random() - .5) * 7), WATER, .02 + Math.random() * .025, { life: .7 }); } },
  // The wheel of Ben Katin: he turns it hand over hand, and the Kiyor comes up out of the water.
  muchni: { len: 7.5, beats: [[.1, 'They hear the sound of the wood'], [.5, 'The Kiyor comes up out of the water']], shots: [[0, [-2.2, 3.7, -4.6], [1.5, 2.1, 1.1], { to: [-1.6, 3.4, -5] }], [.46, [-6.4, 4.6, 1.4], [1.9, 1.7, 2.3], { to: [-6.9, 4.2, 3.2] }]],
    root(a, c, k) { const t = part(k, 0, .08), p = c.spot || a.S; return { x: a.S.x + (p.x - a.S.x) * t, z: a.S.z + (p.z - a.S.z) * t, face: a.S.face + Math.atan2(sin(PI / 2 - a.S.face), Math.cos(PI / 2 - a.S.face)) * t }; },
    limbs(b, k, t, q) { const w = on(k, .08, .92, .05) * q; b.spine.rotation.z -= (.16 + .14 * sin(k * 46)) * w; b.lL.rotation.z += .2 * w; b.lR.rotation.z -= .25 * w; },
    tick(a, c, k) { if (!K?.wheel) return; K.up = part(k, .1, .9); const ang = K.up * 11; for (const [i, s] of [[0, 'L'], [1, 'R']]) { const r = (ang * .8 / (PI / 2) + i * .5) % 1, th = .75 - 1.5 * r, p = K.hub.clone().add(V(Math.cos(th) * 1.08, sin(th) * 1.08, i ? -.14 : .16)); palm(a, s, p, V(-Math.cos(th), -sin(th), 0), V(-.5, .3, 0), on(k, .06, .93, .04) * (.45 + .55 * on(r, .04, .96, .12)), .8); }
      if (k > .1 && k < .9) a.sound.hold?.('woodwheel', .9); if (k > .35 && k < .97) a.sound.water?.(); } },
};
const shows = {
  // The kohen holds each hand on its foot, and the water runs over both together.
  kiyor: { run(a, c, dt) { const j = c.aim, y = a.y, k = c.k; let runs = 0; for (const [i, s] of [[0, 1], [1, -1]]) { const o = open(k, s); if (o < .05) continue; runs = 1; const from = V(j.x, j.y, j.z).addScaledVector(a.right, s * spread(c)), to = instep(a, c.body, s).addScaledVector(a.fwd, .1), T = .4, v = V((to.x - from.x) / T, (to.y + .08 - from.y - G * T * T / 2) / T, (to.z - from.z) / T).multiplyScalar(.75 + .25 * o);
      const e = a.flow(i, from, v, to.y + .06, .06 * o, WATER, true); a.splash(e, WATER, 360 * o, dt, .011, 2.6 * o); const f = V(to.x, y, to.z).addScaledVector(a.fwd, .1); a.splash(f, WATER, 130 * o, dt, .01, 1.8); a.mark('w' + i, f, V(0, 1, 0), '#6d8790', 1.5, { opacity: .42, stay: 12 }); }
    if (runs && a.t > (a.trickle || 0)) { a.trickle = a.t + .11; a.sound.water(); } },
  limbs(b, k, t, q) { const w = sin(t * 9) * .07 * q * on(k, .3, .74); b.spine.rotation.y += w * .3; b.spine.rotation.z -= .22 * q * max(on(k, .06, .27), on(k, .77, .93)); } },
  muchni: { run() {} },
};

function turnTaps(a, c, k) { if (!K?.taps) return; for (const s of [1, -1]) { const p = tap(a, c, s); let best = -1, d = 1; K.taps.list.forEach((t, i) => { const q = Math.hypot(t.x - p.x, t.z - p.z); if (q < d) { d = q; best = i; } }); if (best >= 0) K.taps.list[best].o = open(k, s); } setTaps(); }
const D = new THREE.Object3D();
function setTaps() { const { list, mesh } = K.taps; list.forEach((t, i) => { D.position.set(t.x, t.y + (K.dy || 0), t.z); D.rotation.set(0, t.a + (t.o || 0) * PI / 2, 0); D.scale.setScalar(1); D.updateMatrix(); mesh.setMatrixAt(i, D.matrix); }); mesh.instanceMatrix.needsUpdate = true; }

function make(w) { clear(); const p = w.plan, aim = p.aims.kiyor, spot = p.spots.kiyor; if (!aim || !spot || !w.phys) return; const g = new THREE.Group(), bronze = new THREE.MeshStandardMaterial({ color: '#b98548', metalness: .85, roughness: .35 }); K = { g, dy: 0, up: 1 }; w.scene.add(g);
  // a tap on every spout: a pin with a handle across it
  const list = [], L = p.kiyor?.at; if (L) for (let i = 0; i < 12; i++) { const a = -(i + .5) * PI / 6; list.push({ x: L.x + Math.cos(a) * 2.34, y: L.y + 2.86, z: L.z + sin(a) * 2.34, a: -a }); } else { const f = V(aim.x - spot.x, 0, aim.z - spot.z).normalize(); list.push({ x: aim.x + f.x * .2, y: aim.y + .22, z: aim.z + f.z * .2, a: Math.atan2(-f.z, f.x) }); }
  const pin = new THREE.CylinderGeometry(.035, .045, .22, 10), bar = new THREE.CapsuleGeometry(.032, .26, 4, 8).rotateX(PI / 2).translate(0, .12, 0), geo = join([pin, bar]), mesh = new THREE.InstancedMesh(geo, bronze, list.length); mesh.castShadow = true; mesh.frustumCulled = false; g.add(mesh); K.taps = { list, mesh }; setTaps();
  if (L && p.kiyor.muchni) wheel(w, g, L);
}
function join(l) { const pos = [], nor = [], idx = []; for (const q of l) { const n = pos.length / 3; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); for (const i of q.index.array) idx.push(i + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; }
// Two posts with a beam over the Kiyor, a wheel on the beam, ropes down to the wooden floor under the Kiyor, and the pit with its water.
function wheel(w, g, L) { const wood = new THREE.MeshStandardMaterial({ color: '#7a5230', roughness: .85 }), rope = new THREE.MeshStandardMaterial({ color: '#b79a68', roughness: 1 }), add = (geo, m, x, y, z, to = g) => { const q = new THREE.Mesh(geo, m); q.position.set(L.x + x, L.y + y, L.z + z); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
  const H = 6.3; for (const s of [-1, 1]) { add(new THREE.BoxGeometry(.32, H, .32), wood, 0, H / 2, s * 3); for (const d of [-1, 1]) { const b = add(new THREE.BoxGeometry(.18, 1.9, .18), wood, d * .62, .7, s * 3); b.rotation.z = d * .72; } }
  const beam = add(new THREE.CylinderGeometry(.17, .17, 7.1, 14).rotateX(PI / 2), wood, 0, H, .25), low = add(new THREE.CylinderGeometry(.1, .1, 1.1, 12).rotateX(PI / 2), wood, 0, 2.6, 3.35);
  const W2 = new THREE.Group(); W2.position.set(L.x, L.y + 2.6, L.z + 3.72); W2.add(new THREE.Mesh(new THREE.TorusGeometry(1.08, .075, 8, 36), wood)); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.16, .1, .09), wood); b.rotation.z = i * PI / 4; W2.add(b); } for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .34, 8).rotateX(PI / 2), wood); c.position.set(Math.cos(i * PI / 4) * 1.08, sin(i * PI / 4) * 1.08, .08); W2.add(c); } W2.add(new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .34, 14).rotateX(PI / 2), wood)); W2.traverse(o => { o.castShadow = true; }); g.add(W2);
  const belt = add(new THREE.CylinderGeometry(.03, .03, H - 2.6, 6), rope, .16, (H + 2.6) / 2, 3.35), ropes = [-1, 1].map(s => add(new THREE.CylinderGeometry(.035, .035, 1, 6), rope, 0, 0, s * 2.42)); // from the wheel to the beam, and from the beam to the floor
  const floor = add(new THREE.CylinderGeometry(2.62, 2.62, .1, 40), wood, 0, .06, 0), rim = add(new THREE.TorusGeometry(2.78, .13, 8, 48).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#cbb994', roughness: .9 }), 0, .03, 0), pool = add(new THREE.CircleGeometry(2.7, 40).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: '#1f3f47', roughness: .06, metalness: .1 }), 0, .035, 0); pool.castShadow = false; pool.receiveShadow = false;
  Object.assign(K, { wheel: W2, beam, ropes, floor, pool, hub: V(L.x, L.y + 2.6, L.z + 3.72), top: L.y + H, base: L.y, parts: [...(w.plan.kiyor.parts || []), floor] }); K.at = K.parts.map(o => o.position.y); lift(1); }
// How far up it is: 0 in the pit, 1 on the floor of the Azarah.
function lift(u) { if (!K?.wheel) return; K.dy = -DEPTH * (1 - u); K.parts.forEach((o, i) => { o.position.y = K.at[i] + K.dy; o.visible = u > .02; }); K.wheel.rotation.z = -u * 11; K.beam.rotation.z = -u * 11; const y0 = max(K.base - .2, K.base + .1 + K.dy), len = K.top - y0; for (const r of K.ropes) { r.scale.y = len; r.position.y = y0 + len / 2; } K.pool.visible = u < .995; setTaps(); K.taps.mesh.visible = u > .3; }
function clear() { if (!K) return; W.scene.remove(K.g); K.g.traverse(o => o.geometry?.dispose()); K = null; }

// It is down at night, and up all day. A mission that raises it itself keeps it down until then, and whoever has to wash finds it up.
const night = h => h > 12.4 || h < -1.25;
const system = { id: 'kiyor', start(w) { W = w; w.on('build', () => { W = w; make(w); }); w.on('home', () => { if (K?.taps) { K.taps.list.forEach(t => { t.o = 0; }); setTaps(); } }); },
  tick(dt, w) { W = w; if (!K) { if (w.plan) make(w); return; } const name = w.acts.name; if (name !== 'kiyor' && K.taps.list.some(t => t.o)) { K.taps.list.forEach(t => { t.o = 0; }); setTaps(); }
    if (!K.wheel) return; const s = w.def?.steps, m = w.mission, i = s ? s.findIndex(q => q.show === 'muchni') : -1; let want = 1; if (m && i >= 0) want = m.i > i ? 1 : 0; else if (m && !s?.some(q => q.show === 'kiyor') && night(w.hour)) want = 0;
    if (name === 'muchni') return lift(K.up); if (K.want === undefined || K.def !== w.def || i >= 0) { K.want = want; K.up = want; K.def = w.def; lift(want); return; }
    if (K.up !== want) { const near = Math.hypot(w.me.x - K.hub.x, w.me.z - K.hub.z); K.up = near > 60 ? want : K.up < want ? min(want, K.up + dt / 7) : max(want, K.up - dt / 7); if (near < 60) w.sound?.hold?.('woodwheel', .5 / (1 + near / 9)); lift(ease(K.up)); } } };
export default { id: 'kiyor', scenes, shows, systems: [system] };
