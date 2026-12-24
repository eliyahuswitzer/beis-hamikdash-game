// The race up the ramp, from the days before the payis. The first to come within four amos of the top of the Mizbeach did terumas hadeshen.
import { T } from '../engine/lang.js';
import { NAMES, count } from '../data/goral.js';
import { move } from '../engine/actors.js';
import { clamp, deck, night, shuffle, sefaria, el, meter, looks, pads as makePads, allowed, tall } from './kit.js';
export const SRC = {
  race: ['Mishnah Yoma 2:1', sefaria('Mishnah_Yoma', '2.1')], stop: ['Mishnah Yoma 2:2', sefaria('Mishnah_Yoma', '2.2')], four: ['Yoma 22a', sefaria('Yoma', '22a.11-14')], tie: ['Rashi, Yoma 22a', sefaria('Rashi_on_Yoma', '22a.1')],
  stride: ['Mechilta, Bachodesh 11:19-20', sefaria('Mekhilta_DeRabbi_Yishmael%2C_Tractate_Bachodesh', '11.19-20')], rashi: ['Rashi, Shemos 20:23', sefaria('Rashi_on_Exodus', '20.23')], after: ['Yoma 23a', sefaria('Yoma', '23a')],
};
const STEP = .55, FASTEST = .11, WIDE = 1.7, TRIP = 1.45, DEAD = .12; // amos in a small step, seconds in the quickest useful one, amos in a wide stride, seconds lost, and how close is a dead heat
// Showing off, when he is ahead. It costs time and a medal, the others run harder, and doing it twice ends on the floor.
export const TAUNTS = [{ id: 'ramp-race-1', text: 'Hurry! I will tell you what it looks like at the top!' }, { id: 'ramp-race-2', text: 'Is that running? My grandmother is on her way, too, and she is winning!' }, { id: 'ramp-race-3', text: 'Take your time! I will save you a place behind me!' }];
export const WON = [{ id: 'ramp-race-4', text: 'Who won? I can’t hear you. Who?' }, { id: 'ramp-race-5', text: 'Don’t be sad. Somebody has to come in second, third and fourth!' }];
export const BACK = [{ id: 'ramp-race-10', text: 'You run with your legs. Try it. Less with your mouth!' }, { id: 'ramp-race-11', text: 'Keep talking. I am almost there!' }, { id: 'ramp-race-12', text: 'Mind your feet, champion!' }];
export const ELDER = [{ id: 'ramp-race-20', text: 'I won this race before you were born. Nobody remembers. I also gave a speech.' }, { id: 'ramp-race-21', text: 'Very fast. Now let us see how fast you can say sorry.' }];
const FIRST = 11.5; // seconds the best rival takes when the player has never raced
export default {
  id: 'ramp-race', music: 'race', name: 'Race up the ramp', what: 'Before there was a lottery, whoever got to the top first did terumas hadeshen', kind: 'race', role: 'kohen',
  start(api) {
    const { AZ } = api.plan.levels, from = AZ + 63, to = AZ + 36, D = from - to, lanes = [-42.6, -39.4, -33.2], mine = -36.2, r = api.rand, me = api.me, best = api.best?.score;
    looks(api); api.walk(false); api.light(-1.5); const dark = night(api, api.plan.spots.altarFire, { x: mine, y: me.y + 9, z: from + 7 }), says = deck(TAUNTS, r), wins = deck(WON, r), answers = deck(BACK, r);
    const names = shuffle(NAMES, r), lead = best ? Math.max(5.6, best * (.985 + r() * .11)) : FIRST;
    const them = [lead, lead * 1.11, lead * 1.24].map((T, i) => ({ name: names[i], T, trip: i !== 1 && r() < .5 ? .3 + r() * .35 : 0, d: 0, wob: r() * 6, end: null, k: 0, down: 0 })); shuffle(lanes, r).forEach((x, i) => { them[i].x = x; });
    for (const q of them) { q.f = api.person('kohen', names.indexOf(q.name) + 2, { x: q.x, z: from, face: 0 }); q.g = q.f.g; q.f.tick = () => {}; } // the race moves them itself
    let stage = 'wait', clock = 0, t = 0, d = 0, shown = 0, last = null, lastAt = -9, gap = 0, steady = 0, trips = 0, down = 0, leap = 0, end = null, near = null, tapped = 0, taught = 0, taunts = 0, turned = 0, turn = 0, push = 0, urged = 0, replied = true;
    api.put(mine, from, 0); frame(from);
    const feel = meter('Rhythm'), track = el('div', 'g-track'), dots = [...them, null].map(q => { const i = el('i', q ? '' : 'you'); track.append(i); return i; }); const words = el('div', 'g-card'); words.hidden = true; words.style.cssText = 'top:auto;bottom:calc(50% - 20px)'; api.layer.append(track, feel.el, words); feel.set(0);
    const pads = makePads(api, [
      { id: 'left', text: 'Left foot', key: ['KeyA', 'ArrowLeft'], label: 'A', side: 'left', press: () => tap('left') }, { id: 'right', text: 'Right foot', key: ['KeyD', 'ArrowRight'], label: 'D', side: 'right', press: () => tap('right') },
      { id: 'wide', text: 'Wide stride', key: ['ShiftLeft', 'ShiftRight'], label: 'Shift', side: 'mid', press: wide }, { id: 'shove', text: 'Shove him', key: ['KeyX'], label: 'X', side: 'mid', press: shove, hidden: true }, { id: 'taunt', text: 'Taunt them', key: ['KeyC'], label: 'C', side: 'mid', press: taunt, hidden: true } ]);
    api.ask('Race up the ramp', 'It is very early, and there is no lottery for this yet. Whoever wants to do terumas hadeshen runs for it. The first one to come within four amos of the top wins.',
      [{ text: 'Line up', go: () => { stage = 'line'; clock = 0; api.banner('Line up', 'Left, right, left, right. Small and even steps go fastest.'); } }], 'Tap left and right in turn, one small step each. Wide strides are not for the Mizbeach.', [SRC.race, SRC.rashi]);
    function tap(side) {
      if (stage === 'line') { if (!taught) { taught = 1; api.say('Not yet. Wait for the word.'); } return; } if (stage !== 'run' || down > 0 || turned > 0 || end != null) return;
      const g = t - lastAt; if (side === last) { feel.name('Other foot'); steady *= .6; return; }
      const even = last && gap ? 1 - clamp(Math.abs(g - gap) / Math.max(g, gap, .12) * 1.6) : .5; steady += (even - steady) * .35; const push = STEP * (.68 + .32 * steady) * Math.min(1, g / FASTEST);
      d += push; gap = g; last = side; lastAt = t; tapped++; api.fx('step', { vol: .8 }); feel.name(steady > .75 ? 'Steady' : g < FASTEST ? 'Too quick' : 'Rhythm'); pads.set('left', { hot: side === 'right' }); pads.set('right', { hot: side === 'left' });
    }
    function wide() { if (stage !== 'run' || down > 0 || turned > 0 || end != null) return; leap = WIDE; down = TRIP; trips++; steady = 0; last = null; gap = 0; api.fx('swish'); api.say(trips === 1 ? 'That was a wide stride, and it tripped you. The Mechilta says to go up heel to toe.' : 'Again? Small steps.', [SRC.stride]); }
    function shove() { if (stage !== 'run' || !near || !allowed(api)) return; near.fallen = .01; stage = 'shoved'; clock = 0; api.fx('thud'); api.fx('gasp'); api.banner('He fell', ''); pads.show(false); }
    const ahead = () => them.every(q => q.d < shown - .5);
    function taunt() {
      if (turned > 0 || down > 0 || !allowed(api)) return; const won = stage === 'over' && ahead(); if (!won && !(stage === 'run' && end == null && ahead())) return;
      taunts++; turned = 1.7; replied = false; steady = 0; last = null; gap = 0; if (won) clock = -1.6; else push += .45; const l = (won ? wins : says)(); words.textContent = `“${T(l.text)}”`; words.hidden = false; api.speak(l.text, 'me'); feel.name('Showing off');
    }
    function rivals(dt) {
      for (const q of them) {
        if (q.fallen) { q.fallen = Math.min(1, q.fallen + dt * 3); q.g.userData.sit = q.fallen; move(q.g, 0, api.calm ? 0 : t); continue; }
        const lost = q.trip ? .8 : 0, at = q.trip * q.T, now = t + urged, eff = q.trip ? now - clamp(now - at, 0, lost) : now, u = clamp(eff / (q.T - lost)), was = q.d; q.down = q.trip && now > at && now < at + lost ? 1 : 0; q.d = stage === 'line' ? 0 : D * u + Math.sin(u * 9 + q.wob) * Math.sin(Math.PI * u) * .7;
        if (stage !== 'line' && u >= 1 && q.end == null) q.end = Math.min(q.T, t); const on = q.end != null ? Math.min(2.4, (t - q.end) * 2) : 0, z = from - Math.max(0, q.d) - on, moving = stage !== 'line' && !q.down && on < 2.4 ? 1 : 0;
        q.g.position.set(q.x, api.floor(q.x, z), z); q.k += (moving - q.k) * Math.min(1, dt * 8); q.g.userData.walk += Math.max(0, q.d - was || moving * dt * 2) / STEP * Math.PI * .5; q.g.userData.low = (q.g.userData.low || 0) + (q.down - (q.g.userData.low || 0)) * Math.min(1, dt * 9); q.g.userData.near(0); move(q.g, q.k * .55, api.calm ? 0 : t);
      }
    }
    let was0 = 0; // whether he was showing off a moment ago
    function tick(dt) {
      dark.flicker(t + clock); urged += (push - urged) * Math.min(1, dt * 1.5);
      if (turned > 0) { turned -= dt; if (turned < .75 && !replied) { replied = true; const q = [...them].sort((a, b) => b.d - a.d)[0]; const l = answers(); words.hidden = true; q.f.say(l.text); } if (turned <= 0 && stage === 'run' && taunts > 1) { down = TRIP; leap = 0; trips++; api.fx('thud'); api.say('He looked back, and the ramp did not wait for him.'); } }
      if (turned <= 0 && was0 > 0) feel.name('Rhythm'); was0 = turned; turn += ((turned > 0 ? 1 : 0) - turn) * Math.min(1, dt * 10);
      clock += dt; const live = stage === 'run' || stage === 'over'; if (live) t += dt; if (stage === 'line') { const n = Math.floor(clock / .8); if (n !== tapped && n < 3) { tapped = n; api.fx('tap'); } if (clock > 2.6) { stage = 'run'; t = 0; tapped = 0; api.fx('clap'); api.banner('Run!', 'Left, right, left, right'); pads.set('left', { hot: true }); } }
      if (down > 0) { const m = Math.min(leap, dt * 6); leap -= m; d += m; down -= dt; if (down <= 0) feel.name('Rhythm'); }
      const was = shown; shown += (d - shown) * Math.min(1, dt * 14); if (stage === 'run' && end == null && shown >= D) finishLine();
      const z = Math.max(to - 2.6, from - shown), pace = (shown - was) / dt; api.put(mine, z, Math.PI * turn); api.stride(clamp(pace / 4) * .8); const low = down > 0 && leap < .1 ? Math.sin(clamp(down / TRIP) * Math.PI) : 0; api.pose(low > .02 ? 'stoop' : turn > .1 ? 'point' : null, low > .02 ? low : turn);
      if (stage !== 'done') rivals(dt); near = stage === 'run' && end == null && shown > D * .2 && shown < D * .92 ? them.filter(q => !q.end && Math.abs(q.d - shown) < 1.3 && Math.abs(q.x - mine) < 4)[0] : null; pads.set('shove', { hidden: !near || !allowed(api) }); pads.set('taunt', { hidden: !allowed(api) || turned > 0 || down > 0 || !ahead() || !(stage === 'run' && end == null && shown > D * .15 || stage === 'over' && clock > 0 && !(taunts && end != null)), warn: true }); feel.set(steady, down > 0);
      [...them.map(q => q.d), shown].forEach((v, i) => dots[i].style.setProperty('--v', clamp(v / D)));
      frame(z); dark.torch.position.set(mine, me.y + 9, z + 7);
      if (stage === 'shoved' && clock > 1.7) { stage = 'done'; pushed(); } if (stage === 'over' && clock > (ahead() && allowed(api) ? 2.6 : 1.1)) { stage = 'done'; judge(); } if (stage === 'run' && t > 45) { stage = 'over'; clock = 0; end = 45; }
    }
    function frame(z) { const back = tall() ? 11 : 9.6; api.camera({ pos: [mine - 1.6, me.y + 6.2, z + back], look: [mine - 1.3, me.y + (tall() ? .4 : .9), z - 3.5] }); } // behind him, with the fire ahead
    function finishLine() { end = t; stage = 'over'; clock = 0; for (const id of ['left', 'right', 'wide']) pads.set(id, { hidden: true }); api.fx('cheer', { vol: .6 }); api.banner('Within four amos of the top', `${end.toFixed(1)} seconds`); }
    const time = q => q.end ?? q.T, tale = 'Once two of them were even, and one pushed the other. He fell and broke his leg. Beis din saw that the race had become dangerous, and set up a lottery, the payis, instead.';
    function judge() {
      const order = [...them].sort((a, b) => time(a) - time(b)), first = order[0], diff = time(first) - end, ahead = order.filter(q => time(q) < end).length;
      if (Math.abs(diff) < DEAD) return api.ask('A dead heat', `You and ${first.name} came in together, so neither of you wins. The officer calls all of you to put out your fingers. “Hatzbiu!”`, [1, 2].map(n => ({ text: n === 1 ? 'One finger' : 'Two fingers', go: () => fingers(n) })), 'He agrees on a number, begins with one of you, and counts the fingers around until he gets there.', [SRC.race, SRC.tie]);
      if (diff > 0) return done(trips ? 'silver' : 'gold', 'You won terumas hadeshen', [`You came within four amos of the top in ${end.toFixed(1)} seconds, and ${first.name} was ${diff.toFixed(1)} behind you.`, trips ? 'You tripped on a wide stride, so this is silver. Win with small steps only, and it is gold.' : 'And not one wide stride on the way.']);
      done(ahead === 1 && end < 45 ? 'bronze' : null, `${first.name} got there first`, [end < 45 ? `You came in at ${end.toFixed(1)} seconds, number ${ahead + 1} of four.` : 'The others are already on their way back down.', 'The secret is even steps, not frantic ones.']);
    }
    function fingers(n) { const f = [n, ...them.map(() => r() < .6 ? 1 : 2)], total = r() < .5 ? 80 : 100, w = count(f, Math.floor(r() * 4), total).at(-1).i; done(w ? 'silver' : trips ? 'silver' : 'gold', w ? `The count ended on ${them[w - 1].name}` : 'The count ended on you', [`He counted to ${total}.`, w ? 'You ran as well as he did, and the fingers decided.' : 'You won terumas hadeshen, in the race and in the payis.']); }
    function pushed() { done(null, 'You lost, and so did the race', ['He is hurt, and you are out.', tale], true); }
    function done(medal, title, lines, told) { pads.show(false); if (taunts && !told) { const e = api.pick(ELDER); medal = { gold: 'silver', silver: 'bronze' }[medal] || null; lines = [`An old Kohen looks at you for a while. “${e.text}”`, ...lines, medal || end < 45 ? 'Showing off cost you a medal.' : 'And you showed off, too.']; } api.finish({ medal, title, next: { text: 'Go to the goral', go: () => api.goral() }, lines: told ? lines : [...lines, tale], src: [SRC.race, SRC.stop, SRC.four, SRC.stride, SRC.after], score: end != null && end < 45 && !told ? end : null, lower: true, show: end ? `${end.toFixed(1)} seconds` : '' }); }
    return { tick, end: () => dark.end(), debug: () => ({ stage, t, shown, D, taunts, turned, trips, end, ahead: ahead(), them: them.map(q => q.d) }) };
  },
};
