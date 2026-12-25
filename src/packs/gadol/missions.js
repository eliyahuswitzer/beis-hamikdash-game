import { klei, temidin, tamid, bias, bayis, maaseh, tefillah, issurei, shekalim } from '../levi/refs.js';
import { avodah, JOBS } from '../../data/missions/avodos.js';
import { SHIR, WEEKDAYS } from '../levi/shir.js';
import { choir } from '../levi/place.js';
import { common, MID } from './place.js';
import { state } from './dress.js';
const at = (id, spot, title, verb, show, aim, o) => ({ id, type: 'do', points: 10, title, at: spot, verb, hold: 2, anim: 'reach', show, aim, ...o }), go = (id, spot, title, o) => ({ id, type: 'reach', points: 5, title, at: spot, ...o });
const wash = o => at('kiyor', 'kiyor', 'Wash your hands and feet at the Kiyor', 'Wash hands and feet', 'kiyor', 'kiyor', { hold: 3, anim: 'wash', src: [bias(5, 1), bias(5, 3)], done: 'Once in the morning is enough for the whole day, as long as he does not leave, sleep, take his mind off it, or need the restroom.', ...o });
const SALT = [{ text: 'Salt them first, then put them on the fire', id: null }, { text: 'Put them on with no salt', mark: ['with no salt'], rule: 'kohen-16' }];
const folk = [{ id: 'segan', kind: 'kohen', at: 'gadol-segan', face: 90, name: 'The segan' }, { id: 'right', kind: 'kohen', at: 'gadol-w1', face: 0, name: 'A kohen' }, { id: 'left', kind: 'kohen', at: 'gadol-w2', face: 0, name: 'A kohen' }, { id: 'behind', kind: 'kohen', at: 'gadol-w3', face: 0, name: 'A kohen' }, { id: 'first', kind: 'kohen', at: 'gadol-w4', face: 0, name: 'The kohen with the limbs' }];
const wait = p => Object.assign(p.spots, { 'gadol-segan': { x: p.spots.gadolStart.x + 3, z: p.spots.gadolStart.z }, 'gadol-w1': { x: -80.5, z: MID + 7 }, 'gadol-w2': { x: -80.5, z: MID - 7 }, 'gadol-w3': { x: -80.5, z: MID + 10 }, 'gadol-w4': { x: -44, z: p.levels.AZ + 66 } });

export const morning = {
  id: 'gadol-morning', building: 'sheini', role: 'gadol', day: 'chol', name: 'A morning as Kohen Gadol', what: 'Dress in the eight garments, and offer the morning tamid',
  make(seed = 1) {
    const shir = SHIR[WEEKDAYS[Math.abs(seed) % 6]];
    return { id: 'gadol-morning', seed, title: 'The tamid in eight garments', finished: 'The morning tamid has been offered', again: 'Another morning', start: 'gadolStart', hour: 1, inside: true, sheep: 'away', introSrc: [klei(5, 12), klei(5, 7), temidin(6, 5)],
      intro: 'You are the Kohen Gadol. You do any avodah you wish, whenever you wish, with no goral. This morning you want to offer the tamid yourself. Everybody has been up for hours, and all of them are looking at you. The order of the avodah is the Rambam’s. That one Kohen Gadol does all of these parts, one after the other, is put together for the game.',
      place(p, w) { common(p); wait(p); choir(p, { x: -12, z: MID - 18 }, true); state.easy = w?.easy ?? true; }, helpers: folk,
      steps: [
        go('dresser', 'gadol-dresser', 'Go to the chamber of Pinchas the dresser, by Nikanor', { src: [bayis(5, 17), klei(7, 20), shekalim(5, 1)], done: 'The chamber is named for Pinchas, who was in charge of the garments. That he dresses you here himself is our guess.' }),
        { id: 'dress', type: 'game', points: 20, title: 'Put on the eight garments', at: 'gadol-dresser', verb: 'Get dressed', hold: 0, game: 'gadol-dress', pass: .3, effect: 'gadol-gold', src: [klei(10, 1), klei(10, 3)], done: 'The bells of the me’il ring when you walk. Nobody is ever surprised by a Kohen Gadol.' },
        wash(),
        go('enter', 'bowing', 'Go into the Heichal to bow', { grant: 'heichal', src: [klei(5, 11), tamid(7, 1)], done: 'Three kohanim hold you: at your right, at your left, and by the stones of the ephod.' }),
        at('bow', 'bowing', 'Bow in the Heichal', 'Bow down', 'gadol-bow', 'west', { hold: 1.4, anim: 'bow', points: 15, effect: 'gadol-aside', src: [klei(5, 11), tamid(7, 1)], done: 'The three help you up.' }),
        go('leave', 'heichalOut', 'Leave the Heichal', { revoke: 'heichal', effect: 'gadol-others', src: [klei(5, 11)], done: 'The segan heard your steps, and lifted the paroches. Now the other kohanim go in to bow.' }),
        go('ramp', 'gadol-ramp', 'Go up the ramp with the segan at your right', { effect0: 'gadol-segan', src: [klei(5, 13), tamid(7, 3)], done: 'You are halfway up.' }),
        at('hand', 'gadol-ramp', 'Give the segan your right hand', 'Give him your hand', 'gadol-hand', 'fire', { hold: 1, points: 5, src: [klei(5, 13), tamid(7, 3)], done: 'He takes your right hand and brings you up. The ramp is steep, and the ephod is not light.' }),
        at('lean', 'fireSide', 'Lean on the limbs that the first kohen gives you', 'Lean on them', 'gadol-lean', 'fire', { hold: 1.2, points: 15, effect: 'carry:portion', src: [klei(5, 13), klei(5, 14)], done: 'Nobody else leans on limbs. This is done only for the honor of the Kohen Gadol.' }),
        at('limbs', 'fireSide', 'Bring the limbs to the fire', 'Go on', 'toFire', 'fire', { hold: 0, perform: 4.2, points: 20, ask: 'Who throws them onto the fire?', choices: [{ text: 'You throw them yourself', id: null }, { text: 'You only leaned, and the other kohanim throw', id: null }], effect: 'risen', src: [klei(5, 14), tamid(7, 3)], done: 'Both ways are right. It is up to you.' }),
        { id: 'bracha', type: 'do', points: 25, title: 'Give the brachah from the steps of the Ulam', at: 'ulamSteps', verb: 'Lift your hands', hold: 0, perform: 9, anim: 'reach', show: 'gadol-bracha', aim: 'gadol-people', ask: 'The other kohanim lift their hands above their heads. How high do you lift yours?', choices: [{ text: 'No higher than the tzitz', id: null }, { text: 'Above your head, like everyone else', mark: ['Above your head'], miss: 'The Kohen Gadol wears the tzitz, with the Name on it, so he does not lift his hands above it.' }], src: [tefillah(14, 9), tamid(7, 2)], done: 'In the Mikdash the three pesukim are one brachah, and the people do not answer amen in between.' },
        at('breads', 'gadol-kevesh', 'Take the morning half of your chavitin from the ramp', 'Take them', 'take', 'gadol-kevesh', { points: 5, hold: .9, effect: 'carry:breads', src: [temidin(3, 18), tamid(4, 3)], done: 'The Kohen Gadol brings them every day, half in the morning and half in the evening.' }),
        at('burn', 'fireSide', 'Go up and put the chavitin on the fire', 'Put them on the fire', 'breads', 'fire', { points: 15, hold: 0, perform: 2.6, ask: 'How do you put them on?', choices: SALT, effect: 'carry:none', src: [temidin(6, 5), maaseh(13, 4), issurei(5, 11)], done: 'After the chavitin comes the wine.' }),
        go('se', 'gadol-se', 'Walk around the top of the Mizbeach. First the southeast corner', { src: [tamid(7, 3)], done: 'He goes around by the right.' }), go('ne', 'gadol-ne', 'The northeast corner', { quiet: true, src: [tamid(7, 3)], done: 'Northeast.' }), go('nw', 'gadol-nw', 'The northwest corner', { src: [tamid(7, 3)], done: 'Northwest. At the southwest corner they give you the wine.' }),
        at('wine', 'wineCorner', 'Take the wine at the southwest corner, and pour it', 'Pour the wine', 'wine', 'wine', { points: 25, hold: 3, effect0: 'gadol-wine', effect: 'song', src: [tamid(7, 3), temidin(6, 7)], done: `You bend to pour, the segan waves the cloths, the cymbal sounds, and the Leviim sing perek ${shir.perek} of Tehillim.` }),
      ] };
  },
};
// The tables, the oven and the pan are in the chamber of the makers of the chavitin, in src/packs/rooms/bakers.js, with the spots gadol-flour, gadol-water, gadol-oven and gadol-pan.
export const chavitin = {
  id: 'gadol-chavitin', building: 'sheini', role: 'gadol', day: 'chol', name: 'Make your chavitin', what: 'Twelve chalos, scalded, baked and fried, and cut in two by eye',
  make(seed = 1) {
    return { id: 'gadol-chavitin', seed, title: 'Make the chavitin', finished: 'The chavitin are ready', again: 'Make them again', start: 'gadol-kitchen', hour: 1, wear: 'gold', inside: true, sheep: 'away', crowd: .5, introSrc: [maaseh(13, 2), temidin(3, 18)],
      intro: 'Every day you bring chavitin of your own: an issaron of fine flour, half in the morning and half in the evening. The makers of the chavitin work in a chamber by Nikanor. Today you do it yourself, and they are standing very close behind you.',
      place(p, w) { common(p); p.spots['gadol-kitchen'] = { x: -6, z: MID + 13, yaw: Math.PI }; state.easy = w?.easy ?? true; },
      helpers: [{ id: 'baker', kind: 'kohen', at: 'chavitin-maker', face: 180, name: 'The maker of the chavitin' }],
      steps: [
        at('mix', 'gadol-flour', 'Mix the full issaron of flour with oil', 'Mix them', 'gadol-mix', 'gadol-flour', { ask: 'How much flour do you bring this morning?', hold: 0, perform: 5, choices: [{ text: 'A full issaron now, for both the morning and the evening', id: null }, { text: 'Half an issaron now, and the other half this afternoon', mark: ['Half an issaron now'], miss: 'It is offered in halves, but it does not become holy in halves. He brings a full issaron, and divides it with the half-issaron measure of the Mikdash.' }], points: 15, src: [maaseh(13, 2)], done: 'Three lugin of oil go with it, a revi’is for each chalah. “More wrist,” says the maker of the chavitin.' }),
        at('scald', 'gadol-water', 'Scald the dough in boiling water', 'Scald it', 'gadol-scald', 'gadol-water', { src: [maaseh(13, 2)], done: 'Careful. Even a Kohen Gadol has only two hands.' }),
        at('shape', 'gadol-water', 'Make twelve chalos, six from each half', 'Shape them', 'gadol-shape', 'gadol-water', { src: [maaseh(13, 2)], done: 'Twelve. Number seven looks like Pinchas the dresser.' }),
        at('bake', 'gadol-oven', 'Bake them a little', 'Bake them', 'gadol-bake', 'gadol-oven', { src: [maaseh(13, 3)], done: 'Only a little. They are not finished yet.' }),
        at('fry', 'gadol-pan', 'Fry them on the machavas with the rest of their oil', 'Fry them', 'gadol-fry', 'gadol-pan', { hold: 0, perform: 4, points: 15, ask: 'How long do you fry them?', choices: [{ text: 'Not too much. They should be between cooked and raw', id: null }, { text: 'Until they are hard and brown all the way through', mark: ['hard and brown all the way through'], miss: 'The Torah calls them “tufinei”, between cooked and raw, so he does not cook them very much.' }], src: [maaseh(13, 3)], done: 'They smell wonderful. Nobody eats any. All of it goes to the Mizbeach.' }),
        { id: 'halve', type: 'game', points: 30, title: 'Cut every chalah in two, by eye', at: 'gadol-flour', verb: 'Cut them', hold: 0, game: 'gadol-halves', pass: .3, effect: 'carry:breads', src: [maaseh(13, 4)], done: 'Half for the morning, and half for the evening. Each half is folded and broken.' },
        at('table', 'gadol-kevesh', 'Bring the morning half to the lower part of the ramp', 'Set them down', 'gadol-set', 'gadol-kevesh', { effect: 'carry:none', src: [temidin(3, 18), maaseh(13, 4), tamid(4, 3)], done: 'They wait here with half a kometz of levonah, until after the flour of the tamid.' }),
      ] };
  },
};
// Any avodah of the day, whenever he wishes and with no goral. These are the kohen's own missions, done in the eight garments.
const INTRO = {
  dam: 'You wish to do the zerikah of the tamid today, so you do it. You receive the blood and put it on the Mizbeach.', ash: 'You wish to clear the golden Mizbeach today. You go into the Heichal with a golden basket called a teni.', menorah: 'You wish to prepare the menorah today. When a lamp has gone out, you take out the old wick and oil, wipe it, and put in a new wick and half a log of oil. A lamp that still burns you only put right. You do five lamps, go out, and come back for the last two.',
  ketores: 'Another kohen offers the ketores once in his life. The Kohen Gadol offers it on any day that he wishes, and today you wish. The coals are already on the golden Mizbeach. Everyone leaves, and you are alone in the Heichal.', soles: 'You wish to offer the fine flour of the tamid today. It goes up after the limbs.', wine: 'You wish to pour the wine today. When you bend to pour, the segan waves a cloth, the cymbal sounds, and the Leviim begin the shir.' };
export const chosen = Object.keys(INTRO).map(id => ({ id: 'gadol-' + id, building: 'sheini', role: 'gadol', day: 'chol', group: 'Any avodah you wish, with no goral', name: JOBS[id].name, what: JOBS[id].title,
  make: seed => ({ ...avodah(id, seed), id: 'gadol-' + id, seed, intro: INTRO[id], introSrc: [klei(5, 12), ...JOBS[id].src], start: 'gadolStart', wear: 'gold', place(p) { common(p); } }) }));
