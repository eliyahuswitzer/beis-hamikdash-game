// Shmuel hears a call: Shmuel I 3. The player is the boy, in Shilo.
import { q, says, ours, hear, act, dark, pause, begin, ref, beside, aimAt } from './tell.js';
import { man, sleeper, lying, mat, flame, lamp } from './cast.js';
import { eye } from './view.js';
import { ease } from '../days/kit.js';
import { face } from '../../engine/actors.js';
const S = n => [`Shmuel I 3:${n}`, `https://www.sefaria.org/I_Samuel.3.${n}`], R = n => ref(`Rashi, Shmuel I 3:${n}`, `Rashi_on_I_Samuel.3.${n}`), at = n => `Shmuel I 3:${n}`;
const BED = { x: 13, z: 11 }, ELI = { x: -11, z: 12 };
let me = null; // whether the boy lies down, and how far

// Shilo had stone walls below and the curtains above, with no planks (Zevachim 118a). The rest stands as in the midbar, which is a guess.
function place(p) {
  const m = p.measures; for (const [a, b] of [[m.oz0 - 3.4, m.oz0 - 1.9], [m.oz1 + 1.9, m.oz1 + 3.4]]) p.box('stone', m.ox0 - 3.4, m.ox1, 0, m.wall - .6, a, b, { solid: 1 }); p.box('stone', m.ox0 - 3.4, m.ox0 - 1.9, 0, m.wall - .6, m.oz0 - 1.9, m.oz1 + 1.9, { solid: 1 });
  Object.assign(p.spots, { 'story-start': { x: 24, z: 16, yaw: Math.PI / 2 }, 'story-bed': { ...BED, r: 2 }, 'story-eli': { x: ELI.x + 2.4, z: ELI.z + 1.6, r: 2.4 }, 'story-doors': { x: 3.4, z: 25, r: 2.6 }, 'story-morning': { x: 9, z: 20, yaw: Math.PI / 2 } });
  Object.assign(p.aims, { 'story-bed': { ...BED, y: .2 }, 'story-eli': { ...ELI, y: 1.4 }, 'story-doors': { x: 0, y: 2.4, z: 25 } });
  for (const z of p.zones) { if (z.id === 'har') z.name = 'Shilo, outside the courtyard'; if (z.id === 'yisrael') z.name = 'The courtyard in Shilo'; }
}
function stage(w, c) {
  if (w.body.userData.looks.kind !== 'boy') w.wear('boy');
  const eli = sleeper(c.add('man', man(12, true), ELI.x, ELI.z, 0)); c.thing(mat('#6d5842'), ELI.x, 0, ELI.z); c.thing(mat('#59708c'), BED.x, 0, BED.z, Math.PI); flame(c, ELI.x - .4, 0, ELI.z - 1.6); const l = lamp(c, ELI.x, 1.8, ELI.z - 1.4, 26), n = lamp(c, BED.x + 6, 5, BED.z + 4, 30, '#8fa8e0', 26);
  me = { down: false, k: 0 }; begin({ me: 'Shmuel', down: () => me.k > .4 || me.down, people: { eli: { f: eli, name: 'Eli', voice: 'elder' } } });
  eye.body = () => lying(w.body, ease(me.k));
  const set = { // everything as it stands at the beginning of a step
    night() { eli.rest(true, c.jump); eli.put(ELI.x, ELI.z, 0); me.down = false; if (w.hour > -1) w.hour = -4; }, lie() { me.down = true; }, up() { me.down = false; }, wake() { eli.rest(false, c.jump); eli.act(null); }, sleep() { eli.rest(true, c.jump); },
    morning() { me.down = false; me.k = 0; eli.rest(false, true); eli.put(ELI.x, ELI.z, 0); w.hour = .6; } };
  return { run: { set: n => set[n]?.() }, tick(dt, t) {
    const g = w.body; if (g.userData.looks.kind !== 'boy') return; me.k += Math.sign((me.down ? 1 : 0) - me.k) * Math.min(Math.abs((me.down ? 1 : 0) - me.k), dt * 1.5); if (w.me.v > .5 && w.live) me.down = false; l.intensity = w.hour > 0 ? 0 : 26 + 2 * Math.sin(t * 9); n.intensity = w.hour > 0 ? 0 : 30;
    if (!eli.down) { const d = Math.atan2(-(w.me.z - eli.g.position.z), w.me.x - eli.g.position.x); eli.turn = d; } }, end() { eye.body = null; lying(w.body, 0); } };
}
const down = async (s, w) => { const b = w.plan.spots['story-bed']; w.put(b.x, b.z, Math.PI / 2); me.down = true; beside(w, true); face(w.body, 'asleep', 3); w.sound.fx('cloth'); await w.wait(1.6); }, up = async (s, w) => { me.down = false; w.sound.fx('cloth'); await w.wait(.9); }, wake = async (s, w) => { s.people.eli.f.rest(false); await w.wait(1); }, rest = async (s, w) => { s.people.eli.f.rest(true); await w.wait(.8); };
const CALL = [S(4), S(5)], go = (id, title, lines, o) => act(id, 'story-eli', 'Speak to Eli', title, lines, { effect: 'story-set:sleep', ...o }), lie = (id, title, lines, o) => act(id, 'story-bed', 'Lie down', title, lines, { effect: 'story-set:lie', ...o });
export default {
  id: 'story-shmuel', kind: 'Tanach', building: 'mishkan', role: 'levi', name: 'Shmuel hears a call', what: 'You are the boy Shmuel, on the night when he became a navi', from: 'Shmuel I 3',
  make: () => ({
    title: 'Shmuel hears a call', finished: 'All Yisrael knew that Shmuel was a navi', start: 'story-start', hour: -4, crowd: () => false, place, stage, introSrc: [S(1), ref('Zevachim 118a', 'Zevachim.118a')],
    intro: 'You are Shmuel, a boy who serves in the Mishkan in Shilo, under Eli the Kohen Gadol. It is night. Eli is old, and his eyes have grown weak. The place is drawn like the Mishkan of the midbar, with the stone walls that Shilo had.',
    steps: [
      lie('lie', 'Go to your place and lie down', [q('והנער שמואל משרת את ה׳ לפני עלי', 'The boy Shmuel was serving Hashem before Eli', at(1)), q('ונר אלקים טרם יכבה ושמואל שכב', 'The lamp of G-d had not yet gone out, and Shmuel was lying down', at(3)), down], { effect0: 'story-set:night', src: [S(1), S(3), R(3)], done: 'Rashi explains that he lay in the courtyard of the Leviim, who guard there.' }),
      hear('call1', 'story-bed', 'It is quiet', [pause(2.2), q('ויקרא ה׳ אל שמואל ויאמר הנני', 'Hashem called to Shmuel, and he said: “Here I am”', at(4)), up, ours('He called me. I am going to Eli!', 'me')], { effect: 'story-set:up', src: [S(4)] }),
      go('eli1', 'Run to Eli', [says('me', 'הנני כי קראת לי', 'Here I am, for you called me', at(5)), wake, says('eli', 'לא קראתי שוב שכב', 'I did not call. Go back and lie down', at(5)), rest], { src: CALL, done: 'The pasuk says that he ran.' }),
      lie('lie2', 'Go back and lie down', [down, pause(1), q('ויסף ה׳ קרא עוד שמואל', 'And Hashem called Shmuel again', at(6))], { points: 5, src: [S(5), S(6)] }),
      act('again', 'story-bed', 'Decide', 'You heard your name again', [up], { effect: 'story-set:up', ask: 'Eli said that he didn’t call. What do you do?', choices: [{ text: 'Get up and go to him again', id: null }, { text: 'Stay in bed. He already said that it wasn’t him', mark: ['Stay in bed'], miss: 'Shmuel got up again and went to Eli, because he thought that Eli had called him.' }], src: [S(6)] }),
      go('eli2', 'Go to Eli again', [says('me', 'הנני כי קראת לי', 'Here I am, for you called me', at(6)), wake, says('eli', 'לא קראתי בני שוב שכב', 'I did not call, my son. Go back and lie down', at(6)), rest], { src: [S(6)], done: 'This time Eli calls him “my son”.' }),
      lie('lie3', 'Go back and lie down', [down, q('ושמואל טרם ידע את ה׳ וטרם יגלה אליו דבר ה׳', 'Shmuel did not yet know Hashem, and the word of Hashem had not yet been revealed to him', at(7)), q('ויסף ה׳ קרא שמואל בשלישת', 'And Hashem called Shmuel a third time', at(8)), up], { points: 5, effect: 'story-set:up', src: [S(7), S(8), R(7)], done: 'Rashi explains: he did not yet recognize what nevuah is like.' }),
      go('eli3', 'Go to Eli a third time', [says('me', 'הנני כי קראת לי', 'Here I am, for you called me', at(8)), wake, q('ויבן עלי כי ה׳ קרא לנער', 'Then Eli understood that Hashem was calling the boy', at(8)), says('eli', 'לך שכב והיה אם יקרא אליך ואמרת דבר ה׳ כי שמע עבדך', 'Go, lie down. If He calls you, say: “Speak, Hashem, for Your servant is listening”', at(9))], { effect: 'story-set:wake', src: [S(8), S(9)] }),
      lie('lie4', 'Go back to your place', [down, pause(1.4), q('ויקרא כפעם בפעם שמואל שמואל', 'And He called as at the other times: “Shmuel, Shmuel”', at(10))], { points: 5, src: [S(9), S(10)] }),
      act('answer', 'story-bed', 'Answer', 'Answer the call', [], { effect: 'story-set:up', ask: 'What do you say?', choices: [{ text: '“Speak, for Your servant is listening”', id: null }, { text: '“Here I am, for you called me”', mark: ['you called me'], miss: 'That is what he said to Eli. Now Eli has taught him what to answer.' }], src: [S(10), R(10)], done: 'He left out the Name that Eli had told him to say. Rashi: he thought that perhaps it was another voice.' }),
      hear('message', 'story-bed', 'Listen', [says('me', 'דבר כי שמע עבדך', 'Speak, for Your servant is listening', at(10)), q('ויאמר ה׳ אל שמואל הנה אנכי עשה דבר בישראל', 'Hashem said to Shmuel: “I am about to do something in Yisrael”', at(11)), ours('He was told hard news about the family of Eli, his own rebbi. The pesukim tell it in full.'), dark((s, w) => { w.put(9, 20, Math.PI / 2); w.hour = .6; }, [q('וישכב שמואל עד הבקר', 'And Shmuel lay until the morning', at(15))])], { points: 5, effect: 'story-set:morning', src: [S(10), S(11), S(15)] }),
      act('doors', 'story-doors', 'Open up', 'It is morning. Open the doors of Beis Hashem', [(s, w) => { w.sound.fx('gate'); }, q('ויפתח את דלתות בית ה׳ ושמואל ירא מהגיד את המראה אל עלי', 'He opened the doors of the house of Hashem, and Shmuel was afraid to tell Eli what he had seen', at(15), { view: () => aimAt([13, 3.4, 29.5], [1.5, 2.2, 23.5], [-.25, 0, 0]) }), says('eli', 'שמואל בני', 'Shmuel, my son!', at(16)), says('me', 'הנני', 'Here I am', at(16))], { src: [S(15), S(16)], done: 'Shilo had doors. Here the screen of the gate stands for them.' }),
      act('ask', 'story-eli', 'Listen to Eli', 'Go to Eli. He is calling you', [says('eli', 'מה הדבר אשר דבר אליך אל נא תכחד ממני', 'What was it that He told you? Please, do not hide it from me', at(17))], { ask: 'It is bad news, and it is about him. What do you do?', choices: [{ text: 'Tell him everything, as he asked', id: null }, { text: 'Say that it was nothing much', mark: ['nothing much'], miss: 'Eli asked him to hide nothing, and Shmuel hid nothing from him.' }], src: [S(17), S(18)] }),
      hear('end', 'story-eli', 'Hear what Eli says', [q('ויגד לו שמואל את כל הדברים ולא כחד ממנו', 'Shmuel told him all of it, and hid nothing from him', at(18)), says('eli', 'ה׳ הוא הטוב בעינו יעשה', 'He is Hashem. He will do what is good in His eyes', at(18)), q('וידע כל ישראל מדן ועד באר שבע כי נאמן שמואל לנביא לה׳', 'And all Yisrael, from Dan to Be’er Sheva, knew that Shmuel was faithful as a navi of Hashem', at(20))], { points: 10, src: [S(18), S(19), S(20)] })] }),
};
