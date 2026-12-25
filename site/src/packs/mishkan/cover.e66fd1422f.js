// A small game for a Kohen: before the camp travels, Aharon and his sons cover every holy vessel, and only then do the sons of Kehas come to carry it (Bamidbar 4:5-15).
// Each vessel has its own covers. The player picks the covers that the pasuk gives it.
const S = 'https://www.sefaria.org/', B = (v, to = v) => [`Bamidbar 4:${v === to ? v : v + '-' + to}`, `${S}Numbers.4.${v === to ? v : v + '-' + to}`];
export const COVERS = {
  plain: 'A cloth of techeiles, and a cover of tachash skin over it',
  aron: 'The paroches, a cover of tachash skin, and a cloth all of techeiles on top',
  shani: 'A cloth of techeiles, over its vessels a cloth of tolaas shani, and a cover of tachash skin',
  argaman: 'A cloth of argaman, and over its vessels a cover of tachash skin',
};
export const VESSELS = [
  { name: 'The aron', cover: 'aron', why: 'Aharon and his sons take down the paroches and cover the aron with it. Only on the aron is the techeiles on the outside.', src: B(5, 6), view: [[-71, 4, 25], [-75, 1.6, 25]] },
  { name: 'The shulchan', cover: 'shani', why: 'The bread stays on it. The cloth of tolaas shani goes over the vessels and the bread.', src: B(7, 8), view: [[-58, 3.5, 25], [-65, 1.5, 23]] },
  { name: 'The menorah', cover: 'plain', why: 'It is covered with its lamps, tongs, pans and oil vessels, and put on a carrying frame.', src: B(9, 10), view: [[-58, 3.5, 25], [-65, 2, 27.5]] },
  { name: 'The golden Mizbeach', cover: 'plain', why: 'Then its poles are put in.', src: B(11), view: [[-56, 3.5, 25], [-62.5, 1.5, 25]] },
  { name: 'The vessels of the service in the Kodesh', cover: 'plain', why: 'They are put into the cloth, covered, and put on a carrying frame.', src: B(12), view: [[-56, 4, 26], [-64, 2, 24]] },
  { name: 'The Mizbeach of copper', cover: 'argaman', why: 'First its ash is taken away. Its pans, forks, shovels and bowls are put on the cloth, under the skin.', src: B(13, 14), view: [[-10, 6, 36], [-25, 5, 25]] },
];
export const medal = (right, of, seconds) => right === of && seconds < of * 7 ? 'gold' : right >= of - 1 ? 'silver' : right >= of / 2 ? 'bronze' : '';
export default {
  id: 'mishkan-cover', name: 'Cover the vessels', what: 'Give each holy vessel the covers it travels in', kind: 'puzzle', role: 'kohen', building: 'mishkan', goal: 'Which covers?',
  start(api) {
    const order = [], left = [...VESSELS]; while (left.length) order.push(left.splice(Math.floor(api.rand() * left.length), 1)[0]);
    const n = order.length; let i = -1, right = 0, time = 0, asking = false; api.walk?.(false); api.crowd?.(false);
    const end = () => { api.camera?.(null); api.finish({ medal: medal(right, n, time), title: right === n ? 'Every vessel is covered' : 'The vessels are covered, with some help', lines: [`You covered ${right} of ${n} the right way.`, 'Only when Aharon and his sons have finished covering do the sons of Kehas come to carry, so that they do not touch what is holy.'], src: [B(15), B(5, 14)], score: right, show: `${right} of ${n}` }); };
    const next = () => { if (++i >= n) return end(); const q = order[i]; asking = true; if (q.view) api.camera?.({ pos: q.view[0], look: q.view[1] }); api.banner('Cover the vessels', `${i + 1} of ${n}`);
      api.ask(q.name, 'What is it covered with for the journey?', Object.entries(COVERS).map(([id, text]) => ({ text, go: () => { asking = false; const ok = id === q.cover; if (ok) right++; api.fx(ok ? 'chime' : 'tap'); api.score?.(right * 10);
        api.ask(ok ? 'Right' : 'Not this one', `${ok ? '' : COVERS[q.cover] + '. '}${q.why}`, [{ text: 'Next', go: next }], null, [q.src]); } })), null, null); };
    api.ask('The cloud has lifted', 'Before anyone carries, Aharon and his sons go in and cover each holy vessel. Six will come up. Pick the covers that the Torah gives each one.', [{ text: 'Begin', go: next }], null, [B(5, 15)]);
    return { tick(dt) { if (asking) time += dt; }, end() { api.camera?.(null); } };
  },
};
