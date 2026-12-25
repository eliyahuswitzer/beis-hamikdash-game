// A small game for a Levi: the camp has arrived, and the Mishkan is set up again.
// The sons of Gershon and Merari travel ahead and set up the Mishkan before the sons of Kehas arrive with the holy vessels (Bamidbar 10:17-21).
// The order asked here is the order in which Moshe set it up on the first day (Shemos 40:17-33). That the Leviim kept this order on every journey is not stated.
const S = 'https://www.sefaria.org/', E = (v, to = v) => [`Shemos 40:${v === to ? v : v + '-' + to}`, `${S}Exodus.40.${v === to ? v : v + '-' + to}`];
export const STAGES = [
  { name: 'The sockets, the planks, their bars and the pillars', src: E(18) },
  { name: 'The tent spread over the Mishkan, and its cover on top', src: E(19) },
  { name: 'The aron brought in, with the luchos in it and the kapores on it', src: E(20, 21) },
  { name: 'The paroches hung before the aron', src: E(21) },
  { name: 'The shulchan on the north side, and the bread set on it', src: E(22, 23) },
  { name: 'The menorah on the south side, and its lamps', src: E(24, 25) },
  { name: 'The golden Mizbeach before the paroches', src: E(26, 27) },
  { name: 'The screen at the entrance of the Mishkan', src: E(28) },
  { name: 'The Mizbeach of the olah, at the entrance', src: E(29) },
  { name: 'The kiyor between the Ohel Moed and the Mizbeach, and water in it', src: E(30, 32) },
  { name: 'The courtyard around, and the screen of its gate', src: E(33) },
];
export const medal = (right, of, seconds) => right === of && seconds < of * 6 ? 'gold' : right >= of - 2 ? 'silver' : right >= of / 2 ? 'bronze' : '';
export default {
  id: 'mishkan-setup', name: 'Set up the Mishkan', what: 'Put the parts of the Mishkan up in their order', kind: 'puzzle', role: 'levi', building: 'mishkan', goal: 'What comes next?',
  start(api) {
    const n = STAGES.length - 2; let i = -1, right = 0, time = 0, asking = false; api.walk?.(false); api.crowd?.(false); api.camera?.({ pos: [30, 34, 62], look: [-45, 4, 25] });
    const end = () => { api.camera?.(null); api.finish({ medal: medal(right, n, time), title: right === n ? 'The Mishkan stands' : 'The Mishkan stands, after some moving around', lines: [`You knew what came next ${right} times out of ${n}.`, 'The Mishkan is set up from the inside out: first the frame and its tent, then what is inside it, and the courtyard last.'], src: [E(17, 33), ['Bamidbar 10:17-21', S + 'Numbers.10.17-21']], score: right, show: `${right} of ${n}` }); };
    const next = () => { if (++i >= n) return end(); asking = true; const later = STAGES.slice(i + 2), pick = []; while (pick.length < 2 && later.length) pick.push(later.splice(Math.floor(api.rand() * later.length), 1)[0]);
      const opts = [STAGES[i + 1], ...pick], mixed = []; while (opts.length) mixed.push(opts.splice(Math.floor(api.rand() * opts.length), 1)[0]); api.banner('Set up the Mishkan', `${i + 1} of ${n}`);
      api.ask(`In place: ${STAGES[i].name.charAt(0).toLowerCase() + STAGES[i].name.slice(1)}`, 'What is set up next?', mixed.map(q => ({ text: q.name, go: () => { asking = false; const ok = q === STAGES[i + 1]; if (ok) right++; api.fx(ok ? 'chime' : 'tap'); api.score?.(right * 10);
        api.ask(ok ? 'Right' : 'Not yet', `Next: ${STAGES[i + 1].name.charAt(0).toLowerCase() + STAGES[i + 1].name.slice(1)}.`, [{ text: 'Next', go: next }], null, [STAGES[i + 1].src]); } })), null, [STAGES[i].src]); };
    api.ask('The camp has arrived', 'The sons of Gershon and Merari went ahead with the wagons, to set up the Mishkan before the sons of Kehas arrive with the holy vessels. Here the order is the one in which Moshe first set it up. Each time, say what comes next.', [{ text: 'Begin', go: next }], null, [['Bamidbar 10:17-21', S + 'Numbers.10.17-21'], E(17, 33)]);
    return { tick(dt) { if (asking) time += dt; }, end() { api.camera?.(null); } };
  },
};
