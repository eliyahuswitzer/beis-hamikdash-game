// The Mishkan as it stood in the midbar. See NOTES.md for what is sourced and what is a guess.
import { layout } from './layout.js';
import { decorate, tick, land } from './decorate.js';
import { settings, defaults, materials } from './settings.js';
import { sources } from './sources.js';
import { olah, kohenOlah } from './missions.js';
import journey from './journey.js';
export default {
  id: 'mishkan',
  buildings: [{ id: 'mishkan', name: 'Mishkan', ready: true, layout, settings, defaults, materials, decorate, land, tick, sources }],
  missions: [{ id: 'mishkan-yisrael-olah', building: 'mishkan', role: 'yisrael', day: 'chol', name: 'Bring your olah', what: 'A lamb, from the camp to the Mizbeach of copper', make: () => olah },
    { id: 'mishkan-kohen-olah', building: 'mishkan', role: 'kohen', day: 'chol', name: "A Yisrael's olah", what: 'Receive the blood, throw it on the Mizbeach of copper, and burn the olah', make: (seed, o) => kohenOlah(seed, o) }],
  games: [journey],
  sources,
};
