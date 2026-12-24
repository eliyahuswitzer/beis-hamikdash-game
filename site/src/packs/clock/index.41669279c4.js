// The clock: the hour, the light that follows it, how fast time goes, and the last moment for what the player is doing.
import { T } from '../../engine/lang.js';
import { save } from '../../engine/save.js';
import { makeLight } from './sky.js';
import { screen } from './screen.js';
import { events, limitOf, LIMITS, tamid, DAWN, NIGHT, MORNING, STARTS, LIMB, EARLY, HOUR } from './data.js';
// `day` is what lasts from one korban to the next: the hour, and how many were brought.
const c = { day: null, rate: 1, light: null, at: new Map(), mission: null, back: false, gamed: false, skip: null, told: new Set(), lines: [] };
const HOLD = .25; // in the easy mode the day stops this long before the last moment
const usual = w => w.def?.hour ?? w.choice.day.hour ?? 3, place = w => `${w.choice.building.id}/${w.choice.day.id}`, gaming = () => document.body.classList.contains('gaming');
const say = (text, src) => { if (!c.lines.some(l => l[0] === text)) c.lines.push([text, src]); };
export const part = h => h < DAWN || h >= NIGHT ? 'Night' : h < 0 ? 'Before sunrise' : h < 6 ? 'Morning' : h < 12 ? 'Afternoon' : 'Bein hashmashos';
export const number = h => { const q = Math.round(h * 2) / 2, n = Math.floor(q); return `${n || q === 0 ? n : ''}${q % 1 ? '½' : ''}`; };
export const hours = h => h < .5 ? 'Less than half an hour' : `${number(h)} ${number(h) === '1' || number(h) === '½' ? 'hour' : 'hours'}`;
export const hourName = h => h >= 0 && h < 12 ? `Hour ${Math.floor(h) + 1} of the day` : part(h);
// The next step of the mission that has a last moment: {id, at, warn, ...}
export function limit(w) { const m = w.mission, def = w.def; if (!m || !(m.i >= 0) || m.outcome?.stop) return null; for (let i = m.i; i < def.steps.length; i++) { const id = limitOf(def, def.steps[i]); if (id) return { id, ...LIMITS[id], at: LIMITS[id].at(w.choice.day.id) }; } return null; }
export const next = w => { const h = w.hour, l = events(w.choice.day.id), dawn = { ...l[0], at: l[0].at + 24 }; return [...l, dawn].find(e => e.at > h + .02) || dawn; };
export const setRate = v => { c.rate = v; save.setClock?.(v); };
export const rate = () => c.rate, brought = () => c.day?.count || 0;
export const skipTo = at => { c.skip = at; };

function fresh(w, hour) { const had = !!c.day; c.day = { place: place(w), hour, count: 0 }; c.told.clear(); if (had) w.emit('newday'); }
function begun(w) { // a mission begins. It goes on with the same day when there is still time for it
  const def = w.def, job = /^avodah-(.+)$/.exec(def.from?.id || '')?.[1], same = c.day?.place === place(w); c.at.clear(); c.skip = null; c.lines.length = 0; c.back = c.gamed = false; if (!same) c.day = null;
  const bound = def.steps.map(s => limitOf(def, s)).find(Boolean); let hour;
  if (def.hour != null || job) { hour = def.hour ?? STARTS[job] ?? LIMB; if (def.follows && c.day) hour = Math.max(hour, c.day.hour); if (c.day?.hour > hour + .01) fresh(w, hour); }
  else if (bound) { const last = LIMITS[bound].at(w.choice.day.id) - 1.5; if (c.day?.hour > last) { fresh(w, MORNING); say('It was too late in the day for another korban, so this is the next morning.'); } else if (c.day?.count) say(`You have already brought ${c.day.count} today, and there is time for one more.`); hour = Math.max(MORNING, c.day?.hour ?? MORNING); }
  else hour = c.day?.hour ?? w.hour;
  if (!c.day) fresh(w, hour); c.day.hour = hour; w.hour = hour;
}
function late(w, l) { // the time has passed, and this korban can't go on
  const m = w.mission, s = m.step, r = m.outcome = { stop: true, ...l.late }; m.wrongAt = m.i; m.results.push({ id: s.id, got: 0, of: s.points }); for (const q of m.results) q.hidden = false;
  m.fines.push({ points: r.points, act: r.title, at: m.i }); w.ui.score(m); w.emit('score', { points: r.points, text: r.title, step: s.id, total: m.score }); m.busy = true; w.ui.outcome(r, () => { m.busy = false; m.go(m.def.steps.length); });
}
const system = {
  id: 'clock',
  start(w) {
    c.rate = save.clock?.() ?? 1; c.light = makeLight(w); if (w.plan) c.light.built(); const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./clock.fe317c2289.css', import.meta.url).href; document.head.append(css);
    const b = c.box = document.createElement('button'); b.type = 'button'; b.id = 'clock'; b.append(document.createElement('i'), document.createElement('b'), document.createElement('span')); b.onclick = () => w.live && w.open('clock-day'); document.body.append(b);
    w.on('build', () => c.light.built()); w.on('hour', () => { if (c.light) c.light.set(w.hour, gaming()); }); w.on('mission', () => begun(w)); w.on('rewind', () => { c.back = true; c.skip = null; });
    w.on('sleep', () => { c.day ||= {}; fresh(w, DAWN); });
    w.on('step', ({ step }) => { if (step.id === 'shechitah' && w.def.from?.id === 'avodah-shechitah' && w.hour < 0) w.score(EARLY.points, EARLY.text, EARLY.src); });
    w.on('end', ({ mission }) => { if (c.day && !mission.outcome?.stop && mission.def.steps.some(s => limitOf(mission.def, s)) && c.mission !== mission) { c.mission = mission; c.day.count++; } });
  },
  tick(dt, w) {
    if (gaming()) { c.gamed = true; return show(w); } if (!w.live || !c.day) return show(w);
    if (c.gamed) { c.gamed = false; if (w.hour === usual(w)) w.hour = c.day.hour; } // a small game sets its own light, and then the day goes on from where it was
    const m = w.mission, l = limit(w); if (c.back) { c.back = false; const was = c.at.get(m.i) ?? w.hour; w.hour = l ? Math.min(was, l.at - 1.5) : was; c.told.clear(); }
    const from = w.hour; if (m && !c.at.has(m.i)) c.at.set(m.i, from); for (const i of [...c.at.keys()]) if (i > m.i) c.at.delete(i);
    let h = from; if (c.skip != null) { h = Math.min(c.skip, h + dt * Math.max(.9, Math.min(5, (c.skip - h) * 1.6 + .3))); if (h >= c.skip) c.skip = null; } else h += dt * c.rate / HOUR;
    if (l) { const left = l.at - h, once = (k, t) => { if (!c.told.has(l.id + k)) { c.told.add(l.id + k); say(t); } }; if (w.easy && left < HOLD) { h = l.at - HOLD; c.skip = null; once('hold', l.hold); } else if (left <= 0) { w.hour = c.day.hour = h; c.skip = null; return late(w, l); } else if (left < 1 && c.rate <= 3) once('warn', l.warn); }
    for (const e of events(w.choice.day.id)) if (e.say && from < e.at && h >= e.at) say(e.say, e.src);
    if (h >= DAWN + 24) { h -= 24; if (m?.def.free) { fresh(w, h); c.day.hour = h; } say('It is dawn, and a new day of avodah begins.', events(w.choice.day.id)[0].src); }
    if (h !== from) w.hour = h; c.day.hour = h; people(w, h); show(w, l);
  },
  save: w => c.day && { ...c.day, hour: w.hour, at: [...c.at] },
  load(d, w) { if (!d || !Number.isFinite(d.hour)) return; c.day = { place: place(w), hour: d.hour, count: d.count | 0 }; c.at = new Map(d.at || []); w.hour = d.hour; },
  keys: { KeyH: ['The time of day: what comes next, and how fast time goes', w => w.open('clock-day')] },
};
// At night most of the visitors have gone home.
let few = false, whose = null;
function people(w, h) { if (whose !== w.def) { whose = w.def; few = false; } if (w.def?.crowd != null || w.choice.day.crowd != null) return; const now = h >= NIGHT || h < DAWN; if (now !== few) { few = now; w.crowd.show(now ? .3 : true); } }
let wait = 0, was = '';
function show(w, l) {
  const toast = document.getElementById('toast'); if (c.lines.length && w.live && toast.hidden) w.ui.say(...c.lines.shift());
  const b = c.box; b.hidden = !w.live || !c.day; if (b.hidden || (wait = (wait + 1) % 12)) return; l ??= limit(w);
  const h = w.hour, e = next(w), left = l && l.at - h, held = l && w.easy && left <= HOLD + .001, text = held ? 'The day waits for you' : l ? `${l.short}: ${hours(left).toLowerCase()} left` : `${e.name}: ${e.about || e.at - h < .5 ? 'soon' : `in ${hours(e.at - h).toLowerCase()}`}`, key = [hourName(h), text, T(text)].join('|');
  b.style.setProperty('--at', Math.max(0, Math.min(1, h / 12))); b.classList.toggle('night', h < 0 || h >= 12); b.classList.toggle('near', !!l && left < 1); b.classList.toggle('mine', !!l); if (key === was) return; was = key;
  b.children[1].textContent = T(hourName(h)); b.children[2].textContent = T(text); b.setAttribute('aria-label', `${T(hourName(h))}. ${T(text)}`);
}
export default { id: 'clock', systems: [system], screens: { 'clock-day': screen } };
