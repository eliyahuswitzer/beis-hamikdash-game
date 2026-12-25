import * as THREE from '../../../vendor/three.module.min.js';
import { person, move } from '../../engine/actors.js';
import { grasp } from '../../people/hold.js';
import { piece } from '../../people/korban.js';
import { ANIMALS } from '../../data/missions/animals.js';
import { give } from '../days/kit.js';
// What is different with cattle: they are skinned and cut up where they lie, without hanging (Rambam, Ma'aseh Hakorbanos 6:5). The view stays behind the animal's back, as in the shechitah.
// Here too: the kohen who brings the wine of the nesachim up, and the emurim of goats and cattle, which have no tail.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { abs, max, min, sin, hypot, atan2, PI } = Math;
const ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); }, part = (k, a, b) => ease((k - a) / (b - a)), on = (k, a, b, soft = .04) => ease((k - a) / soft) * ease((b - k) / soft);
let O = null, W = null;
// A place by the lying animal: x toward its head, `up` from the floor, `out` from its hooves (0) past its back (2.6).
const by = (x, up, out) => { const b = W.beast, p = b.localToWorld(V(x, out, 0)); p.y = floorAt(b.position) + up * b.scale.x; return p; }, floorAt = p => W.phys.floor(p.x, p.z, W.me.y + 1) ?? W.me.y;
const along = (x, out) => V(x, out, 0).transformDirection(W.beast.matrixWorld).setY(0).normalize();
const palm = (a, s, p, n, d, amt, curl = .3) => { a.want[s] = { p, n: n.normalize(), d: d.normalize(), curl, amt }; };
const turn = (a, b, t) => a + atan2(sin(b - a), Math.cos(b - a)) * t;
const small = () => W.beast.scale.x / W.scale < .7;
const come = (a, k, x, out, look, t = part(k, 0, .1)) => { const p = by(x, 0, small() ? out - look * .75 : out), d = along(0, look); return { x: a.S.x + (p.x - a.S.x) * t, z: a.S.z + (p.z - a.S.z) * t, face: turn(a.S.face, atan2(-d.x, -d.z), t) }; };
const bend = (b, q, d) => { b.spine.rotation.z -= d * q; b.head.rotation.z -= d * .3 * q; };
const at = v => small() ? by(v[0] * 1.6, v[1] * 1.6, v[2] > 2 ? v[2] * 1.45 : v[2]) : by(...v), table = v => { const t = W.plan.aims.limbTable, s = W.plan.spots.limbTable, f = V(t.x - s.x, 0, t.z - s.z).normalize(); return V(t.x, t.y, t.z).addScaledVector(f, v[0] * W.scale).addScaledVector(V(-f.z, 0, f.x), v[2] * W.scale).add(V(0, v[1] * W.scale, 0)); };
const pulls = k => { const u = max(0, min(1, (k - .12) / .68)), n = 5, i = Math.floor(u * n); return min(1, (i + ease((u * n - i) * 1.5)) / n); };
const FRONT = [[0, [-2.6, 4, 5.6], [0, 1, 1], { of: at, to: [-2.2, 3.7, 5.2] }]], END = [.74, [2.6, 2, 2], [-.3, .4, 0], { of: table, to: [2.3, 1.7, 1.6] }];

export const scenes = {
  // He stands behind its back and draws the hide toward himself, pull after pull, from the legs up to the back.
  oxFlay: { len: 8, pose: () => null, shots: [[0, [-3.4, 3.4, 5.4], [0, 1, 1.4], { of: at, to: [-2.8, 3, 5] }], [.5, [3.2, 3.2, 4.8], [0, 1, 1.4], { of: at, to: [2.8, 2.9, 4.6] }]], root: (a, c, k) => come(a, k, .1, 3.45, -1),
    limbs(b, k, t, q) { const u = (k - .12) / .68 * 5; bend(b, q, .42 * on(k, .08, .84, .06) + .3 * on(k, .86, .98, .04) + (small() ? .35 * on(k, .08, .98, .06) : 0) + .1 * sin(u * PI * 2) * on(k, .12, .8)); },
    tick(a, c, k) { if (!O) return; const f = pulls(k), off = k > .82; O.line.value = off ? 9 : -.1 + 3 * f; for (let i = 0; i < 5; i++) a.at(.13 + i * .136, 'p' + i, () => a.sound.fx?.('cloth')); O.hide.visible = off;
      if (!off) { for (const [s, z] of [['L', -1], ['R', 1]]) palm(a, s, by(.1 - .4 * z, 1.3 - .3 * f + .06 * sin(a.t * 9 + z), max(1.95, O.line.value - .1)), V(0, -1, 0), a.fwd.clone().addScaledVector(a.right, -.2 * z), on(k, .07, .84, .05), .7); return; }
      O.hide.position.copy(by(.1, 1.2 - 1.17 * part(k, .84, .95), 2.95)); lieAlong(); for (const [s, z] of [['L', -1], ['R', 1]]) palm(a, s, O.hide.position.clone().addScaledVector(a.right, .3 * z).add(V(0, .12, 0)), V(0, -.4, 0).addScaledVector(a.right, -z), a.fwd.clone(), on(k, .8, .97, .02), .4); } },
  // One leg after another comes off. The last view is at the marble table, where another kohen puts the pieces down.
  oxCut: { len: 9, pose: () => null, shots: [...FRONT, [.37, [2.4, 3.9, 5.4], [-.1, 1, .8], { of: at, to: [2.1, 3.6, 5] }], END], root: (a, c, k) => come(a, k, k < .37 ? .1 : -.1, -.35, 1), limbs(b, k, t, q) { bend(b, q, (small() ? .3 : 0) + .4 * (on(k, .08, .22, .06) + on(k, .37, .53, .06)) + .05); },
    tick(a, c, k) { if (!O) return; O.line.value = 9; [[3, 5, .6, .06], [7, 9, -.8, .37]].forEach(([l, r, x, k0], i) => { const n = O.top > 0 ? r : l, t = (k - k0) / .3, g = O.legs[i]; leg(n, t < .45); g.visible = t >= .45 && t < 1.02; if (t < 0 || t > 1.02) return;
        const from = by(x, 1, .75), p = from.clone().lerp(a.B(.85, 2, 0), part(t, .48, .8)); g.position.copy(p); g.rotation.set(0, a.face + PI / 2, 0); const cut = on(t, .1, .46, .06); O.knife.visible = t < .47; O.knife.position.copy(from).addScaledVector(along(1, 0), .2 * sin(t * 60) * cut).add(V(0, .12 * (1 - cut), 0)); O.knife.rotation.set(0, a.face + 1.2, 0);
        a.at(k0 + .13, 'c' + i, () => a.sound.fx?.('cloth')); for (const [s, z] of [['L', -1], ['R', 1]]) { if (t < .47 && s === 'R') palm(a, s, O.knife.position.clone().addScaledVector(a.fwd, -.2), V(0, -1, .1), a.fwd.clone(), part(t, .02, .12), .9); else palm(a, s, p.clone().addScaledVector(a.right, .28 * z).add(V(0, -.05, 0)), t < .47 ? V(0, -1, 0) : V(0, 1, 0), a.fwd.clone().addScaledVector(a.right, -.2 * z), on(t, .05, 1.1, .08), .4); } });
      if (k > .67) O.knife.visible = false; lastly(a, k); } },
  // The knife opens the belly on the far side, and then his hand takes out the fat, the two kidneys and the lobe of the liver.
  oxOpen: { len: 9.5, pose: () => null, beats: [[.16, 'The fat'], [.36, 'The two kidneys'], [.55, 'The lobe of the liver']], shots: [...FRONT, [.36, [1.9, 3.8, 4.6], [-.1, 1.1, .3], { of: at, to: [1.6, 3.5, 4.2] }], END], root: (a, c, k) => come(a, k, -.1, -.4, 1, part(k, 0, .06)), limbs(b, k, t, q) { bend(b, q, (small() ? .3 : 0) + .34 * on(k, .05, .16, .05) + .14); },
    tick(a, c, k) { if (!O) return; O.line.value = 9; const dish = a.hold('emurim', a.B(.6, 1.98, -.42), { size: a.size('emurim'), grip: 'L', under: 1 }); dish.updateMatrixWorld(true); const cut = on(k, .03, .16, .03);
      O.knife.visible = k < .16 && k > .02; O.knife.position.copy(by(.4 - .9 * part(k, .05, .15), .95, .72)); O.knife.rotation.set(0, a.face + 1.2, 0); if (k < .16) palm(a, 'R', O.knife.position.clone().addScaledVector(a.fwd, -.2), V(0, -1, .1), a.fwd.clone(), cut, .9);
      ['fat', 'kidneys', 'lobe'].forEach((kind, i) => { const t = (k - .16 - i * .19) / .19, slot = dish.userData.pieces.find(h => h.userData.kind === kind), fly = O.fly[kind]; slot.visible = t > .85; fly.visible = t > .35 && t <= .85; if (t < 0 || t > 1) return; const from = by(-.1, .85, .85), to = slot.getWorldPosition(V()), m = part(t, .4, .84), p = from.lerp(to, m).add(V(0, .3 * sin(m * PI), 0)); fly.position.copy(p); fly.rotation.set(0, a.face, 0); a.at(.16 + i * .19 + .07, 'd' + i, () => a.sound.fx?.('cloth')); palm(a, 'R', p.clone().add(V(0, .1, 0)).addScaledVector(a.right, .06), V(0, -1, 0).addScaledVector(a.fwd, .4 * (1 - m)), a.fwd.clone().addScaledVector(a.right, -.3 * m), part(t, 0, .3), .35); });
      dish.userData.pieces.find(h => h.userData.kind === 'tail').visible = false; if (k > .74) { dish.visible = false; dish.userData.on = 0; } lastly(a, k); } },
  handWine: give('jug', true).scene,
};
export const shows = { handWine: give('jug', true).show };
const lieAlong = () => { const d = along(1, 0); O.hide.rotation.y = atan2(-d.z, d.x); };
const leg = (n, there) => W.beast.userData.bones[n].scale.setScalar(there ? 1 : .001);
// At the marble table next to the ramp: the kohen who brought the pieces lays them down.
function lastly(a, k) { const g = O.bearer, on2 = k > .74; g.visible = on2; O.shown = on2; if (!on2) return; const s = W.plan.spots.limbTable, t = W.plan.aims.limbTable, thing = W.acts.left.find(q => q.userData.kind === O.kind), f = V(t.x - s.x, 0, t.z - s.z).normalize(), r = V(-f.z, 0, f.x), down = part(k, .78, .9); if (!thing) return;
  const e = thing.position; g.position.set(e.x - f.x * 1.25 * W.scale, W.phys.floor(s.x, s.z, 1e5) ?? 0, e.z - f.z * 1.25 * W.scale); g.rotation.y = atan2(-f.z, f.x); g.userData.near(0); move(g, 0, a.t); bend(g.userData.bones, 1, .35 * down); O.home ??= e.y; e.y = O.home + .55 * W.scale * (1 - down); g.updateMatrixWorld(true);
  const w = (O.kind === 'emurim' ? .42 : .3) * W.scale; for (const [side, z] of [['L', -1], ['R', 1]]) grasp(g, side, { p: e.clone().addScaledVector(r, w * z).add(V(0, .04, 0)), n: V(0, .8, 0).addScaledVector(r, -z).normalize(), d: f.clone(), curl: .3 }, 1 - part(k, .92, .98)); }

// ---- the hide: everything on the near side of the line is without it. The hide on the head and the hooves stays.
function skin(w) { const m = w.beast.userData.mesh.material, line = m.userData.line ||= { value: -9 }; if (m.userData.ox) return line; m.userData.ox = 1; const old = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key === 'beast' ? 'ox' : `ox-${key}`;
  m.onBeforeCompile = q => { old(q); q.uniforms.line = line; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float line; varying vec3 vWas;').replace('#include <project_vertex>', 'vWas = position; transformed += normalize(objectNormal) * .07 * smoothstep(.22, .0, abs(position.y - line - .12)) * step(position.x, 1.35);\n#include <project_vertex>');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float line; varying vec3 vWas;').replace('#include <lights_physical_fragment>', `if (vWas.x < 1.35 + .06 * sin(vWas.y * 9.) && vWas.y > .3) { float e = vWas.y - line + .05 * sin(vWas.x * 7.); if (e < 0.) { float f = ns(vWas * vec3(2.2, 7., 5.)) * .6 + ns(vWas * vec3(5., 19., 12.)) * .4; f = max(smoothstep(.45, .75, f), smoothstep(2.1, 2.6, vWas.y)); diffuseColor.rgb = mix(vec3(.4, .15, .12), vec3(.66, .5, .38), f * .7); } else if (e < .2) diffuseColor.rgb = vec3(.62, .48, .39); }\n#include <lights_physical_fragment>`); };
  m.needsUpdate = true; return line; }
function make(w, d) { const s = w.scale * ({ calf: .62, cow: .92 }[d.beast] || 1), add = o => { o.visible = false; w.scene.add(o); return o; }, brown = new THREE.MeshStandardMaterial({ color: '#6d3a25', roughness: 1 }), inner = new THREE.MeshStandardMaterial({ color: '#a8866c', roughness: .9 });
  const hide = new THREE.Group(); [[1.05, .05, 1.75, inner], [1, .11, 1.7, brown], [.86, .18, 1.6, inner], [.82, .24, 1.55, brown]].forEach(([r, y, l, m], i) => { const g = new THREE.BoxGeometry(l, .07, r, 16, 1, 10), P = g.attributes.position; for (let n = 0; n < P.count; n++) { const x = P.getX(n), z = P.getZ(n); P.setXYZ(n, x * (1 + .05 * sin(z * 7 + i)), P.getY(n) - .04 * (abs(z / r) * 2) ** 3 + .025 * sin(x * 5 + z * 4 + i), z * (1 + .08 * sin(x * 4 + i * 2))); } g.computeVertexNormals(); const q = new THREE.Mesh(g, m); q.position.y = y; q.castShadow = true; hide.add(q); }); hide.scale.setScalar(s); 
  const steel = new THREE.MeshStandardMaterial({ color: '#d5d9de', metalness: 1, roughness: .25 }), knife = new THREE.Mesh(new THREE.BoxGeometry(.5, .08, .014), steel), big = k => { const q = piece(k); q.scale.setScalar(s * 1.35); return add(q); };
  O = { def: d, beast: w.beast, line: skin(w), hide: add(hide), knife: add(knife), legs: [big('leg'), big('leg')], fly: Object.fromEntries(['fat', 'kidneys', 'lobe'].map(k => [k, add(piece(k))])), kind: d.type === 'olah' ? 'portion' : 'emurim', bearer: add(person('kohen', 57 + (d.seed || 0) % 30, w.scale)) }; }
function drop() { if (!O) return; O.line.value = -9; for (const n of [3, 5, 7, 9]) O.beast.userData.bones[n].scale.setScalar(1); for (const o of [O.hide, O.knife, ...O.legs, ...Object.values(O.fly), O.bearer]) W.scene.remove(o); O.bearer.traverse(o => o.skeleton?.dispose()); O = null; }

export const ox = { id: 'korbanos-ox', start(w) { W = w; w.on('home', drop); w.on('build', drop); w.on('begin', drop); },
  tick(dt, w) { W = w; const d = w.def, m = w.mission, F = d?.big && m ? d.steps.findIndex(s => s.show === 'oxFlay') : -1; if (F < 0) return drop(); if (O?.def !== d || O.beast !== w.beast) { drop(); make(w, d); } const i = m.i, C = d.steps.findIndex(s => s.id === 'open'), name = w.acts.name, busy = name?.startsWith('ox');
    if (w.beastAt === 'away' && i <= C && i >= F - 3) { const l = w.lying(); if (l && hypot(l.o.x - w.me.x, l.o.z - w.me.z) < 20) { w.beastAt = 'lying'; if (!busy) return; } } // it lies there until it has been cut up
    if (w.beastAt === 'lying') { w.beast.updateMatrixWorld(true); O.top = w.beast.localToWorld(V(0, 1, 1)).y - w.beast.localToWorld(V(0, 1, -1)).y; }
    if (!busy) { O.shown = false; for (const o of [O.knife, O.bearer, ...O.legs, ...Object.values(O.fly)]) o.visible = false; O.line.value = i > F ? 9 : -9; O.hide.visible = i > F && i <= C && w.beastAt === 'lying'; if (O.hide.visible) { O.hide.position.copy(by(.1, .03, 2.95)); lieAlong(); } for (const n of [3, 5, 7, 9]) leg(n, true); if (i > C && w.beastAt === 'lying') w.beastAt = 'away'; }
    for (const g of w.acts.left) if (g.userData.kind === O.kind) { g.visible = i > C || !!O.shown; if (!O.shown && O.home !== undefined) { g.position.y = O.home; } } if (!O.shown) O.home = undefined; } };
// Only a sheep has a tail that goes up on the Mizbeach (Rambam, Ma'aseh Hakorbanos 1:18).
export const tail = { id: 'korbanos-tail', tick(dt, w) { const a = ANIMALS[w.def?.animal], there = !w.def?.animal || !!a?.sheep; for (const g of [w.acts.props.get('emurim'), ...w.acts.left]) if (g?.userData.kind === 'emurim' || g && g === w.acts.props.get('emurim')) { const q = g.userData.pieces?.find(h => h.userData.kind === 'tail'); if (q && (!there || w.acts.name !== 'takeOut')) q.visible = there; } } };
// The kohen with the wine stands on the Mizbeach from the time the flour is taken, with the jug in his hands, until he gives it over.
let jug = null;
export const wine = { id: 'korbanos-wine', start(w) { const off = () => { if (jug) w.scene.remove(jug); jug = null; }; w.on('home', off); w.on('build', off); w.on('begin', off); },
  tick(dt, w) { const d = w.def, m = w.mission, h = m && d?.steps?.some(s => s.show === 'handWine') && w.helper('wine'); if (!h) { if (jug) jug.visible = false; return; } const from = d.steps.findIndex(s => s.id === 'measure'), to = d.steps.findIndex(s => s.id === 'jug'), g = h.g, out = m.i >= from; g.visible = out; if (out) h.faceTo?.(w.me);
    if (!jug) { jug = w.acts.leave('jug', V(), { size: w.acts.size('jug') }); w.acts.left.pop(); } jug.visible = out && m.i <= to && w.acts.name !== 'handWine'; if (!jug.visible) return; g.updateMatrixWorld(true); jug.position.copy(g.localToWorld(V(.6, 1.8, 0))); jug.rotation.y = g.rotation.y; const r = V(0, 0, 1).transformDirection(g.matrixWorld), f = V(1, 0, 0).transformDirection(g.matrixWorld);
    if (hypot(w.me.x - g.position.x, w.me.z - g.position.z) < 50) for (const [s, z] of [['L', -1], ['R', 1]]) grasp(g, s, { p: jug.position.clone().addScaledVector(r, .29 * z * w.scale).add(V(0, .36 * w.scale, 0)), n: r.clone().multiplyScalar(-z), d: f.clone(), curl: .3 }, 1); } };
