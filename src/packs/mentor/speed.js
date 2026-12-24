// Points for going straight to the next thing without wandering off. Whoever enters the Azarah walks calmly (Rambam, Beis HaBechirah 7:5),
// so the time is enough for half of the usual walk, and walking faster or running earns nothing more.
// A step with a thought is never timed, because nobody should hurry a thought.
export const PER_STEP = 2, WALK = 8, SLACK = 6, FAR = 8; // points, amos in a second, seconds to spare, and the shortest way that is timed
export class Speed {
  constructor() { this.reset(); }
  reset() { this.prompt = {}; this.at = -1; this.clock = 0; this.par = 0; }
  // Seconds that the player could have walked. True once, when he seems to be lost.
  tick(dt, w) {
    const m = w.mission; if (m.i !== this.at) { this.at = m.i; this.clock = 0; const s = m.step; let l = 0, p = w.me; if (s.type === 'do' && !s.mind) for (const q of m.route(w.me)) { l += Math.hypot(q.x - p.x, q.z - p.z); p = q; } this.par = l > FAR ? SLACK + l / WALK : 0; }
    const was = this.clock; this.clock += dt; const late = this.par * 3 + 20; return this.par > 0 && was < late && this.clock >= late;
  }
  // Was this step done without delay? Doing it again after going back in time replaces the first try.
  done(step, whole) { const ok = this.par > 0 && this.clock <= this.par && whole; delete this.prompt[step.id]; if (ok) this.prompt[step.id] = true; return ok; }
  get count() { return Object.keys(this.prompt).length; }
}
