import { T } from '../engine/lang.js';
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
export function meter(name) { const e = el('div', 'g-meter'), b = el('i'), t = el('span', '', T(name)); e.append(t, b); return { el: e, name(n) { t.textContent = T(n); }, set(v, low) { b.style.setProperty('--v', clamp(v)); e.classList.toggle('low', !!low); } }; }
// The looks of these games. The layer is emptied at the end of a game, and this goes with it.
export function looks(api) { const l = el('link'); l.rel = 'stylesheet'; l.href = new URL('./games.f10e992e42.css', import.meta.url).href; api.layer.append(l); }
// Buttons that can also hide, light up, warn and change their words. `big` is a large sign on the button, and `small` a line under its name.
// A number key also works on the number pad.
const both = k => [k || []].flat().flatMap(c => /^Digit\d$/.test(c) ? [c, c.replace('Digit', 'Numpad')] : [c]);
export function pads(api, list) {
  const by = {}; let off = false; const free = o => !off && !o.hidden; const all = api.buttons(list.map(o => ({ ...o, key: both(o.key), press: () => { if (free(o)) o.press?.(); }, release: () => o.release?.() })));
  for (const o of list) { const e = all[o.id].el; by[o.id] = { o, e }; e.dataset.id = o.id; if (o.big) e.append(el('b', '', o.big)); if (o.small && T(o.small) !== T(o.text)) e.append(el('small', '', T(o.small))); e.hidden = !!o.hidden; }
  return { set(id, q) { const { o, e } = by[id]; if ('hidden' in q && o.hidden !== q.hidden) { o.hidden = q.hidden; e.hidden = off || q.hidden; } if ('hot' in q) e.classList.toggle('hot', !!q.hot); if ('warn' in q) e.classList.toggle('warn', !!q.warn); },
    mark(id, how) { const e = by[id].e; for (const k of ['yes', 'no', 'should']) e.classList.remove(k); void e.offsetWidth; e.classList.add(how); clearTimeout(e.markEnd); e.markEnd = setTimeout(() => e.classList.remove(how), how === 'should' ? 1500 : 900); }, at: id => by[id].e.getBoundingClientRect(),
    held: id => !off && all[id].held, show(v) { off = !v; for (const k in by) by[k].e.hidden = off || !!by[k].o.hidden; }, get height() { return document.getElementById('pads').offsetHeight || 0; } };
}
// Points, a streak, the level and the speed, always on the screen, and at once whether an answer was right. Three right answers in a row double what the next ones are worth, and so on up to four times.
//   const sum = tally(api, pads); sum.right('staff'); sum.wrong('shoes', ['belt']); sum.level(2, 1.4);
export function tally(api, pads) {
  const box = el('div', 'g-tally'), total = el('b', '', '0'), chain = el('span'), rank = el('small'), bars = el('i'); rank.hidden = bars.hidden = true; box.append(total, chain, rank, bars); for (let i = 0; i < 6; i++) bars.append(el('u')); api.layer.append(box); let points = 0, streak = 0, shown = 0;
  const times = () => Math.min(4, 1 + Math.floor(streak / 3)), pop = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
  function float(id, text, cls) { const e = el('div', `g-float ${cls}`, text), q = pads.at(id); e.style.left = `${q.left + q.width / 2}px`; e.style.top = `${q.top - 8}px`; api.layer.append(e); setTimeout(() => e.remove(), 1100); }
  function draw() { total.textContent = T(`${points} points`); chain.textContent = times() > 1 ? `×${times()}` : ''; }
  draw(); return {
    get points() { return points; }, get reached() { return shown; },
    right(id) { const n = 10 * times(); points += n; streak++; pads.mark(id, 'yes'); float(id, `+${n}`, 'yes'); draw(); pop(total, 'pop'); if (streak % 3 === 0 && times() > 1 && streak <= 9) { pop(chain, 'pop'); api.fx('chime', { vol: .5 }); } },
    wrong(id, should = []) { streak = 0; if (id) { pads.mark(id, 'no'); float(id, '✗', 'no'); } for (const k of should) if (k !== id) pads.mark(k, 'should'); draw(); },
    // For a game that gives its own number of points for each try. It floats up in the middle.
    add(n, good) { points += n; draw(); pop(total, 'pop'); const e = el('div', `g-float ${good ? 'yes' : 'no'}`, `+${n}`); e.style.left = '50%'; e.style.top = '46%'; api.layer.append(e); setTimeout(() => e.remove(), 1100); },
    // `speed` is how many times faster than at the start.
    level(n, speed) { rank.hidden = bars.hidden = false; rank.textContent = T(`Level ${n}, speed ${+speed.toFixed(2)}`); [...bars.children].forEach((u, i) => u.classList.toggle('on', i < Math.round(1 + (speed - 1) * 4))); if (shown && n > shown) { const e = el('div', 'g-up', T(`Level ${n}, faster!`)); api.layer.append(e); setTimeout(() => e.remove(), 1700); pop(box, 'pop'); api.fx('win', { vol: .6 }); } shown = n; api.tempo?.(speed); },
  };
}
export const allowed = api => api.ui.on.allowed(); // whether the player lets the game offer things that are assur
// Lays a person flat for a full bow, from 0 (standing) to 1. Use it with act('bow'), which stretches out the arms.
export const lie = (f, k) => { const u = f.g.userData; u.tilt.rotation.z = -1.5 * k; u.tilt.position.set(-1.1 * k, .32 * k, 0); };
// Night, until the engine has a clock that does it for every scene: the sun and the sky go, and a fire lights what is near it. Returns the way back, to call from end().
export function night(api, fire, near, power = 900) { // `near` is where people stand, so that they can be seen. `power` is the light of the fire
  const { THREE } = api, scene = api.group.parent, was = [], set = (o, k, v) => { was.push([o, k, o[k]]); o[k] = v; }, dark = new THREE.Color('#0b1226');
  for (const o of scene.children) { if (o.isDirectionalLight) { set(o, 'intensity', .9); was.push([o, 'color', o.color]); o.color = new THREE.Color('#7f97d8'); } if (o.isHemisphereLight) set(o, 'intensity', .28); if (o.material?.side === THREE.BackSide && o.material.uniforms?.sun) set(o, 'visible', false); }
  set(scene, 'environmentIntensity', .045); set(scene, 'background', dark); if (scene.fog) { was.push([scene.fog, 'color', scene.fog.color]); scene.fog.color = dark; }
  const lamp = new THREE.PointLight('#ff9a48', power, 130, 1.55); lamp.position.set(fire.x, fire.y + 7, fire.z); const at = []; for (let i = 0; i < 420; i++) { const a = api.rand() * 6.283, h = .08 + api.rand() * .9, l = Math.sqrt(1 - h * h); at.push(Math.cos(a) * l * 1500, h * 1500, Math.sin(a) * l * 1500); }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3)), new THREE.PointsMaterial({ color: '#dfe7ff', size: 2.2, sizeAttenuation: false, fog: false })); const torch = new THREE.PointLight('#ffb070', 150, 34, 1.4); if (near) torch.position.set(near.x, near.y, near.z); else torch.intensity = 0; api.group.add(lamp, torch, stars);
  return { torch, flicker(t) { lamp.intensity = power * (1 + .1 * Math.sin(t * 9) + .07 * Math.sin(t * 23)); }, end() { for (const [o, k, v] of was.reverse()) o[k] = v; } };
}
// Two people who talk look at each other.
export function toward(api, p) { const { x, z } = api.me; p.face(Math.atan2(-(x - p.x), -(z - p.z)), true); api.put(x, z, Math.atan2(-(p.x - x), -(p.z - z))); }
export const tall = () => innerWidth < innerHeight;
// Things to do a little later, in the game's own time, so that they wait while a panel is open. Call tick(dt) from the game's tick.
export function later() { let list = []; const f = (sec, fn) => list.push({ sec, fn }); f.tick = dt => { for (const q of list) q.sec -= dt; const due = list.filter(q => q.sec <= 0); list = list.filter(q => q.sec > 0); for (const q of due) q.fn(); }; return f; }
// A short remark that clears away again quickly, so that it does not cover the next person.
export const remark = (api, wait, text, src) => { api.say(text, typeof src?.[0] === 'string' ? [src] : src); const n = remark.n = (remark.n || 0) + 1; wait(2.4, () => { if (remark.n === n) document.getElementById('toast').hidden = true; }); };
// The blue button for whatever the player stands next to. list: [{p: {x, z}, verb, go, r, used}]. Call it from tick().
export function nearby(api, list) {
  let near = null, was = ''; const look = () => {
    let best = null, d = Infinity; for (const s of list) { if (s.used || s.off?.()) continue; const l = Math.hypot(s.p.x - api.me.x, s.p.z - api.me.z); if (l < (s.r || 5) && l < d) { d = l; best = s; } }
    const verb = best ? typeof best.verb === 'function' ? best.verb() : best.verb : ''; if (best !== near || verb !== was) { near = best; was = verb; api.button(best ? verb : null, best ? () => { const p = best.p; if (typeof p.face === 'function') toward(api, p); best.go(best); } : null); } return near;
  }; look.list = list; look.clear = () => { near = null; was = ''; api.button(null); }; return look; // clear() takes the button away, and the next look brings it back
}
// Hints in order: each time the next one, and the last one again. `at(n)` is told how many were asked for.
export function hints(api, list, at) { let n = 0; return { get n() { return n; }, ask() { const h = list[Math.min(n, list.length - 1)]; n++; api.say(h.text); at?.(n); } }; }
