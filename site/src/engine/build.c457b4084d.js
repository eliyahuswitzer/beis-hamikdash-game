import { T } from './lang.js';
import * as THREE from '../../vendor/three.module.min.js';
import { tinted } from './materials.js';
import { carving } from './actors.js';
import capitalFig from '../figures/capital.js';
// Turns a Plan into meshes. Boxes sharing a material become one mesh, so the whole building is a handful of draw calls.
const FACES = [ // normal, corner order (x,y,z picks 0/1), uv axes
  [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 2, 1], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 2, 1],
  [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 0, 2], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0, 2],
  [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0, 1], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0, 1] ];
export function buildMeshes(plan, mats) {
  const root = new THREE.Group(), buf = {};
  const B = m => buf[m] || (buf[m] = { p: [], n: [], u: [], i: [], c: [] });
  const quad = (m, pts, n, uv, shade = [1, 1, 1, 1]) => { // `shade` darkens the foot of upright faces, a cheap stand-in for occlusion
     const b = B(m), k = b.p.length / 3; pts.forEach((q, i) => { b.p.push(...q); b.n.push(...n); b.u.push(...uv[i]); const k = n[1] ? 1 : shade[i]; b.c.push(k, k, k * 1.01); }); b.i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (const b of plan.boxes) {
    const lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1], s = mats[b.mat].userData.size;
    if (hi[0] - lo[0] < .001 || hi[1] - lo[1] < .001 || hi[2] - lo[2] < .001) continue;
    FACES.forEach(([n, cs, ua, va], f) => { if ((f === 2 && b.noTop) || (f === 3 && b.noBottom) || b.no?.includes('ewtbsn'[f])) return; const pts = cs.map(c => c.map((v, i) => v ? hi[i] : lo[i])); quad(b.mat, pts, n, pts.map(q => [q[ua] / s, q[va] / s]), [.7, .7, 1.04, 1.04]); });
  }
  for (const r of plan.ramps) {
    const s = 12, L = [[r.x0, r.y0, r.zLow], [r.x1, r.y0, r.zLow], [r.x1, r.y1, r.zHigh], [r.x0, r.y1, r.zHigh]], len = Math.hypot(r.zLow - r.zHigh, r.y1 - r.y0), n = [0, (r.zLow - r.zHigh) / len, (r.y1 - r.y0) / len];
    quad(r.mat, L, n, L.map(q => [q[0] / s, q[2] / s]));
    for (const [x, nx] of [[r.x0, -1], [r.x1, 1]]) { const b = B(r.mat), k = b.p.length / 3; for (const q of [[x, r.y0, r.zLow], [x, r.y0, r.zHigh], [x, r.y1, r.zHigh]]) { b.p.push(...q); b.n.push(nx, 0, 0); b.u.push(q[2] / s, q[1] / s); b.c.push(1, 1, 1); } b.i.push(...(nx > 0 ? [k, k + 1, k + 2] : [k, k + 2, k + 1])); }
  }
  const mesh = (g, m, o = {}) => { const q = new THREE.Mesh(g, m); q.castShadow = o.cast !== false; q.receiveShadow = true; root.add(q); return q; };
  for (const m in buf) { const g = new THREE.BufferGeometry(), b = buf[m]; g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i); mesh(g, tinted(mats[m])); }
  const inst = (g, m, list, set, o) => { if (!list.length) return; const q = new THREE.InstancedMesh(g, m, list.length), d = new THREE.Object3D(); list.forEach((e, i) => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); set(d, e); d.updateMatrix(); q.setMatrixAt(i, d.matrix); }); q.castShadow = o?.cast !== false; q.receiveShadow = true; root.add(q); return q; };
  // Columns: square plinth, moulded base, a shaft that swells slightly, and a capital of carved leaves. Near ones are drawn in full, far ones simply.
  const lathe = (p, n) => new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), n), arc = (r, y0, y1, out, n = 6) => Array.from({ length: n + 1 }, (_, i) => [r + Math.sin(i / n * Math.PI) * out, y0 + (y1 - y0) * i / n]), swell = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [1 - .14 * t ** 1.8, t]; });
  const foot = [[1.3, .34], ...arc(1.24, .36, .62, .14), [1.16, .66], ...arc(1.12, .68, .86, -.07), [1.14, .88], ...arc(1.09, .9, 1.06, .09), [1.05, 1.1], [1, 1.24]], cap = carving(capitalFig), near = 42;
  const kinds = [[new THREE.BoxGeometry(2.7, .34, 2.7).translate(0, .17, 0), new THREE.BoxGeometry(2.7, .34, 2.7).translate(0, .17, 0), 0], [lathe(foot, 32), lathe([[1.34, .34], [1.3, .62], [1.1, .8], [1.14, 1], [1, 1.24]], 12), 0], [lathe(swell, 32), lathe([[1, 0], [.86, 1]], 12), 1], [cap.hi, cap.lo, 2]], sets = [];
  const mats2 = new Map(); for (const c of plan.columns) { const k = c.mat === 'marble' ? 'carved' : c.mat; mats2.has(k) ? mats2.get(k).push(c) : mats2.set(k, [c]); }
  for (const [k, cs] of mats2) for (const [hi, lo, how] of kinds) { const list = cs.map(c => { const d = new THREE.Object3D(); d.position.set(c.x, how === 2 ? c.y + c.h - c.r * 2.1 : c.y, c.z); how === 1 ? d.scale.set(c.r, c.h - c.r, c.r) : d.scale.setScalar(c.r); d.updateMatrix(); return { m: d.matrix, c }; }), mk = g => { const q = new THREE.InstancedMesh(g, mats[k], cs.length); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; root.add(q); return q; }; sets.push({ list, hi: mk(hi), lo: mk(lo) }); }
  let seen = null; root.userData.update = p => { if (seen && seen.distanceToSquared(p) < 36) return; seen = (seen || new THREE.Vector3()).copy(p); for (const s of sets) { let a = 0, b = 0; for (const e of s.list) (Math.hypot(e.c.x - p.x, e.c.z - p.z) < near ? s.hi.setMatrixAt(a++, e.m) : s.lo.setMatrixAt(b++, e.m)); s.hi.count = a; s.lo.count = b; s.hi.instanceMatrix.needsUpdate = s.lo.instanceMatrix.needsUpdate = true; } };
  for (const h of plan.halves) { const g = new THREE.CylinderGeometry(h.r, h.r, h.y1 - h.y0, 48, 1, false, 0, Math.PI).translate(h.x, (h.y0 + h.y1) / 2, h.z), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i)); const y = g.attributes.position, n = g.attributes.normal, c = []; for (let i = 0; i < u.count; i++) { const k = n.getY(i) > .5 ? 1.04 : y.getY(i) > h.y0 + .1 ? .92 : .58; c.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); mesh(g, tinted(mats[h.mat])); }
  for (const l of plan.lattices) {
    const len = l.b - l.a, m = l.kind === 'new' ? mats.latticeNew : mats.lattice, rail = l.kind === 'new' ? mats.latticeNew : mats.cedar, g = new THREE.PlaneGeometry(len, l.h), u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * len / .55, u.getY(i) * l.h / .55);
    const q = mesh(g, m), c = (l.a + l.b) / 2; q.position.set(l.axis === 'z' ? l.at : c, l.h / 2, l.axis === 'z' ? c : l.at); if (l.axis === 'z') q.rotation.y = Math.PI / 2;
    for (const y of [.08, l.h]) { const r = mesh(new THREE.BoxGeometry(len, .16, .2), l.kind === 'new' ? mats.cedar : rail); r.position.copy(q.position); r.position.y = y; r.rotation.copy(q.rotation); }
    const n = Math.max(1, Math.round(len / 4)); inst(new THREE.BoxGeometry(.26, l.h + .3, .26), mats.cedar, Array.from({ length: n + 1 }, (_, i) => l.a + len * i / n), (d, v) => d.position.set(l.axis === 'z' ? l.at : v, l.h / 2, l.axis === 'z' ? v : l.at));
  }
  // Doors turn on their posts. The pattern on each leaf lines up with the world, like every other surface.
  root.userData.doors = plan.doors.map(d => { const m = mats[d.mat], s = m.userData.size, len = d.w / 2 - .03; return { ...d, k: 0, goal: 0, bar: d.bar, leaves: [-1, 1].map(e => { const g = new THREE.BoxGeometry(d.axis === 'z' ? .5 : len, d.h, d.axis === 'z' ? len : .5), u = g.attributes.uv, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { const a = d.axis === 'z' ? p.getZ(i) : p.getX(i); Math.abs(n.getY(i)) > .5 ? u.setXY(i, a / s, .1) : u.setXY(i, (Math.abs(d.axis === 'z' ? n.getX(i) : n.getZ(i)) > .5 ? a + (e * len / 2) : .1) / s, (p.getY(i) + d.h / 2) / s); }
    const off = -e * len / 2; d.axis === 'z' ? g.translate(0, d.h / 2, off) : g.translate(off, d.h / 2, 0); const q = mesh(g, m); q.position.set(d.axis === 'z' ? d.x : d.x + e * d.w / 2, d.y, d.axis === 'z' ? d.z + e * d.w / 2 : d.z); q.userData.e = e; return q; }) }; });
  const X = k => plan.extras.filter(e => e.k === k), at = (d, e) => d.position.set(e.x, e.y, e.z);
  inst(new THREE.TorusGeometry(.42, .07, 6, 18).rotateX(Math.PI / 2 - .25), mats.bronze, X('ring'), (d, e) => { at(d, e); d.position.y += .1; });
  inst(new THREE.ConeGeometry(.16, 1, 6).translate(0, .5, 0), mats.gold, X('spike'), at, { cast: false });
  inst(new THREE.LatheGeometry([[0, 0], [.4, 0], [.95, .9], [.95, 1.7], [.4, 2.5], [.5, 2.8], [.3, 2.8]].map(a => new THREE.Vector2(...a)), 16), new THREE.MeshStandardMaterial({ color: '#b5714a', roughness: .85 }), X('jar'), at);
  inst(new THREE.CylinderGeometry(.32, .36, 6, 9).rotateZ(Math.PI / 2), mats.cedar, X('logs').flatMap(e => Array.from({ length: 15 }, (_, i) => ({ x: e.x, y: e.y + .35 + Math.floor(i / 5) * .62, z: e.z - 1.4 + (i % 5) * .7 }))), at);
  for (const e of X('dome')) mesh(new THREE.SphereGeometry(e.r * 1.6, 48, 16, 0, 7, 0, Math.PI / 2).scale(1.35, .85, .62).translate(e.x, e.y, e.z), mats[e.mat]);
  for (const e of X('gable')) for (const s of [-1, 1]) { const q = mesh(new THREE.BoxGeometry(e.w * .66, 2.2, e.d), mats.marble); q.position.set(e.x + s * e.w * .24, e.y + 2.6, e.z); q.rotation.z = -s * .62; }
  for (const e of X('laver')) { // basin with twelve spouts
    const bowl = mesh(new THREE.LatheGeometry([[0, 0], [1.7, 0], [1.5, .4], [.5, .8], [.45, 1.9], [1.9, 2.6], [2.1, 3.9], [2.25, 4], [1.9, 3.95], [1.7, 2.9], [0, 2.7]].map(a => new THREE.Vector2(...a)), 32).translate(e.x, e.y, e.z), mats.bronze);
    const spouts = inst(new THREE.CylinderGeometry(.07, .1, .7, 8).rotateZ(1.24).translate(2.3, 2.75, 0), mats.bronze, Array.from({ length: 12 }, (_, i) => i), (d, i) => { at(d, e); d.rotation.y = (i + .5) * Math.PI / 6; }); plan.kiyor = { at: e, parts: [bowl, spouts], muchni: !!plan.spots.muchni }; // src/packs/kiyor opens the spouts, and raises and lowers it
  }
  { // the vessels of the Heichal
    const box = (w, h, d, x, y, z, m = mats.gold) => mesh(new THREE.BoxGeometry(w, h, d).translate(x, y, z), m), lat = (p, x, y, z, n = 20) => mesh(new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), n).translate(x, y, z), mats.gold), bread = new THREE.MeshStandardMaterial({ color: '#b9803f', roughness: .85 });
    for (const e of X('shulchan')) { box(2, .14, 1, e.x, e.y + 1.43, e.z); for (const a of [-.9, .9]) for (const b of [-.4, .4]) box(.12, 1.36, .12, e.x + a, e.y + .68, e.z + b); box(2.1, .16, .06, e.x, e.y + 1.2, e.z + .5); box(2.1, .16, .06, e.x, e.y + 1.2, e.z - .5);
      for (const s of [-.5, .5]) { for (let i = 0; i < 6; i++) { box(.8, .07, .94, e.x + s, e.y + 1.55 + i * .3, e.z, bread); for (const d of [-.45, .45]) box(.8, .24, .06, e.x + s, e.y + 1.67 + i * .3, e.z + d, bread); } for (const d of [-.62, .62]) box(.1, 3.3, .1, e.x + s, e.y + 1.65, e.z + d); } lat([[0, 0], [.13, 0], [.16, .2], [.12, .2], [.1, .04], [0, .04]], e.x, e.y + 3.4, e.z); }
    for (const e of X('menorah')) { lat([[0, 0], [.55, 0], [.5, .1], [.16, .3], [.07, .5], [.07, .9], [.14, .96], [.07, 1.02], [.07, 1.3], [.14, 1.36], [.07, 1.42], [.07, 1.65], [.14, 1.71], [.07, 1.77], [.06, 2.2], [.12, 2.3], [.06, 2.4], [.06, 2.9]], e.x, e.y, e.z);
      const arm = (z0, y0, z1, y1) => { const l = Math.hypot(z1 - z0, y1 - y0), g = new THREE.CylinderGeometry(.055, .055, l, 10); g.rotateX(Math.atan2(z1 - z0, y1 - y0)); mesh(g.translate(e.x, e.y + (y0 + y1) / 2, e.z + (z0 + z1) / 2), mats.gold); };
      for (let i = 1; i <= 3; i++) for (const s of [-1, 1]) { const z = s * i * .42, y = [0, 1.71, 1.36, .99][i]; arm(0, y, z, 2.72); arm(z, 2.7, z, 2.9); for (const f of [.35, .7]) mesh(new THREE.SphereGeometry(.09, 12, 8).translate(e.x, e.y + y + (2.72 - y) * f, e.z + z * f), mats.gold); } // straight branches, as the Rambam drew them
      for (let i = -3; i <= 3; i++) lat([[0, 0], [.08, .01], [.15, .08], [.16, .13], [.12, .12], [0, .06]], e.x, e.y + 2.88, e.z + i * .42, 14); }
    for (const e of X('goldaltar')) { box(1, 1.7, 1, e.x, e.y + .85, e.z); box(1.16, .1, 1.16, e.x, e.y + 1.66, e.z); box(1.1, .1, 1.1, e.x, e.y + .06, e.z); for (const a of [-.42, .42]) for (const b of [-.42, .42]) box(.16, .28, .16, e.x + a, e.y + 1.86, e.z + b); box(.7, .05, .7, e.x, e.y + 1.72, e.z, new THREE.MeshStandardMaterial({ color: '#3a332c', roughness: 1 })); }
    root.userData.drapes = X('drape').map(e => ({ ...e, half: [-1, 1].map(s => { const g = new THREE.PlaneGeometry(e.w / 2, e.h, 24, 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { p.setZ(i, Math.sin(p.getX(i) * 5) * .16); u.setXY(i, p.getX(i) / 10, p.getY(i) / 10); } g.computeVertexNormals(); g.rotateY(Math.PI / 2).translate(0, e.h / 2, 0); const m = mats.paroches.clone(); m.side = THREE.DoubleSide; const q = mesh(g, m); q.position.set(e.x, e.y, e.z + s * e.w / 4); q.userData.s = s; return q; }), k: 0 }));
    for (const e of X('drape')) box(.3, .35, e.w, e.x, e.y + e.h, e.z);
  }
  for (const e of X('vine')) { // a frame of poles, a winding stem, leaves and clusters
    const pts = [], W = 7.6, H = 24; for (let i = 0; i <= 90; i++) { const t = i / 90 * (2 * H + 2 * W); let y, z; if (t < H) { y = t; z = -W; } else if (t < H + 2 * W) { y = H; z = -W + t - H; } else { y = H - (t - H - 2 * W); z = W; } pts.push(new THREE.Vector3(e.x + Math.sin(i * .9) * .3, e.y + y + Math.cos(i * 1.1) * .45, e.z + z + Math.sin(i * 1.3) * .45)); }
    const c = new THREE.CatmullRomCurve3(pts); mesh(new THREE.TubeGeometry(c, 260, .2, 6), mats.gold);
    const leaf = new THREE.SphereGeometry(.5, 7, 5).scale(.18, 1, .85), berry = new THREE.IcosahedronGeometry(.2, 1);
    let k = 3; const r = () => (k = (k * 16807) % 2147483647) / 2147483647;
    inst(leaf, mats.gold, Array.from({ length: 240 }, (_, i) => c.getPoint(i / 240)), (d, p) => { d.position.copy(p); d.position.x += r() * .5; d.position.y += (r() - .5) * 1.8; d.position.z += (r() - .5) * 1.9; d.rotation.set(r() * 6, r() - .5, r() - .5); d.scale.setScalar(.6 + r() * .8); });
    inst(berry, mats.gold, Array.from({ length: 30 }, (_, i) => c.getPoint((i + .5) / 30)).flatMap(p => { const z = p.z + (r() - .5) * 2; return Array.from({ length: 14 }, (_, j) => { const row = Math.floor(j / 4); return new THREE.Vector3(p.x + .4 + r() * .2, p.y - .6 - row * .3, z + (j % 4 - 1.5) * .27 * (1 - row * .22)); }); }), (d, p) => d.position.copy(p));
  }
  inst(new THREE.BoxGeometry(1, 1, 1), mats.lime, X('tooth'), (d, e) => { at(d, e); d.scale.set(e.w, .55, e.d); });
  for (const l of plan.labels) { // carved name plates
    const c = document.createElement('canvas'); c.width = 768; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 768, 128); g.strokeStyle = '#8d7a5a'; g.lineWidth = 8; g.strokeRect(10, 10, 748, 108); g.fillStyle = '#4a3a26'; g.font = '700 70px "Frank Ruhl Libre", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T(l.t), 384, 68, 710);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const q = mesh(new THREE.PlaneGeometry(14, 2.4), new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), { cast: false }); q.position.set(l.x, l.y, l.z); if (l.side < 0) q.rotation.y = Math.PI;
  }
  return root;
}
