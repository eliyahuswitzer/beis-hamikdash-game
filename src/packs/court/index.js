import { Seats } from './seats.js';
import { Law } from './law.js';
import { TALK } from './texts.js';
// The Sanhedrin in Lishkas HaGazis, and what follows when the player goes in where he may not. The room itself belongs to the building.
let seats, law, t = 0, ready = true;
const talk = w => { const ask = (text, src) => { seats.say(text); w.ask('The Sanhedrin', `“${text}”`, [...TALK.list.map(([q, a, s]) => ({ text: q, go: () => { w.answer(q); ask(a, s); } })), { text: 'Thank them, and step back', esc: true, go: () => { seats.say(TALK.bye); w.ui.say(`“${TALK.bye}”`); } }], null, src); }; ask(TALK.hello, TALK.list[0][2]); };
const visit = start => () => ({ id: 'court-visit', title: 'Visit the Sanhedrin', finished: 'You have seen where the Sanhedrin sits', start, sheep: 'away', intro: 'The Sanhedrin sits in Lishkas HaGazis, from the morning tamid until the afternoon tamid. Go in, and ask them something.', introSrc: [['Rambam, Sanhedrin 14:12', 'https://www.sefaria.org/Mishneh_Torah%2C_The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction.14.12'], ['Rambam, Sanhedrin 3:1', 'https://www.sefaria.org/Mishneh_Torah%2C_The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction.3.1']],
  steps: [{ id: 'court-come', type: 'reach', at: 'court', points: 10, title: 'Go to the Sanhedrin in Lishkas HaGazis', done: 'They have seen you come in.', src: [['Rambam, Sanhedrin 14:12', 'https://www.sefaria.org/Mishneh_Torah%2C_The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction.14.12'], ['Rambam, Sanhedrin 3:1', 'https://www.sefaria.org/Mishneh_Torah%2C_The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction.3.1']] },
    { id: 'court-go', type: 'do', at: 'court', points: 5, hold: 1, anim: 'stoop', verb: 'Take leave of them', title: 'Ask them what you like, and then take leave of them', done: 'You asked, and they answered.', src: [['Rambam, Mamrim 1:1', 'https://www.sefaria.org/Mishneh_Torah%2C_Rebels.1.1']] }] });
const entry = (role, start) => ({ id: `court-visit-${role}`, building: 'sheini', role, day: 'chol', name: 'Visit the Sanhedrin', what: 'See where they sit, and ask them something', make: visit(start) });
export default {
  id: 'court',
  missions: [entry('yisrael', 'courtStart'), entry('kohen', 'kohenStart')],
  systems: [{ id: 'court',
    start(w) { seats = new Seats(w); law = new Law(w, seats); w.law = { cross: (...a) => law.cross(...a), trial: (answer, rule, show) => law.deed(answer, rule, show), seats }; w.on('build', () => { law.cancel(); law.nav = null; seats.clear(); }); for (const e of ['rewind', 'mission', 'home']) w.on(e, () => law.cancel()); },
    tick(dt, w) {
      t += dt; const goral = !!w.ui.on.aside?.(); law.tick(dt, t); seats.tick(dt, t, law.busy, goral); const c = w.plan?.court; if (!c || goral || law.busy || law.now || w.def?.day === 'story') return; // in a story they have something else to talk about
      // Whoever steps up before them is spoken to, once each time he comes.
      const d = Math.hypot(w.me.x - c.stand.x - .6, w.me.z - c.stand.z); if (d > 6) ready = true; else if (d < 2 && ready && w.live && seats.sits && w.me.y > c.y - 1) { ready = false; talk(w); }
    },
    save: () => law.save(), load: d => law.load(d) }],
};
