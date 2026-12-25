// Stories from Tanach, the Gemara and the Midrash, in which the player is one of the people. What is a guess, and what is left out, is in NOTES.md.
import { day } from '../days/kit.js';
import { setUp, story, tick } from './tell.js';
import { page, button } from './page.js';
import { props, shows, scenes } from './scenes.js';
import chana from './chana.js';
import shmuel from './shmuel.js';
import shlomo from './shlomo.js';
import oil from './oil.js';
import doves from './doves.js';
import stone from './stone.js';
import sanhedrin from '../sanhedrin/index.js';
export const STORIES = [chana, shmuel, shlomo, oil, doves, stone, ...sanhedrin];
const pack = day('story', { stageEffects: ['set'], props, shows, scenes, scripts: { story }, screens: { stories: (w, el) => page(w, el, STORIES) },
  missions: STORIES.map(({ id, kind, building, role, name, what, make }) => ({ id, building, role, name, what, make, day: 'chol', group: kind === 'Sanhedrin' ? 'At the Sanhedrin' : 'Stories' })) });
pack.id = 'stories'; pack.systems.push({ id: 'stories', home: button, start: setUp, tick });
export default pack;
