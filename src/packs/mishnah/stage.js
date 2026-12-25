// Pictures for mishnayos that no scene of the game shows: the race up the ramp, the lots, who carries what, and the home and the street of perek 8.
// Each picture is a function below, and a step of a mission that nobody plays (`menu: false`), so that the film finds it as it finds everything else. `mishnah-show:tamid/4-9` shows the picture `tamid` with '4-9'.
// A picture builds all it needs, whatever was shown before it. k.t is how long it has been standing, and what moves in it goes around again.
import { T, std, metal, lathe, mesh, ease, effects, system } from '../days/kit.js';
import { beast } from '../yk/beasts.js';
import { PROPS } from '../../engine/acts.js';
import { gesture } from '../../engine/actors.js';
import { home, HOME } from './home.js';
import { festival, FESTIVAL, booth, BOOTH } from './festival.js';
import { daily, outside, DAILY } from './daily.js';
import { measure, measures, MEASURE } from './measure.js';
import { vision, visions, river, rivers, VISION } from './vision.js';
import { country, temple, firsts, streets, ups, FIRST, UP } from './bikkurim-film.js';
import { halls, townPictures, hallPictures, TOWNS, HALLS } from './shekalim-film.js';
import * as Z from './zevachim-film.js';
import * as N from './menachos-film.js';
import { pascha, paschas, PASCHA } from './pascha.js';
const PI = Math.PI, EAST = 0, NORTH = PI / 2, SOUTH = -PI / 2, WEST = PI, PACK = 'mishnah';
// What the kohanim carry up to the Mizbeach. `n` is how many carry it, and the names of the things are those of engine/acts.js.
export const LINES = {
  tamid: [['knife', 1], ['bowl', 1], ['basket', 1], ['kuz', 1], ['headleg', 1], ['arms', 1], ['tailleg', 1], ['breast', 1], ['sides', 1], ['innards', 1], ['flour', 1], ['breads', 1], ['jug', 1]],
  // the same nine, and those who are added to them: water on Sukkos, wood in the afternoon, levonah on Shabbos
  nine: [['headleg', 1], ['arms', 1], ['tailleg', 1], ['breast', 1], ['sides', 1], ['innards', 1], ['flour', 1], ['breads', 1], ['jug', 1]],
  ram: [['headleg', 1], ['arms', 1], ['tailleg', 1], ['breast', 1], ['sides', 1], ['innards', 2], ['flour', 2], ['jug', 2]],
  bull: [['head', 1], ['leg', 2], ['tail', 2], ['leg', 2], ['breast', 1], ['neck', 3], ['arms', 2], ['sides', 2], ['innards', 3], ['flour', 3], ['jug', 3]],
};
const EXTRA = { water: [['flask', 1]], wood: [['logs', 2]], levonah: [['kaf', 2]], both: [['kaf', 2], ['flask', 1]] };
const THINGS = {
  knife: () => { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(.62, .02, .11), metal('#dfe3ea'), .2), mesh(new T.CylinderGeometry(.04, .04, .3, 8).rotateZ(PI / 2), std('#5a3820'), -.26)); return g; },
  kuz: () => lathe([[0, 0], [.2, 0], [.24, .3], [.2, .52], [.26, .58], [.18, .54], [.17, .08], [0, .06]], metal()), flask: () => lathe([[0, 0], [.16, 0], [.24, .2], [.18, .42], [.08, .56], [.13, .68], [.09, .66], [.05, .55]], metal()),
  head: () => PROPS.headleg(), leg: () => PROPS.portion(), tail: () => PROPS.tailleg(), neck: () => PROPS.portion(),
};
const thing = kind => (THINGS[kind] || PROPS[kind])();
const tags = new Map();
export function tag(n, gold) { // a number above a head
  const key = n + (gold ? '!' : ''); if (!tags.has(key)) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 96; q.beginPath(); q.arc(48, 48, 42, 0, 7); q.fillStyle = gold ? '#ffb52e' : '#1d4a9e'; q.fill(); q.lineWidth = 5; q.strokeStyle = '#fff'; q.stroke(); q.font = '800 50px Assistant, sans-serif'; q.fillStyle = gold ? '#1a2233' : '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(n), 48, 52); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; tags.set(key, new T.SpriteMaterial({ map: t, toneMapped: false, transparent: true })); }
  const s = new T.Sprite(tags.get(key)); s.scale.setScalar(.85); return s;
}
const light = (o, color = '#ffb52e', a = .55) => { const q = new T.Mesh(o, new T.MeshBasicMaterial({ color, transparent: true, opacity: a, depthWrite: false })); return q; };

const ramp = w => { const AZ = w.plan.levels.AZ; return { x: -38, foot: AZ + 62, top: AZ + 32.6, h: z => w.phys.floor(-38, z, 1e5) ?? 0 }; };
const hall = w => ({ ...w.plan.gazis });
// Kohanim in rows on the ramp, like singers on steps, each with what he carries. Those of this line have a golden number.
function rows(k, list, from, to, wide = 5) {
  const r = ramp(k.w), all = list.flatMap(([what, n], i) => Array.from({ length: n }, () => ({ what, i }))), shown = all.filter(q => q.i <= to);
  all.forEach((q, i) => { if (!shown.includes(q)) return; const row = Math.floor(i / wide), n = Math.min(wide, all.length - row * wide), now = q.i >= from, x = r.x + (i % wide - (n - 1) / 2) * 1.95, z = r.foot - 1 - row * 3 + (now ? .5 : 0), f = k.man('kohen', 20 + i, x, z, SOUTH, r.h(z)), o = thing(q.what); o.scale.setScalar(.95); f.hold(o, .7, 1.98, 0).act('carry'); const s = tag(i + 1, now); s.position.set(x, r.h(z) + 4.5, z); k.put(s); if (now) k.each(t => { s.scale.setScalar(.95 + .1 * Math.sin(t * 4 + i)); }); });
}
// The circle of a lot. The one in charge stands in the middle, and the count goes around over their fingers. `won` is how many win: the one it ends on, and those after him.
function circle(k, { n = 11, won = 1, count = true, seed = 0 } = {}) {
  const g = hall(k.w), lamp = k.put(new T.PointLight('#ffcf94', 120, 34, 1.5)); lamp.position.set(g.x, g.y + 9, g.z); const folk = Array.from({ length: n }, (_, i) => { const a = -PI / 2 + (i + .5) / n * 2 * PI, x = g.x + Math.cos(a) * 3.6, z = g.z + Math.sin(a) * 4.6, f = k.man('kohen', seed + 60 + i, x, z, Math.atan2(z - g.z, g.x - x), g.y).act('point'); f.a = [x, z]; return f; }), mid = k.man('kohen', seed + 90, g.x, g.z, 0, g.y);
  const ring = light(new T.RingGeometry(.75, 1.1, 36).rotateX(-PI / 2)); k.put(ring); const marks = folk.map((f, i) => { const s = light(new T.RingGeometry(.75, 1.1, 36).rotateX(-PI / 2), '#2462d8', .8); s.position.set(f.a[0], g.y + .06, f.a[1]); s.visible = false; return k.put(s); });
  k.each(t => { const T0 = 9, u = t % T0, steps = n + 4, at = count ? Math.min(steps - 1, Math.floor(Math.max(0, u - 1) / .38)) : 0, i = at % n, f = folk[i], end = count && at === steps - 1; ring.position.set(f.a[0], g.y + .05, f.a[1]); ring.visible = count && u > 1 && !end; marks.forEach((m, j) => { const d = (j - i + n) % n; m.visible = end && d < won && u > 1 + steps * .38 + d * .16; }); mid.turn = Math.atan2(g.z - f.a[1], f.a[0] - g.x); mid.act('point', count ? 1 : 0); });
}

const YARD = { x: -19, z: 40 }; // an open place in the Azarah, east of the Mizbeach
const PICTURES = {
  // ---- perek 1 and 2
  full(k) { const { EY } = k.w.plan.levels; k.hour(22.4); for (let i = 0; i < 40; i++) k.man('man', 100 + i, -9.4 + (i % 4) * 2.5 + (i % 3) * .3, 46 + Math.floor(i / 4) * 4.1 + (i % 2) * .7, PI + (i % 5 - 2) * .12, EY); },
  race(k, how) {
    const r = ramp(k.w), m = [-1.6, 1.6].map((d, i) => k.man('kohen', 3 + i * 4, r.x + d, r.foot - 1, NORTH)), zone = light(new T.PlaneGeometry(15.6, 4).rotateX(-PI / 2), '#ffb52e', .4), z = r.top + 2, h = r.h(z), slope = Math.atan2(r.h(r.top) - r.h(r.top + 4), 4); k.hour(23.2);
    zone.position.set(r.x, h + .12, z); zone.rotation.x = slope; k.put(zone); const chief = k.man('kohen', 14, r.x - 6, r.top + 1.4, EAST, r.h(r.top + 1.4)); const len = r.foot - 1 - (r.top + .8);
    k.each((t, dt) => { const u = t % 8.5, run = Math.min(1, Math.max(0, u - .7) / 4.6); m.forEach((f, i) => { const lead = how === 'win' && i ? .86 : 1, p = Math.min(1, run * (1 + (i ? .03 : 0) * Math.sin(u * 2))) * lead, z = r.foot - 1 - len * p, moving = run > 0 && run < 1; f.g.position.set(r.x + (i ? 1.6 : -1.6), r.h(z), z); f.stride = moving ? 1.25 : 0; if (moving) f.g.userData.walk += dt * 9.5; f.act(!moving && run >= 1 && !i && how === 'win' ? 'cheer' : null); f.turn = NORTH; }); chief.turn = SOUTH * .4; });
  },
  fingers(k) { const r = ramp(k.w), z = r.top + 2, h = r.h(z), a = k.man('kohen', 3, r.x + 1.1, z - .7, WEST, h), b = k.man('kohen', 7, r.x + 1.1, z + 1.3, WEST, h), c = k.man('kohen', 14, r.x - 2.2, z + .3, EAST, h); k.hour(23.2); a.act('point'); b.act('point'); k.each(t => { c.turn = Math.sin(t * 1.6) * .28; c.act('point', .8); }); },
  fall(k) {
    const r = ramp(k.w), a = k.man('kohen', 3, r.x - 1.2, r.foot - 1, NORTH), b = k.man('kohen', 7, r.x + 1.2, r.foot - 1, NORTH); k.hour(23.2);
    k.each((t, dt) => { const u = Math.min(t, 60), far = 17, p = Math.min(1, u / 3.2), z = r.foot - 1 - far * p, push = u > 2.7 && u < 3.6, down = u > 3.1; for (const [f, d] of [[a, -1.2], [b, 1.2]]) { const go = f === a ? p < 1 || u < 4 : p < 1, zz = f === a ? z - Math.max(0, Math.min(1, (u - 3.2) / .8)) * 2 : z; f.g.position.set(r.x + d + (push ? (f === a ? .9 : .4) * Math.sin((u - 2.7) / .9 * PI) : 0) + (f === b && down ? .9 * ease((u - 3.1) / .8) : 0), r.h(zz), zz); f.stride = go ? 1.2 : 0; if (go) f.g.userData.walk += dt * 9; } a.act(push ? 'reach' : u > 4.6 ? 'startle' : null); a.turn = u > 4.4 ? -.6 : NORTH; b.fall = down ? .82 : 0; b.turn = down ? NORTH + .5 : NORTH; });
  },
  court(k) { k.hour(1); }, // the Sanhedrin of the building sits there itself
  lot(k, how) { k.hour(23.3); circle(k, how === 'second' ? { won: 13, n: 14 } : how === 'third' ? { seed: 40 } : how === 'fourth' ? { seed: 20, n: 13 } : how === 'still' ? { count: false } : {}); },
  tamid: (k, a) => { k.hour(3); rows(k, LINES.tamid, ...span(a)); }, ram: (k, a) => { k.hour(3); rows(k, LINES.ram, ...span(a)); }, bull: (k, a) => { k.hour(3); rows(k, LINES.bull, ...span(a), 6); },
  nine(k, more) { k.hour(more === 'wood' ? 8.6 : 3); const e = EXTRA[more] || []; rows(k, [...LINES.nine, ...e], e.length ? 9 : 0, 99); },
  // ---- perek 4: today's pan beside the one of every day
  pans(k, a) {
    const { EK } = k.w.plan.levels, x = YARD.x, z = YARD.z, wood = std('#8a6a48'); k.put(mesh(new T.BoxGeometry(7.4, .16, 3), wood, x, EK + 1.55, z)); for (const dx of [-3.3, 3.3]) for (const dz of [-1.2, 1.2]) k.put(mesh(new T.BoxGeometry(.18, 1.5, .18), wood, x + dx, EK + .75, z + dz));
    const pan = (color, size, handle, wall, coals = 0) => { const g = new T.Group(), m = metal(color, .28), s = size; g.add(mesh(new T.BoxGeometry(s, wall, s * .86), m)); for (const d of [-1, 1]) g.add(mesh(new T.BoxGeometry(s, .3, wall), m, 0, .15, d * s * .43)); g.add(mesh(new T.BoxGeometry(wall, .3, s * .86), m, -s / 2, .15, 0), mesh(new T.CylinderGeometry(.05, .05, handle, 10).rotateZ(PI / 2), m, -s / 2 - handle / 2, .12, 0)); if (coals) { const n = 26, q = new T.InstancedMesh(new T.IcosahedronGeometry(.11, 0), std('#2a1710', { emissive: '#ff4a0c', emissiveIntensity: 2.2 }), n), d = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i * 2.4, r = s * .36 * Math.sqrt(i / n); d.position.set(Math.cos(a) * r, .1 + (i % 3) * .06, Math.sin(a) * r); d.rotation.set(i, i * 2, 0); d.updateMatrix(); q.setMatrixAt(i, d.matrix); } g.add(q); } return g; };
    const lay = (g, dx, dz, turn = PI / 2) => { g.position.set(x + dx, EK + 1.68, z + dz); g.rotation.y = turn; return k.put(g); }, today = c => lay(pan('#e8923a', .86, 1.5, .03, c), 2.1, -.5);
    if (a === 'two') { lay(pan('#e4e6ea', 1.06, .7, .06, 1), -2.5, -.5); lay(pan('#ffdf6a', .9, .7, .06), -.6, -.5); } else if (a === 'incense') { const heap = (dx, r) => { const d = PROPS.dish(); d.position.set(x + dx, EK + 1.64, z); d.scale.setScalar(1.5); k.put(d); const q = mesh(new T.SphereGeometry(r, 18, 8, 0, 7, 0, PI / 2), std('#6a4a30', { roughness: 1 }), x + dx, EK + 1.68, z); q.scale.y = .55; k.put(q); }; heap(-2.6, .42); heap(-.9, .42); heap(2.2, .34); } else { lay(pan('#ffdf6a', .9, .7, .09, 0), -1.4, -.5); }
    if (a !== 'incense') today(a === 'two' || a === 'today'); const m = k.man('kohen', 14, x, z - 3, SOUTH); k.every(5, () => gesture(m.g, 'explain'), .5);
  },
  sides(k, a) { // where they go up and down on the ramp
    const r = ramp(k.w), go = (kind, i, up, down, lag) => { const f = k.man(kind, i, r.x, r.foot, NORTH), len = 24; k.each((t, dt) => { const u = ((t + lag) % 14) / 14, rise = u < .5, p = rise ? u * 2 : 2 - u * 2, z = r.foot - 1 - p * len; f.g.position.set(r.x + (rise ? up : down), r.h(z), z); f.turn = rise ? NORTH : SOUTH; if (u < .02 || Math.abs(u - .5) < .02) f.g.rotation.y = f.turn; f.stride = .8; f.g.userData.walk += dt * 5.2; }); }; k.hour(1.4);
    if (a === 'every') for (let i = 0; i < 4; i++) go('kohen', 30 + i, 5.6, -5.6, i * 3.5); else go('gadol', 0, 0, 0, 2);
  },
  // ---- perek 6: the goats
  goats(k, how) {
    const { EK } = k.w.plan.levels, x = YARD.x, z = YARD.z, goat = (dx, dz, turn) => k.beast('goat', x + dx, EK, z + dz, turn); k.hour(1.6); const f = k.man('kohen', 14, x - 3.4, z + 1.4, EAST);
    if (how === 'one') { goat(0, 0, WEST); k.every(4, () => gesture(f.g, 'think')); } else if (how === 'graze') { const b = goat(1, 0, WEST); k.each(() => { b.low = 1; }); } else { goat(0, -1.5, WEST); goat(0, 1.5, WEST); if (how === 'three') { const b = goat(5.6, 0, WEST + .5); k.each(() => { b.low = 1; }); } k.every(5, () => gesture(f.g, 'show'), .5); }
  },
  // ---- perek 7: the garments
  garments(k, how) {
    const { EK } = k.w.plan.levels, x = YARD.x, z = YARD.z; k.hour(2); if (how !== 'ask') { k.man('kohen', 14, x - 1.7, z, SOUTH); if (how !== 'four') k.man('gadol', 0, x + 1.5, z, SOUTH); return; }
    k.man('gadol', 0, x - 1.6, z, WEST); const m = k.man('man', 33, x + 2.2, z, WEST); k.every(6, () => gesture(m.g, 'ask'), .5);
  },
  four(k) { k.hour(2); },
};
export const span = a => { const [p, q] = (a || '0-99').split('-').map(Number); return [p, q ?? p]; };

// `own` are the pictures of one film. They come first, because two films may use the same name for different pictures.
export function stage(w, c, own = {}) {
  const pictures = { ...PICTURES, ...own };
  let want = null, have = null, k = null; const clear = () => { if (!k) return; for (const f of k.people) { c.group.remove(f.g); f.g.traverse(q => q.skeleton?.dispose()); c.all.splice(c.all.indexOf(f), 1); } for (const o of k.things) c.group.remove(o); k = null; };
  const open = id => { clear(); const [name, arg] = id.split('/'); have = id; k = { w, c, tag, t: 0, people: [], things: [], ticks: [], hour(h) { w.hour = h; }, man(kind, i, x, z, face, y) { const f = c.add(kind, i, x, z, face, y); k.people.push(f); return f; }, put(o) { c.group.add(o); k.things.push(o); return o; }, each(f) { k.ticks.push(f); }, every(s, f, first = 0) { let next = first; k.ticks.push(t => { if (t >= next) { next = t + s; f(); } }); }, beast(kind, x, y, z, turn, i = 0) { const b = beast(kind, w.scale, i); b.put(x, y, z, turn); k.put(b.g); k.ticks.push((t, dt) => b.tick(dt, t)); return b; } }; if (!pictures[name]) throw Error(`There is no picture called "${name}".`); pictures[name](k, arg); };
  return { run: { show(id) { want = id; if (!c.jump) open(id); } }, end: clear, tick(dt) { if (w.film?.seeking) return; if (want && want !== have) open(want); if (!k) return; k.t += dt; for (const f of [...k.ticks]) try { f(k.t, dt); } catch (e) { console.error('Error in the picture', have, e); k.ticks.splice(k.ticks.indexOf(f), 1); } } }; // while the film looks for its place only the last picture is built. What goes wrong in a picture stops only that movement, and never the game
}
const film = (id, start, pictures, { own, ...o }, at = {}) => ({ id, menu: false, building: 'sheini', role: 'kohen', day: 'chol', name: 'Mishnayos', text: 'For the film', make: () => ({ id, day: PACK, title: 'Mishnayos', start, sheep: 'away', crowd: false, stage: (w, c) => stage(w, c, own), ...o, steps: pictures.map(p => ({ id: p, type: 'watch', quiet: true, points: 0, seconds: 9, title: 'Mishnayos', during: '', at: at[p] || start, effect0: `${PACK}-show:${p}` })) }) });
export const LOTS = 'mishnah-lots', TOWN = 'mishnah-home', FIRES = 'mishnah-fires', FEST = 'mishnah-festival', BOOTHS = 'mishnah-booth', DAY = 'mishnah-daily', HILLS = 'mishnah-outside', MIDDOS = 'mishnah-measures', VISIONS = 'mishnah-vision', RIVERS = 'mishnah-river', PESACH = 'mishnah-pascha';
export const missions = [
  film(LOTS, 'kohenStart', ['full', 'race/tie', 'race/win', 'fingers', 'lot/still', 'fall', 'court', 'lot/first', 'lot/second', 'tamid/0-1', 'tamid/0-3', 'tamid/4-12', 'tamid/2-3', 'tamid/4-4', 'tamid/5-6', 'tamid/7-9', 'tamid/10-12', 'tamid/0-12', 'lot/third', 'lot/fourth', 'nine', 'nine/water', 'nine/wood', 'nine/levonah', 'nine/both', 'ram/0-10', 'ram/0-4', 'ram/5-7', 'bull/0-10', 'bull/0-1', 'bull/2-3', 'bull/4-5', 'bull/6-7', 'bull/8-10', 'pans/two', 'pans/today', 'pans/both', 'pans/incense', 'sides/every', 'sides/today', 'goats/two', 'goats/one', 'goats/three', 'goats/graze', 'garments/both', 'garments/four', 'garments/ask'], { place(p) { const { EK, EY, AZ } = p.levels; Object.assign(p.spots, { 'mishnah-yard': { ...YARD, y: EK }, 'mishnah-full': { x: -6, z: 62, y: EY }, 'mishnah-top': { x: -38, z: AZ + 34.6, y: EK + 8 }, 'mishnah-ramp': { x: -38, z: AZ + 60, y: EK } }); } }, { court: 'court' }),
  film(FIRES, 'kohenStart', ['four'], { place(p) { const [a, b] = p.fires; p.fires.push({ x: a.x + (-38 - a.x) * 2 - 1.6, y: b.y, z: b.z }); } }), // on Yom Kippur there is one fire more on the Mizbeach
  film(TOWN, 'mishnah-off', Object.keys(HOME), { own: HOME, place: home }),
  film(FEST, 'kohenStart', ['stoa/bring', 'stoa/lay', 'stoa/elders', 'stoa/say', 'stoa/wait', 'stoa/throw', 'stoa/grab', 'stoa/hit', 'basins', 'palms', 'children', 'barrel', 'spilled', ...[1, 2, 3, 4, 5, 6, 7].flatMap(d => [`mishmaros/${d}`, `mishmaros/${d}.left`, `mishmaros/${d}.two`, `mishmaros/${d}.one`]), 'mishmaros/8', 'mishmaros/next', 'tekios/3.0-0', 'tekios/21.0-2', 'tekios/21.0-0', 'tekios/21.1-1', 'tekios/21.2-2', 'tekios/30.3-3', 'tekios/48.0-9', ...Array.from({ length: 10 }, (_, i) => `tekios/48.${i}-${i}`), 'tekios/27.3-3', 'tekios/27.4-4', 'loaves/all', 'loaves/ten', 'loaves/two', 'loaves/six', 'loaves/seven', 'loaves/five', 'loaves/chametz', 'share/all', 'share/north', 'share/south', 'share/bilgah', 'rings', 'windows'], { own: FESTIVAL, place: festival }),
  film(BOOTHS, 'mishnah-off', Object.keys(BOOTH), { own: BOOTH, place: booth }),
  film(DAY, 'kohenStart', ['floor', 'run', 'top/limbs', 'top/ash', 'top/heap', 'top/second', 'ramp', 'vessels', 'four', 'gate/north', 'gate/south', 'great', 'limbs/all', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `limbs/${i}`), 'shema/first', 'shema/shema', 'shema/shabbos', 'kaf/open', 'kaf/full', 'coals/pour', 'coals/sweep', 'coals/cover', 'psachter', 'tamei', 'gold/coals', 'gold/friend', 'gold/teach', 'steps/five', 'steps/bless', 'steps/gadol', 'three', 'bowing'], { own: DAILY, place: daily }),
  film(MIDDOS, 'kohenStart', measures, { own: MEASURE, place: measure }),
  { ...film(VISIONS, 'kohenStart', visions, { own: { ...MEASURE, ...VISION }, place: vision }), building: 'shlishi' },
  film(RIVERS, 'mishnah-off', rivers, { own: VISION, place(p) { outside(p); river(p); } }),
  film(PESACH, 'kohenStart', paschas, { own: PASCHA, place: pascha }),
  film('mishnah-bikkurim', 'mishnah-off', firsts, { own: FIRST, place: country }),
  film('mishnah-adar', 'mishnah-off', townPictures, { own: TOWNS, place: country }),
  film('mishnah-shekalim', 'kohenStart', hallPictures, { own: HALLS, place: halls }),
  film('mishnah-zevachim', 'kohenStart', Z.altarPictures, { own: Z.ALTAR, place: Z.altar }),
  film('mishnah-menachos', 'kohenStart', N.yardPictures, { own: N.AZARAH, place: N.azarah }),
  film('mishnah-omer', 'mishnah-off', N.landPictures, { own: N.LAND, place: N.country }),
  film('mishnah-kodashim', 'mishnah-off', Z.cityPictures, { own: Z.CITY, place: country }),
  { ...film('mishnah-rishon', 'kohenStart', ['named/yerushalayim'], { own: Z.ALTAR }), building: 'rishon' },
  { ...film('mishnah-mishkan', 'kohenStart', Z.mishkanPictures, { own: Z.MISHKAN, place: Z.midbar }), building: 'mishkan' },
  { ...film('mishnah-shilo', 'kohenStart', Z.shiloPictures, { own: Z.MISHKAN, place: Z.shilo }), building: 'mishkan' },
  film('mishnah-bikkurim-city', 'bik-start', streets, { own: UP, place: temple }),
  film('mishnah-bikkurim-up', 'kohenStart', ups, { own: UP, place: temple }),
  film(HILLS, 'mishnah-off', ['goats', 'shul'], { own: DAILY, place: outside }),
];
export const stageEffects = effects(PACK, ['show']), stageSystem = system(PACK);
