import * as THREE from '../../../vendor/three.module.min.js';
import { SKIN, CLOTH } from '../../people/figure.js';
import { save } from '../../engine/save.js';
// What the player picked about his own figure, and what follows from it. Only choices are kept, never anything about the person who plays.
const RMB = 'https://www.sefaria.org/Mishneh_Torah%2C_', KLEI = RMB + 'Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein.';
// The ages. `gray` is how much of the hair has turned, `lines` those of the face, and `rate` how fast the player's recordings play (audio.js). 30 to 49 is the figure and the voice the game always had.
export const AGES = [
  { id: 'teen', name: '13 to 19', young: true, age: .05, lines: 0, gray: 0, rate: 1.07, height: .96 },
  { id: 'twenties', name: '20 to 29', age: .2, lines: .05, gray: 0, rate: 1.035 },
  { id: 'grown', name: '30 to 49', age: .3, lines: .15, gray: 0, rate: 1 },
  { id: 'fifties', name: '50 to 69', age: .6, lines: .6, gray: .55, rate: .965 },
  { id: 'old', name: '70 and up', age: .9, lines: 1, gray: 1, rate: .93, height: .98 }];
const at = id => AGES.findIndex(a => a.id === id);
// From which age to which one may do the work of each role, and why.
const LAWS = {
  yisrael: { from: 'teen', why: 'From thirteen on, a grown boy leans on his own korban. A child does not do semichah.', src: ['Rambam, Maaseh Hakorbanos 3:8', RMB + 'Sacrificial_Procedure.3.8'] },
  kohen: { from: 'twenties', why: 'A kohen is fit for the avodah once he is grown, but the other kohanim did not let him serve in the Beis Hamikdash before he was twenty.', src: ['Rambam, Klei Hamikdash 5:15', KLEI + '5.15'] },
  levi: { from: 'grown', why: 'A Levi first learned for five years. The Torah names both twenty-five and thirty, so here he is at least thirty.', src: ['Rambam, Klei Hamikdash 3:7', KLEI + '3.7'] },
};
LAWS.gadol = LAWS.kohen;
const OLD = {
  kohen: { why: 'An old kohen goes on serving, as long as he does not tremble when he stands.', src: ['Rambam, Bias Hamikdash 7:12', RMB + 'Admission_into_the_Sanctuary.7.12'] },
  levi: { why: 'Years alone do not stop a Levi in the Beis Hamikdash. When old age spoils his voice he no longer sings, and he can be one of the gatekeepers.', src: ['Rambam, Klei Hamikdash 3:8', KLEI + '3.8'] },
};
OLD.gadol = OLD.kohen;
const CARRIED = { why: 'While the Mishkan was carried from place to place, a Levi left that work at fifty.', src: ['Rambam, Klei Hamikdash 3:8', KLEI + '3.8'] };
export function law(role, building, age) {
  const l = LAWS[role] || LAWS.yisrael, carried = role === 'levi' && building === 'mishkan';
  return { from: at(l.from), to: carried ? at('grown') : AGES.length - 1, notes: [l, ...(carried ? [CARRIED] : at(age) >= at('fifties') && OLD[role] ? [OLD[role]] : [])] };
}

export const SKINS = [...SKIN, ...['#7a5039', '#65402c'].map(c => new THREE.Color(c))]; // a choice is saved by its place, so add new ones at the end
export const FACES = [{}, { width: -.06, jaw: -.05, nose: .3, full: -.1 }, { width: .055, jaw: .07, nose: -.25, full: .12 }, { width: .01, jaw: -.07, nose: .55, full: .03 }];
export const HAIRS = [['Black', '#1d1510'], ['Dark brown', '#3b2718'], ['Brown', '#5e3f2a'], ['Reddish', '#7a4326']];
export const BEARDS = [['Short', .1], ['Medium', .6], ['Long', 1.3]];
export const CLOTHES = CLOTH;
export const VOICES = [['fits', 'Fits his age'], ['high', 'Higher', 1.05], ['usual', 'Usual', 1], ['deep', 'Deeper', .94]];
export const FIRST = { age: 'grown', skin: 0, face: 0, hair: 1, beard: 0, cloth: -1, voice: 'fits' }; // the cloth of -1 is what the player always wore
const SIZE = { skin: SKINS, face: FACES, hair: HAIRS, beard: BEARDS, cloth: CLOTHES };
// Whatever is saved is checked, since a save can be old or edited by hand.
export const load = () => { const d = save.character(), o = { ...FIRST }; if (!d || typeof d !== 'object') return o; if (at(d.age) >= 0) o.age = d.age; if (VOICES.some(v => v[0] === d.voice)) o.voice = d.voice; for (const k in SIZE) if (Number.isInteger(d[k]) && d[k] >= 0 && d[k] < SIZE[k].length) o[k] = d[k]; return o; };
export const keep = o => save.setCharacter({ ...o });

// The age he has in this role: the one that was picked, or the closest one that fits. What was picked stays, for a role where it does fit.
export const ageFor = (o, role, building) => { const l = law(role, building, o.age); return AGES[Math.min(l.to, Math.max(l.from, at(o.age)))]; };
const GRAY = [new THREE.Color('#8c8278'), new THREE.Color('#d9d4ca')];
export function lookOf(o, kind, role, building) {
  const skin = SKINS[o.skin], hair = new THREE.Color(HAIRS[o.hair][1]); if (kind === 'boy') return { skin, hair }; // in a story where the player is a child
  let a = ageFor(o, role, building); if (['kohen', 'gadol'].includes(kind) && a.young) a = AGES[1]; // in the clothes of a kohen he is always old enough for them
  if (a.gray) hair.lerp(GRAY[a.gray === 1 ? 1 : 0], a.gray === 1 ? .92 : a.gray);
  return { ...FACES[o.face], age: a.age, lines: a.lines, young: !!a.young, height: a.height, skin, hair, beard: a.young ? 0 : BEARDS[o.beard][1], ...(o.cloth >= 0 ? { cloth: CLOTHES[o.cloth] } : {}) };
}
export const rateOf = (o, role, building) => VOICES.find(v => v[0] === o.voice)[2] ?? ageFor(o, role, building).rate;
