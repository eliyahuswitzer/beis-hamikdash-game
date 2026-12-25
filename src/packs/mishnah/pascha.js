// Pictures for Pesachim perek 5 that no scene of the game shows: the hours of the tamid, what he has in mind, the chametz, the three groups, the Hallel, the bowl that can't stand, the hooks, and waiting for the end of Shabbos. The rest is the pack `pesach`. stage.js explains how a picture works.
import { T, std, metal, lathe, mesh, ease } from '../days/kit.js';
import { PROPS } from '../../engine/acts.js';
import { gesture, animal, trot } from '../../engine/actors.js';
import { Hanging } from '../../people/korban.js';
import { trumpet } from '../sukkos/things.js';
import { pack, mizrak } from '../pesach/index.js';
import { bar, at, glow } from './measure.js';
const PI = Math.PI, EAST = 0, NORTH = PI / 2, SOUTH = -PI / 2, WEST = PI, MID = 67.5, GOOD = '#1c3f8f', BAD = '#a3231c', GOLD = '#b57a00';
const YARD = { x: -19, z: 38 }, GATE = { x: 30, z: MID }, HALLEL = { x: -13, z: 92 }, COURT = { x: -9, z: 104 }, CHEIL = { x: 156, z: 40 }, HILL = { x: 186, z: 60 };
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

export function pascha(p) {
  const { EK, EY, EN } = p.levels;
  Object.assign(p.spots, { 'pascha-yard': { ...YARD, y: EK }, 'pascha-gate': { ...GATE, y: EN }, 'pascha-hallel': { ...HALLEL, y: EK }, 'pascha-court': { ...COURT, y: EY }, 'pascha-cheil': { ...CHEIL, y: 0 }, 'pascha-hill': { ...HILL, y: 0 }, 'pascha-hooks': { ...p.hooks[4], y: EK }, 'pascha-altar': { x: -44, z: p.levels.AZ, y: EK } });
}

// ---- things
// Wide above and sharp below, as the Bartenura describes the bowls. The bowls of the pack `pesach` are round below.
const pointed = color => lathe([[0, 0], [.1, .12], [.25, .34], [.36, .5], [.33, .5], [.22, .34], [.07, .14], [0, .08]], metal(color));
const bowl = (what = '#dfe3ea') => mizrak(what, true);
const loaf = () => { const q = mesh(new T.SphereGeometry(.36, 18, 12), std('#c98f4a')); q.scale.set(1.5, .7, 1); return q; };
const lay = (k, o, x, y, z, turn = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = turn; o.scale.setScalar(s); return k.put(o); };
// An animal that stands there, also of the kinds that yk/beasts.js doesn't have.
const beast = (k, kind, x, y, z, turn, i = 2) => { const g = animal(kind, k.w.scale, i); lay(k, g, x, y, z, turn, g.scale.x); k.each(t => trot(g, 0, t)); return g; };
const hanging = (k, flayed, x, y, z, turn, i = 0) => { const h = new Hanging(k.w.scale, 'lamb'); h.flay(flayed); h.group.position.set(x, y, z); h.group.rotation.y = turn; k.put(h.group); k.each(t => { h.group.rotation.x = Math.sin(t * 1.1 + i) * .012; }); return h; };
// Somebody who walks along a way and stays at its end. The picture starts again after `round` seconds.
const walks = (k, f, way, start, speed, round) => { const lens = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1])), all = lens.reduce((a, b) => a + b, 0); k.each((t, dt) => { let far = Math.min(all, Math.max(0, (round ? t % round : t) - start) * speed); const go = far > 0 && far < all; let i = 0; while (i < lens.length - 1 && far > lens[i]) far -= lens[i++]; const [a, b] = [way[i], way[i + 1]], u = Math.min(1, far / lens[i]), x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; f.g.position.set(x, k.w.phys.floor(x, z, f.g.position.y + 2) ?? f.g.position.y, z); f.stride = go ? .75 : 0; if (go) { f.g.userData.walk += dt * 5.4; f.turn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); } }); return f; };
const bundle = f => { const p = pack(); p.position.set(-.55, 2.35, .3); p.rotation.z = .4; p.scale.setScalar(.8); f.g.add(p); return f; }; // the korban in its own hide, over the shoulder (Pesachim 65b)

// ---- what stands above the picture, in the words of the mishnah
const THOUGHTS = { p: ['לשם פסח', 1], s: ['לשם שלמים', 0], e: ['לאוכליו', 1], xe: ['שלא לאוכליו', 0], m: ['למנוייו', 1], xm: ['שלא למנוייו', 0], c: ['למולים', 1], ar: ['לערלים', 0], t: ['לטהורים', 1], tm: ['לטמאים', 0] };
const result = (k, word, x, y, z, from = 1.2) => { const s = at(k, word, x, y, z, 1.1, /^(כשר|פטור)$/.test(word) ? GOOD : BAD); k.each(t => { s.visible = t > from; }); return s; };
const BEASTS = { pesach: ['פסח לשמו', 'lamb'], xpesach: ['פסח שלא לשמו', 'lamb'], tamid: ['תמיד', 'lamb'], other: ['שאר כל הזבחים', 'ram'], chatas: ['חטאת שלא לשמה', 'ewe'] };

export const PASCHA = {
  // The day as twelve hours, from sunrise to sunset. 'hours/8.5-9.5' is when the tamid is shechted and when it is done; with '+p' the pesach comes after it; 'hours/noon' is before midday.
  hours(k, a) {
    const { EK } = k.w.plan.levels, [span, more] = a.split('+'), early = span === 'noon', [from, to] = early ? [4.5, 6] : span.split('-').map(Number), S = 1.15, x = h => YARD.x + (h - 6.5) * S, y = EK + 2.3, z = YARD.z; k.hour(early ? 5.2 : from);
    k.put(mesh(new T.BoxGeometry(12 * S + .8, 1.5, .5), std('#e9e5dc', { roughness: .4 }), x(6), EK + .75, z)); for (let h = 0; h <= 12; h++) { const noon = h === 6; k.put(mesh(new T.BoxGeometry(noon ? .12 : .06, noon ? .8 : .42, .1), std(noon ? '#b57a00' : '#6b6458'), x(h), EK + 1.5 + (noon ? .4 : .21), z)); if (h) at(k, String(h), x(h), EK + .95, z + .3, .72, noon ? GOLD : '#4c4a45'); }
    bar(k, [x(from), y, z], [x(to), y, z], '', 1, early ? '#e0564a' : undefined); if (early) { at(k, 'קודם חצות', x(5.2), y + 1, z, 1, BAD); result(k, 'פסול', x(5.2), y + 2.2, z, .8); } else { at(k, 'נשחט', x(from) - 1.1, y + .95, z, .95, GOOD); at(k, 'וקרב', x(to) + 1.1, y + .95, z, .95, GOOD); if (more) { bar(k, [x(to) + .1, y, z], [x(12), y, z], '', .8, '#8ad0ff'); at(k, 'והפסח אחריו', x((to + 12) / 2) + .4, y + 2.2, z, 1.05, GOLD); } }
    const sun = k.put(new T.Mesh(new T.SphereGeometry(.24, 18, 12), new T.MeshBasicMaterial({ color: '#ffd24a', toneMapped: false }))); k.each(t => { const h = early ? 5.2 : from + (to - from) * ease((t - .6) / 5); sun.position.set(x(h), y, z + .12); });
  },
  // What somebody has in mind: the thoughts come up above him one after the other, and then what it does to the korban.
  mind(k, a) {
    const { EK } = k.w.plan.levels, [list, end] = a.split('='), ids = list.split('+'), { x, z } = YARD; k.hour(8.8); const f = k.man('man', 33, x - 1.1, z, EAST); k.beast('lamb', x + 1.2, EK, z + .2, WEST + .5, 2); k.every(6, () => gesture(f.g, 'think'), .3); const two = ids.length > 2;
    ids.forEach((id, i) => { const [word, good] = THOUGHTS[id], s = at(k, word, x + (two ? (i % 2 ? 1.6 : -1.6) : 0), EK + 4.5 + (two ? 1 - Math.floor(i / 2) : i) * .95, z, .85, good ? GOOD : BAD), h = s.scale.clone(); k.each(t => { const u = ease((t - .2 - i * .45) / .3); s.visible = u > 0; s.scale.set(h.x * u, h.y * u, 1); }); }); result(k, end === 'ok' ? 'כשר' : 'פסול', x, EK + 4.5 + (two ? 2 : ids.length) * .95 + .2, z, ids.length * .45 + .5);
  },
  // The four avodos in which a thought counts. Those of this line are golden.
  four(k, a = '0-3') {
    const { EK } = k.w.plan.levels, [p, q] = a.split('-').map(Number), { x, z } = YARD; k.hour(8.8); ['שחט', 'קבל', 'הלך', 'זרק'].forEach((word, i) => { const f = k.man(i ? 'kohen' : 'man', 20 + i * 3, x + (i - 1.5) * 2.7, z, SOUTH), o = i ? bowl() : knife(); f.hold(o, i === 3 ? .95 : .72, 2, 0).act('carry'); const now = i >= p && i <= q; at(k, word, x + (i - 1.5) * 2.7, EK + 4.7, z, .95, now ? BAD : GOOD); if (i === 2) k.each((t, dt) => { f.stride = .45; f.g.userData.walk += dt * 3.4; }); });
  },
  // One stirs the blood of the pesach, until the blood of the tamid is on the Mizbeach.
  stir(k, how) {
    const { EK, AZ } = k.w.plan.levels, x = -41, z = AZ - 6.4, f = k.man('kohen', 20, x, z, SOUTH), b = bowl('#ffc04a'), s = k.put(mesh(new T.CylinderGeometry(.03, .03, .9, 8), std('#c9a15f'))); k.hour(8.1); f.hold(b, .8, 1.85, 0); at(k, 'דם הפסח', x, EK + 4.7, z, .85, GOLD);
    k.each(t => { const c = b.getWorldPosition(new T.Vector3()), q = t * 4; s.position.set(c.x + Math.cos(q) * .1, c.y + .5, c.z + Math.sin(q) * .1); s.rotation.set(Math.sin(q) * .16, 0, -Math.cos(q) * .16); f.reach('R', s.position.clone().add(new T.Vector3(0, .3, 0)), 1); f.reach('L', c.clone().add(new T.Vector3(.3, .16, 0)), 1); });
    if (how !== 'only') { const m = k.man('kohen', 26, x - 5.4, z - 3, SOUTH), o = bowl(), tag = at(k, 'דם התמיד', 0, 0, 0, .85, GOOD); m.hold(o, .8, 2, 0).act('carry'); walks(k, m, [[x - 5.4, z - 4], [x - 5.4, AZ - 2.4]], .6, 2.6, 9); k.each(t => { tag.position.copy(m.g.position).add(new T.Vector3(0, 4.7, 0)); const u = t % 9; o.rotation.z = -1.1 * ease((u - 4) / .8) * (1 - ease((u - 7) / .8)); }); }
  },
  // 'chametz/pesach=חייב': which korban is shechted, and what the chametz does to him. The loaf stands for chametz that he owns somewhere.
  chametz(k, a) {
    const { EK } = k.w.plan.levels, [id, end, day] = a.split('='), [word, kind] = BEASTS[id], { x, z } = YARD; k.hour(9); const f = k.man('man', 33, x - 1.5, z, EAST); f.hold(knife(), .72, 2, 0); beast(k, kind, x + 1.4, EK, z + .2, WEST + .5); at(k, word, x + .2, EK + 4.6, z, .85, GOLD);
    k.put(mesh(new T.CylinderGeometry(.62, .7, 1.5, 20), std('#7a5230'), x + 5, EK + .75, z)); lay(k, loaf(), x + 5, EK + 1.75, z); at(k, 'חמץ', x + 5, EK + 2.9, z, .85, BAD); if (day) at(k, day === '14' ? 'ארבעה עשר' : 'מועד', x + 1.6, EK + 6.8, z, .8, '#4c4a45'); result(k, end, x + .2, EK + 5.7, z, 1);
  },
  // Three groups before the gate of Nikanor, and the first word of the pasuk for each. 'groups/2' marks the second.
  groups(k, a) {
    const { EN } = k.w.plan.levels, now = +a; k.hour(8.6); ['קהל', 'ועדה', 'וישראל'].forEach((word, g) => { const x0 = GATE.x - 11 + g * 11, n = g === 2 ? 9 : 14; for (let i = 0; i < n; i++) { const x = x0 + (i % 3) * 2.5 + rnd(i + g * 20) * .7, z = MID - 6 + Math.floor(i / 3) * 2.9 + rnd(i + 7) * .8, f = k.man('man', 100 + g * 20 + i, x, z, WEST + (rnd(i) - .5) * .5, EN); if (i % 4 === 1) k.beast('lamb', x + 1.3, EN, z + 1.1, WEST + rnd(i) - .5, i + g); if (i % 5 === 0) k.every(7, () => gesture(f.g, 'talk'), rnd(i + g) * 5); } at(k, word, x0 + 2.5, EN + 7.4, MID, 1.7, !now || now === g + 1 ? GOLD : '#6b6f78'); });
  },
  // One group comes out with its korbanos in their hides, and the next one goes in with its lambs.
  swap(k, a) {
    const { EN } = k.w.plan.levels; k.hour(a === '1' ? 9.6 : 10.6); const R = 16;
    for (let i = 0; i < 10; i++) bundle(walks(k, k.man('man', 100 + i, 6, 70, EAST, EN), [[3, MID + 1.4 + (i % 3) * 1.1], [12, MID + 2 + (i % 3) * 1.6], [38, MID + 9 + (i % 4) * 2.4]], i * .55, 5, R));
    for (let i = 0; i < 9; i++) { const f = walks(k, k.man('man', 130 + i, 34, 60, WEST, EN), [[26 + (i % 3) * 2.4, MID - 9 - Math.floor(i / 3) * 2.4], [13, MID - 2.6 - (i % 3) * 1.4], [3, MID - 1.6 - (i % 3) * 1]], 5.4 + i * .5, 4.6, R); if (i % 3 === 0) { const b = k.beast('lamb', 34, EN, 58, WEST, i); k.each(() => { const q = f.g.position, r = f.g.rotation.y; b.g.position.set(q.x - Math.cos(r) * 1.7, q.y, q.z + Math.sin(r) * 1.7 - 1); b.g.rotation.y = r; }); } }
    const s1 = at(k, a === '1' ? 'כת ראשונה' : 'כת שניה', 0, 0, 0, 1.1, GOOD), s2 = at(k, a === '1' ? 'כת שניה' : 'כת שלישית', 0, 0, 0, 1.6, GOLD); s1.position.set(26, EN + 7, MID + 8); s2.position.set(24, EN + 7, MID - 11);
  },
  // The first group with its lambs, from the gate of Nikanor until there is no more room.
  fill(k) {
    k.hour(8.7); for (let i = 0; i < 44; i++) { const px = -8.6 - Math.floor(i / 11) * 3.4 - rnd(i) * .9, pz = MID - 15 + (i % 11) * 3 + rnd(i + 5) * .9, f = walks(k, k.man('man', 100 + i, 4, MID, WEST), [[5 + (i % 11) * .5, MID + (i % 5 - 2) * 1.5], [-3, MID + (i % 5 - 2) * 1.8], [px, pz]], (i % 11) * .12 - Math.floor(i / 11) * .3, 8); if (i % 4 === 1) { const b = k.beast('lamb', px, 0, pz, WEST, i); k.each(() => { const q = f.g.position, r = f.g.rotation.y; b.g.position.set(q.x - Math.cos(r) * 1.4, q.y, q.z + Math.sin(r) * 1.4 + 1.1); b.g.rotation.y = f.turn = f.stride ? r : r; }); } }
  },
  // Tekiah, teruah, tekiah: two kohanim with trumpets, and one word after the other above them.
  blow(k) {
    const { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(8.9); [-1.5, 1.5].forEach((d, i) => { const f = k.man('kohen', 20 + i * 5, x + d, z, SOUTH + d * .12), q = trumpet(); f.hold(q, .32, 3.02, 0); k.each(t => { const u = t % 6, on = u < 5.4; q.rotation.z = on ? .16 : -.5; f.reach('R', f.at(.95, 3.1, .1), 1); f.reach('L', f.at(.65, 3.05, -.12), 1); }); });
    ['תקעו', 'הריעו', 'ותקעו'].forEach((word, i) => { const s = at(k, word, x + (1 - i) * 2.7, EK + 5.1, z, 1, GOLD); k.each(t => { s.visible = t % 6 > .3 + i * 1.1; }); });
  },
  // The channel is stopped up, and the water stands on the whole floor.
  flood(k) {
    const { EK } = k.w.plan.levels, { x, z } = YARD, q = k.put(new T.Mesh(new T.PlaneGeometry(175.5, 135).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#4f8296', transparent: true, opacity: .55, roughness: .08, metalness: .3 }))); k.hour(11); q.position.set(-99.5, EK, MID); k.each(t => { q.position.y = EK - .02 + .55 * ease(t / 3.4) + Math.sin(t * 1.3) * .012; });
    [[-4, 0, .3], [0, -2.4, PI - .5], [3.6, .6, PI + .4], [-7.5, -4, .2], [-13, 1, .8]].forEach(([dx, dz, face], i) => { const f = k.man('kohen', 20 + i * 3, x + dx, z + dz, face), b = new T.Group(); b.add(mesh(new T.CylinderGeometry(.04, .04, 3.4, 8), std('#8a6238'), 0, 0, 0), mesh(new T.ConeGeometry(.32, .8, 12), std('#b8a05c', { roughness: 1 }), 0, -1.8, 0)); k.put(b); k.each(t => { const u = Math.sin(t * 2.6 + i * 1.7), p = f.at(1.15 + .35 * u, 2.05, .1); b.position.copy(p); b.rotation.set(0, face, .3 + .16 * u, 'YXZ'); f.reach('R', f.at(1 + .25 * u, 2.7, .15), 1); f.reach('L', f.at(1.1 + .3 * u, 1.9, -.1), 1); }); });
  },
  // The Leviim say the Hallel. The number is how many times they have begun it.
  hallel(k, a) {
    const { EK } = k.w.plan.levels; k.hour(9.2); for (let i = 0; i < 10; i++) { const f = k.man('levi', 90 + i, HALLEL.x - (i % 2) * 1.9, HALLEL.z - 9 + i * 2, EAST - .1); k.every(4.4, () => gesture(f.g, 'pray'), .2 + rnd(i)); }
    if (a === 'third') { for (let i = 0; i < 5; i++) k.man('man', 120 + i, COURT.x + 4 - (i % 2) * 2, COURT.z - 18 + i * 3.4, WEST - .3); at(k, 'לא הגיע לאהבתי', HALLEL.x, EK + 6.4, HALLEL.z, 1.2, GOLD); return; }
    for (let i = 0; i < +a; i++) at(k, ['הלל', 'שנו', 'שלשו'][i], HALLEL.x, EK + 6.2, HALLEL.z + 4 - i * 4, 1.3, i === a - 1 ? GOLD : GOOD);
  },
  // A bowl with a sharp end falls over when it is put down.
  pointed(k) {
    const { EK } = k.w.plan.levels, { x, z } = YARD, y = EK + 1.5; k.hour(9); k.put(mesh(new T.BoxGeometry(5, 1.5, 1.8), std('#e9e5dc', { roughness: .35 }), x, EK + .75, z)); for (const [d, c] of [[-1.1, '#dfe3ea'], [1.1, '#ffc04a']]) { const g = new T.Group(), b = pointed(c); b.scale.setScalar(1.5); g.add(b); lay(k, g, x + d, y, z + .2); k.each(t => { const u = ((t + (d > 0 ? 2.4 : 0)) % 5) / 5, up = 1 - ease((u - .12) / .14), fall = ease((u - .3) / .16) * (1 - ease((u - .9) / .1)); g.position.y = y + up * .9 + ease((u - .9) / .1) * .9 + fall * .16; g.rotation.set(0, d > 0 ? .5 : PI - .4, -1.08 * fall + (fall > .98 ? Math.sin(t * 9) * .03 : 0)); }); }
    const f = k.man('kohen', 20, x, z - 2.2, SOUTH); k.every(5, () => gesture(f.g, 'show'), .5);
  },
  // Rabbi Yehudah: one cup, filled from the blood on the floor, and thrown once on the Mizbeach.
  cup(k, how) {
    const { EK, AZ } = k.w.plan.levels, x = -44, z = AZ - 6; k.hour(10.8); const blood = new T.MeshStandardMaterial({ color: '#7d1410', roughness: .12, transparent: true, opacity: .8 }); const wet = new T.MeshStandardMaterial({ color: '#6d120e', roughness: .12 }); for (let i = 0; i < 7; i++) { const sh = new T.Shape(Array.from({ length: 40 }, (_, n) => { const u = n / 40 * 2 * PI, r = (.6 + rnd(i) * .6) * (1 + .16 * Math.sin(u * 3 + i) + .09 * Math.sin(u * 7 + i * 2)); return new T.Vector2(Math.cos(u) * r * 1.35, Math.sin(u) * r * .85); })), q = new T.Mesh(new T.ShapeGeometry(sh).rotateX(-PI / 2), wet); q.receiveShadow = true; k.put(q).position.set(x - 4.5 + i * 1.5, EK + .035, z + (rnd(i + 6) - .5) * 4.4); }
    const f = k.man('kohen', 20, x, how === 'throw' ? AZ - 2.6 : z - 1, SOUTH), c = PROPS.cup(); f.hold(c, .8, 1.95, .2); if (how === 'throw') { k.each(t => { const u = t % 5; c.rotation.z = -1.4 * ease((u - 1) / .5) * (1 - ease((u - 3.4) / .6)); f.act('reach', .5 + .5 * ease((u - .8) / .5)); }); const s = k.put(new T.Mesh(new T.CircleGeometry(.7, 24), blood)); s.position.set(x, EK + 2.1, AZ + .96); s.rotation.y = PI; k.each(t => { s.visible = t > 1.5; }); const r = k.man('elder', 60, x + 4.6, z - .6, WEST); k.every(5, () => gesture(r.g, 'scold'), 2.4); return; }
    k.each(t => { const u = t % 6, d = ease((u - .6) / 1.2) * (1 - ease((u - 3.4) / 1.2)); f.act('stoop', d); c.position.set(.8 + .25 * d, 1.95 - 1.55 * d, .2); f.reach('R', c.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .15, 0)), 1); });
  },
  // The hooks on the low pillars north of the Mizbeach.
  hooks(k) {
    const { EK } = k.w.plan.levels; k.hour(9.6); k.w.plan.hooks.slice(1, 7).forEach((h, i) => { hanging(k, [0, .55, 1, .3, .8, .1][i], h.x, h.y, h.z + .2, SOUTH, i); const f = k.man('man', 60 + i, h.x + .5, h.z + 2.1, NORTH + .2, EK); k.each(t => { const d = .5 + .5 * Math.sin(t * 1.7 + i * 1.3); f.reach('R', f.at(1.05, 2.7 - .8 * d, .25), 1); f.reach('L', f.at(1.05, 2.8, -.25), 1); }); });
  },
  // Two with a stick from shoulder to shoulder; on Shabbos, by Rabbi Eliezer, each with a hand on the other's shoulder.
  shoulder(k, how) {
    const { EK } = k.w.plan.levels, { x, z } = YARD, d = 1.55, hand = how === 'hand'; k.hour(9.8); const a = k.man('man', 33, x - d, z, hand ? EAST : SOUTH), b = k.man('man', 47, x + d, z, hand ? WEST : SOUTH), y = EK + 2.92; const h = hanging(k, .45, x, hand ? y - .1 : y, z + (hand ? .35 : 0), SOUTH);
    if (!hand) { const p = k.put(mesh(new T.CylinderGeometry(.06, .06, 4.6, 10).rotateZ(PI / 2), std('#c79a62'), x, y + .02, z)); p.castShadow = true; k.each(() => { for (const f of [a, b]) f.reach(f === a ? 'R' : 'L', new T.Vector3(x + (f === a ? -d - .3 : d + .3), y + .02, z + .25), 1); }); const c = k.man('man', 52, x - .2, z - 1.7, SOUTH); k.each(t => { const u = .5 + .5 * Math.sin(t * 1.7); c.reach('R', c.at(1, 2.2 - .7 * u, .25), 1); c.reach('L', c.at(1, 2.2, -.3), 1); h.flay(.35 + .3 * ease(t / 9)); }); return; }
    k.each(t => { a.reach('L', b.at(.1, 2.95, .55), 1); b.reach('R', a.at(.1, 2.95, -.55), 1); const u = .5 + .5 * Math.sin(t * 1.7); a.reach('R', new T.Vector3(x - .25, y - 1 - .6 * u, z + .6), 1); h.flay(.3 + .3 * ease(t / 9)); });
  },
  // The emurim in a dish, and up to the fire.
  open(k) { const { EK } = k.w.plan.levels, { x, z } = YARD; k.hour(9.9); const o = PROPS.emurim(); k.put(mesh(new T.BoxGeometry(4.4, 1.5, 1.8), std('#e9e5dc', { roughness: .35 }), x, EK + .75, z)); lay(k, o, x, EK + 1.52, z, 0, 1.5); const f = k.man('man', 33, x - .2, z - 2.2, SOUTH); k.each(t => { f.reach('R', new T.Vector3(x - .55, EK + 1.75, z - .3), 1); f.reach('L', new T.Vector3(x + .55, EK + 1.75, z - .3), 1); }); },
  // When it is Shabbos nobody carries his korban home. The first group sits on Har Habayis, the second in the Cheil, and the third stands in the Azarah.
  wait(k, a) {
    const where = { hill: HILL, cheil: CHEIL, court: COURT }[a], sit = a !== 'court'; k.hour(a === 'hill' ? 10 : 10.9); const { x, z } = where, y = k.w.phys.floor(x, z, 1e5) ?? 0;
    for (let i = 0; i < 12; i++) { const px = x + (a === 'cheil' ? (i % 2 - .5) * 3 : (i % 4 - 1.5) * (sit ? 3 : 2.2)) + rnd(i) * .7, pz = z + (a === 'cheil' ? (Math.floor(i / 2) - 2.5) * 3 : (Math.floor(i / 4) - 1) * 3.6) + rnd(i + 5) * .7, f = k.man('man', 100 + i, px, pz, sit ? rnd(i + 8) * 6 : WEST + rnd(i) - .5, y); if (sit) f.g.userData.sit = .92; const p = pack(); p.rotation.set(0, i, 0); lay(k, p, px + Math.cos(i) * 1.2, y + .42, pz + Math.sin(i) * 1.2, i, .75); if (i % 3 === 0) k.every(6, () => gesture(f.g, 'talk'), rnd(i) * 5); }
    at(k, { hill: 'כת ראשונה', cheil: 'כת שניה', court: 'כת שלישית' }[a], x, y + 6.4, z, 1.2, GOLD);
  },
};
function knife() { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(.62, .02, .11), metal('#dfe3ea'), .2), mesh(new T.CylinderGeometry(.04, .04, .3, 8).rotateZ(PI / 2), std('#5a3820'), -.26)); return g; }
// Every picture that pesachim.js shows
export const paschas = ['hours/8.5-9.5', 'hours/7.5-8.5', 'hours/7.5-8.5+p', 'hours/6.5-7.5', 'hours/6.5-7.5+p', 'hours/noon', 'four/0-0', 'four/1-3', 'mind/p+s=no', 'mind/s+p=no', 'mind/xe+xm+ar+tm=no', 'mind/e+xe=ok', 'mind/m+xm=ok', 'mind/c+ar=ok', 'mind/tm+t=ok', 'stir/only', 'stir', 'chametz/pesach=חייב=14', 'chametz/tamid=חייב=14', 'chametz/xpesach=פטור=14', 'chametz/other=פטור=14', 'chametz/pesach=פטור=yt', 'chametz/xpesach=חייב=yt', 'chametz/other=חייב=yt', 'chametz/chatas=פטור=yt', 'groups/0', 'groups/1', 'groups/2', 'groups/3', 'fill', 'blow', 'flood', 'swap/1', 'swap/2', 'hallel/1', 'hallel/2', 'hallel/3', 'hallel/third', 'pointed', 'cup/fill', 'cup/throw', 'hooks', 'shoulder/stick', 'shoulder/hand', 'open', 'wait/hill', 'wait/cheil', 'wait/court'];
