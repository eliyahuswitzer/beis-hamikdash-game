// Everything that gave or took points, in order. Each entry keeps the whole situation from just before it, so the player can go back to it.
// Going back drops nothing: the entries after that point wait, and can be reached again, until something new gives or takes points.
// `o` gives {take(): the situation as plain data, put(situation), ready(): whether this is a moment worth keeping}.
const MOST = 80;
export class History {
  constructor(o) { this.o = o; this.clear(); }
  clear() { this.list = []; this.at = 0; this.tip = null; this.still = null; this.wait = 0; }
  // Called every frame. A quiet moment is kept a few times a second, and becomes the "just before" of what comes next.
  tick(dt) { if ((this.wait -= dt) > 0 || !this.o.ready()) return; this.wait = .35; this.still = this.o.take(); }
  add(e) {
    if (!this.still) this.still = this.o.take(); this.list.length = this.at; this.tip = null; this.list.push({ points: e.points, text: e.text, step: e.step, hidden: !!e.hidden, skipped: !!e.skipped, watched: !!e.watched, src: e.src || null, total: e.total, before: this.still }); if (this.list.length > MOST) this.list.shift(); this.at = this.list.length;
  }
  open() { for (const e of this.list) e.hidden = false; } // what a thought was worth is known only once the result is fixed
  // To just before entry `i`. One past the last entry is where he was when he went back.
  go(i) {
    if (i === this.at || i < 0 || i > this.list.length) return false; const to = i === this.list.length ? this.tip : this.list[i].before; if (!to) return false;
    if (this.at === this.list.length) this.tip = this.o.now(); this.at = i; this.still = to; this.wait = 1; if (i === this.list.length) this.tip = null; this.o.put(structuredClone(to)); return true;
  }
  // The last mistake: the step that spoiled the korban, or else the last thing that took points.
  mistake(step) { for (let i = this.at - 1; i >= 0; i--) if (step ? this.list[i].step === step : this.list[i].points < 0) return i; return -1; }
  save() { return { list: this.list, at: this.at, tip: this.tip }; }
  load(d) { this.clear(); if (!d || !Array.isArray(d.list)) return; this.list = d.list; this.at = Math.min(d.at, d.list.length); this.tip = d.tip || null; }
}
