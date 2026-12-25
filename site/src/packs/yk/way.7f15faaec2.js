// The way on which the goat is led to the desert: ten booths a mil apart, and two mil more to the cliff (Yoma 6:4, Rashi 67a). Distances are in amos.
// A mil is 2000 amos. In the game a mil is a quarter of that, and whoever wants to walk all of it can choose the real one.
// Only the raised way beside the Mikdash was built, because of the crowd (Yoma 66a). After it there is no paving: packed earth, then stones, then hardly a path.
// Which way they went is not known. That it goes east, and what the land looks like, is a guess.
import { T, std, mesh, lathe } from '../days/kit.js';
import { weathered } from '../../engine/materials.js';
import { MID } from './place.js';
export const W = { x0: 256, mil: 500, real: 2000, lane: 34, booths: 10, end: 12, lift: 5.5, alone: 11, side: 5 };
export const X = d => W.x0 + d * W.mil, D = x => (x - W.x0) / W.mil, boothAt = i => X(i + 1); // the place of a distance in mil, and back
export const POSTS = [.5, 1.35, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.55, 11.3, 11.9]; // where men stand with scarves

// ---- the shape of the land
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(0, 1, x - i), v = ss(0, 1, z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
// The height of the way itself. Every booth lies low, and between two of them the land rises, so the next one is out of sight until he is over the hill.
const HIGH = [[0, 0], [.34, -15], [1, 14], [1.35, 34], [2, 8], [2.5, 30], [3, 4], [3.5, 27], [4, 0], [4.5, 24], [5, -4], [5.5, 18], [6, -8], [6.5, 16], [7, -10], [7.5, 14], [8, -10], [8.5, 13], [9, -8], [9.5, 14], [10, 0], [10.5, 9], [11, 6], [12, 12]];
const rise = d => { if (d <= 0) return 0; for (let i = 1; i < HIGH.length; i++) if (d < HIGH[i][0]) return mix(HIGH[i - 1][1], HIGH[i][1], ss(HIGH[i - 1][0], HIGH[i][0], d)); return HIGH.at(-1)[1]; };
export const middle = x => { const d = Math.max(0, Math.min(11, D(x))), s = Math.sin(Math.PI * d); return MID + 11 * s * s * Math.sin(Math.floor(d) * 2.4 + 1); }; // the path winds a little, but not at the booths
const cliff = z => { const o = Math.abs(z - MID); return X(W.end) + 7 + ss(8, 60, o) * (14 * Math.sin(z * .021 + 1) + 34 * noise(z * .012 + 9, 3) - 6); };
let core = () => -2; // the hills that the game already has around the city
export const land = (x, z) => {
  const d = D(x), o = Math.abs(z - middle(x)), low = rise(d), wild = ss(1, 6, d), side = ss(18, 210, o); let y = low;
  if (side > 0) { const n = noise(x * .0052 + 3, z * .0052), m = noise(x * .017, z * .017 + 7), r = 1 - Math.abs(2 * noise(x * .0085 + 40, z * .0085) - 1); y = mix(low, -6 + low * .6 + mix(46, 104, wild) * (n * .8 + .1) + mix(8, 34, wild) * r * r + 9 * (m - .5) + 96 * Math.exp(-(((x - 860) / 300) ** 2)) * ss(60, 330, o), side); }
  const near = ss(W.x0 + 20, 560, x); if (near < 1) { const k = ss(10, 46, o) * (1 - near); y = mix(y, core(x, z) + .3, k); }
  const fall = x - cliff(z); if (fall > 0) y -= 170 * ss(0, 34, fall) - 46 * ss(120, 900, fall) * noise(x * .006, z * .006 + 20) - 150 * ss(500, 1300, fall);
  return y;
};

// ---- where one can walk, and the places of the mission
export function road(p, real) {
  W.mil = real ? W.real : W.real / 4; const { x0, lane: L } = W, end = X(W.end) + 5.6, S = p.spots, A = p.aims;
  p.solid = p.solid.filter(b => !(b.x0 > 240 && b.x1 < 244));
  // From Nikanor over the Ezras Nashim and Har Habayis, high above the people, and down to the ground outside.
  { const Q = p.levels.EY, w = 3.4, m = [MID - w, MID + w], side = (a, b, y0, y) => { for (const s of [-1, 1]) { const v = MID + s * (w + .25); p.box('stone', a, b, y0, y + 1.4, v - .25, v + .25, { solid: 1 }); p.guard({ x0: a, x1: b, z0: v - .25, z1: v + .25 }); } }, flat = (a, b, y) => { p.box('pave', a, b, y - 1, y, ...m, { walk: 1 }); p.box('stone', a, b, -1, y - 1, ...m, { solid: 1 }); side(a, b, y - 1, y); };
    const down = (a, b, y, Y) => { p.stairsX('pave', ...m, a, b, Y, y); const n = 4; for (let i = 0; i < n; i++) side(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, Y - 1, y - (y - Y) * i / n); };
    flat(5.6, 176, Q); down(176, 206, Q, 5); flat(206, 236, 5); down(236, 256, 5, 0); }
  p.walk.push({ x0, x1: end + 2, z0: MID - L, z1: MID + L, y: 0, at: land }); const bar = (a, b, c, d) => p.guard({ x0: a, x1: b, z0: c, z1: d, y0: -400 });
  bar(x0, end + 2, MID - L - 1, MID - L); bar(x0, end + 2, MID + L, MID + L + 1); bar(end, end + 2, MID - L, MID + L); bar(x0 - 1, x0 + .5, MID - L, MID - 3.7); bar(x0 - 1, x0 + .5, MID + 3.7, MID + L);
  p.zones.push({ id: 'out', name: WAY, way: true, x0: 242, x1: end + 4, z0: MID - L - 6, z1: MID + L + 6, needs: null, src: ['har'] }); p.bounds.x1 = x0 + 60;
  const at = (d, v = 0, o) => ({ x: X(d), z: MID + v, y: land(X(d), MID + v), ...o }), h = W.side;
  Object.assign(S, { 'yk-startLead': { x: -18.6, z: 67, yaw: -Math.PI / 2, y: p.levels.EK }, 'yk-gate': { x: 222, z: MID, r: 4, y: 5 }, 'yk-pushy': { x: 230, z: MID + 2, r: 1.8, y: 5 }, 'yk-pushyAt': { x: 230.6, z: MID + 9, y: 0 }, 'yk-lift': at(W.lift, 0, { r: 2.6 }), 'yk-alone': at(W.alone, 0, { r: 3.4 }), 'yk-edge': at(W.end, 0, { r: 2.4 }) });
  for (let i = 0; i < W.booths; i++) { const d = i + 1; S[`yk-b${i}`] = at(d, h - 1.4, { r: 2.2 }); S[`yk-b${i}At`] = at(d, h + 1.9); S[`yk-by${i}`] = at(d, 0, { r: 5 }); const a = at(d, h + 1.9); A[`yk-b${i}At`] = a; }
  { const a = at(10, h + 5); a.x -= 1.6; S['yk-lastSeat'] = { ...a, r: 2 }; } const e = at(W.end); Object.assign(A, { 'yk-pushyAt': { x: 230.6, y: 0, z: MID + 9 }, 'yk-edge': { x: e.x + 2.5, y: e.y + 1.9, z: MID }, 'yk-lift': { x: X(W.lift) + 2.4, y: S['yk-lift'].y + 1.4, z: MID } });
  for (let i = 0; i < W.booths; i++) for (const [u, v] of LEGS) { const x = boothAt(i) + u, z = MID + h + v; p.guard({ x0: x - .25, x1: x + .25, z0: z - .25, z1: z + .25, y0: -400 }); }
  for (let i = 0; i < W.booths; i++) p.guard({ x0: boothAt(i) - 2.2, x1: boothAt(i) + 2.2, z0: MID + h + 7, z1: MID + h + 8.6, y0: -400 });
  for (const d of POSTS) p.guard({ x0: X(d) - 2.4, x1: X(d) + 2.4, z0: MID - 16.4, z1: MID - 11.6, y0: -400 });
  Object.assign(p.routes, { gate: [[2, MID], [60, MID], [140, MID]], back: [] });
}
export const WAY = 'The way to the desert', LEGS = [[-5, 2.4], [5, 2.7], [-4.8, 9.6], [5.1, 9.4]];

// ---- pictures drawn by hand: a palm branch, woven mats
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const palm = () => paint(256, 128, g => { for (let i = 0; i < 46; i++) for (const s of [-1, 1]) { const x = 12 + i * 5, l = (54 - Math.abs(i - 20) * .9) * (.8 + hash(i, s + 5) * .25); g.strokeStyle = `hsl(${62 + hash(i, s) * 26},${28 + hash(s, i) * 18}%,${26 + hash(i + 9, s) * 22}%)`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 16, 64 + s * l * .5, x + 26 + hash(i, 3) * 6, 64 + s * l); g.stroke(); } g.strokeStyle = '#8a7a48'; g.lineWidth = 5; g.beginPath(); g.moveTo(2, 64); g.lineTo(250, 64); g.stroke(); });
const woven = () => paint(128, 128, g => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(${36 + hash(i, j) * 6},${32 + hash(j, i) * 10}%,${(i + j) % 2 ? 58 : 47 + hash(i + 3, j) * 5}%)`; g.fillRect(i * 8, j * 8, 8, 8); g.fillStyle = '#0002'; (i + j) % 2 ? g.fillRect(i * 8, j * 8 + 7, 8, 1) : g.fillRect(i * 8 + 7, j * 8, 1, 8); } });
const join = l => { const P = [], N = [], U = [], I = []; for (const b of l) { const o = P.length / 3, ix = b.index ? b.index.array : Array.from({ length: b.attributes.position.count }, (_, i) => i); P.push(...b.attributes.position.array); N.push(...b.attributes.normal.array); U.push(...b.attributes.uv.array); for (const v of ix) I.push(v + o); b.dispose(); } const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); b.setIndex(I); return b; };
const boulder = seed => { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .7 + .5 * noise(x * 1.3 + seed + 9, z * 1.3 + y * 1.7 + 9); p.setXYZ(i, x * k * 1.15, Math.max(-.5, y * k * .8), z * k); } g.computeVertexNormals(); const q = g.attributes.normal, v = new T.Vector3(), u = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(q, i).lerp(u.fromBufferAttribute(p, i).normalize(), .6).normalize(); q.setXYZ(i, v.x, v.y, v.z); } return g; };
const pole = (a, b, r = .13) => { const u = new T.Vector3(...a), v = new T.Vector3(...b), l = u.distanceTo(v), g = new T.CylinderGeometry(r * .8, r, l, 7, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / l; p.setX(i, p.getX(i) + Math.sin(y * 7 + a[0]) * .07); p.setZ(i, p.getZ(i) + Math.cos(y * 6 + a[2]) * .06); } g.computeVertexNormals(); return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().sub(u).normalize())).translate((u.x + v.x) / 2, (u.y + v.y) / 2, (u.z + v.z) / 2); };

// One booth: crooked trunks, poles across, and branches laid over them. The front is open to the way, and mats hang behind and on one side.
function booth() {
  const H = 5.7, wood = [], leaf = [], mats = [], r = (i, k) => hash(i * 7 + 3, k), top = LEGS.map(([u, v], i) => [u + (r(i, 1) - .5) * .5, H + (r(i, 2) - .5) * .4, v + (r(i, 3) - .5) * .4]);
  LEGS.forEach(([u, v], i) => { wood.push(pole([u, -.5, v], [top[i][0], top[i][1] + .35, top[i][2]], .2)); }); for (const [a, b] of [[0, 1], [2, 3], [0, 2], [1, 3]]) { const A = top[a], B = top[b], k = .09; wood.push(pole(A.map((q, i) => q + (q - B[i]) * k), B.map((q, i) => q + (q - A[i]) * k))); }
  for (let i = 1; i < 6; i++) wood.push(pole([-5 + i * 1.7, H + .22, 1.4], [-5 + i * 1.7 + (r(i, 7) - .5) * .5, H + .1, 10.6], .08));
  const e = new T.Euler(), q = new T.Quaternion(); for (let i = 0; i < 46; i++) { const long = 4.6 + r(i, 11) * 2.2, g = new T.PlaneGeometry(long, long * .42, 5, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const t = p.getX(k) / long + .5; p.setY(k, p.getY(k)); p.setZ(k, -t * t * .55 - Math.abs(p.getY(k)) * .22); } g.computeVertexNormals(); const row = i % 23, across = i < 23, x = across ? -5.6 + row * .5 : (r(i, 12) - .5) * 9, z = across ? 3 + r(i, 13) * 6.4 : 1 + row * .43; q.setFromEuler(e.set(-Math.PI / 2 + (r(i, 14) - .5) * .24, (r(i, 15) - .5) * .16, (across ? Math.PI / 2 : 0) + Math.PI * (r(i, 16) > .5) + (r(i, 17) - .5) * .5)); leaf.push(g.applyQuaternion(q).translate(x, H + .42 + r(i, 18) * .3, z)); }
  const hang = (x, y, z, w, h, turn) => { const g = new T.PlaneGeometry(w, h, 8, 4), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.3) * .08 * (1 - uv.getY(i) * .7)); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.2, uv.getY(i) * h / 2.2); g.computeVertexNormals(); mats.push(g.rotateY(turn).translate(x, y, z)); };
  hang(0, H - 2.4, 9.75, 9.6, 4.6, 0); hang(-5, H - 2.2, 6.4, 5.4, 4.2, Math.PI / 2); { const g = new T.PlaneGeometry(8.6, 6), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 3); mats.push(g.rotateX(-Math.PI / 2).translate(0, .07, 6)); }
  return { wood: join(wood), leaf: join(leaf), mats: join(mats) };
}

// ---- the land that is seen: pieces of it are made ahead of the player and thrown away behind him
const LONG = 240, COLS = 56, BACK = 1300, AHEAD = 2100, soil = () => {
  const m = weathered(new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), { vary: .5 }), base = m.onBeforeCompile; m.customProgramCacheKey = () => 'yk-road';
  m.onBeforeCompile = s => { base(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 way; varying vec2 vWay;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWay = way;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWay;').replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    { float d = vWay.y, o = abs(vWay.x), big = n3(vW * .021), mid = n3(vW * .17), fine = n3(vW * 1.7), up = normalize(vWN).y, dry = smoothstep(1.2, 4.6, d + big * 1.2), bare = smoothstep(5., 9.5, d + big * 1.6);
      vec3 c = mix(vec3(.47, .40, .24), vec3(.36, .36, .19), smoothstep(.35, .7, big * .6 + mid * .4)); c = mix(c, vec3(.62, .49, .31), dry); c = mix(c, mix(vec3(.60, .43, .28), vec3(.70, .56, .40), big), bare);
      float grass = smoothstep(.5, .72, n3(vW * .3) * .6 + fine * .4) * (1. - smoothstep(2., 5.5, d)); c = mix(c, vec3(.30, .30, .14), grass * .5);
      float layer = smoothstep(.0, .12, fract(vW.y / 6.5 + mid * .5)) * (1. - smoothstep(.55, .9, fract(vW.y / 6.5 + mid * .5))); c = mix(c, c * mix(.72, 1.14, layer), smoothstep(.97, .8, up) * (.35 + .65 * bare)); // bands of rock on the steep sides
      float gravel = smoothstep(.62, .8, n3(vW * 3.4)) * smoothstep(1., 5., d); c = mix(c, c * 1.3, gravel * .6);
      float edge = o + (mid - .5) * 3.2 + (fine - .5) * 1.2, path = (1. - smoothstep(3., 4.9, edge)) * mix(.95, .34, smoothstep(2., 9., d)) * smoothstep(12.2, 11.4, d); vec3 trod = mix(vec3(.66, .54, .37), vec3(.80, .67, .49), bare * .7); trod *= .9 + .2 * smoothstep(.2, .9, abs(o - 1.9 + (mid - .5))); trod = mix(trod, trod * .74, smoothstep(.6, .75, n3(vW * 2.1)) * smoothstep(1.5, 4., d)); c = mix(c, trod, path);
      diffuseColor.rgb = c * (.8 + .4 * n3(vW * 2.6)); }`); }; return m; };
export class Way {
  constructor(w, group) {
    Object.assign(this, { w, group: new T.Group(), pieces: new Map(), soil: soil(), dirty: true }); group.add(this.group); this.group.userData.keep = true;
    // The hills of the game stay on the side of the city. Beyond it this land takes their place, until the mission ends.
    const old = w.scene.children.find(g => g.children?.[0]?.geometry?.type === 'PlaneGeometry' && g.children.some(m => m.isInstancedMesh)), rock = [0, 1, 2].map(boulder); this.put = [];
    if (old) { const m = old.children[0], p = m.geometry.attributes.position, was = p.array.slice(), n = Math.round(Math.sqrt(p.count)), x0 = was[0], z0 = was[2], s = 4200 / (n - 1); core = (x, z) => { const u = Math.max(0, Math.min(n - 1.001, (x - x0) / s)), v = Math.max(0, Math.min(n - 1.001, (z - z0) / s)), i = u | 0, j = v | 0, y = (a, b) => was[(b * n + a) * 3 + 1]; return mix(mix(y(i, j), y(i + 1, j), u - i), mix(y(i, j + 1), y(i + 1, j + 1), u - i), v - j); };
      for (let i = 0; i < p.count; i++) if (p.getX(i) > W.x0 + 8) p.setY(i, was[i * 3 + 1] - 90 - (p.getX(i) - W.x0) * .3); p.needsUpdate = true; this.put.push(() => { p.array.set(was); p.needsUpdate = true; });
      const trees = old.children.filter(q => q.isInstancedMesh); for (const t of trees) { const a = t.instanceMatrix, k = a.array.slice(); let some = false; for (let i = 0; i < t.count; i++) if (a.array[i * 16 + 12] > W.x0 - 6) { some = true; for (let j = 0; j < 12; j++) a.array[i * 16 + j] = 0; } if (some) { a.needsUpdate = true; this.put.push(() => { a.array.set(k); a.needsUpdate = true; }); } }
      const [leaf, trunk] = trees; this.sorts = [{ g: leaf.geometry, m: leaf.material, lent: 1, n: 900 }, { g: trunk.geometry, m: trunk.material, lent: 1, n: 900 }, { g: leaf.geometry, m: leaf.material, lent: 1, n: 1500, soft: 1 }]; }
    const stone = weathered(new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), { vary: .5 }); this.sorts = [...(this.sorts || [null, null, null]), ...rock.map(g => ({ g, m: stone, n: 1100 }))];
    this.sorts.forEach(q => { if (!q) return; const m = q.mesh = new T.InstancedMesh(q.lent ? q.g.clone() : q.g, q.m, q.n); m.setColorAt(0, new T.Color()); m.count = 0; m.frustumCulled = false; m.castShadow = !q.soft; m.receiveShadow = true; this.group.add(m); });
    { const b = booth(), leaf = new T.MeshStandardMaterial({ map: palm(), alphaTest: .4, side: T.DoubleSide, roughness: 1 }), mat = new T.MeshStandardMaterial({ map: woven(), side: T.DoubleSide, roughness: 1 }), wood = std('#6e5138', { roughness: 1 }), clay = std('#a8663c', { roughness: .9 }), loaf = std('#c9924c'), jug = lathe([[0, 0], [.22, 0], [.42, .3], [.44, .6], [.3, .95], [.16, 1.08], [.2, 1.24], [.14, 1.2]], clay), basket = lathe([[0, 0], [.5, 0], [.72, .42], [.66, .42], [.46, .06]], mat);
      for (let i = 0; i < W.booths; i++) { const g = new T.Group(); g.position.set(boothAt(i), land(boothAt(i), MID + W.side + 6), MID + W.side); for (const [q, m] of [[b.wood, wood], [b.leaf, leaf], [b.mats, mat]]) { const o = mesh(q, m); o.receiveShadow = true; g.add(o); } const y = .05, put = (o, x, z, s = 1, h = y) => { const c = o.clone(); c.position.set(x, h, z); c.scale.setScalar(s); g.add(c); };
        put(mesh(new T.BoxGeometry(4, .12, 1.3), wood), 0, 7.8, 1, .95); for (const x of [-1.7, 1.7]) put(mesh(new T.CylinderGeometry(.12, .15, .95, 6), wood), x, 7.8, 1, .47); put(jug, 1.4, 7.7, .8, 1); put(jug, 3.9, 8.6, 1.5); put(jug, 3, 8.9, 1.2); put(basket, -.5, 7.8, 1, 1); for (let k = 0; k < 4; k++) { const l = mesh(new T.SphereGeometry(.27, 10, 7), loaf); put(l, -.5 + Math.cos(k * 1.7) * .27, 7.8 + Math.sin(k * 1.7) * .27, 1, 1.32); } this.group.add(g); } }
    this.heaps = POSTS.map(d => { const x = X(d), z = MID - 14, y = land(x, z), l = []; for (let i = 0; i < 26; i++) { const h = Math.floor(i / 7), a = i * 2.3, r = 1.9 - h * .45; l.push([x + Math.cos(a) * r, y + .3 + h * 1.05, z + Math.sin(a) * r, 1 + hash(i, 4) * .35, i]); } l.push([x, y + 3.2, z, 1.35, 3]); return { d, l }; });
    { const E = X(W.end), y = land(E + 3, MID + 3.6); this.rock = [E + 3.4, y - .3, MID + 3.4, 2.1, 1]; } // the rock on which he ties half of the wool
    this.tick(true);
  }
  piece(i) {
    const x0 = W.x0 - 12 + i * LONG, near = Math.abs(x0 + LONG / 2 - this.w.me.x) < 420, rows = near ? 24 : 8, end = X(W.end), P = [], N = [], A = [], I = [], n = COLS + 1; // the end of the way has finer pieces, for the edge of the cliff
    const xs = Array.from({ length: rows + 1 }, (_, k) => x0 + LONG * k / rows); if (x0 < end + 60 && x0 + LONG > end) for (let x = Math.max(x0 + 2, end - 6); x < Math.min(x0 + LONG - 2, end + 70); x += 4) xs.push(x); if (i === 0) xs[0] = W.x0 - 11.6; xs.sort((a, b) => a - b);
    for (const x of xs) { const c = middle(x); for (let j = 0; j < n; j++) { const t = j / COLS * 2 - 1, z = c + Math.sign(t) * 1900 * Math.abs(t) ** 2.6, y = land(x, z), e = 2, a = land(x + e, z) - land(x - e, z), b = land(x, z + e) - land(x, z - e), l = Math.hypot(a, 2 * e, b); P.push(x, x < W.x0 ? y - .06 : y, z); N.push(-a / l, 2 * e / l, -b / l); A.push(z - c, D(x)); } }
    for (let k = 0; k < xs.length - 1; k++) for (let j = 0; j < COLS; j++) { const a = k * n + j, b = a + n; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('way', new T.Float32BufferAttribute(A, 2)); g.setIndex(I); const m = new T.Mesh(g, this.soil); m.receiveShadow = true; this.group.add(m); return { m, near, grown: this.pieces.get(i)?.grown || this.grow(i, x0) };
  }
  // What stands on a piece: olive trees near the city, then bushes, then stones.
  grow(i, x0) {
    const out = [[], [], [], [], [], []], o = new T.Object3D(), c = new T.Color(); let k = i * 97 + 1; const r = () => hash(k++, 77), free = (x, z, m) => Math.abs(z - middle(x)) > m && x < X(W.end) + 20 && !(Math.abs(D(x) - Math.round(D(x))) * W.mil < 14 && z > MID - 9 && z < MID + 24) && !POSTS.some(q => Math.hypot(x - X(q), z - MID + 14) < 7), place = (m, wide, far, bias) => { for (let n = 0; n < 6; n++) { const x = x0 + r() * LONG, z = MID + (r() < .5 ? -1 : 1) * (wide + far * r() ** bias); if (x > W.x0 + 16 && free(x, z, m)) return [x, land(x, z), z]; } };
    const add = (l, e, s, y, tone) => { o.position.set(e[0], e[1] + y, e[2]); o.scale.set(s[0], s[1], s[2]); o.rotation.set(0, r() * 6.3, 0); o.updateMatrix(); for (const q of l) q.push({ m: o.matrix.toArray(), c: c.clone() }); return tone; };
    const d = D(x0 + LONG / 2), olive = Math.round(34 * (1 - ss(1.2, 4.6, d))), bush = Math.round(mix(26, 54, ss(1, 3.5, d)) * (1 - ss(6, 11, d) * .8)), rock = Math.round(mix(14, 78, ss(.6, 7, d)));
    for (let n = 0; n < olive; n++) { const e = place(13, 13, 460, 1.7); if (e) { c.setHSL(.19 + r() * .05, .2 + r() * .08, .33 + r() * .1); const s = 7 + r() * 5; add([out[0], out[1]], e, [s, s * .95, s], -.3); } }
    for (let n = 0; n < bush; n++) { const e = place(7, 7, 230, 1.8); if (e) { const w = ss(2, 6, d); c.setHSL(.17 - w * .05 + r() * .03, .24 - w * .06, .3 + w * .14 + r() * .1); const s = 1.1 + r() * 2.2; add([out[2]], e, [s, s * .62, s], -s * .28); } }
    for (let n = 0; n < rock; n++) { const e = place(5.4, 5.4, 300, 2.1); if (e) { const w = ss(1, 6, d); c.setHSL(.085 + r() * .02, .22 + w * .16, .56 + r() * .14 - w * .05); const s = .25 + r() ** 3 * (2.2 + 3 * w); add([out[3 + (r() * 3 | 0)]], e, [s, s * (.6 + r() * .5), s], -s * .12); } }
    const own = (l, s) => l.forEach(e => { c.setHSL(.09, .24, .6 + hash(e[4], 8) * .1); add([out[3 + e[4] % 3]], e, [e[3] * s, e[3] * s * .85, e[3] * s], 0); }); for (const h of this.heaps) if (h.l[0][0] >= x0 && h.l[0][0] < x0 + LONG) own(h.l, 1); if (this.rock[0] >= x0 && this.rock[0] < x0 + LONG) own([this.rock], 1); return out;
  }
  tick(all) {
    const x = this.w.me.x - W.x0 + 12, last = Math.ceil((X(W.end) + 1500 - W.x0) / LONG), a = Math.max(0, Math.floor((x - BACK) / LONG)), b = Math.min(last, Math.max(Math.floor((x + AHEAD) / LONG), 5)), here = Math.max(0, Math.floor(x / LONG));
    for (const [i, p] of this.pieces) if (i < a - 1 || i > b + 1) { this.drop(p); this.pieces.delete(i); this.dirty = true; }
    const want = []; for (let i = a; i <= b; i++) { const p = this.pieces.get(i), near = Math.abs(W.x0 - 12 + (i + .5) * LONG - this.w.me.x) < 420; if (!p || near && !p.near) want.push(i); } want.sort((p, q) => Math.abs(p - here) - Math.abs(q - here)); if (Math.abs(x - (this.was ?? x)) > 300) all = true; this.was = x;
    for (const i of all ? want : want.slice(0, 1)) { const p = this.piece(i), old = this.pieces.get(i); if (old) this.drop(old); else this.dirty = true; this.pieces.set(i, p); }
    if (this.dirty && (all || !want.length || !this.sown || this.w.me.x - this.sown > 200)) this.sow();
  }
  sow() { this.dirty = false; this.sown = this.w.me.x; this.sorts.forEach((q, k) => { if (!q) return; const m = q.mesh; let n = 0; for (const p of [...this.pieces.values()].sort((a, b) => Math.abs(a.m.geometry.attributes.position.array[0] - this.w.me.x) - Math.abs(b.m.geometry.attributes.position.array[0] - this.w.me.x))) for (const e of p.grown[k]) if (n < q.n) { m.instanceMatrix.array.set(e.m, n * 16); m.instanceColor.array.set([e.c.r, e.c.g, e.c.b], n * 3); n++; } m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); }
  drop(p) { this.group.remove(p.m); p.m.geometry.dispose(); }
  end() { for (const f of this.put) f(); for (const p of this.pieces.values()) this.drop(p); this.soil.dispose(); }
}
