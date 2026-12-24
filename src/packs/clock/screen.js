// The page about the time of day. It opens from the clock on the screen, or with T.
import { T } from '../../engine/lang.js';
import { events, SPEEDS, HOURS_SRC } from './data.js';
import { hourName, hours, number, limit, rate, setRate, skipTo, brought, part } from './index.js';
const cite = src => { const p = document.createElement('span'); p.className = 'refs'; src.forEach(([t, u], i) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = T(t); if (i) p.append('; '); p.append(a); }); return p; };
export function screen(w, el) {
  const h = w.hour, l = limit(w), list = events(w.choice.day.id), out = [el('h2', '', 'The time of day')], button = (text, go, c = '') => { const b = el('button', c, text); b.type = 'button'; b.onclick = go; return b; };
  const bar = el('div', 'clock-bar'), at = x => `${(x + 1.5) / 15 * 100}%`; bar.setAttribute('aria-hidden', 'true'); for (const e of list) if (e.at < 13) { const i = el('i'); i.style.left = at(e.at); bar.append(i); } { const m = el('b'); m.style.left = at(Math.max(-1.5, Math.min(13.5, h))); bar.append(m); }
  out.push(bar, el('p', 'lead', h >= 0 && h < 12 ? `${hourName(h)}. ${part(h)}.` : `${part(h)}.`));
  if (l) out.push(el('p', '', `${l.left}: ${hours(Math.max(0, l.at - h)).toLowerCase()}.`), el('p', 'note', w.easy ? 'The day waits for you just before the last moment. In the harder mode it does not.' : 'In the harder mode the day does not wait for you.'));
  if (brought()) out.push(el('p', 'note', `Korbanos you brought today: ${brought()}`));
  const f = el('fieldset'); f.append(el('legend', '', 'How fast time goes')); for (const [v, name] of SPEEDS) { const b = button(name, () => { setRate(v); for (const q of f.querySelectorAll('button')) q.setAttribute('aria-pressed', q === b); }); b.setAttribute('aria-pressed', rate() === v); f.append(b); } out.push(f);
  const ahead = [...list, { ...list[0], at: list[0].at + 24 }].filter(e => e.at > h + .05 && (!l || e.at < l.at - .3)).slice(0, 4);
  if (ahead.length && (w.def.free || l)) { const s = el('fieldset'); s.append(el('legend', '', 'Watch the day go by until')); for (const e of ahead) s.append(button(e.name, () => { w.ui.close(); skipTo(e.at + .02); })); out.push(s); }
  const t = el('table', 'clock-day'); for (const e of list) { const r = el('tr', e.at <= h ? 'past' : ''), a = el('td'), n = el('td', 'num'); a.append(el('b', '', e.name), el('span', '', e.what), cite(e.src)); const q = el('span', '', `${e.at < 0 ? '−' : ''}${e.at === -1.2 ? '1⅕' : number(Math.abs(e.at))}`); q.dir = 'ltr'; q.style.unicodeBidi = 'isolate'; n.append(...(e.about ? [el('span', '', 'about'), ' '] : []), q); r.append(a, n); t.append(r); }
  const d = el('details'); d.append(el('summary', '', 'The hours of this day'), el('p', 'note', 'These are hours from sunrise. An hour is a twelfth of the day, so it is longer in summer and shorter in winter.'), cite(HOURS_SRC), t); out.push(d); return out;
}
