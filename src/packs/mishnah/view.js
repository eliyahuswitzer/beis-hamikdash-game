// The page of the Mishnayos view: the text with its translation, the line that is being read, and the buttons of the film.
import { T, mode } from '../../engine/lang.js';
import { Reader } from './voice.js';
// How the page is divided, in one place: the part of the window that the film takes. mishnah.css takes its measures from here, and the rest of the look is there.
const LAYOUT = { beside: { x: 0, y: 0, w: .58, h: 1 }, above: { x: 0, y: 0, w: 1, h: .4 } }, isTall = () => innerWidth / innerHeight < 1;
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = T(text); return e; };
const PLACE = 'beis-hamikdash-mishnah', SPEEDS = [.5, .75, 1, 1.5, 2], LETTERS = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'יא', 'יב', 'יג'];
// How long a line stays: enough to read it aloud, and its explanation quietly.
export const seconds = l => Math.max(3.5, l.he.split(/\s+/).length * .62 + (l.say || '').length * .025 + (l.game || '').length * .02 + 1);
export class View {
  constructor(w, books) {
    Object.assign(this, { w, books, book: books[0], i: 0, going: true, speed: 1, rows: [], voice: true, english: true, canRead: false, reader: new Reader(w.sound) }); this.list = books[0]; this.at = this.places()[0];
    const s = this.box = el('section', 'film'); s.id = 'mishnah'; s.hidden = true; document.body.append(s);
    addEventListener('resize', () => this.isOpen && this.fit()); addEventListener('keydown', e => { if (!this.isOpen || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return; const f = { Space: () => this.toggle(), ArrowDown: () => this.go(this.i + 1), ArrowUp: () => this.go(this.i - 1), Escape: () => this.close() }[e.code]; if (f) { e.preventDefault(); e.stopPropagation(); f(); } }, true);
  }
  get isOpen() { return !this.box.hidden; }
  places() { return Object.entries(this.book.chapters).flatMap(([c, ms]) => Object.keys(ms).map(m => `${c}:${m}`)); }
  lines(at = this.at) { const [c, m] = at.split(':'); return this.book.chapters[c][m]; }
  open() { try { const d = JSON.parse(localStorage.getItem(PLACE)); if (this.places().includes(d?.at)) { this.at = d.at; this.i = Math.min(d.i || 0, this.lines().length - 1); } if (d) { this.voice = d.voice !== false; this.english = d.english !== false; } } catch {} this.box.hidden = false; this.going = true; this.w.film.open(this.share()); this.draw(); this.go(this.i); this.reader.ready(this.book).then(ok => { if (ok && !this.canRead) { this.canRead = true; if (this.isOpen) { this.draw(); this.go(this.i); } } }); }
  close() { this.reader.stop(); this.box.hidden = true; this.w.film.close(); }
  keep() { try { localStorage.setItem(PLACE, JSON.stringify({ at: this.at, i: this.i, voice: this.voice, english: this.english })); } catch {} }
  // The film stands beside the text, and above it on a narrow screen.
  share() { const tall = isTall(), q = tall ? LAYOUT.above : LAYOUT.beside; this.box.classList.toggle('below', tall); document.body.style.setProperty('--film-w', q.w * 100 + '%'); document.body.style.setProperty('--film-h', q.h * 100 + '%'); return q; }
  fit() { this.w.film.frame(this.share()); }
  draw() {
    const b = this.box, [c, m] = this.at.split(':'), all = this.places(), n = all.indexOf(this.at), button = (text, go, cls = '', label) => { const q = el('button', cls, text); q.type = 'button'; if (label) { q.setAttribute('aria-label', T(label)); q.title = T(label); } q.onclick = go; return q; };
    const top = el('div', 'top'), pick = el('select'); pick.setAttribute('aria-label', T('Mishnah')); for (const q of all) { const [x, y] = q.split(':'), o = el('option'); o.value = q; o.textContent = mode() === 'en' ? `${this.book.name} ${q}` : `יומא ${LETTERS[x]}, ${LETTERS[y]}`; pick.append(o); } pick.value = this.at; pick.onchange = () => this.turn(pick.value); 
    const opts = el('div', 'opts'), option = (text, name, then) => { const q = button(text, () => { this[name] = !this[name]; q.setAttribute('aria-pressed', this[name]); this.keep(); then?.(); }, 'opt'); q.setAttribute('aria-pressed', this[name]); opts.append(q); };
    if (this.canRead) option('Voice', 'voice', () => this.voice ? this.speak() : this.quiet()); if (mode() !== 'he') option('Translation', 'english', () => this.state()); top.append(pick, opts, button('×', () => this.close(), 'shut', 'Close'));
    const text = el('div', 'text'); this.rows = this.lines().map((l, i) => { const r = button('', () => this.go(i), 'line'), he = el('p', 'he'); he.textContent = l.he; he.lang = 'he'; he.dir = 'rtl'; r.append(he); if (mode() !== 'he') r.append(el('p', 'en', l.en)); if (l.say) r.append(el('p', 'say', l.say)); if (l.game) { const g = el('p', 'other'); g.append(el('b', '', 'In the film:'), ' ', el('span', '', l.game)); r.append(g); } text.append(r); return r; });
    const src = el('p', 'src'), a = el('a', '', 'This mishnah with its meforshim on Sefaria'); a.href = `https://www.sefaria.org/${this.book.sefaria}.${c}.${m}`; a.target = '_blank'; a.rel = 'noopener'; src.append(a, el('span', '', 'Text: Mishnah, Vilna 1913. The translation and the explanations are ours and were not reviewed by a rav.')); text.append(src);
    const bar = el('div', 'bar2'); this.playing = button('', () => this.toggle(), 'go'); this.pace = button('', () => { this.speed = SPEEDS[(SPEEDS.indexOf(this.speed) + 1) % SPEEDS.length]; this.w.film.speed = this.speed; this.state(); }, '', 'Speed');
    bar.append(button('↑', () => this.go(this.i - 1), 'step', 'The line before'), this.playing, button('↓', () => this.go(this.i + 1), 'step', 'The next line'), this.pace); const step = this.lines().find(l => l.mission); if (step) bar.append(button('Play it yourself', () => this.play(), 'self'));
    this.prev = n > 0 ? all[n - 1] : null; this.next = all[n + 1] || null; b.replaceChildren(top, text, bar); this.text = text; this.state();
  }
  state() { this.box.classList.toggle('only', !this.english); this.playing.textContent = T(this.going ? 'Pause' : 'Play'); this.pace.textContent = `${this.speed}×`; this.rows.forEach((r, i) => { r.classList.toggle('now', i === this.i); if (i === this.i) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); }); }
  turn(at, i = 0) { this.at = at; this.i = i; this.draw(); this.go(i); }
  toggle() {
    this.going = !this.going; this.w.film.paused = !this.going; if (!this.going) { if (!this.read) this.reader.stop(); }
    else if (this.over) this.go(0); else if (this.done && this.read) this.go(this.i + 1); else if (!this.read) this.speak(); this.state();
  }
  // The line is over when the film has shown it and the voice has read it.
  async speak() { this.read = false; if (!this.canRead || !this.voice || await this.reader.read(this.lines()[this.i], this.english && mode() !== 'he')) { this.read = true; this.onward(); } }
  quiet() { this.reader.stop(); this.read = true; this.onward(); }
  onward() { if (this.isOpen && this.done && this.read && this.going) this.go(this.i + 1); }
  // What a line shows is its own scene, or that of the last line before it that has one.
  async go(i) {
    const L = this.lines(); if (i < 0) return this.prev && this.turn(this.prev, this.lines(this.prev).length - 1); if (i >= L.length) return this.next ? this.turn(this.next) : (this.going = false, this.done = false, this.over = true, this.state());
    const same = i === this.i + 1 && this.shown === this.at; this.i = i; this.done = this.over = false; this.shown = this.at; this.state(); this.keep(); this.reader.stop(); this.read = false;
    const r = this.rows[i], t = this.text; t.scrollTo({ top: r.offsetTop - Math.max(12, (t.clientHeight - r.offsetHeight) / 3), behavior: this.w.calm ? 'auto' : 'smooth' });
    let k = i; if (!L[i].mission && !same) while (k > 0 && !L[k].mission) k--; const l = L[k], film = this.w.film; film.speed = this.speed;
    const shown = film.show(l.mission ? l : {}, seconds(L[i])); film.paused = !this.going && i === this.last; this.last = i; if (!film.paused) this.speak(); if (!await shown || !this.isOpen) return; this.done = true; this.onward();
  }
  // From the mishnah into the game, at the start of the mission that its scenes come from.
  play() { const l = this.lines().find(q => q.mission); this.reader.stop(); this.box.hidden = true; this.w.film.close({ play: l.mission }); }
}
