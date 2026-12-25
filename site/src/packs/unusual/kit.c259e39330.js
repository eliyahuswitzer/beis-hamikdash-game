// What all the missions of this pack share: the sources, what he has in mind, the avodah around which each story is told, and the people in it.
import { seeded } from '../days/kit.js';
import { kohenKorban } from '../../data/missions/kohen-korban.js';
import { begin } from '../stories/tell.js';
import { aimAt, dark, ours, hear } from '../stories/tell.js';
import { man, asPerson } from '../stories/cast.js';
import { speaker } from '../stories/view.js';
import { minchah } from '../korbanos/minchah.js';
import { places, clear } from './place.js';
export { q, says, ours, hear, act, dark, pause, aimAt } from '../stories/tell.js';
export { man, seeded };

// ---- sources
const u = (book, c, h) => `https://www.sefaria.org/${book}.${c}${h ? `.${h}` : ''}`, from = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, u(`Mishneh_Torah%2C_${book}`, c, h)];
export const KOR = from("Ma'aseh Hakorbanos", 'Sacrificial_Procedure'), SHEG = from('Shegagos', 'Offerings_for_Unintentional_Transgressions'), NAZ = from('Nezirus', 'Nazariteship'), MECH = from('Mechusrei Kapparah', 'Offerings_for_Those_with_Incomplete_Atonement'), TEM = from('Temidin Umusafin', 'Daily_Offerings_and_Additional_Offerings'), PES = from('Pesulei Hamukdashin', 'Sacrifices_Rendered_Unfit');
export const SHAB = from('Shabbos', 'Sabbath'), ASUR = from("Ma'achalos Asuros", 'Forbidden_Foods'), SHEK = from('Shekalim', 'Sheqel_Dues'), PARAH = from('Parah Adumah', 'Red_Heifer'), TZ = from("Tumas Tzara'as", 'Defilement_by_Leprosy'), BIAH = from('Bias Hamikdash', 'Admission_into_the_Sanctuary'), ISS = from('Issurei Mizbeach', 'Things_Forbidden_on_the_Altar'), SHECH = from('Shechitah', 'Ritual_Slaughter'), TESH = from('Teshuvah', 'Repentance'), CHAG = from('Chagigah', 'Festival_Offering'), MEL = from('Melachim', 'Kings_and_Wars');
export const G = (name, book, daf, line) => [`${name} ${daf}`, u(book, daf, line)], M = (name, book, c, h) => [`Mishnah ${name} ${c}:${h}`, u(`Mishnah_${book}`, c, h)], VR = (c, h) => [`Vayikra Rabbah ${c}:${h}`, u('Vayikra_Rabbah', c, h)], CH = (name, book, c, v) => [`${name} ${c}:${v}`, u(book, c, v)], RASHI = (name, book, daf, line) => [`Rashi, ${name} ${daf}`, u(`Rashi_on_${book}`, daf, line)];

// ---- what he has in mind
// K is about one korban: `right` is the right thought and `wrong` the others, by what is wrong with them. A thought about another korban or another owner comes with the words that are wrong in it.
// `results` says what each of them does to it. `settler` turns what he had in mind into the result.
const NAMES = { other_korban: 'Shelo lishmah: a different korban', other_owner: 'Shelo lishmah: a different owner', time_burn: 'Chutz lizmano: the burning', time_eat: 'Chutz lizmano: the eating', time_blood: 'Chutz lizmano: the blood', time_rest: 'Chutz lizmano: the rest of the blood', place_burn: 'Chutz limkomo: the burning', place_eat: 'Chutz limkomo: the eating' };
const WHERE = { shechitah: 'At the shechitah', kabbalah: 'Catching the blood', holachah: 'Carrying it', zerikah: 'At the Mizbeach', kemitzah: 'Taking the kometz', kli: 'Putting it into the kli', carry: 'Carrying it', burn: 'At the fire', paroches: 'At the paroches', gold: 'At the golden Mizbeach' };
const WRONG = /tomorrow, after dawn|on the third day|after sunset|outside (?:the Azarah|Yerushalayim)|tomorrow/, GROUPS = [['other_korban', 'other_owner'], ['time_burn', 'time_eat', 'time_blood', 'time_rest'], ['place_burn', 'place_eat']];
const shuffle = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// The right thought is always first, with two wrong ones. `only` lists the wrong ones that this step may offer.
export function thoughts(r, K, only) {
  const can = GROUPS.map(g => g.filter(i => K.wrong[i] && (!only || only.includes(i)))).filter(g => g.length).map(g => g[Math.floor(r() * g.length)]);
  return [{ text: K.right, id: null }, ...shuffle(can, r).slice(0, 2).map(id => { const w = K.wrong[id], text = Array.isArray(w) ? w[0] : w; return { text, id, mark: Array.isArray(w) ? [w[1]] : [text.match(WRONG)[0]] }; })];
}
// `kometz` is for a minchah, where the kometz and the levonah permit the rest together (Pesulei Hamukdashin 16:7).
// Pigul only when nothing went wrong besides the time. A shelo lishmah that makes the korban pasul takes it out of pigul too.
export const settler = K => picks => {
  const got = picks.filter(p => p.id && WHERE[p.step]).map(p => ({ ...p, does: K.results[p.id] })), bad = got.filter(p => p.does !== 'none'), time = bad.some(p => p.does === 'pigul'), spoiled = bad.some(p => p.does === 'pasul'), lines = [], half = K.kometz && time && got.every(p => !p.id.startsWith('time') || p.step === 'kemitzah'), code = spoiled || half ? 'pasul' : time ? 'pigul' : bad.length ? 'valid_not_credited' : 'valid_credited', stop = spoiled || time;
  for (const p of got) lines.push(`${WHERE[p.step]}: ${p.text} ${NAMES[p.id]}.${p.does === 'none' ? ` ${K.harmless}` : ''}`);
  if (spoiled && time) lines.push('One wrong thought was about time, but another one also spoiled it. So it is pasul, and not pigul.');
  if (half && !spoiled) lines.push('The thought about time was only at the kometz, and not at the levonah. Both together permit the rest to be eaten. So it is pasul, and not pigul.');
  if (stop) lines.push('Whoever has a wrong thought about a korban breaks a lav. There is no malkus for it, because a thought is not an action.');
  if (code !== 'valid_credited') lines.push(K.after);
  return { code, title: { valid_credited: K.good, valid_not_credited: K.half, pasul: `${K.name} is pasul`, pigul: `${K.name} is pigul` }[code], lines, src: [...K.src, ...(half && !spoiled ? [PES(16, 7)] : []), ...(stop ? [PES(18, 1), PES(18, 2)] : [])], points: stop ? -100 : code === 'valid_not_credited' ? -30 : 0, stop };
};
const BURN = { olah: 'its meat', other: 'its emurim' };
export const wrongs = { olah: { time_burn: `“I will burn ${BURN.olah} tomorrow, after dawn.”`, time_blood: '“I will put its blood on the Mizbeach after sunset.”', time_eat: '“I will eat of it tomorrow, after dawn.”', place_burn: `“I will burn ${BURN.olah} outside the Azarah.”` }, eaten: { time_burn: `“I will burn ${BURN.other} tomorrow, after dawn.”`, time_eat: '“I will eat of it tomorrow, after dawn.”', place_burn: `“I will burn ${BURN.other} outside the Azarah.”`, place_eat: '“I will eat of it outside the Azarah.”' } };
const SOFT = { other_korban: 'valid_not_credited', other_owner: 'valid_not_credited', time_burn: 'pigul', place_burn: 'pasul' };
export const results = { olah: { ...SOFT, time_blood: 'pigul', time_eat: 'none' }, eaten: { ...SOFT, time_eat: 'pigul', place_eat: 'pasul' }, chatas: { ...SOFT, other_korban: 'pasul', other_owner: 'pasul', time_eat: 'pigul', place_eat: 'pasul' } };
export const NOBODY_EATS = 'Nobody eats an olah, so this thought does nothing to it.', FOUR = 'All four avodos were done with the right thing in mind.';

// ---- the avodah
// The steps of another mission, with this owner in place of the one that was drawn for it.
export const renamed = (b, name) => { const old = b.owner.split(' ')[0], own = t => typeof t === 'string' ? t.startsWith(old) ? own(t.slice(old.length)).replace(/^/, name[0].toUpperCase() + name.slice(1)) : t.replaceAll(old, name) : Array.isArray(t) ? t.map(own) : t && typeof t === 'object' ? Object.fromEntries(Object.entries(t).map(([k, v]) => [k, own(v)])) : t; return Object.assign(b.steps.map(own), { own }); };
// A minchas soles as it is in the game, for somebody who is not the owner that was drawn for it. The last thought is about the eating only, for he is burning it now.
export function flour(r, K, name) {
  const b = minchah(Math.floor(r() * 1e6), { kind: 'soles' }), all = Object.keys(K.wrong); b.owner ||= name;
  const steps = Object.fromEntries(renamed(b, name).map(s => [s.id, s.mind ? { ...s, choices: thoughts(r, K, s.id === 'burn' ? all.filter(i => !i.endsWith('_burn')) : all) } : s]));
  return { steps, run: (from, to) => { const l = Object.values(steps); return l.slice(l.findIndex(s => s.id === from), l.findIndex(s => s.id === to) + 1); }, place: b.place, def: { type: 'minchah', sheep: 'away', kind: b.kind, minchah: b.minchah, seed: b.seed, vow: b.vow, helpers: b.helpers, holds: b.holds.slice(1), right: K.right, settle: settler({ ...K, kometz: true }) } };
}
// The steps of a Kohen's korban as they are everywhere in the game, with the thoughts and the owner of this story. `more` changes single steps by their id.
export function avodah(r, type, { animal, K, name, only, more = {} }) {
  const seed = Math.floor(r() * 1e6), b = kohenKorban(seed, type, { animal, eat: false }), steps = Object.fromEntries(renamed(b, name).filter(s => s.id !== 'meet').map(s => { const o = { ...s }; if (s.mind) o.choices = thoughts(r, K, only?.(s.id) || Object.keys(K.wrong).filter(i => s.id === 'zerikah' ? i !== 'time_blood' : i !== 'time_rest')); return [s.id, { ...o, ...more[s.id] }]; })), ids = Object.keys(steps);
  return { steps, ids, run: (a, z = ids.at(-1), without = []) => ids.slice(ids.indexOf(a), ids.indexOf(z) + 1).filter(i => !without.includes(i)).map(i => steps[i]),
    def: { type, seed, beast: b.beast, big: b.big, animal: b.animal, helpers: b.helpers, right: K.right, settle: settler(K) }, place: b.place };
}
// A mission around such a korban. `place` may add spots of its own.
export const tale = (a, { place, people, sets, tick, begins, ends, ...o }) => ({ ...a?.def, start: 'un-start', crowd: clear, place(p) { a?.place(p); places(p); place?.(p); }, stage: stage(people, sets, { tick, begins, ends }), ...o });

// ---- the people
// `who` = {id: {n, old, name, voice, at: [x, z, face, y], kind, off}}. With `owner` it is the man who brings the korban, whom the game itself moves.
// `sets` are what changes during the story: a step names one with effect: 'unusual-set:name'.
export const stage = (who = {}, sets = {}, { tick, begins, ends } = {}) => (w, c) => {
  const people = {}, likes = [];
  for (const [id, p] of Object.entries(who)) {
    const n = man(p.n, p.old); if (p.owner) { if (w.owner) { likes.push([w.owner.g, n]); people[id] = { f: { g: w.owner.g }, name: p.name, voice: p.voice }; } continue; }
    const [x, z, face = 0, y] = p.at, f = c.add(p.kind || 'man', p.kind ? p.n : n, x, z, face, y); f.g.visible = !p.off; people[id] = { f, name: p.name, voice: p.voice || 'elder' };
  }
  const s = begin({ me: 'You', people, c, show(...ids) { for (const i of ids) people[i].f.g.visible = true; }, hide(...ids) { for (const i of ids) people[i].f.g.visible = false; }, f: id => people[id].f });
  begins?.(s, w, c);
  return { run: { set: n => sets[n]?.(s, w, c) }, tick(dt, t) { for (const [g, n] of likes) asPerson(g, n); tick?.(s, w, dt, t); }, end: () => ends?.(s, w) };
};
// He says something kind, or not. The kind answer is first.
export const answer = (id, at, title, ask, right, wrong, o) => ({ id, type: 'do', points: 15, title, at, verb: 'Answer', ask, choices: [{ text: right, id: null }, ...wrong.map(([text, mark, miss]) => ({ text, mark: [mark], miss }))], ...o });

// The view of the animal and of whoever leans on it, north of the Mizbeach.
export const atBeast = (s, w) => { const b = w.plan.aims.lamb; aimAt([b.x - 7.5, b.y + 2.6, b.z + 5.5], [b.x - .8, b.y + .3, b.z], [.12, 0, -.1]); };
export const lean = (lines, o) => ({ script: 'story', direct: true, during: undefined, lines: lines.map(l => typeof l === 'function' ? l : typeof l === 'string' ? ours(l, null, { view: atBeast }) : { view: atBeast, ...l }), ...o });
// While the source is read, the view stays on the one who tells it.
export const told = (id, lines) => lines.map(l => typeof l === 'function' || l.who || l.view ? l : { ...l, view: (s, w) => speaker(w, s.people[id].f.g, w.body) });
// Puts the owner somewhere at once, in a picture that has gone dark.
export const ownerTo = (w, x, z, face = 0) => { const o = w.owner; if (!o) return; o.path = []; o.pose = null; o.then = null; o.g.position.set(x, w.phys.floor(x, z, 1e5) ?? 0, z); o.g.rotation.y = face; };
// After the korban, usually on the next morning, in the Ezras Yisrael.
export const later = (id, title, words, change, lines, o) => hear(id, 'un-court', title, [dark(async (s, w) => { if (words?.includes('morning')) w.hour = 1.5; change?.(s, w); }, words ? [ours(words)] : []), ...lines], { points: 10, ...o });
// He waits in the Ezras Nashim with his animal, and goes in from there.
export const OUTSIDE = p => { p.spots.owner = { x: 49, z: 70 }; };
export const eaten = o => ({ id: 'eat', type: 'do', points: 10, title: 'Decide what happens to the meat', at: 'kohenSide', aim: 'lamb', verb: 'Decide', ask: 'Who eats it, where, and until when?', choices: [{ text: 'Male kohanim, in the Azarah, today and tonight, until midnight', id: null }, { text: 'The owner and his family, anywhere in Yerushalayim, for two days', mark: ['The owner and his family'], miss: 'That is a shelamim. The kohanim eat a chatas, and the owner gets his kaparah.' }, { text: 'Nobody. All of it is burned', mark: ['Nobody'], miss: 'That is for a chatas whose blood was brought into the Heichal. This blood stayed outside.' }], src: [KOR(7, 1), KOR(10, 1), KOR(10, 3), KOR(10, 7), KOR(10, 8)], done: '“The kohanim eat, and the owner has his kaparah.” Eating it is a mitzvah.', ...o });
