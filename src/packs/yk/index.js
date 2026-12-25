// Yom Kippur in Bayis Sheini. The order follows the Rambam, Avodas Yom Hakippurim 2-4.
import { day } from '../days/kit.js';
import { chapters } from './gadol.js';
import { order, awake, ketores } from './games.js';
import { others } from './people.js';
import * as kodesh from './kodesh.js';
import { talking, ahead } from './goat.js';
import { props, shows, scenes, cues } from './scenes.js';
const pack = day('yk', { games: [order, awake, ketores], props, shows, scenes, cues, stageEffects: ['fall', 'linen', 'gold', 'own', 'next', 'lots', 'wool', 'noBull', 'noGoat', 'bowl', 'noBowl', 'put', 'takeUp', 'both', 'tookBull', 'tookGoat', 'send', 'party', 'follow', 'sent', 'edge', 'night', 'walkers', 'tired', 'lift', 'down', 'hushed', 'to', 'herd', 'tears', 'song', 'tookLamb', 'tookMusaf', 'panDown', 'panUp', 'stay', 'kgLots', 'kgIn', 'kgOut', 'kgGoat', 'kgRead', 'kgHome'],
  days: [{ id: 'yk', name: 'Yom Kippur', ready: true, hour: 3 }], missions: [...chapters, ...others] });
pack.systems.push(talking, ahead, ...kodesh.systems); pack.rooms = [{ building: 'sheini', place: kodesh.place }]; pack.sources = { ...pack.sources, ...kodesh.sources };
export default pack;
