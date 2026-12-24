// Small helpers that several games share. A game talks to the engine only through the `api` that start() receives.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const pick = (list, r = Math.random) => list[Math.floor(r() * list.length)];
export const shuffle = (list, r = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sefaria = (book, at) => `https://www.sefaria.org/${book}.${at}`;
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
// Hands out the items of a list in a random order, and mixes it again when all of them have been used.
export const deck = (list, r) => { let left = []; return () => { if (!left.length) left = shuffle(list, r); return left.pop(); }; };
// A bar from 0 to 1 with a name. Returns {el, set(value, low)}.
export function meter(name) { const e = el('div', 'g-meter'), b = el('i'), t = el('span', '', name); e.append(t, b); return { el: e, name(n) { t.textContent = n; }, set(v, low) { b.style.setProperty('--v', clamp(v)); e.classList.toggle('low', !!low); } }; }
// The looks of these games. The layer is emptied at the end of a game, and this goes with it.
export function looks(api) { const l = el('link'); l.rel = 'stylesheet'; l.href = new URL('./games.css', import.meta.url).href; api.layer.append(l); }
// Buttons that can also hide, light up, warn and change their words. `big` is a large sign on the button, and `small` a line under its name.
export function pads(api, list) {
  const by = {}; let off = false; const free = o => !off && !o.hidden; const all = api.buttons(list.map(o => ({ ...o, press: () => { if (free(o)) o.press?.(); }, release: () => o.release?.() })));
  for (const o of list) { const e = all[o.id].el; by[o.id] = { o, e }; e.dataset.id = o.id; if (o.big) e.append(el('b', '', o.big)); if (o.small) e.append(el('small', '', o.small)); e.hidden = !!o.hidden; }
  return { set(id, q) { const { o, e } = by[id]; if ('hidden' in q && o.hidden !== q.hidden) { o.hidden = q.hidden; e.hidden = off || q.hidden; } if ('hot' in q) e.classList.toggle('hot', !!q.hot); if ('warn' in q) e.classList.toggle('warn', !!q.warn); },
    held: id => !off && all[id].held, show(v) { off = !v; for (const k in by) by[k].e.hidden = off || !!by[k].o.hidden; }, get height() { return document.getElementById('pads').offsetHeight || 0; } };
}
export const allowed = api => api.ui.on.allowed(); // whether the player lets the game offer things that are assur
export const tall = () => innerWidth < innerHeight;
// Things to do a little later, in the game's own time, so that they wait while a panel is open. Call tick(dt) from the game's tick.
export function later() { let list = []; const f = (sec, fn) => list.push({ sec, fn }); f.tick = dt => { for (const q of list) q.sec -= dt; const due = list.filter(q => q.sec <= 0); list = list.filter(q => q.sec > 0); for (const q of due) q.fn(); }; return f; }
// A short remark that clears away again quickly, so that it does not cover the next person.
export const remark = (api, wait, text, src) => { api.say(text, src); const n = remark.n = (remark.n || 0) + 1; wait(2.4, () => { if (remark.n === n) document.getElementById('toast').hidden = true; }); };
