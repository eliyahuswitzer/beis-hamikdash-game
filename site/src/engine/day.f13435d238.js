import { JOBS, LOTS, NEXT } from '../data/missions/avodos.js';
import { RANKS, TASKS, LOST, LEAD, STEADY, THUMB, NOTE, rank, opened, needs } from '../data/adventure.js';
import { SRC, COMPLAINTS, SORRY } from '../data/goral.js';
import { NEW, save } from './save.js';
// What the kohen does today: a Yisrael's korban, or an avodah that he wins in the goral. It also keeps the adventure's experience.
// `on` gives {play(def), goral(opts), home(), hub(sheet), rand()}.
export class Day {
  constructor(ui, on) { Object.assign(this, { ui, on, adventure: false, task: null, a: save.adventure() || NEW() }); }
  keep() { save.setAdventure(this.a); }
  // ---- the adventure's own screen
  hub() {
    this.on.rest();
    this.adventure = true; const a = this.a, r = rank(a.xp), next = RANKS[r + 1], open = opened(a.xp);
    this.ui.hub({ day: a.day, name: RANKS[r].name, level: r + 1, xp: a.xp, from: RANKS[r].xp, to: next?.xp, next: next?.name, note: NOTE,
      tasks: TASKS.map(t => { const id = t.from || t.id, ok = open.has(id); return { name: t.name, what: t.what, ok, need: needs(id), go: () => this.go(t) }; }),
      text: () => save.toText(this.a), load: t => { const d = save.fromText(t); if (!d) return false; this.a = d.adventure; this.keep(); if (Object.keys(d.prefs).length) save.setPrefs(d.prefs); return true; }, fresh: () => { this.a = NEW(); this.keep(); }, again: () => this.hub(), back: () => { this.adventure = false; this.on.home(); } });
  }
  go(t) {
    this.task = t; if (t.types) return this.on.play(this.on.make(`korban-${t.types[Math.floor(Math.random() * t.types.length)]}`, this.on.rand(), { animal: 'any', mum: 'maybe' })); if (t.id === 'lead') return this.lead();
    const open = opened(this.a.xp); this.lots = LOTS.filter(l => open.has(l.id)); this.lot();
  }
  play(m, o = m.choose?.any) { this.task = null; this.on.play(this.on.make(m.id, this.on.rand(), o), true); }
  // One mission, after the page where the player chooses which kind of it, if it has one. `ready` runs just before it begins.
  start(m, back = () => this.pick(), ready) {
    const play = o => { ready?.(); this.play(m, o); }; if (!m.choose) return play();
    this.ui.menu({ title: m.choose.title, note: m.choose.note, top: [], groups: [{ name: '', items: m.choose.options.map(q => ({ text: q.text, what: q.what, go: () => play(q.opts) })) }], back });
  }
  // ---- free play: everything that the building, role and day offer. The packs decide what is in it.
  pick() {
    this.on.rest(); this.adventure = false; const all = this.on.missions(), groups = new Map(), start = m => this.start(m);
    for (const m of all) { const g = m.group || ''; if (!groups.has(g)) groups.set(g, []); groups.get(g).push({ text: m.name, what: m.what, done: this.on.done(m.key || m.id), go: () => start(m) }); }
    if (this.on.served()) groups.set('The goralos', [{ text: 'Join the morning goralos', what: 'Put out your fingers, and win an avodah of the daily tamid', go: () => this.first() }, { text: 'Run the goral as the memuneh', what: 'Work out who won', go: () => { this.task = { id: 'lead' }; this.lead(); } }]);
    const more = this.on.elsewhere(); if (more.length) groups.set('See more', more.map(q => ({ text: q.text, what: q.what, go: () => { this.on.move(q); this.pick(); } })));
    this.ui.menu({ title: this.on.title() || 'What do you want to do today?', note: all.length ? '' : `Nothing is ready yet for a ${this.on.who()} here. It is on the way. Until then you can walk around and look, or go where there is more to do.`, groups: [...groups].map(([name, items]) => ({ name, items })), back: () => this.on.home(),
      top: [...(all.length > 1 ? [{ text: 'Surprise me', what: 'One of these, and you find out on the way', go: () => this.play(all[Math.floor(Math.random() * all.length)]) }] : []), { text: 'Just walk around', what: 'No task and no arrows. Go where you like', go: () => this.on.walk() }] });
  }
  // The first goral of the morning, for a game that leads into it.
  first() { this.adventure = false; this.task = { id: 'morning' }; this.lots = [...LOTS]; this.lot(); }
  // ---- the goral
  lot() {
    const l = this.lots.shift(); if (!l) return this.over(); if (l.id === 'lot3' && this.adventure && this.a.ketores) return this.ui.ask('The third goral is for the ketores', '“Whoever has never offered it, come and take part.” You have already done it once, so you leave this one to the others.', [{ text: 'Go on', go: () => this.lot() }], null, l.src);
    this.on.goral({ lot: l, done: r => { const job = l.jobs[r.place]; if (r.fined) this.gain(THUMB); if (job) { const j = JOBS[job]; this.ui.ask('You won!', `The count of ${r.total} ${r.place ? `ended with ${r.name}, and you stand ${ORDER[r.place]} after him. So you get job ${r.place + 1} of the thirteen` : 'ended with you'}: ${j.name[0].toLowerCase()}${j.name.slice(1)}.`, [{ text: 'Go and do it', go: () => this.on.play(this.on.make(`avodah-${job}`, this.on.rand())) }], null, l.src); return; }
      const more = this.lots[0], xp = this.adventure ? ` You gain ${LOST} experience for taking part.` : ''; if (this.adventure) this.gain(LOST); let tries = 0;
      const panel = (title, text, sorry) => { const c = COMPLAINTS[Math.min(tries, COMPLAINTS.length - 1)]; this.ui.ask(title, text, [...(sorry ? [{ text: SORRY.ask, go: () => this.sorry(r, tries, panel) }] : []), ...ways(), ...(sorry !== false && this.ui.on.allowed() ? [{ text: c.ask, mark: [c.ask], go: () => { tries++; const lost = -this.pay(-c.cost); this.on.recount(c.says, () => panel(`Still ${r.name}`, `${c.after}${lost ? ` You accused him for nothing, and it costs you ${lost} experience.` : ' You accused him for nothing.'}`, true)); } }] : [])], null, SRC.how); };
      const ways = () => [...(more ? [{ text: `Stay for ${more.name.toLowerCase()}`, go: () => this.lot() }] : []), { text: this.adventure ? 'Come back tomorrow' : 'Draw again from the first goral', go: () => { if (this.adventure) this.over(); else { this.lots = [...LOTS]; this.lot(); } } }, ...(this.adventure ? [] : [{ text: 'Main menu', esc: true, go: () => this.on.home() }])];
      panel(`${r.name} won`, `${l.jobs.length > 1 ? 'The jobs went to him and to the twelve after him, and they did not reach you.' : `He gets ${JOBS[l.jobs[0]].name[0].toLowerCase()}${JOBS[l.jobs[0]].name.slice(1)}.`}${xp}`); } });
  }
  lead() {
    this.on.goral({ lot: LOTS[0], lead: true, done: r => { const xp = (r.right ? LEAD : LOST) + (r.steady ? STEADY : 0), up = this.adventure && this.gain(xp); this.ui.ask(r.right ? 'You counted correctly' : `The count ended with ${r.name}`, `${r.right ? `${r.name} wins the terumas hadeshen.` : 'You go around over the fingers, so a man who puts out two is counted twice.'}${r.steady ? ' You counted with a steady beat, and nobody’s finger was skipped.' : ''}${this.adventure ? ` You gain ${xp} experience.${up ? ` You are now: ${up}.` : ''}` : ''}`, [{ text: 'Run another goral', go: () => this.lead() }, { text: this.adventure ? 'Finish the day' : 'Main menu', esc: true, go: () => this.adventure ? this.over() : this.on.home() }], null, SRC.officer); } });
  }
  // Changes the experience by n, and returns what really changed, because a rank is never lost.
  pay(n) { const was = this.a.xp; this.gain(n); return this.a.xp - was; }
  sorry(r, tries, panel) { const got = this.pay(SORRY.gain); this.on.sorry(SORRY, () => panel('Well said', `${tries > 1 ? `After ${tries} complaints, that took courage.` : 'You said it at once, and you meant it.'} You gain ${got} experience for kindness.`, false)); }
  over() { if (!this.adventure) return this.on.home(); this.on.sleep(); this.hub(); }
  gain(n) { const was = rank(this.a.xp); this.a.xp = Math.max(RANKS[was].xp, this.a.xp + n); this.keep(); const now = rank(this.a.xp); return now > was ? RANKS[now].name : ''; } // a rank is never lost
  // ---- after a mission: what the last page adds
  finished(m) {
    if (!this.adventure) { const f = m.def.from, { washed, ...opts } = f?.opts || {}, on = NEXT[/^avodah-(.+)$/.exec(f?.id)?.[1]] || m.def.next, to = n => n?.job && { text: n.text, go: () => { this.task = null; this.on.play(this.on.make(`avodah-${n.job}`, this.on.rand(), { washed: true }), true, { watch: !!m.results.at(-1)?.watched, say: `You are now the kohen who won this: ${JOBS[n.job].name}. He washed his hands and feet earlier this morning.` }); } }, q = this.on.missions().find(o => o.id === f?.id), part = id => { const o = id && this.on.missions().find(q => q.id === id); return o && { text: `Next: ${o.name}`, go: () => { this.task = null; this.on.play(this.on.make(id, this.on.rand()), true, { watch: !!m.results.at(-1)?.watched }); } }; }; return { again: m.seen ? 'Now do it yourself' : this.task?.id === 'morning' ? 'Go to the goralos again' : q?.again || 'Do it again', go: () => this.task?.id === 'morning' && !m.seen ? this.first() : f ? this.on.play(this.on.make(f.id, this.on.rand(), opts), true) : this.pick(), next: m.outcome?.stop ? null : to(on) || part(m.def.next), also: to(on?.also), menu: () => this.pick() }; }
    if (m.paid && m.score > m.paid.xp) { m.paid.up = this.gain(m.score - m.paid.xp); m.paid.xp = m.score; } if (!m.paid) { m.paid = { xp: Math.max(0, m.score) }; m.paid.up = this.gain(m.paid.xp); if (!m.seen) { this.a.done[m.def.id] = (this.a.done[m.def.id] || 0) + 1; if (m.def.id === 'ketores') this.a.ketores = true; } this.keep(); }
    const r = rank(this.a.xp), next = RANKS[r + 1]; return { lines: [`You gain ${m.paid.xp} experience.${next ? ` ${next.xp - this.a.xp} more to reach: ${next.name}.` : ''}`], up: m.paid.up, again: 'Go on with the day', go: () => this.hub() };
  }
}
const ORDER = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
