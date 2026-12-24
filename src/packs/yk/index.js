// Yom Kippur in Bayis Sheini. The order follows the Rambam, Avodas Yom Hakippurim 2-4.
import { day } from '../days/kit.js';
import { chapters } from './gadol.js';
import { others } from './people.js';
import { props, shows, scenes, cues } from './scenes.js';
const pack = day('yk', { props, shows, scenes, cues, stageEffects: ['fall', 'linen', 'gold', 'own', 'next', 'lots', 'wool', 'noBull', 'noGoat', 'bowl', 'noBowl', 'put', 'takeUp', 'both', 'tookBull', 'tookGoat', 'send', 'party', 'follow', 'sent', 'edge', 'night', 'kgLots', 'kgIn', 'kgOut', 'kgGoat', 'kgRead', 'kgHome'],
  days: [{ id: 'yk', name: 'Yom Kippur', ready: true, hour: 3 }], missions: [...chapters, ...others] });
export default pack;
