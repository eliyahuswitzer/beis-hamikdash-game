// What the Plan has no word for: cloth, pillars, planks that narrow, the covers, the aron, the kiyor, the fire and the camp.
// Nothing here is walked on or bumped into. That comes from layout.js, which shares its numbers through plan.measures.
import { makeFire } from '../../engine/fire.js';
let live = null; // what tick() moves
export const look = { frame: false, veil: true }; // a game sets this to lift the covers for a moment and show the planks and their bars

export function decorate(THREE, mats, plan) {
  look.frame = false; look.veil = true;
  const m = plan.measures, g = new THREE.Group(), { X0, X1, Z0, Z1, MID, hang, ox0, ox1, oz0, oz1, wall, veil, ax, aw, atop } = m;
  const plain = (color, rough = .9, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const M = (n, color, rough, metal) => mats[n] || (mats[n] = plain(color, rough, metal));
  let covers = null, bars = null, blaze = null;
  const two = q => { const c = q.clone(); c.side = THREE.DoubleSide; c.shadowSide = THREE.DoubleSide; return c; }, group = (make, on = true) => { const n = g.children.length, q = new THREE.Group(); make(); for (const c of g.children.splice(n)) q.add(c); q.visible = on; g.add(q); return q; };
  const linen = two(M('mishkan-linen', '#f3eee0', .95)), goat = two(M('mishkan-goat', '#6a5139', 1)), ram = M('mishkan-ram', '#8c2b20', .85), tachash = M('mishkan-tachash', '#5f6f86', .7),
    wood = M('mishkan-wood', '#a9743f', .8), weave = two(mats.paroches), gold = mats.gold, silver = mats.silver, copper = mats.bronze, plank = mats.goldwall; goat.vertexColors = true;
  const add = (geo, mat, o = {}) => { const q = new THREE.Mesh(geo, mat); q.castShadow = o.cast !== false; q.receiveShadow = true; (o.to || g).add(q); return q; };
  const many = (geo, mat, list, set) => { if (!list.length) return; const q = new THREE.InstancedMesh(geo, mat, list.length), d = new THREE.Object3D(); list.forEach((e, i) => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); set(d, e, i); d.updateMatrix(); q.setMatrixAt(i, d.matrix); }); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const at = (d, e) => d.position.set(e.x, e.y || 0, e.z);
  const cyl = (r, h, n = 12, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n).translate(0, h / 2, 0), box = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);

  // Cloth hanging from (ax, az) to (bx, bz), with folds that are deeper toward the bottom. It starts at its first end, so it can be drawn aside.
  const cloth = (ax, az, bx, bz, y0, y1, mat, o = {}) => {
    const len = Math.hypot(bx - ax, bz - az), h = y1 - y0, geo = new THREE.PlaneGeometry(len, h, Math.max(2, Math.round(len * 2.5)), 3).translate(len / 2, h / 2, 0), p = geo.attributes.position, u = geo.attributes.uv, size = o.size || 10;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * (o.wave || 2.1) + (o.shift || 0)) * (o.deep ?? .13) * (1.15 - .6 * y / h)); u.setXY(i, x / size, y / size); }
    geo.computeVertexNormals(); const q = add(geo, mat, o); q.position.set(ax, y0, az); q.rotation.y = -Math.atan2(bz - az, bx - ax); return q;
  };
  // A flat sheet between four corners, cut small enough to lie softly.
  const sheet = (a, b, c, d, mat, o = {}) => {
    const nu = o.nu || 12, nv = o.nv || 4, P = [], U = [], I = [], C = [], v = (s, t) => [0, 1, 2].map(k => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t), size = o.size || 6;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = v(i / nu, j / nv), w = (o.soft ?? .05) * (.25 + Math.abs(Math.sin(i * 1.7 + j * 2.3))) * (.35 + .65 * Math.sin(Math.PI * j / nv)); P.push(q[0] + (o.n?.[0] || 0) * w, q[1] + (o.n?.[1] || 0) * w, q[2] + (o.n?.[2] || 0) * w); { const s = .62 + .5 * Math.abs(Math.sin(i * 1.7 + j * 2.3)) + .1 * Math.sin(i * 12.9 + j * 78.2); C.push(s, s * .97, s * .93); } U.push(i / nu * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / size, j / nv * Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) / size); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals(); return add(geo, mat, o); // the shade follows the folds, on cloth whose material reads it
  };

  // ---- The courtyard: pillars with copper sockets, silver bands and hooks, and the linen hangings ----
  { const out = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }, P = plan.pillars;
    many(cyl(.2, hang, 10, .17), wood, P, at); many(box(.9, .45, .9), copper, P, at);
    many(cyl(.24, .3, 10), silver, P, (d, e) => d.position.set(e.x, hang - .3, e.z)); many(cyl(.215, .12, 10), silver, P, (d, e) => d.position.set(e.x, hang - 1.1, e.z));
    many(new THREE.TorusGeometry(.09, .025, 5, 10, 4.4).rotateY(Math.PI / 2), silver, P, (d, e) => { const [x, z] = out[e.side]; d.position.set(e.x + x * .25, hang - .55, e.z + z * .25); d.rotation.y = Math.atan2(-z, x); });
    many(box(.1, 1, .5), wood, P.filter(e => !e.gate), (d, e) => { const [x, z] = out[e.side]; d.position.set(e.x + x * .3, hang - 1.05, e.z + z * .3); d.rotation.y = z ? Math.PI / 2 : 0; }); // the rods that the hangings are wound on
    const o = .34, k = { deep: .1, wave: 2.5, size: 5 }, first = g.children.length, g0 = MID - m.gate / 2, g1 = MID + m.gate / 2, top = hang - .08;
    cloth(X0 - o, Z0 - o, X1 + o, Z0 - o, 0, top, linen, k); cloth(X0 - o, Z1 + o, X1 + o, Z1 + o, 0, top, linen, { ...k, shift: 1 }); cloth(X0 - o, Z0 - o, X0 - o, Z1 + o, 0, top, linen, { ...k, shift: 2 });
    cloth(X1 + o, Z0 - o, X1 + o, g0, 0, top, linen, k); cloth(X1 + o, g1, X1 + o, Z1 + o, 0, top, linen, { ...k, shift: 3 });
    for (const q of g.children.slice(first)) q.userData.hanging = true; // src/packs/scenery puts linen that moves in their place
    // Cords and copper pegs outside each pillar. Their number and length are a guess.
    const reach = Math.min(5, hang * .45), cord = new THREE.CylinderGeometry(.025, .025, 1, 5).translate(0, .5, 0), L = Math.hypot(reach, hang - .4);
    const upY = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
    many(cord, wood, P, (d, e) => { const [x, z] = out[e.side]; d.position.set(e.x + x * (reach + .3), 0, e.z + z * (reach + .3)); d.scale.y = L; d.quaternion.setFromUnitVectors(upY, dir.set(-x * reach, hang - .4, -z * reach).normalize()); });
    many(cyl(.06, .5, 6, .02), copper, P, (d, e) => { const [x, z] = out[e.side]; d.position.set(e.x + x * (reach + .3), -.12, e.z + z * (reach + .3)); });
  }

  // ---- Screens: two halves each, drawn aside when somebody comes near ----
  const screens = plan.screens.map(s => ({ ...s, k: 0, half: [-1, 1].map(e => cloth(s.x, s.z + e * s.w / 2, s.x, s.z, 0, s.h - .1, weave, { deep: .16, wave: 2.6, shift: e })) }));
  const [v0, v1] = m.posts.veil.slice(1, 3), hung = [cloth(veil, oz0, veil, v0, 0, wall - .05, weave, { deep: .14, wave: 2.4 }), cloth(veil, v1, veil, oz1, 0, wall - .05, weave, { deep: .14, wave: 2.4, shift: 1 })];
  const part = cloth(veil, v0, veil, v1, 0, wall - .05, weave, { deep: .14, wave: 2.4, shift: 2 }); // the middle of the paroches, which gives way to whoever pushes past it
                                    // the paroches

  // ---- The Ohel Moed ----
  { // A plank: 1.5 wide and 10 high, an amah thick at the foot. `top` is its thickness at the head. Local x runs along the wall and z points outward.
    const W = 1.47, y0 = 1, tb = m.t(y0), tt = m.t(wall), c = [[0, y0, 0], [W, y0, 0], [W, wall, 0], [0, wall, 0], [0, y0, tb], [W, y0, tb], [W, wall, tt], [0, wall, tt]], P = [], U = [];
    for (const [f, ua, va] of [[[1, 0, 3, 2], 0, 1], [[4, 5, 6, 7], 0, 1], [[0, 4, 7, 3], 2, 1], [[5, 1, 2, 6], 2, 1], [[3, 7, 6, 2], 0, 2], [[0, 1, 5, 4], 0, 2]]) for (const i of [0, 1, 2, 0, 2, 3]) { const q = c[f[i]]; P.push(...q); U.push(q[ua] / 5, q[va] / 5); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.computeVertexNormals();
    const rows = [...Array.from({ length: 20 }, (_, i) => ({ x: ox1 - i * 1.5, z: oz0, r: Math.PI })), ...Array.from({ length: 20 }, (_, i) => ({ x: ox0 + i * 1.5, z: oz1, r: 0 })), ...Array.from({ length: 8 }, (_, i) => ({ x: ox0, z: oz0 - 1 + i * 1.5, r: -Math.PI / 2 }))];
    const set = (d, e) => { at(d, e); d.rotation.y = e.r; }; many(geo, plank, rows, set);
    many(new THREE.BoxGeometry(.7, 1, 1.03).translate(.36, .5, .5), silver, rows.flatMap(e => [e, { ...e, far: 1 }]), (d, e) => { set(d, e); d.translateX(e.far ? .75 : 0); }); // two sockets under each plank
    const door = m.posts.door.map(z => ({ x: ox1 + .45, z })), posts = m.posts.veil.map(z => ({ x: veil - .32, z }));
    many(cyl(.2, wall, 12), gold, [...door, ...posts], at); many(box(.62, .5, .62), copper, door, at); many(box(.6, .5, .6), silver, posts, at);
    many(cyl(.26, .3, 12), gold, [...door, ...posts], (d, e) => d.position.set(e.x, wall - .3, e.z));
    bars = group(() => { // the bars, which the covers hide: two halves above and below, in gold rings. The middle bar runs inside the planks
      const bar = (len) => new THREE.CylinderGeometry(.1, .1, len, 8).rotateZ(Math.PI / 2).translate(len / 2, 0, 0), ring = new THREE.TorusGeometry(.17, .04, 6, 12).rotateY(Math.PI / 2);
      for (const y of [2.5, 7.5]) { const o = m.t(y) + .12;
        many(bar(14.9), gold, [{ x: ox1, z: oz0, r: Math.PI }, { x: ox1 - 15.05, z: oz0, r: Math.PI }, { x: ox0, z: oz1, r: 0 }, { x: ox0 + 15.05, z: oz1, r: 0 }], (d, e) => { set(d, e); d.translateZ(o); d.position.y = y; });
        many(bar(5.9), gold, [{ x: ox0, z: oz0 - 1, r: -Math.PI / 2 }, { x: ox0, z: oz0 + 5.05, r: -Math.PI / 2 }], (d, e) => { set(d, e); d.translateZ(o); d.position.y = y; });
        many(ring, gold, rows, (d, e) => { set(d, e); d.translateX(.75); d.translateZ(o); d.position.y = y; }); }
    }, m.bare);
  }
  if (!m.bare) covers = group(() => { // ---- The covers: goat hair over the woven curtains, and skins on the roof ----
    const Y = wall + .26, t = m.top, xw = ox0 - t, xe = ox1 + .9, zn = oz0 - t, zs = oz1 + t, slope = Math.hypot(wall, m.thick - t);
    const side = (30 - (10 + 2 * t)) / 2, back = 44 - 2 - (30 + t), fall = (len) => { const f = Math.min(1, len / slope), y = wall * (1 - f); return { y, o: m.t(y) + .16 }; }, a = fall(side), b = fall(back);
    sheet([xw, Y, zn], [xe, Y, zn], [xe, Y, zs], [xw, Y, zs], goat, { nu: 24, nv: 8, n: [0, 1, 0], soft: .04 });
    sheet([xw, Y, zn], [xe, Y, zn], [xe, a.y, oz0 - a.o], [ox0 - a.o, a.y, oz0 - a.o], goat, { nu: 40, nv: 6, n: [0, 0, -1], soft: .09 });
    sheet([xe, Y, zs], [xw, Y, zs], [ox0 - a.o, a.y, oz1 + a.o], [xe, a.y, oz1 + a.o], goat, { nu: 40, nv: 6, n: [0, 0, 1], soft: .09 });
    sheet([xw, Y, zs], [xw, Y, zn], [ox0 - b.o, b.y, oz0 - b.o], [ox0 - b.o, b.y, oz1 + b.o], goat, { nu: 16, nv: 6, n: [-1, 0, 0], soft: .09 });
    if (back > slope) sheet([ox0 - b.o, .05, oz0 - b.o], [ox0 - b.o, .05, oz1 + b.o], [ox0 - b.o - (back - slope), .04, oz1 + b.o], [ox0 - b.o - (back - slope), .04, oz0 - b.o], goat, { nu: 14, nv: 2, n: [0, 1, 0], soft: .03 }); // what trails on the ground behind
    sheet([xe, Y, zn], [xe, Y, zs], [xe + .04, Y - 2, zs], [xe + .04, Y - 2, zn], goat, { nu: 12, nv: 3, n: [1, 0, 0], soft: .05 });    // half of the sixth curtain, folded over the front
    if (m.taper) for (const e of [-1, 1]) { const z = e < 0 ? oz0 - 1.1 : oz1 + 1.1, zi = e < 0 ? zn : zs, x0 = ox0 - b.o, x1 = ox0 + .05, k = { nu: 2, nv: 4, soft: 0 }; // the end of the western wall stands out past the leaning side wall, so the cloth wraps it. How the corner was closed is a guess
      sheet([x0, 0, z], [x1, 0, z], [x1, Y, z], [xw, Y, z], goat, k); sheet([x1, 0, z], [x1, 0, zi], [x1, Y, zi], [x1, Y, z], goat, k); sheet([xw, Y, z], [x1, Y, z], [x1, Y, zi], [xw, Y, zi], goat, k); sheet([x0, 0, z], [x0, 0, e < 0 ? oz0 - b.o : oz1 + b.o], [xw, Y, zi], [xw, Y, z], goat, k); }
    const r0 = [ox0, Y + .06, oz0], r1 = [ox1, Y + .06, oz0], r2 = [ox1, Y + .06, oz1], r3 = [ox0, Y + .06, oz1], up = q => [q[0], q[1] + .06, q[2]], midN = [(ox0 + ox1) / 2, Y + .06, oz0], midS = [(ox0 + ox1) / 2, Y + .06, oz1], k = { nu: 20, nv: 6, n: [0, 1, 0], soft: .03, size: 4 };
    if (m.half) { sheet(midN, r1, r2, midS, ram, k); sheet(r0, midN, midS, r3, tachash, k); }         // one cover, half of each. Which half is which is a guess
    else { sheet(r0, r1, r2, r3, ram, k); sheet(up(r0), up(r1), up(r2), up(r3), tachash, k); }        // rams' skins, and tachash above them
    many(new THREE.SphereGeometry(.05, 8, 6), gold, Array.from({ length: 50 }, (_, i) => ({ x: veil, y: wall - .03, z: MID + (i - 24.5) * .56 })).filter(e => e.z > oz0 && e.z < oz1), at); // the gold clasps, above the paroches. Fifty run along the 28 amos of the curtain, so about eighteen are over the inside
  });

  // ---- The aron, behind the paroches: Shemos 25:10-22. The keruvim are forms with wings and no faces, on purpose ----
  { const A = plan.aron, y = 1.5, top = y + .17, q = new THREE.Group(); q.position.set(A.x, 0, A.z); g.add(q);
    const fine = new THREE.MeshStandardMaterial({ color: '#f4cf6a', roughness: .3, metalness: .75, emissive: '#6a4a10', emissiveIntensity: .22 }), put = (geo, mat = fine) => add(geo, mat, { to: q });
    put(new THREE.BoxGeometry(1.5, 1.5, 2.5).translate(0, .75, 0)); put(new THREE.BoxGeometry(1.58, .12, 2.58).translate(0, .06, 0)); put(new THREE.BoxGeometry(1.5, .17, 2.5).translate(0, y + .085, 0));                                  // the box, and the kapores, a tefach thick
    for (const e of [-1, 1]) { put(new THREE.BoxGeometry(.05, .3, 2.66).translate(e * .78, y + .08, 0)); put(new THREE.BoxGeometry(1.61, .3, .05).translate(0, y + .08, e * 1.305)); } // the zer, a rim of gold that rises a little above the kapores (Rashi, Shemos 25:11)
    for (const z of [-1.3, 1.3]) { put(new THREE.CylinderGeometry(.06, .06, 8.2, 10).rotateZ(Math.PI / 2).translate(1.1, 1.1, z)); for (const x of [-.6, .6]) put(new THREE.TorusGeometry(.1, .03, 6, 12).rotateY(Math.PI / 2).translate(x, 1.1, z)); } // poles that reach the paroches
    for (const s of [-1, 1]) { // one keruv at each end of the kapores, facing the other, with wings spread upward over it to ten tefachim (Shemos 25:18-20, Sukkah 5b)
      put(new THREE.CylinderGeometry(.08, .2, .8, 12).translate(0, .4, 0).rotateX(-s * .1).translate(0, top, s * 1.02)); put(new THREE.SphereGeometry(.115, 14, 10).translate(0, top + .87, s * .92));
      for (const e of [-1, 1]) { const w = new THREE.Shape(); w.moveTo(-.06, .3); w.quadraticCurveTo(-.05, 1.45, .95, 1.64); w.quadraticCurveTo(.8, 1.3, .68, 1.27); w.quadraticCurveTo(.62, 1.02, .47, 1.02); w.quadraticCurveTo(.42, .76, .27, .78); w.quadraticCurveTo(.22, .5, .1, .52); w.quadraticCurveTo(.06, .36, -.06, .3);
        const geo = new THREE.ExtrudeGeometry(w, { depth: .03, bevelEnabled: false, curveSegments: 10 }).rotateY(Math.PI / 2 * s), at = geo.attributes.position; for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) + e * (.17 + .3 * Math.abs(at.getZ(i)))); geo.computeVertexNormals(); put(geo.translate(0, top, s * 1.0), two(fine)); } }
    for (const b of plan.before || []) { const o = new THREE.Group(); o.position.set(b.x, 0, b.z); g.add(o);
      if (b.kind === 'jar') { const clay = plain('#b58a5c', .9); add(new THREE.LatheGeometry([[0, 0], [.16, 0], [.25, .2], [.25, .36], [.13, .52], [.11, .6], [.15, .64]].map(v => new THREE.Vector2(v[0], v[1])), 18), two(clay), { to: o }); add(new THREE.CylinderGeometry(.16, .16, .04, 16).translate(0, .66, 0), clay, { to: o }); } // the jar of mahn, of earthenware (Shemos 16:33, Rashi)
      else { const bark = plain('#8a6a45', .85), leaf = plain('#5d7d3a', .8), bloom = plain('#f6efe6', .6); add(new THREE.CylinderGeometry(.035, .045, 2.2, 8).rotateZ(Math.PI / 2).translate(0, .06, 0), bark, { to: o }); // the staff of Aharon, with its blossoms and almonds (Bamidbar 17:23-25)
        for (let i = 0; i < 5; i++) { const x = -1.05 + i * .13, z = (i % 2 - .5) * .12; add(new THREE.SphereGeometry(.045, 8, 6).scale(1, .7, 1).translate(x, .13, z), i % 2 ? bloom : leaf, { to: o }); } for (const x of [-.98, -.72]) add(new THREE.SphereGeometry(.04, 8, 6).scale(1.5, .8, .9).translate(x, .12, -.1), plain('#b58f5e', .7), { to: o }); } }
  }

  // ---- The Mizbeach: the michbar below the karkov, rings and poles, and its fire ----
  { const net = two(M('mishkan-net', '#c57a3a', .5, .8)); if (mats.lattice?.map) { net.map = mats.lattice.map; net.alphaTest = .4; }
    const a0 = ax - aw - .07, a1 = ax + aw + .07, n0 = MID - aw - .07, n1 = MID + aw + .07, [y0, y1] = m.net, uv = { size: .55, soft: 0, nu: 1, nv: 1 };
    sheet([a0, y0, n0], [a1, y0, n0], [a1, y1, n0], [a0, y1, n0], net, uv); sheet([a0, y0, n1], [a1, y0, n1], [a1, y1, n1], [a0, y1, n1], net, uv); sheet([a0, y0, n0], [a0, y0, n1], [a0, y1, n1], [a0, y1, n0], net, uv); sheet([a1, y0, n0], [a1, y0, n1], [a1, y1, n1], [a1, y1, n0], net, uv);
    const mid = (y0 + y1) / 2, corners = [a0 - .2, a1 + .2].flatMap(x => [n0 + .3, n1 - .3].map(z => ({ x, y: mid, z })));
    many(new THREE.TorusGeometry(.2, .05, 6, 12), copper, corners, at); for (const x of [a0 - .2, a1 + .2]) add(new THREE.CylinderGeometry(.09, .09, 2 * aw + 5, 10).rotateX(Math.PI / 2).translate(x, mid, MID), copper); // the poles are put on the east and west, clear of the ramp: a guess
    // The fire is the game's own, made small: its big pile is left far under the ground, and the small one sits on the place of the fire
    const h = plan.hearth, k = Math.min(1, Math.max(.45, h.r / 1.7)); blaze = makeFire({ x: 0, y: -400, z: 0 }, [{ x: 0, y: 0, z: 0 }]); blaze.group.scale.setScalar(k); blaze.group.position.set(h.x, h.y, h.z); g.add(blaze.group);
  }

  // ---- The kiyor and its base, with two spouts, as the kiyor had before Ben Katin (Yoma 37a). Its shape is a guess ----
  { const k = m.kiyor, L = pts => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 28).translate(k.x, 0, k.z);
    add(L([[0, 0], [.95, 0], [.9, .25], [.5, .5], [.32, .8], [.3, 1.3], [.42, 1.45], [0, 1.45]]), copper); add(L([[0, 1.45], [.35, 1.45], [.8, 1.75], [1, 2.3], [1.02, 2.9], [.94, 2.9], [.9, 2.35], [.7, 1.9], [0, 1.75]]), copper);
    add(new THREE.CircleGeometry(.9, 24).rotateX(-Math.PI / 2).translate(k.x, 2.75, k.z), mats.water || plain('#3f727c', .05), { cast: false });
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.04, .06, .5, 8).rotateX(s * 1.2).translate(k.x, 2.05, k.z + s * 1.05), copper); }

  // ---- The cloud over the Ohel Moed by day (Bamidbar 9:15-16), kept soft and plain ----
  { const c = new THREE.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 128; const q = cv.getContext('2d'), gr = q.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
    const mat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: .13, depthWrite: false, fog: false }); let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) { const k = i / 70, y = 22 + k * 150 + r() * 8, wide = 16 + k * 46 + r() * 14, p = new THREE.Sprite(mat); p.scale.set(wide, wide * (.55 + r() * .25), 1); p.position.set(-66 + (r() - .5) * (10 + k * 26) + k * 14, y, MID + (r() - .5) * (10 + k * 26)); p.userData.a = r() * 6; p.renderOrder = 5; c.add(p); }
    g.add(c); g.userData.cloud = c; }

  live = { g, screens, t: 0, covers, bars, bare: m.bare, blaze, part: { q: part, k: 0, x: veil, z0: v0, z1: v1 }, hung: [...hung, part] };
  return g;
}

export function tick(dt, w) {
  if (!live?.g.parent) return; const me = w.me, on = w.live !== false; live.t += dt;
  { const v = live.part, open = on && me && Math.abs(me.x - v.x) < 1.5 && me.z > v.z0 && me.z < v.z1 ? 1 : 0; v.k += (open - v.k) * Math.min(1, dt * 6); v.q.scale.x = 1 - .7 * v.k; } // the paroches is pushed aside only while someone is passing it
  for (const q of live.hung) q.visible = look.veil; // a game takes the paroches down to cover the aron
  if (live.covers) live.covers.visible = !look.frame; if (live.bars) live.bars.visible = live.bare || look.frame;
  for (const s of live.screens) { const open = on && me && Math.abs(me.x - s.x) < 9 && Math.abs(me.z - s.z) < s.w / 2 + 3 ? 1 : 0; s.k += (open - s.k) * Math.min(1, dt * 3.5); for (const h of s.half) h.scale.x = 1 - .76 * s.k; }
  if (w.calm) return;
  live.blaze?.update(live.t);
  for (const q of live.g.userData.cloud?.children || []) q.position.x += Math.sin(live.t * .12 + q.userData.a) * dt * .25;
}

// Sand, low dunes far off, the tents of the Leviim around the Mishkan, and the four camps of Yisrael 2000 amos away (Rashi, Bamidbar 2:2). All of it is scenery.
export function land(THREE, mats, plan) {
  const g = new THREE.Group(), cx = -50, cz = 25; let s = 17; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const height = (x, z) => { const d = Math.hypot(x - cx, z - cz), out = Math.min(1, Math.max(0, (d - 330) / 500)), far = Math.min(1, Math.max(0, (d - 2400) / 900)); return -.03 + out * (7 * Math.sin(x * .006 + 1) * Math.cos(z * .0052) + 3 * Math.sin(x * .017 + z * .013)) + far * far * (240 + 120 * Math.sin(x * .0016) * Math.cos(z * .0021 + 2)); };
  const geo = new THREE.PlaneGeometry(9000, 9000, 180, 180).rotateX(-Math.PI / 2), p = geo.attributes.position, col = [], a = new THREE.Color('#dcc494'), b = new THREE.Color('#c8a877'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, height(x, z), z); c.copy(a).lerp(b, .5 + .5 * Math.sin(x * .011) * Math.cos(z * .014) * r()); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const sand = (mats['mishkan-sand'] || new THREE.MeshStandardMaterial({ roughness: 1 })).clone(); sand.vertexColors = true; sand.color?.set('#ffffff'); const ground = new THREE.Mesh(geo, sand); ground.receiveShadow = true; g.add(ground);
  // A tent: a ridge on two poles with sloping sides, open toward its camp's middle.
  const P = [], I = [], w = 3.2, l = 4.5, h = 3.4, v = [[-w, 0, -l], [w, 0, -l], [0, h, -l * .8], [-w, 0, l], [w, 0, l], [0, h, l * .8]];
  for (const f of [[0, 3, 5, 2], [4, 1, 2, 5]]) { const k = P.length / 3; for (const i of f) P.push(...v[i]); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } { const k = P.length / 3; for (const i of [1, 0, 2]) P.push(...v[i]); I.push(k, k + 1, k + 2); }
  const tent = new THREE.BufferGeometry(); tent.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tent.setIndex(I); tent.computeVertexNormals();
  const list = [], clear = (x, z) => x < plan.bounds.x0 - 8 || x > plan.bounds.x1 + 8 || z < plan.bounds.z0 - 8 || z > plan.bounds.z1 + 8;
  for (let i = 0; i < 2600 && list.length < 230; i++) { const q = r() * 6.283, d = 150 + r() * 210, x = cx + Math.cos(q) * d * 1.25, z = cz + Math.sin(q) * d; if (clear(x, z) && list.every(e => (e.x - x) ** 2 + (e.z - z) ** 2 > 190)) list.push({ x, z, turn: Math.atan2(x - cx, z - cz), k: .85 + r() * .4 }); }
  for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let i = 0; i < 420; i++) { const along = (r() - .5) * 2600, deep = 2000 + r() * 520, x = cx + dx * deep + dz * along, z = cz + dz * deep + dx * along; list.push({ x, z, turn: Math.atan2(x - cx, z - cz) + (r() - .5) * .5, k: 1.6 + r() * .9 }); }
  const cloth = new THREE.MeshStandardMaterial({ color: '#4a4038', roughness: 1, side: THREE.DoubleSide }), tents = new THREE.InstancedMesh(tent, cloth, list.length), d = new THREE.Object3D(), tone = new THREE.Color();
  list.forEach((e, i) => { d.position.set(e.x, height(e.x, e.z) - .05, e.z); d.rotation.y = e.turn; d.scale.setScalar(e.k); d.updateMatrix(); tents.setMatrixAt(i, d.matrix); tents.setColorAt(i, tone.setHSL(.07 + r() * .04, .12 + r() * .12, .5 + r() * .5)); });
  tents.castShadow = tents.receiveShadow = true; tents.frustumCulled = false; g.add(tents);
  return g;
}
