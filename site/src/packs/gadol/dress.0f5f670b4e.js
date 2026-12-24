import { klei, maaseh, bayis, shekalim } from '../levi/refs.js';
import { looks } from '../../games/kit.js';
import { T } from '../../engine/lang.js';
// Dressing in the eight garments, in the order of the Rambam (Klei Hamikdash 10:1-3). `on` is what wear() of the figure is given.
export const GARMENTS = [
  { id: 'michnasayim', name: 'Michnasayim', what: 'Linen, tied above the waist', on: [] }, { id: 'kesones', name: 'Kesones', what: 'The long linen tunic', on: ['kesones'] }, { id: 'avnet', name: 'Avnet', what: 'The belt, wound at the height of the elbows', on: ['avnet'] },
  { id: 'meil', name: 'Me’il', what: 'All techeiles, with 72 golden bells', src: [klei(9, 3), klei(9, 4)], on: ['meil'] }, { id: 'ephod', name: 'Ephod and choshen', what: 'The ephod is tied over the me’il, under the choshen', on: ['ephod', 'choshen'] }, { id: 'mitznefes', name: 'Mitznefes', what: 'Wound around his head', on: ['mitznefes'] }, { id: 'tzitz', name: 'Tzitz', what: 'The golden plate that says Kodesh LaHashem', src: [klei(9, 1)], on: ['tzitz'] },
];
export const GOLD = GARMENTS.flatMap(g => g.on);
export const state = { easy: true };
const SAID = ['“Not yet, my lord. Everything has its turn. Even I have mine.”', '“If I dressed the Kohen Gadol in that order, my father would come back to tell me.”', '“Patience. My wife also says that I take too long.”'];
export const dress = {
  id: 'gadol-dress', name: 'The eight garments', what: 'Put on the garments of the Kohen Gadol in their order', goal: 'Choose what goes on next', kind: 'puzzle', role: 'gadol', hidden: true,
  start(api) {
    const s = api.plan.spots['gadol-dresser'], k = api.scale, y = api.floor(s.x, s.z); let n = 0, slips = 0, turn = 0, over = false; api.walk(false); api.put(s.x, s.z, Math.PI / 2);
    looks(api); const wear = () => state.body?.userData.wear?.(GARMENTS.slice(0, n).flatMap(g => g.on)); wear();
    api.camera({ pos: [s.x - 4.6 * k, y + 2.9 * k, s.z + 1.6 * k], look: [s.x, y + 1.9 * k, s.z] }); deal(); api.say('Pinchas the dresser has everything laid out. “Good morning, my lord Kohen Gadol. Arms up.”', [bayis(5, 17), klei(7, 20), shekalim(5, 1)]);
    function deal() {
      const now = GARMENTS[n], rest = GARMENTS.filter((_, i) => i > n), list = [now]; while (list.length < 3 && rest.length) list.push(rest.splice(Math.floor(api.rand() * rest.length), 1)[0]); if (list.length < 3 && n) list.push(null); const show = list.filter(Boolean).sort((a, b) => a.name < b.name ? -1 : 1);
      const pads = api.buttons(show.map((g, i) => ({ id: g.id, text: g.name, key: 'Digit' + (i + 1), side: 'pick', press: () => put(g) }))); if (state.easy) pads[now.id].el.style.boxShadow = '0 0 0 4px #d9a43a'; api.banner(`${n + 1} of ${GARMENTS.length}`, 'What goes on next?');
    }
    const points = () => Math.max(0, Math.round(n / GARMENTS.length * 100 - slips * 15));
    function put(g) {
      if (over) return; if (g !== GARMENTS[n]) { api.fx('tap'); api.fx('wrong', { vol: .5 }); api.say(`Not yet. ${SAID[slips++ % SAID.length]}`, [klei(10, 1), klei(10, 3)]); api.score(points()); return; } n++; api.score(points()); wear(); turn = .5; api.fx(g.id === 'meil' || g.id === 'tzitz' ? 'coins' : 'cloth'); api.say(`${g.name}. ${g.what}.`, [klei(10, g.id === 'avnet' || g.id === 'kesones' || g.id === 'michnasayim' ? 1 : 3), ...g.src || []]);
      if (n < GARMENTS.length) return deal(); over = true; api.buttons(null); api.banner('All eight garments', ''); api.fx('chime'); api.wait(2.2, () => { const part = Math.max(.3, 1 - slips * .15); api.finish({ part, medal: slips ? 'silver' : 'gold', title: 'Dressed in the eight garments', lines: ['With one garment missing, or one too many, his avodah would be pasul.', 'Pinchas steps back and looks. “My best work. Again.”'], score: Math.round(part * 100), show: `${Math.round(part * 100)} out of 100`, src: [klei(10, 3), klei(10, 4), klei(10, 5)] }); });
    }
    return { tick(dt) { turn = Math.max(0, turn - dt); api.pose(turn > 0 || !over ? 'reach' : null, .25 + turn); }, end() { api.pose(null); state.body?.userData.wear?.(GOLD); } };
  },
};
// Cutting each of the twelve chalos in two, by eye (Rambam, Ma'aseh Hakorbanos 13:4).
export const halves = {
  id: 'gadol-halves', name: 'Two halves by eye', what: 'Cut each chalah in the middle, with no ruler', goal: 'Cut when the knife is over the middle', kind: 'skill', role: 'gadol', hidden: true,
  start(api) {
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;background:#d9c49a'; looks(api); api.layer.append(cv); const c = cv.getContext('2d'); let i = 0, t = 0, cut = null, off = 0, wait = 0, over = false, total = 0; api.walk(false); const N = 6; let shape = next();
    api.buttons([{ id: 'cut', text: 'Cut', key: ['Space', 'KeyF'], label: 'Space', side: 'right', press: go }]);
    function next() { return { tilt: (api.rand() - .5) * .5, w: .8 + api.rand() * .3, lump: (api.rand() - .5) * .16, speed: 1.3 + i * .22 }; }
    const at = () => Math.sin(t * shape.speed) * .9; // the knife, from -1 to 1 across the chalah
    function go() { if (cut != null || over) return; cut = at(); const d = Math.abs(cut - shape.lump); off += Math.min(1, d); total += Math.max(0, Math.round((1 - d * 1.6) * 100 / N)); api.score(total); api.fx(d < .2 ? 'chime' : 'wrong', { vol: .5 }); wait = 1.3; api.fx('tap'); api.banner(d < .07 ? 'Two halves. Exactly' : d < .2 ? 'Close enough for the eye' : 'One half is having a better day', `Chalah ${i + 1} of ${N}`); }
    return { tick(dt) {
      if (cut == null) t += dt; else if ((wait -= dt) < 0 && !over) { i++; cut = null; if (i >= N) { over = true; api.buttons(null); const part = Math.max(0, Math.min(1, 1.12 - off / N * 1.6)), n = Math.round(part * 100); api.finish({ part, medal: n >= 90 ? 'gold' : n >= 70 ? 'silver' : n >= 45 ? 'bronze' : null, title: n >= 90 ? 'A very good eye' : 'Two halves, more or less', lines: ['He divides them by estimate: half for the morning, and half for the evening.', 'The other six were cut by the baker, who says his were straighter.'], score: n, show: `${n} out of 100`, src: [maaseh(13, 4)] }); return; } shape = next(); }
      const q = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; if (cv.width !== W * q || cv.height !== H * q) { cv.width = W * q; cv.height = H * q; } c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H);
      const R = Math.min(W * .36, H * .25, 230), X = W / 2, Y = H * .47; c.fillStyle = '#b98d55'; c.fillRect(0, Y - R * 1.35, W, R * 2.7); c.strokeStyle = '#a47a45'; c.lineWidth = 2; for (let y = -1; y <= 1; y += .4) { c.beginPath(); c.moveTo(0, Y + y * R * 1.3); c.lineTo(W, Y + y * R * 1.3 + 6); c.stroke(); }
      const gap = cut == null ? 0 : Math.min(1, (1.3 - wait) * 5) * R * .09; for (const s of cut == null ? [0] : [-1, 1]) { c.save(); const line = X + (cut ?? 0) * R; if (s) { c.beginPath(); c.rect(s < 0 ? 0 : line, 0, s < 0 ? line : W, H); c.clip(); } c.translate(X + s * gap, Y); const g = c.createRadialGradient(-R * .2, -R * .25, R * .1, 0, 0, R * 1.05); g.addColorStop(0, '#f0cf8f'); g.addColorStop(.7, '#d79c4e'); g.addColorStop(1, '#a9682a'); c.fillStyle = '#0003'; c.beginPath(); c.ellipse(6, 12, R, R * shape.w, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); for (let a = 0; a <= 64; a++) { const h = a / 64 * Math.PI * 2, r = 1 + .025 * Math.sin(h * 5 + i) + .02 * Math.sin(h * 9), x = Math.cos(h) * r * R + shape.lump * R * (1 - Math.cos(h) ** 2), y = Math.sin(h) * r * R * shape.w; c[a ? 'lineTo' : 'moveTo'](x, y); } c.fill(); c.fillStyle = '#8a531f55'; for (let b = 0; b < 14; b++) { const h = b * 2.4 + i, d = Math.sqrt(b / 14) * .8 * R; c.beginPath(); c.ellipse(Math.cos(h) * d, Math.sin(h) * d * shape.w, 9, 6, h, 0, 7); c.fill(); } c.restore(); }
      const x = X + (cut ?? at()) * R; c.fillStyle = '#e9edf2'; c.strokeStyle = '#8993a1'; c.beginPath(); c.moveTo(x - 4, Y - R * 1.3); c.lineTo(x + 9, Y - R * 1.3); c.lineTo(x + 9, Y + R * (cut == null ? .1 : 1)); c.lineTo(x, Y + R * (cut == null ? .3 : 1.2)); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5b3b22'; c.fillRect(x - 7, Y - R * 1.75, 19, R * .46); c.fillStyle = '#1d2433'; c.font = '600 18px Assistant, sans-serif'; c.textAlign = 'center'; c.fillText(T(`${Math.min(i + 1, N)} of ${N}`), X, Y + R * 1.7);
    } };
  },
};
