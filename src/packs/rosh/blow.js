// Blowing one of the two trumpets beside the shofar. “The shofar goes on long, and the trumpets stop short, since the mitzvah of the day is the shofar” (Rambam, Shofar 1:2; Mishnah Rosh Hashanah 3:3).
// How long each one lasts here, and that they begin together, are guesses for the game.
import { T } from '../../engine/lang.js';
import { looks, pads as makePads, tally, later, el, clamp } from '../../games/kit.js';
import { R } from '../days/kit.js';
import { rh, shofarSound } from '../days/more.js';
const PX = 86, LINE = 74, LEN = 3.8, SHORT = .56, GAP = 1.5;
export const band = { list: [], kohen: null }; // the two who blow beside the player, from the stage of the mission
export const trumpetGame = {
  id: 'rosh-trumpet', name: 'Between two trumpets', what: 'Begin together with the shofar, and stop before it does', goal: 'Hold while your line is on, and stop before the shofar', kind: 'skill', role: 'kohen', music: 'none', hidden: true,
  start(api) {
    const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('../levi/levi.css', import.meta.url).href; looks(api); api.layer.append(css);
    const card = el('div', 'levi-card'), word = el('b'), strip = el('div', 'levi-strip'), roll = el('div', 'levi-roll'), line = el('i'), note = el('small'); strip.append(roll, line); card.append(word, strip, note); api.layer.append(card);
    note.textContent = T('Above: the shofar. Below: you.'); word.textContent = T('Together with the shofar');
    const pads = makePads(api, [{ id: 'blow', text: 'Blow', key: ['Space', 'KeyD'], label: 'Space' }]), sum = tally(api, pads), wait = later(), all = []; let t = 0, i = 0, ok = 0, over = false, voice = 0, at = 2.6;
    for (let set = 0; set < 3; set++) { for (const kind of ['tekiah', 'teruah', 'tekiah']) { const q = { a: at, b: at + LEN, s: at + LEN * SHORT, kind, set, held: 0, late: 0 }; all.push(q); at = q.b + GAP; } at += 1; }
    for (const q of all) { const bar = (cls, a, b, low) => { const e = el('span', cls); e.style.cssText = `left:${a * PX}px;width:${(b - a) * PX}px;bottom:${low}px;height:26px`; roll.append(e); return e; }; q.top = bar('', q.a, q.b, 66); q.e = bar('high', q.a, q.s, 14); }
    const d = api.plan.spots['rosh-stand'], s = api.scale, y = api.floor(d.x, d.z), thin = innerWidth < innerHeight; api.walk(false); api.put(d.x, d.z, -Math.PI / 2); api.camera({ pos: [d.x + (thin ? 13 : 11) * s, y + 3.7 * s, d.z - 2.6 * s], look: [d.x, y + (thin ? 1.4 : 4.6) * s, d.z - (thin ? 1.6 : 2.6) * s] });
    const names = { tekiah: 'Tekiah', teruah: 'Teruah' };
    return {
      tick(dt) {
        if (over) return; t += dt; wait.tick(dt); roll.style.transform = `translateX(${LINE - t * PX}px)`; const q = all[i], on = pads.held('blow'); api.pose(on ? 'trumpet' : null, 1); band.mine?.(on);
        if (on && (voice -= dt) <= 0) { const broken = q?.kind === 'teruah' && t > q.a - .3; voice = broken ? .27 : .2; for (const f of [440, 660]) api.sound.tone?.(f, broken ? .2 : .3, .035, 'sawtooth'); } if (!on) voice = 0;
        if (!q) { over = true; return done(); }
        if (t >= q.a && !q.on) { q.on = true; word.textContent = T(names[q.kind]); q.top.classList.add('now'); q.e.classList.add('now'); shofarSound({ sound: api.sound }, [[0, LEN, q.kind]], .16); band.list.forEach((f, n) => f.toot(n ? LEN : LEN * SHORT)); }
        if (q.on) { if (t < q.s) q.held += on ? dt : 0; else { if (!q.told) { q.told = true; word.textContent = T('Stop! Now only the shofar'); } if (on && t > q.s + .55) q.late += dt; } }
        if (t >= q.b) { const good = q.held > LEN * SHORT * .6 && q.late < .25; if (good) { ok++; sum.right('blow'); } else sum.wrong(null, ['blow']); q.e.className += good ? ' yes' : ' no'; word.textContent = T(good ? 'Just right' : q.late >= .25 ? 'You blew over the shofar' : 'Blow together with it, and hold'); if (q.late >= .25 && !band.teased) { band.teased = true; api.say('The Kohen with the shofar looks at you from the side. He can’t say anything now.'); } i++; }
      },
      end() { api.pose(null); band.mine?.(false); band.teased = false; }, debug: () => ({ t, i, on: all[i]?.on && t < all[i].s, ok }),
    };
    function done() { api.pose(null); band.mine?.(false); pads.show(false); card.hidden = true; const n = ok / all.length; api.finish({ part: clamp(n), medal: n >= .88 ? 'gold' : n >= .66 ? 'silver' : n >= .4 ? 'bronze' : null, title: n >= .88 ? 'Everybody heard the shofar' : n >= .4 ? 'The shofar came out on top' : 'That was a lot of trumpet', lines: [`${ok} of ${all.length} were just right.`, 'The trumpets are there because of a pasuk: “with trumpets and the sound of a shofar”. But the mitzvah of the day is the shofar, so it has the last word.'], src: [R.lulav(1, 2), rh(3, 3)], score: sum.points, show: `${sum.points} points` }); }
  },
};
