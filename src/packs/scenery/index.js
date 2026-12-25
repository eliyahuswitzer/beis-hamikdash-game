import { install as makeFire } from './fire.js';
import { install as makeSmoke } from './smoke.js';
import { marble } from './marble.js';
import { hangings } from './hangings.js';
import { vessels } from './vessels.js';
import { land, findOriginalLand } from './yerushalayim.js';
// A richer fire and column of smoke on the Mizbeach, a fuller Yerushalayim around the Bayis Sheini, cut marble on its Heichal, a finer Shulchan and golden Mizbeach, and linen that moves around the Mishkan.
// They take the place of the plain ones after a building is built; if one fails, the plain one stays.
const small = () => Math.min(innerWidth, innerHeight) < 600;
let fire = null, smoke = null, city = null, light = null, walls = null, linen = null, laid = 0;
const attempt = f => { try { return f(); } catch (e) { console.warn('scenery:', e); return null; } };

// The light of the game's own fire. Its group also receives whatever is laid on the pile.
const altarLight = (w, at) => { let l = null; w.scene.traverse(o => { if (o.isPointLight && Math.abs(o.position.x - at.x) < 1.5 && Math.abs(o.position.z - at.z) < 1.5) l ||= o; }); return l; };

function build(w) {
  fire?.remove(); smoke?.remove(); linen?.remove(); fire = smoke = light = linen = null;
  const at = w.plan.spots.altarFire, quality = small() ? 0 : 2;
  if (at) {
    light = altarLight(w, at);
    fire = attempt(() => makeFire(w, { quality: small() ? 1 : 2 })); smoke = attempt(() => makeSmoke(w, { quality }));
    if (smoke) light?.parent?.children.forEach(o => { if (o.isSprite) o.visible = false; }); // the plain smoke stands at zero until the first frame, so it is found by its group
    laid = light?.parent?.children.length || 0;
  }
  const plain = findOriginalLand(w.scene), here = w.choice.building.id === 'sheini';
  if (here && !city) { city = attempt(() => land(w.THREE, w.mats, w.plan, { quality })); if (city) w.scene.add(city); }
  if (city) city.visible = here;
  walls?.show(here); attempt(() => vessels(w, quality)); linen = attempt(() => hangings(w, quality));
  if (plain) plain.visible = !(here && city);
}

const system = {
  id: 'scenery',
  start(w) { walls = attempt(() => marble(w)); w.on('build', () => build(w)); if (w.plan) build(w); },
  tick(dt, w) {
    if (fire && light?.parent) {
      const n = light.parent.children.length; if (n > laid) { fire.burn(1); smoke?.boost(.6); } laid = n;
    }
    fire?.tick(dt); smoke?.tick(dt); linen?.tick(dt);
    if (city?.visible) { city.setHour(w.hour); city.updateLOD(w.cam.position); }
  },
};
export default { id: 'scenery', systems: [system] };
