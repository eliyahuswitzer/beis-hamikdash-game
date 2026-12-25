// The shir that the Leviim sang at the tamid, one perek of Tehillim for each day of the week (Mishnah Tamid 7:4; Rambam, Temidin Umusafin 6:9).
// The words are never shown or sung in the game, because the pesukim have the Name in them. What the player sings is a tune, and the game only says which perek it is.
// Nobody knows the tunes. The game uses old Jewish melodies, which are in melodies.js. `tune` is a simple one made up for the game, two phrases of five notes as heights on a scale from 0 to 7, for when there are no melodies.
import { T } from '../../engine/lang.js';
import { tehillim, tamid, temidin, klei } from './refs.js';
import { looks, pads as makePads, tally, later, el, clamp } from '../../games/kit.js';
import { MID } from './place.js';
import { MUSIC } from '../../people/instruments.js';
import { MELODIES, melodyOf, score as lay, recording } from './melodies.js';
export const SHIR = {
  sunday: { day: 'the first day of the week', perek: 24, tune: [[0, 2, 4, 5, 4], [2, 4, 6, 1, 0]] },
  monday: { day: 'the second day of the week', perek: 48, tune: [[4, 5, 7, 2, 0], [1, 3, 5, 4, 0]] },
  tuesday: { day: 'the third day of the week', perek: 82, tune: [[0, 0, 4, 3, 5], [7, 5, 2, 1, 0]] },
  wednesday: { day: 'the fourth day of the week', perek: 94, tune: [[5, 4, 1, 2, 4], [6, 2, 5, 1, 0]] },
  thursday: { day: 'the fifth day of the week', perek: 81, tune: [[2, 4, 7, 7, 3], [5, 2, 4, 1, 0]] },
  friday: { day: 'the sixth day of the week', perek: 93, tune: [[7, 4, 2, 4, 1], [3, 5, 7, 2, 0]] },
  shabbos: { day: 'Shabbos', perek: 92, tune: [[0, 4, 2, 5, 7], [6, 4, 3, 1, 0]] },
};
export const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
for (const id in SHIR) { SHIR[id].id = id; SHIR[id].src = [tehillim(SHIR[id].perek), tamid(7, 4), temidin(6, 9)]; }

// The steps from the duchan to the end of the shir. Other days can use them with another perek: shirSteps(SHIR.shabbos).
export const shirSteps = shir => [
  { id: 'signal', type: 'watch', quiet: true, points: 5, seconds: 7, title: 'Watch the southwest corner of the Mizbeach', at: 'duchan', show: 'levi-signal', aim: 'wine', effect0: 'levi-trumpets', src: [temidin(6, 6), tamid(7, 3)], during: 'Two kohanim blow silver trumpets: tekiah, teruah, tekiah. Watch for the cloths.', done: 'He bends to pour, the segan waves the cloths, and the cymbal sounds. Now!' },
  { id: 'shir', type: 'game', points: 40, title: `Sing the shir of ${shir.day}`, at: 'duchan', verb: 'Sing', hold: 0, game: 'levi-shir:' + shir.id, pass: .4, src: [...shir.src, klei(3, 3)], done: 'At every break the trumpets blow, and all the people in the Azarah bow.' },
];

const BEAT = .62, LONG = [2, 1.5, 1.5, 2, 3], GAP = .45, REST = 3.4, LEAD = 2.2, SCALE = [0, 2, 3, 5, 7, 8, 10, 12].map(n => 220 * 2 ** (n / 12)); // LONG and GAP are in beats, REST and LEAD in seconds
// Three parts, each with both phrases of the tune and then a break for the trumpets. The later parts change the tune a little, so that it stays a surprise.
export function plan(shir, speeds) {
  let t = LEAD; const notes = [], rests = [], parts = [];
  speeds.forEach((speed, part) => { parts.push(t); const beat = BEAT / speed; for (let ph = 0; ph < 2; ph++) { const tune = shir.tune[part === 1 ? 1 - ph : ph]; tune.forEach((n, i) => { const h = part === 2 && i < 4 ? 7 - n : n, b = t + LONG[i] * beat; notes.push({ a: t, b, h, id: h < 4 ? 'low' : 'high', part }); t = b + GAP * beat; }); t += beat * .8; } rests.push({ a: t, b: t + REST, part }); t += REST + .5; });
  return { tune: [], notes, rests, parts, end: t };
}
const PX = 92, LINE = 74; // how wide a second is on the strip, and where on it the present moment is
// `speeds`: how fast each part goes. In the mission it stays the same, since nothing hurries the avodah. The game in the list is a rehearsal, and that may go faster.
function sing(api, shir, speeds, rehearsal) {
  const own = MELODIES.length ? melodyOf(shir, WEEKDAYS) : null, others = MELODIES.filter(m => m !== own).sort(() => api.rand() - .5), songs = own && speeds.map((_, i) => rehearsal && i && others.length ? others[(i - 1) % others.length] : own), tape = recording(api.sound); if (songs) tape.load(songs); // a rehearsal goes through several melodies
  const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./levi.c44258b319.css', import.meta.url).href; looks(api); api.layer.append(css);
  const card = el('div', 'levi-card'), word = el('b'), strip = el('div', 'levi-strip'), roll = el('div', 'levi-roll'), line = el('i'), from = el('small'); strip.append(roll, line); card.append(word, strip, from); api.layer.append(card);
  const score = songs ? lay(songs) : plan(shir, speeds), total = score.notes.length + score.rests.length, pads = makePads(api, [{ id: 'low', text: 'Low', key: ['KeyA', 'ArrowLeft'], label: 'A', side: 'left' }, { id: 'high', text: 'High', key: ['KeyD', 'ArrowRight'], label: 'D', side: 'right' }]), sum = tally(api, pads), wait = later();
  for (const n of score.notes) { n.e = el('span', songs ? n.id + ' hold' : n.id); n.e.style.cssText = `left:${n.a * PX}px;width:${(n.b - n.a) * PX}px;${songs ? '' : `bottom:${8 + n.h * 11}px`}`; roll.append(n.e); } for (const n of score.tune) { const q = el('s'); q.style.cssText = `left:${n.a * PX}px;width:${Math.max(6, (n.b - n.a) * PX - 3)}px;bottom:${n.y}px`; roll.append(q); } for (const r of score.rests) { r.e = el('u', '', T('Trumpets')); r.e.style.cssText = `left:${r.a * PX}px;width:${(r.b - r.a) * PX}px`; roll.append(r.e); }
  const s = api.scale, d = rehearsal ? { x: 24, z: MID + 24 } : api.plan.spots.duchan, y = api.floor(d.x, d.z), around = innerWidth < innerHeight ? 1.5 : 1, aside = innerWidth > 760 && innerWidth <= 1320 ? 2.6 : 0; // where the notes stand at the right, the singers stand at the left
  api.walk(false); api.put(d.x, d.z, rehearsal ? 0 : Math.PI / 2);
  if (rehearsal) { api.camera({ pos: [d.x + 8.5 * s * around, y + 3.6 * s, d.z - 3.4 * s], look: [d.x - 1, y + 2.4 * s, d.z - aside] }); for (let i = 0; i < 6; i++) api.person('levi', i + 1, { x: d.x - .4 - (i % 2) * 1.6, z: d.z + (i < 3 ? i - 3 : i - 2) * 2.2, face: 0 }); }
  else api.camera(around > 1 ? { pos: [d.x - 9 * s, y + 3.5 * s, d.z + 3 * s], look: [d.x + 1, y + 1.7 * s, d.z - .9 * s] } : { pos: [d.x - 7.5 * s, y + 3.7 * s, d.z + 3.2 * s], look: [d.x + 1, y + 2.6 * s, d.z - 1.2 * s + aside] });
  let t = 0, i = 0, r = 0, ok = 0, on = !rehearsal, over = false, part = -1, teased = false, voice = 0, k = 0; word.textContent = T(shared.goal);
  if (rehearsal) api.ask('A rehearsal', 'Tomorrow you sing at the tamid. Today you practice with your brothers next to the chambers where the instruments are kept.', [{ text: 'Sing', go: () => { on = true; } }], 'Hold Low or High for as long as each note lasts, and let go of both when the trumpets blow. ' + (songs ? 'Each part has another melody.' : 'Each part is faster than the one before.'), [klei(3, 7)]);
  function judge(good, q, id, say) { q.done = true; q.e.className += good ? ' yes' : ' no'; if (good) { ok++; sum.right(id); } else sum.wrong(null, id && q.id ? [q.id] : []); if (say) word.textContent = T(say); }
  function tick(dt) {
    if (!on || over) return; t += dt; wait.tick(dt); const now = t >= score.notes[0].a - .4 && !(score.rests[r] && t >= score.rests[r].a); if (now !== MUSIC.song) MUSIC.sing(now); // the players stop with the singers
    const w = songs ? score.parts.findLastIndex(a => t >= a) : -1, song = w >= 0 && t < score.rests[w].a ? songs[w] : null; if (song && (tape.has(song) && (k === 0 || score.tune[k - 1].part < w || tape.on === w))) { tape.on = w; t += clamp(tape.follow(song, t - score.parts[w]), -dt * .5, dt); while (score.tune[k]?.part === w && t >= score.tune[k].a) { k++; MUSIC.note(); } } else if (!song) tape.stop(); // the notes follow what is heard
    roll.style.transform = `translateX(${LINE - t * PX}px)`; const p = score.parts.findLastIndex(a => t >= a - (a === score.parts[0] ? LEAD : 1.6)); if (p > part) { part = p; if (rehearsal) sum.level(p + 1, songs ? 1 : speeds[p]); if (songs) from.textContent = `${T('Melody:')} ${T(songs[p].name)}`; api.banner(T('The shir of the day'), `Part ${p + 1} of 3`); }
    const low = pads.held('low'), high = pads.held('high'), n = score.notes[i], q = score.rests[r];
    const right = n?.on && !n.done && (n.id === 'low' ? low && !high : high && !low); if (songs) tape.loud(right);
    while (songs && score.tune[k] && t >= score.tune[k].a) { MUSIC.note(); const z = score.tune[k++], f = 440 * 2 ** ((z.m - 69) / 12), long = z.b - z.a; api.sound.tone?.(f, long + .5, right ? .1 : .05, 'triangle'); if (right) api.sound.tone?.(f / 2, long + .15, .09); }
    if (n && t >= n.a) {
      if (!n.on) { n.on = true; n.good = n.bad = 0; n.e.classList.add('now'); word.textContent = T(n.id === 'low' ? 'Low' : 'High'); if (!songs) api.sound.tone?.(SCALE[n.h] / 2, n.b - n.a + .3, .07, 'triangle'); voice = 0; }
      if (n.id === 'low' ? low && !high : high && !low) { n.good += dt; if (!songs && (voice -= dt) <= 0) { voice = .3; api.sound.tone?.(SCALE[n.h], .42, .05); } } else if (low || high) n.bad += dt;
      if (t >= n.b) { const len = n.b - n.a, good = n.good > len * .6 && n.bad < len * .25; judge(good, n, n.id, good ? 'Together!' : n.bad > n.good ? (n.id === 'low' ? 'That one was low' : 'That one was high') : n.good ? 'Hold it to its end' : 'You missed that one'); i++; }
    } else if (q && t >= q.a) {
      if (!q.on) { q.on = true; q.bad = 0; api.fx('trumpets'); MUSIC.sound(q.b - q.a); word.textContent = T('Trumpets! Be silent'); card.classList.add('rest'); }
      if (t > q.a + .5 && (low || high)) { q.bad += dt; if (!teased && q.bad > .2) { teased = true; api.say('The Levi beside you nudges you. “Everybody stopped. You have a lovely voice. Alone.”'); } }
      if (t >= q.b) { judge(q.bad < .2, q, 'low', q.bad < .2 ? 'You stopped with everyone' : 'You sang into the break'); card.classList.remove('rest'); r++; }
    }
    api.pose((low || high) && n?.on && !n.done ? 'sing' : null, .8); if (t > score.end) done();
  }
  function done() {
    over = true; MUSIC.sing(false); api.pose(null); pads.show(false); card.hidden = true; const share = ok / total, n = Math.round(share * 100);
    api.finish({ part: clamp(share), medal: n >= 90 ? 'gold' : n >= 70 ? 'silver' : n >= 45 ? 'bronze' : null, title: n >= 90 ? 'You sang as one voice' : n >= 45 ? 'You sang with your brothers' : 'You will have it tomorrow', lines: [`${ok} of ${total} were with everyone.`, n >= 90 ? 'The Levi beside you says that your five years of training were well spent. His took six.' : 'The Leviim learn for five years before they stand here. Nobody is born knowing when to stop.', songs ? `Nobody knows the tunes they sang. You sang to ${[...new Set(songs)].map(m => `“${T(m.name)}”`).join(', ')}.${rehearsal ? '' : ' ' + T(own.origin)}` : 'Nobody knows the tunes they sang. This one was made up for the game.'], src: [...shir.src, klei(3, 7), ...[...new Set(songs || [])].map(m => [m.source.text, m.source.url])], score: sum.points, show: `${sum.points} points` });
  }
  return { tick, end() { MUSIC.sing(false); api.pose(null); tape.stop(); }, debug: () => ({ t, ok, now: score.notes[i]?.on ? score.notes[i].id : null }) };
}
const shared = { goal: 'Hold each note, and let go when the trumpets blow', kind: 'skill', role: 'levi', music: 'none' };
// One game for each perek, which a mission starts, and one for the list of games.
export const shirGame = shir => ({ ...shared, id: 'levi-shir:' + shir.id, name: 'The shir of the day', what: 'Sing with the Leviim, and stop with them', hidden: true, start: api => sing(api, shir, [1, 1, 1], false) });
export const shirRehearsal = { ...shared, id: 'levi-shir', name: 'Sing with the Leviim', what: 'Follow the tune, high and low, and be silent when the trumpets blow', start: api => sing(api, api.pick(Object.values(SHIR)), [1, 1.25, 1.5], true) };
