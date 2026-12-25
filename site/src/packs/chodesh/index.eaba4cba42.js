// Rosh Chodesh in Bayis Sheini: the witnesses of the new moon in Beis Yaazek, and the musaf. After the Rambam, Kiddush Hachodesh 2 and Temidin Umusafin 6, 7 and 9. What is a guess stands in NOTES.md.
import { R, M, act, go, watch, wash, day, look, T, V, std, mesh, trumpets, ease } from '../days/kit.js';
import { kh, rh, gem, man, talk as say, seat, chat, table, bench, herd, blower, hush, gesture } from '../days/more.js';
const YARD = { x0: 17, x1: 58, z0: 406, z1: 449, door: 431 }, JZ = 426, MOON = { x: -420, y: 118, far: 380 }, PI = Math.PI;
const see = (id, at, title, show, aim, o) => ({ id, type: 'watch', quiet: true, points: 5, title, at, show, aim, ...o });
const talk = (...a) => say(act, ...a);

// ---- where things stand
function yaazek(p, side) {
  const { x0, x1, z0, z1, door } = YARD, h = 9, wall = (a, b, c, d) => { p.box('stone', a, b, 0, h, c, d, { solid: 1 }); p.box('lime', a - .25, b + .25, h - .5, h, c - .25, d + .25); };
  wall(x0, x1, z0, z0 + 1); wall(x0, x1, z1 - 1, z1); wall(x1 - 1, x1, z0, z1); wall(x0, x0 + 1, z0, door - 3.5); wall(x0, x0 + 1, door + 3.5, z1); p.box('stone', x0, x0 + 1, 7, h, door - 3.5, door + 3.5, { solid: 1 }); for (const s of [-1, 1]) p.box('lime', x0 - .3, x0 + 1.3, 0, 7, door + s * 3.5 - .35, door + s * 3.5 + .35);
  Object.assign(p.spots, { 'chodesh-start': { x: -62, z: 436, yaw: PI / 2 }, 'chodesh-west': { x: -66, z: 436, r: 2.4 }, 'chodesh-friend': { x: -56, z: 439.4, r: 1.9 }, 'chodesh-friendAt': { x: -53.4, z: 439.4 }, 'chodesh-money': { x: -26, z: 433, r: 2 }, 'chodesh-moneyAt': { x: -23.4, z: 433 }, 'chodesh-yard': { x: x0 + 6, z: door, r: 3 }, 'chodesh-food': { x: 29, z: 437.4, r: 2 }, 'chodesh-foodAt': { x: 29, z: 440 }, 'chodesh-judge': { x: 47.4, z: JZ, r: 1.7 }, 'chodesh-judgeAt': { x: 52.4, z: JZ }, 'chodesh-crowd': { x: 39, z: 428, r: 2.4 }, 'chodesh-har': { x: 10, z: 366, r: 6, y: 0 } });
  Object.assign(p.aims, { 'chodesh-friendAt': { x: -53.4, y: 0, z: 439.4 }, 'chodesh-moneyAt': { x: -23.4, y: 0, z: 433 }, 'chodesh-foodAt': { x: 29, y: 0, z: 440 }, 'chodesh-judgeAt': { x: 52.4, y: 0, z: JZ }, 'chodesh-moon': { x: MOON.x, y: MOON.y, z: 436 + (side === 'north' ? -84 : 84) }, 'chodesh-mikdash': { x: -25, y: 40, z: 60 }, 'chodesh-table': { x: 50, y: 1.6, z: JZ } });
  p.zones.unshift({ id: 'out', name: 'Beis Yaazek', x0, x1, z0, z1, src: ['chodesh-yaazek'] });
  Object.assign(p.routes, { food: [], ask: [], har: [{ x: YARD.x0 - 4, z: door, near: 3 }] });
}
// A thin new moon. Its lit side looks down to where the sun is, and its hollow side away from it.
function crescent(r = 15) {
  const s = new T.Shape(); s.absarc(0, 0, r, -PI / 2, PI / 2, false); s.absellipse(0, 0, r * .72, r, PI / 2, -PI / 2, true); const g = new T.Group(), q = new T.Mesh(new T.ShapeGeometry(s, 40), new T.MeshBasicMaterial({ color: new T.Color('#fff7dc').multiplyScalar(1.7), fog: false, side: T.DoubleSide, transparent: true })); g.add(q); q.renderOrder = 3; return g;
}
function witnesses(w, c, side) {
  const moon = crescent(), a = w.plan.aims['chodesh-moon'], dir = side === 'north' ? 1 : -1; moon.children[0].rotation.z = -PI / 2 - dir * .7; c.thing(moon, a.x, a.y, a.z, PI / 2); let morning = false, set = false;
  // The three of beis din, behind their table, and the pairs who came: they eat, and they wait.
  bench(c, 53.3, 0, JZ, .9, 11); table(c, 50, 0, JZ, 1.6, 9); const judges = [31, 44, 18].map((n, i) => chat(c, seat(c.add('man', n, 53.1, JZ + (i - 1) * 3, PI, 0)), 9, ['think', 'nod', 'folded', 'explain'])); const scroll = c.thing(mesh(new T.BoxGeometry(.7, .05, 1.2), std('#efe2c2', { roughness: 1 })), 50, 1.55, JZ + 1.8); scroll.rotation.y = .2;
  for (const [x, z] of [[29, 442], [44, 443], [29, 413], [43, 412]]) { table(c, x, 0, z, 9); for (const s of [-1, 1]) bench(c, x, 0, z + s * 1.9, 8.4); feast(c, x, z); }
  const eat = [[26.4, 443.9, 0], [31.4, 443.9, 0], [41.6, 444.9, 0], [46, 444.9, 0], [44, 441.1, 1], [26.4, 414.9, 0], [31.2, 414.9, 0], [28.6, 411.1, 1], [40.6, 413.9, 0], [45.4, 410.1, 1], [41.4, 410.1, 1]].map(([x, z, south], i) => chat(c, seat(c.add('man', 60 + i * 3, x, z, south ? -PI / 2 : PI / 2, 0)), 5, ['talk', 'laugh', 'nod', 'show']));
  const line = [0, 1, 2, 3, 4, 5].map(i => chat(c, c.add('man', 100 + i, 24 + Math.floor(i / 2) * 3.4, 421.4 + (i % 2) * 2.2, -.1, 0), 8)); const mate = c.add('man', 26, 41.4, 420.4, -.6, 0); mate.g.visible = false;
  const blow = [0, 1].map(i => blower(c.add('kohen', 40 + i, 6 + i * 8, 357, -PI / 2, 0)));
  return { run: {
      morning() { hush(c, () => { morning = true; w.hour = 1.2; moon.visible = false; mate.g.visible = true; }); }, mate() { mate.go([[46.4, JZ + .4, 0, 0]], 4); }, mekudash() { if (c.jump) return; setTimeout(() => { w.sound.fx('cheer'); for (const f of [...eat, ...line, mate]) gesture(f.g, 'cheer'); }, 1600); },
      toot() { if (c.jump) return; blow.forEach(f => f.toot(5)); trumpets(w); } },
    tick() { if (morning && !set) for (const id of ['friend', 'money']) { const h = w.helper(id); if (h) { h.g.visible = false; h.hide?.(); set = true; } } } };
}
function feast(c, x, z) { const clay = std('#b06a40'), bread = std('#c98f4a', { roughness: .95 }); for (let i = 0; i < 7; i++) { const u = x - 3.6 + i * 1.2, q = i % 2 ? mesh(new T.CylinderGeometry(.34, .22, .2, 16), clay, 0, .1, 0) : mesh(new T.SphereGeometry(.34, 14, 9).scale(1, .42, 1), bread, 0, .1, 0); c.thing(q, u, 1.5, z + (i % 3 - 1) * .3); if (i % 2) for (let j = 0; j < 5; j++) c.thing(mesh(new T.SphereGeometry(.09, 8, 6), std(['#5a6334', '#5d3a5e', '#6b3a1c'][i % 3])), u + Math.cos(j * 1.3) * .14, 1.72 + (j === 4 ? .08 : 0), z + (i % 3 - 1) * .3 + Math.sin(j * 1.3) * .14); } }

const moon = r => {
  const side = r() < .5 ? 'north' : 'south', other = side === 'north' ? 'south' : 'north', hand = side === 'north' ? 'right' : 'left', off = side === 'north' ? 'left' : 'right';
  return {
    title: 'Tell beis din that you saw the new moon', finished: 'Because of the two of you, today is Rosh Chodesh', start: 'chodesh-start', hour: 12.12, place: p => yaazek(p, side), stage: (w, c) => witnesses(w, c, side), crowd: ({ x, z }) => !(z > 398 && x > -75), introSrc: [kh(2, 7), kh(2, 8), rh(2, 5)],
    intro: 'The twenty-ninth day of the month is over. The sun has just gone down, and you are on the road with your friend, just outside Yerushalayim. If two people see the new moon tonight, and tell beis din tomorrow, then tomorrow is Rosh Chodesh.',
    helpers: [man('friend', 'chodesh-friendAt', 'Your friend', 180, { look: 26 }), man('money', 'chodesh-moneyAt', 'A man with a heavy pouch', 180, { look: 58 }), man('cook', 'chodesh-foodAt', 'The man in charge of the meal', 90, { look: 71 })],
    steps: [
      see('see', 'chodesh-west', 'Look to the west. Remember what you see', 'chodesh-moon', 'chodesh-moon', { points: 15, src: [rh(2, 6), kh(2, 4)], during: 'There it is!', done: `Thin as a thread, to the ${hand} of the place where the sun went down. You blink, and it is still there.` }),
      talk('both', 'chodesh-friend', 'Your friend saw it too', 'friend', { points: 10, src: [kh(2, 1), kh(2, 8)], ask: '“Beis din surely know when the new month is. They work it out! Why should we go?”', choices: [{ text: '“They need two witnesses. Come, we’ll tell them.”', id: null }, { text: '“You’re right. They’ll manage without us.”', mark: ['manage without us'], miss: 'Beis din do work out where the moon will be. But the month begins only when witnesses come, and beis din say “Mekudash”.' }], done: '“Both of us?” “Both of us. One witness is not enough.”' }),
      talk('money', 'chodesh-money', 'Somebody is waiting beside the road', 'money', { points: 15, src: [kh(2, 2), gem('Rosh Hashanah', 'Rosh_Hashanah', '22b')], ask: '“Two hundred zuz for each of you, if you say that you saw it standing right above the Mizbeach.”', choices: [{ text: '“We’ll say only what we saw. Keep your money.”', id: null }, { text: '“For two hundred zuz it can stand wherever you like.”', mark: ['wherever you like'], miss: 'The Baitusim once hired people to say false things about the moon. Because of them, beis din ask so many questions.' }], done: 'He puts his pouch away. “You two are bad for business.”' }),
      go('yard', 'chodesh-yard', 'It is morning. Go into the big courtyard, Beis Yaazek', { points: 5, effect0: 'chodesh-morning', src: [rh(2, 5)], done: 'All the witnesses come here, and beis din ask them here. You can smell the food from the gate.' }),
      talk('food', 'chodesh-food', 'Somebody is waving a loaf at you', 'cook', { points: 10, src: [rh(2, 5), kh(2, 7)], ask: '“Sit, sit! You walked all night!”', choices: [{ text: '“Thank you! We’ll sit down and eat.”', id: null }, { text: '“No, no. We only came for the mitzvah.”', mark: ['No, no'], miss: 'These big meals were made on purpose, so that people would be used to coming. Eating is part of the plan.' }], done: 'Your friend has three helpings. He says it is for the testimony.' }),
      act('ask', 'chodesh-judge', 'They call the greater one of the two first, and that is you', 'Stand before beis din', null, 'chodesh-table', { hold: 0, perform: .4, points: 20, src: [rh(2, 6), kh(2, 4)], ask: '“Tell us how you saw the moon. Was it north of the sun, or south of it?”', choices: [{ text: `“To the ${side} of it.”`, id: null }, { text: `“To the ${other} of it.”`, mark: [other], miss: `Think again. You looked to the west, and it stood to the ${hand} of the sun. When you face west, the ${hand} is ${side}, and the ${off} is ${other}.` }], done: 'The three of them look at each other, and say nothing.' }),
      act('hollow', 'chodesh-judge', 'The second question', 'Answer them', null, 'chodesh-table', { hold: 0, perform: .4, points: 20, src: [rh(2, 6), gem('Rosh Hashanah', 'Rosh_Hashanah', '23b')], ask: '“Its hollow side, where the horns are open: did it look to the sun, or away from it?”', choices: [{ text: '“Away from the sun.”', id: null }, { text: '“Straight at the sun.”', mark: ['Straight at the sun'], miss: 'The lit side is always the one that looks to the sun. Whoever says that the hollow side did, hasn’t seen it.' }], done: '“The sun never saw the hollow side of the moon,” one of them says, and nearly smiles.' }),
      act('high', 'chodesh-judge', 'And the third', 'Answer them', null, 'chodesh-table', { hold: 0, perform: .4, points: 15, src: [rh(2, 6), kh(2, 5)], ask: '“And how high was it?”', choices: [{ text: '“To my eyes, about as high as two men.”', id: null }, { text: '“I saw it very well, in the water of a pool.”', mark: ['in the water of a pool'], miss: 'Not in the water, and not in a cloud or in the glass of a lantern. Only somebody who saw the moon itself can testify.' }], done: 'They send you out, and call your friend.' }),
      watch('mate', 'chodesh-crowd', 'Wait outside the row while they ask your friend', 9, '“As high as three men,” you hear him say.', { points: 10, effect0: 'chodesh-mate', src: [kh(2, 5)], done: 'You said two, and he said three. That is close enough, and it counts together. Three and five would not have.' }),
      act('mekudash', 'chodesh-crowd', 'Answer the head of beis din', 'Answer him', 'chodesh-mekudash', 'chodesh-table', { hold: 0, perform: 7, points: 25, effect0: 'chodesh-mekudash', src: [rh(2, 7), kh(2, 8)], ask: '“Mekudash!” he calls out. What does everybody answer?', choices: [{ text: '“Mekudash! Mekudash!”', id: null }, { text: '“Are you sure?”', mark: ['Are you sure'], miss: 'All the people answer after him, “Mekudash, mekudash!” And even if they made a mistake, it is Rosh Chodesh, because it was given to them to decide.' }], done: 'Now it is Rosh Chodesh, for all Yisrael. The other pairs are still asked the main things, so that nobody who came goes home sad.' }),
      go('har', 'chodesh-har', 'Go up to Har Habayis', { points: 10, effect: 'chodesh-toot', src: [R.klei(3, 5), R.tem(7, 1)], done: 'Trumpets! They are bringing the musaf, because of what you saw last night.' }),
    ] };
};

// ---- the musaf
function musafPlaces(p) {
  const { EK, AZ } = p.levels, top = p.spots.fireSide.y; void AZ;
  Object.assign(p.spots, { 'chodesh-top': { x: -27.4, z: 87, r: 1.6, y: top }, 'chodesh-first': { x: -46, z: 52, r: 2.4, y: EK } }); Object.assign(p.aims, { 'chodesh-top': { x: -24.6, y: top + .1, z: 87.3 }, 'chodesh-rings': { x: -38, y: EK + 1, z: 36 }, 'chodesh-people': { x: -12, y: EK, z: 80 } });
}
function musafStage(w, c) {
  const { EK, EY } = w.plan.levels, beasts = herd(w, c, [['bull', -30, 32.6, PI / 2], ['bull', -34, 32.6, PI / 2], ['ram', -38, 38, PI / 2], ...[0, 1, 2, 3].map(i => ['lamb', -28.4 - i * 3.2, 44, PI / 2]), ['goat', -44, 38, PI / 2]]), row = [0, 1].map(i => blower(c.add('kohen', 40 + i, -56 + i * 2.6, 110, PI / 2, EK)));
  for (let i = 0; i < 4; i++) c.add('kohen', 50 + i, -26 - i * 4, 49, PI / 2, EK); for (let i = 0; i < 10; i++) c.add('levi', 90 + i, -12.6, 58 + i * 2.2, 0); for (let i = 0; i < 8; i++) c.add('man', 120 + i, -7 + (i % 2) * 2.6, 60 + i * 5, PI, EY);
  return { run: { toot() { if (!c.jump) { row.forEach(f => f.toot(5)); trumpets(w); } } }, tick(dt, t) { beasts(t); } };
}
const four = [['southeast', 0], ['northeast', 1], ['northwest', 2], ['southwest', 3]];
const musaf = () => ({
  title: 'Bring the musaf of Rosh Chodesh', finished: 'Everybody can see that it is Rosh Chodesh', sheep: 'lying', hour: 2.2, place: musafPlaces, stage: musafStage, introSrc: [R.tem(7, 1), R.tem(7, 2), R.tem(6, 3)],
  intro: 'Beis din said “Mekudash” this morning, and now it is Rosh Chodesh. After the morning tamid comes the musaf: two bulls, a ram and seven lambs as olos, and a goat as a chatas. A lot of kohanim are busy with it, and you are one of them.',
  steps: [
    wash({ points: 5 }),
    act('first', 'chodesh-first', 'The bull and the goat are both ready', 'Choose', 'chodesh-herd', 'chodesh-rings', { hold: 0, perform: 5, points: 15, src: [R.tem(9, 5)], ask: 'The bull is an olah, and the goat is a chatas. Whose blood goes up first?', choices: [{ text: 'The blood of the goat', id: null }, { text: 'The blood of the bull, because it is bigger', mark: ['because it is bigger'], miss: 'The blood of a chatas comes before the blood of an olah, because the chatas brings kaparah. Size has nothing to do with it.' }], done: 'The goat first.' }),
    act('catch', 'tamidRing', 'Catch the blood of the goat', 'Catch the blood', 'fill', 'tamid', { hold: 2, rush: true, effect: 'bowl', points: 10, src: [R.tem(7, 2), M.zev(5, 3)], done: 'The blood of a chatas goes on the four corners, with a finger.' }),
    ...four.map(([name, i]) => act(`corner${i}`, `corner${i}`, i ? `Put blood on the ${name} corner` : 'Go up the ramp, turn right onto the sovev, and put blood on the southeast corner', 'Put blood on this corner', 'dab', `horn${i}`, { corner: i, hold: 1.6, points: 5, src: [M.zev(5, 3)], done: ['One.', 'Two.', 'Three.', 'All four corners.'][i] })),
    act('yesod', 'yesod', 'Pour out the rest on the southern yesod', 'Pour it out', 'yesod', 'yesod', { points: 5, hold: 1.8, effect: 'noBowl', src: [M.zev(5, 3)], done: 'Your friends did the bulls, the ram and the lambs in the meantime. Now the limbs.' }),
    act('limbs', 'limbTable', 'Take the limbs of the bull from the marble table', 'Take them', 'take', 'limbTable', { points: 5, hold: 1, effect: 'carry:portion', src: [M.shek(6, 4)], done: 'They are heavy. Many kohanim carry one bull.' }),
    act('set', 'chodesh-top', 'Bring them up, and put them down', 'Set them down', 'setDown', 'chodesh-top', { points: 25, hold: 0, perform: 3, ask: 'You are up on the Mizbeach already. Is this the place?', choices: [{ text: 'Yes, up here, where the kohanim walk between the corners', id: null }, { text: 'No. Back down, on the lower half of the ramp', mark: ['Back down'], miss: 'There the limbs wait on every other day: the tamid in the west and a musaf in the east. The limbs of Rosh Chodesh are put on top.' }, { text: 'No. Straight into the fire', mark: ['Straight into the fire'], miss: 'First they are put down and salted. And these are put down up here, where everybody can see them.' }], effect: 'carry:none', src: [R.tem(6, 3)], done: 'Up here everybody sees them, and knows: today is Rosh Chodesh.' }),
    act('up', 'chodesh-top', 'They are salted. Take them up again', 'Take the limbs', 'take', 'chodesh-top', { points: 5, hold: 1, effect: 'carry:portion', src: [R.tem(6, 3), R.tem(6, 5)], done: 'Now to the fire.' }),
    act('burn', 'fireSide', 'Put the limbs on the fire', 'Put them on the fire', 'toFire', 'fire', { points: 15, hold: 2.4, effect: 'risen', src: [R.tem(9, 5)], done: 'With blood the chatas goes first. On the fire the limbs of the olah go before the fats of the chatas, because an olah is burned completely.' }),
    act('jug', 'wineTable', 'Take the wine for the musaf', 'Take the wine', 'take', 'wineTable', { points: 5, hold: .9, effect: 'carry:jug', src: [R.tem(6, 5)], done: 'The Leviim are looking at you.' }),
    act('wine', 'wineCorner', 'Go up to the southwest corner and pour it', 'Pour the wine', 'wine', 'wine', { points: 20, hold: 3, effect0: 'chodesh-toot', effect: 'song', src: [R.klei(3, 5), R.tem(6, 10)], done: 'Trumpets, and the song of Rosh Chodesh. When it falls on Shabbos, this song pushes aside the song of Shabbos, to let everybody know what day it is.' }),
  ] });

const shows = { 'chodesh-moon': {}, 'chodesh-herd': {}, 'chodesh-mekudash': { run(a) { a.at(.42, 'x', () => a.sound.fx('cheer')); } } };
const scenes = {
  'chodesh-moon': { len: 10, pose: () => null, shots: [[0, [-3.4, 3.5, 1.4], [6, 4.4, 0], { to: [-2.6, 3.4, 1], free: 1 }], [.34, [.4, 3.2, 0], [90, 24, 0], { to: [.8, 3.2, 0], free: 1 }]], beats: [[.04, 'The sun has gone down'], [.36, 'There, above the hills!'], [.66, 'Look which side of the sun it is on, and remember']] },
  'chodesh-herd': look([16, 9, 17], [11, 6.5, 13], 5, { beats: [[.05, 'Two bulls, a ram and seven lambs. And one goat']] }),
  'chodesh-mekudash': { len: 7, pose: () => null, shots: [[0, [-4, 4.4, 5], [8, 2.2, -1], { to: [-3, 4, 4], free: 1 }], [.42, [-9, 8, 8], [6, 1, 0], { to: [-12, 10, 9], free: 1 }]], beats: [[.04, '“Mekudash!”'], [.4, '“Mekudash! Mekudash!”']], hands: (a, c, k) => ({ R: a.B(.6, 3.6 + .2 * Math.sin(a.t * 9), .5), L: a.B(.6, 3.5 + .2 * Math.sin(a.t * 9 + 1), -.5), k: ease((k - .42) / .06) * ease((.95 - k) / .06) }) },
};
export default day('chodesh', { sources: { 'chodesh-yaazek': { ref: 'Mishnah Rosh Hashanah 2:5; Rambam, Kiddush Hachodesh 2:7', status: 'read', say: 'There was a big courtyard in Yerushalayim that was called Beis Yaazek. All the witnesses of the new moon came there, and beis din asked them there. Big meals were made for them, so that they would be used to coming. Where in the city it stood is a guess.' } }, shows, scenes, stageEffects: ['morning', 'mate', 'mekudash', 'toot'],
  days: [{ id: 'chodesh', name: 'Rosh Chodesh', ready: true, hour: 2 }],
  missions: [
    { id: 'chodesh-witness', role: 'yisrael', name: 'Tell beis din that you saw the new moon', what: 'A thin moon, a man with a pouch, and three questions', make: moon },
    { id: 'chodesh-musaf', role: 'kohen', name: 'Bring the musaf', what: 'A goat, two bulls, and limbs that everybody can see', make: musaf },
  ] });
