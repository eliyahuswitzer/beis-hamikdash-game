// The melodies of the singing game: old Jewish tunes in the public domain, played without words. Nobody knows the tunes of the Leviim themselves, and the game says so.
// { id, name, origin, source: { text, url }, license, day, bpm, phrases, audio }
//   day      the day of SHIR that sings it, if it has one of its own
//   phrases  lists of [midi pitch, beats], with null for a rest; bpm counts the same beats
//   audio    { file, at }: a recording in src/audio/ of one pass, and the second in it when the first note starts. Without one the notes are played in code.
// The source and license of each are also in src/audio/SOUNDS.md.
export const MELODIES = [
  { id: 'ledavid', day: 'sunday', name: 'LeDavid Mizmor', bpm: 104, license: 'Public domain', audio: { file: 'clips/shir-ledavid.mp3', at: 0.15 },
    origin: 'Israel Mombach, choirmaster of the Great Synagogue of London, printed 1881. He wrote it for this same perek.',
    source: { text: 'I. L. Mombach, Ne’im Zemiros Yisrael (London, 1881), page 134, the opening', url: 'https://shulmusic.org/sheetmusic/index.html' },
    phrases: [[[65, 0.75], [65, 0.25], [65, 1], [74, 1], [72, 1], [70, 0.5], [70, 0.5], [69, 1.5], [67, 0.5], [65, 1]], [[65, 1], [67, 1], [69, 0.5], [70, 0.5], [69, 1], [70, 0.5], [72, 0.5], [70, 1], [72, 0.5], [74, 0.5], [72, 2]], [[74, 0.5], [67, 0.5], [69, 0.5], [70, 0.5], [72, 0.5], [65, 0.5], [67, 0.5], [69, 0.5], [70, 0.5], [74, 0.5], [72, 0.5], [70, 0.5], [69, 0.5], [null, 0.25]], [[65, 0.25], [65, 0.5], [65, 0.5], [67, 1], [69, 0.5], [70, 0.5], [69, 0.75], [69, 0.25], [67, 1], [65, 2]]] },
  { id: 'yigdal', day: 'monday', name: 'Yigdal', bpm: 108, license: 'Public domain', audio: { file: 'clips/shir-yigdal.mp3', at: 0.15 },
    origin: 'A tune of the Great Synagogue of London, where the chazzan Meyer Lyon (“Leoni”) sang it about 1770.',
    source: { text: 'Jewish Encyclopedia, “Yigdal”, the tune marked B', url: 'https://www.jewishencyclopedia.com/articles/15086-yigdal.html' }, // the notes were taken from a public domain file of the same tune, named in SOUNDS.md
    phrases: [[[60, 1], [65, 1], [67, 1], [68, 1], [70, 1], [72, 3]], [[68, 1], [70, 1], [72, 1], [73, 1], [75, 1], [72, 3]], [[60, 1], [65, 1], [67, 1], [68, 1], [70, 1], [72, 1], [70, 0.5], [72, 0.5], [73, 1], [72, 0.5], [70, 0.5]], [[68, 2], [67, 2], [65, 3]]] },
  { id: 'ein-kelokeinu', day: 'tuesday', name: 'Ein Keilokeinu', bpm: 116, license: 'Public domain', audio: { file: 'clips/shir-ein-kelokeinu.mp3', at: 0.15 },
    origin: 'The tune still sung today, as it was printed in London in 1881.',
    source: { text: 'I. L. Mombach, Ne’im Zemiros Yisrael (London, 1881), page 106, the second verse', url: 'https://shulmusic.org/sheetmusic/index.html' },
    phrases: [[[64, 2], [66, 1], [68, 1], [69, 2], [68, 1], [69, 1]], [[71, 2], [73, 1], [74, 1], [73, 1.5], [71, 0.5], [69, 1], [null, 1]], [[76, 1], [71, 1], [73, 1], [74, 1], [74, 1], [73, 1], [71, 1], [69, 1]], [[73, 1], [71, 1], [69, 1], [68, 1], [68, 2], [69, 1]]] },
  { id: 'glasgow', day: 'wednesday', name: 'A Hebrew melody', bpm: 84, license: 'Public domain', audio: { file: 'clips/shir-glasgow.mp3', at: 0.15 },
    origin: 'Written down from somebody’s singing, and printed in Glasgow in 1844. The book calls it only “Hebrew melody”.',
    source: { text: 'W. Hamilton, Universal Tune-Book, volume 1 (Glasgow, 1844), page 171, from the fifth bar', url: 'https://imslp.org/wiki/Hamilton\'s_Universal_Tune-Book_(Various)' },
    phrases: [[[72, 1.5], [74, 0.5], [76, 1], [76, 1], [77, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [74, 0.5], [71, 0.5], [67, 1]], [[69, 1.5], [71, 0.5], [72, 1], [72, 1], [74, 0.5], [72, 0.5], [71, 0.5], [69, 0.5], [71, 0.5], [67, 0.5], [64, 1]], [[64, 1], [69, 0.5], [64, 0.5], [69, 1], [69, 1], [67, 0.5], [64, 0.5], [67, 0.5], [71, 0.5], [69, 2]]] },
  { id: 'hodu', day: 'thursday', name: 'Hodu', bpm: 96, license: 'Public domain', audio: { file: 'clips/shir-hodu.mp3', at: 0.15 },
    origin: 'The tune of Hallel on Rosh Chodesh in the Great Synagogue of London, printed 1881.',
    source: { text: 'I. L. Mombach, Ne’im Zemiros Yisrael (London, 1881), page 114', url: 'https://shulmusic.org/sheetmusic/index.html' },
    phrases: [[[69, 1], [71, 0.5], [69, 0.5], [69, 1], [67, 1], [66, 1], [69, 0.5], [67, 0.5], [64, 1], [null, 1]], [[66, 1], [67, 0.5], [67, 0.5], [69, 1], [71, 0.5], [67, 0.5], [66, 1], [64, 1], [62, 2]], [[71, 1], [74, 0.75], [72, 0.25], [71, 0.75], [69, 0.25], [67, 1], [67, 1], [69, 1], [71, 2]], [[71, 1], [74, 0.75], [72, 0.25], [71, 0.75], [69, 0.25], [67, 1], [67, 1], [66, 1], [67, 2]]] },
  { id: 'hashem-malach', day: 'friday', name: 'Hashem Malach', bpm: 138, license: 'Public domain', audio: { file: 'clips/shir-hashem-malach.mp3', at: 0.15 },
    origin: 'Israel Mombach, choirmaster of the Great Synagogue of London, printed 1881. He wrote it for this same perek.',
    source: { text: 'I. L. Mombach, Ne’im Zemiros Yisrael (London, 1881), page 48, the opening', url: 'https://shulmusic.org/sheetmusic/index.html' },
    phrases: [[[67, 0.75], [67, 0.25], [67, 1], [76, 1], [72, 1], [67, 2], [64, 0.5], [65, 0.5], [67, 1], [72, 1], [71, 1], [72, 2]], [[72, 0.5], [71, 0.5], [69, 1], [69, 1], [71, 1], [72, 2], [74, 1], [76, 1], [69, 1], [74, 1], [72, 1], [71, 0.5], [null, 0.5]], [[71, 1], [74, 1], [72, 1], [71, 1], [74, 1], [72, 1], [71, 1], [69, 0.5], [71, 0.5], [72, 1], [71, 1]], [[71, 1], [69, 1], [74, 1], [74, 0.5], [72, 0.5], [71, 0.75], [71, 0.25], [69, 0.5], [69, 0.5], [67, 2]], [[67, 1], [76, 0.5], [74, 0.5], [72, 1], [71, 1], [72, 3]]] },
  { id: 'mizmor-shir', day: 'shabbos', name: 'Mizmor Shir', bpm: 96, license: 'Public domain', audio: { file: 'clips/shir-mizmor-shir.mp3', at: 0.15 },
    origin: 'Israel Mombach, choirmaster of the Great Synagogue of London, printed 1881. He wrote it for this same perek.',
    source: { text: 'I. L. Mombach, Ne’im Zemiros Yisrael (London, 1881), page 45, the first and last lines of the choir', url: 'https://shulmusic.org/sheetmusic/index.html' },
    phrases: [[[67, 1], [71, 0.5], [71, 0.5], [72, 1], [71, 0.5], [71, 0.5], [71, 1], [69, 1], [67, 1]], [[67, 0.5], [66, 0.5], [64, 1], [67, 0.5], [67, 0.5], [72, 1], [71, 1], [71, 1], [69, 1], [null, 1]], [[62, 0.5], [62, 0.5], [72, 1], [71, 0.5], [71, 0.5], [69, 1], [71, 0.5], [72, 0.5]], [[74, 0.5], [74, 0.5], [72, 1], [71, 0.5], [67, 0.5], [67, 0.5], [67, 0.5], [64, 0.5], [64, 0.5], [72, 1], [71, 0.5], [71, 0.5], [69, 1], [67, 2]]] },
];

const REST = 3.4, LEAD = 2.2, SHORT = .7, BREATH = .3; // seconds: the break for the trumpets, before the first note, the shortest time to hold, and a rest that lets go
export const melodyOf = (shir, days) => MELODIES.find(m => m.day === shir.id) || MELODIES[Math.max(0, days.indexOf(shir.id)) % (MELODIES.length || 1)];

// The notes of one pass in seconds, and what the player holds. Neighbouring notes on the same side of `cut` are one hold, and a hold that would be too short joins the ones around it.
function holds(notes, cut) {
  const list = []; for (const n of notes) { const id = n.m < cut ? 'low' : 'high', q = list.at(-1); if (q && q.id === id && n.a - q.b < BREATH && !n.first) q.b = n.b; else list.push({ id, a: n.a, b: n.b }); }
  for (;;) {
    const i = list.reduce((s, q, j) => q.b - q.a < SHORT && (s < 0 || q.b - q.a < list[s].b - list[s].a) ? j : s, -1); if (i < 0 || list.length === 1) return list;
    const q = list[i], before = list[i - 1], after = list[i + 1], near = !after || before && q.a - before.b <= after.a - q.b ? before : after; near.a = Math.min(near.a, q.a); near.b = Math.max(near.b, q.b); list.splice(i, 1);
    for (let j = list.length - 1; j > 0; j--) if (list[j].id === list[j - 1].id && list[j].a - list[j - 1].b < BREATH) { list[j - 1].b = list[j].b; list.splice(j, 1); }
  }
}
export function pass(m) {
  const beat = 60 / m.bpm, notes = []; let t = 0; for (const p of m.phrases) p.forEach(([pitch, beats], i) => { const b = t + beats * beat; if (pitch != null) notes.push({ a: t, b, m: pitch, first: !i }); t = b; });
  // Where low ends and high begins: the pitch that gives the most to do, while neither side has less than a quarter of the time.
  const pitches = [...new Set(notes.map(n => n.m))].sort((a, b) => a - b), all = notes.reduce((s, n) => s + n.b - n.a, 0); let best = null;
  for (const cut of pitches.slice(1)) { const h = holds(notes, cut), low = h.reduce((s, q) => s + (q.id === 'low' ? q.b - q.a : 0), 0) / all, worth = h.length - (low < .25 || low > .75 ? 100 : 0) - Math.abs(low - .5); if (!best || worth > best.worth) best = { cut, h, worth }; }
  best ||= { cut: pitches[0] + 1, h: holds(notes, pitches[0] + 1) };
  const lo = pitches[0], hi = pitches.at(-1); for (const n of notes) n.y = n.m < best.cut ? 5 + 34 * (n.m - lo) / Math.max(1, best.cut - 1 - lo) : 59 + 34 * (n.m - best.cut) / Math.max(1, hi - best.cut); // how high the note stands on the strip, in the half where it belongs
  return { notes, holds: best.h, long: t };
}
// The whole game: one melody for each pass, and a break for the trumpets after it.
export function score(melodies) {
  let t = LEAD; const tune = [], notes = [], rests = [], parts = [], starts = [];
  melodies.forEach((m, part) => { parts.push(t); starts.push(m); const p = pass(m); for (const n of p.notes) tune.push({ ...n, a: n.a + t, b: n.b + t, part }); for (const q of p.holds) notes.push({ ...q, a: q.a + t, b: q.b + t, part }); t += p.long + .4; rests.push({ a: t, b: t + REST, part }); t += REST + .5; });
  return { tune, notes, rests, parts, melodies: starts, end: t };
}
// Plays the recording of a pass in step with the game. Whatever has not arrived in time is played from its notes instead.
const ready = new Map();
export function recording(sound) {
  let now = null, quiet = 0, tried = 0; const a = () => sound.a, stop = () => { try { now?.s.stop(); } catch {} now = null; };
  const start = (m, at) => { stop(); tried = performance.now(); const s = a().createBufferSource(), g = a().createGain(), from = m.audio.at || 0; s.buffer = ready.get(m.audio.file); g.gain.value = .5; s.connect(g).connect(sound.bus.effects); s.start(0, Math.max(0, from + at)); now = { s, g, m, zero: a().currentTime - at }; };
  return {
    load(list) { for (const m of list) if (m.audio && a() && !ready.has(m.audio.file)) { ready.set(m.audio.file, null); fetch(new URL('../../audio/' + m.audio.file, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => a().decodeAudioData(b)).then(b => ready.set(m.audio.file, b)).catch(() => ready.delete(m.audio.file)); } },
    has: m => !!(m.audio && a() && ready.get(m.audio.file)),
    // `at` is where the game is in the pass. Returns how far the recording is ahead of it, in seconds, so that the notes follow what is heard.
    follow(m, at) { clearTimeout(quiet); quiet = setTimeout(stop, 250); if (now?.m !== m) { start(m, at); return 0; } const off = a().currentTime - now.zero - at; if (Math.abs(off) > .4 && performance.now() - tried > 600) { start(m, at); return 0; } return Math.abs(off) > .4 ? 0 : off; },
    loud(on) { now?.g.gain.setTargetAtTime(on ? 1 : .5, a().currentTime, .08); }, stop() { clearTimeout(quiet); stop(); },
  };
}
