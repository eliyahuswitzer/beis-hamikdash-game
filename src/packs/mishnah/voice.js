// The voice of the Mishnayos view: what it says for a line, and the one who reads it.
// A recording is found by exactly these words, so tools that record the lines take them from here.
// What is in brackets is not read: sources, such as (ויקרא טז, ל), and words that the edition itself doubts (7:1); and short forms are read in full. Other readings (Shekalim 8:8) are read, because the halacha goes by them. The Name is said as Hashem, and the short one, printed here with a dash, as Kah.
export const spoken = he => he.replace(/\s*\((ספרים אחרים[^)]*)\)/g, ', $1,').replace(/\s*\([^)]*\)/g, '').replace(/(^|[\s])ר['׳](?=\s)/g, '$1רבי').replace(/וכו['׳]/g, 'וכולי').replace(/וגו['׳]/g, 'וגומר').replace(/ה['׳](?=[\s.,:]|$)/g, 'השם').replace(/לי-ה/g, 'לקה').replace(/:\s*$/, '.').replace(/,$/, '.').trim();
export const plain = en => en.replace(/\s*\((other books[^)]*)\)/g, ', $1,').replace(/\s*\([^)]*\)/g, '').replace(/[“”]/g, '').replace(/,\./g, '.').trim();
export const WHO = 'Tuvyah';
// Every line of a book, for the recordings: { id, kind, who, he, en }
export const lines = book => Object.entries(book.chapters).flatMap(([c, ms]) => Object.entries(ms).flatMap(([m, ls]) => ls.map((l, i) => ({ id: `${book.id}-${c}-${m}-${i}`, kind: 'say', who: WHO, he: spoken(l.he), en: plain(l.en) }))));
// Speech in less or more time, at the same height. Short pieces are laid over each other, each moved a little to where it fits best on the one before it.
export function stretch(ctx, buffer, rate) {
  if (Math.abs(rate - 1) < .01) return buffer; const hz = buffer.sampleRate, x = buffer.getChannelData(0), size = Math.round(hz * .04) & ~1, half = size / 2, seek = Math.round(hz * .012), long = Math.max(size, Math.ceil(x.length / rate)), out = ctx.createBuffer(1, long + size, hz), y = out.getChannelData(0), win = new Float32Array(size);
  for (let i = 0; i < size; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / size); let last = 0; for (let i = 0; i < half; i++) y[i] = x[i] || 0;
  for (let at = 0; at < long; at += half) {
    const want = Math.round(at * rate), follow = last + half; let best = want, score = -Infinity;
    if (at) for (let c = want - seek; c <= want + seek; c += 4) { if (c < 0) continue; let s = 0, e = 1e-6; for (let i = 0; i < half; i += 6) { const v = x[c + i] || 0; s += v * (x[follow + i] || 0); e += v * v; } s /= Math.sqrt(e); if (s > score) { score = s; best = c; } }
    for (let i = at ? 0 : half; i < size && at + i < y.length; i++) y[at + i] += (x[best + i] || 0) * win[i]; last = best;
  }
  return out;
}
const PAUSE = { part: .16, tongue: .5 }; // seconds between two recordings of one text, and between the Hebrew and the translation
// Reads a line aloud: the Hebrew, and then the translation when it is wanted. It can stop in the middle and go on from there, and change its speed.
export class Reader {
  constructor(sound) { Object.assign(this, { sound, rate: 1, job: null, all: null }); }
  // True when any line of the books has a recording.
  async ready(books) { try { const [i, t] = await Promise.all([this.sound.index(), import('../../audio/text.js')]); this.all = i; this.t = t; return books.flatMap(lines).some(l => this.find(l.he, 'he')); } catch { return false; } }
  find(text, lang) { return this.all && this.sound.recorded(this.all.clips[lang] || {}, this.t.sentences(text), this.sound.voiceOf(WHO), false); }
  has(line) { return !!this.find(spoken(line.he), 'he'); }
  // Fetches a line. Gives its pieces and how many seconds they take, or null when the Hebrew has no recording.
  async load(line, both) {
    if (!this.sound.a) return null; try {
      const list = []; for (const [lang, text] of [['he', spoken(line.he)], ...(both ? [['en', plain(line.en)]] : [])]) { const found = this.find(text, lang); if (!found) { if (lang === 'he') return null; continue; } const got = await Promise.all(found.map(c => this.sound.clip(this.all.packs[c[0]], c[1], c[2]))); got.forEach((buffer, n) => list.push({ lang, buffer, gap: n < got.length - 1 ? PAUSE.part : PAUSE.tongue })); }
      return { list, long: list.reduce((s, q) => s + q.buffer.duration + q.gap, 0) };
    } catch { return null; }
  }
  // Gives true when the line was read to its end, and false when it was stopped. `part` is called with the language when a piece begins.
  // `from` is how much of the line was read before (0 to 1).
  read(loaded, part, from = 0) { this.stop(); let i = 0, at = from * loaded.long; for (const { list } = loaded; i < list.length - 1 && at >= list[i].buffer.duration; i++) at = Math.max(0, at - list[i].buffer.duration - list[i].gap); at = Math.min(at, Math.max(0, loaded.list[i].buffer.duration - .1)); return new Promise(ok => { this.job = { ...loaded, i, at, ok, part }; this.sound.under(.35); this.start(); }); }
  start() {
    const j = this.job, a = this.sound.a; if (!j || j.src || !a) return; const q = j.list[j.i]; if (!q) return this.end(true); j.part?.(q.lang); j.t = a.currentTime + .02; j.rate = this.rate;
    const s = j.src = a.createBufferSource(); s.gain = a.createGain(); s.buffer = stretch(a, q.buffer, j.rate); s.connect(s.gain).connect(this.sound.bus.speech); s.start(j.t, j.at / j.rate); j.a = a;
    s.onended = () => { if (this.job !== j || j.src !== s) return; j.src = null; j.i++; j.at = 0; j.wait = setTimeout(() => { j.wait = 0; this.start(); }, q.gap / j.rate * 1000); };
  }
  get reading() { return !!this.job; }
  // How much of the line was read, from 0 to 1.
  get part() { const j = this.job; if (!j) return 0; let s = j.at + (j.src ? Math.max(0, j.a.currentTime - j.t) * j.rate : 0); for (let i = 0; i < j.i; i++) s += j.list[i].buffer.duration + j.list[i].gap; return Math.min(1, s / j.long); }
  pause() { const j = this.job; if (!j) return; clearTimeout(j.wait); if (j.src) { j.at += Math.max(0, j.a.currentTime - j.t) * j.rate; this.cut(j); } }
  resume() { if (this.job && !this.job.src) { clearTimeout(this.job.wait); this.start(); } }
  cut(j) { const s = j.src; j.src = null; s.onended = null; try { s.gain.gain.setTargetAtTime(0, j.a.currentTime, .015); s.stop(j.a.currentTime + .08); } catch {} }
  set speed(v) { const j = this.job, on = j?.src; if (on) this.pause(); this.rate = v; if (on) this.start(); }
  stop() { if (this.job) { this.pause(); this.end(false); } }
  end(whole) { const j = this.job; this.job = null; if (this.sound.a) this.sound.under(1); j.ok(whole); }
}
