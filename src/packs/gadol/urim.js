import * as THREE from '../../../vendor/three.module.min.js';
import { klei, yoma, yomaMishnah, melachim, shmuel, brachos } from '../levi/refs.js';
import { gesture, talk } from '../../engine/actors.js';
import { asked } from './choshen.js';
import { GOLD, state } from './dress.js';
import { helpers, MID } from './place.js';
// A king asks the Urim VeTumim before a war, in Bayis Rishon. In Bayis Sheini nobody asked them (Rambam, Klei Hamikdash 10:10).
// The king, his war and the man with the donkey are invented. How one asks and how the answer comes is the Rambam, 10:10-12, and Yoma 73a-b.
// Guesses: that they stand in the Ezras Yisrael (no source that was read says where), and that he turns around to give the answer.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, on = (k, a, b, s = .06) => ease((k - a) / s) * ease((b - k) / s);
const reach = (id, spot, title, o) => ({ id, type: 'reach', points: 5, title, at: spot, ...o }), act = (id, spot, title, verb, show, aim, o) => ({ id, type: 'do', points: 15, title, at: spot, verb, hold: 0, perform: 4, anim: 'reach', show, aim, ...o });

const STORY = {
  go: {
    intro: 'Raiders have fallen on a town at the edge of the land and carried its people away. The king is on his way to you.',
    war: { ask: 'The king says: “Raiders took a whole town. My men are ready.” Has he done what he must before going to war?', choices: [{ text: 'Yes. He is saving Yisrael from an attacker, so he needs no leave', id: null }, { text: 'No. He must first wait for the beis din of seventy-one', mark: ['must first wait'], miss: 'That is for a war of choice. To save Yisrael from an attacker the king goes out by himself, at any time.' }], src: [melachim(5, 1), melachim(5, 2)], done: 'He may go. But will it be good to go up now? That is what he came to ask.' },
    tell: { right: '“Go up”', done: 'You tell him: “Go up.” What the Urim VeTumim decree is not taken back.' },
    end: 'His donkey came home by himself and was waiting at the door, looking annoyed. Some days later the king came back too, and the whole town with him.',
  },
  stay: {
    intro: 'The land is quiet, and the king would like it to be a little bigger. He has a general, a map, and more pickles than any army needs. Now he is on his way to you.',
    war: { ask: 'The king says: “I wish to widen our border. My general says that we are ready.” What do you ask him first?', choices: [{ text: 'Whether the beis din of seventy-one agreed', id: null }, { text: 'Nothing. A king may go to any war he likes', mark: ['any war he likes'], miss: 'Only to a war that is a mitzvah, such as saving Yisrael from an attacker. For a war of choice he needs the beis din of seventy-one.' }], src: [melachim(5, 1), melachim(5, 2), brachos('3b')], done: 'They agreed. First his advisors, then the Sanhedrin, and then the Urim VeTumim. That is the order in the Gemara.' },
    tell: { right: '“Do not go up”', done: 'You tell him: “Do not go up.” The king closes his map. The general asks if anybody needs four hundred barrels of pickles.' },
    end: 'His donkey came home by himself and was waiting at the door, looking annoyed. The soldiers went home as well. Their mothers were not annoyed at all.',
  },
};

export const urim = {
  id: 'gadol-urim', building: 'rishon', role: 'gadol', day: 'chol', name: 'A king asks the Urim VeTumim', what: 'Stand before the Aron’s side, and read the letters that stand out on the choshen',
  make(seed = 1) {
    const answer = Math.abs(seed) % 2 ? 'go' : 'stay', S = STORY[answer];
    return { id: 'gadol-urim', seed, title: 'The king’s question', finished: 'The king has his answer', again: 'Another king, another question', start: 'urim-start', hour: 3.2, inside: true, sheep: 'away', crowd: .6, introSrc: [klei(10, 10), klei(10, 11), klei(10, 12)],
      intro: `You are the Kohen Gadol in Bayis Rishon. ${S.intro} The king and his question are our own story. How he asks, and how the answer comes, is what the Rambam writes. In Bayis Sheini there were Urim VeTumim too, but nobody asked them, because there was no ruach hakodesh.`,
      place(p) {
        const y = p.levels.EY; asked.answer = answer;
        Object.assign(p.spots, { gadolStart: { x: -6, z: 106, yaw: 0, y }, 'urim-start': { x: -6, z: 106, yaw: 0, y }, 'urim-man': { x: -6.6, z: 95, r: 2.6, y }, 'urim-manAt': { x: -4.6, z: 93.4, y }, 'urim-dress': { x: -6, z: 101, r: 2.6, y }, 'urim-dresser': { x: -8.6, z: 101.8, y }, 'urim-king': { x: -9.4, z: MID + 8, r: 2.8, y }, 'urim-kingAt': { x: 14, z: MID, y }, 'urim-guard1': { x: 16, z: MID - 2.4, y }, 'urim-guard2': { x: 16, z: MID + 2.4, y }, 'urim-ask': { x: -8, z: MID, r: 2.4, y }, 'urim-back': { x: -7.4, z: MID + 13, r: 3, y } });
        Object.assign(p.aims, { 'urim-man': { x: -4.6, y: y + 2.6, z: 93.4 }, 'urim-king': { x: -6.4, y: y + 2.8, z: MID + 8 }, 'urim-east': { x: -4, y: y + 2.6, z: MID }, 'urim-donkey': { x: -5, y: y + 2.6, z: MID + 14.4 }, 'urim-table': { x: -6, y: y + 2, z: 98 } });
      },
      helpers: [{ id: 'donkey', kind: 'man', look: 33, at: 'urim-manAt', face: 230, name: 'A man who lost his donkey' }, { id: 'dresser', kind: 'kohen', at: 'urim-dresser', face: 0, name: 'A kohen with your garments' }, { id: 'king', kind: 'man', look: 34, at: 'urim-kingAt', face: 180, name: 'The king' }, { id: 'general', kind: 'worker', look: 52, at: 'urim-guard1', face: 180, name: 'The general' }, { id: 'guard', kind: 'worker', look: 47, at: 'urim-guard2', face: 180, name: 'A guard' }],
      steps: [
        reach('man', 'urim-man', 'A man is waiting for you. See what he wants', { done: 'You came in without your eight garments, so that nobody would notice you. Everybody noticed you.' }),
        act('donkey', 'urim-man', 'Answer the man who lost his donkey', 'Listen to him', 'urim-talk', 'urim-man', { ask: '“My donkey is gone since Sunday! Please, ask the Urim VeTumim where he went.” What do you tell him?', choices: [{ text: '“They are not asked for one man’s own matter. But I will send boys to help you look”', id: null }, { text: '“Of course. I will ask right away”', mark: ['I will ask right away'], miss: 'They are asked only for a king, for beis din, or for somebody whom the public needs.' }], src: [klei(10, 12), yomaMishnah(7, 5)], done: '“So who is asked about a donkey?” he says. “My neighbors,” says another man. “We hear him every night.”' }),
        act('dress', 'urim-dress', 'The king is coming. Put on your garments', 'Get dressed', 'urim-dress', 'urim-table', { dresses: true, perform: 6, ask: 'What must you wear, to be asked?', choices: [{ text: 'All eight garments, with the choshen and the ephod', id: null }, { text: 'The four white garments', mark: ['four white'], miss: 'The Mishnah says that he is asked in the eight garments. The Urim VeTumim are in the choshen.' }], effect: 'urim-comes', src: [yomaMishnah(7, 5), klei(10, 3)], done: 'The bells ring as you walk. The king is coming in through the eastern gate.' }),
        reach('meet', 'urim-king', 'Go and meet the king', { src: [melachim(2, 5)], done: 'You stand up for the king and honor him. But when he asks the Urim VeTumim, it is the king who stands before you.' }),
        act('war', 'urim-king', 'Hear what the king wants', 'Listen to the king', 'urim-king', 'urim-king', { ...S.war }),
        act('one', 'urim-king', 'He has two questions', 'Answer him', 'urim-king', 'urim-king', { perform: 3, points: 10, ask: '“Shall I go up? And shall I send half of the men around the hills? I will ask both together, to save time.”', choices: [{ text: '“One question. After the answer you may ask the other”', id: null }, { text: '“Good. Ask both at once”', mark: ['both at once'], miss: 'Two things are not asked at once. If somebody did, only the first is answered.' }], src: [klei(10, 12), yoma('73a')], done: 'The king thinks, and keeps the question that matters: shall I go up, or not?' }),
        act('stand', 'urim-ask', 'Take your place', 'Stand to be asked', 'urim-stand', 'west', { effect0: 'urim-quiet', ask: 'How do you and the king stand?', choices: [{ text: 'I face the Aron, and he stands behind me and faces my back', id: null }, { text: 'We face each other, so that I hear him well', mark: ['face each other'], miss: 'The kohen faces the Aron, and the one who asks is behind him, with his face to the kohen’s back.' }], src: [klei(10, 11), yoma('73a')], done: 'The Aron is in the Kodesh Hakodashim, to the west. In which court they stood we did not find, so this place is a guess.' }),
        act('ask', 'urim-ask', 'The king asks', 'Let him ask', 'urim-ask', 'west', { perform: 6, ask: 'The king leans forward. “How loud should I ask?”', choices: [{ text: 'Quietly, like somebody who davens to himself', id: null }, { text: 'Aloud, so that all your men hear', mark: ['Aloud'], miss: 'Not aloud. He says it quietly, like somebody who davens to himself.' }, { text: 'Not at all. Only think it', mark: ['Only think it'], miss: 'Thinking it is not enough. He says it with his lips, quietly.' }], src: [klei(10, 11), yoma('73a')], done: 'Now ruach hakodesh comes to the kohen, and he looks at the choshen.' }),
        act('look', 'urim-ask', 'Look at the choshen', 'Look down', 'urim-look', 'west', { hold: 4, points: 10, src: [klei(10, 11)], done: 'The letters are those of the names of the shevatim, and of Avraham, Yitzchak and Yaakov above them.' }),
        { id: 'letters', type: 'game', points: 25, title: 'Read the letters that stand out', at: 'urim-ask', verb: 'Read them', hold: 0, game: 'gadol-choshen', pass: 0, src: [klei(10, 11), yoma('73b')], done: 'They are called Urim because they light up their words, and Tumim because they complete them (Yoma 73b).' },
        act('tell', 'urim-ask', 'Give the king his answer', 'Answer him', 'urim-answer', 'urim-east', { perform: 5, points: 20, ask: 'What do you say to the king?', choices: [{ text: S.tell.right, id: null }, { text: '“It could go either way”', mark: ['either way'], miss: 'The answer is clear, and he says it as he saw it. A decree of the Urim VeTumim is not taken back.' }], effect: 'urim-goes', src: [klei(10, 11), yoma('73b')], done: S.tell.done }),
        act('end', 'urim-back', 'The man with the donkey is back', 'Hear him out', 'urim-talk', 'urim-donkey', { hold: 3, points: 10, src: [shmuel(30, 7), shmuel(30, 8)], done: `${S.end} So David asked in his time, with Evyasar the kohen: shall I pursue them? And he was answered: pursue.` }),
      ] };
  },
};

const beside = (a, c, id, f, r, amt = 1, turn = 0) => { const g = helpers.get(id); if (!g) return null; const p = a.B(f, 0, r); g.position.lerp(V(p.x, a.y, p.z), Math.min(1, amt)); g.rotation.y = c.me.face + Math.PI / 2 + turn; return g; };
const halt = () => ['king', 'general', 'guard'].forEach(id => state.world?.helper(id)?.go([])); // they stop where they are
const PIECES = ['kesones', 'avnet', 'meil', 'ephod', 'choshen', 'mitznefes', 'tzitz'];
const says = (a, id, k, from, secs, how) => a.at(from, `says-${id}`, () => { const g = helpers.get(id); if (g) { talk(g, secs); gesture(g, how, { len: secs }); } });
export const scenes = {
  // He listens, and the other one talks with both hands.
  'urim-talk': { len: 4, pose: () => null, shots: [[0, [-1.6, 3.5, 2.2], [2.6, 2.6, 0], { to: [-1.3, 3.4, 1.8] }], [.55, [3.6, 3.1, 2.6], [.2, 2.7, 0], { to: [3.2, 3, 2.2] }]], tick(a, c, k) { says(a, 'donkey', k, .02, 2.4, 'talk'); }, limbs(b, k, t, q) { b.head.rotation.z -= .12 * Math.sin(k * 22) * on(k, .5, .9) * q; } },
  'urim-king': { len: 4, pose: () => null, shots: [[0, [-1.8, 3.6, 2.4], [2.8, 2.7, 0], { to: [-1.4, 3.5, 1.9] }], [.6, [2.2, 3.2, 4.6], [1.3, 2.4, 0], { to: [2, 3.1, 4.2] }]], tick(a, c, k) { const near = ease(k / .12); a.at(.06, 'halt', halt); beside(a, c, 'king', 2.7, 0, near, Math.PI); beside(a, c, 'general', 4.8, -2, near, Math.PI); beside(a, c, 'guard', 4.8, 2, near, Math.PI); says(a, 'king', k, .02, 2.6, 'talk'); }, limbs(b, k, t, q) { b.head.rotation.z -= .1 * Math.sin(k * 20) * on(k, .55, .9) * q; } },
  // Garment after garment. The other kohen holds up the next one.
  'urim-dress': { len: 6, pose: () => null, shots: [[0, [5, 3.2, 1.6], [0, 2, 0], { to: [4.2, 3, 1.1] }], [.62, [2.6, 3.1, .9], [0, 2.7, 0], { to: [2.1, 3, .5] }]],
    hands: (a, c, k) => ({ L: a.B(.55, 2.2 + .7 * ease((k - .55) / .2), -.3), R: a.B(.55, 2.2 + .7 * ease((k - .55) / .2), .3), k: on(k, .05, .9) }),
    tick(a, c, k) { PIECES.forEach((_, i) => a.at(.08 + i * .115, 'wear' + i, () => { c.body?.userData.wear?.(PIECES.slice(0, i + 1)); a.sound.fx?.(i === 2 || i === 6 ? 'coins' : 'cloth'); })); const g = helpers.get('dresser'); if (g) for (const s of 'LR') a.reach(g, s, a.near(g, 1, 2.3, s === 'L' ? -.3 : .3), on(k, .02, .9)); } },
  // He turns to the west, and the king steps behind him.
  'urim-stand': { len: 5, pose: () => null, shots: [[0, [7, 5.4, 6], [-1, 2.2, 0], { to: [5.4, 4.4, 5.4] }], [.6, [-9, 5, 3.2], [5, 4, 0], { to: [-10, 5.6, 2.6] }]], tick(a, c, k) { beside(a, c, 'king', -2.4, 0, ease(k / .5)); beside(a, c, 'general', -6.4, -2.6, ease(k / .5)); beside(a, c, 'guard', -6.4, 2.6, ease(k / .5)); } },
  // So quietly that only the kohen hears.
  'urim-ask': { len: 6, pose: () => null, beats: [[.16, '“Shall I go up, or shall I not go up?”']], shots: [[0, [-.6, 3.3, 4.6], [-.9, 2.6, 0], { to: [-.6, 3.1, 3.7] }], [.6, [-4.6, 3.6, 1.5], [0, 2.9, 0], { to: [-4.2, 3.5, 1.2] }]],
    tick(a, c, k) { const g = beside(a, c, 'king', -2.4 + .55 * ease(k / .14), 0); if (g) { g.userData.bones.spine.rotation.z -= .12 * on(k, .08, .92); g.userData.bones.head.rotation.z -= .1 * on(k, .08, .92); } a.at(.14, 'whisper', () => { const q = helpers.get('king'); if (q) talk(q, 2.4); }); }, limbs(b, k, t, q) { b.head.rotation.z += .06 * on(k, .15, .8) * q; } },
  // He looks down at the choshen, and the view comes nearer to it.
  'urim-look': { len: 4.4, pose: () => null, shots: [[0, [6.2, 3.4, 2.2], [0, 2.7, 0], { to: [3.4, 3.1, 1.1] }], [.5, [2.3, 2.75, .35], [0, 2.42, 0], { to: [1.35, 2.6, 0] }]], limbs(b, k, t, q) { const d = ease((k - .1) / .3); b.head.rotation.z -= .72 * d * q; b.spine.rotation.z -= .05 * d * q; }, tick(a, c) { beside(a, c, 'king', -2.4, 0); } },
  'urim-answer': { len: 5, pose: () => null, shots: [[0, [-2, 3.5, 2.4], [2.4, 2.8, 0], { to: [-1.7, 3.4, 2] }], [.5, [1.2, 3.2, 5], [1.2, 2.5, 0], { to: [1.2, 3, 4.4] }]], tick(a, c, k) { a.at(.08, 'tells', () => talk(c.body, 1.4)); const g = beside(a, c, 'king', 2.5, 0, 1, Math.PI); if (g) { g.userData.bones.spine.rotation.z -= .1 * on(k, .5, .92, .12); g.userData.bones.head.rotation.z -= .25 * on(k, .5, .92, .12); } }, hands: (a, c, k) => ({ R: a.B(1.05, 2.5, .3), k: on(k, .08, .45) }) },
};
export const shows = Object.fromEntries(Object.keys(scenes).map(id => [id, {}]));
export const cues = { 'urim-stand': [[.2, 'cloth']], 'urim-answer': [[.55, 'cloth']] };
export const effects = {
  // The king and his two men come in through the eastern gate.
  'urim-comes'(w) { w.body?.userData.wear?.(GOLD); w.helper('king')?.go([[2, MID], [-3, MID + 2], [-6.2, MID + 8]], 6); w.helper('general')?.go([[3, MID - 1], [-2.4, MID + 5]], 6); w.helper('guard')?.go([[3, MID + 2], [-2.4, MID + 11]], 6); },
  'urim-quiet'(w) { halt(); w.helper('donkey')?.go([[-2.4, 97]], 4); },
  'urim-goes'(w) { ['king', 'general', 'guard'].forEach((id, i) => w.wait(1 + i * .6).then(() => w.helper(id)?.go([[-1, MID], [20, MID], [60, MID]], 7))); w.helper('donkey')?.go([[-4, MID + 20], [-5, MID + 14.4]], 7).then(() => w.helper('donkey')?.face(150)); },
};
// The king's crown and cloak.
export function crown(g) {
  const u = g.userData, gold = new THREE.MeshStandardMaterial({ color: '#e2b23e', metalness: .85, roughness: .3, side: THREE.DoubleSide }), o = new THREE.Group(), ring = new THREE.Mesh(new THREE.CylinderGeometry(.3, .28, .17, 28, 1, true), gold); ring.castShadow = true; o.add(ring);
  for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(.055, .2, 8), gold), h = i * Math.PI / 4; p.position.set(Math.cos(h) * .29, .17, Math.sin(h) * .29); o.add(p); } o.position.set(-.02, .33, 0); u.bones.head.add(o);
  dye(g, '#e9dcc0', '#5b1a4e');
}
export function dye(g, ...colors) { const pal = g.userData.mat.userData.u.pal.value; colors.forEach((hex, i) => { const c = new THREE.Color(hex); Object.assign(pal[6 + i], { x: c.r, y: c.g, z: c.b }); }); }
