// Everybody who belongs to the place: those who stand (`folk`) and those who walk back and forth (`walkers`).
// `make(kind, i)` gives a figure, and `move(figure, stride, t, pose, amount)` moves its arms and legs.
export class Crowd {
  constructor(o) { Object.assign(this, o, { folk: [], walkers: [], frames: 0 }); }
  get all() { return [...this.folk, ...this.walkers]; }
  // `s` is the size of a person in amos. The old figures are taken away by whoever calls this.
  build(plan, phys, s) {
    this.phys = phys; this.s = s;
    this.folk = plan.people.map(([x, z, kind, deg], i) => { const p = this.make(kind, i, s); Object.assign(p.userData, { id: i, kind }); p.position.set(x, phys.floor(x, z, 60, 0) ?? 0, z); p.rotation.y = deg * Math.PI / 180; this.scene.add(p); return p; });
    this.walkers = plan.walkers.map((path, i) => { const w = this.make(i % 4 === 3 ? 'woman' : 'man', i + 3, s); Object.assign(w.userData, { path, leg: 1, dir: 1, going: 1, id: i + 60, kind: i % 4 === 3 ? 'woman' : 'man', mourner: i === 2 }); w.position.set(path[0][0], 0, path[0][1]); this.scene.add(w); return w; });
  }
  // who: false for nobody, true for everybody, a part from 0 to 1, or a function that says who stays.
  show(who = true) { this.who = who; this.all.forEach((f, i) => { f.visible = typeof who === 'function' ? !!who(f) : who === true || (who !== false && (i * .618034) % 1 < who); }); }
  // `pal` is the one the player is talking to. He stands still.
  tick(dt, t, { cam, calm, pal }) {
    this.frames++; const s = this.s, phys = this.phys;
    for (const f of this.walkers) { if (!f.visible) continue; const u = f.userData; if (f === pal) { this.move(f, 0, t); continue; } const q = u.path[u.leg], dx = q[0] - f.position.x, dz = q[1] - f.position.z, l = Math.hypot(dx, dz); if (l < .5) { if (!u.path[u.leg + u.dir]) u.dir *= -1; u.leg += u.dir; continue; } const v = 2.5 * dt; f.position.x += dx / l * v; f.position.z += dz / l * v; phys.push(f.position, .5); f.position.y = phys.floor(f.position.x, f.position.z, 1e5) ?? 0; const r = Math.atan2(-dz, dx) - f.rotation.y; f.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 6); const far = cam.position.distanceTo(f.position); u.near(far); u.walk += v / s * 1.35; if (far < 160) this.move(f, .62, t); }
    this.folk.forEach((f, i) => { if (!f.visible) return; const far = cam.position.distanceTo(f.position); f.userData.near(far); if (!calm && far < (i + this.frames) % 3 * 45 + 20) this.move(f, 0, t); }); // distant people move at a lower rate
  }
}
