import { day } from '../days/kit.js';
import { scenes, shows, props } from './scenes.js';
import parHelem from './parhelem.js';
import ox from './ox.js';
import taluy from './taluy.js';
import nasi from './nasi.js';
import ezra from './ezra.js';
import choni from './choni.js';
import hillel from './hillel.js';
import metzora from './metzora.js';
import shepherd from './shepherd.js';
import flour from './flour.js';
import omer from './omer.js';
// Korbanos that were not brought every day, each with the story of how it came to be brought. What is quoted, what is ours and what is a guess: NOTES.md.
const at = { building: 'sheini', role: 'kohen', day: 'chol', group: 'Korbanos with a story', again: 'Bring another korban' };
const pack = day('unusual', { stageEffects: ['set'], scenes, shows, props, missions: [parHelem, taluy, ox, choni, hillel, metzora, shepherd, flour, omer, nasi, ezra].map(m => ({ ...at, key: `un-${m.id}`, ...m })) });
pack.systems.push({ id: 'unusual-style', start() { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./unusual.300a7a7fce.css', import.meta.url).href; document.head.append(css); } });
export default pack;
