// The song over the wine of the tamid. At each break the trumpets sound and everyone bows. They stood crowded, and there was room when they bowed.
import { T } from '../engine/lang.js';
import { ease, lie, sefaria, el, looks, pads as makePads, deck, tally } from './kit.js';
export const SRC = { rashi: ['Rashi, Sukkah 53b', sefaria('Rashi_on_Sukkah', '53b.7')], tamid: ['Mishnah Tamid 7:3', sefaria('Mishnah_Tamid', '7.3')], song: ['Rambam, Temidin Umusafin 6:5-7', sefaria('Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings', '6.5-7')], room: ['Mishnah Avos 5:5', sefaria('Pirkei_Avot', '5.5')] };
const BEAT = .56, SCALE = [294, 330, 370, 440, 494, 587, 660]; // a plain five-note tune, made here: nobody knows the tune that they sang
const SAID = [{ id: 'bow-together-1', text: 'Is that your elbow, or mine?' }, { id: 'bow-together-2', text: 'I came early to have room. So did everybody.' }, { id: 'bow-together-3', text: 'I can’t see. What are they doing? Tell me later.' }, { id: 'bow-together-4', text: 'Breathe in. No, you breathe in.' }];
// Three mornings with three breaks each. Each line has a length in beats, and in the second part the song also rests in the middle, where nobody should bow.
export const lines = r => [0, 0, 0, 1, 1, 1, 2, 2, 2].map((part, i) => { const n = part === 0 ? 8 : part === 1 ? [8, 10, 6][i % 3] + (r() < .5 ? 2 : 0) : [6, 8, 10, 12][Math.floor(r() * 4)], rest = part && r() < (part === 1 ? .8 : .6) ? 3 + Math.floor(r() * (n - 5)) : -9; return { part, n, rest }; });
export const grade = d => d < -.36 ? 'early' : Math.abs(d) <= .17 ? 'exact' : Math.abs(d) <= .36 ? 'good' : d <= .8 ? 'late' : 'missed';
const flashy = h => h === 'exact' || h === 'good', WORTH = { exact: 100, good: 85, late: 45, early: 0, missed: 0 }, WORD = { exact: 'Together!', good: 'Good', late: 'A little late', early: 'Too early. They are still singing', missed: 'Everybody else was down' };
export default {
  id: 'bow-together', music: 'none', name: 'Crowded, then room to bow', what: 'Bow with everyone when the trumpets sound', goal: 'Bow when the trumpets sound', kind: 'skill', role: 'yisrael',
  start(api) {
    looks(api); const c = { x: -5.4, z: 67.5 }, west = Math.PI / 2, r = api.rand, list = lines(r), said = deck(SAID, r), folk = [], y = api.plan.levels.EY;
    const card = el('div', 'g-card g-beats'), words = el('span'), dots = el('small'); card.append(words, dots); card.hidden = true; api.layer.append(card);
    let on = false, i = -1, t = 0, start = 0, hit = null, open = 0, down = 0, note = -1, marks = [], flash = 0, singing = null; api.walk(false); api.crowd(false); api.put(c.x, c.z, west);
    for (let a = -1; a <= 1; a++) for (let b = -4; b <= 4; b++) if (a || b) folk.push({ a: a + (r() - .5) * .24, b: b + (r() - .5) * .3, k: r() * 6, lag: r() * .16, f: api.person('man', folk.length * 5 + 2, { x: c.x, z: c.z, face: west, y }) });
    const choir = Array.from({ length: 7 }, (_, k) => api.person('levi', k * 2 + 1, { x: -12.8, z: c.z - 9 + k * 3, face: -west, y: y + 1 })); view(0); spread(0);
    const pads = makePads(api, [{ id: 'bow', text: 'Bow', key: ['Space', 'ArrowDown', 'KeyS'], label: 'Space', side: 'right', press }]), sum = tally(api, pads);
    api.ask('Crowded, then room to bow', 'The Azarah is full, and nobody can move an elbow. The wine of the tamid is being poured and the Levi’im sing. The song has three breaks. At each one the trumpets sound, and everyone bows.', [{ text: 'Listen', go: () => { on = true; card.hidden = false; next(); } }], 'Bow exactly when the trumpets sound. You come on three mornings, and there are three bows each time. At first you can see the break coming. Later you have to listen, and the song may rest without a blast.', [SRC.tamid, SRC.song]);
    function view(k) { const tall = innerWidth < innerHeight; api.camera(tall ? { pos: [c.x + 4.8, y + 11 + k * 3, c.z + 15], look: [c.x - .8, y + .4, c.z + .5] } : { pos: [c.x + 4.6, y + 7.4 + k * 3, c.z + 13], look: [c.x - 2.2, y + 1.2, c.z - 2] }); }
    // Packed shoulder to shoulder while they stand, and room around each when they bow. That the space opens in front of your eyes is a way to show it.
    function spread(k) { for (const q of folk) { const s = (1 - k) * .07, dx = 1.35 + k * 2.1, dz = 1.2 + k * 1.05; q.f.put(c.x + q.a * dx + Math.sin(t * 1.7 + q.k) * s, c.z + q.b * dz + Math.cos(t * 1.3 + q.k * 2) * s, null, y); q.f.face(west); lie(q.f, k); } }
    function next() { i++; if (i >= list.length) return end(); hit = null; note = -1; start = t + (i ? 1.1 : 1.6); if (i % 3 === 0) { api.fx(i ? 'harp' : 'cymbal', { vol: .5 }); } if (i === 2 || i === 5) folk[Math.floor(r() * folk.length)].f.say(said().text, false); }
    const at = () => start + list[i].n * BEAT; // when the trumpets sound
    function press() { if (!on || hit || i < 0 || i >= list.length) return; const d = t - at(); if (d < -list[i].n * BEAT) return; hit = grade(d); score(); down = t; if (hit === 'early') { api.fx('gasp', { vol: .35 }); } }
    function score() { marks.push(hit); sum.add(WORTH[hit], flashy(hit)); flash = hit === 'exact' || hit === 'good' ? 1 : -1; words.textContent = T(WORD[hit]); }
    function tick(dt) {
      if (!on || i >= list.length) return; t += dt; const L = list[i], b = Math.floor((t - start) / BEAT), B = at();
      if (b > note && b < L.n && t >= start) { note = b; if (b !== L.rest && b !== L.rest + 1) { const near = L.n - b, f = near <= 3 ? SCALE[near - 1] : SCALE[2 + (b * 3 + i) % 5]; api.sound.tone(f, .75, .07, 'triangle'); api.sound.tone(f / 2, .8, .05); } }
      if (t >= B && singing !== i) { singing = i; api.fx('trumpets', { vol: .9 }); open = t; }
      if (!hit && t > B + .8) { hit = 'missed'; score(); }
      const up = singing === i ? t - B : -1, k = up < 0 ? 0 : up < 2 ? ease(up / .5) : 1 - ease((up - 2) / .7); spread(k); view(k); for (const q of folk) q.f.act(up > q.lag && up < 2 ? 'bow' : null); for (const f of choir) f.act(null);
      const mine = down && t - down < (hit === 'early' ? 1 : 2) ? 1 : 0; api.pose(mine ? 'bow' : null, mine); if (up > 2.9) return next();
      if (hit === null) words.textContent = T(L.part === 2 ? 'Listen…' : 'The Levi’im are singing'); if (hit === null) flash = 0; card.className = `g-card g-beats${flash > 0 ? ' good' : flash < 0 ? ' bad' : ''}`;
      const show = L.part < 2 ? Array.from({ length: L.n }, (_, q) => q === L.rest || q === L.rest + 1 ? '–' : q <= b ? '●' : '○').join(' ') : ''; if (dots.textContent !== show) dots.textContent = show; dots.hidden = !show; api.banner(`Morning ${Math.floor(i / 3) + 1} of 3`, `Bow ${i % 3 + 1} of 3`);
    }
    function end() {
      on = false; card.hidden = true; pads.show(false); const pts = Math.round(marks.reduce((a, m) => a + WORTH[m], 0) / marks.length), ok = marks.filter(m => m === 'exact' || m === 'good').length, early = marks.filter(m => m === 'early').length;
      api.finish({ medal: ok === 9 ? 'gold' : ok >= 7 ? 'silver' : ok >= 4 ? 'bronze' : null, title: ok === 9 ? 'Every bow with everyone' : 'The song is over', lines: [`${ok} of 9 bows were with everyone.`, early ? 'You went down while they were still singing. The man behind you was very understanding.' : 'You never bowed during the singing.', 'They stood crowded, and when they bowed there was room. The Mishnah counts it among the miracles there.', 'Three breaks in the song is how Rashi explains it. The Rambam writes that there were nine blasts, and not how many breaks.'], src: [SRC.tamid, SRC.rashi, SRC.song, SRC.room], score: pts, show: `${ok} of 9 bows` });
    }
    return { tick, debug: () => ({ i, t, blast: i >= 0 && i < 9 ? at() : null, hit, marks }) };
  },
};
