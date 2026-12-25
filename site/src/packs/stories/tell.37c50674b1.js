// How a story is told. A step of a story has `lines`, and the script 'story' says them one after another while the player looks on or walks about.
// Every line says what it is: the words of the source, with the place where they stand, or our own words around them.
//   q(hebrew, english, ref)            the source tells
//   says(who, hebrew, english, ref)    somebody speaks, in the words of the source
//   ours(text, who)                    our words, told or spoken
//   a function (s, w, o)               something happens: `s` is what the stage of the story gave to begin()
// Hashem is never voiced or shown. Where the source tells what He said, the narrator reads that, and nobody speaks it.
import { T, mode } from '../../engine/lang.js';
import { gesture, talk } from '../../engine/actors.js';
import { eye, aimAt, speaker, beside, moveEye } from './view.js';
export { aimAt, beside };
// Each may end with {view: (s, w) => {...}}, which moves the view with aimAt(), or {to: id}, the one who is spoken to.
export const q = (he, en, ref, o) => ({ he, en, ref, ...o }), says = (who, he, en, ref, o) => ({ who, he, en, ref, ...o }), ours = (text, who, o) => ({ text, who, ...o });
// Words are read, or heard, at the player's own pace: a line stays as long as reading it takes, and "Next" goes on at once.
const reading = l => 1.5 + (l.he && mode() !== 'he' ? l.he.length * .035 + l.en.length * .045 : (l.he || l.text).length * .06);

let s = null, last = null, box = null, veil = null, telling = null, next = null;
export const begin = o => { s = o; return o; }; // {people: {id: {f, name, voice, body}}, mine: the player's own voice, ...}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = T(text); return e; };
export function setUp() {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./stories.071102535f.css', import.meta.url).href; document.head.append(css);
  box = el('div'); box.id = 'story'; box.hidden = true; box.setAttribute('role', 'status'); veil = el('div'); veil.id = 'storyveil'; document.body.append(veil, box);
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && next) next(); });
}
const hush = () => { box.hidden = true; next = null; };
export const tick = (dt, w) => { watchOver(w); if (telling?.seen) moveEye(dt); };
// The story is left, or the step was skipped: its words go too.
function watchOver(w) { if (telling && (w.mission !== telling.m || w.mission.step?.id !== telling.id)) { telling = null; hush(); w.sound.hush?.(); veil.className = ''; } }

const nameOf = who => who === 'me' ? s?.me || 'You' : s?.people?.[who]?.name || '';
function show(l) {
  const from = !!l.he, top = el('div', 'from'), who = l.who && el('b', '', nameOf(l.who)); top.append(el('span', '', from ? 'Words of the source' : 'Our words')); if (l.ref) { const c = el('cite', '', l.ref); top.append(c); }
  box.className = from ? 'source' : 'ours'; box.replaceChildren(top); if (who) box.append(who);
  if (from) { const p = el('p', 'he'); p.lang = 'he'; p.dir = 'rtl'; p.textContent = l.he; box.append(p); if (mode() !== 'he') box.append(el('p', 'en', l.en)); } else box.append(el('p', '', l.text));
  const b = el('button', '', 'Next'); b.type = 'button'; b.tabIndex = -1; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); next?.(); }); box.append(b); box.hidden = false;
}
// A thing may speak too, as the gates did. It has no face to look at, so its line brings its own view.
const body = (w, who) => { const g = who === 'me' ? w.body : s?.people?.[who]?.f.g; return g?.userData.bones ? g : null; };
// Moves the view for a line, and turns the player to whoever speaks to him.
function look(w, l) {
  const g = l.who && body(w, l.who), to = l.to ? body(w, l.to) : l.who === 'me' ? last : w.body; if (g && l.who !== 'me') { last = g; eye.aim.copy(g.position); } else if (l.who === 'me' && to) eye.aim.copy(to.position); if (l.view) l.view(s, w); else if (g) speaker(w, g, to || w.body); else beside(w, s?.down?.());
}
const over = () => telling?.seen?.done || new Promise(() => {}); // the player left the scene with "Skip"
async function line(w, l) {
  if (telling.seen) look(w, l); show(l); const p = l.who && body(w, l.who), hold = reading(l), who = l.who === 'me' ? s?.mine || 'me' : s?.people?.[l.who]?.voice || 'narrator'; if (p) { talk(p, hold * .8); if (!l.still) gesture(p, l.move || 'talk', { len: Math.min(4, hold) }); }
  await Promise.race([new Promise(ok => { next = ok; }), over(), Promise.all([w.wait(hold), Promise.race([Promise.resolve(w.sound.say({ who, text: l.he || l.text, lang: l.he ? 'he' : 'en' })).catch(() => {}), w.wait(12)])])]); w.sound.hush?.();
}
// `step.walk` leaves the player free to walk about while the lines go on. Otherwise the view follows the story.
export async function story(w, step, o) {
  const me = telling = { m: w.mission, id: step.id }, gone = () => o.off || telling !== me || me.over; if (!step.lines.length) { telling = null; return; }
  if (!step.walk) { eye.aim.set(w.me.x - Math.sin(w.me.face) * 5, w.me.y, w.me.z - Math.cos(w.me.face) * 5); { const a = w.plan.aims[step.aim]; if (a) eye.aim.set(a.x, w.me.y, a.z); } beside(w, s?.down?.()); me.seen = {}; me.seen.done = w.perform('story-see', { long: 3000, aim: eye.aim }).then(() => { me.over = true; }); }
  try { for (const l of step.lines) { if (gone()) break; if (typeof l === 'function') { hush(); await Promise.race([l(s, w, o), over()]); } else await line(w, l); } if (me.seen && !gone()) { o.end(); hush(); await me.seen.done; } } finally { if (telling === me) { telling = null; hush(); veil.className = ''; } }
}
// The picture goes dark, `change` happens, and it comes back. Words may be read while it is dark.
export const dark = (change, lines = []) => async (s, w, o) => {
  veil.className = 'on'; await w.wait(.8); for (const l of lines) { if (o.off || telling?.over) return; await line(w, l); hush(); } await change(s, w); w.body.position.set(w.me.x, w.me.y, w.me.z); w.body.rotation.y = w.me.face + Math.PI / 2; beside(w, s?.down?.()); await w.wait(.3); veil.className = ''; await w.wait(.5);
};
export const pause = (t, view) => (s, w) => { view?.(s, w); return w.wait(t); };

// The player walks from one place to another by himself, and what is at each of them happens when he comes close. It ends at the place number `goal`, or when he has been everywhere.
// `show` lets the arrows lead him to the nearest one. Without it he has to look around. While the player only watches, he is walked there.
export const roam = ({ places, goal, near = 2.1, found, show }) => async (s, w, o) => {
  const m = w.mission, left = new Set(places.keys()), far = i => Math.hypot(w.me.x - places[i].x, w.me.z - places[i].z), next = () => places[goal ?? [...left].reduce((a, i) => a == null || far(i) < far(a) ? i : a, null)]; let way = [], old = 0;
  const path = () => { const q = next(); if (!q) return []; if (!way.length || --old < 0 || way.at(-1).x !== q.x) { way = [...m.nav?.path(w.me, q) || [], q]; old = 30; } while (way.length > 1 && Math.hypot(way[0].x - w.me.x, way[0].z - w.me.z) < 1.2) way.shift(); return way; };
  w.story = { seek: () => path()[0] }; m.route = () => show ? path() : [];
  try { while (left.size && !o.off && w.mission === m) {
    await w.wait(.03); if (m.fx.watching?.()) { const q = path()[0]; if (q) { const dx = q.x - w.me.x, dz = q.z - w.me.z, l = Math.hypot(dx, dz) || 1, d = Math.min(l, .42); w.me.x += dx / l * d; w.me.z += dz / l * d; w.me.face = Math.atan2(-dx, -dz); } }
    for (const i of [...left]) if (far(i) < near) { left.delete(i); way = []; await found?.(i, s, w); if (i === goal) return; }
  } } finally { delete m.route; w.story = null; }
};

// ---- the steps of a story
const step = (id, at, title, lines, o) => ({ id, points: 10, at, title, lines, script: 'story', direct: true, ...o });
export const hear = (id, at, title, lines, o) => step(id, at, title, lines, { type: 'watch', points: 5, ...o }); // it begins by itself when he comes there
export const act = (id, at, verb, title, lines, o) => step(id, at, title, lines, { type: 'do', aim: at, verb, ...o }); // it begins when he does it
export const ref = (name, path) => [name, `https://www.sefaria.org/${path}`];
