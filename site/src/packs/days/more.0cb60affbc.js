// What Rosh Chodesh, Shavuos, Rosh Hashanah and Chanukah share: their sources, the men who blow, men who sit, animals that wait at the rings, and the shofar.
import { T, V, std, metal, lathe, mesh, ease } from './kit.js';
import { trumpet } from '../sukkos/things.js';
import { sit } from '../stories/cast.js';
import { DRESS } from '../../people/figure.js';
import { animal, trot, gesture } from '../../engine/actors.js';
const sef = (book, c, h) => `https://www.sefaria.org/${encodeURIComponent(book.replace(/ /g, '_')).replace(/'/g, '%27')}.${c}.${h}`;
export const from = (name, book) => (c, h) => [`${name} ${c}:${h}`, sef(book, c, String(h).replace('–', '-'))];
export const kh = from('Rambam, Kiddush Hachodesh', 'Mishneh Torah, Sanctification of the New Month'), bik = from('Rambam, Bikkurim', 'Mishneh Torah, First Fruits and other Gifts to Priests Outside the Sanctuary'), chan = from('Rambam, Megillah Vachanukah', 'Mishneh Torah, Scroll of Esther and Hanukkah');
export const rh = from('Mishnah Rosh Hashanah', 'Mishnah Rosh Hashanah'), men = from('Mishnah Menachos', 'Mishnah Menachot'), mbik = from('Mishnah Bikkurim', 'Mishnah Bikkurim'), mid = from('Mishnah Middos', 'Mishnah Middot'), bk = from('Mishnah Bava Kamma', 'Mishnah Bava Kamma'), taan = from('Mishnah Taanis', 'Mishnah Taanit');

export const gem = (name, book, daf) => [`${name} ${daf}`, `https://www.sefaria.org/${book}.${daf}`];

// ---- people
export const man = (id, at, name, face, o) => ({ id, kind: 'man', at, face, name, ...o });
export const talk = (act, id, at, title, who, o) => act(id, at, title, 'Listen to him', 'shalom', `${at}At`, { with: who, hold: 1, ...o });
// The avnet has wool and linen together, and is worn only for the avodah (Rambam, Klei Hamikdash 8:11-12). `on` false takes it off a kohen.
export const avnet = (g, on) => { const u = g.userData; if (!u.dress || (u.avnet ?? true) === on) return g; u.avnet = on; u.dress(DRESS.kohen[0], DRESS.kohen[1].filter(k => on || k !== 'belt'));
  if (!u.waist) { u.waist = mesh(new T.LatheGeometry([[.2, -.03], [.236, .05], [.243, .16], [.232, .28], [.19, .38]].map(q => new T.Vector2(...q)), 30).scale(.96, 1, 1.3), std('#bfbbb0', { roughness: 1 })); u.waist.position.y = .02; u.bones.spine.add(u.waist); } u.waist.visible = !on; return g; }; // the tunic has a gap under the avnet, and linen goes there
export const seat = f => { f.each = (q, t) => sit(f.g, 1, t); return f; };
export const chat = (c, f, every = 7, list = ['talk', 'nod', 'shrug', 'laugh']) => { let k = 0; const go = () => { gesture(f.g, list[(k++ + f.i) % list.length]); c.after(every + (f.i % 5) * .7, go); }; if (!c.jump) c.after((f.i * 1.7) % every, go); else setTimeout(() => { c.after((f.i * 1.7) % every, go); }, 0); return f; };
export const table = (c, x, y, z, w = 6, d = 1.7, h = 1.5, color = '#7a5330') => { const m = std(color, { roughness: .75 }), g = new T.Group(); g.add(mesh(new T.BoxGeometry(w, .16, d), m, 0, h - .08, 0)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(mesh(new T.BoxGeometry(.18, h - .16, .18), m, a * (w / 2 - .3), (h - .16) / 2, b * (d / 2 - .25))); g.traverse(q => { q.receiveShadow = true; }); return c.thing(g, x, y, z); };
export const bench = (c, x, y, z, w = 5, d = .8) => c.thing(mesh(new T.BoxGeometry(w, 1.02, d), std('#8a6238', { roughness: .85 }), 0, .51, 0), x, y, z);

// ---- animals that stand at the rings and wait for their turn
export function herd(w, c, list) { const all = list.map(([kind, x, z, turn], i) => { const g = animal(kind, w.scale * (kind === 'bull' ? 1 : 1), i + 3); c.thing(g, x, c.floor(x, z), z, turn ?? 0); return g; }); return t => all.forEach((g, i) => { if (w.cam.position.distanceTo(g.position) < 90) trot(g, 0, t + i * 1.7); }); }

// ---- those who blow. `f.toot(seconds)` lifts it to his mouth for that long.
export const shofar = () => { // the horn of a ram, bent, as the Rambam writes (Shofar 1:1). The mouth is at the origin, and it goes out to the front.
  const g = new T.Group(), P = new T.CatmullRomCurve3([V(0, 0, 0), V(.3, -.03, 0), V(.62, -.02, .01), V(.9, .1, .03), V(1.06, .34, .05), V(1.08, .56, .06)]), n = 40, m = 14, q = new T.TubeGeometry(P, n, 1, m, false), p = q.attributes.position, c = V(), v = V();
  for (let i = 0; i <= n; i++) { P.getPointAt(i / n, c); const u = i / n, r = .035 + .1 * u ** 1.3 + (i % 3 === 0 ? .004 : 0); for (let j = 0; j <= m; j++) { const a = i * (m + 1) + j; v.fromBufferAttribute(p, a).sub(c).normalize().multiplyScalar(r); v.z *= .8; v.add(c); p.setXYZ(a, v.x, v.y, v.z); } } q.computeVertexNormals();
  g.add(mesh(q, std('#8a6a48', { roughness: .42, side: T.DoubleSide }))); return g; };
export const blower = (f, make = trumpet) => {
  const h = make(); f.g.add(h); f.left = 0; let k = 0, was = 0; f.toot = s => { f.left = s; };
  f.each = (q, t) => { const dt = Math.min(.1, Math.max(0, t - was)); was = t; f.left = Math.max(0, f.left - dt); k += ((f.left > 0 ? 1 : 0) - k) * Math.min(1, dt * 6); h.position.set(.42 + .1 * (1 - k), 2 + .98 * k, .08 * (1 - k)); h.rotation.set(0, 0, -.5 + .62 * k); f.reach('R', f.at(.8, 1.85 + 1.2 * k, .16), .95); f.reach('L', f.at(1.05, 1.7 + 1.4 * k, -.12), k); }; return f; };
// The sound of a shofar, made here: a rough tone that climbs into its note. `parts` are [begin, how long, kind] in seconds.
export function shofarSound(w, parts, vol = .2) {
  const s = w.sound, a = s.a; if (!a || !s.bus) return; const t0 = a.currentTime + .05, rough = a.createWaveShaper(), curve = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 2.6); } rough.curve = curve; const f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter(), out = a.createGain(); f1.type = 'peaking'; f1.frequency.value = 1100; f1.gain.value = 9; f1.Q.value = 1.4; f2.type = 'lowpass'; f2.frequency.value = 3200; out.gain.value = vol; rough.connect(f1).connect(f2).connect(out).connect(s.bus.effects);
  const note = (t, len, broken) => { const o = a.createOscillator(), g = a.createGain(), v = a.createOscillator(), d = a.createGain(), F = 392; o.type = 'sawtooth'; o.frequency.setValueAtTime(F * .66, t); o.frequency.exponentialRampToValueAtTime(F, t + Math.min(.16, len * .3)); if (!broken) { o.frequency.setValueAtTime(F, t + len * .82); o.frequency.exponentialRampToValueAtTime(F * 1.12, t + len); } v.frequency.value = 5.4; d.gain.value = 2.6; v.connect(d).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + Math.min(.09, len * .3)); g.gain.setValueAtTime(.7, t + len * .85); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(rough); for (const q of [o, v]) { q.start(t); q.stop(t + len + .05); } };
  for (const [b, len, kind] of parts) { if (kind === 'teruah') { const n = Math.round(len / .24); for (let i = 0; i < n; i++) note(t0 + b + i * len / n, len / n * .72, true); } else note(t0 + b, len); }
}
export const TTT = [[0, 2.6, 'tekiah'], [3.1, 2.4, 'teruah'], [6, 3.4, 'tekiah']]; // tekiah, teruah, tekiah
export const two = (a, p, w = .26) => ({ L: p.clone().addScaledVector(a.right, -w), R: p.clone().addScaledVector(a.right, w) });
export const hush = (c, f) => { if (c.jump) return f(); document.body.classList.add('hush'); setTimeout(() => { f(); setTimeout(() => document.body.classList.remove('hush'), 500); }, 700); };
export { trumpet, gesture, trot, animal, sit, ease };
