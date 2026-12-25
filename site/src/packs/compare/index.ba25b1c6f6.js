// One page that compares the Mishkan and the three Batei Mikdash, detail by detail, with a search and with the source of every cell.
import { T } from '../../engine/lang.js';
import { GROUPS } from './rows.js';
import { label, address } from './labels.js';

const PLACES = ['Mishkan', 'Bayis Rishon', 'Bayis Sheini', 'Bayis Shlishi'], MARKS = { m: 'Machlokes', u: 'Not known', p: 'Known in part' };
// English words that a player may search for, and the word that the table uses.
const ALSO = [['Aron', 'ark'], ['Mizbeach', 'altar'], ['Menorah', 'candelabrum lamp lampstand'], ['Shulchan', 'table'], ['Kiyor', 'laver basin'], ['paroches', 'curtain veil'], ['Keruvim', 'cherubs cherubim'], ['Kohen Gadol', 'high priest'], ['kohanim', 'priests'], ['Yam', 'sea'], ['Leviim', 'levites'], ['Kodesh HaKodashim', 'holy of holies'], ['korbanos', 'offerings sacrifices'], ['ketores', 'incense'], ['Mashiach', 'messiah'], ['Shlomo', 'solomon'], ['Dovid', 'david'], ['Har HaBayis', 'temple mount'], ['Ulam', 'porch hall']];
let shown = 'all', words = '', only = false; // what the player looks at. It stays while the page is open

const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7'’‘"“”״׳]/g, '').toLowerCase();
const all = GROUPS.map(g => ({ ...g, rows: g.rows.map(([name, ...cells]) => ({ name, cells: cells.map(([text, mark, ...src]) => ({ text, mark, src })) })) }));
// Both the English and what is on the screen can be searched, so a word is found in either alphabet.
const find = r => { const t = [r.name, ...r.cells.flatMap(c => [c.text, MARKS[c.mark] || '', ...c.src.map(label)])], en = t.join(' '); return plain([en, ...t.map(T), ...ALSO.filter(([w]) => new RegExp(`\\b${w}\\b`, 'i').test(en)).map(a => a[1])].join(' ')); };

function page(w, el) {
  const table = el('table', 'compare'), top = el('thead'), head = el('tr'), rows = [];
  for (const n of ['Detail', ...PLACES]) { const h = el('th', '', n); h.scope = 'col'; head.append(h); } top.append(head); table.append(top);
  for (const g of all) {
    const body = el('tbody'), line = el('tr', 'part'), title = el('th', '', g.name); title.colSpan = 5; title.scope = 'rowgroup'; line.append(title); body.append(line); body.dataset.part = g.id;
    for (const r of g.rows) {
      const tr = el('tr'), n = el('th', '', r.name); n.scope = 'row'; tr.append(n);
      r.cells.forEach((c, i) => {
        const d = el('td'), p = el('p', c.mark === 'n' || c.mark === 'u' ? 'soft' : '', c.text === 'Not told' ? '' : c.text); d.dataset.in = T(PLACES[i]);
        if (MARKS[c.mark]) p.prepend(el('b', `mark ${c.mark}`, MARKS[c.mark]), ' '); d.append(p);
        if (c.src.length) { const s = el('p', 'from'); c.src.forEach((ref, k) => { const a = el('a', '', label(ref)); a.href = address(ref); a.target = '_blank'; a.rel = 'noopener'; s.append(k ? ' · ' : '', a); }); d.append(s); }
        tr.append(d);
      });
      rows.push({ tr, body, text: find(r), split: r.cells.some(c => c.mark === 'm') }); body.append(tr);
    }
    table.append(body);
  }
  const count = el('p', 'note'), none = el('p', '', 'Nothing here has all of these words. Try fewer words, or another part.'); count.setAttribute('role', 'status');
  const look = el('input'); look.type = 'search'; look.value = words; look.placeholder = T('Search, such as Menorah or Rambam'); look.setAttribute('aria-label', T('Search the table')); look.autocomplete = 'off'; look.spellcheck = false;
  const pick = el('div', 'who'), tick = el('label', 'tick'), box = el('input'); box.type = 'checkbox'; box.checked = only; tick.append(box, el('span', '', 'Only where there is a machlokes'));
  const sift = () => {
    const want = plain(words).split(/\s+/).filter(Boolean); let n = 0;
    for (const r of rows) { const ok = (shown === 'all' || r.body.dataset.part === shown) && (!only || r.split) && want.every(x => r.text.includes(x)); r.tr.hidden = !ok; n += ok; }
    for (const b of table.tBodies) b.hidden = ![...b.rows].some((r, i) => i && !r.hidden);
    for (const b of pick.children) b.setAttribute('aria-pressed', String(b.dataset.part === shown));
    count.textContent = T(n === 1 ? '1 detail' : `${n} details`); none.hidden = n > 0; table.hidden = !n;
  };
  for (const [id, name] of [['all', 'Everything'], ...all.map(g => [g.id, g.name])]) { const b = el('button', '', name); b.type = 'button'; b.dataset.part = id; b.onclick = () => { shown = id; sift(); }; pick.append(b); }
  look.oninput = () => { words = look.value; sift(); }; box.onchange = () => { only = box.checked; sift(); }; look.onkeydown = e => { if (e.key !== 'Escape') return; e.stopPropagation(); if (words) { e.preventDefault(); look.value = words = ''; sift(); } else look.blur(); }; sift();
  const acts = el('div', 'acts'), back = el('button', 'go', 'Back'); back.type = 'button'; back.dataset.esc = ''; back.onclick = () => w.pick.home(); acts.append(back);
  return [el('h2', '', 'Compare the buildings'), el('p', '', 'Each detail in all four, with its sources. Press a source to read it on Sefaria.'), el('p', 'note', 'No rav has checked this table. “Not known” means that it isn’t told, or wasn’t found in the sources that were read.'), look, pick, tick, count, none, table, acts];
}

export default { id: 'compare', screens: { compare: page }, systems: [{ id: 'compare',
  home: { text: 'Compare the buildings', what: 'The Mishkan and the three Batei Mikdash side by side', go(w) { shown = 'all'; words = ''; only = false; w.open('compare'); } },
  start() { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./compare.5bd363a061.css', import.meta.url).href; document.head.append(css); } }] };
