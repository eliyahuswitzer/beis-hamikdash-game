import { maamad } from './mission.js';
import { games } from './days.js';
// The anshei ma'amad: Yisraelim who stand by the korbanos of the tzibbur for everybody else.
const h = (w, id) => w.helper(id);
export default {
  id: 'maamad', missions: [maamad], games,
  effects: {
    'maamad-follow'(w) { h(w, 'talker')?.go([[18, 74], [6, 70], [-3, 72]], 6); },
    'maamad-call'(w) { w.wait(1.2).then(() => h(w, 'officer')?.say('Stand, kohanim, to the avodah! Leviim, to the duchan! Yisrael, to the maamad!')); },
    'maamad-evening'(w) { const from = w.hour; for (let i = 1; i <= 12; i++) w.wait(i * .5).then(() => { w.hour = from + (11.8 - from) * i / 12; }); },
  },
};
