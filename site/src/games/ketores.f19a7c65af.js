// The chafinah of Yom Kippur: the Kohen Gadol pours the ketores from the spoon back into his own hands, alone, and spills nothing.
// The game is the lesson before Yom Kippur, when the elders of the kehunah took him up to Beis Avtinas to teach him this (Yoma 19a).
import { T } from '../engine/lang.js';
import { clamp, ease, sefaria, el, looks, pads as makePads } from './kit.js';
const YK = 'Mishneh_Torah%2C_Service_on_the_Day_of_Atonement';
export const SRC = {
  taught: ['Yoma 19a', sefaria('Yoma', '19a')], hard: ['Yoma 49b', sefaria('Yoma', '49b')], order: ['Rambam, Avodas Yom Hakippurim 4:1', sefaria(YK, '4.1')], learn: ['Rambam, Avodas Yom Hakippurim 1:5', sefaria(YK, '1.5')],
  read: ['Mishnah Yoma 1:3', sefaria('Mishnah_Yoma', '1.3')], full: ['Yoma 48a', sefaria('Yoma', '48a')], far: ['Yoma 52b-53a', sefaria('Yoma', '52b')],
};
// Every part of the avodah: what it is called, what to do, and what the elder says when it has to be done again.
export const PARTS = [
  { id: 'fill', name: 'Fill your two hands', how: 'Hold both buttons to gather. Let go when your hands are full, but not heaped.', src: SRC.full, again: 'Full hands. Not flat, and not a mountain either.' },
  { id: 'carry', name: 'Carry the coals and the spoon', how: 'The hot, heavy pan is in your right hand and the spoon in your left. Tap each side to keep it level.', src: SRC.order, again: 'You looked at one hand, and the other one noticed.' },
  { id: 'draw', name: 'Draw the spoon to you with your thumbs', how: 'Fingertips hold the front edge. Push the handle back, left thumb and right thumb, and keep the spoon from rolling over.', src: SRC.hard, again: 'Little by little. The spoon goes where your thumbs go, and also where they do not.' },
  { id: 'turn', name: 'Turn it over into your hands', how: 'Hold both buttons to tip the spoon, and ease off before it runs too fast.', src: SRC.hard, again: 'It should run like sand, not like a wall falling down.' },
  { id: 'heap', name: 'Heap it on the coals', how: 'Your hands sway over the pan. Open them with both buttons, and only over the far side, away from your face.', src: SRC.far, again: 'On the far side. The near side is where your face is.' },
  { id: 'smoke', name: 'Wait, and then go out backwards', how: 'Do not touch anything until the smoke fills the room. Then left, right, small slow steps, without turning around.', src: SRC.order, again: 'Wait for the smoke. Everybody wants to leave early.' },
];
const PASS = .72, GOLD = 88, SILVER = 72, BRONZE = 50, N = 300; // how much must be left to pass a part in the lesson, the marks of the whole, and how many grains are drawn for full hands
export default {
  id: 'ketores', music: 'hands', name: 'The hardest avodah', what: 'The ketores of Yom Kippur, from the spoon back into your own two hands. Very difficult', kind: 'skill', role: 'kohen',
  start(api) {
    const page = el('canvas', 'g-page'), c = page.getContext('2d'), r = api.rand; looks(api); api.layer.append(page); api.walk(false); api.light(14);
    let W, H, q = 1, S, X, Y, TODAY = !!api.today, whole = false, part = -1, stage = 'wait', t = 0, idle = 0, amt = 0, fines = 0, tries = 0, note = '', pads = null, lost = {}, s = {}, fall = [], floor = [];
    const grains = Array.from({ length: N }, (_, i) => { const d = Math.sqrt((i + .5) / N), a = i * 2.39996 + r() * .5; return [Math.cos(a) * d, Math.sin(a) * d, .7 + r() * .8, ['#7a3f1f', '#93512a', '#5f2e17', '#a8683a', '#6d4a22'][Math.floor(r() * 5)]]; });
    const held = k => pads.held(k), both = () => held('l') && held('r'), id = () => PARTS[part]?.id;
    function intro() { if (TODAY) return api.ask('The hardest avodah', 'The pan is on the stone, and the kaf full of ketores is in your hand. Now all of it has to come back into your two hands, and from them onto the coals. Nobody can help you in here.', [{ text: 'Begin', go: () => { whole = true; amt = 1; begin(2); } }], null, [SRC.order, SRC.hard]); // on the day itself
      api.ask('The hardest avodah', 'On Yom Kippur the Kohen Gadol fills his two hands with ketores and puts it into a spoon. Inside, alone, he has to get it back into his hands without help. The Gemara counts it among the hardest avodos in the Mikdash. The elders teach it to him before Yom Kippur, up in Beis Avtinas.', [
      { text: 'Teach me, one part at a time', go: () => { whole = false; begin(0); } }, { text: 'All of it at once, as on the day', go: () => { whole = true; amt = 0; fines = 0; lost = {}; begin(0); } } ], '“My lord Kohen Gadol, read it yourself. Perhaps you forgot, or perhaps you never learned.”', [SRC.taught, SRC.hard, SRC.read]); }
    function begin(i) {
      part = i; const p = PARTS[i]; stage = 'ready'; t = 0; note = ''; fall = []; if (!whole) floor = []; if (!whole && i) amt = 1;
      s = { fill: { l: 0, r: 0, done: 0 }, carry: { l: 0, r: 0, vl: 0, vr: 0, go: 0, coals: 0 }, draw: { th: 0, v: 0, slide: 0, last: '', jolt: 1.2 }, turn: { tip: 0, v: 0, into: 0, left: amt, roll: 0 }, heap: { sway: 0, left: amt, far: 0, open: 0 }, smoke: { fill: 0, steps: 0, last: '', at: -9 } }[p.id]; s.start = amt;
      pads = makePads(api, [{ id: 'l', text: { carry: 'Lift the spoon', draw: 'Left thumb', smoke: 'Left foot' }[p.id] || 'Left hand', key: ['KeyA', 'ArrowLeft'], label: 'A', side: 'left', press: () => tap('l') }, { id: 'r', text: { carry: 'Lift the pan', draw: 'Right thumb', smoke: 'Right foot' }[p.id] || 'Right hand', key: ['KeyD', 'ArrowRight'], label: 'D', side: 'right', press: () => tap('r') }]);
      if (whole) { api.banner(p.name, TODAY ? p.how : ''); idle = TODAY ? 2.6 : i ? .9 : 1.6; } else { stage = 'wait'; api.ask(p.name, p.how, [{ text: tries ? 'Again' : 'I am ready', go: () => { stage = 'ready'; idle = .7; api.banner(p.name, p.how); } }], tries ? `The elder: “${p.again}”` : null, [p.src]); }
    }
    function lose(n, x, y) { n = Math.min(n, amt); if (n <= 0) return; amt -= n; lost[id()] = (lost[id()] || 0) + n; const k = n * N; s.owe = (s.owe || 0) + k; while (s.owe >= 1) { s.owe--; const a = r() * 6.28; fall.push({ x: x + Math.cos(a) * .03, y: y + Math.sin(a) * .03, vx: Math.cos(a) * .22 * r(), vy: Math.sin(a) * .22 * r(), t: .35, g: grains[Math.floor(r() * N)] }); } if (t - (s.fx || -1) > .28) { s.fx = t; api.fx('drops', { vol: .6 }); } }
    function fine(n, why) { fines += n; note = why; s.fined = (s.fined || 0) + n; api.fx('wrong', { vol: .5 }); }
    function tap(k) {
      if (stage !== 'do') return;
      if (id() === 'draw') { const d = k === 'l' ? 1 : -1; s.slide += .034 * (s.last === k ? .45 : 1) * (1 - Math.min(.7, Math.abs(s.th))); s.v += d * .62; s.last = k; api.fx('tap', { vol: .35 }); }
      if (id() === 'carry') { s['v' + k] = Math.max(s['v' + k], 0) + (k === 'r' ? .92 : .8); }
      if (id() === 'smoke') { if (s.fill < 1) return fine(5, 'Not yet. Wait until it is full of smoke.'); if (k === s.last) return; if (t - s.at < .5) { fine(2, 'Little by little.'); } s.at = t; s.last = k; s.steps++; api.fx('step', { vol: .5 }); }
    }
    function tick(dt) {
      if (innerWidth !== W || innerHeight !== H) size(); if (stage === 'ready') { idle -= dt; if (idle < 0) { stage = 'do'; t = 0; } } else if (stage === 'do') { t += dt; ({ fill, carry, draw, turn, heap, smoke })[id()](dt); } else if (stage === 'after') { idle -= dt; if (idle < 0) next(); }
      for (const g of fall) { g.t -= dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.t <= 0) floor.push(g); } fall = fall.filter(g => g.t > 0); if (floor.length > 600) floor.splice(0, floor.length - 600); paint();
    }
    // 1. Both hands close on the ketores in the vessel. Each stops where its button is let go.
    function fill(dt) { for (const k of ['l', 'r']) if (held(k) && !s['end' + k]) { s[k] += dt * (.3 + s[k] * .28); s['on' + k] = 1; } else if (s['on' + k]) s['end' + k] = 1; const m = (s.l + s.r) / 2; if (s.endl && s.endr || m > 1.35) { const over = Math.max(0, s.l - 1.06) + Math.max(0, s.r - 1.06); amt = (Math.min(1, s.l) + Math.min(1, s.r)) / 2; if (over) { fines += over * 30; s.fined = over * 30; note = 'Heaped. Some of it ran off the sides.'; } else note = amt < .9 ? 'That is not quite full.' : 'Full, and not heaped.'; end(); } }
    // 2. Two hands with different weights, each sinking unless it is lifted.
    function carry(dt) {
      s.go += dt / 13; for (const [k, g] of [['l', 1.75], ['r', 2.35]]) { s['v' + k] -= g * dt; s['v' + k] *= 1 - dt * .5; s[k] = clamp(s[k] + s['v' + k] * dt, -1, 1); if (Math.abs(s[k]) === 1) s['v' + k] *= .2; }
      const a = Math.abs(s.l) - .42, b = Math.abs(s.r) - .42; if (a > 0) lose(a * .32 * dt, .3, .56); if (b > 0) { s.coals += b * dt * 9; if (s.coals > 1) { s.coals--; fine(2, 'A coal fell off the pan.'); s.coal = [...(s.coal || []), [.66 + r() * .14, .7 + r() * .1]]; } } if (s.go >= 1) end();
    }
    // 3. The spoon wants to roll over. Every push of a thumb moves it a little and also turns it a little.
    function draw(dt) {
      s.jolt -= dt; if (s.jolt < 0) { s.jolt = .7 + r() * .9; s.v += (r() - .5) * .7; } s.v += (s.th * 4.6 - s.v * .8) * dt; s.th += s.v * dt; const a = Math.abs(s.th); if (a > .2) lose((a - .2) * .42 * dt, .5 + Math.sign(s.th) * .13, spoonY()); if (a > 1) { lose(.12, .5 + Math.sign(s.th) * .15, spoonY()); s.th = Math.sign(s.th) * .35; s.v = 0; note = 'It rolled over. Steady.'; api.fx('gasp', { vol: .4 }); }
      if (s.slide >= 1) end(); if (amt < .12) end();
    }
    // 4. It runs faster the more the spoon is tipped, and two hands can only take so much at once.
    function turn(dt) {
      s.v += ((both() ? 1.5 : held('l') || held('r') ? -.2 : -1.5) - s.v * 1.3) * dt; s.tip = clamp(s.tip + s.v * dt, 0, 1); if (s.tip === 0 || s.tip === 1) s.v = 0; const run = s.left > .004 ? Math.pow(clamp((s.tip - .3) / .7), 1.6) * .95 * (.75 + .25 * Math.sin(t * 3.1)) : 0, take = .24, out = Math.min(s.left, run * dt); s.left -= out; s.run = run; const spill = run > take ? out * (1 - take / run) : 0; s.into += out - spill; if (spill) lose(spill, .5 + (r() - .5) * .3, .6); if (s.left <= .004) { amt = s.into; end(); }
    }
    // 5. The far side of the pan, so that the smoke is near the place it is meant for and far from his face.
    function heap(dt) { s.phase = (s.phase || 0) + dt * (1.7 + s.far * 1.1); s.sway = Math.sin(s.phase) * .85 + Math.sin(s.phase * 1.73) * .15; s.open += ((both() ? 1 : 0) - s.open) * Math.min(1, dt * 14); const out = Math.min(s.left, s.open * .55 * dt); s.left -= out; if (out) { if (s.sway > .3) { s.far += out; if (t - (s.fz || -1) > .5) { s.fz = t; api.fx('sizzle', { vol: .5 }); } } else { s.near = (s.near || 0) + out; lose(out, .5 + (r() - .5) * .1, .52); if (!s.hot) { s.hot = 1; note = 'Too near. That is hot.'; } } } if (s.left <= .003) { amt = s.far; end(); } }
    function smoke(dt) { const was = s.fill; s.fill = Math.min(1, s.fill + dt / 7.5); if (s.fill === 1 && was < 1) { note = ''; api.fx('chime', { vol: .5 }); if (!whole) api.banner(PARTS[5].name, 'Now. Small slow steps.'); } if (s.steps >= 6) end(); }
    const kept = () => Math.max(0, Math.round(amt * 100 - (whole ? fines : s.fined || 0)));
    function end() { stage = 'after'; idle = whole ? .7 : 1.2; pads.show(false); const ok = kept() >= PASS * 100; api.fx(ok ? 'chime' : 'tap', { vol: .6 }); if (!whole) api.banner(ok ? pickWord() : 'Not yet', note); }
    const words = ['Good.', 'Yes. Like that.', 'Your father would be proud.', 'Very fine.', 'I have seen worse from people twice your age.', 'That is it.']; const pickWord = () => words[part];
    function next() {
      if (!whole && kept() < PASS * 100) { tries++; return begin(part); } tries = 0; if (whole && amt < .1) return done(); if (part < PARTS.length - (TODAY ? 2 : 1)) return begin(part + 1); if (whole) return done();
      stage = 'wait'; api.finish({ medal: 'bronze', title: 'You know every part', lines: ['Now play again and choose all of it at once, with no pauses and nobody to help. That is how it is on the day.', 'The elder goes home and tells his wife that it went fine, more or less.'], src: Object.values(SRC) });
    }
    function done() {
      stage = 'wait'; const n = kept(), worst = Object.entries(lost).sort((a, b) => b[1] - a[1])[0], where = worst && worst[1] > .03 ? PARTS.find(p => p.id === worst[0]).name.toLowerCase() : ''; const medal = n >= GOLD ? 'gold' : n >= SILVER ? 'silver' : n >= BRONZE ? 'bronze' : null;
      api.finish({ medal, title: medal === 'gold' ? 'Full hands, from beginning to end' : medal ? 'Most of it stayed in your hands' : 'Your hands are learning', lines: [`${n} out of 100 reached the coals.`, ...(where ? [`You lost the most at “${where}”.`] : []), medal === 'gold' ? 'He did this once a year, fasting, after a night without sleep.' : medal ? 'This was only a lesson, so nothing is lost. The elder is already filling the vessel again.' : 'That is why they taught it to him before Yom Kippur, and not on it.'], src: Object.values(SRC), score: n, show: `${n} out of 100` });
    }
    // ---- drawing: the player looks down at his own hands
    function size() { W = innerWidth; H = innerHeight; q = Math.min(devicePixelRatio || 1, 2); page.width = W * q; page.height = H * q; const low = H < 500 ? 60 : 150, top = W < 760 && H > W ? 180 : 40; S = Math.min(W * (W < 760 ? 1.12 : .9), (H - top - low) * 1.12); X = W / 2 - S / 2; Y = top + (H - top - low - S) / 2; }
    const spoonY = () => id() === 'draw' ? .33 + .2 * ease(s.slide) : .53;
    const at = (x, y) => [X + x * S, Y + y * S];
    function disc(x, y, a, b, fill, turn = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(...at(x, y), a * S, b * S, turn, 0, 7); c.fill(); }
    function gold(x, y, a, b) { const [u, v] = at(x, y), g = c.createLinearGradient(u - a * S, v - b * S, u + a * S, v + b * S); g.addColorStop(0, '#fff0b8'); g.addColorStop(.35, '#e2b34a'); g.addColorStop(.7, '#a8741f'); g.addColorStop(1, '#f0cd74'); return g; }
    function dust(x, y, a, n, sq = 1, dx = 0) { const k = Math.max(0, Math.round(n * N)); if (!k) return; const f = Math.sqrt(Math.min(1, n)) * a; disc(x + dx * .4, y, f, f * sq, '#6b3719'); for (let i = 0; i < k; i++) { const g = grains[i % N], m = Math.sqrt(Math.min(1, n)); c.fillStyle = g[3]; c.fillRect(X + (x + dx * (1 - g[0] * g[0]) + g[0] * a * Math.min(1, m * 1.02)) * S, Y + (y + g[1] * a * sq * m) * S, g[2] * S * .0055, g[2] * S * .0055); } }
    function limb(pts, w, fill) { c.strokeStyle = fill; c.lineWidth = w * S; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...at(...p))); c.stroke(); }
    // A hand from above, palm up. `d` is -1 for the left hand and 1 for the right, and `curl` closes the fingers.
    function hand(x, y, d, { curl = .4, turn: a = 0, over = 0, arm = 1 } = {}) {
      const ca = Math.cos(a * d), sa = Math.sin(a * d), P = (u, v) => [x + (u * d * ca - v * sa), y + (u * d * sa + v * ca)], skin = '#c08d68', dark = '#9c6b4a', light = '#d3a27c';
      if (arm) { limb([P(.0, .07), P(.1, .32), P(.3, .95)], .125, '#cfc8b6'); limb([P(-.012, .1), P(.085, .33), P(.285, .95)], .095, '#f4f0e4'); limb([P(0, .055), P(.012, .105)], .083, skin); }
      for (let i = 0; i < 4; i++) { const u = -.052 + i * .034, l = [.088, .102, .096, .074][i] * (1 - curl * .45); limb([P(u, -.035), P(u * 1.05 - curl * .008, -.04 - l)], .032, dark); limb([P(u, -.035), P(u * 1.05 - curl * .008, -.04 - l)], .027, i % 2 ? light : skin); }
      { const [u, v] = at(x, y), g = c.createRadialGradient(u, v, S * .01, u, v, S * .085); g.addColorStop(0, '#a67352'); g.addColorStop(1, light); c.fillStyle = g; c.beginPath(); c.ellipse(u, v, S * .07, S * .078, a * d, 0, 7); c.fill(); }
      const th = over ? [P(.06, .035), P(.03 - over * .03, -.012), P(-.03 - over * .04, .0 + over * .03)] : [P(.055, .03), P(.09, -.012), P(.086, -.058)]; limb(th, .037, dark); limb(th, .031, light); // palms up, the thumb is on the outside. `over` lays it across, onto a handle
    }
    function grip(x, y, d) { limb([[x + .06 * d, y + .035], [x + .02 * d, y - .01], [x - .022 * d, y + .004]], .037, '#9c6b4a'); limb([[x + .06 * d, y + .035], [x + .02 * d, y - .01], [x - .022 * d, y + .004]], .031, '#d3a27c'); }
    function spoon(x, y, n, { roll = 0, long = .42, tip = 0, size: z = .105 } = {}) {
      const w = z * (1 - Math.abs(roll) * .28) * 1, h = z * (1 - tip * .55), dx = roll * .035; limb([[x, y + h * .8], [x + roll * .02, y + long]], .03, '#8d611c'); limb([[x, y + h * .8], [x + roll * .02, y + long]], .02, '#e6bb58');
      disc(x + .008, y + .014, w * 1.1, h * 1.1, '#0003'); disc(x, y, w * 1.12, h * 1.12, gold(x, y, w, h)); disc(x + dx * .3, y, w * .97, h * .97, '#7d551a'); dust(x + dx, y, z * .9, n, h / z, roll * .05);
    }
    function pan(x, y, lit = 1, { heap: n = 0, long = .34, tilt = 0 } = {}) {
      limb([[x + .06, y + .1], [x + .12, y + long]], .036, '#8d611c'); limb([[x + .06, y + .1], [x + .12, y + long]], .024, '#e6bb58'); disc(x + .01, y + .016, .168, .15, '#0004'); disc(x, y, .165, .145, gold(x, y, .16, .14)); disc(x, y, .146, .127, '#2a1410');
      for (let i = 0; i < 34; i++) { const a = i * 2.4, d = Math.sqrt((i + .5) / 34) * .125, f = .5 + .5 * Math.sin(performance.now() / 400 + i * 1.9), u = x + Math.cos(a) * d + tilt * .012, v = y + Math.sin(a) * d * .87; disc(u, v, .0165, .0145, `rgb(${120 + 110 * f * lit},${34 + 62 * f * lit},${18 + 12 * f})`, a); disc(u - .003, v - .003, .007, .006, `rgba(255,${150 + 70 * f},80,${.35 + .5 * f * lit})`, a); }
      { const [u, v] = at(x, y), g = c.createRadialGradient(u, v, 0, u, v, S * .3); g.addColorStop(0, 'rgba(255,130,40,.28)'); g.addColorStop(1, 'rgba(255,130,40,0)'); c.fillStyle = g; c.fillRect(u - S * .3, v - S * .3, S * .6, S * .6); } if (n) dust(x, y - .062, .085, n, .62);
    }
    function puff(x, y, k, now) { for (let i = 0; i < 16; i++) { const f = (now * .16 + i / 16) % 1, [u, v] = at(x + Math.sin(i * 3 + now * .7) * .03 * (1 + f * 3), y - f * .34 * (1 + k)), a = S * (.03 + f * .16 * (1 + k * 2)); const g = c.createRadialGradient(u, v, 0, u, v, a); g.addColorStop(0, `rgba(238,234,226,${.3 * k ** .5 * (1 - f)})`); g.addColorStop(1, 'rgba(238,234,226,0)'); c.fillStyle = g; c.fillRect(u - a, v - a, a * 2, a * 2); } }
    // In the lesson a scale shows how level each hand is. When all of it is done at once there is none.
    function scale(x, y, v, band, name) { if (whole && !TODAY) return; const w = .2, [u, z] = at(x, y); c.fillStyle = '#0006'; c.beginPath(); c.roundRect(u - w * S / 2, z, w * S, 12, 6); c.fill(); c.fillStyle = '#7fc796'; c.beginPath(); c.roundRect(u + band[0] * w * S / 2, z, (band[1] - band[0]) * w * S / 2, 12, 6); c.fill(); c.fillStyle = '#fff'; c.fillRect(u + clamp(v, -1, 1) * w * S / 2 - 3, z - 5, 6, 22); if (name) { c.font = '600 15px Assistant, sans-serif'; c.textAlign = 'center'; c.fillText(T(name), u, z - 12); } }
    function paint() {
      const now = performance.now() / 1000, k = id(), p = s; c.setTransform(q, 0, 0, q, 0, 0); c.fillStyle = '#3a322b'; c.fillRect(0, 0, W, H); const b = S * .3; for (let y = -1; y * b < H + b; y++) for (let x = -1; x * b < W + b; x++) { const h = Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1; c.fillStyle = `rgb(${92 + h * 20},${80 + h * 18},${66 + h * 15})`; c.fillRect(x * b + (y & 1 ? b / 2 : 0) + 1.5, y * b + 1.5, b - 3, b - 3); }
      { const g = c.createRadialGradient(W / 2, Y + S * .45, S * .1, W / 2, Y + S * .45, Math.max(W, H) * .72); g.addColorStop(0, 'rgba(255,205,130,.2)'); g.addColorStop(.5, 'rgba(40,24,12,.12)'); g.addColorStop(1, 'rgba(12,8,6,.78)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      for (const g of floor) disc(g.x, g.y, g.g[2] * .0032, g.g[2] * .0032, g.g[3]);
      if (!k) { pan(.68, .36); spoon(.36, .4, 1); }
      if (k === 'fill') { disc(.51, .44, .29, .24, '#0005'); disc(.5, .42, .29, .24, gold(.5, .42, .28, .24)); disc(.5, .42, .265, .216, '#4e2a14'); dust(.5, .42, .255, 1, .8); dust(.5, .42, .2, 1, .8); const g = 1 - Math.min(1, (p.l + p.r) / 2); hand(.5 - .068 - g * .09, .47, -1, { curl: .3 + p.l * .4 }); hand(.5 + .068 + g * .09, .47, 1, { curl: .3 + p.r * .4 }); dust(.5 - .05 - g * .09, .45, .066, Math.min(1.5, p.l * p.l)); dust(.5 + .05 + g * .09, .45, .066, Math.min(1.5, p.r * p.r)); if (Math.max(p.l, p.r) > 1) dust(.5, .43, .06 + (Math.max(p.l, p.r) - 1) * .1, 1); scale(.34, .1, p.l * 1.6 - 1, [.44, .7], 'Left hand'); scale(.66, .1, p.r * 1.6 - 1, [.44, .7], 'Right hand'); }
      if (k === 'carry') { const l = -p.l * .13, z = -p.r * .13; hand(.28, .66 + l, -1, { curl: .8 }); hand(.76, .72 + z, 1, { curl: .8 }); spoon(.28, .46 + l, amt, { roll: p.l * .8, long: .3 }); pan(.68, .48 + z, 1, { tilt: p.r, long: .3 }); grip(.28, .66 + l, -1); grip(.76, .72 + z, 1); for (const o of p.coal || []) disc(o[0], o[1], .015, .013, '#d9572a'); scale(.28, .1, p.l, [-.42, .42], 'Spoon'); scale(.7, .1, p.r, [-.42, .42], 'Pan'); c.fillStyle = '#0006'; c.fillRect(W / 2 - 90, Y + S * .96, 180, 6); c.fillStyle = '#e2b34a'; c.fillRect(W / 2 - 90, Y + S * .96, 180 * clamp(p.go), 6); }
      if (k === 'draw') { pan(.5, .1, 1, { long: .1 }); const y = spoonY(), dl = held?.('l') ? 1 : 0, dr = held?.('r') ? 1 : 0; hand(.375, .57, -1, { curl: -.3, turn: -.16, over: .8 + dl * .5 }); hand(.625, .57, 1, { curl: -.3, turn: -.16, over: .8 + dr * .5 }); spoon(.5, y, amt, { roll: p.th, long: .5 }); scale(.5, .97, p.th, [-.2, .2]); c.fillStyle = '#0006'; c.fillRect(W / 2 - 90, Y + S * .92, 180, 5); c.fillStyle = '#e2b34a'; c.fillRect(W / 2 - 90, Y + S * .92, 180 * clamp(p.slide), 5); }
      if (k === 'turn') { pan(.5, .1, 1, { long: .1 }); hand(.432, .6, -1, { curl: .5 }); hand(.568, .6, 1, { curl: .5 }); dust(.5, .575, .1, p.into); if (p.run > 0) for (let i = 0; i < p.run * 90; i++) { const f = r(); disc(.5 + (r() - .5) * .1 * (.5 + p.run), .47 + f * .1, .003, .003, grains[i][3]); } spoon(.5, .43 - p.tip * .02, p.left, { long: .5 - p.tip * .1, tip: p.tip }); scale(.5, .97, clamp(p.run / .48, 0, 1) * 2 - 1, [-1, 0], 'How fast it runs'); }
      if (k === 'heap') { pan(.5, .36, 1, { heap: p.far, long: .1 }); const y = .36 - p.sway * .13 + .1; hand(.432 - p.open * .03, y + .04, -1, { curl: .5 - p.open * .4 }); hand(.568 + p.open * .03, y + .04, 1, { curl: .5 - p.open * .4 }); dust(.5, y + .005, .1, p.left); puff(.5, .3, p.far * .5, now); if (!whole || TODAY) { c.strokeStyle = '#7fc796'; c.lineWidth = 4; c.beginPath(); c.ellipse(...at(.5, .36), .18 * S, .16 * S, 0, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); } }
      if (k === 'smoke') { const back = p.steps * .03; pan(.5, .33 - back, 1, { heap: amt, long: .1 }); hand(.36, .8, -1, { curl: .2 }); hand(.64, .8, 1, { curl: .2 }); puff(.5, .28 - back, .5 + p.fill, now); c.fillStyle = `rgba(226,221,211,${.86 * p.fill ** 1.5})`; c.fillRect(0, 0, W, H); }
      for (const g of fall) disc(g.x, g.y - Math.sin(g.t / .35 * Math.PI) * .02, g.g[2] * .0036, g.g[2] * .0036, g.g[3]); if (note && stage !== 'wait' && part >= 0) { c.font = '700 20px Assistant, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#1d2433d0'; const w = c.measureText(T(note)).width + 30, y = Math.max(Y + S * .02, W < 760 ? 172 : 90); c.beginPath(); c.roundRect(W / 2 - w / 2, y - 24, w, 36, 18); c.fill(); c.fillStyle = '#fff'; c.fillText(T(note), W / 2, y + 1); }
    }
    size(); paint(); intro();
    return { tick, debug: () => ({ id: id(), stage, s, amt, t, fines, kept: kept(), lost }) };
  },
};
