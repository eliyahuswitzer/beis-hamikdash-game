import * as THREE from '../../../vendor/three.module.min.js';
import { SCENES } from '../../engine/scenes.js';
import { CM } from '../../people/figure.js';
import { animal } from '../../people/animals.js';
// How a mum looks on the animal, and how another animal comes in its place. Which mumim there are is in src/data/missions/mumim.js.
// All measures are centimeters in the sculpted animal: x to the head, y up, z to its right.
const { min, max, sin, PI } = Math, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
const SMALL = { eye: [42.4, 75.9, 3.55, 1.68], ear: [34.7, 10.6, 1], jaw: [66.4, 44, 3.4], head: [35, 72, 0] }, OX = { eye: [98, 120.3, 7.9, 2.8], ear: [81, 19.5, 1.8], jaw: [99, 98, 7], head: [82, 116, 0] };
const EYES = ['whiteIn', 'spot', 'blackDot', 'blackOut'];
const f = v => v.toFixed(3);
// Where something of the ear or the tail is missing. `p` is the place on the animal.
const GONE = {
  earNotch: ([x, z, s]) => `length((p.xz - vec2(${f(x + 1.9 * s)}, ${f(z + .6 * s)})) * vec2(1., .9)) < ${f(1.7 * s)} && p.z > 0.`,
  earSplit: ([x, z, s]) => `p.z > ${f(z - 1.5 * s)} && abs(p.x - ${f(x)} + .12 * sin(p.z * 3.)) < (p.z - ${f(z - 1.5 * s)}) * .13`,
  earHole: ([x, z, s]) => `length(p.xz - vec2(${f(x)}, ${f(z)})) < ${f(.62 * s)}`,
  tailForked: () => 'p.x < -20. && p.y < 40. && abs(p.z + .2 * sin(p.y)) < (40. - p.y) * .2' };
const RAW = { earSkin: ([x, z, s]) => `smoothstep(${f(.5 * s)}, ${f(.25 * s)}, abs(p.z - ${f(z)} + .25 * sin(p.x * 5.))) * smoothstep(${f(x + .1 * s)}, ${f(x + .7 * s)}, p.x)`, earNotch: ([x, z, s]) => `(1. - smoothstep(${f(1.7 * s)}, ${f(1.95 * s)}, length((p.xz - vec2(${f(x + 1.9 * s)}, ${f(z + .6 * s)})) * vec2(1., .9)))) * step(0., p.z)`, earHole: ([x, z, s]) => `1. - smoothstep(${f(.62 * s)}, ${f(.85 * s)}, length(p.xz - vec2(${f(x)}, ${f(z)})))` };
function skin(m, id, K) {
  const eye = EYES.includes(id), [ex, ey, ez, er] = K.eye, gone = eye ? `vKind > 2.5 && vKind < 3.5 && length(vec3(p.xy, abs(p.z)) - vec3(${f(ex)}, ${f(ey)}, ${f(ez)})) < ${f(er * 1.5)}` : GONE[id]?.(K.ear), raw = RAW[id]?.(K.ear), jaw = id === 'jaw'; if (!gone && !raw && !jaw) return () => {}; const old = m.onBeforeCompile, key = m.customProgramCacheKey, side = m.side, [y, x, d] = K.jaw;
  m.customProgramCacheKey = () => `${key.call(m)}-${id}-${K === OX ? 'ox' : ''}`; if (gone && !eye) m.side = THREE.DoubleSide;
  m.onBeforeCompile = (q, r) => { old.call(m, q, r); if (jaw) q.vertexShader = q.vertexShader.replace('#include <project_vertex>', `{ vec3 p = position * ${f(1 / CM)}; float low = smoothstep(${f(x)}, ${f(x + 5)}, p.x) * (1. - smoothstep(${f(y - .5)}, ${f(y + .5)}, p.y)); transformed.x += low * ${f(d * CM)}; }\n#include <project_vertex>`);
    if (gone || raw) q.fragmentShader = q.fragmentShader.replace('#include <lights_physical_fragment>', `{ vec3 p = vCm; bool here = ${eye || id === 'tailForked' ? 'true' : `abs(p.x - ${f(K.ear[0])}) < ${f(5 * K.ear[2])} && p.z > ${f(K.ear[1] - 4 * K.ear[2])}`}; ${gone ? `if (here && ${gone}) discard;` : ''} ${raw ? `if (here) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .16, .13), .8 * (${raw}));` : ''} ${gone ? 'if (!gl_FrontFacing) diffuseColor.rgb = vec3(.36, .2, .16);' : ''} }\n#include <lights_physical_fragment>`); };
  m.needsUpdate = true; return () => { m.onBeforeCompile = old; m.customProgramCacheKey = key; m.side = side; m.needsUpdate = true; };
}
// The eye, seen from its side: white, and in it the black.
function eyeball(id, r) {
  const c = document.createElement('canvas'), S = c.width = c.height = 256, g = c.getContext('2d'), Q = 1, disc = (x, y, a, b, col, turn = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse((.5 + (x - .5) * Q) * S, (.5 + (y - .5) * Q) * S, a * Q * S, b * Q * S, turn, 0, 7); g.fill(); };
  g.fillStyle = '#e9e0d0'; g.fillRect(0, 0, S, S); disc(.6, .5, .25, .29, '#1d120b'); disc(.6, .5, .13, .075, '#050302'); // the front half is what shows between the lids
  if (id === 'whiteIn') { disc(.8, .56, .13, .07, '#e9e0d0', .3); disc(.7, .52, .07, .045, '#e9e0d0', .5); } if (id === 'spot') disc(.67, .42, .07, .075, '#f3eee4'); if (id === 'blackDot') disc(.89, .52, .035, .065, '#120b07'); if (id === 'blackOut') disc(.8, .55, .11, .06, '#1d120b', .25);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.SphereGeometry(r * CM, 28, 20), N = geo.attributes.normal, U = geo.attributes.uv; for (let i = 0; i < N.count; i++) U.setXY(i, .5 + N.getX(i) * .5, .5 + N.getY(i) * .5);
  const e = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: .12 })); if (id === 'spot') { const b = new THREE.Mesh(new THREE.SphereGeometry(r * .17 * CM, 12, 8), new THREE.MeshStandardMaterial({ color: '#f3eee4', roughness: .3 })); b.position.set(.32 * r * CM, .16 * r * CM, -.92 * r * CM); e.add(b); } return e;
}
function mark(b, id, w) {
  const u = b.userData, K = u.kind === 'bull' ? OX : SMALL, off = [skin(u.mesh.material, id, K)];
  if (EYES.includes(id)) for (const z of [-1, 1]) { const [x, y, d, r] = K.eye, e = eyeball(z < 0 ? id : '', r); e.position.set((x - K.head[0]) * CM, (y - K.head[1]) * CM, z * d * CM); u.bones[2].add(e); off.push(() => { u.bones[2].remove(e); e.traverse(q => { q.geometry?.dispose(); q.material?.map?.dispose(); q.material?.dispose(); }); }); }
  if (id === 'earSizes') { u.bones[13].scale.setScalar(.56); off.push(() => u.bones[13].scale.setScalar(1)); }
  if (id === 'limp') { const face = u.face; u.face = (...a) => { face(...a); if (w.beastAt !== 'lying') limp(b); }; off.push(() => { u.face = face; }); } // the last thing that every step it takes ends with
  return { b, id, off: () => off.forEach(q => q()) };
}
// The other animal has another coat, so that it can be told from the first one.
function coat(b, i) { const p = animal(b.userData.name, 1, i), to = b.userData.mesh.material.userData.u.pal, was = to.value; to.value = p.userData.mesh.material.userData.u.pal.value; p.userData.mesh.skeleton?.dispose(); return () => { to.value = was; }; }

let M = null, C = null, other = false, was = null;
const clear = () => { M?.off(); M = null; }, plain = () => { C?.off(); C = null; }, all = () => { clear(); plain(); other = false; was = null; };
export const mums = { id: 'korbanos-mums', start(w) { for (const e of ['home', 'build', 'begin']) w.on(e, all); },
  tick(dt, w) {
    const d = w.def, m = w.mission, b = w.beast, mum = m && d?.mum; if (!mum || !b?.userData.bones) return all();
    const at = d.steps.findIndex(s => s.id === 'swap'); if (was === at && m.i === at + 1 && w.beastAt !== 'north') arrive(w); was = m.i; if (m.i !== at) other = at >= 0 && m.i > at; const id = other ? null : mum.id;
    if (M && (M.b !== b || M.id !== id)) clear(); if (id && !M) M = mark(b, id, w); if (C && (C.b !== b || !other)) plain(); if (other && !C) C = { b, off: coat(b, 1 + (d.seed || 0) % 2) };
  } };
// It keeps the right front leg off the floor, and its shoulder dips whenever that leg has its turn.
function limp(b) { const u = b.userData, h = u.bones, k = u.k, turn = max(0, sin(u.walk + PI)); h[5].rotation.z = h[5].rotation.z * .3 + .5; h[6].rotation.z = -1.3 - .15 * turn * k; h[0].position.y -= .07 * turn * k; h[0].rotation.z -= .07 * turn * k; h[1].rotation.z += .16 * turn * k; }

// Whoever skips the wait finds them standing where they would have come to.
function arrive(w) { const s = w.plan.spots.lambSide, o = w.owner; if (o) { o.path = []; o.then = null; o.g.position.set(s.x + .8, w.phys.floor(s.x, s.z, 1e5) ?? 0, s.z); o.g.rotation.y = PI; } w.beastAt = 'north'; }
// The owner leads the animal out of sight, and comes back with another one.
async function anotherAnimal(w, s, o) {
  const P = w.plan, S = P.spots, to = (P.ways.ownerNorth || [[S.lambSide.x, S.lambSide.z]]).map(q => [...q]), away = [...to].reverse(), own = w.owner; if (!own) return; w.ui.say(s.during, s.src); other = false;
  const far = to[0], go = async (path, beast) => { own.pose = null; own.then = null; own.path = path.map(q => [...q]); w.beastAt = beast; for (let i = 0; i < 400 && !o.off && own.path.length > 1; i++) await w.wait(.1); };
  await go([...away, [S.owner.x, S.owner.z]], 'owner'); if (o.off) return; w.beastAt = 'away'; own.path = []; await w.wait(1); if (o.off) return;
  other = true; w.beast.position.set(far[0], w.phys.floor(far[0], far[1], 1e5) ?? 0, far[1]); await go([...to, to.at(-1)], 'owner'); if (o.off) return;
  for (let i = 0; i < 100 && !o.off && own.path.length; i++) await w.wait(.1); if (!o.off) w.beastAt = 'north';
}
// The same careful look as always, and then a closer one at what he found. `c` is the time in the usual scene, and `CUT` is where the closer look begins.
// For each: the place on the animal, the bone it moves with, from which side it is seen, and from how far. The second row is for cattle.
const LOOK = { eye: [[42.4, 75.9, -4.5], [98, 120.3, -10], 2, [.35, .12, -1], [21, 28]], ear: [[34.5, 74.5, 10.5], [81, 123, 19], 13, [.55, 1, .25], [27, 50]], ears: [[37, 76, 0], [84, 125, 0], 2, [1, .55, 0], [52, 105]], jaw: [[49, 66.5, 0], [110, 101, 0], 2, [.2, 0, -1], [36, 80]], limp: [[22, 28, 0], [50, 56, 0], 0, [.35, .1, 1], [105, 215]], tail: [[-31, 37, 0], [-31, 37, 0], 11, [-1, .1, .3], [42, 42]] };
const PART = { earNotch: 'ear', earSplit: 'ear', earHole: 'ear', earSkin: 'ear', earSizes: 'ears', whiteIn: 'eye', spot: 'eye', blackDot: 'eye', blackOut: 'eye', jaw: 'jaw', limp: 'limp', tailForked: 'tail' };
const V = (...a) => new THREE.Vector3(...a), LEN = 15.5, USUAL = SCENES.check, CUT = .92 * USUAL.len / LEN, c = k => min(.915, k * LEN / USUAL.len), late = k => ease((k - CUT) / .02);
const near = v => { const b = M.b, ox = b.userData.kind === 'bull' ? 1 : 0, L = LOOK[PART[M.id]], n = b.userData.bones[L[2]], p = V(...L[ox]), d = V(...L[3]).normalize(), rest = V(); for (let q = n; q && q !== b.userData.mesh; q = q.parent) if (q.isBone) rest.add(q.userData.rest || q.position); if (!L[2]) rest.set(0, b.userData.high, 0); return n.localToWorld(p.multiplyScalar(CM).sub(rest)).add(d.multiplyScalar(L[4][ox] * v[0] * CM * b.scale.x).applyQuaternion(b.quaternion)); };
export const mumScenes = { mumCheck: { ...USUAL, len: LEN, beats: USUAL.beats.map(([k, t]) => [k * USUAL.len / LEN, t]), pose: k => k < CUT ? USUAL.pose(c(k)) : null, shots: [...USUAL.shots.filter(q => q[0] < .9).map(([k, ...q]) => [k * USUAL.len / LEN, ...q]), [CUT, [1.12, 0, 0], [0, 0, 0], { of: near, to: [.9, 0, 0], free: true }]],
  root(a, x, k) { const p = USUAL.root(a, x, c(k)); if (k < CUT) return p; const e = ease((k - CUT) / .1), q = a.O(-.3, 0, -2.3); return { x: p.x + (q.x - p.x) * e, z: p.z + (q.z - p.z) * e, face: p.face }; }, hands: (a, x, k) => { const h = USUAL.hands(a, x, c(k)); return { ...h, k: h.k * (1 - late(k)) }; }, limbs: (b, k, t, q, a) => USUAL.limbs(b, c(k), t, q, a), tick() {},
  beast(b, k, t, a) { if (k < CUT) return USUAL.beast(b, c(k), t, a); for (const n of [1, 2, 11, 12, 13]) b[n].rotation.set(0, 0, 0); b[1].rotation.z = .02 * sin(t); a.blink = 0; } } };
export const mumScripts = { anotherAnimal };
