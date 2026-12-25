// "Watch it done": the avodah goes on by itself, at any speed, and the player only looks. He can take over at any moment.
// It walks the same way as the arrows and does each step the way it should be done. What was only watched gives no points and no credit.
// `o` gives {me, ctl, ui, thoughts, mission(), perf(), door(), push(door), changed(on), pass(): do this step at once}.
export const FAST = [1, 2, 4, 8, 16];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), LOOK = 3, GIVE_UP = 9;
const FREE = /^(KeyG|KeyV|KeyB|KeyX|KeyJ|KeyK|KeyL|KeyQ|KeyU|Bracket|Equal|Minus|Numpad(Add|Subtract)|Shift|Control|Alt|Meta|Tab|Escape|Enter|F\d)/; // these keys leave it running
export class Auto {
  constructor(o) {
    Object.assign(this, { o, on: false, speed: 2 }); this.reset();
    addEventListener('keydown', e => { if (this.on && !FREE.test(e.code) && !e.ctrlKey && !e.metaKey) this.stop(); }, true);
    for (const id of ['hud', 'main', 'more', 'act', 'skip', 'jump', 'crouch', 'thoughts']) document.getElementById(id).addEventListener('pointerdown', () => this.stop(), true);
  }
  reset() { Object.assign(this, { wait: 0, still: 0, at: '', beat: 0, look: 0, best: 1e9, yaw: null, go: null }); }
  start() { const m = this.o.mission(); if (this.on || !m?.step) return; this.on = true; this.reset(); this.o.changed(true); }
  stop() { if (!this.on) return; const m = this.o.mission(); if (m && this.o.perf()) m.aided = m.step; this.on = false; this.go = null; this.o.ctl.btn = false; this.o.changed(false); }
  // A scene that began while he watched counts as watched, also when he takes over before it ends.
  toggle() { this.on ? this.stop() : this.start(); }
  // How he moves now, in the terms of the controls: forward and sideways as the view stands.
  read() { return this.go || { f: 0, s: 0, run: false }; }
  // Before every step of the world.
  tick(dt) {
    if (!this.on) return; const { me, ctl, ui } = this.o, m = this.o.mission(), s = m?.step, p = this.o.perf(); this.go = null; ctl.btn = false; if (!s) return this.stop();
    if (ctl.stick) return this.stop(); // a thumb on the screen wants to walk
    if (ui.modal) { if ((this.wait += dt) > this.reading()) { this.wait = 0; this.answer(m, s); } return; } this.wait = 0;
    if (this.at !== s.id + m.i) { this.at = s.id + m.i; this.beat = this.still = 0; this.best = 1e9; }
    if (p) { this.still = 0; if (p.rush > .5) ctl.btn = true; return; } // the blood can't wait
    if (m.busy) { this.still += dt; if (this.still > 40) { this.still = 0; this.o.pass(); } return; }
    if (m.ready(me)) {
      if (s.mind && !m.thought) { const c = this.o.thoughts.shown && this.o.thoughts.list?.find(q => q.id === null && !q.stray); if (c && (this.beat += dt) > .7) { this.o.thoughts.pick(c); this.beat = 0; } else if (!c && (this.still += dt) > 3) this.o.pass(); return; }
      this.beat += dt; if (this.beat > .6) ctl.btn = this.beat % .6 < .3; if (this.beat > GIVE_UP) { this.beat = 0; this.o.pass(); } return;
    }
    if (s.type === 'game') return this.o.pass(); // a game is for playing
    if (s.type === 'watch' && m.told) { this.still = 0; return; }
    if (this.o.climbing()) { this.still = 0; m.route(me); return; }
    const q = m.route(me)[0]; if (!q) return; const dx = q.x - me.x, dz = q.z - me.z, l = Math.hypot(dx, dz), left = m.route(me).reduce((a, w) => { a.d += Math.hypot(w.x - a.x, w.z - a.z); a.x = w.x; a.z = w.z; return a; }, { d: 0, x: me.x, z: me.z }).d, back = s.type === 'backout', want = back ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz);
    // Whoever turns the view himself keeps it for a moment.
    if (this.yaw != null && Math.abs(wrap(ctl.yaw - this.yaw)) > .004) this.look = LOOK; this.look = Math.max(0, this.look - dt); if (back) ctl.yaw = want; else if (!this.look) ctl.yaw += wrap(want - ctl.yaw) * Math.min(1, dt * 4); this.yaw = ctl.yaw;
    const a = wrap(want - ctl.yaw), way = back ? -1 : 1; this.go = { f: way * Math.cos(a), s: way * -Math.sin(a), run: l > 9 && !back }; // straight at it, wherever the view looks
    if (left < this.best - .5) { this.best = left; this.still = 0; } else if ((this.still += dt) > 1.5) { const d = this.o.door(); if (d) { this.o.push(d); this.still = 0; } else if (this.still > GIVE_UP) { this.still = 0; this.best = 1e9; this.o.pass(); } }
  }
  // Long enough to read what stands there.
  reading() { return Math.max(1.8, Math.min(9, (document.getElementById('sheet').innerText.length || 0) * .035)); }
  answer(m, s) {
    const box = document.getElementById('sheet'), keys = [...box.querySelectorAll('[data-key]')], ch = m.busy && !s.mind && s.choices; if (ch && keys.length === ch.length) { const i = ch.findIndex(c => !c.id && !c.rule && !c.miss); return keys[Math.max(0, i)].click(); }
    (m.busy && s.talk ? keys[0] : box.querySelector('[data-esc]') || box.querySelector('.go') || keys[0])?.click();
  }
}
