import { person, move, gesture } from '../../engine/actors.js';
// The chamber of the makers of the chavitin, at the side of Shaar Nikanor (Mishnah Middos 1:4; Rambam, Beis Habechirah 5:17), across the gate from Pinchas the dresser. The Kohen Gadol's mission `gadol-chavitin` takes place in it.
// It is raised to the height of the Ezras Yisrael, stands on the side of the Ezras Nashim, and opens to the Ezras Yisrael.
const X0 = 5, X1 = 17, Z0 = 80.4, Z1 = 86, HIGH = 9, MID = 67.5; export const DOOR = MID + 15.3;
export function chamber(p) {
  const { EN, EY: Y } = p.levels, solid = { solid: 1 }, top = Y + HIGH, B = (m, x, X, y, T, z, Z, o) => p.box(m, x, X, y, T, z, Z, o);
  B('stone', X0, X1 + 1, EN, Y - .5, Z0 - .9, Z1 + .7, solid); B('court', X0, X1, Y - .5, Y, Z0, Z1, { walk: 1 });
  B('stone', X0, X1 + 1, Y - .5, top, Z0 - .9, Z0, solid); B('stone', X0, X1 + 1, Y - .5, top, Z1, Z1 + .7, solid); B('stone', X1, X1 + 1, Y - .5, Y + 3.6, Z0, Z1, solid); B('stone', X1, X1 + 1, Y + 6.8, top, Z0, Z1); for (const [a, b] of [[Z0, Z0 + 1.2], [Z1 - 1.2, Z1]]) B('stone', X1, X1 + 1, Y + 3.6, Y + 6.8, a, b); p.solid.push({ x0: X1, x1: X1 + 1, z0: Z0, z1: Z1, y0: Y, y1: top });
  B('ceiling', X0, X1, top - .4, top, Z0, Z1, { over: 1 }); B('lime', X0, X1 + 1.4, top, top + .8, Z0 - 1.3, Z1 + 1.1, { over: 1 });
  for (const s of [-1, 1]) B('cedar', -.25, 0, Y, Y + 8.5, DOOR + s * 2.25 - .25, DOOR + s * 2.25 + .25); B('cedar', -.3, 0, Y + 8, Y + 8.6, DOOR - 2.6, DOOR + 2.6); p.labels && p.label('The makers of the chavitin', -.5, Y + 10, DOOR, -1);
  // Two marble tables along the southern wall, and across from them the oven and the hearth for the pan.
  const table = (id, x, z, side) => { const a = side > 0 ? z - 1.15 : z, b = side > 0 ? z : z + 1.15; B('marble', x - 1.2, x + 1.2, Y + 1.45, Y + 1.7, a, b, solid); for (const d of [-.9, .9]) B('marble', x + d - .15, x + d + .15, Y, Y + 1.45, a + .2, b - .2); at(id, x, z, side); };
  const at = (id, x, z, side) => { p.spots['gadol-' + id] = { x, z: z - side * 2.5, r: 1.5, y: Y }; p.aims['gadol-' + id] = { x, y: Y + 1.7, z: z - side * .6 }; };
  table('flour', 8.4, Z1, 1); table('water', 13, Z1, 1);
  for (const [id, x] of [['oven', 8.8], ['pan', 13.4]]) { B('stone', x - 1.2, x + 1.2, Y, Y + 1.7, Z0, Z0 + 1.15, solid); B('dark', x - .5, x + .5, Y + .25, Y + 1, Z0 + 1.15, Z0 + 1.17); at(id, x, Z0, -1); } B('stone', 7.6, 10, Y + 1.7, Y + 2.9, Z0, Z0 + .35); B('stone', 7.9, 9.7, Y + 2.9, top, Z0, Z0 + .3);
  p.jar(X1 - 1, Y, Z1 - .9); p.jar(X1 - 1, Y, Z0 + 1); p.spots['chavitin-maker'] = { x: 15.4, z: 83.2, y: Y }; p.spots['chavitin-in'] = { x: 7, z: DOOR, r: 1.8, y: Y };
  p.chavitin = { Y, fires: [[8.8, Z0 + 1.2], [13.4, Z0 + 1.2]] }; p.zones.unshift({ id: 'chavitin', name: 'The chamber of the makers of the chavitin', x0: 2.5, x1: X1, z0: Z0, z1: Z1, src: ['chavitin'] }); p.open = [...(p.open || []), 'chavitin']; p.glow.unshift({ zone: 'chavitin', x: 11, y: Y + 6.5, z: 83.2, color: '#ffcf96', power: 105, dark: .9 }); p.air.chavitin = { crowd: .1, birds: .1 };
}
// The two men who work here, and the glow under the oven and the pan.
export const works = {
  id: 'rooms-bakers', start(w) { this.w = w; w.on('build', () => this.clear()); },
  clear() { const g = this.group; if (!g) return; this.w.scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); this.group = null; },
  make(m) {
    const { w } = this, { THREE } = w, g = this.group = new THREE.Group(); w.scene.add(g); this.coals = new THREE.MeshBasicMaterial({ color: '#ff7a1e' }); const geo = new THREE.IcosahedronGeometry(.1, 0);
    for (const [x, z] of m.fires) for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(geo, this.coals); q.position.set(x - .4 + (i % 5) * .2, m.Y + .33 + (i > 4 ? .13 : 0), z + .02); q.rotation.set(i, i * 2, 0); g.add(q); }
    this.men = [[8.6, 83.8, -Math.PI / 2, .7], [13.2, 82.8, Math.PI / 2, .35]].map(([x, z, r, age], i) => { const p = person('kohen', 151 + i * 9, w.scale, false, { age }); p.position.set(x, m.Y, z); p.rotation.y = r; g.add(p); return p; });
  },
  tick(dt, w) {
    const m = w.plan?.chavitin, me = w.me; if (!m) return; if (Math.hypot(me.x - 11, me.z - 83) > 32) { if (this.group) this.group.visible = false; return; } if (!this.group) this.make(m); this.group.visible = true;
    const t = this.t = (this.t || 0) + dt, own = w.def?.id === 'gadol-chavitin' && !!w.mission; this.coals.color.setRGB(1.6 + .3 * Math.sin(t * 5), .5 + .1 * Math.sin(t * 7), .08); this.men.forEach((p, i) => { p.visible = !own; if (own) return; p.userData.near(p.position.distanceTo(w.cam.position)); move(p, 0, w.calm ? 0 : t + i * 2, 'stoop', .3 + .15 * Math.sin(t * 1.4 + i)); }); if (!own && !w.calm && (this.chat = (this.chat || 5) - dt) < 0) { this.chat = 9; gesture(this.men[1], 'nod'); }
  },
};
