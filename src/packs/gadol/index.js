import { morning, chavitin, chosen } from './missions.js';
import { dress, halves, state, GOLD } from './dress.js';
import { scenes, shows, props, cues } from './scenes.js';
import { helpers } from './place.js';
import { choshen } from './choshen.js';
import * as U from './urim.js';
// The Kohen Gadol on a weekday. Yom Kippur, and the white garments, are in the pack of the Yamim Tovim.
export default {
  id: 'gadol',
  roles: [{ id: 'gadol', name: 'Kohen Gadol', ready: true, body: 'gadol', enter: ['har', 'cheil', 'nashim', 'yisrael', 'kohanim', 'south', 'between', 'ulam', 'gazis'], start: 'gadolStart', title: 'What do you wish to do today?' }],
  missions: [morning, chavitin, ...chosen, U.urim], scenes: { ...scenes, ...U.scenes }, shows: { ...shows, ...U.shows }, props, cues: { ...cues, ...U.cues }, games: [dress, halves, choshen],
  effects: { ...U.effects,
    'gadol-gold'(w) { w.body?.userData.wear?.(GOLD); },
    'gadol-aside'(w) { const { x, z } = w.me; [['right', -5], ['left', 5], ['behind', 8]].forEach(([id, d]) => w.helper(id)?.go([[x + 1, z + d], [x - 1, z + d]], 5)); }, // so that they don't stand between him and the way out
    'gadol-others'(w) { ['right', 'left', 'behind'].forEach((id, i) => w.wait(i * .7).then(() => w.helper(id)?.go([[-86, 67.5 + (i - 1) * 2], [-104, 67.5 + (i - 1) * 2]], 4))); },
    'gadol-segan'(w) { const z = w.plan.levels.AZ; const s = w.plan.spots; w.helper('segan')?.go([[-60, 100], [s['gadol-ramp'].x + 3, z + 60], [s['gadol-ramp'].x + 2.4, z + 44]], 8); w.helper('first')?.go([[-40, z + 62], [-40, z + 30], [-41.5, z + 26]], 5); },
    'gadol-wine'(w) { w.carry = 'jug'; },
  },
  systems: [{ id: 'gadol-people',
    start(w) { w.on('mission', () => { helpers.clear(); state.body = w.body; state.world = w; this.worn = null; }); w.on('build', () => { this.worn = null; }); },
    tick(dt, w) {
      state.body = w.body; const at = w.def?.steps?.findIndex(s => s.game === 'gadol-dress' || s.dresses) ?? -1, i = w.mission?.i ?? -1, want = i === at && at >= 0 ? null : i < at ? 'plain' : 'gold';
      if (w.choice.role.id === 'gadol' && want && want !== this.worn) { this.worn = want; w.body?.userData.wear?.(want === 'gold' ? GOLD : []); } // before he has been dressed he comes in plain clothes, also after going back in time
      if (w.def?.helpers) for (const q of w.def.helpers) if (!helpers.has(q.id)) { const f = w.helper(q.id); if (f?.g) { helpers.set(q.id, f.g); if (q.id === 'king') U.crown(f.g); if (q.id === 'general' || q.id === 'guard') U.dye(f.g, '#7a4a2c', '#5a3420'); } } } }],
};
