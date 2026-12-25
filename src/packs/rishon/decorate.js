// The copper vessels that Chiram cast, and the bare gold tables: shapes that a Plan has no word for.
// Sizes are from Melachim I 7:15-39. The look of the oxen, the wheels and the capitals is a drawing; see NOTES.md.
export function decorate(THREE, mats, plan) {
  const root = new THREE.Group(), R = plan.rishon, bronze = mats.bronze, gold = mats.gold;
  const V = a => a.map(q => new THREE.Vector2(q[0], q[1])), lathe = (pts, n = 32) => new THREE.LatheGeometry(V(pts), n);
  const merge = list => { // several shapes into one, so that many copies cost one draw call
    const pos = [], nor = [], uv = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
  const add = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; root.add(q); return q; };
  const many = (g, m, list, set) => { const q = new THREE.InstancedMesh(g, m, list.length), d = new THREE.Object3D(); list.forEach((e, i) => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); set(d, e, i); d.updateMatrix(); q.setMatrixAt(i, d.matrix); }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; root.add(q); return q; };
  const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), cyl = (r0, r1, h, x, y, z, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n).translate(x, y, z), ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z);

  // ---- The Yam: ten amos across and five high, on twelve oxen, three facing each way with their backs inward (7:23-26) ----
  { const { x, y, z } = R.yam, back = 2.75;
    const ox = merge([ball(1, 0, 1.95, -.1, .72, .78, 1.75), ball(.62, 0, 2.2, 1.55, .8, .9, 1), ball(.5, 0, 2.45, 2.35, .78, .8, 1.15), box(.5, .42, .5, 0, 2.3, 2.9),
      ...[-1, 1].flatMap(s => [cyl(.2, .16, 1.5, s * .42, .75, 1.05), cyl(.22, .16, 1.5, s * .42, .75, -1.25), new THREE.ConeGeometry(.11, .7, 8).rotateZ(-s * 1.0).translate(s * .62, 2.95, 2.2), ball(.16, s * .5, 2.6, 2.05, 1.5, .5, .8)])]);
    const list = []; for (let side = 0; side < 4; side++) for (const o of [-2.5, 0, 2.5]) list.push({ side, o });
    many(ox, bronze, list, (d, e) => { const a = e.side * Math.PI / 2; d.rotation.y = a; d.position.set(x + Math.sin(a) * 3.3 + Math.cos(a) * e.o, y, z + Math.cos(a) * 3.3 - Math.sin(a) * e.o); });
    // square for its lower three amos and round for its upper two (Eruvin 14b), with a rim like a cup, like a lily
    add(box(10, 3, 10, x, y + back + 1.5, z), bronze);
    add(lathe([[5, 0], [5, 1.55], [5.12, 1.8], [5.42, 2], [5.36, 2.04], [4.96, 1.8], [4.84, 1.5], [4.84, .2]], 64).translate(x, y + back + 3, z), bronze);
    const water = new THREE.Mesh(new THREE.CircleGeometry(4.84, 48).rotateX(-Math.PI / 2), mats.water || new THREE.MeshStandardMaterial({ color: '#2d5f73', roughness: .15, metalness: .2 })); water.position.set(x, y + back + 4.6, z); root.add(water);
    // two rows of knobs under the rim, cast with it (7:24). Fewer than ten to an amah are drawn.
    const knobs = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 100; i++) knobs.push({ a: (i + r / 2) / 100 * Math.PI * 2, h: 1.25 - r * .34 });
    many(new THREE.SphereGeometry(.13, 8, 6).scale(1, 1.25, 1), bronze, knobs, (d, e) => d.position.set(x + Math.cos(e.a) * 5.04, y + back + 3 + e.h, z + Math.sin(e.a) * 5.04)); }

  // ---- The ten stands, four by four and three high, on four wheels of an amah and a half, each with its basin of four amos (7:27-38) ----
  { const wheel = () => merge([new THREE.TorusGeometry(.62, .13, 8, 20), new THREE.CylinderGeometry(.16, .16, .3, 10).rotateX(Math.PI / 2), ...[0, 1, 2].map(i => new THREE.BoxGeometry(1.2, .09, .09).rotateZ(i * Math.PI / 3))]);
    const parts = [box(4, 3, 4, 0, 2.6, 0)];
    for (const s of [-1, 1]) for (const t of [-1, 1]) { parts.push(wheel().translate(s * 1.35, .75, t * 2.12)); parts.push(box(.3, 3.2, .3, s * 1.9, 2.6, t * 1.9)); }
    for (const s of [-1, 1]) { for (const yy of [1.2, 4]) { parts.push(box(4.16, .24, .12, 0, yy, s * 2.03)); parts.push(box(.12, .24, 4.16, s * 2.03, yy, 0)); } parts.push(box(2.6, 1.5, .08, 0, 2.6, s * 2.03)); parts.push(box(.08, 1.5, 2.6, s * 2.03, 2.6, 0)); parts.push(cyl(.09, .09, 4.3, s * 1.35, .75, 0, 8).rotateX(Math.PI / 2).translate(0, .75, .75)); }
    parts.push(cyl(1.5, 1.7, .5, 0, 4.35, 0, 24), cyl(.75, .75, 1, 0, 5.1, 0, 20));
    parts.push(lathe([[.75, 0], [1.5, .25], [1.9, .8], [2, 1.5], [2.08, 1.56], [1.9, 1.5], [1.8, .9], [1.4, .45], [0, .35]], 28).translate(0, 5.5, 0));
    many(merge(parts), bronze, R.mechonos, (d, e) => d.position.set(e.x, e.y, e.z));
    many(new THREE.CircleGeometry(1.86, 24).rotateX(-Math.PI / 2), mats.water || new THREE.MeshStandardMaterial({ color: '#2d5f73', roughness: .15, metalness: .2 }), R.mechonos, (d, e) => d.position.set(e.x, e.y + 6.85, e.z)); }

  // ---- The kiyor of Moshe on its base, with two spouts ----
  { const { x, y, z } = R.kiyor;
    add(lathe([[0, 0], [1.05, 0], [.95, .25], [.4, .5], [.34, 1.3], [.9, 1.7], [1.15, 2.6], [1.24, 2.66], [1.05, 2.6], [.82, 1.85], [0, 1.75]], 28).translate(x, y, z), bronze);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.06, .09, .55, 8).rotateZ(s * 1.2).translate(x + s * 1.28, y + 2.2, z), bronze); }

  // ---- Yachin and Boaz: eighteen amos high and twelve around, with a capital of five (7:15-22) ----
  { const r = 12 / (2 * Math.PI), shaft = lathe([[r + .32, 0], [r + .32, .5], [r + .05, .8], [r, 1], [r, 17.4], [r + .12, 17.6], [r + .12, 18]], 40);
    // The capital of five amos: its lower two are plain and as wide as the pillar, and its upper three stand out, with the nets around them (Rashi and Radak, 7:16).
    // Then the two rows of pomegranates, and lily work at the top.
    const cap = lathe([[r + .12, 0], [r + .12, 2], [r + .34, 2.06], [r + .78, 2.7], [r + .9, 3.4], [r + .72, 4.1], [r + .5, 4.3], [r + .62, 4.5], [r + 1.1, 4.82], [r + 1.4, 5], [r + 1.26, 5.04], [r + .8, 4.7], [0, 4.6]], 40);
    const net = []; for (let k = 0; k < 7; k++) for (let i = 0; i < 28; i++) { const y = 2.25 + k * .27; net.push({ a: (i + (k % 2) / 2) / 28 * Math.PI * 2, y, rr: r + .38 + Math.sin((y - 2) / 2.3 * Math.PI) * .56 }); }
    const pom = []; for (let row = 0; row < 2; row++) for (let i = 0; i < 100; i++) pom.push({ a: (i + row / 2) / 100 * Math.PI * 2, y: 4.14 + row * .3, rr: r + .82 - row * .2 });
    for (const c of R.pillars) { add(shaft, bronze, c.x, c.y, c.z); add(cap, bronze, c.x, c.y + 18, c.z);
      many(new THREE.TorusGeometry(.2, .035, 5, 10), bronze, net, (d, e) => { d.position.set(c.x + Math.cos(e.a) * e.rr, c.y + 18 + e.y, c.z + Math.sin(e.a) * e.rr); d.rotation.y = -e.a + Math.PI / 2; });
      many(new THREE.SphereGeometry(.13, 8, 6).scale(1, 1.2, 1), bronze, pom, (d, e) => d.position.set(c.x + Math.cos(e.a) * e.rr, c.y + 18 + e.y, c.z + Math.sin(e.a) * e.rr));
      const petals = Array.from({ length: 12 }, (_, i) => i / 12 * Math.PI * 2);
      many(new THREE.SphereGeometry(.5, 8, 6).scale(.9, 1.1, .22), bronze, petals, (d, a) => { d.position.set(c.x + Math.cos(a) * (r + 1.1), c.y + 22.75, c.z + Math.sin(a) * (r + 1.1)); d.rotation.y = -a + Math.PI / 2; d.rotation.x = 0; d.rotateX(.55); }); } }

  // ---- The Dvir: the Aron with its poles, and the two keruvim of Shlomo. All keruvim are forms with wings and no faces, on purpose ----
  if (R.dvir) { const { aron: A, y, n, s } = R.dvir, fine = new THREE.MeshStandardMaterial({ color: '#f4cf6a', roughness: .3, metalness: .75, emissive: '#6a4a10', emissiveIntensity: .22 }), two = new THREE.MeshStandardMaterial({ color: '#f4cf6a', roughness: .3, metalness: .75, emissive: '#6a4a10', emissiveIntensity: .22, side: THREE.DoubleSide });
    const top = 1.5 + .17, parts = [box(1.5, 1.5, 2.5, 0, .75, 0), box(1.58, .12, 2.58, 0, .06, 0), box(1.5, .17, 2.5, 0, 1.585, 0)];                 // 2.5 by 1.5 by 1.5, and the kapores a tefach thick (Shemos 25:10-17)
    for (const e of [-1, 1]) { parts.push(box(.05, .3, 2.66, e * .78, 1.58, 0), box(1.61, .3, .05, 0, 1.58, e * 1.305)); for (const x of [-.6, .6]) parts.push(new THREE.TorusGeometry(.1, .03, 6, 12).rotateY(Math.PI / 2).translate(x, 1.1, e * 1.3)); }
    for (const e of [-1, 1]) { parts.push(cyl(.08, .2, .8, 0, .4, 0, 12).rotateX(-e * .1).translate(0, top, e * 1.02), ball(.115, 0, top + .87, e * .92)); }  // the two keruvim of the kapores (Shemos 25:18-20)
    add(merge(parts), fine, A.x, y, A.z);
    for (const e of [-1, 1]) { add(new THREE.CylinderGeometry(.06, .06, A.poles + .8, 10).rotateZ(Math.PI / 2), fine, A.x + A.poles / 2 - .4, y + 1.1, A.z + e * 1.3);                         // the poles, drawn out until they press on the paroches
      for (const f of [-1, 1]) { const w = new THREE.Shape(); w.moveTo(0, .3); w.quadraticCurveTo(.05, 1.3, f * .9, 1.6); w.quadraticCurveTo(f * .6, 1.1, f * .3, .9); w.quadraticCurveTo(f * .15, .5, 0, .3); const g = new THREE.ShapeGeometry(w, 8).rotateY(Math.PI / 2); add(g, two, A.x + f * .16, y + top, A.z + e * 1.0); } }
    // Shlomo's keruvim: of olive wood overlaid with gold, ten amos high, each wing five amos, from wall to wall and touching in the middle (Melachim I 6:23-28). They stand on their feet and face the Heichal (Divrei Hayamim II 3:13).
    // Kept simple on purpose: an upright form that narrows to its top, with no head, face or limbs. Only the height and the wings are from the pesukim.
    const body = lathe([[.8, 0], [.8, .35], [.62, .5], [.56, 3], [.5, 6.5], [.4, 8.6], [.24, 9.7], [.1, 10], [0, 10]], 24);
    const wing = (dir) => { const w = new THREE.Shape(); w.moveTo(0, 0); w.quadraticCurveTo(1.2, 1.5, 5, 1.7); w.quadraticCurveTo(4.3, .9, 3.6, .8); w.quadraticCurveTo(3.4, .1, 2.6, .1); w.quadraticCurveTo(2.3, -.6, 1.6, -.5); w.quadraticCurveTo(1.2, -1.2, .5, -1.1); w.quadraticCurveTo(.3, -.5, 0, 0); return new THREE.ExtrudeGeometry(w, { depth: .12, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -.06).rotateY(dir > 0 ? -Math.PI / 2 : Math.PI / 2); };
    for (const e of [-1, 1]) { const z = A.z + e * 5; add(body, fine, A.x, y, z); for (const d of [-1, 1]) add(wing(d), two, A.x - .42, y + 7.9, z); } }

  // ---- Shlomo's tables when no bread is set on them ----
  if (R.tables.length) many(merge([box(2, .14, 1, 0, 1.43, 0), box(2.1, .16, .06, 0, 1.2, .5), box(2.1, .16, .06, 0, 1.2, -.5), ...[-.9, .9].flatMap(a => [-.4, .4].map(b => box(.12, 1.36, .12, a, .68, b)))]), gold, R.tables, (d, e) => d.position.set(e.x, e.y, e.z));
  return root;
}
