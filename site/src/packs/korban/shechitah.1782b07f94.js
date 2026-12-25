import * as THREE from '../../../vendor/three.module.min.js';
import { person, move, trot } from '../../engine/actors.js';
import { grasp } from '../../people/hold.js';
import { lay } from '../../people/animals.js';
// The shechitah. Tamid 4:1 and Rambam, Temidin Umusafin 1:10-11: the lamb isn't tied, as the Rambam reads the Mishnah. Kohanim hold its forelegs and hind legs. Its head is to the south and its face to the west, and the one who slaughters stands in the east, facing west.
// Another kohen receives the blood in a mizrak. The view stays behind the back of the lamb, so the neck itself is never seen.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), { sin, PI, max, min, abs } = Math;
const ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); }, part = (k, a, b) => ease((k - a) / (b - a)), on = (k, a, b, soft = .04) => ease((k - a) / soft) * ease((b - k) / soft);
let C = null, W = null; // the kohanim around the lamb
// Everything is measured from the lamb as it lies: x toward its head, z from its hooves toward its back.
const at = (x, y, z) => { const l = C.l; return V(l.o.x, l.y, l.o.z).addScaledVector(l.r, x * C.s).addScaledVector(l.f, z * C.s).add(V(0, y * C.s, 0)); }, dir = (x, z) => V().addScaledVector(C.l.r, x).addScaledVector(C.l.f, z);
const yaw = d => Math.atan2(-d.z, d.x);
const NECK = [.66, .48, 1.12];
// Where each one kneels, and where he looks. The one who holds the forelegs, the one at the hind legs, the one with the bowl, and the one with the knife.
const PLACES = { fore: { p: [-.42, -.78], d: [.3, 1] }, hind: { p: [-1.75, .5], d: [1, 0] }, bowl: { p: [1.02, -.55], d: [-.15, 1] }, knife: { p: [.78, 2.28], d: [0, -1] } };
// Cattle are larger. They lie further back, so that the throat is in the same place, and those who hold the legs kneel further away.
const OX = { bull: 1, cow: .9 }, OXEN = { fore: { p: [-.75, -1.5], d: [.25, 1] }, hind: { p: [-2.9, -.2], d: [1, 0] } }, room = (r, s = C.ox) => s && OXEN[r] || PLACES[r];
const shift = () => C.ox ? V().addScaledVector(C.l.r, (.66 - 1.45 * C.ox) * C.s).addScaledVector(C.l.f, (1.12 - 1.9 * C.ox) * C.s).add(V(0, (.6 * C.ox - .36) * C.s, 0)) : V();
const front = { p: [.62, -.42], d: [0, 1] }; // a kohen who does it alone, and catches the blood right after it, works from the side of its throat
const alone = () => C.who === 'player' && !C.tamid, mine = () => alone() ? front : PLACES.knife;

const knifeAt = (k, solo) => { const p = V(...NECK).add(V(.02, .02, solo ? -.42 : -.28)), away = solo ? [1.25, 1.35, -.15] : [1.1, 1.5, 1.35], start = solo ? [1.2, .95, -.3] : [1.15, 1.1, 1.45], a = part(k, .36, .47), b = part(k, .64, .7), s = sin((k - .47) / .17 * PI * 4) * .24 * on(k, .47, .64, .02); const q = V(...start).lerp(p, a).lerp(V(...away), b); q.x += s; return at(q.x, q.y, q.z); };
const palmTo = (g, side, p, n, d, amt, curl) => { if (amt > .01) grasp(g, side, { p, n: n.normalize(), d: d.normalize(), curl }, amt); };

const scene = { len: 9, pose: k => C?.who === 'player' && k > .06 && k < .93 ? 'wash' : null, hands: () => null, beats: [[.05, 'They hold it by the legs. It is not tied.'], [.36, 'The shechitah'], [.7, 'The blood is received in a mizrak']],
  shots: [[0, [-.6, 4.1, 5.6], [.1, .8, .6], { of: v => at(...v), to: [-.2, 3.5, 5] }], [.34, [-1.75, 2.9, 4.1], [.45, .95, .6], { of: v => at(...v), to: [-1.5, 2.6, 3.8] }], [.7, [-1.2, 3.2, 4.6], [.1, .7, .5], { of: v => at(...v), to: [-1.9, 3.6, 5] }]],
  root: (a, c, k) => { if (!C) return; if (C.who !== 'player') { const p = watchFrom(), t = part(k, 0, .16), want = Math.atan2(p.x - C.l.o.x, p.z - C.l.o.z); return { x: a.S.x + (p.x - a.S.x) * t, z: a.S.z + (p.z - a.S.z) * t, face: turn(a.S.face, want, t) }; } const m = mine(), p = at(m.p[0], 0, m.p[1]), d = dir(...m.d), t = part(k, 0, .08); return { x: a.S.x + (p.x - a.S.x) * t, z: a.S.z + (p.z - a.S.z) * t, face: turn(a.S.face, Math.atan2(-d.x, -d.z), t) }; },
  // the lamb: it is laid down gently, and at the end it is still
  beast(b, k, t, a) { if (!C) return; const g = a.c.beast, d = part(k, .09, .27), q = part(k, .66, .86); pose(g, d, q, k); if (q > .95) a.blink = 1; else a.blink = max(k > .3 ? .5 * on(sin(t * 1.3), .9, 1.1) : 0, q); },
  tick(a, c, k) { if (!C) return; a.at(.27, 'lies', () => a.sound.fx?.('cloth')); a.at(.47, 'cut', () => a.sound.fx?.('cloth', { vol: .3 }));
    C.k = k; if (C.who !== 'player') return; const solo = alone(), z = solo ? 1 : -1; hold(k, solo, (side, p, n, d, amt, curl) => { a.want[side] = { p, n: n.normalize(), d: d.normalize(), curl, amt }; }, a.fwd, a.right, z); } };
const turn = (a, b, t) => a + Math.atan2(sin(b - a), Math.cos(b - a)) * t;
const watchFrom = () => { const s = C.tamid ? 1 : 1; return at(2.4 * s, 0, 3.3); };
// The two hands of the one who slaughters: the left holds back the head, the right has the knife.
function hold(k, solo, put, fwd, right) {
  const kn = C.knife, p = knifeAt(k, solo), amt = on(k, .08, .97, .06); kn.visible = k > .02; kn.position.copy(p); const along = C.l.r; kn.rotation.set(0, yaw(along) + (solo ? PI : 0) + .25 * (1 - on(k, .4, .68)), .12 * (1 - on(k, .4, .68)));
  const grip = p.clone().add(V(-.2 * C.s, 0, 0).applyEuler(kn.rotation)); put('R', grip.add(V(0, .02, 0)), V(0, -1, 0).addScaledVector(fwd, .25), fwd.clone().addScaledVector(right, -.6), amt, .95);
  const jaw = at(NECK[0] + .38, NECK[1] + .16, solo ? .95 : 1.12); put('L', jaw, V(0, -1, 0).addScaledVector(fwd, solo ? .2 : -.1), dir(.3, solo ? .8 : -.8), part(k, .24, .34) * (1 - part(k, .9, .97)), .3);
}
// From standing to lying on its side, held by the kohanim: `d` is how far down it is, and `q` how still.
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
function pose(g, d, q, k) { const l = C.l; if (!C.from) C.from = { p: g.position.clone(), q: g.quaternion.clone() }; qa.copy(C.from.q); qb.copy(l.q); g.quaternion.copy(qa).slerp(qb, d); g.position.lerpVectors(C.from.p, l.o.clone().add(shift()), d); g.position.y += .3 * C.s * sin(d * PI) * (1 - d * .4); lay(g, d, q, k); }

function crew(w, l) { const s = w.scale, n = w.def.id.length * 7 + (w.def.seed || 0) % 50, list = {}; C = { s, l, list, ox: OX[w.def.beast] || 0, tamid: l.tamid, who: 'player', up: {}, k: 0 };
  const own = !w.body.userData.kit, step = w.def.steps.find(q => q.show === 'shechitah'); C.who = own ? 'player' : 'crew'; C.catching = !step;
  const roles = C.catching ? ['fore', 'hind'] : C.who === 'crew' ? ['fore', 'hind', 'bowl', 'knife'] : C.tamid ? ['fore', 'hind', 'bowl'] : ['fore', 'hind'];
  roles.forEach((r, i) => { const g = person('kohen', 40 + n + i * 13, s); w.scene.add(g); list[r] = g; stand(r, 0); });
  C.knife = blade(); C.knife.scale.setScalar(s); C.knife.visible = false; w.scene.add(C.knife); if (list.bowl) { C.bowl = w.acts.leave('bowl', V(), { size: 1.15 }); w.acts.left.pop(); }
}
export function blade() { const g = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: '#d5d9de', metalness: 1, roughness: .25 }), b = new THREE.Mesh(new THREE.BoxGeometry(.4, .075, .012), steel), grip = new THREE.Mesh(new THREE.CylinderGeometry(.026, .03, .24, 10).rotateZ(PI / 2), new THREE.MeshStandardMaterial({ color: '#5b3a22' })); b.position.x = .1; grip.position.x = -.2; g.add(b, grip); return g; }
// `t` is how near he is: he waits a step away, and comes in to kneel.
function stand(r, t) { const o = room(r), g = C.list[r], d = dir(...o.d), p = at(o.p[0], 0, o.p[1]).addScaledVector(d, -1.1 * C.s * (1 - t)); g.position.set(p.x, W.phys.floor(p.x, p.z, C.l.y + 1) ?? C.l.y, p.z); g.rotation.y = yaw(d); }
const bone = (g, n, y = 0) => g.userData.bones[n].localToWorld(V(0, y, 0));
function drop() { if (!C) return; for (const g of Object.values(C.list)) { W.scene.remove(g); g.traverse(o => o.skeleton?.dispose()); } W.scene.remove(C.knife); if (C.bowl) W.scene.remove(C.bowl); C = null; }

const system = { id: 'shechitah',
  start(w) { W = w; w.on('home', drop); w.on('build', drop); w.on('begin', drop); w.on('lying', drop); },
  tick(dt, w) { W = w; const d = w.def, m = w.mission, steps = d?.steps, S = steps?.findIndex(s => s.show === 'shechitah') ?? -1, F = steps?.findIndex(s => s.show === 'fill') ?? -1; if (!m || S < 0 && !(d.sheep === 'lying' && F >= 0)) return drop();
    if (C?.def !== d) { drop(); const l = w.lying?.(); if (!l) return; crew(w, l); C.def = d; }
    const busy = w.acts.name === 'shechitah', i = m.i; if (C.ox && !busy && w.beastAt === 'lying') w.beast.position.copy(C.l.o).add(shift()); const end = max(S, F), past = i > S || S < 0, far = Math.hypot(w.me.x - C.l.o.x, w.me.z - C.l.o.z), work = !past && !busy ? 0 : i > end ? 0 : 1; C.t = (C.t || 0) + dt; if (!busy) { C.from = null; C.k = past ? 1 : 0; }
    if (past && i > end && far > 16) C.gone = 1; if (!past || i <= end) C.gone = 0; const k = busy ? C.k : past && i <= end ? .88 : 0; C.down = busy ? part(k, .01, .09) : (C.down || 0) + (work - (C.down || 0)) * min(1, dt * 3); if (past && !busy && C.down === undefined) C.down = 1;
    for (const r in C.list) { const g = C.list[r], u = g.userData; g.visible = !C.gone; if (!g.visible) continue; stand(r, C.down); u.near(Math.hypot(w.me.x - g.position.x, w.me.z - g.position.z)); if (busy) u.near(0); const step = C.down > .02 && C.down < .98 && !past ? .5 : 0; u.walk += dt * 5 * step; move(g, step, C.t + i, C.down > .3 ? 'wash' : null, part(C.down, .3, 1)); hands(r, g, w, k, busy); }
    if (!busy) C.knife.visible = false; } };
// What the hands of the others are doing.
function hands(r, g, w, k, busy) { if (C.down < .4) { if (r === 'bowl') carry(g, w, 0); return; } const f = V(1, 0, 0).transformDirection(g.matrixWorld), right = V(0, 0, 1).transformDirection(g.matrixWorld), b = w.beast, grab = busy ? part(k, .07, .13) : 1, t = C.t;
  if (r === 'fore' && b.visible) { palmTo(g, 'R', bone(b, 4, -.12).add(V(0, .1 * C.s, 0)), V(0, -1, 0).addScaledVector(f, .3), f.clone(), grab, .7); palmTo(g, 'L', bone(b, 6, -.1).add(V(0, .1 * C.s, 0)), V(0, -1, 0).addScaledVector(f, .3), f.clone().addScaledVector(right, -.2), grab, .7); }
  if (r === 'hind' && b.visible) { palmTo(g, 'L', bone(b, 0).add(V(0, .3 * C.s, 0)).addScaledVector(C.l.r, -.45 * C.s), V(0, -1, 0), f.clone(), grab, .15); palmTo(g, 'R', bone(b, 8, -.1).add(V(0, .1 * C.s, 0)), V(0, -1, 0).addScaledVector(f, .3), f.clone(), grab, .7); }
  if (r === 'bowl') carry(g, w, busy ? k : .88, f, right);
  if (r === 'knife') { if (busy) hold(k, false, (s, p, n, d, amt, curl) => palmTo(g, s, p, n, d, amt, curl), f, right); g.userData.bones.head.rotation.z -= .2; }
}
// The mizrak: held ready, then low under the neck, and lifted with the blood in it.
function carry(g, w, k, f = V(1, 0, 0).transformDirection(g.matrixWorld), right = V(0, 0, 1).transformDirection(g.matrixWorld)) { const o = C.bowl; if (!o) return; g.updateWorldMatrix(true, true); const chest = g.localToWorld(V(.62, 2.35 - 1.2 * ease(C.down), 0)), low = at(NECK[0] + .12, .02, .28), t = part(k, .3, .42) * (1 - part(k, .84, .95)), p = chest.lerp(low, t); o.visible = g.visible; o.position.copy(p); fillTo(o, .85 * part(k, .62, .84));
  for (const [s, z] of [['L', -1], ['R', 1]]) palmTo(g, s, p.clone().addScaledVector(right, .3 * z * C.s).add(V(0, .16 * C.s, 0)), right.clone().multiplyScalar(-z).add(V(0, .35, 0)), f.clone(), 1, .35); if (busyFlow(k)) flow(w, o); }
const busyFlow = k => W.acts.name === 'shechitah' && k > .6 && k < .82;
function flow(w, o) { const a = w.acts, from = at(NECK[0] + .06, .42, .62), to = o.position.clone().add(V(0, .1, 0)), T = .16; a.flow(0, from, V((to.x - from.x) / T, 0, (to.z - from.z) / T), to.y, .03 * C.s, '#8e1410', false); }
function fillTo(o, f) { const l = o.userData.fill; if (!l) return; const y = .065 + .16 * f; l.visible = f > .02; l.position.y = y; const r = y < .12 ? .2 * (y - .05) / .07 : .2 + .1 * (y - .12) / .13; l.scale.set(r, 1, r); }
export { scene, system };
