import * as THREE from '../../vendor/three.module.min.js';
import figure from '../figures/korban.js';
import { animal } from './animals.js';
import { CM, unpack, join, dressed, rig, skinned } from './figure.js';
// The korban after the shechitah: hanging by its hind legs from the hooks, with the hide coming away, and the parts that go up on the Mizbeach. Clear, but without blood or wounds.
const COLORS = ['#b87868', '#e3d0b2', '#dfd3bd', '#a87266', '#7d463c', '#6f3a33', '#e9dfcb', '#ead2bf', '#a8916c', '#c88f8c', '#cf9a92', '#d8bba4', '#4b3f36'], KIND = [0, 0, 0, 0, 0, 0, 4], V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, cos, max, min, PI } = Math, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
const paint = () => { const c = COLORS.map(q => new THREE.Color(q)); while (c.length < 34) c.push(c[0]); const m = dressed(c.map((q, n) => new THREE.Vector4(q.r, q.g, q.b, KIND[n] ?? 0)), { beast: true }); m.roughness = .5; return m; };
let one = null; const mat = () => one ||= paint(), shapes = {}, shape = k => shapes[k] ||= join([unpack(figure.parts[k])]);
// One piece, lying the way it lies on a table: fat, kidneys, lobe, tail, leg, ribs, fleece (the folded hide).
export function piece(kind) { const g = shape(kind)[0], m = new THREE.Mesh(g, mat()); m.castShadow = m.receiveShadow = true; m.userData.kind = kind; return m; }
// Several pieces together. Each hangs in its own holder, so that it can be taken, or turned over in its place, and each has its grains of salt.
const grain = new THREE.OctahedronGeometry(.0065, 0), white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35 }), rnd = n => { const v = sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
function pile(list) {
  const g = new THREE.Group(), all = g.userData.pieces = []; g.userData.salt = 0;
  for (const [kind, x, y, z, ry = 0, s = 1] of list) {
    const m = piece(kind), h = new THREE.Group(), geo = m.geometry; if (!geo.boundingBox) geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(V()); m.position.copy(c).negate(); h.position.set(x, y + c.y * s, z); h.rotation.y = ry; h.scale.setScalar(s); h.add(m); h.userData.kind = kind;
    const P = geo.attributes.position, N = geo.attributes.normal, n = 320, top = [], low = [], d = new THREE.Object3D(); for (let i = 0; i < 4000 && top.length + low.length < n; i++) { const v = Math.floor(rnd(i + x * 9) * P.count), l = N.getY(v) > .05 ? top : low; if (l.length < n / 2) l.push(v); } const at = [...top, ...low], q = new THREE.InstancedMesh(grain, white, at.length); // the upper side first
    at.forEach((v, i) => { d.position.set(P.getX(v) + (rnd(i) - .5) * .02, P.getY(v) + .004, P.getZ(v) + (rnd(i + 9) - .5) * .02); d.rotation.set(i, i * 2, 0); d.scale.setScalar(.6 + rnd(i + 4) * .9); d.updateMatrix(); q.setMatrixAt(i, d.matrix); }); q.count = 0; q.frustumCulled = false; m.add(q); h.userData.salt = q; all.push(h); g.add(h);
  } return g;
}
// How much of it is salted: up to .5 the upper side, up to 1 also the other one. `turn` rolls every piece over in its place, one after another.
export function salt(g, k) { for (const h of g.userData.pieces || []) { const q = h.userData.salt; q.count = Math.floor(q.instanceMatrix.count * max(0, min(1, k))); } }
export function turnOver(g, k) { const l = g.userData.pieces || []; l.forEach((h, i) => { const f = ease(k * 2 - i / l.length); h.rotation.order = 'YXZ'; h.rotation.x = f * PI; h.userData.up ??= h.position.y; h.position.y = h.userData.up + sin(f * PI) * .16; }); }
export const eimurim = () => pile([['tail', .06, .08, -.06, .5, .85], ['fat', -.04, .17, .05, .3, .85], ['kidneys', .11, .29, .1, 1, .85], ['lobe', -.14, .29, -.08, 2.2, .85]]);
// The chest and the right thigh, which are waved with the emurim of a shelamim. They lie on the fats, and the kidneys and the lobe on them (Rambam, Maaseh Hakorbanos 9:8).
export const gift = () => { const g = pile([['chest', .04, .28, .2, .2, .7], ['leg', .03, .25, -.2, .1, .72]]); g.name = 'gift'; return g; };
// What each of the kohanim carries, one piece on each hand: the first is in his right hand, the second in his left (Tamid 4:3). The fat covers the cut of the head.
export const LIMBS = {
  headleg: () => pile([['head', 0, .16, .3, 0, .95], ['fat', .13, .56, .3, .4, .55], ['leg', .06, 0, -.3, .1, 1]]), arms: () => pile([['arm', .05, .02, .28, 0, 1.05], ['arm', .05, .02, -.28, 0, 1.05]]),
  tailleg: () => pile([['tail', .04, 0, .3, 0, .95], ['lobe', -.02, .16, .3, 0, .75], ['kidneys', .13, .13, .3, .1, .6], ['leg', .06, 0, -.3, .1, 1]]), breast: () => pile([['chest', .02, 0, .3, 0, 1], ['neck', .04, 0, -.3, 0, .95]]),
  sides: () => pile([['right', .02, .1, .32, PI, 1], ['left', .02, .1, -.32, 0, 1]]), innards: () => pile([['guts', 0, .06, 0, 0, 1.05], ...[0, 1, 2, 3].map(i => ['shank', .03 * (i % 2), .27 + .02 * (i % 2), -.21 + i * .14, (i % 2) * PI + .15 * (i - 1.5), 1])]),
};
export const limbs = () => pile([['ribs', 0, .0, 0], ['leg', .04, .12, .16, .15, .95], ['leg', -.02, .13, -.17, PI - .2, .95], ['fat', 0, .29, 0, .4, .8]]);

// Hangs with its hocks on two hooks at the origin, its belly toward +x. flay(0..1) draws the hide down like a sleeve, open(true) opens it, and parts[kind] are what is taken out.
export class Hanging {
  constructor(s, name = 'lamb') {
    const g = this.group = new THREE.Group(), turned = this.turned = new THREE.Group(); g.scale.setScalar(s); g.userData.kind = 'hanging'; g.userData.hanging = this; turned.rotation.y = PI; g.add(turned);
    const beast = this.beast = animal(name, 1); turned.add(beast); this.size = beast.scale.x; this.sheep = !/goat|nanny|kid/.test(name); const bones = rig(figure); this.bones = bones; this.bare = skinned(shape('whole')[0], mat(), bones, null, 2.4); this.bare.visible = false; this.bare.scale.setScalar(this.size); turned.add(this.bare);
    const m = beast.userData.mesh.material, old = m.onBeforeCompile, u = this.line = { value: 99 }; m.side = THREE.DoubleSide; m.customProgramCacheKey = () => 'hide'; // everything above the line is folded down over the outside, with the inner side showing
    m.onBeforeCompile = q => { old(q); q.uniforms.peel = u; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float peel; varying float vFlip;').replace('#include <project_vertex>', 'vFlip = 0.; if (transformed.y > peel) { float d = min(transformed.y - peel, .62), up = smoothstep(.62, .8, peel); vec2 mid = vec2(-.02 - .36 * up, sign(transformed.z) * .15 * up), v = transformed.xz - mid; float r = max(length(v), .001), a = atan(v.y, v.x), roll = smoothstep(0., .1, d); transformed.y = peel - d * .55 + .05 * roll * smoothstep(.25, .1, d); transformed.xz = mid + v / r * (mix(.3, .1, up) + mix(.09, .04, up) * roll + .025 * sin(a * 5. + d * 7.) * roll - .06 * smoothstep(.2, .6, d) + min(r, .3) * .1); vFlip = 1.; }\n#include <project_vertex>');
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlip;').replace('#include <lights_physical_fragment>', 'if (vFlip > .5) diffuseColor.rgb = vec3(.7, .56, .46) * (.82 + .3 * vShade);\n#include <lights_physical_fragment>'); };
    this.parts = {}; for (const [k, x, y, z, rx, rz] of [['tail', -14, 60.5, 0, 0, 0], ['fat', 0, 40, 0, PI, 0], ['kidneys', -9, 45, 0, PI, .15], ['lobe', 8, 44, -1, PI, -.2]]) { const p = piece(k); p.position.set(x * CM, (y - 48) * CM, z * CM); p.rotation.set(rx, 0, rz); p.scale.setScalar(k === 'fat' ? .92 : 1); p.visible = false; bones[0].add(p); this.parts[k] = p; }
    beast.userData.face(1, 0); this.lift(1);
  }
  // 0: carried level in the arms, 1: hanging. The place of the whole thing is always the hocks.
  lift(u, sway = 0) { const a = -PI / 2 * u + sway; for (const [b, own] of [[this.bones, 0], [this.beast.userData.bones, 1]]) { b[0].rotation.set(0, 0, a); const back = -PI / 2 * u + (1 - u) * -.9; b[7].rotation.set(.04, 0, back); b[9].rotation.set(-.04, 0, back); b[8].rotation.set(0, 0, .12); b[10].rotation.set(0, 0, .12); for (const n of [3, 5]) { b[n].rotation.set(0, 0, 1.15 * u + .5 * (1 - u)); b[n + 1].rotation.set(0, 0, -.35); } b[1].rotation.set(0, 0, -.75 * u - .3 * (1 - u)); b[2].rotation.set(0, 0, -.35 * u); if (own) b[11].rotation.set(0, 0, .3); }
    const z = this.size, c = cos(a), n = sin(a), leg = V(-19, -4, 0), h = V(-22 + 19, 24 - 44, 0), r = this.bones[7].rotation.z, x = leg.x + h.x * cos(r) - h.y * sin(r), y = leg.y + h.x * sin(r) + h.y * cos(r); const px = -(x * c - y * n) * CM * z, py = -(x * n + y * c) * CM * z; for (const o of [this.beast, this.bare]) o.position.set(px, py - 48 * CM * z, 0); }
  // Puts the middle of the body at `p`, turned by `q`. At `hung` 1 the hocks are on the hooks at `at` instead.
  place(p, q, at, hung) { const g = this.group, b = this.beast.position, mid = V(-b.x, b.y + 48 * CM * this.size, 0).multiplyScalar(g.scale.x).applyQuaternion(q); g.quaternion.copy(q); g.position.copy(p).sub(mid).lerp(at, hung); g.updateMatrixWorld(true); }
  mid(x = 0, y = 0, z = 0) { return this.bones[0].localToWorld(V(x, y, z)); }
  // Where the hide is now being drawn down, on the animal's right or left.
  edge(z) { return this.beast.localToWorld(V(-.1, min(this.line.value, 2.4) - .06, z)); }
  leg(n, there) { this.bones[n].scale.setScalar(there ? 1 : .001); }
  flay(k) { this.done = k; const top = this.beast.position.y + 118 * CM * this.size, low = this.beast.position.y - 14 * CM * this.size; this.line.value = k <= 0 ? 99 : (top + (low - top) * k - this.beast.position.y) / this.size; this.bare.visible = k > 0; this.beast.visible = k < 1; if (this.beast.userData.face) this.beast.userData.face(1, 0); this.beast.traverse(q => { if (q.isMesh) q.castShadow = k <= 0; }); this.parts.tail.visible = this.sheep && k > .32; }
  open(v) { this.bare.geometry = shape(v ? 'opened' : 'whole')[0]; for (const k of ['fat', 'kidneys', 'lobe']) this.parts[k].visible = !!v; }
}
