import { face, talk } from '../../people/motion.js';
import { cries } from '../mentor/owner.js';
// The viduy over the korban, heard in full. The words are those of the Rambam (Maaseh HaKorbanos 3:14-15): the owner names what he did, says that he has done teshuvah, and that this is his kaparah.
// On shelamim and a todah there is no viduy. He gives praise.
const DID = {
  'eating chelev': ['ואכלתי חֵלֶב בשגגה', 'I ate forbidden fats by mistake'], 'eating blood': ['ואכלתי דם בשגגה', 'I ate blood by mistake'], 'using hekdesh': ['ונהניתי מן ההקדש בשגגה', 'I used something holy, which belonged to the Beis Hamikdash, by mistake'], 'a false oath about money': ['ונשבעתי לשקר על ממון', 'I swore falsely about money'], 'melachah on Shabbos': ['ועשיתי מלאכה בשבת בשגגה', 'I did melachah on Shabbos by mistake'],
  olah: ['ולא קיימתי מצות עשה', 'There was a mitzvah that I had to do, and I did not do it'],
};
const PRAISE = [['בואו שעריו בתודה, חצרותיו בתהילה', 'Come into His gates with thanks, into His courtyards with praise']];
export const linesOf = def => ['shelamim', 'todah'].includes(def.type) ? PRAISE : [['חטאתי, עויתי, פשעתי', 'I have sinned, I have done wrong, I have rebelled'], DID[def.sin] || DID.olah, ['וחזרתי בתשובה לפניך, וזו כפרתי', 'I have repented and come back to You, and this is my atonement']];
let at = null, sorry = 0, weeps = false; // where the owner stands, and how moved he is
// Close to his face, down to his hands on its head, and back up to him.
const near = v => at.g.position.clone().add({ x: -v[0] * at.s, y: v[1] * at.s, z: v[2] * at.s });
const scenes = { confess: { len: 20, shots: [[0, [3.6, 3, 2.9], [.5, 2.1, 0], { of: near, to: [2.6, 2.7, 1.9] }], [.24, [1.9, 1.85, 1.5], [.9, 1.55, 0], { of: near, to: [2, 1.95, 1.2] }], [.44, [1.75, 2.35, 1.05], [.25, 2.45, 0], { of: near, to: [1.5, 2.3, .8] }]],
  partner(g, k, t) { const b = g.userData.bones, q = Math.min(1, k * 12); b.head.rotation.z -= (.16 + (weeps ? .03 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.3)) : 0)) * q * sorry; b.spine.rotation.z -= .05 * q * sorry; } } };
// `o` gives {off, fast, end()}: the player has left it, it is going by too fast to listen to, and a call that closes the scene.
async function viduy(w, step, o) {
  const def = w.def, own = !def.owner, owner = w.owner, lines = linesOf(def).map(([text, en]) => ({ text, en, who: own ? 'me' : def.owner, lang: 'he', hold: 1.6 + text.length * .085 })); if (!own && !owner) return;
  sorry = lines.length > 1 ? 1 : 0; weeps = !own && cries(def); w.sound.prepare?.('he', own ? [] : [def.owner]);
  if (!own) for (let i = 0; i < 40 && !o.off && (owner.path.length || owner.pose !== 'lean'); i++) await w.wait(.3); // he is still on his way
  if (o.off) return;
  let over = false; const long = 1.5 * (2 + lines.reduce((a, l) => a + l.hold + .6, 0)); if (!own) { at = { g: owner.g, s: w.scale }; face(owner.g, weeps ? 'cry' : sorry ? 'sad' : 'happy', long); }
  const p = own ? null : owner.g.position, shown = (own ? w.perform('viduy', { anim: 'lean', long }) : w.perform('confess', { long, pal: owner.g, aim: { x: p.x, y: p.y + 2.4 * w.scale, z: p.z } })).then(() => { over = true; });
  w.sound.under?.(.12); await Promise.race([w.wait(1.2), shown]);
  for (const l of lines) { if (over || o.off) break; if (!own) talk(owner.g, l.hold); if (weeps && l !== lines[0]) w.sound.fx('sniff'); await Promise.race([w.words([o.fast ? { ...l, who: null } : l]), shown]); await Promise.race([w.wait(.5), shown]); }
  if (o.off) return;
  if (over) { w.sound.hush?.(); w.ui.words(null); } else { o.end(); await shown; } w.sound.under?.(1); if (!own) face(owner.g, 'calm', 1);
}
export default { id: 'viduy', scenes, scripts: { viduy } };
