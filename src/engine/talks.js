// "Ask him what happened": the owner of a korban tells the kohen his story, in src/data/conversations.js. The player answers, and every line has a way out.
// Kind answers give points and cold ones take some, up to MOST in one talk. Shaming him over his aveirah is onaas devarim, and then the player can ask him to forgive.
import { talkFor, WRONGS, SORRY, FORGIVEN } from '../data/conversations.js';
import { face, gesture } from '../people/motion.js';
const MOST = 15;
// The answers in another order each time, but the same one for the same mission.
const mixed = (l, n) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { n = (n * 16807 + 11) % 2147483647; const j = n % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// `on` gives {ui, speak(text), answer(text), allowed(), wrong(rule, then), score(points, text, src), last(), told(id), bye()}. `back` goes on with the korban.
export function ask(def, person, on, back) {
  const t = talkFor(def.type, def.sin, def.seed || 1, on.last()); if (!t) return back(); on.told(t.id); let sum = 0, turn = 0, was = 'start';
  const give = (n, src) => { const to = Math.max(-MOST, Math.min(MOST, sum + n)), got = to - sum; sum = to; if (got) on.score(got, got > 0 ? 'Kind words to the owner' : 'Cold words to the owner', src); };
  const at = key => {
    const q = { sorry: SORRY, forgiven: FORGIVEN }[key] || t[key]; if (!['sorry', 'forgiven'].includes(key)) was = key; turn++;
    on.speak(q.text); face(person, key === 'sorry' ? 'sad' : q.cry ? 'cry' : key === 'end' || key === 'forgiven' ? 'happy' : 'calm', 8); if (q.cry) gesture(person, 'heart');
    const pick = o => { on.answer(o.text); if (o.rule) return on.wrong(WRONGS[o.rule], () => at(o.to)); if (o.kind || o.cold) give(o.kind || o.cold, q.src); at(o.to === 'back' ? was : o.to); };
    const opts = q.end ? [{ text: 'Get back to the korban', esc: true, go: back }] : [...mixed(q.opts.filter(o => !o.rule || on.allowed()), (def.seed || 1) + turn * 97).map(o => ({ text: o.text, go: () => pick(o) })), on.bye(back)];
    on.ui.ask(def.owner, `“${q.text}”`, opts, [q.does, q.fact].filter(Boolean), q.src);
  }; at('start');
}
