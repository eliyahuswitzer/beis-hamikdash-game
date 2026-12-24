// Playing and watching the same avodah, each with its own place. While the player watches, the place where he was playing waits, and the other way around.
// A place is {kind: 'play' | 'watch', i, state, history}, all plain data, so it is written down with the mission and is still there after a refresh.
// `o` gives {place(): {i, state, history} of now, go(place): open that place and go on in its way, show()}.
export class Tracks {
  constructor(o) { this.o = o; this.clear(); }
  clear() { this.kind = 'play'; this.other = null; }
  // The step where he can go on playing, or watching, and 0 when there is none. A place for watching counts only while it is ahead of him.
  get play() { return this.other?.kind === 'play' ? this.other.i + 1 : 0; }
  watch(i) { return this.other?.kind === 'watch' && this.other.i > i ? this.other.i + 1 : 0; }
  // Watching begins. Where he was playing is kept.
  begin() { if (this.kind === 'watch') return; this.other = { kind: 'play', ...structuredClone(this.o.place()) }; this.kind = 'watch'; }
  swap() { const to = this.other; if (!to) return false; const at = this.o.place(); this.other = at ? { kind: this.kind, ...structuredClone(at) } : null; this.kind = to.kind; this.o.go(structuredClone(to)); return true; }
  save() { return { kind: this.kind, other: this.other }; }
  load(d) { this.clear(); if (d?.kind) Object.assign(this, { kind: d.kind, other: d.other || null }); }
}
