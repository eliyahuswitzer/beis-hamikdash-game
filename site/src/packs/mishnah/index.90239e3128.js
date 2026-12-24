// Learning mishnayos with a film beside the text. The films are the scenes of the game itself, played by src/engine/film.js.
// To add a masechta: write its lines as in yoma.js, and put it in MASECHTOS. A scene that is missing belongs in a mission first, and then the player can do it too.
import { el, View } from './view.js';
import yoma from './yoma.js';
export const MASECHTOS = [yoma];
let view = null;
export default { id: 'mishnah', systems: [{ id: 'mishnah',
  home: { text: 'Learn mishnayos', what: 'Read Yoma with a film beside it', go(w) { view.open(); } },
  start(w) { const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./mishnah.552f8d7b2a.css', import.meta.url).href; document.head.append(css); view = new View(w, MASECHTOS); } }] };
