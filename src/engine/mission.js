import { PLACES } from '../data/places.js';
import { Turns } from './turns.js';
// Runs a mission's steps in order and keeps the score. Knows nothing about any one building or korban.
const near = (p, s) => (p.y == null || s.y == null || Math.abs(p.y - s.y) < 2.4) && (s.hw ? Math.abs(p.x - s.x) < s.r && Math.abs(p.z - s.z) < s.hw : Math.hypot(p.x - s.x, p.z - s.z) < s.r);
const SPILT = [['Rambam, Pesulei Hamukdashin 1:26', 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrifices_Rendered_Unfit.1.26'], ["Ma'aseh Hakorbanos 4:8", 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrificial_Procedure.4.8']];
const LATE = [['Zevachim 2:1', 'https://www.sefaria.org/Mishnah_Zevachim.2.1'], ["Rambam, Pesulei Hamukdashin 1:25-26", 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrifices_Rendered_Unfit.1.25-26']];
// A wrong thought when some of the blood has already been put on the outer Mizbeach the right way.
const LATER = { lines: ['The first time is what counts, so this thought changes nothing about the korban. Still, the Rambam writes that whoever has a wrong thought about a korban breaks a lav.'], src: [['Rambam, Pesulei Hamukdashin 17:1', 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrifices_Rendered_Unfit.17.1'], ['Rambam, Pesulei Hamukdashin 18:1', 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrifices_Rendered_Unfit.18.1']] };
export class Mission {
  constructor(def, plan, ui, fx) { Object.assign(this, { def, plan, ui, fx, i: -1, results: [], flags: new Set(), missed: false, busy: false, held: 0, fines: [], picks: [], order: [0, 1, 2, 3] }); this.turns = new Turns(this); }
  // At the corners of the Mizbeach the step follows the order he really goes in.
  // Whoever began to throw at the southwest corner does the northeast after it.
  get step() { let s = this.def.steps[this.i]; if (s?.show === 'throwBlood' && this.flags.has('swap')) { const sw = s.at === 'neCorner', to = sw ? 'swCorner' : 'neCorner'; s = { ...s, at: to, aim: to, title: s.title.replace(/northeast|southwest/, sw ? 'southwest' : 'northeast'), done: sw ? `${PLACES['zerikah-order'].what} ${PLACES['zerikah-order'].fix}` : s.done }; } const c = s?.corner == null ? null : this.order[s.corner]; return c == null || c === s.corner ? s : { ...s, at: `corner${c}`, aim: `horn${c}`, title: s.title.replace(/(south|north)(east|west)/, ['southeast', 'northeast', 'northwest', 'southwest'][c]) }; }
  get spots() { return this.plan.spots; }
  get score() { return this.results.reduce((a, r) => a + (r.hidden ? 0 : r.got), 0) + this.fines.reduce((a, f) => a + f.points, 0); }
  // How many steps were only watched.
  get seen() { return this.results.filter(r => r.watched).length; }
  get max() { return this.def.steps.reduce((a, s) => a + s.points, 0); }
  save() { return { i: this.i, id: this.step?.id, results: this.results, flags: [...this.flags], fines: this.fines, picks: this.picks, after: this.after, order: [...this.order], outcome: this.outcome, wrongAt: this.wrongAt, met: this.met, kind: [...(this.kind || [])], missed: this.missed, leg: this.leg, turned: this.turned, seenVia: this.seenVia, paid: this.paid, logged: this.logged, watched: this.watched }; }
  load(d) {
    const over = d.i >= this.def.steps.length, i = over ? d.i : this.def.steps.findIndex(s => s.id === d.id); if (i < 0 && !this.def.free) return false;
    Object.assign(this, { results: d.results, flags: new Set(d.flags), fines: d.fines || [], picks: d.picks || [], after: d.after || null, order: d.order || [0, 1, 2, 3], outcome: d.outcome || null, wrongAt: d.wrongAt ?? null, met: d.met, kind: new Set(d.kind), busy: false, lost: false, watched: d.watched }); this.paid ||= d.paid; this.logged ||= d.logged;
    if (this.def.free) { this.i = 0; return true; } this.go(i); Object.assign(this, { missed: !!d.missed, leg: d.leg || 0, turned: d.turned || 0, seenVia: !!d.seenVia }); return true;
  }
  go(i) {
    Object.assign(this, { i, thought: null, missed: false, way: null, turned: 0, wait: 0, held: 0, leg: 0, seenVia: false, told: false }); const s = this.step;
    this.ui.goal(s, this); const n = this.def.note, past = n && this.def.steps.findIndex(q => q.id === n.after); this.ui.note(s && n && i > past && this.fx.easy() ? n : null); if (!s) return this.end();
    if (s.grant) this.flags.add(s.grant); if (s.revoke) this.flags.delete(s.revoke); if (s.effect0) this.fx.run(s.effect0);
  }
  // The last page. A pack may have something to say first, and if the player goes back in time meanwhile, the page doesn't come.
  async end() { const n = this.ends = (this.ends || 0) + 1, done = () => { if (!this.def.free) this.ui.finish(this); this.fx.emit?.('end', { mission: this }); }; this.closing = []; if (this.def.free || !this.fx.before) return done(); await this.fx.before('finish', { mission: this }); if (n === this.ends && !this.step && this.fx.running(this)) done(); }
  rewind(id) { const i = this.def.steps.findIndex(s => s.id === id), was = this.score; if (this.i <= i) return; this.results.length = i; this.fx.emit?.('score', { points: this.score - was, text: 'The korban was lost, and that part starts again', total: this.score }); this.flags.clear(); this.ui.score(this); this.go(i); } // when the korban is lost, that part starts again
  // The step counts as done the way it should be, and gives no points.
  skip(watched) {
    const s = this.step; this.results.push({ id: s.id, got: 0, of: s.points, skipped: true, watched }); this.fx.emit?.('step', { step: s, got: 0, of: s.points, skipped: true, watched }); if (s.effect) this.fx.run(s.effect); if (s.talk) this.met = true;
    if (s.settle) { const r = this.outcome = this.def.settle(this.picks); for (const q of this.results) q.hidden = false; this.fx.emit?.('settled'); if (r.points < 0) this.fine(r.points, r.title, r.src); this.ui.score(this); if (r.stop || r.points < 0) return this.ui.outcome({ title: r.title, points: r.points, lines: r.lines, src: r.src }, () => this.go(r.stop ? this.def.steps.length : this.i + 1)); }
    this.go(this.i + 1);
  }
  // Something was done in the wrong place. What spoils the korban ends it. Otherwise `then` goes on.
  stray(r, then) {
    const s = this.step; if (r.stop) { this.wrongAt = this.i; this.results.push({ id: s.id, got: 0, of: s.points }); for (const q of this.results) q.hidden = false; this.outcome = { ...r }; this.fx.emit?.('settled'); }
    this.fine(r.points, r.title, r.src); this.busy = true; this.ui.outcome(r, () => { this.busy = false; if (r.stop) this.go(this.def.steps.length); else then(); });
  }
  // The step is over, but it was not done where it belongs, so it gives nothing.
  forgo() { const s = this.step; if (s.settle) { this.lost = true; return this.finish('Only one of the two throws reached its corner.', 1, s.src); } this.results.push({ id: s.id, got: 0, of: s.points, lost: true }); this.fx.emit?.('step', { step: s, got: 0, of: s.points }); if (s.effect) this.fx.run(s.effect); this.go(this.i + 1); }
  swap() { this.flags.add('swap'); const r = PLACES['zerikah-order']; this.fine(r.points, 'Began at the southwest corner', r.src); this.act(this.step); }
  // The step where it went wrong, or -1 when nothing ended or spoiled the korban.
  mistake() { if (this.wrongAt != null) return this.wrongAt; const p = this.outcome?.points < 0 && this.picks.find(q => q.id); return p ? this.def.steps.findIndex(s => s.id === p.step) : -1; }
  fine(points, act, src) { if (points > 0 && this.fx.watching?.()) return; this.fines.push({ points, act, src, at: this.i }); this.ui.score(this); this.fx.emit?.('score', { points, text: act, src, step: this.step?.id, total: this.score }); }
  // The turns still ahead of the player, ending at the target. When something is in the way of the next one, `nav` finds a way there first.
  route(p) {
    const rail = this.rail(p); if (rail) return rail;
    const lift = this.fx.ladder?.(this.spots[this.step?.at]), on = this.ahead(p), way = !lift && lift !== false && on.length ? this.turns.way(p, this.spots[this.step.at]) : null, rest = lift === false ? [] : lift ? [lift] : way ? [...way.filter((q, i) => i || Math.hypot(q.x - p.x, q.z - p.z) > 1.6), ...on] : on; if (!rest.length || way && this.turns.high(p) || !this.nav || this.nav.phys.under(p.x, p.z, p.y) != null || (rest[0].door && Math.hypot(rest[0].x - p.x, rest[0].z - p.z) < 16)) return rest; // a turn with `door` leads through a door that is too narrow for nav
    const q = rest[0], c = this.way; if (!c || c.q.x !== q.x || c.q.z !== q.z || Math.hypot(c.x - p.x, c.z - p.z) > 1.5) this.way = { q, x: p.x, z: p.z, pts: this.nav.path(p, q) }; while (this.way.pts.length && Math.hypot(this.way.pts[0].x - p.x, this.way.pts[0].z - p.z) < 1.2) this.way.pts.shift(); return [...this.way.pts, ...rest];
  }
  // The way along the sovev, which is one amah wide: up the ramp, over the small ramp on its east side, and around to the right. After the last corner `exit` leads over the small ramp on the west side. Null when it is not needed.
  rail(p) {
    const { corners: L, exit: X = [] } = this.plan, s = this.step; if (!s || !L?.length) return null; const pt = q => ({ x: q[0], z: q[1] }), V = L.map(pt), W = [...V, ...X.map(pt)], top = L.at(-1)[2], first = L.length - 4, goal = s.corner != null ? first + this.order[s.corner] : -1; if (goal < 0 && (Math.abs(p.y - top) > .8 || top > this.turns.top - 1)) return null; // in the Mishkan the corners are on the top itself
    let at = null; for (let i = 0; i < W.length - 1; i++) { const a = W[i], b = W[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz))), d = Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z); if (!at || d < at.d - .01) at = { i, d, past: Math.hypot(a.x - p.x, a.z - p.z) }; }
    const ramp = at.i < 2 && at.d < 13.5 && p.y > L[0][2] + .6 && p.y < top + 2, on = ramp || (at.d < 2.5 && Math.abs(p.y - top) < .8), far = q => Math.hypot(q.x - p.x, q.z - p.z) > .8;
    if (goal < 0) { if (!on || at.i < 2 || this.plan.walk.some(w => w.slope && p.x > w.x0 && p.x < w.x1 && p.z > w.z0 && p.z < w.z1)) return null; // on the great ramp he is past it, also where the sovev runs close beside
      return at.i > first || at.i === first && at.past > 2 ? [...W.slice(at.i + 1).filter((q, i) => i || far(q)), ...this.ahead(p)] : [...V.slice(1, at.i + 1).reverse().filter((q, i) => i || far(q)), ...this.ahead(p)]; }
    if (!on) { const q = V[p.y > top + .8 ? 1 : 0]; return [...(this.nav?.path(p, q) || []).filter(far), ...V.slice(p.y > top + .8 ? 1 : 0, goal + 1).filter((v, i) => i || Math.hypot(v.x - p.x, v.z - p.z) > 1.5)]; } // at the foot of the ramp the next point is up on it
    const keep = l => l.filter((q, i) => i === l.length - 1 || i || far(q)); if (at.i + 1 <= goal) return keep(V.slice(at.i + 1, goal + 1)); if (at.i === goal && at.past < 5 || !X.length) return keep(V.slice(goal, at.i + 1).reverse());
    return keep([...W.slice(at.i + 1), ...V.slice(1, goal + 1)]); // he is past it, so he goes on around
  }
  ahead(p) {
    const s = this.step; if (!s) return []; const pts = [...(!s.direct && this.plan.routes[s.id] || []), this.spots[s.at]].map(q => Array.isArray(q) ? { x: q[0], z: q[1] } : q);
    const level = q => q.y == null || !q.near || Math.abs(p.y - q.y) < 3; // a turn in a tunnel has `near` and `y`, since someone above it hasn't come to it yet
    while (this.leg < pts.length - 1 && level(pts[this.leg]) && Math.hypot(p.x - pts[this.leg].x, p.z - pts[this.leg].z) < (pts[this.leg].near || 9)) this.leg++;
    for (let i = this.leg; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), t = ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / l / l; if (t > .04 && t < 1 && level(a) && level(b) && Math.hypot(a.x + (b.x - a.x) * t - p.x, a.z + (b.z - a.z) * t - p.z) < (b.near || 14)) this.leg = i + 1; }
    return pts.slice(this.leg);
  }
  finish(say, part = 1, from = SPILT) {
    const s = this.step, th = this.thought, p = s.mind && this.picks.at(-1), none = p?.none && p.step === s.id, watched = !!this.fx.watching?.() || this.aided === s, got = this.lost || watched ? 0 : Math.round(s.points * part * (this.missed ? .5 : 1)) - (none ? 5 : 0), hidden = !watched && !!s.src && !!s.choices && s.mind; this.lost = false; this.results.push({ id: s.id, got, of: s.points, hidden, mind: s.mind, watched }); this.ui.score(this); this.fx.emit?.('step', { step: s, got, of: s.points, hidden, skipped: watched, watched });
    const line = say || (this.missed && s.wrongSay) || (none ? (th ? 'You did it while thinking about something else.' : 'You did it with nothing in mind.') : s.done); if (line) this.fx.narrate?.(line);
    this.ui.say(line, say ? from : s.src || s.source, hidden || watched || !s.points ? null : got); this.fx.run('chime'); if (s.effect) this.fx.run(s.effect);
    if (s.settle) { // the blood is on the Mizbeach, so the result is fixed
      const r = this.outcome = this.def.settle(this.picks); for (const q of this.results) q.hidden = false; this.fx.emit?.('settled'); const late = this.after?.length ? this.after : null; if (late) this.fine(-10, 'A wrong thought about a korban', LATER.src); if (r.points < 0 || r.points && !this.seen) this.fine(r.points, r.title, r.src); this.ui.score(this);
      const next = () => this.go(r.stop ? this.def.steps.length : this.i + 1), show = () => this.ui.outcome({ title: r.title, points: this.results.filter(q => q.mind).reduce((a, q) => a + q.got, 0) + r.points - (late ? 10 : 0), lines: late ? [...r.lines, ...late.map(q => `After the first time: ${q.text}`), ...LATER.lines] : r.lines, src: late ? [...r.src, ...LATER.src] : r.src }, next); this.busy = true; this.fx.after(() => { this.busy = false; show(); }); return;
    }
    this.go(this.i + 1);
  }
  // Some steps end with a talk or a choice. A wrong thought costs that step; what it does to the korban is settled later.
  close() {
    const s = this.step; if (!s.talk && !s.choices) return this.finish(); this.busy = true; const end = spilt => { this.busy = false; if (s.mind) this.mind(s); this.finish(this.spill(spilt)); }, done = skip => s.perform && !skip ? this.fx.perform(s, end, () => this.tooLate()) : end(); // the thought comes first, and then the player sees himself do it
    if (s.talk) return this.fx.speak(s.talk.who, s.talk.text), this.ui.ask(s.talk.who, s.talk.text, [{ text: s.talk.reply || 'I will remember', go: () => { this.fx.think(s.talk.reply || 'I will remember'); done(); } }, ...this.asks(s, done)], this.fx.easy() && !s.talk.reply ? 'What he said will stay in the corner of your screen.' : s.talk.note);
    if (s.mind) return done(); // what he has in mind he picked at the side, before he began
    const said = t => [...t.matchAll(/“([^”]+)”/g)].map(m => m[1]).join(' '), him = s.with && this.def.helpers?.find(h => h.id === s.with)?.name; if (him && s.ask.startsWith('“') || /^(?!The gates)(?:[^“]*[.!] |[^“:]{0,30}: )?“[A-Z]/.test(s.ask)) this.fx.speak(him || 'man', said(s.ask), { full: s.ask }); // what is in quotation marks is heard, also from somebody who is not a helper here
    const pick = c => { if (/^“[^”]+”$/.test(c.text)) this.fx.answer?.(said(c.text)); if (c.rule) { if (!this.fx.allowed()) { this.missed = true; this.ui.ask('Not like that', 'That would be assur, and it is turned off in your settings. Pick another.', s.choices.filter(o => !o.rule && !o.miss).map(o => ({ text: o.text, go: () => pick(o) }))); return; } }
      if (c.miss) { this.lost = true; return this.ui.ask('Not like that', c.miss, [{ text: 'Do it the right way', go: () => done() }]); }
      if (c.rule) { this.busy = false; this.fx.wrong(c.rule, c.text, () => { this.lost = true; done(true); }); return; } done(); };
    this.ui.ask(s.ask, /[?!.]$/.test(s.title) ? s.title : s.title + '.', s.choices.map(c => ({ text: c.text, mark: this.fx.easy() && c.mark, go: () => pick(c) })));
  }
  // The thought that counts is the one he had when the avodah was done. A stray thought is the same as nothing in mind.
  mind(s) { const c = this.thought; this.lost = !!c?.id; if (s.counted) { if (c?.id) (this.after ||= []).push({ step: s.id, text: c.text }); return; } this.picks.push(c && !c.stray ? { step: s.id, id: c.id, text: c.text } : { step: s.id, id: null, none: true }); }
  // Blood that ran out before the bowl was there. The first moment is free, and some loss costs points.
  spill(t) { if (!(t > 1.6)) return; this.fine(-2 * Math.ceil(t - 1.6), 'Let some of the blood spill'); return 'Some of it spilled. It is still kosher, since you caught the main blood, but try to catch it all.'; }
  tooLate() {
    const s = this.step; this.busy = false; this.wrongAt = this.i; this.results.push({ id: s.id, got: 0, of: s.points }); for (const q of this.results) q.hidden = false; const r = this.outcome = { stop: true, title: 'The blood spilled, and the korban is pasul', points: -50, lines: ['The dam hanefesh, the main blood that comes out at the shechitah, ran onto the floor before you held the bowl there. What drips afterward is dam hatamtzis, and it does not count.', 'Gathering the blood up from the floor does not help.', 'Next time, have the bowl ready.'], src: LATE };
    this.fx.emit?.('settled'); this.fine(r.points, r.title, r.src); this.busy = true; this.ui.outcome(r, () => { this.busy = false; this.go(this.def.steps.length); });
  }
  talkAgain(s, done) { this.busy = true; this.fx.speak(s.talk.who, 'So, back to the korban.'); this.ui.ask(s.talk.who, `“So, back to the korban.” ${s.talk.text}`, [{ text: s.talk.reply || 'I will remember', go: () => { this.fx.think(s.talk.reply || 'I will remember'); done(); } }, ...this.asks(s, done)], this.fx.easy() && !s.talk.reply ? 'What he said will stay in the corner of your screen.' : s.talk.note); }
  // What else he can talk about with the owner, each of them once.
  asks(s, done) {
    const back = () => this.talkAgain(s, done), list = [], asked = this.kind?.has('asked');
    if (s.talk.story && !asked) list.push({ text: s.talk.story, go: () => { (this.kind ||= new Set()).add('asked'); this.fx.ask(s.talk, back); } });
    if (s.talk.geo && !this.met) list.push({ text: 'Play Jewish geography', go: () => { this.met = true; this.fx.geo(s.talk, back); } });
    return list;
  }
  // At the corners he may also go to one whose turn hasn't come.
  early(p) { const s = this.step; return s?.corner == null ? -1 : this.order.findIndex((c, i) => i > s.corner && near(p, this.spots[`corner${c}`])); }
  ready(p) { const s = this.step; return !!s && !this.busy && !!s.verb && (this.early(p) > 0 || near(p, this.spots[s.at]) || (this.spots[s.at].any && Math.hypot(p.x - this.plan.aims[s.aim].x, p.z - this.plan.aims[s.aim].z) < 4.4)); }
  // Close enough to the next action to be thinking about it.
  soon(p) { const s = this.step, q = s && this.spots[s.at], o = s?.show === 'throwBlood' && s.at === 'neCorner' && !this.flags.has('swap') && this.spots.swCorner; return this.ready(p) || (!!o && near(p, { ...o, r: o.r + 3 })) || (!!q && (q.y == null || p.y == null || Math.abs(p.y - q.y) < 2.4) && Math.hypot(p.x - q.x, p.z - q.z) < (q.r || 2) + 5); }
  script(s) { this.busy = true; this.fx.pose(null); this.fx.script(s).then(left => { if (left || this.step?.id !== s.id || !this.fx.running(this)) return; this.busy = false; this.close(); }); }
  act(s) {
    if (s.face) this.fx.face(s.face); if (s.script) return this.script(s);
      if ((s.show || s.anim) && s.hold) { this.busy = true; this.fx.perform(s, spilt => { this.busy = false; if (spilt > 1.6) this.finish(this.spill(spilt)); else this.close(); }, () => this.tooLate()); } else this.close(); // one press, and the player sees himself do it
  }
  // `press` is true while the action key is down. Short actions fire once; longer ones fill a ring.
  tick(p, yaw, dt, moved, press) {
    const s = this.step, S = this.spots; if (!s || this.busy) return;
    if (s.type === 'do') {
      if (s.auto && this.ready(p) && (this.wait += dt) > s.auto) return this.close(); // some things can't wait for the player
      if (!this.ready(p)) { this.held = 0; this.fx.pose(null); return; }
      if (!press) { this.fresh = true; this.held = 0; return; }
      if (!this.fresh) return; this.held += dt; if (this.held < .06) return; this.fresh = false; this.held = 0; const e = this.early(p); if (e > 0) { const o = this.order, c = o.splice(e, 1)[0]; o.splice(s.corner, 0, c); this.missed = true; return this.act(this.step); } return this.act(s);
    }
    else if (s.type === 'gate' || s.type === 'exit') { if (s.via && near(p, S[s.via])) this.seenVia = true; const l = near(p, S[s.at]), w = near(p, S[s.wrongAt]); if (l || w) { if (w || (s.via && !this.seenVia)) this.missed = true; this.finish(); } }
    else if (s.type === 'reach') { if (near(p, S[s.at])) this.finish(); }
    else if (s.type === 'game') { if (!s.at || near(p, S[s.at])) { this.busy = true; this.fx.game(s.game).then(r => { this.busy = false; if (r.part < (s.pass ?? 0)) this.missed = true; this.finish(r.say, r.part); }); } }
    else if (s.type === 'watch' && s.script) { if (near(p, S[s.at])) this.script(s); }
    else if (s.type === 'watch' && s.show) { if (near(p, S[s.at])) { this.busy = true; if (s.during) this.ui.say(s.during, s.src || s.source); this.fx.perform(s, () => { this.busy = false; this.finish(); }); } }
    else if (s.type === 'watch') { const q = S[s.at]; if (near(p, q) || this.told && near(p, { ...q, r: (q.r || 2) + 1 })) { // once it has begun he may stand a little outside the ring
      this.wait += dt; if (!this.told) { this.told = true; if (!s.quiet) this.fx.run('rise'); if (s.aim) this.fx.turn?.(s.aim); this.ui.say(s.during, s.src || s.source); } } if (this.wait > s.seconds) this.finish(); }
    else if (s.type === 'backout') { if (moved && p.x < S[s.at].x && Math.sin(yaw) < -.2 && moved.x > 0) this.turned += moved.x; if (near(p, S[s.at])) { if (this.turned > 3) this.missed = true; this.finish(); } }
  }
}
