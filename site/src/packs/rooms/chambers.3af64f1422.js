import { bayis, tamid, middos, temidin, bias, arachin, menachos, yoma38, mumim, az52 } from './refs.js';
// What there is to do in the chambers of Beis HaMoked: the lamb for the tamid, the lechem hapanim, and the stones that were put away.
const K = p => p.levels.EK, spot = (p, x, z, r = 2) => ({ x: p.moked.x + x, z, r, y: K(p) }), aim = (p, x, y, z) => ({ x: p.moked.x + x, y: K(p) + y, z });
const go = (id, at, title, o) => ({ id, type: 'reach', points: 5, title, at, ...o }), act = (id, at, title, verb, show, target, o) => ({ id, type: 'do', points: 10, title, at, aim: target, verb, hold: 1, show, ...o });

// Before dawn: a lamb is brought out for the tamid, and checked once more by torchlight (Mishnah Tamid 3:2-4; Rambam, Temidin Umusafin 1:9).
export const telaim = {
  id: 'rooms-telaim', building: 'sheini', role: 'kohen', day: 'chol', name: 'Bring the lamb for the tamid', what: 'Go into Lishkas HaTelaim before dawn, and check by torchlight',
  make(seed = 1) {
    return { id: 'rooms-telaim', seed, title: 'Bring the lamb for the tamid', finished: 'The lamb is at the ring', again: 'Another morning', next: { job: 'shechitah', text: 'Next: slaughter the morning tamid' }, start: 'rooms-hall', hour: -.5, crowd: .5, sheep: 'away', introSrc: [tamid(3, 2), tamid(3, 3)],
      intro: 'It is almost light. The goral for the avodah is over, and a kohen stands up on a high place and looks at the sky. You are in the Beis Hamoked. The lambs for the tamid wait in the chamber in its corner.',
      place(p) {
        Object.assign(p.spots, { 'rooms-hall': { x: p.moked.x - 4.4, z: -9, y: K(p), yaw: Math.PI / 2 }, 'rooms-hear': spot(p, -2, -8.6, 7), 'rooms-pen': spot(p, -15, -10.8, 2.2), 'rooms-memuneh': spot(p, 2.6, -9.4), 'rooms-light': spot(p, -21.4, -12.3), 'rooms-winner': { x: p.spots.tamidLamb.x + 3.6, z: p.spots.tamidLamb.z + 1.2, y: p.spots.tamidLamb.y } });
        Object.assign(p.aims, { 'rooms-memuneh': aim(p, 2.6, 3, -9.4), 'rooms-lamb': aim(p, -17, 1.4, -11.9) });
        p.routes.ring = [{ x: p.moked.x - 10, z: -9.4, near: 1.4 }, { x: p.moked.x, z: -6.4, near: 1.6 }, { x: p.moked.x, z: 2, near: 2, door: true }];
      },
      helpers: [{ id: 'memuneh', kind: 'kohen', at: 'rooms-memuneh', face: 180, name: 'The memuneh' }, { id: 'torch', kind: 'kohen', at: 'rooms-light', face: -20, name: 'A Kohen with a torch' }, { id: 'winner', kind: 'kohen', at: 'rooms-winner', face: 180, name: 'The Kohen who won the shechitah' }],
      steps: [
        { id: 'call', type: 'watch', quiet: true, points: 5, seconds: 8, title: 'Listen for the call', at: 'rooms-hear', aim: 'rooms-memuneh', effect0: 'rooms-dawn', effect: 'rooms-lamb:1', src: [tamid(3, 2), tamid(3, 3)], during: 'The one who looks out calls: “The whole east is bright!” They ask him: “As far as Chevron?” He says: “Yes!”', done: '“Go out and bring a lamb from Lishkas HaTelaim.”' },
        go('pen', 'rooms-pen', 'Go into Lishkas HaTelaim', { src: [middos(1, 6), arachin(2, 5), temidin(1, 9)], done: 'At least six lambs are always ready here. Each was checked four days before its day.' }),
        act('first', 'rooms-pen', 'Look the lamb over by the light of the torch', 'Check the lamb', 'check', 'rooms-lamb', { points: 20, hold: 0, perform: 12.5, ask: 'It was already checked last night. Do you check it again?', choices: [{ text: 'Yes, all of it, from its eyes to its tail', id: null }, { text: 'No. It was fine yesterday', mark: ['It was fine yesterday'], miss: 'The Kohen with the torch looks at you. “I got up for this.” Even when it was checked in the evening, they check it again by the light of torches.' }], effect: 'rooms-lamb:2', src: [tamid(3, 4), temidin(1, 9), bias(7, 3), mumim(1, 10)], done: 'There is a small split in the cartilage of its ear, and that is a mum. It is redeemed, and a korban is bought with the money. They bring you another lamb.' }),
        act('again', 'rooms-pen', 'Look over the second lamb', 'Check the lamb', 'check', 'rooms-lamb', { points: 15, src: [tamid(3, 4), temidin(1, 9)], done: 'It has no mum. This is the one.' }),
        act('lead', 'rooms-pen', 'Take it with you', 'Lead it out', 'rooms-lead', 'rooms-lamb', { points: 5, effect: 'rooms-follow', src: [tamid(3, 5)], done: 'It comes along. Walk, and it follows you.' }),
        { id: 'ring', type: 'reach', points: 20, title: 'Lead it through the small door, to the rings north of the Mizbeach', at: 'tamidRing', effect: 'rooms-there', src: [tamid(3, 5), temidin(1, 11)], done: 'The Kohen who won the shechitah is waiting here. In the morning it is done in the northwest, at the second ring.' },
      ] };
  },
};

// The day before Shabbos: the bread is shaped outside and baked inside, two at a time (Mishnah Menachos 11:1-2; Rambam, Temidin Umusafin 5:6-10).
export const lechem = {
  id: 'rooms-lechem', building: 'sheini', role: 'kohen', day: 'chol', name: 'Help bake the lechem hapanim', what: 'Friday with Beis Garmu, who don’t like it when you look',
  make(seed = 1) {
    return { id: 'rooms-lechem', seed, title: 'Help bake the lechem hapanim', finished: 'All twelve are ready for Shabbos', again: 'Another Friday', start: 'rooms-hall', hour: 3, crowd: .5, sheep: 'away', introSrc: [middos(1, 6), temidin(5, 7), temidin(5, 10)],
      intro: 'It is Friday. Twelve loaves have to be ready for the golden Shulchan before Shabbos, because baking them does not push off Shabbos. The family of Garmu bakes them in the chamber in the corner. Ten are done. They let you carry the last two.',
      place(p) {
        const X = p.moked.x, B = (...q) => p.box(q[0], X + q[1], X + q[2], K(p) + q[3], K(p) + q[4], q[5], q[6], q[7]); B('cedar', 8, 9.4, 1.6, 1.8, -19, -15.7, { solid: 1 }); for (const x of [8.1, 9.05]) for (const z of [-18.9, -16.05]) B('cedar', x, x + .25, 0, 1.6, z, z + .25);
        Object.assign(p.spots, { 'rooms-hall': { x: X + 1, z: -8.6, y: K(p), yaw: -Math.PI / 2 - .5 }, 'rooms-d0': spot(p, 6.7, -16.6, 1.8), 'rooms-d1': spot(p, 6.7, -18.1, 1.8), 'rooms-t0': spot(p, 16.5, -11.2, 1.6), 'rooms-t1': spot(p, 18.4, -11.2, 1.6), 'rooms-see': spot(p, 16.8, -11.4, 2.6), 'rooms-shelf': spot(p, 14.4, -7.6, 1.5), 'rooms-lunch': spot(p, 6.4, -16.4, 2.2), 'rooms-kneader': spot(p, 10.6, -17.3), 'rooms-garmu': spot(p, 20.4, -8.3) });
        Object.assign(p.aims, { 'rooms-d0': aim(p, 8.7, 1.8, -16.6), 'rooms-d1': aim(p, 8.7, 1.8, -18.1), 'rooms-t0': aim(p, 16.5, 1.8, -9), 'rooms-t1': aim(p, 18.4, 1.8, -9), 'rooms-oven': aim(p, 20.5, 1.1, -7), 'rooms-shelf': aim(p, 13.8, 2.35, -5.55), 'rooms-lunch': aim(p, 4, 3, -18.2) });
        const way = [{ x: X + 9.8, z: -9.4, near: 1.3 }, { x: X + 13.4, z: -9.6, near: 1.3 }]; Object.assign(p.routes, { set: way, pair: way, second: [...way].reverse(), lunch: [...way].reverse() });
      },
      helpers: [{ id: 'kneader', kind: 'man', at: 'rooms-kneader', face: 180, name: 'One of those who knead' }, { id: 'garmu', kind: 'kohen', at: 'rooms-garmu', face: 90, name: 'The baker of Beis Garmu' }],
      steps: [
        act('dough', 'rooms-d0', 'Take the first dough, on the side that is not holy', 'Take it', 'rooms-take', 'rooms-d0', { effect: 'carry:rooms-dough', src: [menachos(11, 1), menachos(11, 2), temidin(5, 7), temidin(5, 8)], done: 'They knead and shape each one by itself, outside. It lies in a golden mold, so that it keeps its shape.' }),
        act('set', 'rooms-t0', 'Bring it over the line, to the table by the oven', 'Set it down', 'rooms-set', 'rooms-t0', { effect: 'carry:none', src: [menachos(11, 2), temidin(5, 7), middos(1, 6)], done: 'From the line on, the hall is holy. Kneading and shaping are done outside, and baking inside.' }),
        act('second', 'rooms-d1', 'One is on the table. Bring the other one', 'Take it', 'rooms-take', 'rooms-d1', { points: 5, effect: 'carry:rooms-dough', src: [menachos(11, 1), temidin(5, 7)], done: 'Each one is made of two esronim of fine flour, sifted eleven times.' }),
        act('pair', 'rooms-t1', 'Set it down beside the first', 'Set it down', 'rooms-set', 'rooms-t1', { points: 15, hold: 0, perform: 2.8, ask: 'How many do they put into the oven together?', choices: [{ text: 'Two', id: null }, { text: 'One, and then the other', mark: ['One, and then the other'], miss: 'The kneading is one by one, and the baking is two by two. The baker says that everybody mixes this up, and then he looks sorry that he told you anything.' }, { text: 'As many as fit', mark: ['As many as fit'], miss: 'The baker puts his hand on the door of the oven, just in case. They bake them two at a time.' }], effect: 'carry:none', src: [menachos(11, 1), temidin(5, 7)], done: 'The baker takes over from here.' }),
        { id: 'bake', type: 'watch', points: 5, title: 'Stand back, and let him work', at: 'rooms-see', aim: 'rooms-oven', show: 'rooms-bake', src: [yoma38, temidin(5, 8)], during: 'He moves the dough into a second golden mold, for the oven.', done: 'Now the hard part. Others knew how to bake it like Beis Garmu, but nobody else knew how to take it out.' },
        act('peek', 'rooms-see', 'He is about to take them out', 'Wait for him', 'rooms-turn', 'rooms-oven', { points: 15, hold: 0, perform: 4.6, ask: 'He looks at you. He is waiting for something.', choices: [{ text: 'Turn around and look at the wall', id: null }, { text: 'Lean in, to see how he does it', mark: ['Lean in'], miss: 'He leans the same way. You lean the other way, and so does he. This can go on until Shabbos. The family does not teach it to anybody.' }], src: [yoma38, menachos(11, 1)], done: 'You hear something slide. When you turn back, both loaves are on the table, each in a third golden mold, so that they don’t break.' }),
        act('loaf', 'rooms-t0', 'Take a loaf', 'Take it', 'rooms-take', 'rooms-t0', { points: 5, effect: 'carry:rooms-loaf', src: [temidin(5, 9), menachos(11, 4)], done: 'It is ten tefachim long and five wide, with both ends folded up.' }),
        act('shelf', 'rooms-shelf', 'Put it on the shelf with the others', 'Set it down', 'rooms-shelve', 'rooms-shelf', { effect: 'rooms-done', src: [temidin(5, 10)], done: 'He puts the last one next to it. Twelve. Tomorrow four kohanim bring in the bread and the levonah, and four go in before them to take out last week’s.' }),
        act('lunch', 'rooms-lunch', 'The baker went back over the line to eat. His own bread is dark and coarse', 'Ask him about it', null, 'rooms-lunch', { hold: 0, ask: 'What do you ask him?', effect: 'rooms-lunch', choices: [{ text: '“You bake the finest bread there is, and this is your lunch?”', id: null }, { text: '“So, how do you take it out of the oven?”', mark: ['how do you take it out'], miss: 'He chews for a long time. “With my hands,” he says.' }], src: [yoma38], done: 'Fine bread was never found in the hands of their children, so that nobody could say that they live from the lechem hapanim. The Chachamim praised them for that.' }),
      ] };
  },
};

// A visitor sees the stones of the old Mizbeach (Mishnah Middos 1:6; Avodah Zarah 52b).
export const stones = {
  id: 'rooms-stones', building: 'sheini', role: 'yisrael', day: 'chol', name: 'The stones in the corner', what: 'A short visit to the Beis Hamoked, and a question from the days of the Chashmonaim',
  make(seed = 1) {
    return { id: 'rooms-stones', seed, title: 'The stones in the corner', finished: 'Now you know why they are still here', again: 'Visit again', start: 'moked-start', hour: 3, crowd: .5, sheep: 'away', introSrc: [middos(1, 6), bayis(5, 10)],
      intro: 'An old kohen has invited you to the Beis Hamoked, on the north side of the Azarah. Half of the hall is not holy, and a visitor may stand there. He says that he has a pile of stones to show you, and that it is more interesting than it sounds.',
      place(p) { Object.assign(p.spots, { 'rooms-elder': spot(p, 4.2, -15.4), 'rooms-meet': spot(p, 6.4, -17, 2.4), 'rooms-stones': spot(p, 16.4, -17.4, 2), 'rooms-elder2': spot(p, 14.4, -15) }); Object.assign(p.aims, { 'rooms-elder': aim(p, 4.2, 3, -15.4), 'rooms-stones': aim(p, 19.4, 1.4, -20.6) }); p.routes.look = [{ x: p.moked.x + 9.8, z: -16.6, near: 1.3 }]; },
      helpers: [{ id: 'elder', kind: 'kohen', look: 7, at: 'rooms-elder', face: 90, name: 'An old kohen' }],
      steps: [
        go('come', 'moked-in', 'Go up the steps into the Beis Hamoked', { src: [middos(1, 8), bayis(5, 9)], done: 'It is warm in here. The big fire is for the kohanim, who walk barefoot on the marble.' }),
        { id: 'meet', type: 'do', points: 10, title: 'Say shalom to the old kohen by the fire', at: 'rooms-meet', aim: 'rooms-elder', verb: 'Say shalom', hold: .8, show: 'rooms-greet', effect: 'rooms-elder', talk: { who: 'The old kohen', text: '“Shalom! You came for the stones. Everybody else comes for the fire. Stay on this side of the pattern in the floor. The other side has the holiness of the Azarah. Come.”' }, src: [middos(1, 6), bayis(5, 10)], done: 'He walks ahead of you to the chamber in the northeast corner.' },
        act('look', 'rooms-stones', 'Look at the stones', 'Look closely', 'rooms-look', 'rooms-stones', { src: [middos(1, 6), az52], done: 'These were the stones of the Mizbeach. The kings of Greece used it for avodah zarah, and the Chashmonaim did not put them back.' }),
        act('what', 'rooms-stones', 'He has a question for you', 'Listen', null, 'rooms-stones', { points: 25, hold: 0, ask: '“You are the Chashmonaim. You have a pile of stones that you can’t use. What do you do with them?”', choices: [
          { text: 'Put them away, in a room of their own', id: null }, { text: 'Break them up, and use the pieces', mark: ['Break them up'], miss: '“They thought of that. But the Torah wants whole stones for the Mizbeach.”' }, { text: 'Cut a layer off each one, and it is like new', mark: ['Cut a layer off'], miss: '“With what? The Torah says not to lift iron over them.”' }, { text: 'Let somebody build a nice house with them', mark: ['a nice house'], miss: '“These stones served in the Mikdash. It is not proper for a plain person to use them for himself.” He looks at you a little longer. “How big a house?”' }], src: [az52, middos(1, 6)], done: '“Nobody could use them, and nobody could throw them out. So they got the best corner in the building, and I got a story to tell.”' }),
        go('out', 'moked-in', 'Go back to the door', { src: [middos(1, 7)], done: '“Come again,” he says. “The stones will be here.”' }),
      ] };
  },
};
const h = (w, id) => w.helper(id);
export const more = {
  'rooms-dawn'(w) { w.wait(5.6).then(() => h(w, 'memuneh')?.say('Go out and bring a lamb from Lishkas HaTelaim!')); },
  // The lamb that is checked stands in the open part of the chamber. The second one is brought out of the pen while the first is led away.
  'rooms-lamb'(w, n) { const put = () => { w.beastAt = { x: w.plan.moked.x - 17, y: w.plan.levels.EK, z: -11.9, turn: n === '2' ? 176 : 180 }; }; put(); if (n === '2') { document.body.classList.add('hush'); w.wait(.7).then(() => document.body.classList.remove('hush')); } },
  'rooms-follow'(w) { w.beastAt = 'follow'; },
  'rooms-there'(w) { w.beastAt = 'tamid'; h(w, 'winner')?.faceTo(w.me); },
  'rooms-done'(w) { const X = w.plan.moked.x; w.carry = ''; h(w, 'garmu')?.go([[X + 18, -11.4], [X + 13.6, -9.6], [X + 9.8, -9.4], [X + 9.4, -14], [X + 5.6, -14.6], [X + 4, -18.2]], 6).then(() => h(w, 'garmu')?.face(-30)); },
  'rooms-lunch'(w) { h(w, 'garmu')?.say('It is very good with olives.'); },
  'rooms-elder'(w) { const X = w.plan.moked.x; h(w, 'elder')?.go([[X + 9, -16.6], [X + 14.4, -16.4], [X + 14.6, -18.8]], 4.4).then(() => h(w, 'elder')?.face(20)); },
};
