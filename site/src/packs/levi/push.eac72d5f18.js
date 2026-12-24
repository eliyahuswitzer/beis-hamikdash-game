import { T } from '../../engine/lang.js';
import { looks, pads as makePads, tally, later, el, clamp } from '../../games/kit.js';
import { klei, middos } from './refs.js';
import { MID } from './place.js';
// Opening and closing Kiponus, with one Levi on each leaf. A third Levi calls out the steps, and the leaf moves with every step that is in time.
const OPEN = 1.45, BEAT = .82, HARD = 13; // how far a leaf turns, seconds from step to step at the start, and steps to a gate
export const allDoors = scene => scene.children.map(o => o.userData.doors).find(Boolean) || [];
export const kiponus = scene => allDoors(scene).filter(d => d.axis === 'z' && Math.abs(d.z - MID) < 1).sort((a, b) => a.x - b.x)[0];
// Stand the leaves at k, from 0 (shut) to 1 (open). They open to the outside, away from someone who stands on Har Habayis.
export function setGate(d, k) { d.way = 1; d.k = d.goal = k; for (const q of d.leaves) q.rotation.y = q.userData.e * k * OPEN; if (k > .9 && d.bar.y0 !== -99) { d.was = [d.bar.y0, d.bar.y1]; d.bar.y0 = d.bar.y1 = -99; } else if (k < .1 && d.was) { [d.bar.y0, d.bar.y1] = d.was; d.was = null; } }
// Where someone stands with his hands on the leaf at the side e (-1 or 1) when it is at k. `far` is how far he is from the hinge.
export function atLeaf(d, e, k, far = 3.7) { const a = k * OPEN, s = Math.sin(a), c = Math.cos(a), h = d.z + e * d.w / 2; return { x: d.x - s * far + c * 1.35, z: h - e * c * far - e * s * 1.35, face: Math.atan2(e * s, -c) }; }
const SLAM = ['The whole city heard that. Somewhere a goat fainted.', 'The officer opens one eye. That is one more than usual.', 'A baby on the next hill wakes up. His mother would like a word with you.'];
const CHEER = ['“Beautiful. Again!”', '“My grandmother pushes harder, but not so evenly.”', '“You see? Nobody needs to shout. I shout because I like it.”'];
function push(api, rounds, listed) {
  const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./levi.1e7802e071.css', import.meta.url).href; looks(api); api.layer.append(css);
  const card = el('div', 'levi-card'), word = el('b'), strip = el('div', 'levi-strip'), line = el('i'); card.append(word, strip); api.layer.append(card);
  const d = kiponus(api.group.parent), first = d.k, s = api.scale, y = api.floor(d.x + 3, d.z, 6), pads = makePads(api, [{ id: 'left', text: 'Left foot', key: ['KeyA', 'ArrowLeft'], label: 'A', side: 'left', press: () => step('left') }, { id: 'right', text: 'Right foot', key: ['KeyD', 'ArrowRight'], label: 'D', side: 'right', press: () => step('right') }]), sum = tally(api, pads), wait = later();
  const friend = api.person('levi', 3, { x: d.x + 2, z: d.z + 2, face: Math.PI }), caller = api.person('levi', 5, { x: d.x + 7.5, z: d.z - 5.4, face: Math.PI }), px = 118;
  api.walk(false); let on = false, n = -1, R = null, ok = 0, total = 0, shown = 0, foot = 0, over = false, slams = 0;
  function begin() {
    n++; if (n >= rounds.length) return done(); const q = rounds[n], beat = BEAT / q.speed; R = { ...q, t: -1.9, steps: [], k: 0, now: 0 }; strip.replaceChildren(); R.roll = el('div', 'levi-roll'); strip.append(R.roll, line); let side = 0;
    for (let i = 0; i < HARD; i++) { side = i && q.tricks && api.rand() < .28 ? side : 1 - side; const z = { id: side ? 'left' : 'right', at: i * beat }; z.e = el('em', z.id, T(z.id === 'left' ? 'Left' : 'Right')); z.e.style.left = `${z.at * px}px`; R.roll.append(z.e); R.steps.push(z); }
    R.beat = beat; R.ease = { a: HARD * beat + .25, b: HARD * beat + 2.05, held: 0 }; R.ease.e = el('u', '', T('Slowly! Hold both')); R.ease.e.style.cssText = `left:${R.ease.a * px}px;width:${1.8 * px}px`; R.roll.append(R.ease.e); total += HARD + 1; shown = 0;
    if (listed) { api.light?.(q.open ? 5.6 : 18.2); sum.level(n + 1, q.speed); } setGate(d, q.open ? 0 : 1); word.textContent = T(q.open ? 'Push it open, step by step' : 'Pull it shut, step by step'); api.banner(T(q.open ? 'Open the gate' : 'Close the gate'), rounds.length > 1 ? `Gate ${n + 1} of ${rounds.length}` : ''); on = true;
  }
  function mark(z, good, say, id) { z.done = true; z.e.classList.add(good ? 'yes' : 'no'); if (good) { ok++; sum.right(id); } else sum.wrong(id, [z.id]); word.textContent = T(say); }
  function step(id) {
    if (!on || R.t > R.ease.a - R.beat * .4) return; const z = R.steps.find(q => !q.done && Math.abs(q.at - R.t) < R.beat * .5); if (!z) return; const off = R.t - z.at, near = .1 + .1 / R.speed; foot = id === 'left' ? 1 : -1;
    if (z.id !== id) { mark(z, false, 'The other foot!', id); R.k += .3; api.fx('gasp', { vol: .3 }); } else if (Math.abs(off) <= near) { mark(z, true, 'Together!', id); R.k += 1; api.fx('step', { vol: .7 }); api.sound.tone?.(98, .16, .09, 'triangle'); } else { mark(z, false, off < 0 ? 'Too early' : 'Too late', id); R.k += .5; }
  }
  function tick(dt) {
    wait.tick(dt); if (!on || over) return; R.t += dt; R.roll.style.transform = `translateX(${74 - R.t * px}px)`;
    const next = R.steps[R.now]; if (next && R.t >= next.at - .06) { R.now++; caller.say(T(next.id === 'left' ? 'Left!' : 'Right!'), false); api.fx('tap', { vol: .35 }); if (R.now === 5 && listed) api.fx('gate', { vol: .35 }); }
    for (const z of R.steps) if (!z.done && R.t > z.at + R.beat * .5) { mark(z, false, 'You missed that step', null); R.k += .25; }
    const E = R.ease; if (R.t >= E.a) { if (!E.on) { E.on = true; word.textContent = T('Slowly! Hold both'); caller.say(T('Slowly, slowly!'), false); } if (pads.held('left') && pads.held('right')) E.held += dt; }
    const goal = R.t >= E.a ? .9 + .1 * clamp((R.t - E.a) / (E.b - E.a)) : Math.min(.9, R.k / HARD * .9 + .0); shown += (goal - shown) * Math.min(1, dt * (R.t >= E.a ? 2.6 : 5)); if (R.t >= E.b - .03) shown = 1; const k = R.open ? shown : 1 - shown; setGate(d, k); place(k, dt);
    if (R.t >= E.b) {
      const good = E.held > 1; on = false; E.e.classList.add(good ? 'yes' : 'no'); if (good) { ok++; sum.right('left'); word.textContent = T(R.open ? 'Open, and not a sound' : 'Shut, and not a sound'); caller.say(T(CHEER[n % 3]), false); } else { slams++; sum.wrong(null, ['left', 'right']); api.fx('thud', { vol: 1.3 }); api.fx('clang', { vol: .8 }); word.textContent = T('Bang!'); api.say(SLAM[n % 3]); }
      wait(2.6, begin);
    }
  }
  function place(k, dt) { const me = atLeaf(d, 1, k), he = atLeaf(d, -1, k); foot *= Math.max(0, 1 - dt * 3); api.put(me.x, me.z, me.face); friend.put(he.x, he.z, he.face); friend.act('reach', .75); api.pose('reach', .7 + .15 * Math.abs(foot)); }
  const up = innerWidth < innerHeight; api.camera({ pos: [d.x + (up ? 21 : 15) * s, y + (up ? 10 : 7.5) * s, d.z - 4 * s], look: [d.x - 1, y + (up ? 6.5 : 4.4), d.z] }); place(first > .5 ? 1 : 0, 0);
  if (listed) api.ask('The gates of Har Habayis', 'You are on one leaf of Kiponus and your partner is on the other. The officer has given the word.', [{ text: 'Hands on the gate', go: begin }], 'A Levi calls out the steps. Put down the foot he calls, exactly when he calls it. At the end hold both, so that the gate stops slowly. You open in the morning and close in the evening, and each gate is faster.', [klei(7, 3), klei(3, 2)]); else begin();
  function done() {
    over = true; api.pose(null); pads.show(false); card.hidden = true; const n100 = Math.round(ok / total * 100);
    api.finish({ part: ok / total, medal: n100 >= 90 ? 'gold' : n100 >= 70 ? 'silver' : n100 >= 45 ? 'bronze' : null, title: n100 >= 90 ? 'Like one Levi with four hands' : n100 >= 45 ? 'The gate did what you wanted' : 'The gate won today', lines: [`${ok} of ${total} steps were in time.`, slams ? `You let it bang ${slams === 1 ? 'once' : `${slams} times`}.` : 'It never banged.', 'The gate of the Heichal was so loud that people heard it open in Yericho.'], src: [klei(7, 3), middos(1, 3), TAMID], score: sum.points, show: `${sum.points} points` });
  }
  const inside = () => api.put(d.x + 6.5, d.z, 0); // the gate is his to watch from inside, so he never ends up on the wrong side of it
  return { tick, end() { api.pose(null); inside(); if (listed) setGate(d, first > .5 ? 1 : 0); }, debug: () => ({ t: R?.t, next: R?.steps.find(z => !z.done), ease: R && R.t >= R.ease.a, ok, k: d.k, n }) };
}
const TAMID = ['Mishnah Tamid 3:8', 'https://www.sefaria.org/Mishnah_Tamid.3.8'];
const base = { goal: 'Step when he calls, and hold both at the end', kind: 'skill', role: 'levi', music: 'hands' };
export const gateGames = [
  { ...base, id: 'levi-gate:open', name: 'Open the gate', what: 'Push together', hidden: true, start: api => push(api, [{ open: true, speed: 1 }], false) },
  { ...base, id: 'levi-gate:close', name: 'Close the gate', what: 'Pull together', hidden: true, start: api => push(api, [{ open: false, speed: 1 }], false) },
  { ...base, id: 'levi-gate', name: 'Open and close the gates', what: 'Two Leviim, one heavy gate, and a man who likes to shout', start: api => push(api, [{ open: true, speed: 1 }, { open: false, speed: 1.2 }, { open: true, speed: 1.4, tricks: true }, { open: false, speed: 1.65, tricks: true }], true) },
];
