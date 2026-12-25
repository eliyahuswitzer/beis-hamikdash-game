import { person, move, talk } from '../../engine/actors.js';
import { JUDGE } from './texts.js';
// The Sanhedrin in its half of Lishkas HaGazis: the benches, the men who sit on them, and the two scribes who stand.
// They are made when the player first comes near, and are hidden when he is far away, because the room is closed on all sides.
const NEAR = 34, old = i => ({ age: .66 + i * .37 % .3, belly: i % 3 * 2 }); // the elders are old men
// The robe of a man who sits is stretched, and his shins would come through it. So a seated man is drawn without them, but with his feet.
const cut = new Map(), LEGS = [8, 10];
export const seated = geo => {
  if (cut.has(geo)) return cut.get(geo); const a = geo.attributes, shin = i => Math.round(a.look.getY(i)) === 0 && a.position.getY(i) > .22 && a.position.getY(i) < .75 && [0, 1, 2, 3].some(j => a.skinWeight.getComponent(i, j) > .5 && LEGS.includes(a.skinIndex.getComponent(i, j)));
  const g = geo.clone(), from = geo.index.array, to = []; g.attributes = a; g.userData = { keep: true }; for (let i = 0; i < from.length; i += 3) if (![0, 1, 2].every(j => shin(from[i + j]))) to.push(from[i], from[i + 1], from[i + 2]); g.setIndex(to); cut.set(geo, g); cut.set(g, g); return g;
};
export const WEEKDAYS = ['chol', 'chodesh', 'pesach', 'chanukah']; // `pesach` is Erev Pesach
export class Seats {
  constructor(w) { this.w = w; this.group = null; this.men = []; this.clerks = []; }
  get court() { return this.w.plan?.court; }
  // The Great Sanhedrin sits from the morning tamid to the afternoon tamid (Rambam, Sanhedrin 3:1). On Shabbos and Yom Tov it sits somewhere else.
  get sits() { const w = this.w, h = w.hour ?? 3; return !!this.court && WEEKDAYS.includes(w.choice.day.id) && h >= .5 && h <= 8.5; }
  clear() { if (!this.group) return; this.w.scene.remove(this.group); this.group.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); this.group = null; this.men = []; this.clerks = []; }
  make() {
    const { w, court: c } = this, { THREE } = w, s = w.scale, g = this.group = new THREE.Group(); w.scene.add(g);
    const half = c.spread * Math.PI / 180, ring = (r0, r1, y0, y1, mat) => { const m = new THREE.Mesh(new THREE.LatheGeometry([[r0, y0], [r0, y1], [r0, y1], [r1, y1], [r1, y1], [r1, y0]].map(q => new THREE.Vector2(...q)), 40, -Math.PI / 2 - half, half * 2), mat); m.position.set(c.x, c.y, c.z); m.castShadow = m.receiveShadow = true; g.add(m); for (const d of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(r1 - r0, y1 - y0), mat); const a = d * half, r = (r0 + r1) / 2; e.position.set(c.x - Math.cos(a) * r, c.y + (y0 + y1) / 2, c.z + Math.sin(a) * r); e.rotation.y = Math.atan2(Math.sin(a), Math.cos(a)) + (d > 0 ? 0 : Math.PI); g.add(e); } };
    const both = m => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.side = THREE.DoubleSide; return q; }, stone = both(w.mats.marble), wood = both(w.mats.cedar), sit = .66 * s;
    for (const [r, y] of c.rows) { if (y) ring(r - 1.25, r + 1, 0, y, stone); ring(r + .05, r + .8, y, y + sit, wood); }
    this.men = c.seats.map((q, i) => { const p = person('man', 300 + i, s, false, old(i)); p.position.set(q.x, q.y, q.z); p.rotation.y = q.a; Object.assign(p.userData, { seat: i, turn: 0 }); g.add(p); return p; });
    this.clerks = c.clerks.map((q, i) => { const p = person('man', 200 + i * 7, s); p.position.set(q.x, c.y, q.z); p.rotation.y = Math.PI; const roll = new THREE.Mesh(new THREE.BoxGeometry(.5, .03, .7), new THREE.MeshStandardMaterial({ color: '#efe0bd', roughness: .9 })); roll.position.set(.95, 2.05, 0); roll.rotation.z = .35; p.add(roll); g.add(p); return p; });
  }
  // On the bench: the hips go down and back, the thighs forward, and the hands to the knees.
  pose(p, t, look) {
    const w = this.w, u = p.userData, b = u.bones; move(p, 0, t); b.hips.position.y -= .83; for (const l of [b.lL, b.lR]) l.rotation.z += 1.42; for (const l of [b.sL, b.sR]) l.rotation.z -= 1.42;
    b.spine.rotation.z -= .05; b.aL.rotation.set(-.12, 0, .36); b.aR.rotation.set(.12, 0, .36); b.fL.rotation.z = b.fR.rotation.z = .22;
    let d = Math.atan2(-(look.z - p.position.z), look.x - p.position.x) - p.rotation.y; d = Math.max(-.9, Math.min(.9, Math.atan2(Math.sin(d), Math.cos(d)))); u.turn += (d - u.turn) * .06; b.head.rotation.y = u.turn * .8;
  }
  tick(dt, t, judging, goral) {
    const { w, court: c } = this; if (!c) return; const me = w.me, near = Math.hypot(me.x - c.x, me.z - c.z) < NEAR && me.y > c.y - 14; if (!near && !this.group) return; if (!this.group) this.make(); this.group.visible = near; if (!near) return;
    // The plainest figures look torn when they sit, so nobody here is drawn with them.
    // At the goral only one elder sits here (Yoma 25a).
    const all = this.sits && !goral, eye = w.cam.position; let i = 0;
    for (const p of this.men) { p.visible = all || (goral && i === c.nasi); if (p.visible) { { const u = p.userData; u.near(p.position.distanceTo(eye) < 5 ? 0 : 20); u.mesh.geometry = seated(u.mesh.geometry); } if (w.calm ? !p.userData.set : true) { this.pose(p, w.calm ? 0 : t, me); p.userData.set = true; } } i++; }
    for (const p of this.clerks) { p.visible = all; if (all) { p.userData.near(p.position.distanceTo(eye)); move(p, 0, w.calm ? 0 : t, 'reach', judging ? .75 : .55); } }
  }
  say(text) { const p = this.men[this.court?.nasi]; if (p) talk(p, Math.min(9, 1 + text.length / 14)); return this.w.speak(JUDGE.voice, text); }
}
