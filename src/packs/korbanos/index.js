import { scenes, shows, ox, tail, wine } from './ox.js';
import { scenes as birdScenes, shows as birdShows, props as birdProps, holders } from './birdscenes.js';
import { birdOlah, birdPair, chooseBird } from './birds.js';
import { scenes as breadScenes, shows as breadShows, props as breadProps, kitchen } from './minchahscenes.js';
import { minchah, chooseMinchah } from './minchah.js';
// Rams, cattle, birds and menachos. Which animals a korban may be is in src/data/missions/animals.js.
const at = { building: 'sheini', role: 'kohen', day: 'chol', group: "A Yisrael's korban", again: 'Bring another korban' };
export default { id: 'korbanos', scenes: { ...scenes, ...birdScenes, ...breadScenes }, shows: { ...shows, ...birdShows, ...breadShows }, props: { ...birdProps, ...breadProps }, systems: [ox, tail, wine, holders, kitchen],
  missions: [
    { ...at, id: 'bird-olah', key: 'bird-olah', name: 'The olah of a bird', what: 'A turtledove or a young pigeon, up on the sovev', choose: chooseBird, make: birdOlah },
    { ...at, id: 'bird-pair', key: 'bird-pair', name: 'Two birds of a poor man', what: 'One is a chatas and one an olah, for someone who cannot afford a sheep', make: birdPair },
    { ...at, id: 'minchah', key: 'minchah', name: 'A minchah', what: 'Flour and oil, in one of five ways, and the kemitzah', choose: chooseMinchah, make: minchah }] };
