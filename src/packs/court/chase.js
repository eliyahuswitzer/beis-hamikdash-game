import { person, move, watch } from '../../engine/actors.js';
import { T } from '../../engine/lang.js';
import { Nav } from '../../engine/nav.js';
import { CHASE } from './texts.js';
// The kohanim who run after somebody who went in where he may not. They leave their places, run around walls and columns,
// overshoot when he turns sharply, and have to hold on to him for a moment before he is caught.
// How fast they are depends on how fast the player runs, and it grows with time, so that in the end he is caught.
export const SHUT = ['kodesh', 'traksin', 'mishkan-kodesh']; // nobody goes in there after him
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), COME = [1.3, 2.2, 4, 7, 11, 16], HOLD = 2.4, LOST = 55;
export class Chase {
  constructor(w) { Object.assign(this, { w, men: [], on: false, t: 0, top: 17, grip: 0, free: 0 }); }
  // ---- who comes
  // One of the kohanim leaves his place. His record leaves the crowd until he is back, so that he is not in two places.
  // For the chase the nearest one who is not right beside the player, so that it begins with running and not with being caught.
  call(far = 0) {
    const w = this.w, c = w.crowd, way = a => { const d = dist(a, w.me); return d < far ? 900 - d : d; }, from = c.people.filter(a => a.kind === 'kohen' && a.home && !a.group).sort((a, b) => way(a) - way(b))[0]; if (!from) return null;
    c.people.splice(c.people.indexOf(from), 1); if (from.g) c.drop(from); const g = person('kohen', from.i, w.scale); g.position.set(from.x, from.y, from.z); g.rotation.y = from.face; w.scene.add(g);
    const k = { g, from, list: c.people, vx: 0, vz: 0, k: 0, age: 0, look: 0, path: [], side: this.men.length, stuck: 0, around: 0, hand: this.men.length % 2 ? 1 : -1 }; this.men.push(k); return k;
  }
  // The two who warn a Kohen are kohanim themselves, since nobody else stands here.
  pair() { const w = this.w, a = w.me.face; this.send(); for (const d of [-1, 1]) { const k = this.call(); if (!k) return; const x = w.me.x + Math.sin(a) * .6 + Math.cos(a) * d * 3.4, z = w.me.z + Math.cos(a) * .6 - Math.sin(a) * d * 3.4; k.g.position.set(x, w.phys.floor(x, z, w.me.y + 1.5) ?? w.me.y, z); k.g.rotation.y = Math.atan2(z - w.me.z, w.me.x - x); move(k.g, 0, 0, 'reach', .45); } }
  start() { this.on = true; this.near = null; this.t = this.grip = this.free = 0; this.top = 17; this.map(); this.sign(); }
  stop() { this.on = false; this.sign(null); }
  // They go back to where they stood.
  send() { this.stop(); this.near = null; const w = this.w; for (const k of this.men) { this.drop(k.g); if (w.crowd.people === k.list) w.crowd.people.push(k.from); } this.men = []; }
  drop(g) { this.w.scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); }
  // The ways inside the Cheil. The open space of Har Habayis is left out: it is large, and there they give up.
  map() { const w = this.w, p = w.plan; this.zone = w.zone; this.nav = new Nav(w.phys, { walk: p.walk.filter(q => q.x1 - q.x0 < 230 && q.z1 - q.z0 < 230 && q.x1 > -190 && q.x0 < 165), solid: p.solid }, []); }
  // ---- every frame. Gives 'caught' or 'away' when it is over
  tick(dt, t) {
    const w = this.w, me = w.me; if (!this.on) return null; this.t += dt; if (w.zone !== this.zone) this.map(); this.top = Math.max(this.top, Math.min(42, me.v));
    if (this.men.length < COME.length && this.t > COME[this.men.length]) this.call(28);
    const hidden = SHUT.includes(w.zone), fast = Math.max(14, this.top * Math.min(1.15, .84 + this.t * .009)); let near = 1e9, held = 0, one = null;
    for (const k of this.men) { this.run(k, dt, t, fast, hidden); const d = dist(k.g.position, me); if (d < near) { near = d; one = k.g.position; } if (d < HOLD && Math.abs(k.g.position.y - me.y) < 2.5 && !hidden) held++; }
    this.grip = Math.max(0, this.grip + (held ? dt * (.75 + .5 * (held - 1)) : -dt * 1.3)); if (held) me.v = Math.min(me.v, this.top * .86);
    this.sign(hidden ? CHASE.wait : held ? CHASE.held : this.men.length ? CHASE.run : CHASE.seen, this.grip, hidden ? null : one); if (this.grip >= 1) return 'caught';
    const out = w.choice.role.enter.includes(w.zone) || w.zone === 'out'; this.free = out && this.men.length && near > LOST ? this.free + dt : 0; return this.free > 3 ? 'away' : null;
  }
  run(k, dt, t, fast, hidden) {
    k.age += dt; fast *= Math.min(1, .45 + k.age * .3); // he has to get up speed
    const w = this.w, me = w.me, p = k.g.position, spread = (k.side % 2 ? 1 : -1) * (1 + 2.2 * (k.side >> 1));
    let to = me; const wall = w.plan.zones.filter(q => SHUT.includes(q.id)).sort((a, b) => b.x1 - a.x1)[0], veil = hidden && wall; if (veil) to = { x: veil.x1 + 3.2 + (k.side >> 1) * 1.6, z: Math.max(veil.z0 + 2.5, Math.min(veil.z1 - 2.5, me.z + spread)) }; // outside the paroches, wherever he is behind it
    else if (k.side % 2 && me.v > 4) { const lead = Math.min(1.1, dist(p, me) / fast * .7), q = { x: me.x + (me.dx || 0) * me.v * lead, z: me.z + (me.dz || 0) * me.v * lead }; if (w.phys.floor(q.x, q.z, me.y + 1) != null && !w.phys.hit(q.x, q.z, me.y)) to = q; } // every second one cuts him off
    if ((k.look -= dt) < 0) { k.look = .3 + k.side * .04; const goal = { x: Math.round(to.x / 4) * 4, z: Math.round(to.z / 4) * 4 }, from = { x: p.x, z: p.z }; k.path = this.nav.sees(from, to, 1) ? [] : this.nav.path(from, goal); }
    while (k.path.length && dist(p, k.path[0]) < 1.6) k.path.shift(); const q = k.path[0] || to, l = dist(p, q) || 1, last = !k.path.length, want = last ? Math.min(fast, (hidden ? l * 3 : Math.max(0, l - 1.4) * 7)) : fast;
    let ax = (q.x - p.x) / l * want, az = (q.z - p.z) / l * want; for (const o of this.men) if (o !== k) { const d = dist(p, o.g.position); if (d < 2.2 && d > .01) { const f = (2.2 - d) * 5; ax += (p.x - o.g.position.x) / d * f; az += (p.z - o.g.position.z) / d * f; } }
    if (k.around > 0) { k.around -= dt; const c = Math.cos(1.35), n = Math.sin(1.35) * k.hand, x = ax; ax = x * c - az * n; az = x * n + az * c; } // something small stands in his way: he steps around it
    const turn = Math.min(1, dt * (k.path.length ? 9 : 4)); k.vx += (ax - k.vx) * turn; k.vz += (az - k.vz) * turn; let v = Math.hypot(k.vx, k.vz);
    const n = Math.max(1, Math.ceil(v * dt / .5)), x = p.x, z = p.z; for (let i = 0; i < n; i++) { p.x += k.vx * dt / n; p.z += k.vz * dt / n; w.phys.push(p, .55); if (wall && p.x < wall.x1 + .6 && p.z > wall.z0 && p.z < wall.z1) p.x = wall.x1 + .6; const f = w.phys.floor(p.x, p.z, p.y + 1.3); if (f == null || f < p.y - 3) { p.x = x; p.z = z; k.vx = k.vz = 0; k.look = 0; break; } p.y += (f - p.y) * Math.min(1, dt / n * 14 + .15); }
    v = Math.hypot(p.x - x, p.z - z) / dt; k.stuck = v < 3 && want > 6 && !(k.around > 0) ? k.stuck + dt : 0; if (k.stuck > .2) { k.stuck = 0; k.hand = -k.hand; k.around = .3 + Math.random() * .3; } k.g.userData.walk += Math.min(29, v) * dt * .72 / w.scale; k.k += (Math.min(1, v / 8) - k.k) * Math.min(1, dt * 9); this.face(k.g, v > 2 ? { x: p.x + k.vx, z: p.z + k.vz } : veil ? { x: veil.x1, z: p.z } : me, dt); this.draw(k, t);
  }
  draw(k, t) { const w = this.w; k.g.userData.near(w.cam.position.distanceTo(k.g.position)); move(k.g, k.k, w.calm ? 0 : t, null, 0); }
  face(g, p, dt) { const r = Math.atan2(-(p.z - g.position.z), p.x - g.position.x) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 9); }
  // Caught right in front of the paroches, he turns to it. Otherwise the camera behind him would be inside the cloth.
  turn() {
    const w = this.w, me = w.me, q = w.plan.zones.filter(q => SHUT.includes(q.id)).sort((a, b) => b.x1 - a.x1)[0];
    if (q && me.x > q.x1 && me.x < q.x1 + 16 && me.z > q.z0 - 1 && me.z < q.z1 + 1 && w.cam.position.x < me.x) w.put(me.x, me.z, Math.PI / 2);
  }
  // When he is caught, two of them stand at his sides, and the others come to a halt.
  hold(dt, t, eye) {
    const w = this.w, me = w.me, l = this.near ||= [...this.men].sort((a, b) => dist(a.g.position, me) - dist(b.g.position, me)); // who is nearest is settled once, or two of them would keep changing places
    l.forEach((k, i) => { const p = k.g.position; watch(k.g, eye); if (i < 2 && dist(p, me) < 9) { const s = i ? 1 : -1, c = Math.cos(me.face), n = Math.sin(me.face), at = [[1.9 * s, 0], [1.3 * s, 1.7], [1.6 * s, -1.6], [.9 * s, 2.6], [0, 2.1], [0, -2.1]].map(([a, b]) => ({ x: me.x + c * a + n * b, z: me.z - n * a + c * b })).find(q => !w.phys.hit(q.x, q.z, me.y, .4) && (!i || dist(q, l[0].g.position) > 1.2)); if (at) { p.x += (at.x - p.x) * Math.min(1, dt * 7); p.z += (at.z - p.z) * Math.min(1, dt * 7); p.y = w.phys.floor(p.x, p.z, me.y + 1.3) ?? p.y; } }
      const d = dist(p, me); if (i > 1 && d < 3.6) { const go = Math.min(3.6 - d, dt * 9), x = p.x, z = p.z; p.x += (d > .05 ? (p.x - me.x) / d : 1) * go; p.z += (d > .05 ? (p.z - me.z) / d : 0) * go; w.phys.push(p, .55); if (w.phys.floor(p.x, p.z, me.y + 1.3) == null) { p.x = x; p.z = z; } } // the others give them room
      k.k += (0 - k.k) * Math.min(1, dt * 7); this.face(k.g, me, dt); this.draw(k, t); });
  }
  // A line at the top of the screen, and how firmly they hold him.
  sign(text, grip = 0, one = null) {
    let e = document.getElementById('chase'); document.body.classList.toggle('chased', !!text); if (!text) { if (e) e.hidden = true; return; }
    if (!e) { e = document.createElement('div'); e.id = 'chase'; e.setAttribute('role', 'status'); e.innerHTML = '<span></span><b></b><i></i>'; document.body.append(e); const s = document.createElement('style'); s.textContent = '#chase{position:fixed;z-index:5;left:50%;top:86px;transform:translateX(-50%);width:max-content;max-width:min(420px,calc(100% - 32px));background:#7a2230f2;color:#fff;border-radius:6px;padding:9px 17px 11px;font-size:18px;text-align:center;pointer-events:none;overflow:hidden}#chase[hidden]{display:none}#chase b{display:inline-block;margin-inline-start:10px;color:#ffd27a}.chased #goal{visibility:hidden}#chase i{position:absolute;left:0;bottom:0;height:5px;width:100%;background:#ffd27a;transform-origin:left}[dir=rtl] #chase i{transform-origin:right}.sheeted #chase,.hush #chase{display:none}@media(max-width:760px){#chase{left:12px;top:70px;transform:none;max-width:calc(100% - 148px);font-size:16px}[dir=rtl] #chase{left:auto;right:12px}}'; document.head.append(s); }
    e.hidden = false; const line = T(text), s = e.firstChild; if (s.textContent !== line) s.textContent = line; const b = e.children[1]; b.hidden = !one; if (one) { const me = this.w.me, yaw = Math.atan2(-(this.w.me.x - this.w.cam.position.x), -(this.w.me.z - this.w.cam.position.z)), a = Math.atan2(-(one.x - me.x), -(one.z - me.z)); b.textContent = '▲'; b.style.transform = `rotate(${(yaw - a).toFixed(2)}rad)`; } // where the nearest one is, seen from the player
    e.lastChild.style.transform = `scaleX(${Math.min(1, grip)})`;
  }
}
