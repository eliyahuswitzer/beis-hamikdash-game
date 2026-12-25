// The Mishkan as it stood in the midbar. See NOTES.md for what is sourced and what is a guess.
import { layout } from './layout.js';
import { decorate, tick, land } from './decorate.js';
import { settings, defaults, materials } from './settings.js';
import { sources } from './sources.js';
import { olah, shelamim, kohenHere, lamps, ketores, limbs } from './missions.js';
import journey from './journey.js';
import cover from './cover.js';
const KORBANOS = [['olah', "A Yisrael's olah", 'Receive the blood, throw it on the Mizbeach of copper, and burn the olah'], ['shelamim', 'Shelamim', 'Part for the Mizbeach, part for the kohanim, and the rest for him and his family in the camp'], ['todah', 'A todah', 'To give thanks, with forty loaves'], ['chatas', 'A chatas', 'For an aveirah that was done by mistake, with blood on the four horns'], ['asham', 'An asham', 'He took what was not his, and he has come to put it right']];
export default {
  id: 'mishkan',
  buildings: [{ id: 'mishkan', name: 'Mishkan', ready: true, layout, settings, defaults, materials, decorate, land, tick, sources }],
  missions: [{ id: 'mishkan-yisrael-olah', building: 'mishkan', role: 'yisrael', day: 'chol', name: 'Bring your olah', what: 'A lamb, from the camp to the Mizbeach of copper', make: () => olah },
    { id: 'mishkan-yisrael-shelamim', building: 'mishkan', role: 'yisrael', day: 'chol', name: 'Bring a shelamim', what: 'Lean on it, wave its chest and thigh with the kohen, and eat your part in the camp', make: () => shelamim },
    ...KORBANOS.map(([type, name, what]) => ({ id: `mishkan-kohen-${type}`, building: 'mishkan', role: 'kohen', day: 'chol', group: "A Yisrael's korban", again: 'Bring another korban', name, what, make: (seed, o) => kohenHere(seed, type, o) })),
    { id: 'mishkan-kohen-limbs', building: 'mishkan', role: 'kohen', day: 'chol', group: 'An avodah of the day', name: 'The limbs of the tamid', what: 'Bring them from the ramp up to the fire', make: (seed, o) => limbs(seed, o) },
    { id: 'mishkan-kohen-lamps', building: 'mishkan', role: 'kohen', day: 'chol', group: 'An avodah of the day', name: 'The lamps of the menorah', what: 'Prepare the lamps in the Ohel Moed', make: (seed, o) => lamps(seed, o) },
    { id: 'mishkan-gadol-lamps', building: 'mishkan', role: 'gadol', day: 'chol', name: 'The lamps of the menorah', what: 'As Aharon did every morning', make: (seed, o) => lamps(seed, o, true) },
    { id: 'mishkan-gadol-ketores', building: 'mishkan', role: 'gadol', day: 'chol', name: 'The ketores', what: 'Offer it on the golden Mizbeach, as Aharon did every morning', make: (seed, o) => ketores(seed, o) }],
  games: [journey, cover], // setup.js waits: it asks questions, and the player should do things with his hands
  sources,
};
