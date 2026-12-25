// Which way a kohen goes on the Mizbeach. Whoever goes up goes up on the right side of the ramp, turns to the right, goes around, and comes down on the left (Mishnah Zevachim 6:3; Rambam, Ma'aseh Hakorbanos 7:11).
// Three things are exceptions, all at the southwest corner: the water, the wine, and the olah of a bird when it is brought there (7:10-11; the game has no such step). He turns left, and goes back the way he came, because of the smoke (Zevachim 64a). Whoever goes around carries no wine; it is handed to him at that corner (7:12).
// A building gives `loop`: `c`, the middle of the fire, and `pts`, four places to pass on the top, southeast first. East is on the right for whoever comes up from the south.
const TAU = Math.PI * 2, DEG = Math.PI / 180, wrap = a => ((a % TAU) + TAU) % TAU, half = a => { a = wrap(a); return a > Math.PI ? a - TAU : a; }; // angles grow to the right
const SRC = [["Rambam, Ma'aseh Hakorbanos 7:11", 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrificial_Procedure.7.11'], ['Zevachim 6:3', 'https://www.sefaria.org/Mishnah_Zevachim.6.3']];
const WINE = [["Rambam, Ma'aseh Hakorbanos 7:11-12", 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrificial_Procedure.7.11-12'], ['Zevachim 64a', 'https://www.sefaria.org/Zevachim.64a']];
export const TELL = {
  left: 'On the Mizbeach every turn is to the right. You go around it to the right, and come down on the west side of the ramp.',
  down: 'The Mishnah says of all who go up on the Mizbeach that they go around it to the right, and come down on the left, which is the west side of the ramp.',
  wine: 'Three things turn left at the Mizbeach: the water, the wine, and the olah of a bird when it is brought at the southwest corner. You go back the way you came, so that the smoke does not spoil them.',
};
const POURED = ['wineCorner', 'sukkos-cups'];
const greatRamp = plan => plan.big ??= plan.walk.filter(w => w.slope).sort((p, q) => (q.x1 - q.x0) * (q.z1 - q.z0) - (p.x1 - p.x0) * (p.z1 - p.z0))[0];
export class Turns {
  constructor(mission) { this.m = mission; this.fresh(); }
  fresh() { this.sum = this.best = 0; this.last = null; this.up = false; }
  get plan() { return this.m.plan; }
  get top() { return this.plan.spots.fireSide?.y ?? 1e9; }
  angle(p) { const [x, z] = this.plan.loop.c; return Math.atan2(z - p.z, p.x - x); }
  // Standing on it, with `m` amos to spare around the four corners.
  within(q, m = 1.5) { const L = this.plan.corners.slice(-4); return q.x > Math.min(...L.map(c => c[0])) - m && q.x < Math.max(...L.map(c => c[0])) + m && q.z > Math.min(...L.map(c => c[1])) - m && q.z < Math.max(...L.map(c => c[1])) + m; }
  high(q) { if (!q || !this.within(q)) return false; const y = q.y ?? this.m.nav?.phys.floor(q.x, q.z, 1e5) ?? -1e9; return y > this.top - .8 && !this.onRamp({ ...q, y }); }
  onRamp(p) { const r = greatRamp(this.plan); return !!r && p.x > r.x0 && p.x < r.x1 && p.z > Math.min(r.z0, r.z1) + (p.y > this.top - .3 ? 1 : 0) && p.z < Math.max(r.z0, r.z1) + 1.5; }
  // Did he do anything up here since he came up, other than pour? A step where he only picks which way to turn is marked `turning`.
  worked() { const { def, i, spots } = this.m; for (let j = i - 1; j >= 0; j--) { const s = def.steps[j], q = spots[s.at]; if (!this.high(q)) return false; if (s.type === 'do' && !s.turning && !POURED.includes(s.at)) return true; } return false; }
  // Up only to pour, or on the way back from it.
  pouring() { const { step, i, def } = this.m, at = POURED.includes(step?.at) ? step : def.steps[i - 1]; return POURED.includes(at?.at) && !this.worked(); }
  // The points to walk to on the top and on the ramp before `goal`, or null where none are needed.
  way(p, goal) {
    const { loop } = this.plan, r = greatRamp(this.plan); if (!loop || !r || !goal) return null; const here = this.high(p), there = this.high(goal), foot = Math.max(r.z0, r.z1), edge = Math.min(r.z0, r.z1), w = Math.min(2.6, (r.x1 - r.x0) / 4), side = right => (r.x0 + r.x1) / 2 + ((r.x1 - r.x0) / 2 - w) * (right ? 1 : -1), pour = this.pouring();
    if (!here && !there) { const down = this.onRamp(p) && !this.onRamp({ ...goal, y: goal.y ?? -1e9 }) && p.z < foot - 2 && p.y > this.top - 7 && this.m.i && this.high(this.m.spots[this.m.def.steps[this.m.i - 1].at]); return down ? [{ x: side(false), z: foot + 1 }] : null; }
    if (!here) { const x = side(!pour), on = this.onRamp(p); return [...(on ? [] : [{ x, z: foot + 1 }]), ...(on && p.z < edge + 3 ? [] : [{ x, z: edge + 1 }])]; }
    const out = { x: side(pour ? false : !this.worked()), z: edge - .6 }, end = there ? goal : out, a = this.angle(p), ahead = wrap(this.angle(end) - a), left = TAU - ahead, tail = there ? [] : [out, { x: out.x, z: foot + 1 }];
    if (!there && left < 60 * DEG && (this.sum > 200 * DEG || p.x < out.x + Math.min(2, (r.x1 - r.x0) / 8))) return tail; // he has been around, and is only a little past the ramp
    if (pour || !this.worked() && !there || !there && ahead < 50 * DEG || there && left < 45 * DEG && Math.hypot(end.x - p.x, end.z - p.z) < 16) return tail;
    if (there && !this.worked() && left < 60 * DEG) return this.skirt(p, goal); const ring = this.ring(a, ahead, p); return there && !ring.length ? this.skirt(p, goal) : [...ring, ...tail];
  }
  ring(a, ahead, p) { return this.plan.loop.pts.map(([x, z]) => ({ x, z, d: wrap(this.angle({ x, z }) - a) })).filter(q => q.d < ahead - 8 * DEG && Math.hypot(q.x - p.x, q.z - p.z) > 1.1).sort((p, q) => p.d - q.d).map(({ x, z }) => ({ x, z })); }
  // The points that lead from `a` to `b` around the smaller fires, on the side of the big one. `b` itself isn't among them.
  skirt(a, b, deep = 0) {
    const hits = (f, p, q) => { for (let i = 0; i <= 30; i++) if (Math.max(Math.abs(p.x + (q.x - p.x) * i / 30 - f.x), Math.abs(p.z + (q.z - p.z) * i / 30 - f.z)) < 2.4) return true; return false; }, dist = f => Math.hypot(f.x - a.x, f.z - a.z);
    const f = deep < 4 && [...this.plan.fires].sort((p, q) => dist(p) - dist(q)).find(q => hits(q, a, b)); if (!f) return [];
    const x = f.x + 2.9 * Math.sign(this.plan.loop.c[0] - f.x), z = 2.7 * Math.sign(b.z - a.z), far = { x, z: f.z + z }, first = { x, z: f.z - z };
    return [...(hits(f, a, far) && Math.hypot(a.x - first.x, a.z - first.z) > 1.1 ? [...this.skirt(a, first, deep + 1), first] : []), far, ...this.skirt(far, b, deep + 1)];
  }
  // Watches where he goes, and tells him when he turned the wrong way. `carry` is what he holds.
  tick(p, carry) {
    const { m, plan } = this, k = plan.corners, s = m.step; if (!plan.loop || !k.length || !s || m.def.free) return;
    const up = p.y > k.at(-1)[2] - .6 && this.within(p) && !(p.y < this.top - .5 && this.onRamp(p)); if (!up) { if (this.up && this.onRamp(p) && this.did && this.sum < 200 * DEG && !m.fx.watching?.()) this.tell('down', SRC); this.did = false; return this.fresh(); }
    const a = this.angle(p), d = this.last == null ? 0 : half(a - this.last); this.last = a; this.up = true; if (Math.abs(d) > .5) { this.sum = this.best = 0; return; } // he was put somewhere else, by a rewind or a skip
    if (m.busy) return; this.sum += d; this.best = Math.max(this.best, this.sum); this.did ||= this.high(p) && this.worked(); if (m.fx.watching?.()) return;
    if (carry === 'jug' || this.pouring() && POURED.includes(s.at)) { if (this.sum > 75 * DEG) this.tell('wine', WINE); } else if (!this.pouring() && this.best - this.sum > 75 * DEG) this.tell('left', SRC);
  }
  // Each of these is said once in a mission. No source spells out that he goes around also for the coals or only to burn, so coming straight down costs nothing.
  tell(id, src) { const { m } = this, key = `turn-${id}`; if (m.flags.has(key)) return; m.flags.add(key); if (id !== 'down') m.fine(-5, id === 'wine' ? 'Turned right with the wine or the water' : 'Turned left on the Mizbeach', src); m.ui.say(TELL[id], src); m.fx.narrate?.(TELL[id]); }
}
