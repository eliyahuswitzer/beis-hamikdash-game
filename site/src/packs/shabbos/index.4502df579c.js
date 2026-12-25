// Shabbos in Bayis Sheini: changing the lechem hapanim, and the musaf. The order follows the Rambam, Temidin Umusafin 4:9-14, 5:1-5 and 6:3-11.
import { R, M, G, act, go, wash, bowOut, SALT, ease, on, T, V, std, metal, lathe, mesh, lift, toss, heave, FIRESIDE, day } from '../days/kit.js';
const TABLE = { x: -121, z: 60.5 }, MID = 67.5;
const swap = { k: 0, on: false }; // how far the loaves have moved while they are changed

// One loaf: a sheet of bread with its two sides folded up, with round edges and a crust that is not even.
let loaf = null; export const bread = () => { if (loaf) return loaf; const s = new T.Shape(), W = .47, H = .27, t = .075, r = .05; s.moveTo(-W + r, 0); s.lineTo(W - r, 0); s.quadraticCurveTo(W, 0, W, r); s.lineTo(W - .01, H - .03); s.quadraticCurveTo(W - .03, H + .01, W - t, H - .03); s.lineTo(W - t - .02, t + .05); s.quadraticCurveTo(W - t - .03, t, W - t - .09, t); s.lineTo(-W + t + .09, t); s.quadraticCurveTo(-W + t + .03, t, -W + t + .02, t + .05); s.lineTo(-W + t, H - .03); s.quadraticCurveTo(-W + .03, H + .01, -W + .01, H - .03); s.lineTo(-W, r); s.quadraticCurveTo(-W, 0, -W + r, 0);
  const g = new T.ExtrudeGeometry(s, { depth: .74, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 3, steps: 10, curveSegments: 6 }).translate(0, .02, -.37).rotateY(Math.PI / 2), c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), R = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); }; q.fillStyle = '#dcae6c'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const x = R(i) * 256, y = R(i + 999) * 256, k = 2 + R(i + 77) ** 3 * 26, dark = R(i + 5) < .6; q.fillStyle = dark ? `rgba(126,72,28,${.03 + R(i + 3) * .06})` : `rgba(240,205,140,${.05 + R(i + 4) * .12})`; for (const a of [0, -256, 256]) for (const b of [0, -256, 256]) { q.beginPath(); q.arc(x + a, y + b, k, 0, 7); q.fill(); } }
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(1.4, 1.4); g.userData.keep = true; return loaf = { g, m: [0, 1, 2].map(i => std(['#ffffff', '#f3dfc4', '#fff0da'][i], { map: m, roughness: .9, bumpMap: m, bumpScale: 1.4 })) }; };
const seder = () => { const g = new T.Group(), b = bread(); for (let i = 0; i < 6; i++) { const q = mesh(b.g, b.m[i % 3], Math.sin(i * 2.1) * .012, .02 + i * .3, Math.cos(i * 1.7) * .01); q.rotation.y = Math.sin(i * 3.3) * .025 + (i % 2) * Math.PI; q.receiveShadow = true; g.add(q); } return g; }; // six loaves, one above the other
const bazach = () => { const g = new T.Group(), q = mesh(new T.SphereGeometry(.14, 14, 8, 0, 7, 0, 1.4), std('#f2ead6', { roughness: 1 }), 0, .1, 0); g.add(lathe([[0, 0], [.13, 0], [.19, .22], [.15, .22], [.11, .05], [0, .05]], metal()), q); return g; };
const levonah = () => mesh(new T.SphereGeometry(.13, 10, 7), std('#f2ead6', { roughness: 1 })), small = o => { o.scale.setScalar(.62); return o; }; // a bazach stands on the table beside each stack
const hidden = { bazach: null }, takeBazach = lift('bazach', () => { if (hidden.bazach) hidden.bazach.visible = false; });

function places(p) {
  const { UL, EK, AZ } = p.levels, hearth = p.spots.fireSide.y - EK, up = 1.72;
  Object.assign(p.spots, { ulamMarble: { x: -87.2, z: MID + 10, r: 2.2, y: UL }, ulamGold: { x: -87.2, z: MID - 10, r: 2.2, y: UL }, tableNorth: { x: TABLE.x + .5, z: 58.9, r: 1.3, y: UL }, rampEast: { x: -33.6, z: AZ + 52, r: 2.4 }, share: { x: -66.8, z: 22, r: 1.6, y: EK }, sharePal: { x: -63.4, z: 22, y: EK }, mishmar: { x: -21.3, z: 118, r: 1.8, y: EK }, mishmarPal: { x: -17.9, z: 118, y: EK } });
  Object.assign(p.aims, { ulamMarble: { x: -89.4, y: UL + up, z: MID + 10 }, ulamGold: { x: -89.4, y: UL + up, z: MID - 10 }, shulchan: { x: TABLE.x + .5, y: UL + 1.5, z: TABLE.z, close: 5 }, rampEast: { x: -32.2, y: EK + hearth * 11 / 32, z: AZ + 51, close: 6 }, sharePal: { x: -63.4, y: EK, z: 22 }, mishmarPal: { x: -17.9, y: EK, z: 118 } });
  for (const [m, z] of [['marble', MID + 10], ['gold', MID - 10]]) { p.box(m, -90.4, -88.4, UL + 1.45, UL + 1.7, z - 1.7, z + 1.7, { solid: 1 }); for (const a of [-90.2, -88.8]) for (const d of [-1.5, 1.3]) p.box(m, a, a + .2, UL, UL + 1.45, z + d, z + d + .2); } // the two tables of the Ulam
  p.extras = p.extras.filter(e => e.k !== 'shulchan'); // the Shulchan is drawn below, because its loaves move
}

const shows = {
  // One side pulls while the other side puts down, so the Shulchan is never without bread.
  'shabbos-lechem': { run(a, c) { swap.on = true; swap.k = ease((c.k - .3) / .4); if (c.k < .99) a.hold('seder', V(TABLE.x + .5, c.aim.y + .06 * Math.sin(swap.k * Math.PI), TABLE.z - 1.15 * (1 - swap.k)), { size: 1 / a.s, turn: 0 }); } },
  'shabbos-bazach': takeBazach.show, 'shabbos-levonah': { ...toss('bazach', levonah), limbs: heave },
};
const scenes = {
  'shabbos-lechem': { len: 6.5, shots: [[0, [-.2, 3.3, 3.6], [1.5, 1.7, -.2], { to: [0, 3, 3.1], free: 1 }], [.3, [-.4, 4.3, 1.9], [1.7, 1.5, -.3], { to: [-.2, 4, 1.6], free: 1 }], [.76, [1.5, 3, 4.4], [1.6, 1.9, -.4], { free: 1 }]], beats: [[.3, 'They pull, and you put down'], [.62, 'His tefach inside your tefach']],
    hands: (a, c, k) => { const z = TABLE.z - 1.15 * (1 - ease((k - .3) / .4)) - .5, y = c.aim.y + .1; return { L: V(TABLE.x + .85, y, z), R: V(TABLE.x + .15, y, z), k: on(k, .02, .86, .08) }; } },
  'shabbos-bazach': takeBazach.scene, 'shabbos-levonah': FIRESIDE,
};
const cues = { 'shabbos-lechem': [[.32, 'scrape'], [.7, 'setdown']], 'shabbos-bazach': [[.4, 'setdown']], 'shabbos-levonah': [[.78, 'swish'], [.88, 'flare'], [.93, 'sizzle']] };

// The Shulchan with its loaves, and the seven kohanim who change them together with the player.
function shulchan(w, c) {
  const { UL } = w.plan.levels, gold = w.mats.gold, g = new T.Group(); swap.k = 0; swap.on = false; hidden.bazach = null;
  const box = (a, h, d, x, y, z) => g.add(mesh(new T.BoxGeometry(a, h, d), gold, x, y, z)); box(2, .14, 1, 0, 1.43, 0); for (const a of [-.9, .9]) for (const b of [-.4, .4]) box(.12, 1.36, .12, a, .68, b); for (const z of [-.5, .5]) box(2.1, .16, .06, 0, 1.2, z); for (const s of [-.5, .5]) for (const z of [-.62, .62]) box(.1, 3.3, .1, s, 1.65, z); c.thing(g, TABLE.x, UL, TABLE.z);
  const stack = x => c.thing(seder(), x, UL + 1.5, TABLE.z), old = [stack(TABLE.x + .5), stack(TABLE.x - .5)], fresh = [stack(TABLE.x + .5), stack(TABLE.x - .5)], cups = [-1, 1].map(s => small(c.thing(bazach(), TABLE.x + s * .97, UL + 1.5, TABLE.z))); let state = 'before';
  // Four stand in the south and take out. Three stand in the north beside the player and bring in.
  const S = [.5, -.5, 2, -2].map((x, i) => c.add('kohen', 20 + i, TABLE.x + x, 62.3 + (i > 1 ? .5 : 0), Math.PI / 2, UL)), N = [-.6, 2.1, -2.1].map((x, i) => c.add('kohen', 30 + i, TABLE.x + x, 58.8, -Math.PI / 2, UL)), news = [bazach(), bazach()]; N[1].hold(news[0]).act('reach', .7); N[2].hold(news[1]).act('reach', .7);
  const grip = (f, x, z) => { f.reach('L', V(x - .35 * (f.side || 1), UL + 1.6, z)); f.reach('R', V(x + .35 * (f.side || 1), UL + 1.6, z)); };
  S.slice(0, 2).forEach((f, i) => { f.each = () => { if (state === 'before' && swap.on) grip(f, TABLE.x + (i ? -.5 : .5), TABLE.z + 1.15 * swap.k + .5); }; }); N[0].side = -1; N[0].each = () => { if (state === 'before') grip(N[0], TABLE.x - .5, TABLE.z - 1.15 * (1 - swap.k) - .5); };
  return { run: {
    // They go out to the golden table of the Ulam, and the loaves and the two bazichin wait there.
    out() {
      state = 'after'; swap.k = 1; old.forEach(o => { o.visible = false; }); cups.forEach(o => { o.visible = false; }); N[1].hold(null).act(null); N[2].hold(null).act(null); fresh.forEach(o => { o.visible = true; o.position.z = TABLE.z; }); news.forEach((o, i) => small(c.thing(o, TABLE.x + (i ? -.97 : .97), UL + 1.5, TABLE.z)));
      const load = [seder(), seder(), bazach(), bazach()], rest = () => { load.forEach((o, i) => c.thing(o, -89.4, UL + 1.7, MID - 10 + [-1, 1, -.25, .25][i])); hidden.bazach = load[3]; };
      S.forEach((f, i) => f.hold(load[i], .9, 1.35 + (i > 1 ? .7 : 0)).act('reach', .7).go([[-116 + i, 64.6, UL], [-109, MID + 6.4, UL], [-99, MID + 3, UL], [-93, MID + 2, UL], [-86.6 + (i % 2) * 1.2, MID - 6.5 - i, UL, Math.PI]], 7 - i * .5).then(() => { f.hold(null).act(null); if (i === 3) rest(); }));
      N.forEach((f, i) => f.go([[-114, 59.6, UL], [-109, MID - 6.4, UL], [-99, MID - 3, UL], [-93, MID - 2, UL], [-86 - i, MID + 5 + i * 1.6, UL, 0]], 4.6 - i * .4));
    } },
    tick() { if (state !== 'before') return; old.forEach(o => { o.position.z = TABLE.z + 1.15 * swap.k; o.position.y = UL + 1.5 + .06 * Math.sin(swap.k * Math.PI); }); fresh.forEach((o, i) => { o.visible = i === 1 || swap.k >= .99; o.position.z = TABLE.z - 1.15 * (1 - swap.k); }); } };
}

const lechem = () => ({
  title: 'Change the lechem hapanim', finished: 'The Shulchan was never empty', place: places, stage: shulchan, hour: 6.5, introSrc: [R.tem(5, 4), R.tem(5, 10), G('Sukkah', '56b')],
  helpers: [{ id: 'mate', kind: 'kohen', at: 'sharePal', face: 180, name: 'A kohen of your mishmar' }, { id: 'next', kind: 'kohen', at: 'mishmarPal', face: 180, name: 'The head of the mishmar that leaves' }],
  intro: 'It is Shabbos. Your mishmar has just arrived for its week, and the mishmar of last week goes home. The twelve loaves were baked on Friday. Eight kohanim change them: four bring in the new and four take out the old. You carry one of the two stacks.',
  steps: [
    act('bless', 'mishmar', 'The mishmar that is leaving has something to say to you', 'Listen to him', 'shalom', 'mishmarPal', { with: 'next', hold: 1, src: [R.tem(6, 4)], ask: '“May the One who dwells in this House put love, brotherhood, peace and friendship among you.”', choices: [
      { text: '“Amen! And go home in peace.”', id: null }, { text: '“Thank you. Which part of the ramp is slippery?”', mark: ['Which part of the ramp'], miss: 'Useful to know, but first answer him. On Shabbos the mishmar that leaves gives this brachah to the one that comes in.' }], done: 'Each Shabbos one mishmar hands over to the next.' }),
    wash(),
    act('loaves', 'ulamMarble', 'Take your six loaves from the marble table in the Ulam', 'Take the loaves', 'take', 'ulamMarble', { hold: 1, effect: 'carry:seder', src: [M.shek(6, 4), R.beis(3, 16)], done: 'The loaves wait on marble on the way in, and on gold on the way out. In kedushah we go up, and not down.' }),
    go('enter', 'tableNorth', 'Go into the Heichal and stand on the north side of the Shulchan', { grant: 'heichal', src: [R.tem(5, 4)], done: 'You stand in the north and face south. The four who take out stand across from you.' }),
    act('change', 'tableNorth', 'Change the loaves together with them', 'Put down the loaves', 'shabbos-lechem', 'shulchan', { points: 30, hold: 0, perform: 6, ask: 'When do you put yours down?', choices: [
      { text: 'While they pull out the old ones, his tefach inside my tefach', id: null }, { text: 'After they have taken the old ones away, so that there is room', mark: ['After they have taken the old ones away'], miss: 'Then the Shulchan would stand empty for a moment. These pull while those put down, because the pasuk says “lefanai tamid”, before Me always.' }], effect: 'carry:none', src: [R.tem(5, 4)], done: 'Lefanai tamid. It was not empty for a moment.' }),
    ...bowOut([R.tem(5, 5)], { src: [M.tam(6, 1)], effect0: 'shabbos-out' }),
    act('bazach', 'ulamGold', 'Take one of the two bazichin of levonah from the golden table', 'Take the bazach', 'shabbos-bazach', 'ulamGold', { hold: 1, points: 5, effect: 'carry:bazach', src: [R.tem(4, 11), R.tem(5, 5)], done: 'The two bazichin of levonah are burned today. Nobody eats the loaves before that.' }),
    act('burn', 'fireSide', 'Go up and put the levonah on the fire', 'Put it on the fire', 'shabbos-levonah', 'fire', { points: 20, hold: 0, perform: 4, ask: 'How do you put it on?', choices: SALT, effect: 'carry:none', src: [R.tem(4, 10), R.tem(6, 11)], done: 'The levonah goes up after the musaf and before its wine. Now the loaves may be eaten.' }),
    act('share', 'share', 'Go to where your mishmar divides its loaves', 'Take your part', 'shalom', 'sharePal', { with: 'mate', points: 15, hold: 1, src: [R.tem(4, 12), R.tem(4, 14), G('Yoma', '39a')], ask: 'In these years there is less brachah in the loaves, and your piece is about the size of a bean. What do you do?', choices: [
      { text: 'Take your bean, and say thank you', id: null }, { text: 'Take yours, and also the piece of the man next to you', mark: ['and also the piece of the man next to you'], miss: 'Somebody once did that. They called him “the grabber” for the rest of his life.' }], done: 'Six loaves are for the mishmar that leaves, and six are for the one that comes in. You divide in the north, and they divide in the south. Good Shabbos!' }),
  ] });

// The one who won a job of the morning tamid does the same for the two lambs of the musaf.
const musaf = () => ({
  title: 'Bring the musaf of Shabbos', finished: 'The musaf of Shabbos has been offered', sheep: 'lying', place: places, stage: () => ({}), introSrc: [R.tem(4, 9), R.tem(6, 3), R.tem(6, 11)],
  intro: 'The morning tamid is finished. Now come the two lambs of the musaf. There is no new goral for them: whoever won a part of the morning tamid does the same part again. You follow one of the two lambs from the bowl to the wine.',
  steps: [
    wash({ points: 5 }),
    act('catch', 'tamidRing', 'Catch the blood in a kli shares', 'Catch the blood', 'fill', 'tamid', { hold: 2, rush: true, effect: 'bowl', src: [R.tem(4, 9), M.zev(5, 4)], done: 'Now carry it to the Mizbeach.' }),
    act('ne', 'neCorner', 'Throw the blood on the northeast corner', 'Throw the blood', 'throwBlood', 'neCorner', { points: 15, hold: 1.5, src: [M.tam(4, 1), M.zev(5, 4)], done: 'It is an olah, so it gets two throws that are four.' }),
    act('sw', 'swCorner', 'Throw the blood on the southwest corner', 'Throw the blood', 'throwBlood', 'swCorner', { points: 15, hold: 1.5, src: [M.tam(4, 1), M.zev(5, 4)], done: 'Two throws, and they reach all four sides.' }),
    act('zerikah', 'yesod', 'Pour out the rest on the southern yesod', 'Pour it out', 'yesod', 'yesod', { points: 5, hold: 1.8, effect: 'noBowl', src: [M.tam(4, 1)], done: 'The second lamb is done the same way.' }),
    act('limbs', 'limbTable', 'Take the limbs from the marble table', 'Take them', 'take', 'limbTable', { points: 5, hold: 1, effect: 'carry:portion', src: [M.shek(6, 4)], done: 'Carry them to the ramp.' }),
    act('set', 'rampEast', 'Put them on the lower half of the ramp', 'Set them down', 'setDown', 'rampEast', { points: 20, hold: 0, perform: 2.6, ask: 'Where on the ramp?', choices: [{ text: 'On the east side', id: null }, { text: 'On the west side, like the tamid', mark: ['west side'], miss: 'The west side is for the tamid. The limbs of a musaf wait on the east side of the ramp.' }, { text: 'Up on top of the Mizbeach, where everybody sees them', mark: ['on top of the Mizbeach'], miss: 'That is for the musaf of Rosh Chodesh. Those limbs go on top, so that everybody knows that it is Rosh Chodesh.' }], effect: 'carry:none', src: [R.tem(6, 3)], done: 'Tamid in the west, musaf in the east, and Rosh Chodesh on top.' }),
    act('up', 'rampEast', 'Take the limbs up again', 'Take the limbs', 'take', 'rampEast', { points: 5, hold: 1, effect: 'carry:portion', src: [R.tem(6, 5)], done: 'Carry them up to the fire.' }),
    act('burn', 'fireSide', 'Put the limbs on the fire', 'Put them on the fire', 'toFire', 'fire', { points: 20, hold: 2.4, effect: 'risen', src: [R.tem(6, 5)], done: 'They go up on the Mizbeach.' }),
    act('jug', 'wineTable', 'Take the wine for the musaf', 'Take the wine', 'take', 'wineTable', { points: 5, hold: .9, effect: 'carry:jug', src: [R.tem(6, 11)], done: 'Two kohanim burn the levonah of the lechem hapanim now. Your wine comes after it.' }),
    act('wine', 'wineCorner', 'Go up to the southwest corner and pour it', 'Pour the wine', 'wine', 'wine', { points: 20, hold: 3, effect: 'song', src: [R.tem(6, 9), R.tem(6, 11)], done: 'With the wine of the musaf the Leviim sing a part of Haazinu. It is divided into six, one part for each Shabbos.' }),
  ] });

export default day('shabbos', { props: { seder, bazach }, shows, scenes, cues, stageEffects: ['out'],
  days: [{ id: 'shabbos', name: 'Shabbos', ready: true, hour: 6 }],
  missions: [{ id: 'shabbos-lechem', role: 'kohen', name: 'Change the lechem hapanim', what: 'Eight kohanim, twelve loaves, and a table that is never empty', make: lechem }, { id: 'shabbos-musaf', role: 'kohen', name: 'Bring the musaf', what: 'The lambs of Shabbos, from the bowl to the wine', make: musaf }] });
