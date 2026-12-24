// A Yisrael brings a lamb as an olas nedavah in the Mishkan, on an ordinary day in the midbar.
// The steps are the ones that a Yisrael does himself. Each has its source. What is a guess is listed in NOTES.md.
const S = 'https://www.sefaria.org/', MK = n => ['Rambam, Maaseh HaKorbanos 3:' + n, S + 'Mishneh_Torah%2C_Sacrificial_Procedure.3.' + n];
export const olah = {
  id: 'mishkan-yisrael-olah', sheep: 'follow', title: 'Bring your olah to the Mishkan',
  intro: 'You promised a lamb as an olah. The Mishkan stands in the middle of the camp. Follow the arrows and do each thing you are told.',
  introSrc: [['Vayikra 1:2, 1:10', S + 'Leviticus.1.10']],
  steps: [
    { id: 'mishkan-gate', type: 'reach', points: 10, title: 'Bring your lamb to the entrance of the courtyard, in the east', at: 'mishkan-gate', src: [['Shemos 27:13-16', S + 'Exodus.27.13-16']], done: 'The entrance is 20 amos wide, and its screen is woven of techeiles, argaman, tolaas shani and linen.' },
    { id: 'mishkan-court', type: 'reach', points: 10, title: 'Go in to the courtyard', at: 'mishkan-court', src: [['Rambam, Beis HaBechirah 7:11', S + 'Mishneh_Torah%2C_The_Chosen_Temple.7.11']], done: 'From the entrance of the courtyard inward is Machaneh Shechinah.' },
    { id: 'mishkan-semichah', type: 'do', points: 20, title: 'Stand behind your lamb on the north of the Mizbeach, and lean on its head with all your strength', at: 'lambSide', effect0: 'lambNorth', verb: 'Lean with both hands', hold: 3, anim: 'lean', show: 'lean', face: 'west', src: [['Vayikra 1:4, 1:11', S + 'Leviticus.1.4-11'], MK(13), MK(14)], done: 'The lamb stands in the north and faces west. You stand to its east and face west, with both hands between its horns.' },
    { id: 'mishkan-viduy', type: 'do', points: 10, title: 'Say viduy over your olah', at: 'lambSide', verb: 'Say viduy', script: 'viduy', hold: 2.5, anim: 'lean', show: 'viduy', face: 'west', src: [MK(14), MK(15)], done: 'Over an olah you say viduy for an asei you missed, or for a lav that is repaired by an asei.' },
    { id: 'mishkan-shechitah', type: 'do', points: 10, title: 'The shechitah is right here and right away. Call the kohen to do it', at: 'lambSide', verb: 'Call the kohen', hold: 0, perform: 9, show: 'shechitah', aim: 'lamb', face: 'west', effect: 'offered', src: [MK(12), ['Vayikra 1:11', S + 'Leviticus.1.11'], ['Rambam, Maaseh HaKorbanos 5:1', S + 'Mishneh_Torah%2C_Sacrificial_Procedure.5.1']], done: 'The shechitah is done at once, in the place of the semichah. The owner may do it himself, and here a kohen does it. From receiving the blood onward, only the kohanim do the avodah.' },
    { id: 'mishkan-stand', type: 'watch', points: 10, seconds: 8, title: 'Step back and stand by your korban', at: 'mishkan-stand', aim: 'fire', src: [['Taanis 4:2', S + 'Mishnah_Taanit.4.2']], done: 'Your olah has gone up on the Mizbeach.', during: 'Stand here while your korban is offered.' },
    { id: 'mishkan-leave', type: 'reach', points: 10, title: 'Go out by the entrance in the east', at: 'mishkan-leave', src: [['Shemos 27:13-16', S + 'Exodus.27.13-16']], done: 'You are back in the camp.' },
  ],
};

// A Kohen brings a Yisrael's olah on the Mizbeach of copper. The steps and the thoughts are those of the game's own korban, so the halachos stay in one place.
// Changed for the midbar: the names of places, no talk about towns, and no nesachim, because it is a machlokes whether an individual brought nesachim in the midbar (Kiddushin 37b).
import { kohenKorban } from '../../data/missions/kohen-korban.js';
const WORDS = [['who is waiting in the Ezras Yisrael', 'who is waiting inside the entrance of the courtyard'], ['Take a mizrak from the silver table', 'Take a mizrak from the table'], ['The vessels for the avodah wait on the silver table, west of the ramp.', 'The vessels of the Mizbeach are bowls, shovels, forks and pans of copper.'],
  ['from the marble table', 'from the table'], ['The marble table next to the ramp is for the pieces, and the silver one is for the vessels.', 'Now carry them up the ramp.'], ['outside the Azarah', 'outside the courtyard'], ['outside Yerushalayim', 'outside the camp'], ['the Azarah', 'the courtyard']];
const reword = v => typeof v === 'string' ? WORDS.reduce((t, [a, b]) => t.split(a).join(b), v) : Array.isArray(v) ? v.map(reword) : v && typeof v === 'object' && typeof v !== 'function' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, typeof q === 'function' ? q : reword(q)])) : v;
export function kohenOlah(seed, o = {}) {
  const d = kohenKorban(seed, 'olah', o), steps = d.steps.filter(s => !['jug', 'nesachim'].includes(s.id)).map(s => { s = reword(s); if (s.talk) { s.talk = { ...s.talk, geo: false }; delete s.talk.town; } if (s.id === 'mizrak' || s.id === 'emurim') s.src = [['Shemos 27:3', S + 'Exodus.27.3']]; return s; });
  steps.splice(steps.findIndex(s => s.id === 'salt'), 0, { id: 'mishkan-ramp', type: 'reach', points: 5, title: 'Go around to the foot of the ramp, on the south', at: 'mishkan-rampOn', src: [['Rashi, Shemos 27:5', S + 'Rashi_on_Exodus.27.5']], done: 'The ramp is smooth, without steps, and its foot comes close to the southern hangings.' });
  return { ...d, steps, place(plan) { if (!plan.hooks) for (const id of ['hang', 'flay', 'open']) { const i = steps.findIndex(s => s.id === id); if (i >= 0) steps.splice(i, 1); } }, intro: reword(d.intro), settle: picks => reword(d.settle(picks)) };
}
