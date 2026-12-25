// Two small games of the week before Yom Kippur, and the ketores of the day itself. They run only inside its missions.
import lesson from '../../games/ketores.js';
import { el, looks, pads as makePads, meter } from '../../games/kit.js';
import { R, M, G } from '../days/kit.js';
const Y = R.yk;
// The order of the day, said aloud to the elders. Their words are in Mishnah Yoma 1:3.
const ORDER = [['tamid', 'The morning tamid', 'In the golden garments'], ['white', 'White linen', 'He immerses and changes'], ['viduy1', 'Viduy on the bull', 'For himself and his household'], ['lots', 'The two goats', 'The lots, and the red wool'], ['viduy2', 'The second viduy', 'For the kohanim'], ['ketores', 'The coals and the ketores', 'Behind the paroches'], ['bull', 'The bull’s blood', 'Eight times'], ['goat', 'The goat’s blood', 'Eight times again'], ['send', 'The goat that is sent away', 'And a viduy for all of Yisrael'], ['read', 'Reading the Torah', 'In Ezras Nashim'], ['gold', 'Gold again, and the rams', 'With the afternoon tamid'], ['kaf', 'White, for the kaf and the pan', 'He brings them out'], ['lamps', 'Gold, ketores and lamps', 'Like every afternoon']];
const HUM = ['The oldest one coughs, very politely. “Read it with your own mouth, my lord. Perhaps you forgot.”', '“Or perhaps you never learned it,” says the second one. The first one steps on his foot.', '“Almost. Only not yet.”'];
export const order = {
  id: 'yk-order', name: 'The order of the day', what: 'Say the avodah of Yom Kippur in its order', goal: 'What comes next?', kind: 'puzzle', role: 'gadol', hidden: true,
  start(api) {
    looks(api); api.walk(false); let n = 0, slips = 0, over = false; deal();
    function deal() {
      const right = ORDER[n], later = ORDER.slice(n + 1, n + 5), list = [right]; while (list.length < 3 && later.length) list.push(later.splice(Math.floor(api.rand() * later.length), 1)[0]); if (list.length < 3 && n) list.push(ORDER[n - 1]); if (list.length < 3) list.push(ORDER[n - 2]); list.sort((a, b) => a[1] < b[1] ? -1 : 1);
      makePads(api, list.map((q, i) => ({ id: q[0], text: q[1], small: q[2], key: 'Digit' + (i + 1), side: 'pick', press: () => say(q) }))); api.banner(n ? 'And then?' : 'How does the day begin?', `${n + 1} of ${ORDER.length}`);
    }
    function say(q) {
      if (over) return; if (q !== ORDER[n]) { api.fx('wrong', { vol: .5 }); api.say(HUM[slips++ % HUM.length], [M.yoma(1, 3), Y(1, 5)]); return; }
      n++; api.fx('tap'); api.score(Math.max(0, Math.round((n / ORDER.length) * 100 - slips * 8))); if (n < ORDER.length) return deal();
      over = true; api.buttons(null); api.banner('The whole day, by heart', ''); api.fx('chime'); api.wait(1.8, () => api.finish({ part: Math.max(.4, 1 - slips * .08), title: 'The whole day, by heart', src: [M.yoma(1, 3)] }));
    }
    return {};
  },
};
// The night when the Kohen Gadol may not sleep. His eyes close by themselves, the young kohanim snap their fingers, and the floor is cold.
const TALK = ['The young kohanim: “Ishi Kohen Gadol, stand up, and drive it away once on the floor!”', 'They sing: “If Hashem does not build the house, its builders have worked for nothing.”', 'The important people of Yerushalayim aren’t asleep either. They are making noise, so that you will hear it.', 'They read to you from Iyov.', 'They read to you from Divrei Hayamim. It has many names in it.', 'One of the young kohanim has fallen asleep, standing up. The others snap at him too.'];
const NOD = ['“Ishi Kohen Gadol!” All of them, at once.', 'Your chin touched your chest. Eleven people jumped up.', '“My lord! Iyov is just getting to the good part!”'];
export const awake = {
  id: 'yk-awake', name: 'The night without sleep', what: 'Stay awake until dawn', goal: 'Snap along with them, and don’t let your eyes close', kind: 'skill', role: 'gadol', hidden: true, music: 'none',
  start(api) {
    looks(api); api.walk(false); const LEN = 58, lids = [0, 1].map(i => { const d = el('div'); d.style.cssText = `position:absolute;left:-10%;width:120%;height:62%;${i ? 'bottom' : 'top'}:0;background:#0a0705;box-shadow:0 0 60px 30px #0a0705;border-radius:${i ? '50% 50% 0 0/26% 26% 0 0' : '0 0 50% 50%/0 0 26% 26%'};transform:translateY(${i ? 110 : -110}%)`; api.layer.append(d); return d; });
    const at = innerWidth > 760 ? 'calc(100% - 96px)' : '40%', ring = el('div'); ring.style.cssText = `position:absolute;left:50%;top:${at};width:120px;height:120px;margin:-60px;border-radius:50%;border:5px solid #ffd58a;opacity:0`; const dot = el('div'); dot.style.cssText = `position:absolute;left:50%;top:${at};width:44px;height:44px;margin:-22px;border-radius:50%;background:#ffd58a44;border:3px solid #ffd58a`; api.layer.append(ring, dot);
    const bar = meter('The night'); api.layer.append(bar.el); let t = 0, on = false, sleepy = .12, nods = 0, hits = 0, beats = 0, beat = 1.6, next = 1.6, done = true, cold = 3, stand = 0, over = false, line = 0, flash = 0;
    const pads = makePads(api, [{ id: 'snap', text: 'Snap your fingers', key: ['Space', 'KeyF'], label: 'Space', side: 'right', press: snap }, { id: 'cold', text: 'Stand on the cold floor', small: 'Three times', key: ['KeyC', 'KeyA'], label: 'C', side: 'left', press: floor }]);
    api.ask('The night without sleep', 'It is the night of Yom Kippur, and the Kohen Gadol may not fall asleep. Young kohanim snap their fingers, as the Mishnah says. In our text of the Rambam it is young Leviim. They read and sing with him until the time of the shechitah. There are no instruments, only voices.', [{ text: 'I am awake', go: () => { on = true; } }], 'Snap each time the ring closes on the circle. When your eyes become heavy, stand on the cold floor. In this game you can do that three times.', [M.yoma(1, 7), Y(1, 8), G('Yoma', '19b')]);
    function snap() { if (!on || over) return; const d = Math.abs(next); if (d < .24 && !done) { done = true; hits++; sleepy = Math.max(0, sleepy - .085); flash = 1; api.fx('tap'); api.fx('chime', { vol: .2 }); } else if (next > .24) { sleepy = Math.min(1, sleepy + .03); api.fx('tap', { vol: .3 }); } }
    function floor() { if (!on || over || !cold || stand > 0) return; cold--; stand = 2.2; sleepy = Math.max(0, sleepy - .5); api.fx('gasp', { vol: .7 }); api.banner('Cold!', cold ? `${cold} more` : 'That was the last one'); if (!cold) pads.set('cold', { hidden: true }); }
    return { tick(dt) {
      if (over || !on) return; t += dt; const k = t / LEN; bar.set(k); flash = Math.max(0, flash - dt * 4); stand -= dt; api.pose(stand > 0 ? 'wash' : null, .6); sleepy = Math.min(1, sleepy + dt * (.038 + .05 * k + .022 * Math.sin(t * .7)));
      next -= dt; if (next < -.24) { if (!done) sleepy = Math.min(1, sleepy + .05); beats++; beat = Math.max(.95, 1.6 - k * .6) * (beats % 4 === 3 ? 1.5 : 1); next += beat; done = false; } const s = 1 + Math.max(0, next) * 2.1; ring.style.transform = `scale(${s * .37})`; ring.style.opacity = done ? 0 : Math.max(0, Math.min(1, 1.5 - next)); dot.style.background = flash ? '#ffe9bd' : '#ffd58a44'; dot.style.transform = `scale(${1 + flash * .35})`;
      const heavy = Math.max(0, sleepy - .25) / .75, shut = heavy * (.82 + .14 * Math.sin(t * 1.3)); lids[0].style.transform = `translateY(${-110 + shut * 82}%)`; lids[1].style.transform = `translateY(${110 - shut * 82}%)`; pads.set('cold', { hot: sleepy > .62 });
      if (sleepy >= 1) { nods++; sleepy = .45; api.fx('gasp'); api.say(NOD[(nods - 1) % NOD.length], [M.yoma(1, 7)]); } if (t > 6 + line * 10 && line < TALK.length) api.say(TALK[line++], [M.yoma(1, 7), Y(1, 8), G('Yoma', '19b')]);
      if (k >= 1) { over = true; api.buttons(null); api.pose(null); lids.forEach((d, i) => { d.style.transition = 'transform .8s'; d.style.transform = `translateY(${i ? 110 : -110}%)`; }); ring.remove(); dot.remove(); api.fx('chime'); api.banner(nods ? 'Awake, more or less' : 'Awake all night', ''); api.wait(2, () => api.finish({ part: Math.max(.4, 1 - nods * .15), title: nods ? 'Awake, more or less' : 'Awake all night', src: [M.yoma(1, 7)] })); }
    }, end() { api.pose(null); } };
  },
};
// The same avodah that the elders taught him, now with nobody beside him. The pan already stands on the stone and the ketores is in the kaf, so only the three parts in between are left.
export const ketores = { ...lesson, id: 'yk-ketores', what: 'From the kaf back into your own two hands, and onto the coals', role: 'gadol', hidden: true, start: api => lesson.start(Object.create(api, { today: { value: true } })) };
