import { ISSURIM } from '../../data/rules.js';
import { person, move, watch, talk } from '../../engine/actors.js';
import { Chase, SHUT } from './chase.js';
import { LAW, MISHKAN, OUT, ANSWERS, JUDGE, PAROCHES } from './texts.js';
import { WEEKDAYS } from './seats.js';
// What follows when the player goes in where he may not. Nobody stops him at the line: he runs in, people notice, kohanim run after him, and only when they catch him is he stopped.
// If two witnesses warned him, the matter goes to beis din. The points go at the moment he steps in, so going back in time leads to just before it.
const wait = s => new Promise(r => setTimeout(r, s * 1000)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), WORST = ['yisrael-20', 'yisrael-21', 'yisrael-22', 'kohen-10', 'yisrael-23', 'kohen-11'];
export class Law {
  constructor(w, seats) { Object.assign(this, { w, seats, now: null, chase: new Chase(w), n: 0, busy: false, armed: true, eye: new w.THREE.Vector3() }); }
  law(id) { return (this.w.choice.building.id === 'mishkan' && MISHKAN[id]) || LAW[id]; }
  get allowed() { return this.w.ui.on.allowed(); }
  // ---- going in. Gives true when this pack takes care of it
  cross(deeds, zone, id, inside) {
    const w = this.w, q = this.law(id), r = ISSURIM[id]; if (!q) return false; if (this.now?.rules.includes(id)) { inside(); return true; }
    const at = { x: w.me.x, z: w.me.z, face: w.me.face }, enter = answer => { this.begin(id, at, answer); inside(); w.emit('wrong', { rule: id }); w.score(r.points, r.act, q.src); };
    if (this.now) { enter(null); return true; } // while they run after him nobody asks him anything
    if (!q.warn) { w.ask('You may not go in here', q.ask, [{ text: 'Stop', esc: true, go() {} }, { text: 'Go in anyway', go: () => enter(null) }], null, q.src); return true; }
    this.chase.pair(); w.ask('Two witnesses warn you', q.warn, [{ text: 'Stop', esc: true, go: () => { this.send(); w.ui.say('You listened. Nothing was done, and nothing is lost.'); } },
      { text: '“I know, and I am doing it on that condition”', go: () => { w.answer('I know, and I am doing it on that condition'); enter('yes'); } }, { text: 'Say nothing, and do it', go: () => enter('silent') }], zone === 'traksin' ? PAROCHES.near : q.ask, q.src); return true;
  }
  begin(id, at, answer) { const c = this.now ||= { at, rules: [], points: 0, t: 0, answer: null }; c.rules.push(id); c.points += ISSURIM[id].points; c.last = id; c.since = 0; c.told = false; if (answer) c.answer = answer; }
  worst(c) { return this.law(c.rules.reduce((a, b) => WORST.indexOf(b) > WORST.indexOf(a) ? b : a)); }
  save() { return this.now && structuredClone(this.now); }
  load(d) { this.cancel(); this.now = d ? { ...structuredClone(d), t: 0 } : null; }
  // Everything back as it was: the kohanim stand where they stood, and nobody looks at the player.
  cancel() { this.n++; if (this.now && this.w.mission) this.w.mission.busy = false; this.now = this.hold = null; this.busy = false; this.send(); this.men?.forEach(p => this.drop(p)); this.men = null; document.body.classList.remove('court'); if (this.dark) { this.dark = false; document.body.classList.remove('hush'); } }
  send() { this.chase.send(); for (const [a, face] of this.turned || []) { a.home.face = face; if (a.g) watch(a.g, null); } this.turned = null; }
  drop(g) { this.w.scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); }
  hush(on) { this.dark = on; document.body.classList.toggle('hush', on); return wait(.7); }
  watch() { // those who stand near turn to look
    const me = this.w.me; this.turned ||= new Map(); for (const a of this.w.crowd.people) if (a.home && !a.group && dist(a, me) < 45) { if (!this.turned.has(a)) this.turned.set(a, a.home.face); a.home.face = Math.atan2(-(me.z - a.z), me.x - a.x); if (a.g) watch(a.g, this.eye); }
  }
  tick(dt, t) {
    const w = this.w, h = this.hold; if (h) { w.me.x = h.x; w.me.z = h.z; w.me.v = 0; } this.eye.set(w.me.x, w.me.y + 2.9 * w.scale, w.me.z); for (const p of this.men || []) move(p, 0, w.calm ? 0 : t, null, 0); this.curtain(); const c = this.now; if (!c) return; if (this.busy) return this.chase.hold(dt, t, this.eye);
    if (!w.live) return; const closed = !w.choice.role.enter.includes(w.zone); c.t += dt; c.since += dt;
    if (!c.entered) { if (closed) { c.entered = true; if (w.mission) w.mission.busy = true; this.chase.start(); } else { if (c.t > 6) this.cancel(); return; } } // the mission waits, and nothing is kept to go back to until this is over
    if (c.since > .8) this.watch(); if (!c.told && c.since > .9) { const q = this.law(c.last); c.told = true; w.sound.fx?.('gasp', { vol: .35 }); w.ui.say(q.seen, q.seenSrc || q.src); }
    if (!closed && !this.chase.men.length) return this.end(OUT.alone); // out again before anybody came
    const r = this.chase.tick(dt, t); if (r === 'caught') this.stop(); if (r === 'away') this.end(OUT.away);
  }
  // They have caught him, and one of them speaks quietly.
  stop() {
    const w = this.w, c = this.now, q = this.worst(c); this.busy = true; this.chase.stop(); w.me.v = 0; w.sound.fx?.('cloth'); w.speak('kohen', q.stop); const him = [...this.chase.men].sort((a, b) => dist(a.g.position, w.me) - dist(b.g.position, w.me))[0]?.g; if (him) talk(him, 3); const next = () => c.answer ? this.judge(c) : this.end(OUT.walked);
    w.ask('They caught you', `“${q.stop}”`, c.answer ? [{ text: 'Go with them', go: next }] : ANSWERS.map(([text, back]) => ({ text, go: () => { w.answer(text); w.speak('kohen', back); w.ask('They caught you', `“${back}”`, [{ text: 'Walk out with him', go: next }]); } })), null, q.src);
  }
  async end(how, more = [], also = []) {
    const w = this.w, c = this.now, n = this.n; this.busy = true; this.chase.stop(); const law = c.rules.map(id => this.law(id)), last = this.worst(c), led = how !== OUT.alone && how !== OUT.away; if (led) { await this.hush(true); if (n !== this.n) return; this.back(c.at, c.at.face + Math.PI); } this.send(); if (led) { await this.hush(false); if (n !== this.n) return; }
    const src = [...law.flatMap(q => q.src), ...also].filter((s, i, a) => a.findIndex(z => z[0] === s[0]) === i); this.show({ title: last.title, points: c.points, lines: [...(how ? [how] : []), ...last.lines, ...more], src });
  }
  show(o) { this.now = null; if (this.w.mission) this.w.mission.busy = false; this.busy = false; this.hold = null; this.w.ui.outcome(o, () => {}); }
  // ---- beis din
  // Asks one thing after another. It ends quietly when the player goes back in time or leaves.
  talk(title, who, line, options) { const w = this.w, n = this.n; w.speak(who, line.text); return new Promise(ok => w.ask(title, `“${line.text}”`, options.map(o => ({ text: o[0], go: () => n === this.n && ok(o) })), line.note, line.src)); }
  async trial(answer, kohen, disputed) {
    const w = this.w, c = w.plan.court, n = this.n, gone = () => n !== this.n; this.busy = true; await this.hush(true); if (gone()) return false; this.send(); w.put(c.stand.x, c.stand.z, Math.PI / 2);
    this.men = c.witnesses.map((q, i) => { const p = person(kohen ? 'kohen' : 'man', 11 + i * 3, w.scale); p.position.set(q.x, c.y, q.z); p.rotation.y = Math.PI; p.userData.near(0); w.scene.add(p); return p; }); await this.hush(false); if (gone()) return false;
    const E = 'The Sanhedrin', J = JUDGE.voice; await this.talk(E, J, JUDGE.ask, [['Listen to the witnesses']]); await this.talk('The witnesses', kohen ? 'kohen' : 'man', { text: answer === 'yes' ? JUDGE.yes : JUDGE.silent }, [['Go on']]);
    const said = await new Promise(ok => w.ask('You may speak', 'The elders look at you, and wait.', JUDGE.words.map(o => ({ text: o[0], go: () => ok(o) })))); if (gone()) return false; if (said !== JUDGE.words[2]) await w.answer(said[0]); await this.talk(E, J, { text: said[1], src: said[2] }, [['Go on']]);
    await this.talk(E, J, answer === 'yes' ? { ...JUDGE.guilty, note: disputed ? `${JUDGE.guilty.disputed} ${JUDGE.guilty.note}` : JUDGE.guilty.note } : JUDGE.free, [['Go on']]); await this.hush(true); await wait(1); if (gone()) return false; await this.hush(false); if (answer === 'yes') await this.talk(E, J, JUDGE.after, [['Go on']]); return !gone();
  }
  leave(at, face = at.face + Math.PI) { this.men?.forEach(p => this.drop(p)); this.men = null; this.back(at, face); }
  // He is led out and faces outward. Until the outcome is read he stays there, even if the player still holds a key down.
  back(at, face) { this.w.put(at.x, at.z, face); this.hold = { x: at.x, z: at.z }; }
  async judge(c) {
    const w = this.w, n = this.n, line = c.answer === 'yes' ? JUDGE.yesLine : JUDGE.silentLine; if (!this.seats.sits) { const day = w.choice.day.id, why = !w.plan.court ? 'elsewhere' : day === 'shabbos' ? 'shabbos' : WEEKDAYS.includes(day) ? 'late' : 'holy'; return this.end(null, [JUDGE[why]], JUDGE[`${why}Src`] ? [JUDGE[`${why}Src`]] : []); } if (!await this.trial(c.answer, true)) return; await this.hush(true); if (n !== this.n) return; this.leave(c.at); await this.hush(false); if (n !== this.n) return; const q = this.worst(c); this.show({ title: q.title, points: c.points, lines: [...q.lines, line], src: q.src });
  }
  // Another aveirah that two witnesses warned him about, from the list of things to do.
  deed(answer, rule, show) {
    // Where the punishment is a guess, or depends on something the game does not know, no beis din pronounces it.
    if (!rule.warn.includes('malkus') || rule.flags?.includes('GUESS') || /otherwise/i.test(rule.on) || !this.seats.sits) return false; const w = this.w, at = { x: w.me.x, z: w.me.z, face: w.me.face }, n = this.n;
    this.trial(answer, false, /own view|Raavad|according to the Rambam/i.test(rule.on)).then(async ok => { if (!ok) return; await this.hush(true); if (n !== this.n) return; this.leave(at, at.face); this.now = null; this.busy = false; await this.hush(false); if (n === this.n) { this.hold = null; show(() => {}); } }); return true;
  }
  // ---- the paroches. Where a building has no room behind it to walk into, the place is not shown.
  curtain() {
    const w = this.w, x = w.plan?.aims.west?.x; if (!w.plan?.court || w.plan.zones.some(z => SHUT.includes(z.id)) || x == null || !w.live || this.busy) return; const d = w.zone === 'heichal' ? w.me.x - x : 99; if (d > 6) { this.armed = true; return; } if (d > 1.7 || !this.armed || !this.allowed || (w.choice.role.id === 'gadol' && w.choice.day.id === 'yk')) return; this.armed = false;
    w.ask('The paroches', PAROCHES.text, [{ text: 'Step back', esc: true, go() {} }, { text: 'Go in behind them', go: () => this.kodesh() }], null, PAROCHES.src);
  }
  async kodesh() {
    const w = this.w, kohen = ['kohen', 'gadol'].includes(w.choice.role.id), r = ISSURIM[kohen ? 'kohen-11' : 'yisrael-23'], q = LAW[kohen ? 'kohen-11' : 'yisrael-23'], n = this.n, at = this.now?.at || w.plan.spots.heichalOut; this.busy = true; w.emit('wrong', { rule: kohen ? 'kohen-11' : 'yisrael-23' }); w.score(r.points, r.act, q.src);
    await this.hush(true); await wait(2.2); if (n !== this.n) return; this.send(); this.back(at, (at.face ?? 0) + Math.PI); await this.hush(false); if (n === this.n) this.show({ title: q.title, points: r.points, lines: q.lines, src: q.src });
  }
}
