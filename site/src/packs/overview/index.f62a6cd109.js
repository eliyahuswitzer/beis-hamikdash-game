// One page with every activity: what there is for each role and day, and in which building it works. A press on a mark begins it there.
import * as catalog from '../../data/catalog.js';
import { T } from '../../engine/lang.js';
import { activities } from './list.js';

const SHORT = { rishon: 'Rishon', sheini: 'Sheini', shlishi: 'Shlishi' }; // four names have to fit beside each other on a phone
let shown = 'all'; // the role that the player looks at. It stays while the page is open

function page(w, el) {
  const { BUILDINGS, DAYS } = catalog, places = BUILDINGS.filter(b => b.ready), sections = activities(catalog, w.pick.games(), w.pick.goralos), again = () => w.open('overview');
  const begin = (o, b) => o.mission ? w.pick.mission(o.mission, b.id, again) : o.game ? w.pick.game(o.game) : o.goral ? w.pick.goral(o.lead) : w.pick.walk(b.id);
  const table = el('table', 'every'), head = el('tr'), top = el('thead'); head.append(el('th', '', 'Activity')); for (const b of places) { const h = el('th', '', SHORT[b.id] || b.name); h.scope = 'col'; h.title = T(b.name); head.append(h); } top.append(head); table.append(top);
  for (const { role, rows } of sections) {
    const body = el('tbody'), name = role ? role.name : 'Everybody'; body.dataset.role = role ? role.id : 'any'; const line = el('tr', 'role'), title = el('th', '', name); title.scope = 'rowgroup'; line.append(title);
    for (const b of places) { const n = rows.filter(r => r.in.has(b.id)).length, c = el('td', n ? '' : 'none'); c.textContent = n; line.append(c); } body.append(line);
    let last = ''; for (const r of rows) {
      const under = [r.day?.name, r.group].filter(Boolean); if (under.join() !== last) { last = under.join(); if (last) { const g = el('tr', 'under'), c = el('th'); c.colSpan = places.length + 1; c.scope = 'colgroup'; c.textContent = under.map(T).join(' · '); g.append(c); body.append(g); } }
      const tr = el('tr'), n = el('th'); n.scope = 'row'; n.append(el('b', '', r.name), el('small', '', r.what)); tr.append(n);
      for (const b of places) { const o = r.in.get(b.id), c = el('td'); if (o) { const q = el('button', 'yes'); q.type = 'button'; q.textContent = '✓'; q.title = T('Play it here'); q.setAttribute('aria-label', `${T(r.name)}, ${T(b.name)}: ${T('Play it here')}`); q.onclick = () => begin(o, b); c.append(q); } else { const q = el('span', 'no'); q.textContent = '–'; q.setAttribute('role', 'img'); q.setAttribute('aria-label', T('Not here')); c.append(q); } tr.append(c); }
      body.append(tr);
    }
    table.append(body);
  }
  const pick = el('div', 'who'), show = id => { shown = id; for (const b of table.tBodies) b.hidden = id !== 'all' && b.dataset.role !== id; for (const b of pick.children) b.setAttribute('aria-pressed', String(b.dataset.role === id)); };
  for (const [id, name] of [['all', 'All roles'], ...sections.filter(s => s.role).map(s => [s.role.id, s.role.name])]) { const b = el('button', '', name); b.type = 'button'; b.dataset.role = id; b.onclick = () => show(id); pick.append(b); } show(shown);
  const later = DAYS.filter(d => !d.ready).map(d => T(d.name)), acts = el('div', 'acts'), back = el('button', 'go', 'Back'); back.type = 'button'; back.dataset.esc = ''; back.onclick = () => w.pick.home(); acts.append(back);
  const soon = el('p', 'note', 'Days that are still to come:'); soon.append(` ${later.join(', ')}`);
  return [el('h2', '', 'Every activity'), el('p', '', 'A ✓ means that it works in that building. Press it to play it there.'), el('p', 'note', 'A line means that it isn’t in that building, or not yet.'), pick, table, ...(later.length ? [soon] : []), acts];
}

export default { id: 'overview', screens: { overview: page }, systems: [{ id: 'overview',
  home: { text: 'Every activity', what: 'What there is to do, and in which building', go(w) { shown = 'all'; w.open('overview'); } },
  start() { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./overview.bbb5ce6dcb.css', import.meta.url).href; document.head.append(css); } }] };
