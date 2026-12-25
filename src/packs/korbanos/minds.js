import { KORBAN } from '../../data/rules.js';
// Sources, and what a thought does at the avodos of a bird and of a minchah.
// Pesulei Hamukdashin 13:5-7: with a bird it counts at the melikah and at the squeezing of its blood. With a minchah it counts when the kometz is taken, put into the kli, carried and burned.
const sef = (book, c, h) => `https://www.sefaria.org/${encodeURIComponent(book.replace(/ /g, '_')).replace(/'/g, '%27')}.${c}.${String(h).replace('–', '-')}`, from = (name, book) => (c, h) => [`${name} ${c}:${h}`, sef(book, c, h)];
export const MO = from("Rambam, Ma'aseh Hakorbanos", 'Mishneh Torah, Sacrificial Procedure'), PM = from('Rambam, Pesulei Hamukdashin', 'Mishneh Torah, Sacrifices Rendered Unfit'), IM = from('Rambam, Issurei Mizbeach', 'Mishneh Torah, Things Forbidden on the Altar'), SH = from('Rambam, Shegagos', 'Mishneh Torah, Offerings for Unintentional Transgressions'), TM = from('Rambam, Temidin Umusafin', 'Mishneh Torah, Daily Offerings and Additional Offerings'), ZV = from('Mishnah Zevachim', 'Mishnah Zevachim');
export const OWNERS = ['Elazar ben Shimon', 'Yehuda ben Levi', 'Chananya ben Yosef', 'Matisyahu ben Dan'], TOWNS = ['Lod', 'Tzippori', 'Yavneh', 'Chevron', 'Yericho'];
export const dice = seed => { let s = Math.abs(seed | 0) % 2147483646 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); return { r, pick: l => l[Math.floor(r() * l.length)], mix: l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } }; };

// What each korban is called, the korban he could confuse it with, what is burned of it and what is eaten.
const KIND = {
  olah: { name: 'olah', other: 'chatas', burn: 'this bird', steps: 'blood' }, chatas: { name: 'chatas', other: 'olah', eat: 'its meat', steps: 'blood', strict: true },
  minchah: { name: 'minchah', other: 'minchas chotei', burn: 'the kometz', eat: 'the rest of it', steps: 'fire', half: true }, choteh: { name: 'minchas chotei', other: 'minchas nedavah', burn: 'the kometz', eat: 'the rest of it', steps: 'fire', strict: true } };
const SAYS = (k, first) => { const base = `“This is ${first}'s ${k.name}. `; return {
  other_korban: [`“This is ${first}'s ${k.other}. I do it for Hashem.”`, [k.other]],
  ...(k.steps === 'blood' && { time_blood: [base + 'I will squeeze out its blood after sunset.”', ['after sunset']], place_blood: [base + 'I will squeeze out its blood outside the Azarah.”', ['outside the Azarah']] }),
  ...(k.burn && { time_burn: [`${base}I will burn ${k.burn} tomorrow, after dawn.”`, ['tomorrow, after dawn']], place_burn: [`${base}I will burn ${k.burn} outside the Azarah.”`, ['outside the Azarah']] }),
  ...(k.eat && { time_eat: [`${base}${k.eat[0].toUpperCase() + k.eat.slice(1)} will be eaten tomorrow night.”`, ['tomorrow night']], place_eat: [`${base}${k.eat[0].toUpperCase() + k.eat.slice(1)} will be eaten outside the Azarah.”`, ['outside the Azarah']] }) }; };
// The choices for one step: the right thought is always first, with two wrong ones. At the last avodah, what is being done right then isn't thought of for later any more.
export function thoughts(kind, first, d, last) { const k = KIND[kind], says = SAYS(k, first), ids = Object.keys(says).filter(i => !(last && i.endsWith(k.steps === 'blood' ? 'blood' : 'burn'))), time = ids.filter(i => i.startsWith('time')), rest = ids.filter(i => !i.startsWith('time'));
  return [{ text: `“This is ${first}'s ${k.name}. I do it for Hashem.”`, id: null }, ...d.mix([d.pick(time), d.pick(rest)]).map(id => ({ id, text: says[id][0], mark: says[id][1] }))]; }
const WHERE = { melikah: 'At the melikah', melikah2: 'At the melikah', mitzui: 'At the squeezing of the blood', mitzui2: 'At the squeezing of the blood', kemitzah: 'Taking the kometz', kli: 'Putting it into the kli', carry: 'Carrying it', burn: 'At the burning' };
const LAV = 'Whoever has a wrong thought about a korban breaks a lav. There is no malkus for it, because a thought is not an action.';
// `steps` are the avodos of this korban. In a pair of birds each of them is settled by itself.
export function settle(kind, steps, picks, first, title = `The ${KIND[kind].name}`) {
  const k = KIND[kind], mine = picks.filter(p => p.id && steps.includes(p.step)), has = q => mine.some(p => p.id.startsWith(q)), time = has('time'), place = has('place'), other = has('other'), spoiled = place || k.strict && other;
  const half = k.half && time && !picks.some(p => p.id?.startsWith('time') && p.step !== 'kemitzah' && steps.includes(p.step)); // only for the kometz, and not for the levonah that permits it together with it
  const code = time ? spoiled || half ? 'pasul' : 'pigul' : spoiled ? 'pasul' : other ? 'valid_not_credited' : 'valid_credited', lines = [], src = [];
  for (const p of mine) { const t = KORBAN.thoughts[p.id]; lines.push(`${WHERE[p.step]}: ${p.text} ${t.name}.`); }
  if (code === 'pasul' && time && !spoiled) { lines.push('The thought about time was only at the kometz, and not at the levonah. Both together permit the rest to be eaten. So it is pasul, and not pigul.'); src.push(PM(16, 7)); }
  if (code === 'pasul' && time && spoiled) lines.push('One wrong thought was about time, but another one also spoiled it. So it is pasul, and not pigul.');
  const A = KORBAN.after, rule = i => { lines.push(A[i].rule); src.push(...A[i].src.slice(0, 1)); }, bad = code === 'pigul' || code === 'pasul'; if (bad) { lines.push(LAV); src.push(...A[3].src.slice(0, 1)); } if (code === 'pigul') rule(5); if (bad) rule(1);
  if (mine.length) src.unshift(...(k.steps === 'blood' ? [PM(13, 5), ZV(6, 7)] : [PM(13, 6), PM(15, 2)]));
  else src.push(...(k.steps === 'blood' ? [PM(13, 5)] : [PM(13, 6)]));
  return { code, title: { valid_credited: `${title} is valid, and counts for its owner`, valid_not_credited: `${title} is valid, but it does not count for ${first}`, pasul: `${title} is pasul`, pigul: `${title} is pigul` }[code], lines, src: src.filter((s, i) => src.findIndex(q => q[0] === s[0]) === i), points: bad ? -100 : code === 'valid_credited' ? 0 : -30, stop: bad };
}
