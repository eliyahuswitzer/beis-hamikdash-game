import { kohenKorban } from '../data/missions/kohen-korban.js';
import { JOBS, LOTS, avodah } from '../data/missions/avodos.js';
import { RANKS, TASKS, LOST, LEAD, THUMB, NOTE, rank, opened, needs } from '../data/adventure.js';
import { SRC } from '../data/goral.js';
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
    this.task = t; if (t.types) return this.on.play(kohenKorban(this.on.rand(), t.types[Math.floor(Math.random() * t.types.length)])); if (t.id === 'lead') return this.lead();
    const open = opened(this.a.xp); this.lots = LOTS.filter(l => open.has(l.id)); this.lot();
  }
  // ---- free play
  menu() {
    this.on.rest(); this.adventure = false; const avodos = [['deshen', 'ketores', 'toFire', 'menorah', 'ash'], ['shechitah', 'dam', 'head', 'soles', 'chavitin', 'wine']].flat();
    this.ui.menu({ title: 'What do you want to do today?', list: [
      { text: "Bring a Yisrael's korban", what: 'He tells you which one it is, and you have the right thing in mind', go: () => { this.task = null; this.on.play(kohenKorban(this.on.rand())); } },
      { text: 'Join the morning goralos', what: 'Put out your fingers, and win an avodah of the daily tamid', go: () => { this.task = { id: 'morning' }; this.lots = [...LOTS]; this.lot(); } },
      { text: 'Run the goral as the memuneh', what: 'Work out who won', go: () => { this.task = { id: 'lead' }; this.lead(); } }],
      more: 'Or do an avodah without playing the goral', jobs: avodos.map(id => ({ text: JOBS[id].name, go: () => { this.task = { id: 'job', job: id }; this.on.play(avodah(id, this.on.rand())); } })), back: () => this.on.home() });
  }
  // The first goral of the morning, for a game that leads into it.
  first() { this.adventure = false; this.task = { id: 'morning' }; this.lots = [...LOTS]; this.lot(); }
  // ---- the goral
  lot() {
    const l = this.lots.shift(); if (!l) return this.over(); if (l.id === 'lot3' && this.adventure && this.a.ketores) return this.ui.ask('The third goral is for the ketores', '“Whoever has never offered it, come and take part.” You have already done it once, so you leave this one to the others.', [{ text: 'Go on', go: () => this.lot() }], null, l.src);
    this.on.goral({ lot: l, done: r => { const job = l.jobs[r.place]; if (r.fined) this.gain(THUMB); if (job) { const j = JOBS[job]; this.ui.ask('You won!', `The count of ${r.total} ${r.place ? `ended with ${r.name}, and you stand ${ORDER[r.place]} after him. So you get job ${r.place + 1} of the thirteen` : 'ended with you'}: ${j.name[0].toLowerCase()}${j.name.slice(1)}.`, [{ text: 'Go and do it', go: () => this.on.play(avodah(job, this.on.rand())) }], null, l.src); return; }
      const more = this.lots[0], xp = this.adventure ? ` You gain ${LOST} experience for taking part.` : ''; if (this.adventure) this.gain(LOST);
      this.ui.ask(`${r.name} won`, `${l.jobs.length > 1 ? 'The jobs went to him and to the twelve after him, and they did not reach you.' : `He gets ${JOBS[l.jobs[0]].name[0].toLowerCase()}${JOBS[l.jobs[0]].name.slice(1)}.`}${xp}`, [...(more ? [{ text: `Stay for ${more.name.toLowerCase()}`, go: () => this.lot() }] : []), { text: this.adventure ? 'Come back tomorrow' : 'Draw again from the first goral', go: () => { if (this.adventure) this.over(); else { this.lots = [...LOTS]; this.lot(); } } }, ...(this.adventure ? [] : [{ text: 'Go back to the start', esc: true, go: () => this.on.home() }])], null, SRC.how); } });
  }
  lead() {
    this.on.goral({ lot: LOTS[0], lead: true, done: r => { const xp = r.right ? LEAD : LOST, up = this.adventure && this.gain(xp); this.ui.ask(r.right ? 'You counted correctly' : `The count ended with ${r.name}`, `${r.right ? `${r.name} wins the terumas hadeshen.` : 'You go around over the fingers, so a man who puts out two is counted twice.'}${this.adventure ? ` You gain ${xp} experience.${up ? ` You are now: ${up}.` : ''}` : ''}`, [{ text: 'Run another goral', go: () => this.lead() }, { text: this.adventure ? 'Finish the day' : 'Go back to the start', esc: true, go: () => this.adventure ? this.over() : this.on.home() }], null, SRC.officer); } });
  }
  over() { if (!this.adventure) return this.on.home(); this.a.day++; this.keep(); this.hub(); }
  gain(n) { const was = rank(this.a.xp); this.a.xp = Math.max(RANKS[was].xp, this.a.xp + n); this.keep(); const now = rank(this.a.xp); return now > was ? RANKS[now].name : ''; } // a rank is never lost
  // ---- after a mission: what the last page adds
  finished(m) {
    if (!this.adventure) return { again: this.task?.id === 'morning' ? 'Go to the goralos again' : this.task?.job ? 'Do it again' : 'Bring another korban', go: () => { const t = this.task; if (t?.id === 'morning') { this.lots = [...LOTS]; this.lot(); } else if (t?.job) this.on.play(avodah(t.job, this.on.rand())); else this.on.play(kohenKorban(this.on.rand())); }, menu: () => this.menu() };
    if (m.paid && m.score > m.paid.xp) { m.paid.up = this.gain(m.score - m.paid.xp); m.paid.xp = m.score; } if (!m.paid) { m.paid = { xp: Math.max(0, m.score) }; m.paid.up = this.gain(m.paid.xp); this.a.done[m.def.id] = (this.a.done[m.def.id] || 0) + 1; if (m.def.id === 'ketores') this.a.ketores = true; this.a.day++; this.keep(); }
    const r = rank(this.a.xp), next = RANKS[r + 1]; return { lines: [`You gain ${m.paid.xp} experience.${next ? ` ${next.xp - this.a.xp} more to reach: ${next.name}.` : ''}`], up: m.paid.up, again: 'Start the next day', go: () => this.hub() };
  }
}
const ORDER = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
