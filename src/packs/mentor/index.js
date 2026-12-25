import * as L from './lines.js';
import { Speed, PER_STEP } from './speed.js';
import { open, cries, comfort, answerFor, cause, other, give, isOwners } from './owner.js';
import { Card } from './card.js';
import { NEXT } from '../../data/missions/avodos.js';
// The mentor: a word of praise or advice while the player works, points for going straight to the next thing, and a last word at the end.
// It also holds what goes on with the owner of the korban, in owner.js. It only listens to the game, so any mission gets a mentor by itself.
const speed = new Speed(), card = new Card(); let on = true, talks = 0, n = 0, nothing = 0, helped = false, wept = false, comforted = false, talking = false, hint = 0, spilt = false, lost = false, pending = null, faced = null; // faced: how the talk with the owner went
const pick = l => l[n++ % l.length], later = (text, weight = 1) => { if (on && (!pending || weight >= pending.weight)) pending = { text, weight, left: 14 }; };
// His last word when nothing went wrong: in full the first time and after the last of several jobs, and short in between.
const heard = new Map(); let chain = false;
function usual(def, key) { const more = !!(def.next || NEXT[/^avodah-(.+)$/.exec(def.from?.id)?.[1]]), k = heard.get(key) || 0, last = chain && !more; chain = more; if (!k || last) { heard.set(key, k || 1); return L.LAST[key]; } heard.set(key, k + 1); return L.SHORT[key][(k - 1) % L.SHORT[key].length]; }
// The place in the mission that a thing belongs to, so that going back in time lets it happen again.
const reset = w => { speed.reset(); card.hide(); pending = null; nothing = 0; n = (w.def?.seed || 0) % 12; helped = wept = comforted = talking = spilt = lost = false; hint = 0; faced = null; };
export const inMind = (m, s) => { const p = m.picks.findLast(q => q.step === s.id); return p?.none ? 'nothing' : p ? 'something' : null; };

const system = {
  id: 'mentor',
  start(w) {
    card.build(L.MENTOR, () => { w.mentorOff(); w.ui.say('Mentor off. The Extras button brings him back.'); });
    w.on('mission', e => { reset(w); if (!w.def.free && !e?.going) later(pick(L.HELLO), 0); });
    w.on('home', () => { card.hide(); pending = null; }); w.on('rewind', () => { card.hide(); pending = null; talking = false; if (w.owner) w.owner.pose = null; });
    on = w.mentor; w.on('mentor', e => { on = e.on; if (on) return; card.hide(); pending = null; if (talks > 0) w.sound.hush?.(); talks = 0; });
    w.on('wrong', () => later(L.ASSUR, 3));
    w.on('score', ({ points, text }) => { if (points < 0 && w.mission?.step?.rush && /spill/i.test(text)) spilt = true; });
    w.on('step', ({ step, got, of, skipped }) => {
      const m = w.mission; if (!m || w.def.free) return; if (skipped) { delete speed.prompt[step.id]; return; } const whole = got >= of, quick = speed.done(step, whole), mind = inMind(m, step);
      if (mind === 'nothing') { if (step.id === 'viduy') return later(L.EMPTY, 3); if (nothing < L.NOTHING.length && !L.NOTHING.includes(pending?.text)) later(L.NOTHING[nothing++]); return; } // a tip, twice at most
      if (spilt) { spilt = false; return later(L.SPILT, 2); }
      if (step.mind || step.settle) return; // whether a thought was right comes out only at the end, so he keeps quiet about it
      if (!whole) return later(pick(L.BETTER), 2); if (L.WELL[step.id]) return later(L.WELL[step.id]); if (quick && speed.count % 2) return later(pick(L.PROMPT)); if (m.i % 4 === 3) later(pick(L.GOOD));
    });
    w.before('finish', async ({ mission: m }) => {
      card.hide(); pending = null; if (m.seen && !cause(m)) return; // whoever only watched is not judged
      const told = faced ||= await answerFor(w, m); if (w.mission !== m || m.step) { faced = null; return; } const why = cause(m), c = speed.count, off = m.fines.some(f => f.points < 0), last = m.outcome?.stop && !why ? L.LAST[other(m)] : L.LAST[why?.replace('blood_', '')] || (why === 'wrong_name' ? L.LAST.uncredited : why ? L.LAST.thought : usual(m.def, off || m.results.some(r => r.got < r.of && !m.picks.some(p => p.none && p.step === r.id)) ? 'good' : m.picks.some(p => p.none) ? 'nothing' : 'whole'));
      if (m.outcome?.stop && !why && !other(m)) return; // stopped for a reason that he doesn't know
      if (c && !m.outcome?.stop) give(w, c * PER_STEP, c === 1 ? 'Went straight to it, once' : `Went straight to it, ${c} times`);
      const said = told?.honest ? `${last} ${L.LAST.told}` : last; m.closing = [...(!why && !m.outcome?.stop && isOwners(w) && (comforted || !['chatas', 'asham'].includes(m.def.type)) ? [['mentor-by', m.def.owner], ['mentor-end owner', `“${L.THANKS[m.def.type]}”`]] : []), ...(on ? [['mentor-by', `${L.MENTOR.name}, ${L.MENTOR.what}`], ['mentor-end', `“${said}”`]] : [])]; if (on) { talks = 1; w.speak(L.MENTOR.name, said).then(() => { talks = 0; }, () => { talks = 0; }); }
    });
  },
  tick(dt, w) {
    on = w.mentor; card.tick(dt, w.live); if (!w.live || w.mission?.fx.watching?.() || w.def?.free || !w.mission?.step) return;
    if (speed.tick(dt, w) && !lost) { lost = true; later(L.LOST_WAY); }
    if (open(w, comforted || talking)) { // he waits for the semichah
      hint += dt; if (!wept && hint > .9 && cries(w.def)) { wept = true; w.owner.pose = 'weep'; w.sound.fx('sniff'); w.ui.say(L.COMFORT.tears); }
      if (!helped && hint > .9) { helped = true; if (w.easy) later(wept ? L.HE_CRIES : L.NOT_YET, 3); }
    }
    if (pending && (!card.shown || pending.weight > 2) && !talking) { if ((pending.left -= dt) < 0) pending = null; else if (pending.left < (pending.weight ? 13.2 : 13.9)) { card.show(pending.text); talks = 1; w.speak(L.MENTOR.name, pending.text).then(() => { talks = 0; }, () => { talks = 0; }); pending = null; } }
  },
  async talk(w) { if (!open(w, comforted || talking)) return; const m = w.mission; talking = true; wept ||= cries(w.def); card.hide(); pending = null; const kind = await comfort(w, wept); if (w.mission !== m) return; talking = false; comforted = true; if (kind) later(L.KIND, 3); },
  save: () => ({ prompt: speed.prompt, comforted, wept, nothing, faced }), load(d) { card.hide(); pending = null; talking = false; speed.prompt = { ...d.prompt }; ({ comforted = false, wept = false, nothing = 0, faced = null } = d); },
  keys: { KeyO: ['Talk to the owner of the korban, when he needs a kind word', w => system.talk(w)] },
  button: { text: 'Comfort him', when: w => open(w, comforted || talking), go: w => system.talk(w) },
};
export default {
  id: 'mentor', systems: [system],
  screens: { 'mentor-verdict'(w, el, d) { // what follows for the korban, its owner and the Kohen
    const t = el('table', 'mentor-verdict'), src = []; for (const [name, [text, from]] of d.rows) { const r = el('tr'); r.append(el('th', '', name), el('td', '', text)); t.append(r); for (const s of from) if (!src.some(q => q[0] === s[0])) src.push(s); }
    const refs = el('p', 'refs'); src.forEach(([x, u], i) => { if (i) refs.append('; '); const a = el('a', '', x); a.href = u; a.target = '_blank'; a.rel = 'noopener'; refs.append(a); });
    const acts = el('div', 'acts'), b = el('button', 'go', 'Go on'); b.type = 'button'; b.dataset.esc = ''; b.onclick = () => { w.ui.close(); d.ok(); }; acts.append(b); return [el('h2', '', d.who), el('p', '', d.last), t, refs, acts]; } },
};
