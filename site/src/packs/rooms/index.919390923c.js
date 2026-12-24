import { moked } from './moked.js';
import { life } from './life.js';
import { nightMission, effects } from './night.js';
import * as av from './avtinas.js';
import * as wood from './wood.js';
import { telaim, lechem, stones, more } from './chambers.js';
import { scenes, shows, props } from './scenes.js';
// Rooms of the Beis Hamikdash that the player can walk into. What is a guess, and what needs a rav, is in NOTES.md.
const s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
export default {
  id: 'rooms', missions: [nightMission, telaim, lechem, stones, av.ketores, wood.etzim], effects: { ...effects, ...more, ...av.effects, ...wood.effects }, scenes: { ...scenes, ...av.scenes, ...wood.scenes }, shows: { ...shows, ...av.shows, ...wood.shows }, props,
  rooms: [{ building: 'sheini', place(p, prefs, w) { moked(p, prefs, w); av.avtinas(p, prefs); wood.chamber(p); torchlight(p, w); } }],
  systems: [life, av.works, wood.yard, { id: 'rooms-torches', tick(dt, w) { if (!['moked-night', 'rooms-telaim'].includes(w.def?.id)) return; for (const id of ['east', 'west', 'torch']) { const q = w.helper(id); if (!q || id !== 'torch' && !q.g.userData.torch) continue; let t = q.g.userData.flame; if (!t) { t = q.g.userData.flame = props['rooms-torch'](); t.position.set(.72, 2.35, .5); q.g.add(t); } w.acts.reach(q.g, 'R', q.g.localToWorld(new w.THREE.Vector3(.72, 2.2, .5)), 1); } } }],
  sources: {
    avtinas: { ref: 'Tamid 1:1; Rambam 8:5; Yoma 38a', status: 'read', say: 'The family of Avtinas made the ketores in an upper room beside one of the gates of the Azarah. The Yerushalmi says that it was at the Water Gate, in the south. Young kohanim kept guard there at night.' },
    etzim: { ref: 'Middos 2:5; Rambam 5:8', status: 'read', say: 'In the northeast corner of the Ezras Nashim, kohanim with a mum looked through the wood for the Mizbeach. A log with a worm in it was not fit. The four corner chambers had no roof.' },
    mokedrooms: { ref: 'Middos 1:6; Rambam 5:10', status: 'read', say: 'Four chambers opened into the Beis HaMoked, two on the holy side and two not: the lambs in the southwest, the makers of the lechem hapanim in the southeast, the stones of the Mizbeach in the northeast, and the way down to the immersion in the northwest. Tamid 3:3 lists them differently.' },
    mokedline: { ref: 'Middos 1:6 with Rambam’s commentary', status: 'read', say: 'Something called pispasin showed where the holy half of the hall began. The Rambam explains it as a pattern set into the floor, and the Bartenura as the ends of beams.' },
    mokeddoors: { ref: 'Middos 1:7', status: 'read', say: 'The Beis HaMoked had two gates, one to the Cheil and one to the Azarah. The gate to the Azarah had a small door in it, and they went in through that to look over the Azarah.' },
    mokedguard: { ref: 'Tamid 1:1; Rambam 8:5-6', status: 'read', say: 'The elders of the beis av slept on the tiers of stone around the hall, with the keys of the Azarah, and the young kohanim on the floor. Nobody slept in a bed or in the bigdei kehunah.' },
    mesibah: { ref: 'Tamid 1:1; Rambam 5:11', status: 'read', say: 'A winding tunnel went under the Beis Hamikdash to the place of immersion, with lamps burning on both sides. A fire was there to get warm. Its exact path here is a guess.' },
    telaim: { ref: 'Arachin 2:5', status: 'read', say: 'There were never fewer than six lambs here that had been checked for the tamid.' },
    avanim: { ref: 'Middos 1:6', status: 'read', say: 'The Chashmonaim put away the stones of the Mizbeach here, after the kings of Greece had defiled them.' },
  },
};
// Whoever carries a torch has light around him in the Azarah. The game has one light for all the rooms, so this one takes its turn only while the torch is lit.
function torchlight(p, w) {
  if (!w) return; const lit = () => w.carry === 'rooms-torch' && w.def?.id === 'moked-night';
  for (const z of ['kohanim', 'between', 'yisrael', 'south']) p.glow.unshift({ get zone() { return lit() ? z : ''; }, get x() { return w.me.x + Math.cos(w.me.face) * .8 - Math.sin(w.me.face) * .8; }, get y() { return w.me.y + 4.6; }, get z() { return w.me.z - Math.sin(w.me.face) * .8 - Math.cos(w.me.face) * .8; }, color: '#ffa65a', power: 55, dark: .95 });
}
