// A small game: the cloud has lifted and the camp is about to travel. Each part of the Mishkan goes to the family of Leviim that carries it.
// Kehas carry on the shoulder, Gershon have two wagons and Merari four (Bamidbar 3:25-37, 4:4-33, 7:6-9).
// The cords and the pegs are left out, because both Gershon and Merari have some of them (Rashi, Bamidbar 4:32). The kiyor is left out, because these pesukim do not name it.
const S = 'https://www.sefaria.org/', SRC = { kehas: ['Bamidbar 3:31, 4:4-15', S + 'Numbers.4.4-15'], gershon: ['Bamidbar 3:25-26, 4:24-26', S + 'Numbers.4.24-26'], merari: ['Bamidbar 3:36-37, 4:31-32', S + 'Numbers.4.31-32'], wagons: ['Bamidbar 7:6-9', S + 'Numbers.7.6-9'] };
export const FAMILIES = { kehas: 'Kehas, on the shoulder', gershon: 'Gershon, on two wagons', merari: 'Merari, on four wagons' };
export const LOADS = [
  { name: 'The aron', who: 'kehas', why: 'Aharon and his sons cover it with the paroches first, and then the sons of Kehas carry it.', view: [[-71, 4, 25], [-75, 1.6, 25]] },
  { name: 'The shulchan', who: 'kehas', why: 'It is covered, and carried by its poles.', view: [[-58, 3.5, 25], [-65, 1.5, 23]] },
  { name: 'The menorah', who: 'kehas', why: 'It is wrapped and put on a carrying frame.', view: [[-58, 3.5, 25], [-65, 2, 27.5]] },
  { name: 'The golden Mizbeach', who: 'kehas', why: 'It is covered, and carried by its poles.', view: [[-56, 3.5, 25], [-62.5, 1.5, 25]] },
  { name: 'The Mizbeach of copper', who: 'kehas', why: 'Both altars are in the charge of Kehas.', view: [[-10, 6, 36], [-25, 5, 25]] },
  { name: 'The paroches', who: 'kehas', why: 'It is taken down to cover the aron, and goes with it.', view: [[-56, 4, 25], [-70, 4, 25]] },
  { name: 'The woven curtains of the Mishkan', who: 'gershon', why: 'Every curtain and cover is in the charge of Gershon.', view: [[-52, 3, 25], [-66, 9.5, 25]] },
  { name: 'The curtains of goat hair', who: 'gershon', why: 'Every curtain and cover is in the charge of Gershon.', view: [[-94, 9, 6], [-70, 5, 22]] },
  { name: 'The covers of skin', who: 'gershon', why: 'Every curtain and cover is in the charge of Gershon.', view: [[-40, 34, 52], [-66, 9, 25]] },
  { name: 'The screen at the entrance of the Ohel Moed', who: 'gershon', why: 'The screens go with the curtains.', view: [[-36, 4, 25], [-50, 4, 25]] },
  { name: 'The hangings of the courtyard', who: 'gershon', why: 'The hangings go with the curtains.', view: [[-20, 5, 12], [-60, 6, 0]] },
  { name: 'The screen of the gate of the courtyard', who: 'gershon', why: 'The screens go with the curtains.', view: [[26, 5, 28], [0, 6, 25]] },
  { name: 'The planks of the Mishkan', who: 'merari', why: 'The heavy frame is in the charge of Merari, who are given the most wagons.', view: [[-94, 9, 6], [-70, 5, 22]], frame: true },
  { name: 'The bars of the planks', who: 'merari', why: 'The bars go with the planks.', view: [[-90, 7, 8], [-70, 5, 21]], frame: true },
  { name: 'The silver sockets', who: 'merari', why: 'The sockets go with the planks.', view: [[-66, 2, 10], [-66, .5, 19]], frame: true },
  { name: 'The pillars of the courtyard and their sockets', who: 'merari', why: 'The pillars and their sockets are in the charge of Merari.', view: [[-20, 5, 12], [-60, 6, 0]] },
];
import { look } from './decorate.js'; // the covers are lifted while a question is about what they hide
export const medal = (right, of, seconds) => right === of && seconds < of * 4 ? 'gold' : right >= of - 2 ? 'silver' : right >= of / 2 ? 'bronze' : '';
export default {
  id: 'mishkan-journey', name: 'The camp travels', what: 'Give each part of the Mishkan to the Leviim who carry it', kind: 'puzzle', role: 'levi', building: 'mishkan', goal: 'Who carries it?',
  start(api) {
    const n = 10, order = []; { const left = [...LOADS]; while (order.length < n) order.push(left.splice(Math.floor(api.rand() * left.length), 1)[0]); }
    let i = -1, right = 0, time = 0, asking = false; api.walk?.(false); api.crowd?.(false);
    const end = () => { look.frame = false; api.camera?.(null); api.finish({ medal: medal(right, n, time), title: right === n ? 'The camp is ready to travel' : 'The camp travels, a little mixed up', lines: [`You gave ${right} of ${n} to the right family.`, 'Kehas carry the holiest things on the shoulder. Gershon take the curtains on two wagons, and Merari the frame on four.'], src: [SRC.kehas, SRC.gershon, SRC.merari, SRC.wagons], score: right, show: `${right} of ${n}` }); };
    const next = () => { if (++i >= n) return end(); const q = order[i]; asking = true; look.frame = !!q.frame; if (q.view) api.camera?.({ pos: q.view[0], look: q.view[1] }); api.banner('The camp travels', `${i + 1} of ${n}`);
      api.ask(q.name, 'Who carries it on the journey?', Object.entries(FAMILIES).map(([id, text]) => ({ text, go: () => { asking = false; const ok = id === q.who; if (ok) right++; api.fx(ok ? 'chime' : 'tap'); api.score?.(right * 10);
        api.ask(ok ? 'That is right' : `No. It goes to ${FAMILIES[q.who].split(',')[0]}`, q.why, [{ text: 'Next', go: next }], null, [SRC[q.who]]); } })), null, null); };
    api.ask('The cloud has lifted', 'The camp is about to travel. Aharon and his sons have covered the holy vessels, and now every part of the Mishkan goes to the Leviim who carry it. Ten parts will come up. Give each one to the right family.', [{ text: 'Begin', go: next }], null, [SRC.wagons]);
    return { tick(dt) { if (asking) time += dt; }, end() { look.frame = false; api.camera?.(null); } };
  },
};
