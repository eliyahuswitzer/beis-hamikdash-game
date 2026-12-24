import { layout } from '../../data/buildings/bayis-sheini.js';
import { SHITOS, DEFAULT_PREFS } from '../../data/shitos.js';
import { olahNedavah } from '../../data/missions/yisrael-olah.js';
import { kohenKorban } from '../../data/missions/kohen-korban.js';
import { JOBS, avodah } from '../../data/missions/avodos.js';
const KORBANOS = [['olah', 'An olah', 'All of it goes up on the Mizbeach'], ['shelamim', 'Shelamim', 'Part for the Mizbeach, part for the kohanim, and the rest for him and his guests'], ['todah', 'A todah', 'To give thanks, with forty loaves'], ['chatas', 'A chatas', 'For an aveirah that was done by mistake'], ['asham', 'An asham', 'He took what was not his, and he has come to put it right']];
// Bayis Sheini on an ordinary weekday. The goralos and the adventure are in src/engine/day.js.
export default {
  id: 'sheini',
  buildings: [{ id: 'sheini', name: 'Bayis Sheini', ready: true, layout, settings: SHITOS, defaults: DEFAULT_PREFS, land: 'yerushalayim' }],
  roles: [
    { id: 'yisrael', name: 'Yisrael', ready: true, body: 'man', enter: ['har', 'cheil', 'nashim', 'yisrael'] },
    { id: 'kohen', name: 'Kohen', ready: true, body: 'kohen', enter: ['har', 'cheil', 'nashim', 'yisrael', 'kohanim', 'south', 'between', 'ulam', 'gazis'] }],
  days: [{ id: 'chol', name: 'Ordinary weekday', ready: true, hour: 3, sun: { az: 28, el: 36 } }],
  missions: [
    { id: 'olah', key: 'yisrael-olah', building: 'sheini', role: 'yisrael', day: 'chol', name: 'Bring your olah', what: 'Go up to the Beis Hamikdash with your lamb', make: () => olahNedavah },
    ...KORBANOS.map(([type, name, what]) => ({ id: `korban-${type}`, key: `korban-${type}`, building: ['sheini', 'rishon'], role: 'kohen', day: 'chol', group: "A Yisrael's korban", again: 'Bring another korban', name, what, make: (seed, o = {}) => kohenKorban(seed, type, o) })),
    ...Object.entries(JOBS).map(([job, j]) => ({ id: `avodah-${job}`, key: job, building: 'sheini', role: 'kohen', day: 'chol', group: 'An avodah of the day', name: j.name, what: j.title, make: seed => avodah(job, seed) }))],
  soon: [
    ['More games', 'Puzzles, races, and a few surprises'], ['More troublemakers', 'Pickpockets, a runaway goat, and very hungry ravens'], ['Unusual korbanos', 'Each one with the story of how we got here'],
    ['Your own character', 'Pick how you look, and how old you are'], ['A mentor', 'He sees everything, and he has comments'], ['Blemishes', 'Look twice. Not every strange lamb is pasul']],
};
