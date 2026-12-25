// The ten names, and the word “ten” after them, are read in one breath (Megillah 16b; Rambam, Megillah Vachanukah 2:12). This is only the practice before the reading, so he may start the line again. The pace is a guess for the game.
import { T } from '../../engine/lang.js';
import { looks, pads as makePads, tally, later, el, clamp, meter, tall } from '../../games/kit.js';
import { chan, gem } from '../days/more.js';
const NAMES = ['Parshandasa', 'Dalfon', 'Aspasa', 'Porasa', 'Adalya', 'Aridasa', 'Parmashta', 'Arisai', 'Aridai', 'Vaizasa', 'aseres'], PACE = [1.1, .98, .88], PX = 132, LINE = 74, NEAR = .2, TITLE = ['Slowly first', 'A little faster', 'And now like in front of everybody'];
export const breathGame = {
  id: 'purim-breath', name: 'Ten names in one breath', what: 'Say each name when it reaches the line, and make your breath last', goal: 'Say every name on the line, before your breath is gone', kind: 'skill', role: 'kohen', music: 'none', hidden: true,
  start(api) {
    const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('../levi/levi.css', import.meta.url).href; looks(api); api.layer.append(css);
    const card = el('div', 'levi-card'), word = el('b'), strip = el('div', 'levi-strip'), roll = el('div', 'levi-roll'), line = el('i'), air = meter('Your breath'); strip.append(roll, line); card.append(word, strip, air.el); api.layer.append(card); air.el.style.position = 'static'; air.el.style.transform = 'none'; air.el.style.width = '100%'; air.el.style.color = 'inherit'; air.el.style.textShadow = 'none';
    const pads = makePads(api, [{ id: 'say', text: 'Say it', key: ['Space', 'Enter'], label: 'Space', press: hit }]), sum = tally(api, pads), wait = later(); let round = -1, t = 0, list = [], breath = 1, stage = 'rest', said = 0, best = 0, clean = 0;
    const d = api.plan.spots['purim-old'], s = api.scale, y = api.floor(d.x, d.z), up = tall(); api.walk(false); api.put(d.x, d.z, -Math.PI / 2); api.camera({ pos: [d.x - (up ? 6.6 : 4.6) * s, y + 3.6 * s, d.z + (up ? 5.4 : 4.4) * s], look: [d.x + 1.6 * s, y + (up ? 1.2 : 3.1) * s, d.z] });
    function begin() {
      if (++round >= PACE.length) return done(); const p = PACE[round]; stage = 'in'; t = -2.6; breath = .25; said = 0; roll.textContent = ''; word.textContent = T(TITLE[round]); sum.level(round + 1, PACE[0] / p); pads.show(true); api.fx('wind', { vol: .25 });
      list = NAMES.map((n, i) => { const e = el('u', '', T(n)); Object.assign(e.style, { left: `${(i * p - p * .44) * PX}px`, width: `${p * .88 * PX}px`, fontSize: up ? '12px' : '14px' }); roll.append(e); return { n, e, at: i * p, on: 0 }; });
    }
    function hit() {
      if (stage !== 'line') return; const q = list.filter(o => !o.on).sort((a, b) => Math.abs(a.at - t) - Math.abs(b.at - t))[0]; if (!q || Math.abs(q.at - t) > NEAR * 1.7) { breath -= .05; return; }
      if (Math.abs(q.at - t) <= NEAR) { q.on = 1; said++; best++; q.e.classList.add('yes'); sum.right('say'); word.textContent = T(q.n); api.sound.tone?.(196 + (said % 4) * 18, .16, .025, 'triangle'); api.speak(q.n, 'me'); } else slip(q);
    }
    function slip(q) { q.on = -1; breath -= .1; q.e.classList.add('no'); sum.wrong(null, ['say']); word.textContent = T('You trip over the name'); }
    function rest(good) { stage = 'rest'; pads.show(false); if (good) { clean++; word.textContent = T('All in one breath!'); api.fx('chime', { vol: .4 }); } else word.textContent = T(breath <= 0 ? 'Out of breath. Start the line again' : 'You got to the end, almost whole'); wait(2.4, begin); }
    begin(); return {
      tick(dt) { wait.tick(dt); roll.style.transform = `translateX(${LINE - t * PX}px)`; air.set(breath, breath < .25); api.pose(stage === 'line' ? 'show' : null, .4); if (stage === 'rest') return; t += dt;
        if (stage === 'in') { breath = Math.min(1, breath + dt * .32); if (t > -.5) { stage = 'line'; breath = 1; } return; }
        breath -= dt * (.052 / PACE[round]) + 0; for (const q of list) if (!q.on && t - q.at > NEAR) slip(q); breath = clamp(breath); if (breath <= 0) return rest(false); if (t > list.at(-1).at + .45) rest(said >= NAMES.length - 1); },
      end() { api.pose(null); }, debug: () => ({ t, round, stage, breath, next: list.find(q => !q.on)?.at, said }),
    };
    function done() { api.pose(null); stage = 'over'; pads.show(false); card.hidden = true; const n = best / (NAMES.length * PACE.length); api.finish({ part: clamp(n), medal: n >= .9 ? 'gold' : n >= .7 ? 'silver' : n >= .4 ? 'bronze' : null, title: n >= .9 ? 'Ten names, and breath left over' : n >= .4 ? 'You are ready to read' : 'Breathe first, then try again', lines: [`You said ${best} of ${NAMES.length * PACE.length} on the line, and ${clean} of 3 times it was all in one breath.`, 'They are read in one breath to tell everybody that all of them were hanged and killed as one.'], src: [chan(2, 12), gem('Megillah', 'Megillah', '16b')], score: sum.points, show: `${sum.points} points` }); }
  },
};
