// The page of the Mishnayos view: the text with its translation, the line that is being read, and the buttons of the film.
import { T, mode } from '../../engine/lang.js';
import { Reader } from './voice.js';
// How the page is divided, in one place: the part of the window that the film takes. mishnah.css takes its measures from here, and the rest of the look is there.
const LAYOUT = { beside: { x: 0, y: 0, w: .58, h: 1 }, above: { x: 0, y: 0, w: 1, h: .4 } }, isTall = () => innerWidth / innerHeight < 1;
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = T(text); return e; };
const PLACE = 'beis-hamikdash-mishnah', SPEEDS = [.5, .75, 1, 1.25, 1.5, 2, 4, 8, 16], CLEAR = 2 /* the fastest reading that can be understood */;
// A number in Hebrew letters: 47 is מז, and 15-20 is טו-כ.
const letters = n => String(n).replace(/\d+/g, d => { const t = Math.floor(d / 10), u = d % 10; return t === 1 && (u === 5 || u === 6) ? 'ט' + 'וז'[u - 5] : ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'][t] + ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'][u]; });
const playable = l => l.mission && !l.mission.startsWith('mishnah-'); // what stage.js shows is only a film
// How long a line stays: enough to read it aloud, and its explanation quietly.
export const seconds = l => Math.max(3.5, l.he.split(/\s+/).length * .62 + (l.say || '').length * .025 + (l.game || '').length * .02 + 1);
export class View {
  constructor(w, books) {
    Object.assign(this, { w, books, i: 0, going: true, speed: 1, rows: [], voice: true, english: true, canRead: false, reader: new Reader(w.sound) }); this.at = this.places()[0];
    const s = this.box = el('section', 'film'); s.id = 'mishnah'; s.hidden = true; document.body.append(s);
    addEventListener('resize', () => this.isOpen && this.fit()); setInterval(() => this.isOpen && this.keep(), 2000); addEventListener('pagehide', () => this.isOpen && this.keep()); addEventListener('keydown', e => { if (!this.isOpen || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return; const f = { Space: () => this.toggle(), ArrowDown: () => this.go(this.i + 1), ArrowUp: () => this.go(this.i - 1), KeyR: () => this.again(), Minus: () => this.faster(-1), Equal: () => this.faster(1), NumpadSubtract: () => this.faster(-1), NumpadAdd: () => this.faster(1), Escape: () => this.close() }[e.code]; if (f) { e.preventDefault(); e.stopPropagation(); f(); } }, true);
  }
  get isOpen() { return !this.box.hidden; }
  // A mishnah is named by its masechta, perek and number, such as yoma:5:4, and pesukim by the first and the last, such as yechezkel:47:1-2. A book of pesukim says `pasuk: true`.
  places(books = this.books) { return books.flatMap(b => Object.entries(b.chapters).flatMap(([c, ms]) => Object.keys(ms).map(m => `${b.id}:${c}:${m}`))); }
  bookOf(at = this.at) { return this.books.find(b => at.startsWith(b.id + ':')); }
  lines(at = this.at) { const [, c, m] = at.split(':'); return this.bookOf(at).chapters[c][m]; }
  // `offer` is a line to offer: the one that belongs to the step where the player was in the game.
  open(offer) { this.w.sound.hush?.(); this.faster(0); let from = 0; try { const d = JSON.parse(localStorage.getItem(PLACE)); const at = /^\d/.test(d?.at) ? `yoma:${d.at}` : d?.at /* Yoma was once the only one */; if (this.places().includes(at)) { this.at = at; this.i = Math.min(d.i || 0, this.lines().length - 1); from = Math.min(.98, d.from || 0); } if (d) { this.voice = d.voice !== false; this.english = d.english !== false; } } catch {} this.offer = offer && this.scene()?.step !== offer.step ? offer : null; this.box.hidden = false; this.going = true; this.w.film.open(this.share()); this.draw(); this.go(this.i, from); this.reader.ready(this.books).then(ok => { if (ok && !this.canRead) { this.canRead = true; if (this.isOpen) { const part = this.part; this.draw(); this.go(this.i, part); } } }); }
  close() { this.keep(); this.reader.stop(); this.box.hidden = true; this.w.film.close(); }
  // How much of the line was read and shown, from 0 to 1.
  get part() { const f = this.w.film; return this.done && this.read || this.over ? 0 : this.reader.reading ? this.reader.part : this.coming ?? (f.long ? Math.max(0, Math.min(1, 1 - f.left / f.long)) : 0); }
  keep() { try { localStorage.setItem(PLACE, JSON.stringify({ at: this.at, i: this.i, from: +this.part.toFixed(3), voice: this.voice, english: this.english })); } catch {} }
  // The film stands beside the text, and above it on a narrow screen.
  share() { const tall = isTall(), q = tall ? LAYOUT.above : LAYOUT.beside; this.box.classList.toggle('below', tall); document.body.style.setProperty('--film-w', q.w * 100 + '%'); document.body.style.setProperty('--film-h', q.h * 100 + '%'); return q; }
  fit() { this.w.film.frame(this.share()); }
  draw() {
    const b = this.box, book = this.bookOf(), [, c, m] = this.at.split(':'), all = this.places(), n = all.indexOf(this.at), button = (text, go, cls = '', label) => { const q = el('button', cls, text); q.type = 'button'; if (label) { q.setAttribute('aria-label', T(label)); q.title = T(label); } q.onclick = go; return q; };
    const top = el('div', 'top'), pick = el('select'); pick.setAttribute('aria-label', T('Mishnah')); for (const s of this.books) { const g = el('optgroup'), name = mode() === 'en' ? s.name : s.he; g.label = name; for (const q of this.places([s])) { const [, x, y] = q.split(':'), o = el('option'); o.value = q; o.textContent = mode() === 'en' ? `${name} ${x}:${y}` : `${name} ${letters(x)}, ${letters(y)}`; g.append(o); } pick.append(g); } pick.value = this.at; pick.onchange = () => this.turn(pick.value); 
    const opts = el('div', 'opts'), option = (text, name, then) => { const q = button(text, () => { this[name] = !this[name]; q.setAttribute('aria-pressed', this[name]); this.keep(); then?.(); }, 'opt'); q.setAttribute('aria-pressed', this[name]); opts.append(q); };
    if (this.canRead) option('Voice', 'voice', () => this.voice ? this.go(this.i) : this.quiet()); if (mode() !== 'he') option('Translation', 'english', () => this.state()); top.append(pick, opts, button('×', () => this.close(), 'shut', 'Close'));
    const text = el('div', 'text'), head = book.heads?.[`${c}:${m}`]; if (head) text.append(el('p', 'head', head)); this.rows = this.lines().map((l, i) => { const r = button('', () => i === this.i ? this.again() : this.go(i), 'line'), he = el('p', 'he'); he.textContent = l.he; he.lang = 'he'; he.dir = 'rtl'; r.append(he); if (mode() !== 'he') r.append(el('p', 'en', l.en)); if (l.say) r.append(el('p', 'say', l.say)); if (l.game) { const g = el('p', 'other'); g.append(el('b', '', 'In the film:'), ' ', el('span', '', l.game)); r.append(g); } text.append(r); return r; });
    const src = el('p', 'src'), a = el('a', '', book.pasuk ? 'These pesukim with their meforshim on Sefaria' : 'This mishnah with its meforshim on Sefaria'); a.href = `https://www.sefaria.org/${book.sefaria}.${c}.${m}`; a.target = '_blank'; a.rel = 'noopener'; src.append(a, el('span', '', book.pasuk ? 'Text: Tanach, from tanach.us. The translation and the explanations are ours and were not reviewed by a rav.' : 'Text: Mishnah, Vilna 1913. The translation and the explanations are ours and were not reviewed by a rav.')); text.append(src);
    const bar = el('div', 'bar2'), step = this.lines().find(playable); this.playing = button('', () => this.toggle(), 'go'); this.pace = button('', () => this.faster(0), 'num', 'Normal speed'); this.link = button('The line of your step', () => { const o = this.offer; this.offer = null; o.at === this.at ? this.go(o.i) : this.turn(o.at, o.i); }, 'link'); this.note = el('p', 'note'); this.note.setAttribute('role', 'status');
    const pace = el('div', 'pace'); pace.append(this.slower = button('−', () => this.faster(-1), 'step', 'Slower'), this.pace, this.quicker = button('+', () => this.faster(1), 'step', 'Faster'));
    bar.append(this.link, this.note, button('↑', () => this.go(this.i - 1), 'step near', 'The line before'), this.playing, button('↓', () => this.go(this.i + 1), 'step near', 'The next line'), button('↻', () => this.again(), 'step', 'This line again'), pace); if (step) { const q = button('', () => this.play(), 'self', 'Play it yourself'); q.append(el('span', 'long', 'Play it yourself'), el('span', 'brief', 'Play it')); bar.append(q); }
    this.prev = n > 0 ? all[n - 1] : null; this.next = all[n + 1] || null; b.replaceChildren(top, text, bar); this.text = text; this.state();
  }
  state() {
    this.box.classList.toggle('only', !this.english); this.playing.textContent = T(this.going ? 'Pause' : 'Play'); this.pace.textContent = `${this.speed}×`; this.slower.disabled = this.speed === SPEEDS[0]; this.quicker.disabled = this.speed === SPEEDS.at(-1);
    const why = !this.canRead || !this.voice ? '' : this.speed > CLEAR ? 'At this speed there is no voice. It comes back at 2×.' : this.reader.has(this.lines()[this.i]) ? '' : this.bookOf().pasuk ? 'These pesukim have no voice yet.' : 'This mishnah has no voice yet.'; this.link.hidden = !this.offer; this.note.hidden = !why; if (why) this.note.textContent = T(why);
    this.rows.forEach((r, i) => { r.classList.toggle('now', i === this.i); if (i === this.i) r.setAttribute('aria-current', 'true'); else { r.removeAttribute('aria-current'); r.classList.remove('lit-he', 'lit-en'); } });
  }
  light(lang) { const c = this.rows[this.i]?.classList; if (c) { c.toggle('lit-he', lang === 'he'); c.toggle('lit-en', lang === 'en'); } }
  // One step faster or slower, or back to the usual speed.
  faster(by) {
    const v = this.speed = by ? SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, SPEEDS.indexOf(this.speed) + by))] : 1; this.w.film.speed = v; if (v <= CLEAR) this.reader.speed = v; else if (this.reader.reading) this.quiet(); if (this.playing) this.state();
  }
  again() { this.last = -1; if (this.over) this.going = true; this.go(this.i); }
  turn(at, i = 0) { this.offer = null; this.at = at; this.i = i; this.draw(); this.go(i); }
  toggle() {
    this.going = !this.going; this.w.film.paused = !this.going; if (!this.going) { this.stopped = this.turns; this.reader.pause(); } else if (this.over) this.go(0); else if (this.done && this.read) this.go(this.i + 1); else this.reader.resume(); this.state();
  }
  quiet() { this.reader.stop(); this.light(); this.read = true; this.onward(); }
  // The line is over when the voice has read it and the film has shown it.
  onward() { if (this.isOpen && this.done && this.read && this.going) this.go(this.i + 1); }
  get speaks() { return this.canRead && this.voice && this.speed <= CLEAR; }
  fetch(l) { return Promise.race([this.reader.load(l, this.english && mode() !== 'he'), new Promise(r => setTimeout(r, 4000, null))]); }
  // The reading leads: the scene of a line takes as long as its words. Without a voice it takes as long as reading it would.
  // `from` is how much of the line was read before, when the player comes back to it.
  async go(i, from = 0) {
    const L = this.lines(); if (i < 0) return this.prev && this.turn(this.prev, this.lines(this.prev).length - 1); if (i >= L.length) return this.next ? this.turn(this.next) : (this.going = false, this.done = false, this.over = true, this.light(), this.state());
    const same = i === this.i + 1 && this.shown === this.at, turn = this.turns = (this.turns || 0) + 1, film = this.w.film, held = !this.going && i === this.last; this.i = i; this.done = this.over = this.read = false; this.shown = this.at; this.reader.stop(); this.light(); this.coming = from; this.state(); this.keep();
    const r = this.rows[i], t = this.text; t.scrollTo({ top: i ? r.offsetTop - Math.max(12, (t.clientHeight - r.offsetHeight) / 3) : Math.max(0, r.offsetTop + r.offsetHeight + 12 - t.clientHeight), behavior: this.w.calm || this.speed > CLEAR ? 'auto' : 'smooth' });
    const words = this.speaks ? await this.fetch(L[i]) : null; if (turn !== this.turns || !this.isOpen) return; this.last = i; this.coming = null;
    let k = i; if (!L[i].mission && !same) while (k > 0 && !L[k].mission) k--; const l = L[k]; film.speed = this.speed; const shown = film.show(l.mission ? l : {}, words ? words.long : seconds(L[i]), words ? 1.6 : 1, from), stay = held || !this.going && this.stopped === turn; film.paused = stay;
    if (words && this.speaks) { const w = this.reader.read(words, lang => this.light(lang), from); if (stay) this.reader.pause(); w.then(whole => { if (whole && turn === this.turns) { this.light(); this.read = true; this.onward(); } }); } else this.read = true;
    if (this.speaks && L[i + 1]) this.reader.load(L[i + 1], this.english && mode() !== 'he'); // so that the next line starts at once
    if (!await shown || turn !== this.turns || !this.isOpen) return; this.done = true; this.onward();
  }
  // The line whose scene can be played: this one, or the last one before it.
  scene() { const L = this.lines(); let k = this.i; while (k > 0 && !playable(L[k])) k--; return playable(L[k]) ? L[k] : L.find(playable); }
  // From the line into the game. back.js knows where the player was there.
  play() { const l = this.scene(); this.keep(); this.reader.stop(); this.box.hidden = true; this.back.play(l); }
  // The line that belongs to a step of a mission, or to the last step before it that has one: { at, i }.
  lineOf(mission, steps, now) {
    let best = null; for (const at of this.places()) this.lines(at).forEach((l, i) => { if (l.mission !== mission) return; const s = steps.indexOf(l.step), score = s * 2 + !!l.part; if (s >= 0 && s <= now && (!best || score > best.score)) best = { at, i, step: l.step, score }; }); return best;
  }
}
