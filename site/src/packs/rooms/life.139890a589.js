import { person, animal, move, face, gesture } from '../../engine/actors.js';
// What lives in Beis HaMoked: the inside of the dome, the flames, the lambs, and the people, who sleep there at night.
// All of it is made when the player first comes near, and hidden when he is far away.
const NEAR = 62, TALL = Math.PI / 2, COATS = ['#6b5a49', '#7d6b52', '#5b6472', '#8a7a63', '#66594f', '#75604b', '#5f6a5a', '#7a6a70', '#6d5b52'];
// The elders lie on the tiers, and the young kohanim on the floor: [x, z, height, turned, age].
const BEDS = [[-8.2, -21.6, 1.8, 0, .85], [-3, -21.6, 1.8, 0, .95], [2, -21.5, 1.8, 0, .8], [-6, -19.7, .9, Math.PI, .75], [-8.4, -17.6, 0, 0, 0], [-8, -16.1, 0, .2, 0], [1.5, -17.8, 0, Math.PI, 0], [10.4, -18.4, 0, TALL, 0], [1.4, -15.9, 0, 3.3, 0]];
// Where they stand once they are up.
const UP = [[-8.6, -15, .4], [-6.4, -14.6, 1.2], [2.6, -18.1, 2.6], [-6.6, -17.4, .2], [9.8, -17.4, 3], [4.4, -18.2, 2.8]];
export const night = h => h >= 12.4 && h < 22.75 || h < -1.25;
export const life = {
  id: 'rooms-life', lift: 0, grab: null, // `grab` is what somebody holds in a scene just now, so that it isn't also seen where it lay
  start(w) { this.w = w; w.on('build', () => { this.clear(); this.worn = null; }); w.on('mission', () => { this.lift = 0; this.grab = this.gone = null; }); },
  // How far the night's mission has got, by the names of its steps. Everything below follows from it, so going back in time needs nothing more.
  past(id) { const { w } = this, d = w.def; if (!w.mission || !d?.steps) return false; const n = d.steps.findIndex(s => s.id === id); return n >= 0 && w.mission.i > n; },
  clear() { const g = this.group; if (!g) return; this.w.scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); this.group = null; },
  make(m) {
    const { w } = this, { THREE } = w, s = w.scale, g = this.group = new THREE.Group(), std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o }), add = (geo, mat, x, y, z, to = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; to.add(q); return q; }; w.scene.add(g);
    // The inside of the dome, and the ceiling around it.
    const both = o => { const q = o.clone(); q.onBeforeCompile = o.onBeforeCompile; q.customProgramCacheKey = o.customProgramCacheKey; q.side = THREE.DoubleSide; return q; }, lime = both(w.mats.lime), sq = new THREE.Shape([[-6.7, -6.7], [6.7, -6.7], [6.7, 6.7], [-6.7, 6.7]].map(q => new THREE.Vector2(...q))); sq.holes.push(new THREE.Path().absarc(0, 0, 6.4, 0, Math.PI * 2)); add(new THREE.ShapeGeometry(sq, 32).rotateX(TALL), lime, m.x, m.roof + .02, m.line); add(new THREE.SphereGeometry(6.4, 40, 14, 0, Math.PI * 2, 0, TALL).scale(1, .86, 1), lime, m.x, m.roof, m.line).castShadow = false;
    // The small lamps in the tunnel, all of them drawn at once.
    const inst = (geo, mat, up) => { const q = new THREE.InstancedMesh(geo, mat, m.lamps.length), d = new THREE.Object3D(); m.lamps.forEach((l, i) => { d.position.set(l.x, l.y + up, l.z); d.updateMatrix(); q.setMatrixAt(i, d.matrix); }); g.add(q); return q; };
    inst(new THREE.CylinderGeometry(.24, .13, .16, 12), std('#a4623c'), 0); this.flames = inst(new THREE.LatheGeometry([[0, 0], [.05, .03], [.066, .09], [.045, .19], [.016, .29], [0, .34]].map(q => new THREE.Vector2(...q)), 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, .74, .12) }), .07);
    // Six lambs at least always wait here, already checked (Mishnah Arachin 2:5).
    this.lambs = Array.from({ length: 6 }, (_, i) => { const q = animal('lamb', s, i + 2); q.position.set(m.x - 21.4 + i % 3 * 2.4, m.K, i < 3 ? -8.2 : -6.9); q.rotation.y = i * 2.3; g.add(q); return q; });
    // The golden molds of the lechem hapanim, with dough, with bread or empty, and folded garments.
    const kinds = { dough: () => mold(THREE, 'dough'), loaf: () => mold(THREE, 'loaf'), empty: () => mold(THREE) }; this.bread = PLACES.map(([id, x, y, z, turn]) => { const q = new THREE.Group(); q.position.set(m.x + x, m.K + y, z); q.rotation.y = turn; q.scale.setScalar(BREAD * s); for (const k in kinds) { const o = kinds[k](); o.name = k; q.add(o); } g.add(q); return { id, q }; });
    // The oven, of clay, with its mouth to the north. They heat it and bake inside it (Yoma 38a).
    { const clay = std('#a5694a', { roughness: 1 }), x = m.x + 20.55, y = m.K + .7, arch = new THREE.Shape(); arch.moveTo(-.72, 0); arch.lineTo(-.72, .55); arch.absarc(0, .55, .72, Math.PI, 0, true); arch.lineTo(.72, 0); add(new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, TALL).scale(1.8, 2.5, 1.75), clay, x, y, -5.35); const rim = new THREE.Shape([[-.95, 0], [-.95, .6], [-.68, 1.2], [0, 1.52], [.68, 1.2], [.95, .6], [.95, 0]].map(q => new THREE.Vector2(...q))); add(new THREE.ExtrudeGeometry(rim, { depth: .7, bevelEnabled: false }), clay, x, y, -7.08); add(new THREE.ShapeGeometry(arch, 16).rotateY(Math.PI), std('#120a07', { emissive: '#ff5a14', emissiveIntensity: .35 }), x, y + .02, -7.1).castShadow = false; }
    const linen = std('#f2ecdf'), belt = std('#7a3550'), stack = (x, y, z, r) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = r; for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(.95 - i * .08, .13, .72 - i * .06), linen, 0, .07 + i * .13, 0, q); add(new THREE.BoxGeometry(.5, .07, .3), belt, 0, .43, 0, q); g.add(q); return q; };
    // The people of the night. Each lies in his own clothes, under a cloth, with his garments beside his head.
    const cover = new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, TALL); { const q = cover.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); q.setXYZ(i, Math.sign(x) * Math.abs(x) ** .7 * 1.62, y ** .45 * (.92 - .1 * x + .05 * Math.sin(x * 11 + z * 5) + .1 * Math.exp(-((x + .3) ** 2 + z * z) * 14)), Math.sign(z) * Math.abs(z) ** .8 * (.72 + .05 * Math.sin(x * 13))); } cover.computeVertexNormals(); } // a cloth from the chest down to the feet
    this.sleepers = BEDS.map(([x, z, h, r, age], i) => { const p = person('man', 60 + i * 3, s, false, age ? { age } : { age: .12 }), u = p.userData; p.position.set(m.x + x, m.K + h, z); p.rotation.y = r; u.tilt.rotation.z = 1.5; u.tilt.position.set(1.2, .34, 0); g.add(p); u.near(8); move(p, 0, i); face(p, 'asleep', 1e9);
      const cloth = add(cover.clone(), std(COATS[i], { roughness: 1 }), 0, .02, 0, p); cloth.position.x = .1; const c = Math.cos(r), n = Math.sin(r), f = stack(m.x + x - c * 2.75 * s - n * .2, m.K + h, z + n * 2.75 * s, r); return { p, cloth, f, i }; });
    this.woke = UP.map(([x, z, r], i) => { const p = person('kohen', 40 + i * 3, s, false, i < 2 ? { age: .8 } : undefined); p.position.set(m.x + x, m.K, z); p.rotation.y = r; g.add(p); return p; });
    this.day = [['man', -5.4, -14.4, 1, .9], ['kohen', -.6, -14.3, 2.4, .6], ['kohen', 17.4, -7.2, 1.6, .3]].map(([k, x, z, r, age], i) => { const p = person(k, 90 + i * 4, s, false, { age }); p.position.set(m.x + x, m.K, z); p.rotation.y = r; g.add(p); return p; });
    // The marble slab with its ring, and the place under it.
    const b = m.bed, iron = std('#5a5f68', { metalness: .8, roughness: .4 }); add(new THREE.BoxGeometry(.86, .02, .86), std('#0d0b09'), b.x, m.K + .02, b.z); this.slab = new THREE.Group(); this.slab.position.set(b.x + .5, m.K + .03, b.z); add(new THREE.BoxGeometry(1, .12, 1), std('#efe9dc', { roughness: .4 }), -.5, .06, 0, this.slab); add(new THREE.TorusGeometry(.17, .04, 8, 20).rotateX(TALL), iron, -.75, .15, 0, this.slab); g.add(this.slab);
    this.keys = keys(THREE); this.keys.position.set(b.x, m.K + .06, b.z); this.keys.scale.setScalar(s); g.add(this.keys); this.mine = stack(b.x + 1.1, m.K, b.z - 1.3, .3);
    this.cloak = add(new THREE.BoxGeometry(1.9, .06, 1.5), std('#8b7358', { roughness: 1 }), b.x, m.K + .2, b.z);
  },
  tick(dt, w) {
    const m = w.plan?.moked, me = w.me; if (!m?.K) return; const own = w.def?.id === 'moked-night' && !!w.mission;
    // In his own clothes from the time he folds the garments until he puts them on again.
    if (own && !w.body.userData.lie) { const want = this.past('fold') && !this.past('dress') ? 'man' : 'kohen'; if ((this.worn || 'kohen') !== want) { this.worn = want; w.wear(want); } }
    { const d = w.door(m.x, -2.7); if (d) { d.d.shut = own && this.past('lock') && !this.past('open'); if ((own && this.past('open') || !own && ['rooms-telaim', 'rooms-lechem'].includes(w.def?.id) && w.mission) && !d.d.goal) d.open(-1); } }
    const near = Math.hypot(me.x - m.x, me.z + 6) < NEAR && me.x < m.x + 52; if (!near) { if (this.group) this.group.visible = false; return; } if (!this.group) this.make(m); this.group.visible = true;
    const t = this.t = (this.t || 0) + dt, still = w.calm, up = own && this.past('knock'), dark = night(w.hour ?? 3) && !up, gone = own && this.past('open'), low = me.y < m.K - 5, eye = w.cam.position;
    this.flames.visible = true; for (const q of this.lambs) { q.visible = !low; if (q.visible && !still) { const u = q.userData; u.k = 0; const a = Math.sin(t * .4 + q.position.x) ; q.rotation.y += a * dt * .06; } }
    for (const o of this.sleepers) { o.p.visible = o.f.visible = dark && !low; if (o.p.visible && !still) o.cloth.scale.y = 1 + .05 * Math.sin(t * 1.5 + o.i * 1.3); }
    const show = (list, on, how) => list.forEach((p, i) => { p.visible = on && !low; if (!p.visible) return; p.userData.near(p.position.distanceTo(eye)); move(p, 0, still ? 0 : t + i * 3, how?.[i], .5); });
    show(this.woke, up && !gone); show(this.day, !dark && !up, [null, null, 'stoop']); if (!still && !dark && !up && (this.chat = (this.chat || 2) - dt) < 0) { this.chat = 4 + Math.random() * 4; gesture(this.day[Math.random() < .5 ? 0 : 1], Math.random() < .6 ? 'talk' : 'nod'); }
    // The lambs of the chamber. The one that is being checked, or led out, is the player's own, so one less is seen in the pen.
    if (w.def?.id === 'rooms-telaim' && w.mission && this.past('call')) this.lambs[this.past('first') ? 4 : 1].visible = false;
    // What lies in the place of the lechem hapanim follows from the step, like everything else here.
    const baking = w.def?.id === 'rooms-lechem' && !!w.mission, on = id => baking && this.past(id); for (const { id, q } of this.bread) { const k = !baking ? (id[0] === 's' ? 'empty' : null) : id[0] === 's' ? (id === 's8' || id === 's9' ? null : 'loaf') : id === 'd0' ? !on('dough') && 'dough' : id === 'd1' ? !on('second') && 'dough' : id === 't0' ? on('peek') ? !on('loaf') && 'loaf' : on('set') && !on('bake') && 'dough' : id === 't1' ? on('peek') ? !on('shelf') && 'loaf' : on('pair') && !on('bake') && 'dough' : on('shelf') && 'loaf'; q.visible = !low && !!k && this.grab !== id && !(id === 't0' && this.gone?.[0]) && !(id === 't1' && this.gone?.[1]); for (const o of q.children) o.visible = o.name === k; }
    if (baking) this.day[2].visible = false;
    // The slab, the keys, and what the player put down.
    const taken = own && this.past('keys') && !this.past('back'); this.slab.rotation.z = -1.15 * Math.max(taken ? 1 : 0, this.lift); this.keys.visible = own && !taken && this.lift > .15 && !this.held; this.mine.visible = own && (this.past('fold') || !!this.folded) && !this.past('dress'); this.cloak.visible = own && (this.past('back') || !!this.spread) && !this.past('bed');
  },
};
// Where a loaf or its mold can be, from the middle of the hall: on the board of those who knead, on the table by the oven, and on the shelves.
export const BREAD = .92, PLACES = [['d0', 8.7, 1.8, -16.6, TALL], ['d1', 8.7, 1.8, -18.1, TALL], ['t0', 16.5, 1.8, -9, 0], ['t1', 18.4, 1.8, -9, 0], ...Array.from({ length: 12 }, (_, i) => [`s${i}`, 13.8 + i % 4 * 1.07, [.95, 3.75, 2.35][Math.floor(i / 4)], -5.55, TALL])];
PLACES.push(['e0', ...PLACES.find(q => q[0] === 's8').slice(1)], ['e1', ...PLACES.find(q => q[0] === 's9').slice(1)]);
// A golden mold, like a box without a lid and without two of its sides. The bread has the same shape: a flat bottom, and both ends folded up. It is ten tefachim long before the folding, and five wide.
export function mold(THREE, kind) {
  const g = new THREE.Group(), U = (l, h, w, t, mat) => { const o = [[l, t, w, 0, t / 2], [t, h, w, -l / 2 + t / 2, h / 2], [t, h, w, l / 2 - t / 2, h / 2]]; for (const [a, b, c, x, y] of o) { const q = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), mat); q.position.set(x, y, 0); q.castShadow = true; g.add(q); } }, gold = new THREE.MeshStandardMaterial({ color: '#ffc04a', metalness: 1, roughness: .3 });
  U(1.1, .36, .84, .035, gold); if (!kind) return g; const n = g.children.length; U(1.02, .42, .78, .1, new THREE.MeshStandardMaterial({ color: kind === 'loaf' ? '#b97836' : '#ecdcb4', roughness: .85 })); for (const q of g.children.slice(n)) q.position.y += .036; return g;
}
export function keys(THREE) { const g = new THREE.Group(), iron = new THREE.MeshStandardMaterial({ color: '#6a6f78', metalness: .8, roughness: .4 }), add = (geo, x, y, z) => { const q = new THREE.Mesh(geo, iron); q.position.set(x, y, z); q.castShadow = true; g.add(q); }; add(new THREE.TorusGeometry(.13, .022, 8, 20), 0, 0, 0); for (const i of [-1, 0, 1]) { add(new THREE.CylinderGeometry(.025, .025, .5, 6).rotateZ(i * .22), i * .07, -.36, 0); add(new THREE.BoxGeometry(.13, .1, .03), i * .13 + .05, -.56, 0); } return g; }
// The clothes of a man come with a staff, a pouch and shoes. Nobody brings these onto Har Habayis (Mishnah Brachos 9:5).
export const bare = body => { const k = body?.userData.kit; if (k) for (const q of [k.staff, k.pouch, ...k.shoes]) q.visible = false; };
