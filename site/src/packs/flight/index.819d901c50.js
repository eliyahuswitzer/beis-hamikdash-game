import { FLIGHTS } from './flights.js';
import { T } from '../../engine/lang.js';
// Films of a building: the camera glides around it and in, with black bars above and below. Nobody plays and nothing is saved.
// Each flight is a row of places for the camera, in flights.js. The player stands unseen behind the camera, so that curtains open before it and the eyes get used to a dark room.
// The class `film` keeps it in sight: mishnah.css hides everything else while a film runs.
const SETS = {
  sheini: [['sheini-arrival', 'The Beis Hamikdash at sunrise'], ['sheini-azarah', 'Into the Azarah'], ['sheini-heichal', 'The Heichal'], ['sheini-night', 'The Mizbeach at night'], ['end-day', 'The day is over']],
  mishkan: [['mishkan-dawn', 'The Mishkan at dawn']], rishon: [['rishon-reveal', 'The first Beis Hamikdash']], shlishi: [['shlishi-reveal', 'The third Beis Hamikdash']],
};
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = T(text); return e; };
const ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// An even speed in the middle, with a soft start and a soft stop.
const glide = p => { const a = .18, v = 1 / (1 - a); return p < a ? v * p * p / (2 * a) : p > 1 - a ? 1 - v * (1 - p) ** 2 / (2 * a) : v * (p - a / 2); };

let eyes = 54, box = null, list = [], at = -1, now = null, t = 0, name, dim;
const path = (w, f) => { const curve = k => new w.THREE.CatmullRomCurve3(f.keys.map(q => new w.THREE.Vector3(...q[k])), false, 'centripetal'); return { ...f, pos: curve('pos'), look: curve('look') }; };

function next(w) {
  if (++at >= list.length) return close(w); const [id, title] = list[at];
  now = path(w, FLIGHTS[id]); t = 0; w.hour = now.hour; name.textContent = T(title); follow(w);
}
// The place of the camera at this moment. With less motion, it stands still at one place after another.
function place(w) {
  const p = Math.min(1, t / now.seconds), n = now.keys.length, still = Math.min(n - 1, Math.floor(p * n)), u = w.calm ? still / (n - 1) : now.pos.getUtoTmapping(glide(p));
  const i = Math.min(n - 2, Math.floor(u * (n - 1))), k = u * (n - 1) - i; eyes = now.keys[i].fov + (now.keys[i + 1].fov - now.keys[i].fov) * k;
  return { from: now.pos.getPoint(u), to: now.look.getPoint(u) };
}
function follow(w) { const { from, to } = place(w), dx = from.x - to.x, dz = from.z - to.z, d = Math.hypot(dx, dz) || 1; w.put(from.x + dx / d * 4, from.z + dz / d * 4, Math.atan2(dx, dz)); w.body.visible = false; }
function shoot(w, cam) {
  if (!now) return true; const { from, to } = place(w), tall = cam.aspect < 1; cam.position.copy(from); cam.lookAt(to);
  cam.fov = tall ? Math.min(84, eyes * 1.35) : eyes; cam.updateProjectionMatrix(); return true;
}
function open(w) {
  const all = SETS[w.choice.building.id]; if (!all || box) return; list = all; at = -1;
  w.film.open({ x: 0, y: 0, w: 1, h: 1 }); w.film.camera = cam => shoot(w, cam);
  box = el('div', 'film flight'); dim = el('i'); name = el('p'); const acts = el('div'), stop = el('button', '', 'Close'); stop.type = 'button'; stop.onclick = () => close(w);
  if (list.length > 1) { const on = el('button', '', 'Next'); on.type = 'button'; on.onclick = () => next(w); acts.append(on); } acts.append(stop); box.append(dim, name, acts); document.body.append(box); next(w); stop.focus({ preventScroll: true });
}
function close(w) { if (!box) return; box.remove(); box = now = null; delete w.film.camera; w.film.close(); }

const system = {
  id: 'flight',
  home: { group: 'Films', groupWhat: 'The building from every side', text: 'Fly around the building and in', what: 'Fly around the building and in', go: open },
  start(w) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./flight.27f6836e79.css', import.meta.url).href; document.head.append(css);
    addEventListener('keydown', e => { if (box && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(w); } }, true);
  },
  tick(dt, w) {
    if (!now) return; t += dt; if (t >= now.seconds) return next(w); follow(w);
    dim.style.opacity = 1 - ease(0, 1.4, t) * ease(0, 1.4, now.seconds - t); name.style.opacity = ease(1, 2.2, t) * (1 - ease(5, 6.2, t));
  },
};
export default { id: 'flight', systems: [system] };
