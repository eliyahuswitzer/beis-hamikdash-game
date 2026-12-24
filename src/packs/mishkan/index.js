// The Mishkan as it stood in the midbar. See NOTES.md for what is sourced and what is a guess.
import { layout } from './layout.js';
import { decorate, tick, land } from './decorate.js';
import { settings, defaults, materials } from './settings.js';
import { sources } from './sources.js';
import { olah } from './missions.js';
import journey from './journey.js';
export default {
  id: 'mishkan',
  buildings: [{ id: 'mishkan', name: 'Mishkan', ready: true, layout, settings, defaults, materials, decorate, land, tick, sources }],
  missions: [{ id: 'mishkan-yisrael-olah', building: 'mishkan', role: 'yisrael', day: 'chol', name: 'Bring your olah', what: 'A lamb, from the camp to the Mizbeach of copper', make: () => olah }],
  games: [journey],
  sources,
};
