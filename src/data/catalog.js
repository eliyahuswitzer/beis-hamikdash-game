// What the start screen offers. To add a building, role or day: write its data file, then set `ready`.
import * as sheini from './buildings/bayis-sheini.js';
import { olahNedavah } from './missions/yisrael-olah.js';
import { kohenKorban } from './missions/kohen-korban.js';
export const BUILDINGS = [
  { id: 'mishkan', name: 'Mishkan' }, { id: 'rishon', name: 'Bayis Rishon' },
  { id: 'sheini', name: 'Bayis Sheini', ready: true, module: sheini }, { id: 'shlishi', name: 'Bayis Shlishi' } ];
// `enter` lists zone ids open to the role at any time. Zones with `needs` open only while the mission grants that flag.
export const ROLES = [
  { id: 'yisrael', name: 'Yisrael', ready: true, enter: ['har', 'cheil', 'nashim', 'yisrael'] },
  { id: 'levi', name: 'Levi' }, { id: 'kohen', name: 'Kohen', ready: true, enter: ['har', 'cheil', 'nashim', 'yisrael', 'kohanim', 'south', 'between', 'ulam', 'gazis'] }, { id: 'gadol', name: 'Kohen Gadol' } ];
export const DAYS = [
  { id: 'chol', name: 'Ordinary weekday', ready: true, sun: { az: 28, el: 36 } },
  { id: 'shabbos', name: 'Shabbos' }, { id: 'chodesh', name: 'Rosh Chodesh' }, { id: 'pesach', name: 'Erev Pesach' }, { id: 'shavuos', name: 'Shavuos' }, { id: 'rosh', name: 'Rosh Hashanah' }, { id: 'yk', name: 'Yom Kippur' }, { id: 'sukkos', name: 'Sukkos' }, { id: 'chanukah', name: 'Chanukah' } ];
// Shown greyed out on the first screen. Take a line out once it can be played.
export const SOON = [
  ['Races and challenges', 'Up the ramp, against the clock and the crowds'], ['Troublemakers', 'Pickpockets, a runaway goat, and very hungry ravens'], ['Unusual korbanos', 'Each one with the story of how we got here'],
  ['Your own character', 'Pick how you look, and how old you are'], ['A mentor', 'He sees everything, and he has comments'], ['Blemishes', 'Look twice. Not every strange lamb is pasul'], ['Hebrew', 'The whole game, or only the Hebrew words'],
];
export const MISSIONS = [ { building: 'sheini', role: 'yisrael', day: 'chol', mission: () => olahNedavah },
  { building: 'sheini', role: 'kohen', day: 'chol', mission: kohenKorban } ]; // called with a random seed, so a mission may differ each time
