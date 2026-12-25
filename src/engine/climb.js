// Ladders. A building gives p.ladders = [{ id, x, z, face, y0, y1, lean, top }]: the foot, the way he looks while he climbs (as me.face, 0 is north), the floor it stands on and the height of its last rung, how many amos the top is further on than the foot, and a place to step off onto, if there is one.
// While he is on a ladder, me.y stays the floor below him and me.up is how high he is, so letting go is an ordinary fall.
import * as THREE from '../../vendor/three.module.min.js';
const RUNG = 1.18, BACK = .8, NEAR = 2.6, to = new THREE.Vector3();
export class Climb {
  constructor(o) { Object.assign(this, o); this.stop(); this.wants = null; } // o: me, ctl, plan, reachTo, carry, emit, say, fx
  get id() { return this.l?.id ?? null; }
  get on() { return !!this.l; }
  stop() { this.l = null; this.h = 0; this.over = null; this.slip = 0; this.told = -1; }
  at(l, h) { const u = h / (l.y1 - l.y0), d = (l.lean || 0) * u - BACK; return { x: l.x - Math.sin(l.face) * d, z: l.z - Math.cos(l.face) * d }; }
  foot(l) { return { x: l.x + Math.sin(l.face) * 1.7, z: l.z + Math.cos(l.face) * 1.7 }; }
  isUp(l, q, y = q.y) { return !!l.top && y != null && Math.abs(y - l.top.y) < 1.5 && Math.hypot(q.x - l.top.x, q.z - l.top.z) < 14; }
  // The ladder he can take from here, and whether he would go up or down.
  near() {
    const { me } = this; let best = null; if (this.l || me.up) return null;
    for (const l of this.plan()?.ladders || []) { const f = this.foot(l), a = Math.abs(me.y - l.y0) < 1.5 && Math.min(Math.hypot(me.x - f.x, me.z - f.z), Math.hypot(me.x - l.x, me.z - l.z)), b = l.top && Math.abs(me.y - l.top.y) < 1.5 && Math.hypot(me.x - l.top.x, me.z - l.top.z); for (const [d, up] of [[a, true], [b, false]]) if (typeof d === 'number' && d < NEAR && (!best || d < best.d)) best = { l, up, d }; }
    return best;
  }
  // Whoever still holds the key at the top stands there until he lets it go, so that he does not run on over the edge.
  still(c) { if (this.halt) { if (c.f > .1) return { f: 0, s: 0 }; this.halt = false; } return c; }
  start({ l, up }) { this.halt = false; this.stop(); const { me, ctl } = this; Object.assign(this, { l, h: up ? .3 : l.y1 - l.y0 - .3, from: { x: me.x, y: me.y, z: me.z }, in: 0 }); me.v = me.speed = me.vy = 0; me.low = 0; ctl.low = ctl.jump = false; ctl.yaw = l.face; me.face = l.face; this.fx('tap'); if (!this.taught) { this.taught = 1; this.say('Go forward to climb and back to come down. Jump lets go.'); } }
  // Where the arrows lead when the next thing to do is at the other end of a ladder. Null when no ladder is needed, and false when he is on it already.
  way(q) {
    this.wants = null; const L = this.plan()?.ladders; if (!L?.length || !q) return null; const { me } = this, d = l => Math.hypot(l.x - me.x, l.z - me.z), of = f => L.filter(f).sort((a, b) => d(a) - d(b))[0];
    const upTo = of(l => this.isUp(l, q)), here = !this.l && of(l => this.isUp(l, me)); if (this.l) { this.wants = { up: !!upTo }; return false; } if (upTo && here) return null;
    if (here) { this.wants = { l: here, up: false }; return { x: here.top.x, z: here.top.z, y: here.top.y }; } if (upTo) { this.wants = { l: upTo, up: true }; return { ...this.foot(upTo), y: upTo.y0 }; } return null;
  }
  fall() { const { me } = this, l = this.l; if (!l) return; me.x += Math.sin(l.face) * .9; me.z += Math.cos(l.face) * .9; me.vy = 0; this.emit(null, 0); this.stop(); this.fx('cloth'); }
  // `c` is what the player presses.
  tick(dt, c) {
    const l = this.l, { me, ctl } = this, H = l.y1 - l.y0; if (this.over) { // onto the floor at the top
      const o = this.over; o.k = Math.min(1, o.k + dt / .7); if (o.k < 1) return; this.emit(l.id, 1); this.stop(); this.halt = true; Object.assign(me, { x: l.top.x, z: l.top.z, y: l.top.y, eyeY: l.top.y, up: 0, vy: 0, v: 0 }); return; }
    if (ctl.jump) { ctl.jump = false; return this.fall(); }
    if (Math.abs(c.s) > .6 && Math.abs(c.f) < .35) { if (!this.slip) this.say('Careful. Keep pushing sideways and you fall off.'); if ((this.slip += dt) > 1.1) return this.fall(); } else this.slip = 0;
    this.in = Math.min(1, this.in + dt * 4); const was = this.h; this.h = Math.min(H, was + c.f * dt * (c.run ? 8 : 4.8)); if (Math.floor(this.h / RUNG) !== Math.floor(was / RUNG)) this.fx('step');
    if (this.h <= 0) { const f = this.foot(l); this.emit(l.id, 0); this.stop(); return Object.assign(me, { x: f.x, z: f.z, y: l.y0, eyeY: l.y0, up: 0, v: 0 }); }
    if (this.h >= H && l.top && c.f > 0) this.over = { k: 0 }; const k = this.h / H; if (Math.abs(k - this.told) > .01) { this.told = k; this.emit(l.id, k); }
  }
  // Holds him on his rung, after everything else that moves him.
  hold() {
    const l = this.l, { me } = this; if (!l) return; const p = this.at(l, this.h), a = this.in, f = this.from; let y = this.h + l.y0; if (a < 1 && f) { p.x = f.x + (p.x - f.x) * a; p.z = f.z + (p.z - f.z) * a; y = f.y + (y - f.y) * a; }
    if (this.over) { const k = this.over.k, u = k * k * (3 - 2 * k); p.x += (l.top.x - p.x) * u; p.z += (l.top.z - p.z) * u; y += (l.top.y - y) * u + Math.sin(k * Math.PI) * .7; }
    me.x = p.x; me.z = p.z; me.y = me.eyeY = l.y0; me.up = Math.max(.01, y - l.y0); me.v = me.vy = me.speed = 0; me.face = l.face;
  }
  // Hands and feet go to the rungs in turn: right hand with left foot.
  limbs(body) {
    const l = this.l; if (!l) return; const s = body.scale.x, b = body.userData.bones, turn = this.h / RUNG * Math.PI, free = !this.carry(), dx = -Math.sin(l.face), dz = -Math.cos(l.face), slope = (l.lean || 0) / (l.y1 - l.y0);
    for (const [n, q, thigh, shin, foot] of [[1, 0, b.lL, b.sL, b.ftL], [-1, Math.PI, b.lR, b.sR, b.ftR]]) { const k = .5 + .5 * Math.sin(turn + q); thigh.rotation.z += .35 + .75 * k; shin.rotation.z -= .5 + 1.05 * k; foot.rotation.z += .25 + .2 * k;
      if (n < 0 && !free) continue; const r = 1 - k, up = (1.55 + r * .75) * 1.72 * s, y = l.y0 + this.h + up, u = (this.h + up) * slope; to.set(l.x + dx * u + dz * n * .55 * -1, y, l.z + dz * u + dx * n * .55); this.reachTo(body, n > 0 ? 'L' : 'R', to, this.in * (this.over ? 1 - this.over.k : 1)); }
  }
}
