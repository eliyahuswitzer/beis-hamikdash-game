// The Kodesh Hakodashim of Bayis Sheini, and the two curtains before it. It stands there on every day of the year.
// Twenty amos by twenty, and forty high (Rambam, Beis Habechirah 4:2-3). There was no Aron in it, only the even hashesiyah, three fingers above the floor (Mishnah Yoma 5:2).
// The outer curtain is open at its south end and the inner one at its north end, with an amah between them (Mishnah Yoma 5:1).
import { T, ease, metal, std, mesh, lathe } from '../days/kit.js';
import { S } from './stage.js';
export const MID = 67.5, GAP = 3; // GAP: how much of each curtain is folded back. A guess
const X = { heichal: -138, outer: -138.2, inner: -139, room: -139.2, west: -159.2 }, FINGER = 1 / 24; // an amah is six tefachim of four fingers
export const EVEN = { x: -152.6, z: MID, r: [2.5, 1.9] }; // in the west of the room (Rambam 4:1). Its exact place, its size and its shape are guesses

export function place(p) {
  const { UL } = p.levels, y = UL, top = UL + 40, z0 = MID - 10, z1 = MID + 10, walk = .8;
  for (const [z, Z] of [[z0, z0 + .15], [z1 - .15, z1]]) p.box('goldwall', X.west, X.room, y, top, z, Z); p.box('goldwall', X.west, X.west + .15, y, top, z0, z1);
  p.box('ceiling', X.west, X.heichal, top - .4, top, z0, z1, { over: 1 }); p.box('marble', X.west, X.heichal, y, y + .04, z0, z1, { walk: 1, src: 'kodesh' });
  p.box('paroches', X.outer, X.heichal, y, top, z0, z1 - GAP, { src: 'curtain' }); p.box('paroches', X.room, X.inner, y, top, z0 + GAP, z1, { src: 'curtain' });
  // Shoulders brush the cloth. What stops him is a little behind each curtain, or nobody would fit into the one amah between them.
  p.guard({ x0: X.heichal + .5, x1: X.heichal + .6, z0, z1: z1 - GAP, y0: y, y1: top }); p.guard({ x0: X.room - .6, x1: X.room - .5, z0: z0 + GAP, z1, y0: y, y1: top });
  const mid = (X.outer + X.inner) / 2, s = z1 - 1.5, n = z0 + 1.5, turn = (x, z, near) => ({ x, z, y, near, door: true });
  // Each turn between the curtains lies a little past the middle, so that he is really in the opening before he turns.
  const way = [turn(X.heichal + 2.2, s, .8), turn(mid - .1, s, .3), turn(mid, MID, .5), turn(mid, n, .35), turn(X.room - 2, n, .9)], back = [turn(X.room - 2, n, .9), turn(mid + .15, n, .3), turn(mid, MID, .5), turn(mid, s, .35), turn(X.heichal + 2.2, s, .8)];
  p.kodesh = { x0: X.west, x1: X.room, z0, z1, y, top, even: { ...EVEN, y: y + 3 * FINGER }, in: way, out: back };
  const own = { needs: 'kodesh', say: 'Only the Kohen Gadol goes in here, on Yom Kippur, for the avodah.', saySrc: 'kodesh', z0, z1 };
  p.zones.unshift({ id: 'kodesh', name: 'Kodesh Hakodashim', x0: X.west, x1: X.inner, src: ['kodesh', 'shesiyah', 'curtain'], ...own }, { id: 'traksin', name: 'Between the curtains', x0: X.inner, x1: X.outer, src: ['curtain', 'kodesh'], ...own });
  // One light goes with the player from room to room. In here it is the light of the coals, and without them only what comes in past the edge of the curtain.
  const lit = () => S.panOn && S.hot, soft = () => 1 - .55 * (S.haze || 0);
  p.glow.unshift({ zone: 'kodesh', get x() { return lit() ? EVEN.x + PAN.x + .3 : X.room - 1.4; }, get y() { return y + (lit() ? 2.2 : 7); }, get z() { return lit() ? MID : z0 + 2; }, get color() { return lit() ? '#ff9a4c' : '#ffc88a'; }, get power() { return lit() ? 46 * soft() : 26; }, dark: .66 }, { zone: 'traksin', x: mid, y: y + 8, z: z1 - 1.5, color: '#ffb866', power: 26, dark: .8 });
  p.spots['yk-south'] = { x: X.heichal + 2.4, z: s, r: 1.5, y }; p.spots['yk-even'] = { x: EVEN.x + 4.6, z: MID, r: 1.3, y, near: 1.2 }; p.aims['yk-even'] = { x: EVEN.x, y: y + 3 * FINGER + .04, z: MID, flat: true };
  p.holy.push('kodesh', 'traksin');
}

// The way there for some steps of a mission, and the way back for others.
export const within = (p, go, back) => { for (const id of go) p.routes[id] = p.kodesh.in; for (const id of back) p.routes[id] = p.kodesh.out; };
// The golden pan with its coals, and where on the stone it stands.
export const PAN = { x: .9, z: 0 };
export const pan = hot => { const g = new T.Group(), gold = metal(), coal = std('#2c1712', { emissive: '#ff5416', emissiveIntensity: hot ? 1.5 : 0, roughness: 1 }), tray = mesh(new T.BoxGeometry(.9, .05, .74), gold, 0, .03); g.add(tray); for (const [w, d, x, z] of [[.9, .04, 0, .36], [.9, .04, 0, -.36], [.04, .74, -.44, 0], [.04, .74, .44, 0]]) g.add(mesh(new T.BoxGeometry(w, .2, d), gold, x, .12, z)); g.add(mesh(new T.CylinderGeometry(.04, .04, 1.2, 10).rotateZ(Math.PI / 2), gold, 1.02, .15)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 26); g.add(mesh(new T.IcosahedronGeometry(.07 + (i * 7 % 5) * .008, 0), coal, Math.cos(a) * r * .36, .13 + (1 - r) * .06, Math.sin(a) * r * .28)); } g.userData.coal = coal; return g; };
const spoon = () => { const g = new T.Group(), m = metal(); g.add(lathe([[0, 0], [.2, .02], [.3, .14], [.32, .24], [.28, .23], [.18, .08], [0, .05]], m)); const h = mesh(new T.CylinderGeometry(.03, .03, .9, 8).rotateZ(Math.PI / 2), m, .72, .2); g.add(h); return g; };
// What is in the room at this moment of the avodah: the pan, the kaf, and the smoke from 0 to 1.
function now(w) {
  const m = w.mission, d = w.def, past = id => !!m && m.i > d.steps.findIndex(q => q.id === id), at = m?.step?.id;
  if (d?.id === 'yk-bull') return { pan: past('shesiyah') || (at === 'shesiyah' && S.panOn), kaf: past('ketores'), hot: 1, smoke: at === 'smoke' ? S.smoke || 0 : past('smoke') ? 1 : 0, rise: past('ketores') };
  if (d?.id === 'yk-blood') return { pan: 1, kaf: 1, hot: 1, smoke: .34, rise: 1 };
  if (d?.id === 'yk-end') return { pan: at === 'fetch' ? S.panOn ?? 1 : !past('fetch'), kaf: !past('fetch') && !(at === 'fetch' && S.panOn === 0), hot: 0, smoke: 0 };
  return { smoke: 0 };
}
const puffy = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#ffffffd0'); g.addColorStop(.45, '#ffffff60'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };

// The loose end of each curtain turns on the edge of the part that hangs still. On Yom Kippur it is folded back and held by a golden clasp, and on other days it moves aside for whoever is there.
const system = {
  id: 'yk-kodesh', start(w) { w.on('build', () => this.clear(w)); },
  clear(w) { const g = this.group; if (!g) return; w.scene.remove(g); g.traverse(o => o.geometry?.dispose()); this.stone?.dispose(); this.puffs?.forEach(q => q.material.dispose()); this.veil?.material.dispose(); this.group = null; },
  make(w, q) {
    const g = this.group = new T.Group(), cloth = w.mats.paroches.clone(); cloth.side = T.DoubleSide; w.scene.add(g);
    this.flaps = [[X.outer + .1, q.z1 - GAP, 1], [X.inner - .1, q.z0 + GAP, -1]].map(([x, z, d]) => {
      const geo = new T.PlaneGeometry(GAP, q.top - q.y, 18, 1), at = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < at.count; i++) { const u = at.getX(i) + GAP / 2, h = at.getY(i); uv.setXY(i, u / 10, h / 10); at.setXYZ(i, Math.sin(u * 5) * .06, h + (q.top - q.y) / 2, u * d); } geo.computeVertexNormals();
      const turn = new T.Group(), m = new T.Mesh(geo, cloth), pin = new T.Mesh(new T.TorusGeometry(.2, .05, 8, 24, Math.PI * 1.6).rotateY(Math.PI / 2), w.mats.gold); m.castShadow = m.receiveShadow = true; pin.position.set(.14 * d, 4.6, (GAP - .35) * d); turn.add(m, pin); turn.position.set(x, q.y, z); g.add(turn); return { turn, pin, d, k: 0, x, z: z + d * GAP / 2 };
    });
    // The stone, a flat piece of natural rock.
    const n = 56, rim = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5 + 2.2) + .025 * Math.sin(a * 11); return [Math.cos(a) * k * q.even.r[1], Math.sin(a) * k * q.even.r[0]]; }), rings = [0, .35, .7, .93, 1], h = q.even.y - q.y, pos = [], idx = [];
    rings.forEach((k, j) => rim.forEach(([a, b], i) => pos.push(a * k, j === 4 ? 0 : h * (1 + .12 * Math.sin(i * .9 + j * 2) * k) - (j === 3 ? h * .22 : 0), b * k))); for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); this.stone = new T.MeshStandardMaterial({ color: '#a09484', roughness: .95, side: T.DoubleSide }); const m = new T.Mesh(geo, this.stone); m.position.set(q.even.x, q.y + .04, q.even.z); m.receiveShadow = true; g.add(m);
    this.pan = pan(true); this.pan.position.set(q.even.x + PAN.x, q.even.y + .04, q.even.z + PAN.z); this.kaf = spoon(); this.kaf.position.set(q.even.x + PAN.x - .1, q.even.y + .04, q.even.z - 1.05); g.add(this.pan, this.kaf);
    // Smoke: a straight column, then what spreads under the ceiling and comes down along the walls, and a veil before the eyes for the last part.
    const map = this.map ||= puffy(), one = () => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, color: '#cfc6ba' })); s.renderOrder = 6; g.add(s); return s; };
    this.puffs = Array.from({ length: 46 }, (_, i) => { const s = one(); s.userData = i < 22 ? { up: i / 22 } : { a: (i - 22) * 2.4, r: .55 + .45 * ((i * 7) % 10) / 10, d: ((i * 13) % 24) / 24 }; return s; });
    const flat = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, tint: { value: new T.Color('#a89a8a') } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform float k; uniform vec3 tint; void main() { gl_FragColor = vec4(tint, k); }' }); // covers the whole picture, wherever the camera is
    this.veil = new T.Mesh(new T.PlaneGeometry(2, 2), flat); this.veil.frustumCulled = false; this.veil.renderOrder = 998; g.add(this.veil);
  },
  smoke(w, q, n, dt) {
    const t = this.t = (this.t || 0) + (w.calm ? 0 : dt), k = n.smoke, high = q.top - q.even.y - 1.5, column = n.rise ? ease(k / .34 + (k >= 1 ? 1 : 0)) : 0, fill = k >= 1 ? 1 : ease((k - .3) / .42); S.haze = fill;
    for (const s of this.puffs) { const u = s.userData, m = s.material; if (u.up != null) { const f = (u.up + t * .05) % 1, y = f * high; s.position.set(q.even.x + PAN.x + Math.sin(t * .7 + f * 9) * .12 * f, q.even.y + .4 + y, q.even.z + Math.cos(t * .6 + f * 7) * .12 * f); s.scale.set(.9 + f * 2.6, 3.4 + f * 3, 1); m.opacity = n.rise && f < Math.max(column, .12) ? .34 * Math.min(1, f * 14 + .3) * (1 - .4 * fill) : 0; }
      else { const down = ease((fill - u.d * .45) / .55), c = Math.cos(u.a + t * .03), z = Math.sin(u.a + t * .03), far = 8.4 * u.r / Math.max(Math.abs(c), Math.abs(z)); s.position.set((q.x0 + q.x1) / 2 + c * Math.min(far, 9), q.top - 3 - down * (high - 2) * (.35 + .65 * u.d), q.even.z + z * Math.min(far, 9)); s.scale.setScalar(9 + 3 * Math.sin(u.a)); m.opacity = .3 * down; } s.visible = m.opacity > .004; }
    const c = w.cam.position, inside = c.x < q.x1 && c.x > q.x0 && w.live !== undefined; this.veil.visible = inside && fill > .01; this.veil.material.uniforms.k.value = .62 * fill;
  },
  tick(dt, w) {
    const q = w.plan?.kodesh, me = w.me; if (!q) { if (this.group) this.clear(w); return; } if (me.x > -84 || Math.abs(me.z - MID) > 30) { if (this.group) this.group.visible = false; return; }
    if (!this.group) this.make(w, q); this.group.visible = true; const held = w.choice.day.id === 'yk';
    const m = w.mission, step = m?.step, n = now(w), room = w.zone === 'kodesh' || w.zone === 'traksin'; if (m) { if (step?.kodesh) m.flags.add('kodesh'); else if (m.flags.has('kodesh') && !room) m.flags.delete('kodesh'); } // his to go in only for the avodah, and until he is out again
    if (step?.id !== 'shesiyah' && step?.id !== 'fetch') S.panOn = n.pan ? 1 : 0; S.hot = n.hot; this.pan.visible = !!n.pan; this.kaf.visible = !!n.kaf; this.pan.userData.coal.emissiveIntensity = n.hot ? 1.2 + (w.calm ? 0 : .3 * Math.sin((this.t || 0) * 3)) : 0; this.smoke(w, q, n, dt);
    for (const f of this.flaps) { const open = held || Math.hypot(me.x - f.x, me.z - f.z) < 4.2 ? 1 : 0; f.k = held ? 1 : f.k + (open - f.k) * Math.min(1, dt * 5); f.turn.rotation.y = f.k * 2.95 * 1; f.pin.visible = held; }
  },
};
export const systems = [system];
export const sources = {
  kodesh: { ref: 'Yoma 5:1; Rambam 4:2 and 7:22', status: 'read', say: 'The Kodesh Hakodashim is twenty amos long and twenty wide. In Bayis Sheini two curtains hung before it, with an amah between them. Nobody goes in but the Kohen Gadol, on Yom Kippur, for the avodah of that day.' },
  shesiyah: { ref: 'Yoma 5:2; Rambam 4:1', status: 'read', say: 'In Bayis Sheini there was no Aron. In its place was a stone, three fingers above the floor, and it was called shesiyah. On it the Kohen Gadol put the pan with the ketores. Its size and its exact place here are guesses.' },
};
