// The page that lists the stories, by the kind of source each comes from.
import * as catalog from '../../data/catalog.js';
import { T } from '../../engine/lang.js';
const KINDS = [['Tanach', 'What is written in the pesukim'], ['Gemara', 'What Chazal tell in the Gemara. Not everything in an aggadah is meant as it sounds'], ['Midrash', 'What Chazal tell in the Midrash. Not everything in a Midrash is meant as it sounds'], ['Sanhedrin', 'Court cases and other days in Lishkas HaGazis. The people in the court cases are ours, and the din is from the Mishnah and the Rambam']];
export const button = { text: 'Stories', what: 'Be one of the people in a story from Tanach, Gemara or Midrash, or come before the Sanhedrin', go: w => w.open('stories') };
export function page(w, el, stories) {
  const again = () => w.open('stories'), box = el('div', 'tales');
  for (const [kind, what] of KINDS) {
    const list = stories.filter(s => s.kind === kind); if (!list.length) continue; box.append(el('h3', '', kind), el('p', 'note', what));
    for (const s of list) { const b = el('button', 'big'), house = catalog.BUILDINGS.find(q => q.id === s.building); b.type = 'button'; b.dataset.story = s.id; const f = el('small'); f.textContent = `${T(s.from)} · ${T(house.name)}`; b.append(el('b', '', s.name), el('span', '', s.what), f); b.onclick = () => w.pick.mission(s.id, s.building, again); box.append(b); }
  }
  const acts = el('div', 'acts'), back = el('button', 'go', 'Back'); back.type = 'button'; back.dataset.esc = ''; back.onclick = () => w.pick.home(); acts.append(back);
  return [el('h2', '', 'Stories'), el('p', '', 'You are one of the people in the story, and you do what that person did. The game shows which words are from the source and which are ours.'), box, acts];
}
