import { moked } from './moked.js';
import { life } from './life.js';
import { nightMission, effects } from './night.js';
import * as av from './avtinas.js';
import * as wood from './wood.js';
import * as pin from './dresser.js';
import * as wet from './parvah.js';
import * as bakers from './bakers.js';
import * as well from './golah.js';
import * as nashim from './nashim.js';
import * as stores from './stores.js';
import { telaim, lechem, stones, more } from './chambers.js';
import { scenes, shows, props } from './scenes.js';
// Rooms of the Beis Hamikdash that the player can walk into. What is a guess, and what needs a rav, is in NOTES.md.
const s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
export default {
  id: 'rooms', missions: [nightMission, telaim, lechem, stones, av.ketores, wood.etzim, pin.dressing, wet.hides, well.water, nashim.nazirDay, stores.wine, stores.salting], effects: { ...effects, ...more, ...av.effects, ...wood.effects, ...pin.effects, ...wet.effects }, scenes: { ...scenes, ...av.scenes, ...wood.scenes, ...pin.scenes, ...wet.scenes, ...well.scenes, ...nashim.scenes, ...stores.scenes }, shows: { ...shows, ...av.shows, ...wood.shows, ...pin.shows, ...wet.shows, ...well.shows, ...nashim.shows, ...stores.shows }, props: { ...props, ...pin.props, ...well.props, ...nashim.props, ...stores.props },
  rooms: [{ building: 'sheini', place(p, prefs, w) { moked(p, prefs, w); av.avtinas(p, prefs); wood.chamber(p); pin.chamber(p); wet.chamber(p); well.chamber(p); bakers.chamber(p); nashim.chamber(p); stores.chamber(p); torchlight(p, w); } }],
  systems: [life, av.works, wood.yard, pin.wardrobe, wet.works, well.works, bakers.works, nashim.rooms, stores.rooms, { id: 'rooms-torches', tick(dt, w) { if (!['moked-night', 'rooms-telaim'].includes(w.def?.id)) return; for (const id of ['east', 'west', 'torch']) { const q = w.helper(id); if (!q || id !== 'torch' && !q.g.userData.torch) continue; let t = q.g.userData.flame; if (!t) { t = q.g.userData.flame = props['rooms-torch'](); t.position.set(.72, 2.35, .5); q.g.add(t); } w.acts.reach(q.g, 'R', q.g.localToWorld(new w.THREE.Vector3(.72, 2.2, .5)), 1); } } }],
  sources: {
    avtinas: { ref: 'Tamid 1:1; Rambam 8:5; Yoma 19a and 38a; Yerushalmi Yoma 1:5', status: 'read', say: 'The family of Avtinas made the ketores, and had an upper room beside one of the gates of the Azarah. It is in the south here, by the Yerushalmi. The Bavli leans to the north. The Rambam writes that all the work of the ketores was done inside the Azarah, so how much was done up here is not clear. Young kohanim kept guard there at night.' },
    parvah: { ref: 'Middos 5:3; Yoma 3:3; Rambam 5:17', status: 'read', say: 'The hides of the korbanos were salted in Lishkas HaParvah. On its roof was the place where the Kohen Gadol immersed on Yom Kippur, and a winding stair went up to it from Lishkas HaMedichin, where the insides of the korbanos were washed.' },
    chavitin: { ref: 'Middos 1:4; Rambam 5:17', status: 'read', say: 'Every day the Kohen Gadol brings chavitin, half in the morning and half in the evening. The chamber of those who make them was at Shaar Nikanor, across from the chamber of Pinchas the dresser.' },
    golah: { ref: 'Middos 5:4; Rambam 5:17', status: 'read', say: 'A well was dug here, with a wheel over it, and from it there was water for the whole Azarah. The Bartenura explains the name: those who came back from the golah dug it.' },
    pinchas: { ref: 'Middos 1:4; Rambam 5:17; Klei Hamikdash 8:8', status: 'read', say: 'Two chambers were at Shaar Nikanor, one on each side: the chamber of Pinchas, who was in charge of the garments, and the chamber of the makers of the chavitin. The Rambam writes of ninety-six windows in the Mikdash for the garments, four for each mishmar.' },
    etzim: { ref: 'Middos 2:5; Rambam 5:8', status: 'read', say: 'In the northeast corner of the Ezras Nashim, kohanim with a mum looked through the wood for the Mizbeach. A log with a worm in it was not fit. The four corner chambers had no roof.' },
    nezirim: { ref: 'Middos 2:5; Rambam 5:8; Nezirus 8:3', status: 'read', say: 'In the southeast corner of the Ezras Nashim the nezirim cooked their shelamim, shaved their hair, and threw it on the fire under the pot. The chamber had no roof.' },
    metzoraim: { ref: 'Middos 2:5; Rambam 5:8; Mechusrei Kapparah 4:1', status: 'read', say: 'In the northwest corner of the Ezras Nashim was the chamber of the metzoraim. They immersed here on the eighth day, before they went to stand at Shaar Nikanor.' },
    shmanya: { ref: 'Middos 2:5; Rambam 5:8; Divrei Hayamim I 9:29', status: 'read', say: 'In the southwest corner of the Ezras Nashim they kept the wine and the oil, and it was called Lishkas Beis Shmanya. Rabbi Eliezer ben Yaakov said that he had forgotten what this chamber was for, and Abba Shaul said it. Leviim were in charge of the wine and the oil.' },
    melach: { ref: 'Middos 5:3; Rambam 5:17; Menachos 21b; Issurei Mizbeach 5:13', status: 'read', say: 'In Lishkas HaMelach they kept the salt for the korbanos, and the public paid for it. Salt was given in three places: here, on the ramp, and on the top of the Mizbeach. The Gemara has the hides salted here, and the Mishnah in Middos has them salted in Lishkas HaParvah. The Rambam writes both.' },
    mokedrooms: { ref: 'Middos 1:6; Rambam 5:10', status: 'read', say: 'Four chambers opened into the Beis HaMoked, two on the holy side and two not: the lambs in the southwest, the makers of the lechem hapanim in the southeast, the stones of the Mizbeach in the northeast, and the way down to the immersion in the northwest. Tamid 3:3 lists them differently.' },
    mokedline: { ref: 'Middos 1:6 with the commentaries', status: 'read', say: 'Something called pispasin divided the holy part from the rest. The Rambam describes a small lattice of reeds or wood set on the floor, and the Bartenura the ends of beams. That half of the hall itself was holy is from Rashi (Yoma 15b).' },
    mokeddoors: { ref: 'Middos 1:7', status: 'read', say: 'The Beis HaMoked had two gates, one to the Cheil and one to the Azarah. The gate to the Azarah had a small door in it, and they went in through that to look over the Azarah.' },
    mokedguard: { ref: 'Tamid 1:1; Rambam 8:5-6', status: 'read', say: 'The elders of the beis av slept on the tiers of stone around the hall, with the keys of the Azarah, and the young kohanim on the floor. Nobody slept in a bed or in the bigdei kehunah.' },
    mesibah: { ref: 'Tamid 1:1; Rambam 5:11', status: 'read', say: 'A winding tunnel went under the Beis Hamikdash to the place of immersion, with lamps burning on both sides. A fire was there to get warm. Its exact path here is a guess.' },
    telaim: { ref: 'Arachin 2:5', status: 'read', say: 'There were never fewer than six lambs here that had been checked for the tamid.' },
    avanim: { ref: 'Middos 1:6', status: 'read', say: 'The Chashmonaim put away the stones of the Mizbeach here, after the kings of Greece had defiled them.' },
  },
};
// Whoever carries a torch has light around him in the Azarah. The game has one light for all the rooms, so this one takes its turn only while the torch is lit.
function torchlight(p, w) {
  if (!w) return;
  // While the two torches are waiting inside the small door, the light is by them.
  p.glow.unshift({ get zone() { return w.def?.id === 'moked-night' && w.mission?.step?.id === 'torch' ? w.zone : ''; }, get x() { return p.moked.x; }, y: p.levels.EK + 6, z: 7, color: '#ffa65a', power: 80, dark: .95 });
  const lit = () => w.carry === 'rooms-torch' && w.def?.id === 'moked-night';
  for (const z of ['kohanim', 'between', 'yisrael', 'south']) p.glow.unshift({ get zone() { return lit() ? z : ''; }, get x() { return w.me.x + Math.cos(w.me.face) * .8 - Math.sin(w.me.face) * .8; }, get y() { return w.me.y + 4.6; }, get z() { return w.me.z - Math.sin(w.me.face) * .8 - Math.cos(w.me.face) * .8; }, color: '#ffa65a', power: 55, dark: .95 });
}
