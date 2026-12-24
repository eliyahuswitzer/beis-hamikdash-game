import { ISSURIM } from '../../data/rules.js';
import { person, move, watch, talk } from '../../engine/actors.js';
import { Nav } from '../../engine/nav.js';
import { LAW, OUT, ANSWERS, JUDGE, PAROCHES } from './texts.js';
import { WEEKDAYS } from './seats.js';
// What follows when the player goes in where he may not. He gets in, people notice, somebody comes, and only then is he stopped.
// If two witnesses warned him, the matter goes to beis din. The points go at the moment he steps in, so going back in time leads to just before it.
const HALL = ['heichal', 'ulam'], PACE = 11, wait = s => new Promise(r => setTimeout(r, s * 1000)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export class Law {
  constructor(w, seats) { Object.assign(this, { w, seats, now: null, kohanim: [], n: 0, busy: false, armed: true, eye: new w.THREE.Vector3() }); }
  get allowed() { return this.w.ui.on.allowed(); }
  // ---- going in. Gives true when this pack takes care of it
  cross(deeds, zone, id, inside) {
    const w = this.w, q = LAW[id], r = ISSURIM[id]; if (!q || !w.plan.court) return false; if (this.now?.rules.includes(id)) { inside(); return true; }
    const at = { x: w.me.x, z: w.me.z, face: w.me.face }, enter = answer => { this.begin(id, at, answer); inside(); w.emit('wrong', { rule: id }); w.score(r.points, r.act, q.src); };
    if (!q.warn) { w.ask('You may not go in here', q.ask, [{ text: 'Stop', esc: true, go() {} }, { text: 'Go in anyway', go: () => enter(null) }], null, q.src); return true; }
    this.pair(); w.ask('Two witnesses warn you', q.warn, [{ text: 'Stop', esc: true, go: () => { this.send(); w.ui.say('You listened. Nothing was done, and nothing is lost.'); } },
      { text: '“I know, and I am doing it on that condition”', go: () => { w.answer('I know, and I am doing it on that condition'); enter('yes'); } }, { text: 'Say nothing, and do it', go: () => enter('silent') }], q.ask, q.src); return true;
  }
  begin(id, at, answer) { const c = this.now ||= { at, rules: [], points: 0, t: 0, answer: null }; c.rules.push(id); c.points += ISSURIM[id].points; c.last = id; c.t = 0; c.told = c.entered = c.out = false; if (answer) c.answer = answer; }
  save() { return this.now && structuredClone(this.now); }
  load(d) { this.cancel(); this.now = d ? { ...structuredClone(d), t: 0 } : null; }
  // Everything back as it was: the kohanim stand where they stood, and nobody looks at the player.
  cancel() { this.n++; this.now = this.hold = null; this.busy = false; this.send(); this.men?.forEach(p => this.drop(p)); this.men = null; document.body.classList.remove('court'); if (this.dark) { this.dark = false; document.body.classList.remove('hush'); } }
  send() { const c = this.w.crowd; for (const k of this.kohanim) { this.drop(k.g); if (c.people === k.list) c.people.push(k.from); } this.kohanim = []; for (const [a, face] of this.turned || []) { a.home.face = face; if (a.g) watch(a.g, null); } this.turned = null; }
  drop(g) { this.w.scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); }
  hush(on) { this.dark = on; document.body.classList.toggle('hush', on); return wait(.7); }
  // The two who warn a Kohen are kohanim themselves, since nobody else stands here. They stay at the entrance, and see everything.
  pair() { const w = this.w, a = w.me.face; this.send(); for (const d of [-1, 1]) { this.call(); const k = this.kohanim.at(-1); if (!k) return; const x = w.me.x + Math.sin(a) * .6 + Math.cos(a) * d * 3.4, z = w.me.z + Math.cos(a) * .6 - Math.sin(a) * d * 3.4; k.g.position.set(x, w.phys.floor(x, z, w.me.y + 1.5) ?? w.me.y, z); k.g.rotation.y = Math.atan2(z - w.me.z, w.me.x - x); k.still = true; move(k.g, 0, 0, 'reach', .45); } }
  // One of the kohanim who stand in the Azarah leaves his place and walks over.
  call() {
    // His record leaves the crowd until he is back, so that he is not in two places.
    const w = this.w, c = w.crowd, from = c.people.filter(a => a.kind === 'kohen' && a.home && !a.group).sort((a, b) => dist(a, w.me) - dist(b, w.me))[0]; if (!from) return;
    c.people.splice(c.people.indexOf(from), 1); if (from.g) c.drop(from); const g = person('kohen', from.i, w.scale); g.position.set(from.x, from.y, from.z); g.rotation.y = from.face; w.scene.add(g); this.kohanim.push({ g, from, list: c.people, path: null, k: 0, side: this.kohanim.length });
  }
  walk(k, dt, t) {
    const w = this.w, me = w.me, p = k.g.position, hall = HALL.includes(w.zone), gate = w.plan.spots.heichalOut, to = hall && gate ? { x: gate.x + 12, z: gate.z + (k.side % 2 ? 3 : -3) * Math.ceil(k.side / 2 + .5) } : me, far = dist(p, to); let go = 0; // nobody follows him into the Heichal or the Ulam
    if (far > (hall ? .6 : 2.6)) {
      k.look = (k.look || 0) - dt; if (!k.path || k.look < 0) { k.look = 1.2; this.nav ||= new Nav(w.phys, w.plan, []); k.path = [...this.nav.path({ x: p.x, z: p.z }, { x: to.x, z: to.z }), { x: to.x, z: to.z }]; }
      const q = k.path[0], l = q ? dist(p, q) : 0; if (q && l < .6 && k.path.length > 1) k.path.shift(); else if (q) { const v = Math.min(l, PACE * dt); p.x += (q.x - p.x) / (l || 1) * v; p.z += (q.z - p.z) / (l || 1) * v; w.phys.push(p, .5); p.y = w.phys.floor(p.x, p.z, p.y + 1.5) ?? p.y; k.g.userData.walk += v / w.scale * 1.1; go = 1; this.face(k.g, q, dt); }
    } else this.face(k.g, me, dt);
    k.k += (go - k.k) * Math.min(1, dt * 9); k.g.userData.near(w.cam.position.distanceTo(p)); move(k.g, k.k * .8, w.calm ? 0 : t, null, 0); return far < (hall ? 2 : 3.4); // into the Heichal he calls from the entrance
  }
  face(g, p, dt) { const r = Math.atan2(-(p.z - g.position.z), p.x - g.position.x) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 7); }
  watch() { // those who stand near turn to look
    const me = this.w.me; this.turned ||= new Map(); for (const a of this.w.crowd.people) if (a.home && !a.group && dist(a, me) < 45) { if (!this.turned.has(a)) this.turned.set(a, a.home.face); a.home.face = Math.atan2(-(me.z - a.z), me.x - a.x); if (a.g) watch(a.g, this.eye); }
  }
  tick(dt, t) {
    const w = this.w, h = this.hold; if (h) { w.me.x = h.x; w.me.z = h.z; w.me.v = 0; } this.eye.set(w.me.x, w.me.y + 2.9 * w.scale, w.me.z); for (const p of this.men || []) move(p, 0, w.calm ? 0 : t, null, 0); this.curtain(); const c = this.now; if (!c || this.busy) { if (c) for (const k of this.kohanim) move(k.g, 0, w.calm ? 0 : t); return; }
    if (!w.live) return; const zone = w.zone, q = LAW[c.last], closed = !w.choice.role.enter.includes(zone) || (c.last === 'kohen-10' && zone === 'heichal'); if (closed) c.entered = true; else if (!c.entered) { if ((c.t += dt) > 6) this.cancel(); return; }
    c.t += dt; if (c.t > 1) this.watch(); if (!c.told && c.t > 1.3) { c.told = true; w.sound.fx?.('gasp', { vol: .35 }); w.ui.say(q.seen, q.src); }
    if (c.last === 'kohen-10') { for (const k of this.kohanim) { this.face(k.g, w.me, dt); move(k.g, 0, w.calm ? 0 : t); } if (!closed || c.t > 14) this.stop(); return; } // they call him from the entrance
    if (!closed) return this.end(OUT.alone); // he came out by himself
    if (c.t > 3 && this.kohanim.length < 1 || c.t > 11 && this.kohanim.length < 2 || c.t > 16 && this.kohanim.length < 3) this.call();
    let got = false; for (const k of this.kohanim) got = this.walk(k, dt, t) || got; const hall = HALL.includes(zone); if ((got && c.t > (hall ? 11 : 7)) || c.t > (hall ? 16 : 30)) this.stop(); // he has a moment to look around
  }
  // Somebody reaches him, and speaks quietly.
  stop() {
    const w = this.w, c = this.now, q = LAW[c.last]; this.busy = true; w.speak('kohen', q.stop); const him = this.kohanim.slice().sort((a, b) => dist(a.g.position, w.me) - dist(b.g.position, w.me))[0]?.g; if (him) { watch(him, this.eye); talk(him, 3); } const next = () => c.answer ? this.judge(c) : this.end(OUT.walked);
    w.ask('A kohen stops you', `“${q.stop}”`, c.answer ? [{ text: 'Go with them', go: next }] : ANSWERS.map(([text, back]) => ({ text, go: () => { w.answer(text); w.speak('kohen', back); w.ask('A kohen stops you', `“${back}”`, [{ text: 'Walk out with him', go: next }]); } })), null, q.src);
  }
  async end(how, more = [], also = []) {
    const w = this.w, c = this.now, n = this.n; this.busy = true; const law = c.rules.map(id => LAW[id]), last = law.at(-1); if (how !== OUT.alone) { await this.hush(true); if (n !== this.n) return; this.back(c.at, c.at.face + Math.PI); } this.send(); if (how !== OUT.alone) { await this.hush(false); if (n !== this.n) return; }
    const src = [...law.flatMap(q => q.src), ...also].filter((s, i, a) => a.findIndex(z => z[0] === s[0]) === i); this.show({ title: last.title, points: c.points, lines: [...(how ? [how] : []), ...last.lines, ...more], src });
  }
  show(o) { this.now = null; this.busy = false; this.hold = null; this.w.ui.outcome(o, () => {}); }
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
    const w = this.w, n = this.n, line = c.answer === 'yes' ? JUDGE.yesLine : JUDGE.silentLine; if (!this.seats.sits) { const day = w.choice.day.id, why = day === 'shabbos' ? 'shabbos' : WEEKDAYS.includes(day) ? 'late' : 'holy'; return this.end(null, [JUDGE[why]], [JUDGE[`${why}Src`]]); } if (!await this.trial(c.answer, c.last === 'kohen-10')) return; await this.hush(true); if (n !== this.n) return; this.leave(c.at); await this.hush(false); if (n !== this.n) return; const q = LAW[c.last]; this.show({ title: q.title, points: c.points, lines: [...q.lines, line], src: q.src });
  }
  // Another aveirah that two witnesses warned him about, from the list of things to do.
  deed(answer, rule, show) {
    // Where the punishment is a guess, or depends on something the game does not know, no beis din pronounces it.
    if (!rule.warn.includes('malkus') || rule.flags?.includes('GUESS') || /otherwise/i.test(rule.on) || !this.seats.sits) return false; const w = this.w, at = { x: w.me.x, z: w.me.z, face: w.me.face }, n = this.n;
    this.trial(answer, false, /own view|Raavad|according to the Rambam/i.test(rule.on)).then(async ok => { if (!ok) return; await this.hush(true); if (n !== this.n) return; this.leave(at, at.face); this.now = null; this.busy = false; await this.hush(false); if (n === this.n) { this.hold = null; show(() => {}); } }); return true;
  }
  // ---- the paroches. The place behind it is never shown.
  curtain() {
    const w = this.w, x = w.plan?.aims.west?.x; if (!w.plan?.court || x == null || !w.live || this.busy) return; const d = w.zone === 'heichal' ? w.me.x - x : 99; if (d > 6) { this.armed = true; return; } if (d > 1.7 || !this.armed || !this.allowed || (w.choice.role.id === 'gadol' && w.choice.day.id === 'yk')) return; this.armed = false;
    w.ask('The paroches', PAROCHES.text, [{ text: 'Step back', esc: true, go() {} }, { text: 'Go in behind them', go: () => this.kodesh() }], null, PAROCHES.src);
  }
  async kodesh() {
    const w = this.w, q = LAW.kodesh, kohen = ['kohen', 'gadol'].includes(w.choice.role.id), r = ISSURIM[kohen ? 'kohen-11' : 'yisrael-23'], n = this.n, at = this.now?.at || w.plan.spots.heichalOut; this.busy = true; w.emit('wrong', { rule: kohen ? 'kohen-11' : 'yisrael-23' }); w.score(r.points, r.act, q.src);
    await this.hush(true); await wait(2.2); if (n !== this.n) return; this.send(); this.back(at, (at.face ?? 0) + Math.PI); await this.hush(false); if (n === this.n) this.show({ title: q.title, points: r.points, lines: [q.lines[0], kohen ? q.kohen : q.yisrael, q.lines[1]], src: q.src });
  }
}
