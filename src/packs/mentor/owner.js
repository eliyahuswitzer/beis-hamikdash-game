import { COMFORT, TALK, STATUS } from './lines.js';
// The owner of the korban: comforting him before the semichah, and facing him when his korban was ruined.
const SIN = ['chatas', 'asham'];
export const mixed = (list, seed) => { const l = [...list]; let s = seed % 9973 + 7; for (let i = l.length - 1; i > 0; i--) { s = s * 48271 % 2147483647; const j = s % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const quote = t => `“${t}”`;
// A question, as a promise of the option that was picked.
const ask = (w, title, text, opts, note, src) => new Promise(ok => w.ask(title, text, opts.map(o => ({ text: o.text, go: () => ok(o) })), note, src));
// Points that this mission gave already are not given again, when the player went back into the middle of the talk.
export const give = (w, points, act, src) => { if (!w.mission.fines.some(f => f.act === act)) w.score(points, act, src); };
const says = (w, text) => { w.speak(w.def.owner, text); return quote(text); };
export const isOwners = w => w.def?.id === 'kohen-korban' && !!w.owner;
// The two of them turn to each other, and the view comes from the side, so that neither stands in front of the other.
const face = w => { const o = w.owner.g, me = w.me, f = Math.atan2(me.x - o.position.x, me.z - o.position.z); w.put(me.x, me.z, f + .7); me.face = f; o.rotation.y = Math.atan2(-(me.z - o.position.z), me.x - o.position.x); };

// ---- comforting
// He can be spoken to from when he has told about his korban until the semichah.
export const open = (w, done) => { if (done || !isOwners(w) || !SIN.includes(w.def.type) || !w.mission?.step) return false; const l = w.def.steps, i = w.mission.i, p = w.owner.g.position; return i > l.findIndex(s => s.id === 'meet') && i < l.findIndex(s => s.id === 'semichah') && Math.hypot(p.x - w.me.x, p.z - w.me.z) < 14; };
export const cries = def => SIN.includes(def?.type) && def.seed % 5 < 3;
export async function comfort(w, crying) {
  const m = w.mission, seed = w.def.seed, who = w.def.owner, pick = l => l[seed % l.length], way = w.owner.path; w.owner.path = []; face(w); // he stops, and goes on afterwards
  const one = await ask(w, who, says(w, pick(crying ? COMFORT.cry : COMFORT.calm)), mixed(COMFORT.first, seed)); await w.answer(one.text); if (w.mission !== m) return false;
  if (one.kind) w.score(one.kind, COMFORT.points[0], COMFORT.src);
  const two = await ask(w, who, `${says(w, `${one.kind ? COMFORT.after.kind : COMFORT.after.plain} ${COMFORT.worry}`)}`, mixed(COMFORT.second, seed + 1), COMFORT.fact, COMFORT.src); await w.answer(two.text); if (w.mission !== m) return false;
  if (two.kind) w.score(two.kind, COMFORT.points[1], COMFORT.src); w.owner.pose = null; w.owner.path = way;
  const kind = !!(one.kind || two.kind), end = kind ? COMFORT.end.kind : COMFORT.end.plain; w.speak(who, end); w.ui.say(quote(end)); return kind;
}

// ---- after a korban that was ruined, or that doesn't count for him
// What went wrong: one of the keys of STATUS.korban, or null when nothing did.
// Outside the Azarah the game warns first, so whoever goes on knew it. When only the wine or the flour was brought there, the korban itself is not lost.
const misplaced = m => { const t = m.outcome.title, show = m.def.steps[m.wrongAt]?.show; return /^The korban is pasul/.test(t) ? 'south' : /^The meat is pasul/.test(t) ? 'atoned' : show === 'shechitah' ? 'outside' : ['throwBlood', 'dab'].includes(show) ? 'blood_outside' : null; };
export function cause(m) {
  const o = m.outcome; if (!o) return null; if (o.code === 'place') return misplaced(m); if (!o.code) return !o.stop ? null : /^The blood spilled/.test(o.title) ? 'spill_neck' : /^The sun has set/.test(o.title) ? 'sunset' : null; if (o.code === 'pigul') return 'pigul'; if (o.code === 'valid_not_credited') return 'wrong_name'; if (o.code !== 'pasul') return null;
  const olah = m.def.type === 'olah', ids = m.picks.map(p => p.id).filter(i => i && !(olah && i.endsWith('_eat'))), has = k => ids.some(i => i.startsWith(k)), kinds = [has('time'), has('place'), has('other')].filter(Boolean).length;
  return kinds > 1 ? 'mixed' : has('other_korban') ? 'wrong_name_chatas' : has('other') ? 'wrong_owner_chatas' : 'place';
}
// The korban was stopped, but nothing happened to the animal: it was too late in the day.
export const late = m => /^It is too late/.test(m.outcome?.title || '');
// His last word about a mission that was stopped while the korban itself was not lost, or null when he doesn't know what happened.
export const other = m => late(m) ? 'late' : /^That piece is pasul/.test(m.outcome?.title || '') ? 'piece' : m.outcome?.code === 'place' ? 'outside' : null;
// What the Kohen tells him: which wrong thing he had in mind.
export const telling = (why, m) => TALK.say[why] || TALK.say[m.picks.find(p => p.id?.startsWith('other')).id + (why === 'wrong_name' ? '' : '_chatas')];
export function verdict(why, def, knew) {
  const S = STATUS, k = knew ? 'knew' : 'not', pays = (S.pays[why] || S.pays.other)[k], yours = knew ? S.yours[why] || S.yours.lav : S.yours.not, by = def.vow || 'sin';
  return [['The korban', [S.korban[why], S.why[why] || []]], ['The animal', why === 'wrong_name' ? S.animal.fine : S.animal[why] || S.animal.ruined], ['Does he have to bring another?', S.another[why] || S.another[`${by}_${why}`] || S.another[by]], ['Who pays for the loss?', pays], ['Are you responsible?', yours]];
}
export async function answerFor(w, m) {
  const why = cause(m); if (!why || !isOwners(w)) return null; const def = m.def, who = def.owner, here = () => w.mission === m && !m.step, spots = w.plan.spots, at = spots.owner, me = spots.meet, by = def.vow || 'sin', P = TALK.points, tell = telling(why, m), sure = ['pigul', 'wrong_name_chatas'].includes(why);
  document.body.classList.add('hush'); await w.wait(.8); const o = w.owner; if (!here()) return document.body.classList.remove('hush'), null; // he walks over to the Ezras Yisrael
  w.carry = ''; o.path = []; o.then = null; o.pose = null; if (at && me) { o.g.position.set(at.x, at.y ?? w.phys.floor(at.x, at.z, 1e5) ?? 0, at.z); w.put(me.x, me.z); face(w); } document.body.classList.remove('hush'); await w.wait(.5); if (!here()) return null;
  const B = TALK.before, go = await ask(w, who, B.text, B.opts, B.note, B.src); give(w, go.kind, go.kind > 0 ? P.told : P.hid, TALK.before.src);
  if (go.kind < 0) await ask(w, who, says(w, TALK.busy), [{ text: tell }]); await w.answer(tell); if (!here()) return null;
  o.pose = 'upset'; let knew = why.endsWith('outside'); const upset = why === 'atoned' ? TALK.atoned : (why === 'wrong_name' ? TALK.uncredited : TALK.upset)[by]; let line = knew ? TALK.angry : upset;
  if (knew) { await ask(w, who, says(w, `${upset} ${TALK.askName}`), [{ text: TALK.knew }]); await w.answer(TALK.knew); if (!here()) return null; }
  else if (!['spill_neck', 'sunset'].includes(why)) { const q = ['wrong_name', 'south', 'atoned'].includes(why) ? TALK.askName : TALK.ask, a = await ask(w, who, says(w, `${upset} ${q}`), [{ text: TALK.knew, yes: true }, { text: TALK.not }], sure ? TALK.knewNote : '', sure ? STATUS.pays[why].knew[1] : undefined); await w.answer(a.text); knew = !!a.yes; line = !knew ? TALK.honest : sure ? TALK.owe : TALK.angry; if (!here()) return null; }
  let a = await ask(w, who, says(w, line), mixed(TALK.answers, def.seed)); await w.answer(a.text); give(w, a.kind, a.kind > 0 ? P.sorry : P.brushed, TALK.src);
  const last = a.to === 'happen' ? TALK.late : TALK[a.to]; if (a.to === 'happen') { a = await ask(w, who, says(w, TALK.happen), [{ text: TALK.again }]); await w.answer(a.text); } if (!here()) return null;
  o.pose = null; await new Promise(ok => w.open('mentor-verdict', { who, last: says(w, last), rows: verdict(why, def, knew), ok })); return { why, knew, honest: go.kind > 0 };
}
