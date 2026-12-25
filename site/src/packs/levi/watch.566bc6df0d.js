import { bayis, middos } from './refs.js';
import { T } from '../../engine/lang.js';
import { looks } from '../../games/kit.js';
// A night on guard. The Leviim stood at twenty-one places outside, all night, for the honor of the House (Rambam, Beis Habechirah 8:1-4 and 8:8-10).
export const watch = {
  id: 'levi-watch', building: 'sheini', role: 'levi', day: 'chol', name: 'Stand guard at night', what: 'Stay awake until morning. He is coming with torches',
  make(seed = 1) {
    return { id: 'levi-watch', seed, title: 'A night on guard', finished: 'The night is over', again: 'Another night', start: 'levi-nightStart', hour: 17, crowd: 0, sheep: 'away', introSrc: [bayis(8, 1), bayis(8, 4)],
      intro: 'You are one of the Leviim on guard tonight. No enemy is coming, and no thief. A palace with guards is not like a palace without them, and the guard is there for its honor. All you have to do is stay awake.',
      place(p) {
        const z = 146; Object.assign(p.spots, { 'levi-h1': { x: -134.4, z }, 'levi-h2': { x: -186, z: 156 }, 'levi-h3': { x: -188, z: 158 }, 'levi-nightStart': { x: -152, z: z + 11, yaw: -Math.PI / 2 }, 'levi-post': { x: -106, z, r: 2.4 }, 'levi-near': { x: -132, z: z + 1, r: 3.2 } }); // west of Beis Hamoked, which takes up the whole width of the Cheil
      },
      helpers: [{ id: 'sleeper', kind: 'levi', at: 'levi-h1', face: 270, name: 'The guard at the next post' }, { id: 'ish', kind: 'levi', at: 'levi-h2', face: 0, name: 'Ish Har Habayis' }, { id: 'torch', kind: 'levi', at: 'levi-h3', face: 0, name: 'A man with a torch' }],
      steps: [
        { id: 'post', type: 'do', points: 10, title: 'Take your post outside the gate of the Azarah', at: 'levi-post', verb: 'Take your post', hold: 1, show: 'levi-post', src: [bayis(8, 8), bayis(8, 9), middos(1, 1)], done: 'Leviim stand at the five gates of Har Habayis, at the five gates of the Azarah, at the four corners of each, at two chambers, and behind the Kodesh Hakodashim. That makes twenty-one.' },
        { id: 'snore', type: 'do', points: 10, title: 'Someone is snoring at the next post. Go and see', at: 'levi-near', verb: 'Do something', hold: 0, effect0: 'levi-snore', ask: 'He is asleep standing up, which takes practice. What do you do?', choices: [
          { text: 'Wake him, before Ish Har Habayis comes by', id: null }, { text: 'Let him sleep, he looks so comfortable', mark: ['Let him sleep'], miss: 'The guard is for the whole night. Whoever is found asleep is struck with a staff, and his clothes may be burned.' }], effect: 'levi-awake', src: [bayis(8, 2), bayis(8, 10)], done: '“I was not asleep. I was guarding with my eyes closed.”' },
        { id: 'awake', type: 'game', points: 30, title: 'Go back to your post, and stay awake', at: 'levi-post', verb: 'Stand guard', hold: 0, game: 'levi-awake', pass: .3, src: [bayis(8, 2)], done: 'Torches! Someone is coming along the wall.' },
        { id: 'greet', type: 'do', points: 25, title: 'Ish Har Habayis is coming with torches', at: 'levi-post', verb: 'Show him that you are awake', hold: 0, effect0: 'levi-ish', ask: 'The torches stop in front of you. What do you do?', choices: [
          { text: 'Stand up straight and say: “Ish Har Habayis, shalom alecha!”', id: null }, { text: 'Say nothing. You are guarding, not chatting', mark: ['Say nothing'], miss: 'A guard who does not stand and greet him shows that he is asleep. Say it quickly.' }, { text: 'Close your eyes and hope that he walks past', mark: ['Close your eyes'], rule: 'levi-02' }], perform: 3.6, show: 'levi-greet', with: 'ish', effect: 'levi-ishgoes', src: [bayis(8, 10), middos(1, 2)], done: 'He nods and goes on. Rabbi Eliezer ben Yaakov said that they once found his mother’s brother asleep, and burned his clothes.' },
        { id: 'dawn', type: 'watch', quiet: true, points: 15, seconds: 7, title: 'Wait for the morning', at: 'levi-post', effect0: 'levi-dawn', src: [bayis(8, 11)], during: 'Inside, two groups of kohanim go around the Azarah with torches, one to each side, to see that everything is ready.', done: 'They meet, and you hear them: “Shalom? Hakol shalom.” All is well. Go home and sleep, now that you are allowed to.' },
      ] };
  },
};
const DREAMS = ['A warm bed', 'A small nap. Very small', 'Your mother’s lentil soup', 'Sheep. One sheep, two sheep', 'The wall looks soft', 'Your pillow misses you', 'Just the left eye. Now the right', 'Fresh bread'];
const el = (cls, text) => { const e = document.createElement('div'); e.className = cls; if (text) e.textContent = T(text); return e; };
// Two things put a guard to sleep: his eyelids, and his thoughts.
export const awake = {
  id: 'levi-awake', name: 'Stay awake', what: 'Your eyelids are heavy, and the wall looks soft', goal: 'Open your eyes when they close, and shake off every dream', kind: 'skill', role: 'levi', hidden: true,
  start(api) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./levi.c44258b319.css', import.meta.url).href; const top = el('levi-lid'), low = el('levi-lid low'), dream = el('levi-dream'); dream.hidden = true; looks(api); api.layer.append(css, top, low, dream);
    const LEN = 30; let t = 0, lid = 0, slips = 0, wait = 3, left = 0, over = false, last = '', sec = -1; api.walk(false); const s = api.plan.spots['levi-post'], k = api.scale, y = api.floor(s.x, s.z, 5); api.put(s.x, s.z, Math.PI); api.camera({ pos: [s.x + 2.4 * k, y + 3.2 * k, s.z + 5 * k], look: [s.x, y + 2.4 * k, s.z] });
    api.buttons([{ id: 'open', text: 'Open your eyes', key: ['KeyA', 'ArrowLeft'], label: 'A', side: 'left', press: () => { lid = Math.max(0, lid - .34); api.fx('tap', { vol: .3 }); } }, { id: 'shake', text: 'Shake it off', key: ['KeyD', 'ArrowRight'], label: 'D', side: 'right', press: shake }]);
    function shake() { if (left > 0) { left = 0; dream.hidden = true; api.fx('cloth'); wait = 2 + api.rand() * 2.4; } else { lid = Math.min(1, lid + .12); } } // shaking at nothing only makes him tired
    function doze() { slips++; lid = .25; left = 0; dream.hidden = true; api.fx('staff'); api.say(['Your head hits the wall, and you are awake again. The wall is not soft.', 'You wake up to the sound of your own snoring.', 'You dreamed that you were on guard. That does not count.'][Math.min(2, slips - 1)]); }
    return { tick(dt) {
      if (over) return; t += dt; if (Math.floor(t) !== sec) { sec = Math.floor(t); api.score(Math.max(0, sec * 3 - slips * 25)); } lid += dt * (.13 + .15 * t / LEN + (left > 0 ? .22 : 0)); if (left > 0) { left -= dt; if (left <= 0) { dream.hidden = true; wait = 2; lid += .3; } } else if ((wait -= dt) < 0) { const d = api.pick(DREAMS.filter(q => q !== last)); last = d; dream.textContent = T(d); dream.hidden = false; left = 2.6; }
      if (lid >= 1) doze(); for (const l of [top, low]) l.style.setProperty('--v', Math.max(0, lid) ** 1.2); if (t > LEN) { over = true; const part = Math.max(0, 1 - slips * .3); api.buttons(null); api.finish({ part, medal: slips === 0 ? 'gold' : slips === 1 ? 'silver' : slips === 2 ? 'bronze' : null, title: slips ? 'Mostly awake' : 'Wide awake', lines: [slips ? `You nodded off ${slips === 1 ? 'once' : `${slips} times`}. Luckily, nobody came by just then.` : 'Not one blink too long.'], score: Math.round(part * 100), show: `${Math.round(part * 100)} out of 100`, src: [bayis(8, 2)] }); }
    } };
  },
};
