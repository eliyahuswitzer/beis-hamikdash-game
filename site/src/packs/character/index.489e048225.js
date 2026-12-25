import { AGES, SKINS, FACES, HAIRS, BEARDS, CLOTHES, VOICES, FIRST, law, load, keep, ageFor, lookOf, rateOf } from './look.js';
import { T } from '../../engine/lang.js';
// The player's own figure: his age, his looks, his clothes and his voice. The panel is on the first screen, and the figure stands beside it.
const LINE = 'I know, and I am doing it on that condition'; // a line of the player that is recorded in both languages
let mine = FIRST;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = T(text); return e; };
const roleOf = w => [w.choice.role.id, w.choice.building.id];
// Somebody whom the player acts in a story (`like`) keeps his own look.
const dress = w => { const u = w.body.userData; if (u.like == null) u.relook?.(w.look(u.looks.kind)); voice(w); };
const voice = w => { w.sound.mine = rateOf(mine, ...roleOf(w)); };
function change(w, to) { mine = { ...mine, ...to }; keep(mine); dress(w); }

function open(w) {
  const { ui } = w, [role, building] = roleOf(w), who = w.choice.role.name, back = () => { w.show(false); ui.on.home(); };
  ui.sheet(s => {
    s.append(el('h2', '', 'Your character'), el('p', 'note', 'This is how you look in the game. The age is his, not yours.'));
    const rows = [], say = el('div', 'ch-why'), refresh = () => { for (const f of rows) f(); };
    // One row of choices. A choice is a word, or a color with a name for whoever can't see it.
    const row = (name, list, now, pick, near = 'face') => { const f = el('fieldset', 'ch-row'); f.append(el('legend', '', name)); const all = list.map(q => { const b = ui.button(q.color ? '' : q.text, () => { w.show(near); pick(q); refresh(); }, q.color ? 'ch-dot' : ''); if (q.color) { b.style.background = q.color; b.setAttribute('aria-label', T(q.text)); b.title = T(q.text); } b.disabled = !!q.off; f.append(b); return b; }); rows.push(() => { const v = now(); all.forEach((b, i) => b.setAttribute('aria-pressed', String(list[i].v === v))); }); s.append(f); return f; };
    const l = law(role, building, mine.age);
    row('Age', AGES.map((a, i) => ({ v: a.id, text: a.name, off: i < l.from || i > l.to })), () => ageFor(mine, role, building).id, q => change(w, { age: q.v })); s.append(say);
    rows.push(() => { const d = law(role, building, mine.age), a = ageFor(mine, role, building), beard = s.querySelector('.ch-beard'); say.replaceChildren(); if (a.id !== mine.age) say.append(el('p', '', `You picked ${AGES.find(q => q.id === mine.age).name}. As a ${who} here he is ${a.name}.`));
      for (const n of d.notes) { const p = el('p', '', n.why), k = el('a', '', n.src[0]); k.href = n.src[1]; k.target = '_blank'; k.rel = 'noopener'; p.append(' ', k); say.append(p); } if (beard) beard.hidden = !!a.young; });
    row('Voice', VOICES.map(([v, text]) => ({ v, text })), () => mine.voice, q => { change(w, { voice: q.v }); w.sound.start(); w.sound.say({ who: 'me', text: LINE }); });
    row('Skin', SKINS.map((c, v) => ({ v, c })).sort((a, b) => (b.c.r + b.c.g + b.c.b) - (a.c.r + a.c.g + a.c.b)).map(({ v, c }, i) => ({ v, color: `#${c.getHexString()}`, text: `Skin color ${i + 1}` })), () => mine.skin, q => change(w, { skin: q.v }));
    row('Face', FACES.map((_, v) => ({ v, text: String(v + 1) })), () => mine.face, q => change(w, { face: q.v }));
    row('Hair', HAIRS.map(([text, color], v) => ({ v, color, text })), () => mine.hair, q => change(w, { hair: q.v }));
    row('Beard', BEARDS.map(([text], v) => ({ v, text })), () => mine.beard, q => change(w, { beard: q.v })).classList.add('ch-beard');
    row('Your own clothes', [{ v: -1, color: 'linear-gradient(135deg,#46607e 50%,#c89a4c 50%)', text: 'Clothes 1' }, ...CLOTHES.map((c, v) => ({ v, color: `linear-gradient(135deg,${c[1]} 50%,${c[2]} 50%)`, text: `Clothes ${v + 2}` }))], () => mine.cloth, q => change(w, { cloth: q.v }), true);
    if (w.body.userData.looks.kind !== 'man') s.append(el('p', 'note', role === 'levi' ? 'As a Levi he wears white here. You see his own clothes as a Yisrael.' : 'The bigdei kehunah are the same for everybody. You see his own clothes when he walks out into the city, or as a Yisrael.'));
    const a = el('div', 'acts'), done = ui.button('Done', back, 'go'); done.dataset.esc = ''; const any = n => Math.floor(Math.random() * n);
    a.append(done, ui.button('Surprise me', () => { w.show(true); change(w, { skin: any(SKINS.length), face: any(FACES.length), hair: any(HAIRS.length), beard: any(BEARDS.length), cloth: any(CLOTHES.length + 1) - 1 }); refresh(); }), ui.button('Reset', () => { w.show(true); change(w, { ...FIRST }); refresh(); })); s.append(a); refresh();
  }, 'side character'); w.show(false); w.show(true); for (const b of document.querySelectorAll('#sheet .ch-row [aria-pressed=true]')) { const f = b.parentElement; f.scrollLeft += b.getBoundingClientRect().left - f.getBoundingClientRect().left - f.clientWidth / 2 + b.offsetWidth / 2; }
}

const system = {
  id: 'character',
  home: { text: 'Your character', what: 'His age, looks and voice', go: open },
  start(w) {
    const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./character.87d3c18024.css', import.meta.url).href; document.head.append(css);
    mine = load(); w.look = kind => lookOf(mine, kind, ...roleOf(w)); const again = () => { mine = load(); dress(w); }; again(); w.on('player', again); w.on('build', () => voice(w));
  },
};
export default { id: 'character', systems: [system] };
