// What the packs of the special days share: sources, step makers, and the people and things that take part in one mission.
// A mission's data may have `stage(w)`, called when the mission begins. It returns {tick(dt, t), run: {name(arg)}}, and a step names one of them with effect: 'day-name:arg'.
// When the player goes back in time, or carries on after a refresh, the stage is built again and the effects of the steps before are run again at once.
import * as T from '../../../vendor/three.module.min.js';
import { person, move, reachTo } from '../../engine/actors.js';
const sef = (book, c, h) => `https://www.sefaria.org/${encodeURIComponent(book.replace(/ /g, '_')).replace(/'/g, '%27')}.${c}.${h}`;
const from = (name, book) => (c, h) => [`${name} ${c}:${h}`, sef(book, c, String(h).replace('–', '-'))];
export const R = { // the Rambam
  tem: from('Rambam, Temidin Umusafin', 'Mishneh Torah, Daily Offerings and Additional Offerings'), pes: from('Rambam, Korban Pesach', 'Mishneh Torah, Paschal Offering'), yk: from('Rambam, Avodas Yom Hakippurim', 'Mishneh Torah, Service on the Day of Atonement'),
  klei: from('Rambam, Klei Hamikdash', 'Mishneh Torah, Vessels of the Sanctuary and Those Who Serve Therein'), lulav: from('Rambam, Shofar Sukkah Velulav', 'Mishneh Torah, Shofar, Sukkah and Lulav'), beis: from('Rambam, Beis Habechirah', 'Mishneh Torah, The Chosen Temple'), bias: from('Rambam, Bias Hamikdash', 'Mishneh Torah, Admission into the Sanctuary'), psul: from('Rambam, Pesulei Hamukdashin', 'Mishneh Torah, Sacrifices Rendered Unfit') };
export const M = { pes: from('Mishnah Pesachim', 'Mishnah Pesachim'), yoma: from('Mishnah Yoma', 'Mishnah Yoma'), suk: from('Mishnah Sukkah', 'Mishnah Sukkah'), shek: from('Mishnah Shekalim', 'Mishnah Shekalim'), tam: from('Mishnah Tamid', 'Mishnah Tamid'), zev: from('Mishnah Zevachim', 'Mishnah Zevachim'), mid: from('Mishnah Middos', 'Mishnah Middot') };
export const G = (book, daf) => [`${book} ${daf}`, `https://www.sefaria.org/${book}.${daf}`];

// ---- steps
export const act = (id, at, title, verb, show, aim, o) => { const s = { id, type: 'do', points: 10, title, at, verb, hold: 2, anim: 'reach', show, aim, ...o }; if (!s.hold && !s.choices) s.hold = s.perform; return s; }; // with nothing to choose, the scene plays because of `hold`
export const go = (id, at, title, o) => ({ id, type: 'reach', points: 5, title, at, ...o });
export const watch = (id, at, title, seconds, during, o) => ({ id, type: 'watch', quiet: true, points: 5, title, at, seconds, during, ...o });
export const wash = o => act('kiyor', 'kiyor', 'Wash your hands and feet at the Kiyor', 'Wash hands and feet', 'kiyor', 'kiyor', { hold: 3, anim: 'wash', src: [R.bias(5, 1)], done: 'A kohen washes his hands and feet before any avodah.', ...o });
export const bowOut = (src, more = {}) => [act('bow', 'bowing', 'Bow before you leave', 'Bow down', 'bow', 'west', { hold: 1.4, anim: 'bow', points: 5, src, done: 'He bows and goes out.', ...more }), go('leave', 'heichalOut', 'Leave the Heichal', { src, revoke: 'heichal', done: 'You are out.' })];
export const SALT = [{ text: 'Salt it first, then put it on the fire', id: null }, { text: 'Put it on with no salt', mark: ['with no salt'], rule: 'kohen-16' }];

export const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const on = (k, a, b, soft = .06) => ease((k - a) / soft) * ease((b - k) / soft);
export const bell = (x, a, b) => ease((x - a) / (b - a) * 2) * ease((b - x) / (b - a) * 2);
export const seeded = seed => { let s = Math.abs(seed | 0) % 2147483646 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); return r; };

// ---- the stage of one mission
let now = null; // the stage that is standing
export const effects = (day, names) => Object.fromEntries(names.map(n => [`${day}-${n}`, (w, arg) => { if (now?.m !== w.mission) return; /* the stage of this mission isn't built yet, and does it when it is */ const c = now.cast, j = c?.jump; if (c && w.film?.seeking) c.jump = true; now.run?.[n]?.(arg); if (c) c.jump = j; }])); // a film that looks for its place wants everything done at once
export const system = day => ({ id: `${day}-stage`, tick(dt, w) {
  const def = w.def, m = w.mission; if (!def?.stage || def.day !== day || !m) { if (now?.day === day) strike(); return; }
  if (!now || now.m !== m || now.scale !== w.scale || m.i < now.i || m.i > now.i + 1) set(w, day); now.i = m.i; now.tick(dt); const k = w.body.userData.kit; if (k) { k.staff.visible = k.pouch.visible = false; k.shoes.forEach(s => { s.visible = !now.cast.barefoot; }); } } });
function strike() { now?.end?.(); now?.cast.clear(); now = null; }
function set(w, day) {
  strike(); const c = cast(w), m = w.mission; now = { day, m, i: m.i, scale: w.scale, cast: c, tick() {} }; const st = w.def.stage(w, c) || {}; now.run = st.run; now.end = st.end; now.tick = dt => { c.tick(dt); st.tick?.(dt, c.t); };
  c.jump = true; w.def.steps.forEach((s, i) => { for (const e of [i <= m.i && s.effect0, i < m.i && s.effect]) if (e && e.startsWith(day + '-')) { const [n, arg] = e.slice(day.length + 1).split(':'); now.run?.[n]?.(arg); } }); c.jump = false;
}
// People, animals and things of the mission. Face 0 looks east, and PI / 2 looks north.
function cast(w) {
  const group = new T.Group(), all = [], waits = []; w.scene.add(group); const V = (x, y, z) => new T.Vector3(x, y, z), free = o => o.traverse(q => { if (q.geometry && !q.isSprite && !q.geometry.userData.keep) q.geometry.dispose(); q.skeleton?.dispose(); });
  const c = { group, all, V, t: 0, jump: false, barefoot: true, // on Har Habayis he has no shoes, staff or pouch
    floor: (x, z) => w.phys.floor(x, z, 1e5) ?? 0,
    thing(o, x, y, z, turn = 0) { o.position.set(x, y, z); o.rotation.y = turn; group.add(o); return o; }, drop(o) { group.remove(o); free(o); },
    after(s, f) { c.jump ? f() : waits.push({ s, f }); },
    add(kind, i, x, z, face = 0, y) {
      const g = person(kind, i, w.scale), f = { g, i, path: [], speed: 5, turn: face, pose: null, amt: 1, k: 0, stride: 0, then: null, bob: 0, fall: 0, lie: 0,
        put(x, z, face, y) { g.position.set(x, y ?? c.floor(x, z), z); if (face != null) { f.turn = face; g.rotation.y = face; } f.path = []; return f; },
        go(path, speed = 5) { if (c.jump) { const e = path[path.length - 1]; f.put(e[0], e[1], e[3], e[2]); return { then(n) { n(); } }; } f.path = path.map(p => [...p]); f.speed = speed; return { then(n) { f.then = n; } }; }, // each stop is [x, z, height, face], and the last two may be left out
        act(pose, amt = 1) { f.pose = pose; f.amt = amt; return f; },
        hold(o, x = .62, y = 2.05, z = 0) { if (f.held) g.remove(f.held); if (o) { o.position.set(x, y, z); g.add(o); } f.held = o; return f; },
        reach(side, to, amt = 1) { reachTo(g, side, to, amt); }, at: (x, y, z) => g.localToWorld(V(x, y, z)),
        tick(dt, t) {
          const p = f.path[0], q = g.position; let step = 0; if (p) { const dx = p[0] - q.x, dz = p[1] - q.z, l = Math.hypot(dx, dz), v = Math.min(l, f.speed * dt); if (l > 1e-4) { q.x += dx / l * v; q.z += dz / l * v; g.userData.walk += v / w.scale * 1.1; f.turn = Math.atan2(-dz, dx); } q.y = p[2] ?? w.phys.floor(q.x, q.z, q.y + 1) ?? q.y; step = Math.min(1, f.speed / 7); if (l < .15) { const end = f.path.shift(); if (end[3] != null) f.turn = end[3]; if (!f.path.length) { const n = f.then; f.then = null; n?.(); } } }
          const far = w.cam.position.distanceTo(q), r = f.turn - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 8); f.stride += (step - f.stride) * Math.min(1, dt * 8); f.k += ((f.pose ? f.amt : 0) - f.k) * Math.min(1, dt * 5); if (f.pose) f.last = f.pose;
          g.userData.near(far); if (far > 130 && !p) return; f.lie += (f.fall - f.lie) * Math.min(1, dt * 3.2); { const u = g.userData.tilt, d = f.lie * f.lie * (3 - 2 * f.lie); u.rotation.z = -1.5 * d; u.position.set(-1.1 * d, .32 * d + (f.bob ? Math.abs(Math.sin(t * f.bob + i)) * .3 : 0), 0); } f.lie > .01 ? move(g, 0, t, 'bow', f.lie) : move(g, f.stride, w.calm ? 0 : t, f.last, f.k); f.each?.(f, t, dt);
        } };
      group.add(g); all.push(f); return f.put(x, z, face, y);
    },
    row: (kind, n, i, x, z, dx, dz, face) => Array.from({ length: n }, (_, k) => c.add(kind, i + k, x + dx * k, z + dz * k, face)),
    tick(dt) { c.t += dt; for (const q of [...waits]) if ((q.s -= dt) <= 0) { waits.splice(waits.indexOf(q), 1); q.f(); } for (const f of all) f.tick(dt, c.t); },
    clear() { w.scene.remove(group); free(group); waits.length = 0; } };
  return c;
}

// ---- scenes that several days use
const G9 = -26, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rnd = a => (Math.random() - .5) * 2 * a;
// Taking up one of the day's own things from where it stands. `hide` hides the one that stood there.
export const lift = (kind, hide) => ({
  show: { run(a, c) { const f = ease((c.k - .4) / .4); if (c.k > .4) { a.hold(kind, V(c.aim.x, c.aim.y, c.aim.z).lerp(a.M, f), { size: 1.15 }); hide?.(); } } },
  scene: { len: 2.2, shots: [[0, [-.5, 2.9, 3.9], [-.5, 1.1, 0], { of: 'aim', to: [-.6, 2.5, 3.4] }]], hands: (a, c, k) => { const q = V(c.aim.x, c.aim.y + .15, c.aim.z).lerp(a.B(1, 2.05, 0), ease((k - .45) / .4)); return { L: q.clone().addScaledVector(a.right, -.25), R: q.addScaledVector(a.right, .25), k: ease(k / .25) }; } } });
// Handing something over with two hands. With `back`, the other one gives it to the player.
export const give = (kind, back, o = {}) => {
  const y = o.y || 2.05, w = o.w || .38, spot = (a, c, k) => { const f = ease((k - .4) / .25), q = c.partner ? c.partner.localToWorld(V(.95, y, 0)) : a.B(1.4, y, 0); return a.B(.95, y, 0).lerp(q, back ? 1 - f : f); }, mine = k => back ? on(k, .3, 1.1, .08) : on(k, .02, .62, .08), his = k => back ? on(k, .02, .62, .08) : on(k, .35, 1.1, .08);
  return { show: { run(a, c) { a.hold(kind, spot(a, c, c.k), { size: 1.1 }); } },
    scene: { len: 3.4, talk: 1, pose: () => null, shots: [[0, [.9, 3.2, 4.1], [.9, 2.3, 0], { to: [.9, 3, 3.5] }]], hands: (a, c, k) => { const p = spot(a, c, k); return { L: p.clone().addScaledVector(a.right, -w), R: p.addScaledVector(a.right, w), k: mine(k) }; }, partner: (g, k, t, a) => { const p = spot(a, a.c, k), q = his(k); a.reach(g, 'R', p.clone().addScaledVector(a.right, -w), q); a.reach(g, 'L', p.addScaledVector(a.right, w), q); } } };
};
// Salted, and thrown onto the fire. `make` builds the thing itself.
export const toss = (kind, make) => ({ run(a, c, dt) {
  const p = (c.k < .45 ? a.L.clone() : a.M.clone()).add(V(0, .05, 0)), j = c.aim; if (c.k < .78) a.hold(kind, p, { size: 1.3 });
  if (c.k > .06 && c.k < .45 && Math.random() < dt * 150) a.drop(a.R.clone(), V(rnd(.3), -.5, rnd(.3)), '#ffffff', .024, { floor: a.y + .02, wet: false, rest: 10, life: 2 });
  a.at(.78, 'x', () => { const T = .62, f = make(), v = V((j.x - p.x) / T, (j.y - p.y - G9 * T * T / 2) / T, (j.z - p.z) / T); f.scale.setScalar(a.s * 1.3); a.scene.add(f); const end = () => a.scene.remove(f);
    a.during(T, s => { f.position.set(p.x + v.x * s, p.y + v.y * s + G9 * s * s / 2, p.z + v.z * s); f.rotation.set(s * 5, s * 4, s * 6); }, () => { end(); c.flare(kind); for (let i = 0; i < 34; i++) a.puff(V(j.x + rnd(1.2), j.y + .3, j.z + rnd(1.2)), V(rnd(1.6), 4 + Math.random() * 6, rnd(1.6)), '#ff7a20', .3, 1 + Math.random(), { glow: 5, opacity: .9, grow: -.6 }); }); a.runs.at(-1).drop = end; }); } });
export const heave = (b, k, t, q) => { const back = bell(k, .4, .72), go = bell(k, .66, 1), s = k < .45 ? Math.sin(t * 16) * .12 : 0; b.aR.rotation.z += (s + .25 * back + .7 * go) * q; b.aL.rotation.z += (.25 * back + .7 * go) * q; b.spine.rotation.z += (.18 * back - .2 * go) * q; };
export const FIRESIDE = { len: 4.2, shots: [[0, [2.3, 3.1, 2.4], [.5, 2.1, 0], { to: [1.9, 2.8, 1.9] }], [.46, [-1.8, 3.1, 4.8], [2, 2.2, 0], { to: [-1.4, 2.4, 4.4] }], [.8, [-4.4, 4.4, 3.2], [3, 3.1, 0], { to: [-5, 4.8, 3.6] }]] };

// He steps up to what he is working with, until he is `to` amos from it.
export const step = (to, k0 = .15) => (a, c, k) => { const d = (a.S.d - to) * ease(k / k0); return { x: a.S.x + a.S.f.x * d, z: a.S.z + a.S.f.z * d }; };
// The view goes close to what he is looking at.
export const look = (from, to, len, o = {}) => ({ len, pose: () => null, shots: [[0, from, [0, 0, 0], { of: 'aim', to, free: 1 }]], ...o });
// Tekiah, teruah, tekiah.
export const trumpets = w => { for (let i = 0; i < 3; i++) setTimeout(() => w.sound.fx('trumpets'), 200 + i * 1700); };

// ---- shapes
export const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });
export const metal = (color = '#ffc04a', rough = .25) => std(color, { metalness: 1, roughness: rough, side: T.DoubleSide });
export const lathe = (p, m, n = 22) => { const q = new T.Mesh(new T.LatheGeometry(p.map(a => new T.Vector2(...a)), n), m); q.castShadow = true; return q; };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; return q; };
export { T, V };
// One day as a pack. `effects` are the names that its stages run, and every mission knows which day it belongs to.
export const day = (id, { stageEffects = [], missions, ...o }) => ({ id, ...o, effects: { ...o.effects, ...effects(id, stageEffects) }, systems: [system(id)], missions: missions.map(m => ({ building: 'sheini', day: id, ...m, make: (seed, opts) => { const d = m.make(seeded(seed), opts), who = d.crowd; return { id: m.id, day: id, start: 'kohenStart', sheep: 'away', ...d, ...(typeof who === 'function' && { crowd: f => who(f.position) }) }; } })) }); // `crowd` gets the place where a person stands
