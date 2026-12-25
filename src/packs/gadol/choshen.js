import { looks, el, ease, clamp } from '../../games/kit.js';
import { T } from '../../engine/lang.js';
import { klei, yoma } from '../levi/refs.js';
// What the Kohen Gadol sees when he is asked: letters of the shevatim stand out from the stones of the choshen, and he reads them together.
// The names are in the order of their birth, from Reuven on the odem to Binyamin on the yashfe, with the Avos above Reuven (Rambam, Klei Hamikdash 9:7).
// Below Binyamin stood two more words. They have a Name in them, so they are not written here. The Name in the fold of the choshen is not shown or spoken of as something to see.
export const STONES = [['ראובן', '#a3202b'], ['שמעון', '#2f8a4a'], ['לוי', '#d9d2c6'], ['יהודה', '#3fa3c9'], ['דן', '#1c2a55'], ['נפתלי', '#e6eef2'], ['גד', '#3d5aa8'], ['אשר', '#7c7d80'], ['יששכר', '#8d4a76'], ['זבולן', '#d3b45a'], ['יוסף', '#1b191d'], ['בנימין', '#6b8f63']]; // colors by stone, after Bamidbar Rabbah 2:7. The ninth to the twelfth are partly a guess
// [stone, letter of its name], in the order in which they are read. `gap` is a space after that letter.
export const ANSWERS = {
  go: { letters: [[1, 2], [2, 0], [3, 4]], word: 'עלה', says: 'Go up' }, // as Rashi spells it out, Yoma 73b
  stay: { letters: [[2, 0], [0, 1], [5, 2], [1, 2], [9, 3], [3, 4]], gap: 1, word: 'לא תעלה', says: 'Do not go up' },
};
for (const a of Object.values(ANSWERS)) if (a.letters.map(([i, n]) => STONES[i][0][n]).join('') !== a.word.replace(' ', '')) throw Error(`The letters do not spell ${a.word}`);
export const asked = { answer: 'go' };
const HE = '"Frank Ruhl Libre", "David Libre", "Times New Roman", serif', INK = '#fff3c4';

export const choshen = {
  id: 'gadol-choshen', name: 'The letters of the choshen', what: 'Read the answer of the Urim VeTumim', goal: 'Read the letters that stand out', kind: 'puzzle', role: 'gadol', music: 'solemn', hidden: true,
  start(api) {
    looks(api); api.walk(false); const A = { ...ANSWERS[asked.answer], letters: [...ANSWERS[asked.answer].letters] }, N = A.letters.length, cv = el('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none'; api.layer.append(cv, el('style', '', '#toast{bottom:92px!important}@media(min-width:900px){#toast{left:auto!important;right:24px!important;bottom:40px!important;transform:none!important;max-width:min(300px,calc(50vw - 330px))!important}}')); const c = cv.getContext('2d');
    let t = 0, read = 0, stage = 'rise', join = 0, over = false, idle = 0, auto = [], back = null, L = null, miss = 0; const up = A.letters.map(() => 0), order = A.letters.map((_, i) => i).sort((a, b) => A.letters[a][0] - A.letters[b][0]); // they stand out in the order of the stones, not of the word
    api.banner('He looks at the choshen', 'Those behind him see only his back');
    // Everything that does not change is drawn once for each size of the screen.
    function plan() {
      const q = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; if (L && L.W === W && L.H === H && L.q === q) return; cv.width = W * q; cv.height = H * q; const low = W < H ? 176 : 146, top = W < H ? 118 : 74, S = Math.min(W * .92, H - low - top), X = W / 2 - S / 2, Y = top + (H - low - top - S) / 2, m = S * .085, w = (S - m * 2) / 3, h = (S - m * 2) / 4;
      const cells = STONES.map((_, i) => ({ x: X + S - m - w * (i % 3 + .5), y: Y + m + h * (Math.floor(i / 3) + .5), w: w * .84, h: h * .76 })); L = { q, W, H, S, X, Y, cells, f: Math.min(h * .4, w * .27) }; back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const b = back.getContext('2d'); b.scale(q, q);
      const line = (x0, y0, x1, y1, col, wd) => { b.strokeStyle = col; b.lineWidth = wd; b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke(); }, g0 = b.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#1d3f86'); g0.addColorStop(1, '#0d2150'); b.fillStyle = g0; b.fillRect(0, 0, W, H); for (let x = -H; x < W; x += 7) line(x, 0, x + H * .3, H, '#ffffff0b', 2); // the me'il, all techeiles
      const weave = (x, y, wd, ht) => { const col = ['#b98a2c', '#23408c', '#5d2456', '#8e1f2a', '#d8ccb0']; b.save(); b.beginPath(); b.rect(x, y, wd, ht); b.clip(); const u = Math.max(3, S / 130); for (let j = 0; j * u < ht; j++) for (let i = 0; i * u * 3 < wd + u * 3; i++) { b.fillStyle = col[(i * 2 + j) % 5]; b.fillRect(x + i * u * 3 - (j % 3) * u, y + j * u, u * 3 - .6, u - .6); } const s = b.createLinearGradient(x, y, x + wd, y + ht); s.addColorStop(0, '#fff2'); s.addColorStop(.5, '#0002'); s.addColorStop(1, '#0007'); b.fillStyle = s; b.fillRect(x, y, wd, ht); b.restore(); };
      weave(X - S * .02, Y + S * .97, S * 1.04, H); b.fillStyle = '#0006'; b.fillRect(X + 5, Y + 9, S, S); weave(X, Y, S, S); b.strokeStyle = '#e0b850'; b.lineWidth = S * .012; b.strokeRect(X + S * .012, Y + S * .012, S * .976, S * .976);
      const ring = (x, y) => { b.strokeStyle = '#7a5612'; b.lineWidth = S * .016; b.beginPath(); b.arc(x, y + 2, S * .024, 0, 7); b.stroke(); b.strokeStyle = '#f1cf6a'; b.lineWidth = S * .011; b.beginPath(); b.arc(x, y, S * .024, 0, 7); b.stroke(); };
      for (const s of [0, 1]) { const x = X + S * (s ? .97 : .03); for (let i = 0; i < 26; i++) { b.strokeStyle = i % 2 ? '#f1cf6a' : '#b07f22'; b.lineWidth = S * .007; b.beginPath(); b.ellipse(x + (s ? 1 : -1) * i * S * .006, Y - i * S * .017, S * .008, S * .012, i % 2 ? .6 : -.6, 0, 7); b.stroke(); } line(x, Y + S * .97, x + (s ? S : -S) * .05, Y + S * 1.12, '#2f62c4', S * .013); ring(x, Y + S * .03); ring(x, Y + S * .97); } // gold chains above, techeiles cords below
      cells.forEach((e, i) => { const r = e.h * .16, box = (d, fill) => { b.fillStyle = fill; b.beginPath(); b.roundRect(e.x - e.w / 2 - d, e.y - e.h / 2 - d, e.w + d * 2, e.h + d * 2, r + d); b.fill(); }, e1 = S * .016; b.save(); b.shadowColor = '#000a'; b.shadowBlur = 8 * q; b.shadowOffsetY = 4 * q; const g = b.createLinearGradient(e.x - e.w / 2, e.y - e.h / 2, e.x + e.w / 2, e.y + e.h / 2); g.addColorStop(0, '#fbe49a'); g.addColorStop(.5, '#c9952f'); g.addColorStop(1, '#8a5f17'); box(e1, g); b.restore(); box(1, '#5a3d0e'); box(0, STONES[i][1]);
        const s = b.createRadialGradient(e.x - e.w * .22, e.y - e.h * .3, e.h * .05, e.x, e.y, e.w * .62); s.addColorStop(0, '#ffffff90'); s.addColorStop(.3, '#ffffff22'); s.addColorStop(.75, '#00000010'); s.addColorStop(1, '#00000070'); box(0, s); b.save(); b.beginPath(); b.roundRect(e.x - e.w / 2, e.y - e.h / 2, e.w, e.h, r); b.clip(); b.fillStyle = '#ffffff1c'; b.beginPath(); b.moveTo(e.x - e.w * .5, e.y - e.h * .5); b.lineTo(e.x + e.w * .1, e.y - e.h * .5); b.lineTo(e.x - e.w * .2, e.y + e.h * .5); b.lineTo(e.x - e.w * .5, e.y + e.h * .5); b.fill(); b.restore(); });
      L.at = STONES.map(([name], i) => { const e = cells[i], own = i ? 0 : L.f * .3, size = L.f; c.font = `700 ${size}px ${HE}`; const all = [...name].map(ch => c.measureText(ch).width + size * .06), sum = all.reduce((a, v) => a + v, 0); let x = e.x + sum / 2; return all.map(v => { x -= v; return { x: x + v / 2, y: e.y + own, size }; }); });
      STONES.forEach(([name], i) => [...name].forEach((ch, n) => cut(b, ch, L.at[i][n], light(i), dark(i)))); const e = cells[0]; b.font = `700 ${L.f * .4}px ${HE}`; b.textAlign = 'center'; b.textBaseline = 'middle'; b.direction = 'rtl'; b.fillStyle = '#2a0508'; b.fillText('אברהם יצחק ויעקב', e.x, e.y - e.h * .3 + 1, e.w * .92); b.fillStyle = '#f0c9b4'; b.fillText('אברהם יצחק ויעקב', e.x, e.y - e.h * .3, e.w * .92);
    }
    const dark = i => ['#1b191d', '#1c2a55'].includes(STONES[i][1]), light = i => ['#d9d2c6', '#e6eef2', '#d3b45a'].includes(STONES[i][1]);
    function cut(b, ch, p, pale, dim) { b.font = `700 ${p.size}px ${HE}`; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillStyle = pale ? '#ffffffb0' : '#ffffff40'; b.fillText(ch, p.x, p.y + 1.4); b.fillStyle = dim ? '#b9a98a' : pale ? '#4a3f33' : '#0b0708c8'; b.fillText(ch, p.x, p.y); } // engraved
    const char = i => STONES[A.letters[i][0]][0][A.letters[i][1]], home = i => L.at[A.letters[i][0]][A.letters[i][1]];
    const spot = i => { const s = Math.min(L.S * .16, L.W / (N + 3)), all = N + (A.gap ? .6 : 0), n = i + (A.gap && i > A.gap ? .6 : 0); return { x: L.W / 2 + (all / 2 - n - .5) * s * 1.05, y: L.Y + L.S * .5, size: s * 1.25 }; }; // where a letter goes when they join
    function draw() {
      plan(); const { q, W, H } = L; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(q, 0, 0, q, 0, 0); const most = Math.max(...up); c.fillStyle = `rgba(6,8,22,${.42 * most + .2 * join})`; c.fillRect(0, 0, W, H);
      const each = f => A.letters.forEach((_, i) => { const k = ease(up[i]); if (k <= 0) return; const a = home(i), b = spot(i), j = ease(join), beat = api.calm ? 0 : Math.sin(t * 2.1 + i * 1.3) * .5 + .5; f(i, { x: a.x + (b.x - a.x) * j, y: a.y + (b.y - a.y) * j - L.f * .3 * k * (1 - j), size: a.size * (1 + .75 * k) * (1 - j) + b.size * j }, k, beat); });
      if (join > 0) { c.fillStyle = `rgba(8,10,28,${.6 * join})`; c.fillRect(0, L.Y + L.S * .36, W, L.S * .28); }
      c.globalCompositeOperation = 'lighter'; each((i, p, k, beat) => { const r = p.size * (1.25 + .2 * beat), g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r), a = k * (i < read ? .42 : .75); g.addColorStop(0, `rgba(255,214,120,${a})`); g.addColorStop(.45, `rgba(255,170,50,${a * .35})`); g.addColorStop(1, 'rgba(255,150,30,0)'); c.fillStyle = g; c.fillRect(p.x - r, p.y - r, r * 2, r * 2); }); c.globalCompositeOperation = 'source-over';
      each((i, p, k) => { const ch = char(i), deep = Math.max(1, Math.round(p.size * .13 * k)); c.font = `700 ${p.size}px ${HE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = `rgba(0,0,0,${.45 * k})`; c.fillText(ch, p.x + deep * .9, p.y + deep * 2.2); c.fillStyle = '#9a6a16'; for (let d = deep; d > 0; d--) c.fillText(ch, p.x + d * .35, p.y + d); const g = c.createLinearGradient(0, p.y - p.size * .5, 0, p.y + p.size * .5); g.addColorStop(0, '#fffbe6'); g.addColorStop(1, i < read ? '#ffd873' : '#ffc23c'); c.fillStyle = g; c.fillText(ch, p.x, p.y); });
      if (stage !== 'rise') { const y = L.Y + L.S + (W < H ? 34 : 26), s = W < H ? 40 : 34; c.font = `700 ${s}px ${HE}`; c.textBaseline = 'middle'; c.textAlign = 'center'; const cell = s * .92, n = N + (A.gap ? .6 : 0); for (let i = 0; i < N; i++) { const x = W / 2 + (n / 2 - i - (A.gap && i > A.gap ? .6 : 0) - .5) * cell; c.fillStyle = '#0009'; c.beginPath(); c.roundRect(x - cell * .45, y - s * .62, cell * .9, s * 1.24, 6); c.fill(); if (i < read) { c.fillStyle = INK; c.fillText(char(i), x, y + 1); } } }
    }
    const key = { id: 'next', side: 'mid', key: ['Space', 'KeyE'], label: 'Space' };
    function take(i) {
      if (stage !== 'read') return; if (char(i) !== char(read) || i < read) { if (i < read) return; api.fx('tap'); miss++; api.say(miss > 1 ? 'The first letter of the word comes first. Hebrew is read from right to left.' : 'The letters are right, but not yet their order. Ruach hakodesh showed him how to join them (Ramban, Shemos 28:30). Read them again.', [['Ramban, Shemos 28:30', 'https://www.sefaria.org/Ramban_on_Exodus.28.30']]); return; }
      if (i !== read) { [A.letters[i], A.letters[read]] = [A.letters[read], A.letters[i]]; [up[i], up[read]] = [up[read], up[i]]; } // two letters that are the same may be read either way round
      read++; api.fx('chime', { vol: .35 }); if (read === N) done(); else api.banner('Read them together', `${read} of ${N}`);
    }
    function done() {
      stage = 'done'; api.banner(`${A.word}: ${A.says}`, 'Each letter stood out in its own place'); api.say('So says Rabbi Yochanan, and the Rambam writes the same: the letters stand out, and the kohen reads them together. Reish Lakish says that they come together by themselves.', [klei(10, 11), yoma('73b')]);
      auto = []; const go = { ...key, side: 'pick', text: 'Answer the king', press: end }, other = { id: 'other', side: 'pick', key: 'KeyR', label: 'R', text: 'As Reish Lakish says', press: () => { if (stage === 'join') return; stage = 'join'; document.getElementById('toast').hidden = true; api.fx('cloth'); api.banner('The letters come together', 'Reish Lakish, Yoma 73b'); api.buttons([{ ...go, side: 'mid' }]); } }; api.buttons([other, go]); auto = [[5, other.press], [5, end]];
    }
    function end() { if (over) return; over = true; api.buttons(null); api.finish({ part: 1, medal: 'gold', title: 'The answer has been read', lines: [], score: 100, show: A.says, src: [klei(10, 11)] }); }
    cv.onpointerdown = e => { if (stage !== 'read' || !L) return; let near = -1, d = L.f * 1.5; A.letters.forEach((_, i) => { const p = home(i), v = Math.hypot(e.clientX - p.x, e.clientY - p.y + L.f * .3); if (v < d) { d = v; near = i; } }); if (near >= 0) take(near); };
    api.fx('cloth', { vol: .4 }); draw(); document.fonts?.ready.then(() => { L = null; });
    return { tick(dt) {
      t += dt; order.forEach((i, n) => { const was = up[i]; up[i] = clamp((t - 1.6 - n * .75) / 1.3); if (!was && up[i]) api.fx('chime', { vol: .18 }); });
      if (stage === 'rise' && t > 1.6 + (N - 1) * .75 + 1.4) { stage = 'read'; api.banner('Read them together', api.touch ? 'Tap the letters in the order of the answer' : 'Click the letters in the order of the answer'); api.buttons([{ ...key, text: 'Show me the next letter', press: () => take(read) }]); }
      if (document.body.classList.contains('watching')) { idle += dt; if (stage === 'read' && idle > .9) { idle = 0; take(read); } else if (auto.length && idle > auto[0][0]) { idle = 0; auto.shift()[1](); } } else idle = 0; // "Watch it done" reads by itself
      if (stage === 'join') join = Math.min(1, join + dt / 2.2); draw();
    } };
  },
};
