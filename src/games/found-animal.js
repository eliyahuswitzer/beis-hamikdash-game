// An animal is found near Yerushalayim and nobody claims it. The player works out the rule from the cases: what the animal is, how far from the city it was, and the time of year.
import { T } from '../engine/lang.js';
import { lamb, trot } from '../engine/actors.js';
import { deck, shuffle, sefaria, el, looks, pads as makePads, later, remark, tally, hints as makeHints, tall } from './kit.js';
export const SRC = { rule: ['Mishnah Shekalim 7:4', sefaria('Mishnah_Shekalim', '7.4')], rambam: ['Rambam, Pesulei Hamukdashin 6:18', sefaria('Mishneh_Torah%2C_Sacrifices_Rendered_Unfit', '6.18')] };
const HINTS = [{ id: 'found-animal-hint-1', text: 'Why would so many animals be walking to Yerushalayim?' }, { id: 'found-animal-hint-2', text: 'One kind of korban is only ever a male.' }, { id: 'found-animal-hint-3', text: 'Migdal Eder is a place to the south. Whatever is found nearer than that, in any direction, was most likely on its way to the Mikdash.' }];
const KINDS = { ram: { name: 'A ram', male: 1, size: 1.16, horns: 1, color: '#ded2bd' }, lamb: { name: 'A male lamb, less than a year old', male: 1, size: .82, young: 1, color: '#fbf5e8' }, ewe: { name: 'A ewe', size: 1.02, color: '#efe6d4' }, buck: { name: 'A he-goat', male: 1, size: 1.08, horns: 2, color: '#6e5038' }, nanny: { name: 'A she-goat', size: .98, horns: 2, color: '#b79a78' }, kid: { name: 'A male kid, a few months old', male: 1, size: .74, young: 1, color: '#8d6a4b' } };
const NEAR = ['on the road from Beis Lechem, before Migdal Eder', 'behind a wall, right outside the city', 'to the north, and Migdal Eder in the south is farther than that', 'to the east, on the way down, not far at all', 'between two carts, close to the gate'], FAR = ['to the south, a long way past Migdal Eder', 'to the north, twice as far as Migdal Eder is in the south', 'near Chevron, which is much farther than Migdal Eder'];
const SAID = [{ id: 'found-animal-1', text: 'It followed me. I never said one word to it.' }, { id: 'found-animal-2', text: 'I asked it where it lives. It ate my sleeve.' }, { id: 'found-animal-3', text: 'My wife says that it can’t stay. My children say that its name is Fluffy.' }, { id: 'found-animal-4', text: 'It looks like my brother-in-law’s. But so does my brother-in-law.' }, { id: 'found-animal-5', text: 'I called out for an owner. Eleven people came, and none of them had lost anything.' }, { id: 'found-animal-6', text: 'It was standing in the road, very sure of itself.' }, { id: 'found-animal-7', text: 'I think that it found me, to be honest.' }, { id: 'found-animal-8', text: 'It has been staring at me since Tuesday.' }];
const COUNT = 9;
export default {
  id: 'found-animal', music: 'puzzle', name: 'Whose sheep is this?', what: 'Animals turn up near Yerushalayim, and nobody claims them. Work out what they were for', goal: 'Work out what each animal was for', kind: 'puzzle', role: 'yisrael',
  start(api) {
    looks(api); const { THREE } = api, wait = later(), r = api.rand, X = -34, Z = 434, Y = api.floor(X, Z), said = deck(SAID, r), near = deck(NEAR, r), far = deck(FAR, r), card = el('div', 'g-card'), what = el('span'), where = el('small'), when = el('small'); card.append(what, where, when); card.hidden = true; api.layer.append(card);
    // Every kind comes, two of them from too far away, and at the end it is close to Pesach.
    const cases = [...shuffle(['ram', 'ewe'], r).map(k => ({ k })), ...shuffle([{ k: 'nanny' }, { k: 'buck' }, { k: 'ram', far: 1 }, { k: 'ewe', far: 1 }, { k: 'lamb' }], r), ...shuffle([{ k: 'ewe', pesach: 1 }, { k: r() < .5 ? 'lamb' : 'kid', pesach: 1 }], r)];
    let i = -1, now = null, errors = 0, busy = true, beasts = [], pesach = false; api.crowd(false); api.walk(false); api.put(X - 3.4, Z + 1.6, -Math.PI / 2 - .5);
    const man = api.person('man', 8, { x: X + 3.2, z: Z - .6, face: Math.PI / 2 }); const view = () => { const p = tall(); api.camera({ pos: [X + .3, Y + (p ? 4.4 : 3.9), Z + (p ? 10.6 : 9.6)], look: [X + .1, Y + (p ? 1.2 : 1.6), Z] }); }; view();
    const help = makeHints(api, HINTS), ways = { olah: 'An olah', shelamim: 'Shelamim', pesach: 'A korban Pesach', lost: 'Somebody just lost it' };
    const pads = makePads(api, [...Object.entries(ways).map(([id, text], n) => ({ id, text, key: `Digit${n + 1}`, side: 'pick', press: () => answer(id) })), { id: 'hint', text: 'Ask for a hint', key: 'KeyH', side: 'pick', press: () => help.ask() }]), sum = tally(api, pads); pads.show(false);
    function animal(k) {
      const q = KINDS[k], g = lamb(api.scale * q.size), head = g.userData.bones[2], u = 1 / 48, mat = new THREE.MeshStandardMaterial({ color: '#8b7a60', roughness: .7 }); g.userData.mesh.material = [].concat(g.userData.mesh.material).map(m => { const c = m.clone(); c.color.set(q.color); return c; }); if (g.userData.mesh.material.length === 1) g.userData.mesh.material = g.userData.mesh.material[0];
      if (q.horns) for (const s of [-1, 1]) { const h = new THREE.Mesh(q.horns === 1 ? new THREE.TorusGeometry(5.4 * u, 1.7 * u, 8, 20, 4.4) : new THREE.CylinderGeometry(.35 * u, 1.3 * u, 13 * u, 8), mat); h.position.set((q.horns === 1 ? 1 : 3) * u, (q.horns === 1 ? 5 : 13) * u, s * (q.horns === 1 ? 5.6 : 3) * u); h.rotation.set(q.horns === 1 ? s * .35 : s * -.25, 0, q.horns === 1 ? -.9 : .5); h.castShadow = true; head.add(h); }
      g.position.set(X + 13, Y, Z + .4); g.rotation.y = Math.PI; api.group.add(g); const b = { g, to: X, k: 0, t: r() * 9 }; beasts.push(b); return b;
    }
    function next() {
      i++; if (i >= COUNT) return over(); const c = cases[i], q = KINDS[c.k]; if (c.pesach && !pesach) { pesach = true; api.fx('crowd', { vol: .5 }); }
      busy = true; card.hidden = true; if (now) now.to = X - 16; now = animal(c.k); c.where = c.far ? far() : near(); const s = said(); wait(1.7, () => { man.say(s.text); what.textContent = T(q.name); where.textContent = T(`Found ${c.where}`); when.textContent = T(c.pesach ? 'It is ten days before Pesach' : 'It is an ordinary week'); card.className = 'g-card'; card.hidden = false; busy = false; pads.show(true); });
      api.banner(`Animal ${i + 1} of ${COUNT}`, 'What was it for?');
    }
    function answer(id) {
      if (busy || i < 0) return; const c = cases[i], q = KINDS[c.k], right = c.far ? ['lost'] : q.male ? ['olah', ...(q.young && c.pesach ? ['pesach'] : [])] : ['shelamim'], ok = right.includes(id); busy = true; card.classList.add(ok ? 'good' : 'bad');
      if (ok) { sum.right(id); api.fx('chime', { vol: .5 }); if (right.length > 1) remark(api, wait, id === 'olah' ? 'Right. Rabbi Yehuda says that a young male in the thirty days before Pesach is a korban Pesach, and the other view is an olah.' : 'Right, that is what Rabbi Yehuda says. The other view is that it is an olah, as always.', SRC.rule); }
      else {
        errors++; sum.wrong(id, right); api.fx('wrong', { vol: .5 });
        remark(api, wait, c.far ? 'It was too far away. Only as far as Migdal Eder do we say that it was on its way to the Mikdash.' : id === 'lost' ? 'So close to Yerushalayim? Most animals here are korbanos, so this one is, too.' : id === 'pesach' ? (q.male ? 'It is not close to Pesach, so nobody is bringing one yet.' : 'A korban Pesach is always a male.') : q.male ? 'It is a male, and a male is taken to be an olah.' : 'An olah is always a male. A female is taken to be shelamim.', SRC.rule);
      }
      wait(ok ? right.length > 1 ? 4 : 1.1 : 3.4, () => { pads.show(false); next(); });
    }
    function over() {
      card.hidden = true; now.to = X - 16; const medal = !errors && !help.n ? 'gold' : errors <= 2 && help.n < 3 ? 'silver' : errors <= 4 ? 'bronze' : null;
      api.finish({ medal, title: 'Nobody’s sheep, and everybody knows where it was going', lines: ['Most animals around Yerushalayim were korbanos. So the Mishnah takes a male for an olah and a female for shelamim, up to the distance of Migdal Eder in every direction.', errors ? `You made ${errors} ${errors === 1 ? 'mistake' : 'mistakes'} with ${COUNT} animals.` : `All ${COUNT} animals, without one mistake.`, 'In practice nobody just brings it. The Rambam goes by its age as well, because it may be a chatas, an asham or a todah.', 'Fluffy is fine.'], src: Object.values(SRC), score: sum.points, show: `${sum.points} points` });
    }
    api.ask('Whose sheep is this?', 'People keep finding animals around Yerushalayim and bringing them to you. Nobody has lost one. Nobody ever does.', [{ text: 'Let me see them', go: next }], 'Don’t ask who owns it. Ask what it was for. Nobody will tell you the rule, so watch what comes out right.', [SRC.rule]);
    return { tick(dt) { wait.tick(dt); view(); for (const b of [...beasts]) { const d = b.to - b.g.position.x, v = Math.abs(d) > .1 ? Math.sign(d) * Math.min(6.5, Math.abs(d) * 3 + .6) : 0; b.t += dt; b.g.position.x += v * dt; b.k += ((v ? 1 : 0) - b.k) * Math.min(1, dt * 8); b.g.userData.walk += Math.abs(v) * dt * 2.1; b.g.rotation.y += ((v ? Math.PI : Math.PI + .55) - b.g.rotation.y) * Math.min(1, dt * 5); trot(b.g, b.k, api.calm ? 0 : b.t); if (b.g.position.x < X - 15) { api.group.remove(b.g); beasts = beasts.filter(q => q !== b); } } }, debug: () => ({ i, busy, errors, c: cases[i], male: cases[i] && KINDS[cases[i].k].male }) };
  },
};
