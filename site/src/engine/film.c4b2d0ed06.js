// Plays the scenes of the game as a film, from outside a mission: no points, no questions, nothing saved. Used by the Mishnayos view.
// A place in the film is a mission and one of its steps, because every scene in the game already belongs to one. Coming there does silently what the steps before it do.
//   await film.show({ mission, step, seed, part: [0, .5], view }, seconds)
// `part` is how much of the step's scene is played, so that several lines of text can share one scene. With `view` instead, the camera looks at a place while the step waits.
//   view: { at: an aim, a spot or [x, y, z], from: [x, y, z], to: [x, y, z] }     from and to are measured from `at`, in amos: east, up, south
//   hour: the light of another hour than the scene has, only for this line (0 is sunrise, 23.6 about dawn)
// `o` is what main.js gives it: the running game.
import * as THREE from '../../vendor/three.module.min.js';
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export class Film {
  constructor(o) { Object.assign(this, { o, on: false, paused: false, speed: 1, box: null, rate: 1, stop: 1, shot: null, id: null, turn: 0, wait: null }); }
  // `box` is the part of the window for the picture, as fractions: { x, y, w, h }.
  open(box) { if (!this.on) { this.on = true; this.o.enter(); } Object.assign(this, { paused: false, id: null, shot: null, first: true }); this.frame(box); }
  frame(box) { this.box = box; this.o.size(); }
  close(then) { if (!this.on) return; this.turn++; Object.assign(this, { on: false, box: null, wait: null, shot: null, id: null }); this.o.leave(then); this.o.size(); }
  pause() { this.paused = true; } resume() { this.paused = false; }
  // Gives true when it was shown to its end, and false when something else was asked for meanwhile.
  show(q, seconds = 3, most = 1, from = 0) { // `most` is how much faster than usual a scene may go to fit into the seconds, and `from` how much of it was shown before (0 to 1)
    const turn = ++this.turn; this.wait?.(false); this.wait = null; this.paused = false; const { step, part, view, hour } = q; if (step && this.day != null) { this.o.hour(this.day); this.day = null; } if (step) this.seek(q); if (hour != null) { this.day = this.o.hour(); this.o.hour(hour); }
    return new Promise(ok => {
      this.wait = ok; this.left = seconds * (1 - from); this.long = seconds; this.stop = 1; this.shot = view ? this.look(view) : null;
      if (part) { const [a, b] = part, p = this.o.perf(), s = this.o.mission().step; if (!p || p.film !== s.id || p.t > b * p.len || p.t < a * p.len - .1) { this.o.clear(); this.o.perform({ ...s, rush: false }, () => {}); const n = this.o.perf(); n.film = s.id; n.t = a * n.len; }
        const n = this.o.perf(); this.stop = Math.min(b, .985) /* a scene that is over would be gone from the picture, while the line may still be read */; this.rate = Math.min(most, Math.max(.35, (b - a) * n.len / seconds)); if (from) n.t = Math.max(n.t, Math.min(this.stop * n.len, a * n.len + from * seconds * this.rate)); } else if (this.o.perf()) this.o.clear();
      if (turn !== this.turn) ok(false);
    });
  }
  seek(q) { this.seeking = true; try { this.find(q); } finally { this.seeking = false; } if (this.begins) this.o.run(this.begins); } // `seeking` tells the effects to happen at once
  find({ mission, step, seed = 1 }) {
    const o = this.o; let fresh = false; this.begins = null; if (this.id !== mission || this.seed !== seed || o.index(step) < o.mission().i) { o.clear(); o.load(mission, seed); this.id = mission; this.seed = seed; this.first = fresh = true; o.step(1 / 60); }
    const to = o.index(step); if (to < 0) throw Error(`${mission} has no step called "${step}".`); const m = o.mission(); if (m.i === to && !fresh) return; o.clear();
    while (m.i < to) { const s = m.step; if (m.i >= 0 && s.effect) o.run(s.effect); m.go(m.i + 1); if (m.i < to) { if (m.step.effect0) o.run(m.step.effect0); o.stand(m.step); o.step(.05); } } const here = m.step; this.begins = here.effect0; o.stand({ ...here, aim: here.aim || here.at }); for (let i = 0; i < 100; i++) o.step(.05); // the people and animals of the mission come to their places
  }
  look(v) { const p = this.o.place(v.at), a = v.from, b = v.to || a, n = new THREE.Vector3(...p), l = v.look || [0, 0, 0]; return { a: n.clone().add(new THREE.Vector3(...a)), b: n.clone().add(new THREE.Vector3(...b)), at: n.add(new THREE.Vector3(...l)) }; }
  // How far a scene may go now, called by the game for every bit of time.
  clamp(p, t) { return this.on ? Math.min(t, this.stop >= 1 ? p.len : this.stop * p.len) : t; }
  // One picture: moves time on, unless it is paused.
  tick(dt) {
    if (this.paused) return; let left = dt * this.speed; while (left > 1e-4) { const d = Math.min(.05, left); left -= d; this.o.step(d); this.left -= d; }
    const p = this.o.perf(); if (this.wait && this.left <= 0 && (!p || p.t >= this.stop * p.len - 1e-3)) { const f = this.wait; this.wait = null; f(true); }
  }
  // The camera between the scenes. True when it is placed, or stays where the last scene left it.
  camera(cam) {
    if (this.shot) { const k = ease(1 - this.left / this.long); cam.position.lerpVectors(this.shot.a, this.shot.b, k); cam.lookAt(this.shot.at); this.first = false; return true; }
    if (this.o.perf()) { this.first = false; return false; } return !this.first;
  }
}
