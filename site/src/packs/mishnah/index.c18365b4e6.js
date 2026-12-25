// Learning mishnayos with a film beside the text. The films are the scenes of the game itself, played by src/engine/film.js.
// To add a masechta: write its lines as in yoma.js, and put it in MASECHTOS. A scene that is missing belongs in a mission first, and then the player can do it too.
import { el, View } from './view.js';
import { Back } from './back.js';
import yoma from './yoma.js';
import sukkah from './sukkah.js';
import tamid from './tamid.js';
import middos from './middos.js';
import zevachim from './zevachim.js';
import menachos from './menachos.js';
import shekalim from './shekalim.js';
import pesachim from './pesachim.js';
import bikkurim from './bikkurim.js';
import yechezkel from './yechezkel.js';
import { missions, stageEffects, stageSystem } from './stage.js';
export const MASECHTOS = [yoma, sukkah, tamid, middos, bikkurim, pesachim, shekalim, zevachim, menachos, yechezkel];
let view = null, back = null;
export default { id: 'mishnah', missions, effects: stageEffects, systems: [stageSystem, { id: 'mishnah',
  home: { text: 'Learn mishnayos', what: 'Read Yoma, Tamid, Middos and parts of Pesachim, Shekalim, Sukkah, Bikkurim, Zevachim, Menachos and Yechezkel with a film beside them', go(w) { back.keep(); view.open(); } },
  start(w) { const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./mishnah.bff809b613.css', import.meta.url).href; document.head.append(css); view = new View(w, MASECHTOS); back = view.back = new Back(w, view); },
  tick() { back?.show(); } }] };
