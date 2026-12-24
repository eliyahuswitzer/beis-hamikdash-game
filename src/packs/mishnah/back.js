// Going back and forth between the mishnah and the game, each with its own place. The mishnah's place is kept by view.js, and the game's places here: one for every mission that the film uses.
//   { on: mission | null, places: { [mission]: { d, other } } }     d: where he plays, as w.places gives it, and other: the place he left for the step of a line
import { T } from '../../engine/lang.js';
import { save } from '../../engine/save.js';
import { store } from '../../profiles/store.js';
const KEY = 'beis-hamikdash-mishnah-game-', MOST = 6; // no more missions than this are kept, because a place can be large
const ids = d => Object.keys(d.places), over = d => !d || d.at > d.of; // the mission is finished, so there is nothing to go back to
export class Back {
  constructor(w, view) {
    Object.assign(this, { w, view, offer: null, fresh: false });
    const make = (long, brief, key, go) => { const b = document.createElement('button'), a = document.createElement('span'); b.type = 'button'; b.className = 'small'; b.hidden = true; b.words = [long, brief]; b.append(a); if (key) { const k = document.createElement('kbd'); k.textContent = key; b.append(' ', k); } b.onclick = go; document.getElementById('swap').after(b); return b; };
    this.jump = make('', '', '', () => this.leap()); this.read = make('Back to the mishnah', 'Mishnah', 'U', () => this.toMishnah()); this.read.id = 'tomishnah'; this.jump.id = 'toline';
    addEventListener('keydown', e => { if (e.code === 'KeyU' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !this.read.hidden && !w.ui.modal && document.body.dataset.mode === 'play') this.toMishnah(); });
    w.on('step', () => { this.fresh = false; }); w.on('home', () => this.keep()); w.on('end', () => this.last());
  }
  get data() { try { const d = JSON.parse(localStorage.getItem(KEY + store.id)); if (d?.places) return d; } catch {} return { on: null, places: {} }; }
  set data(d) { for (const id of ids(d).slice(0, Math.max(0, ids(d).length - MOST))) delete d.places[id]; try { localStorage.setItem(KEY + store.id, JSON.stringify(d)); } catch {} this.learn(d); }
  learn(d) { this.who = store.id; this.on = d.on; this.others = new Set(ids(d).filter(id => d.places[id].other)); } // what the buttons need to know, so that the large text isn't read for every picture
  put(id, place) { const d = this.data; delete d.places[id]; if (place) d.places[id] = place; d.on = id; this.data = d; } // the newest comes last
  missions() { return new Set(this.view.book && Object.values(this.view.book.chapters).flatMap(c => Object.values(c).flat()).map(l => l.mission).filter(Boolean)); }
  // Writes down where the running mission stands, when it is one that the film uses.
  keep() {
    const d = this.w.places.now(), id = d?.from.id; if (!d || !this.missions().has(id)) return null; const all = this.data, was = all.places[id]; delete all.places[id];
    if (!over(d)) all.places[id] = { d, other: was?.other }; this.data = all; return d;
  }
  // A place of the game is opened without touching the task that the player had put aside before.
  quietly(f) { const a = save.aside(), ok = f(); save.setAside(a); return ok; }
  // From a line to the game: where he was playing, and the first time the step of this line.
  play(line) {
    const { w } = this, id = line.mission, all = this.data, was = all.places[id], mine = ids(all); this.offer = line; w.film.close(was?.d && !over(was.d) ? { place: was.d, mine } : { play: id, at: line.step, mine });
    const now = w.places.now(); this.fresh = !!was?.d && now?.from.id === id; if (now?.from.id !== id) w.places.at(id, line.step); this.put(id, { d: w.places.now(), other: was?.other }); this.show(); if (this.fresh) w.ui.say('You are back where you were playing.');
  }
  // To the step of the line, or back from there.
  leap() {
    const { w } = this, id = this.on, cur = w.places.now(), was = this.data.places[id]; if (!cur || cur.from.id !== id) return; const to = was?.other;
    if (to) this.quietly(() => w.places.open(to)); else this.quietly(() => w.places.at(id, this.offer.step)); this.put(id, { d: w.places.now(), other: over(cur) ? null : cur }); this.fresh = false; this.show();
  }
  toMishnah() { const d = this.keep(), id = d?.from.id, steps = this.w.def?.steps.map(s => s.id) || []; if (!d) return; this.view.open(over(d) ? null : this.view.lineOf(id, steps, d.at - 1)); }
  // The last page of a mission offers the way back too.
  last() { if (this.on !== this.w.def?.from?.id) return; this.keep(); const a = document.querySelector('#sheet .acts'); if (!a) return; const b = document.createElement('button'); b.type = 'button'; b.textContent = T('Back to the mishnah'); b.onclick = () => this.view.open(); a.append(b); }
  show() {
    if (this.who !== store.id) this.learn(this.data); const { w } = this, id = w.def?.from?.id, m = w.mission, here = document.body.dataset.mode === 'play' && !!m?.step && !!id && this.on === id, o = this.offer, set = (b, on, words) => { if (b.hidden === on) b.hidden = !on; if (on) { const t = T((words || b.words)[innerWidth < 760 ? 1 : 0]); if (b.firstChild.textContent !== t) b.firstChild.textContent = t; } };
    const other = here && this.others.has(id); set(this.read, here); const far = here && this.fresh && o?.mission === id && w.def.steps[m.i]?.id !== o.step; set(this.jump, other || far, other ? ['Where I was', 'Where I was'] : ['The step of this line', 'The step of this line']);
  }
}
