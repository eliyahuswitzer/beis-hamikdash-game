// What there is to do in Bayis Rishon, beyond what it shares with Bayis Sheini.
// A Yisrael brings his olah without the things that only Bayis Sheini had, a Levi sings east of the Mizbeach, and a Kohen rinses an olah at the stands.
// The people who speak are invented. What is done, and where, is from the pesukim and the Rambam, and each step names its source. Every guess is listed in NOTES.md.
import { olahNedavah } from '../../data/missions/yisrael-olah.js';
import { SHIR, WEEKDAYS } from '../levi/shir.js';
import { choir } from '../levi/place.js';

const MID = 67.5, s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
const dh1 = (c, v) => [`Divrei Hayamim I ${c}:${v}`, s('I_Chronicles', `${c}.${v}`)], dh2 = (c, v) => [`Divrei Hayamim II ${c}:${v}`, s('II_Chronicles', `${c}.${v}`)];
const vayikra = (c, v) => [`Vayikra ${c}:${v}`, s('Leviticus', `${c}.${v}`)], arachin = ['Arachin 11b', s('Arakhin', '11b')];
const rambam = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, s(`Mishneh_Torah%2C_${book}`, `${c}.${h}`)];
const maaseh = rambam("Ma'aseh Hakorbanos", 'Sacrificial_Procedure'), bayis = rambam('Beis Habechirah', 'The_Chosen_Temple'), bias = rambam('Bias Hamikdash', 'Admission_into_the_Sanctuary'), klei = rambam('Klei Hamikdash', 'Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein');

// ---- Yisrael: the olah of Bayis Sheini, without the soreg, the seals and the names of its gates.
const LEFT_OUT = ['breach', 'seal', 'nesachim'];
const CHANGED = {
  lamb: { title: 'Hand your lamb to the helper by the steps', src: [vayikra(1, 11), maaseh(5, 2)], source: null, also: null, done: 'An olah is slaughtered in the north, so your lamb goes in from that side. You will meet it inside.' },
  court: { title: 'Go up to the inner court', source: 'rishon-courts', also: null, done: 'This is the inner court, where the Mizbeach of copper stands. You go further only because your korban needs you.' },
  stand: { title: 'Go back, and stand by your korban' },
  leave: { title: 'Leave through the eastern gate walking backward, facing the Heichal' },
};
const olah = { ...olahNedavah,
  intro: 'You promised a lamb as an olah. You have immersed, and the morning tamid has been offered, so you may bring it now. This is the Bayis that Shlomo built. Follow the arrows and do each thing you are told.',
  steps: olahNedavah.steps.filter(q => !LEFT_OUT.includes(q.id)).map(q => ({ ...q, ...CHANGED[q.id] })) };

// ---- Levi: the shir, with the Leviim east of the Mizbeach.
const act = (id, at, title, verb, o) => ({ id, type: 'do', points: 10, title, at, verb, hold: 0, ...o });
const shir = {
  id: 'rishon-shir', building: 'rishon', role: 'levi', day: 'chol', name: 'Sing east of the Mizbeach', what: 'Stand with the Leviim, and sing when the olah goes up',
  make(seed = 1) {
    const day = SHIR[WEEKDAYS[Math.abs(seed) % 6]];
    return { id: 'rishon-shir', seed, title: `Sing the shir of ${day.day}`, finished: 'The shir has been sung', again: 'Sing on another day', start: 'leviStart', hour: 1, sheep: 'away', introSrc: [dh1(23, 30), dh2(29, 27)],
      intro: `You are a Levi in the Bayis that Shlomo built. David set the Leviim to stand every morning and every evening, to thank and to praise. This is ${day.day}, so today it is perek ${day.perek} of Tehillim. Follow the arrows, and be in your place before the olah goes up.`,
      place(p) {
        const L = p.levels, d = { x: -12, z: MID - 18, r: 2.6, y: L.EY + (L.EK > L.EY ? 1 : 0) }; // GUESS: where exactly east of the Mizbeach. This is the place of the duchan of Bayis Sheini.
        Object.assign(p.spots, { leviStart: { x: 34, z: MID + 20, r: 4, yaw: Math.PI / 2 }, duchan: d, 'rishon-eager': { x: d.x + 2.6, z: d.z + 3 }, 'rishon-in': { x: -4, z: MID - 6, r: 5, y: L.EY } });
        Object.assign(p.aims, { 'rishon-eager': { x: d.x + 2.6, y: d.y + 2.6, z: d.z + 3 } });
        choir(p, d);
      },
      helpers: [{ id: 'eager', kind: 'levi', at: 'rishon-eager', face: 200, name: 'Yedidyah the Levi' }],
      steps: [
        { id: 'in', type: 'reach', points: 5, title: 'Go up to the inner court', at: 'rishon-in', src: [dh1(23, 30)], done: '“To stand every morning, to thank and to praise Hashem, and so in the evening.” This is your work.' },
        { id: 'duchan', type: 'reach', points: 10, title: 'Take your place with the Leviim, east of the Mizbeach', at: 'duchan', grant: 'avodah', src: [dh2(5, 12), klei(3, 3)], done: 'The Leviim who sing stand east of the Mizbeach, with cymbals, nevalim and kinoros. Where exactly is a guess.' },
        act('trumpet', 'duchan', 'Yedidyah has found a trumpet', 'Answer him', { points: 15, aim: 'rishon-eager', ask: '“Look what somebody left here! Silver. You blow, I will sing twice as loud, and nobody will know.” What do you say?', choices: [
          { text: '“The trumpets are for the kohanim. We have our own instruments”', id: null }, { text: '“Give it here. How hard can it be?”', mark: ['Give it here'], miss: 'The Leviim stand with the instruments of David, and the kohanim with the trumpets.' }],
          src: [dh2(29, 26), dh2(5, 12)], done: '“For the kohanim? That explains why none of them would teach me.” He puts it back where he found it, very carefully.' }),
        { id: 'olah', type: 'watch', quiet: true, points: 5, seconds: 7, title: 'Watch the Mizbeach', at: 'duchan', aim: 'fire', effect0: 'rishon-trumpets', src: [dh2(29, 27)], during: 'The olah is about to go up. The shir begins at that moment, and not before.', done: '“When the olah began, the shir of Hashem began, and the trumpets.” Now!' },
        { id: 'shir', type: 'game', points: 40, title: `Sing the shir of ${day.day}`, at: 'duchan', verb: 'Sing', hold: 0, game: 'levi-shir:' + day.id, pass: .4, src: [...day.src, arachin, dh2(29, 28)], done: 'All the people bow, the shir is sung and the trumpets sound, until the olah is finished. Which perek belongs to which day is from the Mishnah, and the Gemara speaks of the shir of the day in Bayis Rishon as well.' },
        act('bow', 'duchan', 'The olah is finished. Bow down', 'Bow down', { hold: 1.2, anim: 'bow', show: 'bow', src: [dh2(29, 29), dh2(29, 30)], done: 'So it was in the days of Chizkiyahu: when the olah was finished, the king and all who were with him bowed, and the Leviim praised with joy and bowed.' }),
        { id: 'leave', type: 'backout', points: 15, title: 'Leave through the eastern gate walking backward, facing the Heichal', at: 'nikanorOut', src: [bayis(7, 4)], done: 'Nobody turns his back on the Heichal on the way out.', wrongSay: 'You turned your back on the Heichal on the way out.' },
      ] };
  },
};

// ---- Kohen: the innards and legs of an olah are rinsed at one of the ten stands.
const rinse = {
  id: 'rishon-rinse', building: 'rishon', role: 'kohen', day: 'chol', name: 'Rinse an olah at the stands', what: 'Carry the innards and the legs to one of the ten basins, and then to the ramp',
  make(seed = 1) {
    return { id: 'rishon-rinse', seed, title: 'Rinse the olah', finished: 'The pieces are on the ramp', again: 'Do it again', start: 'kohenStart', sheep: 'away', hour: 2.5, introSrc: [dh2(4, 6), vayikra(1, 9)],
      intro: 'You are a kohen in the Bayis that Shlomo built. An olah has been cut into its pieces, and its innards and legs must be rinsed in water before they go up. Shlomo made ten basins on stands for this, five on each side.',
      place(p) {
        const m = p.rishon?.mechonos?.[0], x = m?.x ?? -84, z = m?.z ?? 35, y = p.levels.EK;
        Object.assign(p.spots, { 'rishon-stand': { x: x + 7, z, r: 3, y } }); Object.assign(p.aims, { 'rishon-stand': { x, y: y + 3, z } }); // east of the first stand, on the floor of the court
      },
      steps: [
        { id: 'kiyor', type: 'do', points: 10, title: 'Wash your hands and feet at the Kiyor', at: 'kiyor', verb: 'Wash hands and feet', hold: 3, anim: 'wash', show: 'kiyor', aim: 'kiyor', src: [bias(5, 1)], done: 'A kohen washes his hands and feet before any avodah.' },
        act('take', 'limbs', 'Take the innards and the legs', 'Take them', { hold: 1, anim: 'reach', show: 'take', aim: 'limbs', effect: 'carry:innards', src: [vayikra(1, 9), maaseh(6, 5)], done: '“Its innards and its legs he shall wash in water.” The other pieces go to the ramp as they are.' }),
        act('where', 'rishon-stand', 'Carry them to the water', 'Choose the place', { points: 15, aim: 'rishon-stand', ask: 'Two kinds of basins stand in this court. Where do you rinse an olah?', choices: [
          { text: 'At one of the ten basins on the stands', id: null }, { text: 'In the Yam, which holds far more water', mark: ['In the Yam'], miss: 'The Yam is for the kohanim to wash in. What belongs to the olah is rinsed at the ten basins.' }],
          src: [dh2(4, 6)], done: 'Five stands are on the right side of the Bayis and five on the left. How the water was drawn from a basin so high up is not written.' }),
        act('innards', 'rishon-stand', 'Rinse the innards', 'Rinse them', { points: 15, hold: 3, anim: 'wash', show: 'kiyor', aim: 'rishon-stand', ask: 'How many times?', choices: [
          { text: 'At least three times', id: null }, { text: 'Once, if the water is clean', mark: ['Once'], miss: 'The innards are rinsed no fewer than three times.' }], src: [maaseh(6, 6)], done: 'Three times, and more if they need it.' }),
        act('legs', 'rishon-stand', 'Rinse the legs', 'Rinse them', { points: 15, hold: 2.4, anim: 'wash', show: 'kiyor', aim: 'rishon-stand', ask: 'What do you rinse them with?', choices: [
          { text: 'Water, and nothing else', id: null }, { text: 'The wine, since it is finer', mark: ['The wine'], miss: 'In water, as the pasuk says. Not in wine, not in wine mixed with water, and not in any other drink.' }], src: [maaseh(6, 6), vayikra(1, 13)], done: 'Any water is fit for it.' }),
        act('ramp', 'rampLow', 'Bring them to the ramp, and salt them there', 'Set them down and salt them', { points: 20, perform: 2.6, show: 'salt', aim: 'rampLow', effect: 'carry:none', src: [maaseh(6, 4)], done: 'All the pieces are brought to the ramp and salted there, and then they go up to the fire.' }),
      ] };
  },
};

export const missions = [
  { id: 'rishon-olah', key: 'yisrael-olah', building: 'rishon', role: 'yisrael', day: 'chol', name: 'Bring your olah', what: 'Go up to the Bayis that Shlomo built with your lamb', make: () => olah },
  shir, rinse,
];
export const effects = { 'rishon-trumpets'(w) { w.wait(5.6).then(() => w.sound.fx('trumpets')); } };
