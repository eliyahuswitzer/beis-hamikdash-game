// What the reader says for a line. A recording is found by exactly these words, so tools that record the lines take them from here.
// Sources in brackets, such as (ויקרא טז, ל), are not read, and short forms are read in full. The Name is said as Hashem.
export const spoken = he => he.replace(/\s*\([^)]*,[^)]*\)/g, '').replace(/[()]/g, '').replace(/(^|[\s])ר['׳](?=\s)/g, '$1רבי').replace(/וכו['׳]/g, 'וכולי').replace(/וגו['׳]/g, 'וגומר').replace(/ה['׳](?=[\s.,:]|$)/g, 'השם').replace(/:\s*$/, '.').trim();
export const plain = en => en.replace(/[“”]/g, '').trim();
export const WHO = 'narrator';
// Every line of a book, for the recordings: { id, kind, who, he, en }
export const lines = book => Object.entries(book.chapters).flatMap(([c, ms]) => Object.entries(ms).flatMap(([m, ls]) => ls.map((l, i) => ({ id: `yoma-${c}-${m}-${i}`, kind: 'say', who: WHO, he: spoken(l.he), en: plain(l.en) }))));
// Reads a line aloud: the Hebrew, and then the translation when it is wanted. Without a recording it stays silent, because a device's own voice can't read a mishnah.
export class Reader {
  constructor(sound) { this.sound = sound; this.turn = 0; }
  async ready(book) { try { const i = await this.sound.index(), all = i.clips.he || {}; const { key, sentences } = await import('../../audio/text.js'); return lines(book).slice(0, 3).every(l => all[key(sentences(l.he).join(' '))]); } catch { return false; } }
  stop() { this.turn++; this.sound.hush(); }
  // True when the line was read to its end, false when it was stopped.
  async read(line, both) {
    const turn = ++this.turn, device = this.sound.deviceVoice; this.sound.deviceVoice = false;
    try { await this.sound.say({ text: spoken(line.he), lang: 'he', who: WHO }); if (turn === this.turn && both) await this.sound.say({ text: plain(line.en), lang: 'en', who: WHO }); } finally { this.sound.deviceVoice = device; }
    return turn === this.turn;
  }
}
