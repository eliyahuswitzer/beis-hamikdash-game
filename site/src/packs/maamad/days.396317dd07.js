import { T } from '../../engine/lang.js';
import { looks, pads as makePads, tally, later, el, deck, clamp } from '../../games/kit.js';
import { klei } from '../levi/refs.js';
import { MID } from '../levi/place.js';
// What the anshei ma'amad read each day: the day's own part of Maaseh Bereishis, and the next one (Rambam, Klei Hamikdash 6:6).
// The game shows only what was made on each day, and never the pesukim.
export const MADE = [['The light', '✨', 1], ['The sky', '☁️', 2], ['The sea', '🌊', 3], ['Dry land', '⛰️', 3], ['Grass', '🌿', 3], ['Fruit trees', '🌳', 3], ['The sun', '☀️', 4], ['The moon', '🌙', 4], ['The stars', '⭐', 4], ['Fish', '🐟', 5], ['Birds', '🐦', 5], ['The giant sea creatures', '🐋', 5], ['Cattle', '🐄', 6], ['Wild animals', '🦁', 6], ['Things that crawl', '🦎', 6], ['People', '🧍', 6], ['The first Shabbos', '🌅', 7]].map(([name, icon, day]) => ({ name, icon, day }));
export const NAMES = ['', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const read = (m, today) => m.day === today || m.day === today + 1;
const why = m => m.day === 1 ? 'The light was made on the first day. It is read only on Sunday.' : m.day === 7 ? 'The first Shabbos is read only on Friday.' : `It was made on day ${m.day}, so it is read on ${NAMES[m.day - 1]} and on ${NAMES[m.day]}.`;
const SAY = ['“My wife knew that one, and she was asleep.”', '“Ask me what I had for supper. That I know by heart.”', '“Close. The way Yericho is close.”', '“I also thought so, until I was four.”'];
const EACH = 8;
function test(api, levels, today, listed) {
  looks(api); const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./maamad.20a55f5d2a.css', import.meta.url).href; api.layer.append(css);
  const card = el('div', 'mm-card'), top = el('small'), icon = el('b'), name = el('strong'), bar = el('i'), note = el('p'); icon.setAttribute('aria-hidden', 'true'); card.append(top, icon, name, bar, note); api.layer.append(card);
  const days = [1, 2, 3, 4, 5, 6], pads = makePads(api, [...days.map(d => ({ id: 'd' + d, text: `Day ${d}`, key: `Digit${d}`, side: 'pick', hidden: true, press: () => answer('d' + d) })), { id: 'yes', text: 'Read it today', key: ['KeyA', 'ArrowLeft'], label: 'A', side: 'left', hidden: true, press: () => answer('yes') }, { id: 'no', text: 'Not today', key: ['KeyD', 'ArrowRight'], label: 'D', side: 'right', hidden: true, press: () => answer('no') }]), sum = tally(api, pads), wait = later(), r = api.rand;
  const s = api.scale, me = { x: 26, z: MID + 10 }, y = api.floor(me.x, me.z), tall = innerWidth < innerHeight; api.walk(false); api.put(me.x, me.z, Math.PI / 2);
  const men = [[-3.4, -4.4], [-1.4, -6], [1.4, -6], [3.4, -4.4]].map(([a, b], i) => api.person('man', i + 2, { x: me.x + a, z: me.z + b, face: Math.atan2(-b, -a) })); for (const f of men) f.face(Math.atan2(f.z - me.z, me.x - f.x)); 
  api.camera({ pos: [me.x + 1.5, y + (tall ? 5.4 : 3.9) * s, me.z + (tall ? 9 : 6) * s], look: [me.x, y + (tall ? 1.2 : 1.5) * s, me.z - 4] });
  let on = false, L = -1, n = 0, left = 0, full = 1, m = null, ok = 0, day = today || 1, last = ''; const total = levels.length * EACH, bag = Array.from({ length: 8 }, (_, d) => deck(MADE.filter(q => q.day === d), r));
  const daysLeft = deck(days, r); let row = [];
  function level() { L++; if (L >= levels.length) return done(); n = 0; const q = levels[L]; row = q.ask === 'made' ? null : Array.from({ length: EACH }, (_, i) => i < 4).sort(() => r() - .5); for (const d of days) pads.set('d' + d, { hidden: q.ask !== 'made' }); for (const k of ['yes', 'no']) pads.set(k, { hidden: q.ask === 'made' }); if (listed) sum.level(L + 1, q.speed); if (q.ask === 'today' && !today) day = 1 + Math.floor(r() * 6); if (L) { name.textContent = T(q.ask === 'moving' ? 'Now the day changes every time' : 'Now for one day of the week'); icon.textContent = top.textContent = note.textContent = ''; card.className = 'mm-card'; wait(1.9, next); } else next(); }
  function next() {
    if (n >= EACH) return level(); const q = levels[L]; if (q.ask === 'moving') day = daysLeft();
    if (q.ask === 'made') { do m = bag[daysLeft()](); while (m.name === last); } else { const near = [day, day + 1], far = [1, 2, 3, 4, 5, 6, 7].filter(d => !near.includes(d)); do m = bag[row[n] ? near[Math.floor(r() * 2)] : far[Math.floor(r() * far.length)]](); while (m.name === last && r() < .9); }
    last = m.name; n++; icon.textContent = m.icon; name.textContent = T(m.name); top.textContent = T(q.ask === 'made' ? 'On which day was it made?' : `Today is ${NAMES[day]}. Is this read today?`); card.className = 'mm-card' + (q.ask === 'moving' ? ' moving' : ''); note.textContent = ''; full = left = q.time; on = true; api.banner(T("The ma'amad"), `${L * EACH + n} of ${total}`);
  }
  const right = () => levels[L].ask === 'made' ? 'd' + m.day : read(m, day) ? 'yes' : 'no';
  function answer(id) {
    if (!on) return; on = false; const good = id === right(); card.classList.add(good ? 'good' : 'bad');
    if (good) { ok++; sum.right(id); api.fx('tap'); note.textContent = T('That is right!'); wait(.75, next); }
    else { sum.wrong(id, [right()]); api.fx('gasp', { vol: .3 }); note.textContent = T((id ? '' : 'Too slow. ') + (levels[L].ask === 'made' ? `It was made on day ${m.day}.` : why(m))); if (r() < .45) men[Math.floor(r() * 4)].say(T(SAY[Math.floor(r() * SAY.length)]), false); wait(2.9, next); }
  }
  function tick(dt) { wait.tick(dt); if (!on) return; left -= dt; bar.style.setProperty('--v', clamp(left / full)); bar.classList.toggle('low', left < full * .3); if (left <= 0) answer(null); }
  function done() {
    on = false; pads.show(false); card.hidden = true; const p = Math.round(ok / total * 100);
    api.finish({ part: ok / total, medal: p >= 90 ? 'gold' : p >= 70 ? 'silver' : p >= 45 ? 'bronze' : null, title: p >= 90 ? 'You know it by heart' : p >= 45 ? 'Nearly by heart' : 'Go over it once more', lines: [`${ok} of ${total} were right.`, 'Each day they read that day’s part of Bereishis and the next one, from the sefer in the morning. At minchah they read it by heart.'], src: [klei(6, 6), klei(6, 7)], score: sum.points, show: `${sum.points} points` });
  }
  if (listed) api.ask("The men of the ma'amad", 'You are here for a week, standing for all Yisrael. Each day you read about what was made on that day and on the day after it, and at minchah you read by heart. Your friends are testing you.', [{ text: 'Begin', go: level }], 'First say on which day each thing was made. Then say if it is read today. At the end the day changes every time.', [klei(6, 1), klei(6, 6)]); else { card.className = 'mm-card'; level(); }
  return { tick, end() {}, debug: () => ({ ok, n, L, bot: g => { if (on && left < full - .5) answer(g || r() < .3 ? right() : right() === 'yes' ? 'no' : right() === 'no' ? 'yes' : 'd1'); } }) };
}
const base = { kind: 'puzzle', role: 'yisrael', music: 'puzzle' };
export const daysGame = { ...base, id: 'maamad-days', name: 'By heart', what: "The men of the ma'amad read Bereishis all week. Do you know which day is which?", goal: 'Answer before the bar runs out', start: api => test(api, [{ ask: 'made', speed: 1, time: 8 }, { ask: 'today', speed: 1.25, time: 6.4 }, { ask: 'moving', speed: 1.5, time: 5.4 }], 0, true) };
// The same, for one day and without hurry. A mission starts it.
export const oneDay = [1, 2, 3, 4, 5, 6].map(d => ({ ...base, id: 'maamad-days:' + d, name: 'By heart', what: 'Go over the reading of today', goal: 'Is it read today?', hidden: true, start: api => test(api, [{ ask: 'today', speed: 1, time: 14 }], d, false) }));
export const games = [daysGame, ...oneDay];
