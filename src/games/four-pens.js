// Ben Kamtzar's skill: four pens between his fingers, and a word of four letters written all at once.
import { clamp, deck, sefaria, el, looks, pads as makePads } from './kit.js';
export const SRC = { pens: ['Yoma 38b', sefaria('Yoma', '38b.3')] };
// Each letter is a list of strokes in the order of writing, inside a box from 0 to 1, with y going down.
const L = {
  ב: [[[.88, .1], [.9, .3], [.88, .86]], [[1, .9], [.05, .9]], [[.88, .1], [.12, .1]]], ג: [[[.35, .1], [.68, .12], [.7, .55], [.78, .9]], [[.68, .62], [.25, .9]]], ה: [[[.08, .1], [.92, .1], [.92, .9]], [[.16, .42], [.14, .9]]],
  ו: [[[.38, .1], [.62, .12], [.6, .9]]], ח: [[[.08, .1], [.92, .1], [.92, .9]], [[.14, .12], [.14, .9]]], ט: [[[.36, .14], [.1, .12], [.12, .9], [.88, .9], [.9, .14], [.6, .12], [.58, .34]]], י: [[[.36, .1], [.64, .12], [.6, .42]]],
  כ: [[[.12, .1], [.86, .1], [.9, .5], [.86, .9], [.1, .9]]], ל: [[[.24, -.24], [.24, .12], [.86, .12], [.86, .48], [.44, .92]]], מ: [[[.12, .1], [.22, .26], [.1, .9]], [[.22, .26], [.55, .1], [.9, .24], [.9, .9], [.4, .9]]],
  נ: [[[.36, .1], [.72, .12], [.74, .9], [.24, .9]]], ר: [[[.1, .1], [.76, .1], [.9, .26], [.88, .9]]], ש: [[[.94, .1], [.86, .62], [.5, .9]], [[.5, .12], [.46, .56], [.4, .82]], [[.08, .1], [.14, .62], [.5, .9]]],
  ת: [[[.14, .1], [.92, .1], [.92, .9]], [[.28, .12], [.24, .82], [.04, .9]]], ם: [[[.9, .9], [.9, .1], [.12, .1], [.12, .9], [.9, .9]]],
};
// Ordinary words only. Never one of the Names, and never a word that needs care.
export const WORDS = { 2: [['חג', 'chag', 'a festival'], ['גג', 'gag', 'a roof'], ['חם', 'cham', 'hot'], ['בת', 'bas', 'a daughter']], 3: [['לחם', 'lechem', 'bread'], ['כתב', 'kesav', 'handwriting'], ['שיר', 'shir', 'a song'], ['גשם', 'geshem', 'rain']], 4: [['שמחה', 'simchah', 'joy'], ['חכמה', 'chochmah', 'wisdom'], ['ברכה', 'berachah', 'a blessing'], ['מתנה', 'matanah', 'a gift'], ['נרות', 'neiros', 'lamps']] };
export const LEVELS = [{ n: 2, T: 6.4, title: 'Two pens' }, { n: 3, T: 7, title: 'Three pens' }, { n: 4, T: 7.6, title: 'Four pens' }, { n: 4, T: 6, title: 'Four pens, and quicker' }, { n: 4, T: 15, title: 'Now teach a student', teach: true }];
const KEYS = { 2: [['KeyF', 'F'], ['KeyJ', 'J']], 3: [['KeyD', 'D'], ['KeyF', 'F'], ['KeyJ', 'J']], 4: [['KeyD', 'D'], ['KeyF', 'F'], ['KeyJ', 'J'], ['KeyK', 'K']] };
const GRACE = .14, CLEAN = .86, SLIP = 1.15; // seconds forgiven at each end of a stroke, how much of a letter must be right, and how long a student's slip can still be caught
const len = s => s.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0);
// When each stroke is written: [start, end, points], in parts of the whole, with the pen lifted in between.
export function score(letter, wait) { const strokes = L[letter], total = strokes.reduce((a, s) => a + len(s), 0), lift = .13, free = .9 - wait - lift * (strokes.length - 1); let at = .04 + wait; return strokes.map(s => { const w = free * len(s) / total, q = [at, at + w, s]; at += w + lift; return q; }); }
export default {
  id: 'four-pens', name: 'Four pens at once', what: 'Write a word of four letters with four pens, all at the same time', kind: 'skill', role: 'yisrael',
  start(api) {
    const page = el('canvas', 'g-page'), c = page.getContext('2d'), r = api.rand, draw = { 2: deck(WORDS[2], r), 3: deck(WORDS[3], r), 4: deck(WORDS[4], r) }; looks(api); api.layer.append(page); api.walk(false);
    let level = 0, word, pens = [], pads = null, stage = 'wait', t = 0, slips = [], tally = [], tries = 0, demo = true, W = 0, H = 0, ratio = 1, fussy = 0, idle = 0;
    api.ask('Four pens at once', 'Ben Kamtzar held four pens between his fingers. When a word had four letters, he wrote all four at the same moment.', [{ text: 'Pick up two pens', go: () => begin(0) }], 'Hold a button while its pen is on the page, and let go when the pen lifts. The bar under each letter shows what is coming.', [SRC.pens]);
    function begin(i, again) {
      level = i; const q = LEVELS[i]; if (!again) { word = draw[q.n](); tries = 0; } const letters = [...word[0]];
      pens = letters.map((ch, k) => ({ ch, plan: score(ch, q.teach ? 0 : [0, .06, .03, .09][k]), right: 0, all: 0, ink: [], blots: [], held: false, wob: 0, slip: null, bad: 0 })); // the first letter is on the right
      const order = pens.map((_, k) => k).reverse(); pads = makePads(api, order.map((k, at) => ({ id: 'p' + k, text: '', big: letters[k], key: KEYS[q.n][at][0], label: KEYS[q.n][at][1], side: 'g4', press: () => press(k) })));
      slips = []; if (q.teach) { let at = 1.6; const turn = deck([0, 1, 2, 3], r); while (at < q.T - 1.4) { slips.push({ at, k: turn(), state: 0 }); at += 1.5 - slips.length * .06; } } t = -1.4; stage = demo ? 'demo' : 'write'; fussy = 0; size();
      api.banner(q.title, q.teach ? 'He holds the pens. When one shakes, press it quickly to steady his hand.' : stage === 'demo' ? 'Watch once how it goes' : `${word[1]}, ${word[2]}`);
    }
    function press(k) {
      const p = pens[k]; if (stage !== 'write' || !LEVELS[level].teach) return; const s = p.slip;
      if (s) { s.state = 2; p.slip = null; api.fx('tap'); pads.set('p' + k, { warn: false }); } else if (t > .5) { fussy++; api.fx('tap'); if (fussy === 3) api.say('“I can do that one myself, you know.”'); }
    }
    function tick(dt) {
      if (!pens.length || stage === 'wait') { paint(); return; } const q = LEVELS[level]; t += dt; const u = t / q.T; if (stage === 'after') { idle -= dt; paint(); if (idle < 0) next(); return; }
      if (q.teach) for (const s of slips) { if (!s.state && t >= s.at) { s.state = 1; const p = pens[s.k]; p.slip = s; pads.set('p' + s.k, { warn: true }); } if (s.state === 1 && t > s.at + SLIP) { s.state = 3; const p = pens[s.k]; p.slip = null; p.bad++; pads.set('p' + s.k, { warn: false }); const at = where(p, u) || p.last; if (at) p.blots.push([at[0], at[1], .1]); api.fx('drops'); } }
      pens.forEach((p, k) => {
        const on = p.plan.find(s => u >= s[0] && u <= s[1]), hold = stage === 'demo' || q.teach ? !!on : pads.held('p' + k), near = p.plan.some(s => Math.min(Math.abs(t - s[0] * q.T), Math.abs(t - s[1] * q.T)) < GRACE), at = where(p, u);
        if (stage === 'demo') pads.set('p' + k, { hot: hold }); if (at) p.last = at; p.wob += ((p.slip ? 1 : 0) - p.wob) * Math.min(1, dt * 12);
        if (on) { p.all += dt; if (hold || near) p.right += dt; if (hold || (near && u > on[0] + .001)) { const n = Math.sin(t * 41 + k) * .035 * p.wob; p.ink.push([at[0] + n, at[1] + n * .7, on]); } }
        else if (hold && !near && u > 0 && u < .97) { p.wrong = (p.wrong || 0) + dt; const b = p.blots.at(-1); if (p.last) { if (b && b[3] === p.ink.length) b[2] = Math.min(.13, b[2] + dt * .16); else { p.blots.push([p.last[0], p.last[1], .04, p.ink.length]); api.fx('drops', { vol: .5 }); } } }
      });
      paint(); if (u >= 1) settle();
    }
    const good = p => LEVELS[level].teach ? !p.bad : (p.right - (p.wrong || 0) * .7) / (p.all || 1) >= CLEAN;
    function settle() {
      if (stage === 'demo') { demo = false; pens.forEach((_, k) => pads.set('p' + k, { hot: false })); api.banner('Your turn', 'Hold while the pen writes, and let go when it lifts'); const w = word; begin(0, true); word = w; t = -2; return; }
      const n = pens.filter(good).length; tries++; stage = 'after'; idle = 1.9; api.fx(n === pens.length ? 'chime' : n * 2 >= pens.length ? 'tap' : 'wrong'); pads.show(false);
      api.banner(n === pens.length ? 'Clean, every letter' : `${n} of ${pens.length} letters are clean`, `${word[1]}, ${word[2]}`); pens.pass = n * 2 >= pens.length || tries >= 3; if (pens.pass) tally[level] = n;
    }
    function next() {
      if (!pens.pass) return begin(level, true); if (level < LEVELS.length - 1) { if (LEVELS[level + 1].teach) { stage = 'wait'; return api.ask('Will you teach it?', 'They asked Ben Kamtzar why he would not teach this to anyone else. Others who kept a craft secret had an answer. He had none.', [{ text: 'Teach a student', go: () => begin(level + 1) }, { text: 'Keep it to myself', go: () => done(true) }], null, [SRC.pens]); } return begin(level + 1); } done();
    }
    function done(kept) {
      stage = 'wait'; const all = LEVELS.slice(0, 4).reduce((a, q) => a + q.n, 0), n = tally.slice(0, 4).reduce((a, b) => a + (b || 0), 0), st = tally[4] || 0, four = Math.max(tally[2] || 0, tally[3] || 0);
      const medal = kept ? null : four === 4 && st >= 3 ? 'gold' : n >= all * .75 && st >= 2 ? 'silver' : 'bronze';
      api.finish({ medal, title: kept ? 'You kept it to yourself' : st >= 3 ? 'Now two of you can do it' : 'Your student is on his way', lines: kept ? [`You wrote ${n} of ${all} letters cleanly, and nobody else will ever know how.`, 'That is what Ben Kamtzar did, and the Gemara does not remember him kindly for it. Teach a student to get the medal.'] : [`You wrote ${n} of ${all} letters cleanly.`, st === 4 ? 'Your student wrote four out of four. He is already telling people that it was easy.' : `Your student wrote ${st} of 4 letters cleanly.`, 'Ben Kamtzar never taught this to anyone. You did.'], src: [SRC.pens], score: kept ? null : n + st, show: `${n + st} clean letters` });
    }
    // Where the pen of this letter is, in the letter's own box.
    function where(p, u) { const s = p.plan.find(q => u >= q[0] && u <= q[1]); if (!s) return null; let d = (u - s[0]) / (s[1] - s[0]) * len(s[2]); for (let i = 1; i < s[2].length; i++) { const a = s[2][i - 1], b = s[2][i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === s[2].length - 1) { const k = clamp(d / l); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } d -= l; } }
    function size() { W = innerWidth; H = innerHeight; ratio = Math.min(devicePixelRatio || 1, 2); page.width = W * ratio; page.height = H * ratio; }
    // A reed pen cut straight: broad on the strokes that go across and thin on those that go down.
    function nib(x, y, s, col) { c.fillStyle = col; c.save(); c.translate(x, y); c.rotate(-.16); c.fillRect(-s * .045, -s * .085, s * .09, s * .17); c.restore(); }
    function path(pts, x0, y0, s, col) { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * s / (s * .025))); for (let j = 0; j <= n; j++) nib(x0 + (ax + (bx - ax) * j / n) * s, y0 + (ay + (by - ay) * j / n) * s, s, col); } }
    function paint() {
      if (innerWidth !== W || innerHeight !== H) size(); c.setTransform(ratio, 0, 0, ratio, 0, 0); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f1e6cb'); g.addColorStop(1, '#e2d2ab'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!pens.length) return;
      const q = LEVELS[level], n = pens.length, narrow = W < 760, wide = Math.min(W - (narrow ? 20 : 80), n * 210), cell = wide / n, top = narrow ? 176 : H < 480 ? 70 : 112, low = H - (pads?.height || 150) - 40, s = Math.min(cell * .74, (low - top - 34) * .74), y0 = top + (low - top - 34 - s) / 2 + s * .1, u = clamp(t / q.T), right = W / 2 + wide / 2;
      c.strokeStyle = '#b39a6a66'; c.lineWidth = 1; for (const y of [y0 + s * .02, y0 + s * 1.02]) { c.beginPath(); c.moveTo(W / 2 - wide / 2 - 20, y); c.lineTo(right + 20, y); c.stroke(); } // the ruled lines
      pens.forEach((p, k) => {
        const x0 = right - cell * (k + .5) - s / 2, on = p.plan.find(z => u >= z[0] && u <= z[1] && t > 0); for (const z of p.plan) path(z[2], x0, y0, s, '#cdbb90'); // the letter to write, pale
        for (let i = 1; i < p.ink.length; i++) if (p.ink[i][2] === p.ink[i - 1][2] && Math.hypot(p.ink[i][0] - p.ink[i - 1][0], p.ink[i][1] - p.ink[i - 1][1]) < .12) path([p.ink[i - 1], p.ink[i]], x0, y0, s, '#1b1510'); for (const b of p.blots) { c.fillStyle = '#1b1510'; c.beginPath(); c.ellipse(x0 + b[0] * s, y0 + b[1] * s, b[2] * s, b[2] * s * .82, .4, 0, 7); c.fill(); }
        const bx = x0, bw = s, by = low - 20; c.fillStyle = '#c9b78c'; c.beginPath(); c.roundRect(bx, by, bw, 14, 7); c.fill(); c.fillStyle = '#7a5a2c'; for (const z of p.plan) { c.beginPath(); c.roundRect(bx + bw * (1 - z[1]), by, bw * (z[1] - z[0]), 14, 5); c.fill(); } c.fillStyle = '#c4242b'; c.fillRect(bx + bw * (1 - u) - 2, by - 5, 4, 24); // the bar runs from right to left, like the word
        const at = on ? where(p, u) : t <= 0 ? p.plan[0][2][0] : p.last; if (at && stage !== 'after') { const px = x0 + at[0] * s + Math.sin(t * 60) * 5 * p.wob, py = y0 + at[1] * s, up = on ? 0 : s * .1, l = s * .95; c.save(); c.translate(px, py - up); c.rotate(.5); c.fillStyle = '#1b1510'; c.fillRect(-s * .03, -s * .1, s * .06, s * .1); c.fillStyle = p.wob > .3 ? '#c4242b' : '#b98d4e'; c.beginPath(); c.moveTo(-s * .03, -s * .09); c.lineTo(-s * .045, -s * .2); c.lineTo(-s * .045, -l); c.lineTo(s * .045, -l); c.lineTo(s * .045, -s * .2); c.lineTo(s * .03, -s * .09); c.fill(); c.fillStyle = '#ffffff40'; c.fillRect(-s * .03, -l, s * .02, l - s * .2); c.restore(); }
        if (stage === 'after') { c.fillStyle = good(p) ? '#2f7a4c' : '#a3262a'; c.font = `700 ${Math.max(20, s * .17)}px Assistant, sans-serif`; c.textAlign = 'center'; c.fillText(good(p) ? '✓' : '✗', x0 + s / 2, y0 + s * 1.28); }
      });
      if (t < 0 && stage !== 'after') { c.fillStyle = '#5a4526'; c.font = '700 22px Assistant, sans-serif'; c.textAlign = 'center'; c.fillText(stage === 'demo' ? 'Watch' : 'Ready', W / 2, top + 4); }
    }
    size(); paint(); return { tick, debug: () => ({ teach: !!LEVELS[level].teach, want: pens.map(p => stage === "write" && p.plan.some(s => t / LEVELS[level].T >= s[0] && t / LEVELS[level].T <= s[1])) }) };
  },
};
