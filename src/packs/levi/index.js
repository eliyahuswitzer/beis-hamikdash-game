import { SHIR, shirGame, shirRehearsal } from './shir.js';
import { singer } from './singer.js';
import { gates, closing } from './gates.js';
import { gateGames, kiponus, setGate } from './push.js';
import { watch, awake } from './watch.js';
import { scenes, shows, props, cues } from './scenes.js';
import { night } from '../../games/kit.js';
import { helpers } from './place.js';
// The Levi on a weekday: a singer, a gatekeeper and a guard. SHIR and shirSteps in shir.js also serve Shabbos and the Yamim Tovim.
// Nobody walks around inside with his staff, his pouch or his shoes (Rambam, Beis Habechirah 7:2).
const bare = g => { const k = g?.userData.kit; if (k) for (const o of [k.staff, k.pouch, ...k.shoes || []]) if (o) o.visible = false; };
const h = (w, id) => w.helper(id);
export default {
  id: 'levi',
  roles: [{ id: 'levi', name: 'Levi', ready: true, body: 'levi', enter: ['har', 'cheil', 'nashim', 'yisrael'], start: 'leviStart', title: 'What is your work today?' }],
  missions: [singer, gates, closing, watch], scenes, shows, props, cues,
  games: [...Object.values(SHIR).map(shirGame), shirRehearsal, ...gateGames, awake],
  effects: {
    'levi-call'(w) { w.wait(1.2).then(() => { h(w, 'officer')?.say('Stand, kohanim, to the avodah! Leviim, to the duchan! Yisrael, to the maamad!'); }); },
    'levi-crash'(w) { w.wait(2).then(() => { w.sound.fx('clang', { vol: 1.4, rate: .7 }); w.wait(.25).then(() => w.sound.fx('gasp')); }); },
    'levi-trumpets'() { },
    'levi-off'() { },
    'levi-word'(w) { w.wait(1.5).then(() => { h(w, 'officer')?.say('Open the gates!'); return w.wait(1.6); }).then(() => w.sound.fx('trumpets')); },
    'levi-search'(w) { h(w, 'late')?.pose('stoop', .9); },
    'levi-lateout'(w) { const f = h(w, 'late'); f?.pose(null); f?.go([[-272, 66], [-284, 67], [-298, 70]], 6); },
    'levi-closeword'(w) { w.wait(2.2).then(() => h(w, 'officer')?.say('Close the gates!')); },
    'levi-guardcomes'(w) { h(w, 'guard')?.go([[-266, 72]], 4); h(w, 'officer')?.go([[-264, 60], [-261, 79]], 7); },
    'levi-visitor'(w) { h(w, 'singer')?.go([[-240, 20]], 5); h(w, 'traveler')?.go([[-284, 68], [-270, 69]], 4); },
    'levi-mourner'(w) { bare(h(w, 'traveler')?.g); h(w, 'traveler')?.go([[-270, 90], [-250, 150]], 4); h(w, 'mourner')?.go([[-284, 67], [-270, 65]], 3); },
    'levi-comforted'(w) { h(w, 'mourner')?.go([[-272, 40], [-250, -30]], 2.6); },
    'levi-snore'(w) { h(w, 'sleeper')?.pose('stoop', .35); h(w, 'sleeper')?.say('Zzz. Hakol... zzz... shalom.'); },
    'levi-awake'(w) { h(w, 'sleeper')?.pose(null); h(w, 'sleeper')?.say('I was not asleep. I was guarding with my eyes closed.'); },
    'levi-ish'(w) { h(w, 'torch')?.put(-130, 157, 0); h(w, 'ish')?.put(-128, 154, 0); /* close by, so that he is here when the player looks up */ h(w, 'torch')?.go([[-110, 152.4]], 6.5); h(w, 'ish')?.go([[-107.4, 149.4]], 6); },
    'levi-ishgoes'(w) { h(w, 'ish')?.go([[-124, 158], [-186, 158]], 5); h(w, 'torch')?.go([[-126, 156], [-188, 156]], 5); },
    'levi-dawn'(w) { const from = w.hour; for (let i = 1; i <= 12; i++) w.wait(i * .5).then(() => { w.hour = from + (22.9 - from) * i / 12; }); },
  },
  systems: [{ id: 'levi-people', // hands the people of the mission to the scenes, opens the gate before the evening, and makes it dark at night
    start(w) { w.on('mission', () => { helpers.clear(); this.fresh = true; }); },
    tick(dt, w) {
      if (this.fresh && w.def) { this.fresh = false; if (w.def.id === 'levi-closing') { const d = kiponus(w.scene); if (d) setGate(d, 1); } }
      if (w.def?.helpers) for (const q of w.def.helpers) if (!helpers.has(q.id)) { const f = w.helper(q.id); if (f?.g) helpers.set(q.id, f.g); }
      // Until the light follows the hour by itself, the night guard borrows the night of the small games.
      const dark = w.mission && w.def?.id === 'levi-watch' && w.hour > 13 && w.hour < 22.5, a = w.plan?.spots.altarFire;
      if (dark && !this.dark) { const group = new w.THREE.Group(), s = w.plan.spots['levi-post']; w.scene.add(group); this.dark = { group, n: night({ THREE: w.THREE, group, rand: Math.random }, a, { x: s.x + 3, y: 5, z: s.z + 4 }), t: 0 }; }
      if (!dark && this.dark) { this.dark.n.end(); w.scene.remove(this.dark.group); this.dark = null; }
      if (this.dark) { this.dark.t += dt; this.dark.n.torch.intensity = 38; this.dark.n.flicker(this.dark.t); const t = w.helper('torch'); if (t?.g && this.dark.n.torch) { const me = w.me, near = Math.hypot(t.g.position.x - me.x, t.g.position.z - me.z) < 30 ? t.g.position : me; this.dark.n.torch.position.set(near.x + 1, near.y + 4.5, near.z + 1); } }
      if (w.def?.inside && w.mission) for (const g of [w.body, ...w.def.helpers?.map(q => w.helper(q.id)?.g) || []]) bare(g);
    } }],
};
