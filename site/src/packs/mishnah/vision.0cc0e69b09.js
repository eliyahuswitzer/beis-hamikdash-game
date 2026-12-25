// Pictures for Yechezkel 40-47: Bayis Shlishi as he was shown it, with golden lines where it is measured, and the river that comes out of it. stage.js explains how a picture works.
// The building and its readings are those of src/packs/shlishi (Rashi, with Tzuras HaBayis). What is only a guess is said beside the line (`game`).
// The malach, the Shechinah and the keruvim are never drawn: there is a measuring rod, light, and palm trees.
import { T, std, metal, lathe, mesh, ease } from '../days/kit.js';
import { PROPS } from '../../engine/acts.js';
import { gesture } from '../../engine/actors.js';
import { bar, at, glow, ground } from './measure.js';
const PI = Math.PI, EAST = 0, NORTH = PI / 2, SOUTH = -PI / 2, WEST = PI, MID = 50, CX = -50, BLUE = '#8ad0ff', GOLDEN = '#ffd36a';
// The outside of the walls of Har Habayis in the east, the gate of the outer court, the wall between the Ulam and the Heichal, and a free place in the outer court for models.
const HAR = 1850, OUT = 112, FRONT = -116, MODEL = { x: 48, z: 118 }, RIVER = { x: 262, z: 60 };
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

export function vision(p) {
  const { OC, EY, EK, UL } = p.levels;
  Object.assign(p.spots, { 'vision-har': { x: HAR - 6, z: MID, y: 0 }, 'vision-gate': { x: OUT, z: MID, y: OC }, 'vision-in': { x: 98, z: MID, y: OC }, 'vision-outer': { x: 60, z: MID, y: OC }, 'vision-north': { x: CX, z: -22, y: EY }, 'vision-far': { x: CX, z: -100, y: OC }, 'vision-tables': { x: -84, z: 15, y: EK }, 'vision-chamber': { x: -31, z: 21, y: EK }, 'vision-inner': { x: 6, z: MID, y: EY }, 'vision-altar': { x: CX, z: MID, y: EK }, 'vision-ulam': { x: -100, z: MID, y: UL }, 'vision-door': { x: FRONT, z: MID, y: UL }, 'vision-heichal': { x: -142, z: MID, y: UL }, 'vision-dvir': { x: -163, z: MID, y: UL }, 'vision-holy': { x: -150, z: -55, y: OC }, 'vision-model': { ...MODEL, y: OC }, 'vision-corner': { x: -191, z: -100, y: OC }, 'vision-west': { x: -198, z: -20, y: OC } });
}
export function river(p) { p.spots['vision-river'] = { ...RIVER, y: 0 }; }

// ---- what is measured. Every row: from, to, the number, its size and its colour
const LINES = {
  wall: () => [[[HAR - 6.5, 0, 36], [HAR - 6.5, 6, 36], '6', 1.2], [[HAR - 6, 6.4, 39], [HAR, 6.4, 39], '6', 1.2, BLUE]],
  opening: ({ OC }) => [[[OUT + 1, OC + 2, 45], [OUT + 1, OC + 2, 55], '10', 1.6], [[OUT - 6, OC + 8, 55.6], [OUT, OC + 8, 55.6], '6', 1.4, BLUE]],
  cells: () => [[[123.6, 11, 62.5], [123.6, 11, 68.5], '6', 1.5], [[123.6, 11, 68.5], [123.6, 11, 73.5], '5', 1.5, BLUE], [[123.6, 11, 73.5], [123.6, 11, 79.5], '6', 1.5], [[123.6, 11, 79.5], [123.6, 11, 84.5], '5', 1.5, BLUE], [[123.6, 11, 84.5], [123.6, 11, 90.5], '6', 1.5]],
  porch: ({ OC }) => [[[98, OC + 9, 57.4], [106, OC + 9, 57.4], '8', 1.6], [[96, OC + 9, 57.4], [98, OC + 9, 57.4], '2', 1.2, BLUE], [[96, OC + 3, 43.5], [96, OC + 3, 56.5], '13', 1.6]],
  walls: ({ OC }) => [[[97.8, OC + 6, 56.5], [97.8, OC + 6, 62.5], '6', 1.4]],
  height: ({ OC }) => [[[94.6, OC, 59.5], [94.6, OC + 60, 59.5], '60', 6], [[108, OC, 64], [108, OC + 50, 64], '50', 6, BLUE]],
  outer: ({ OC }) => [[[6, OC + 3, 84], [106, OC + 3, 84], '100', 7], [[20, OC + 3, -6], [20, OC + 3, -106], '100', 7]],
  inner: ({ EK }) => [[[0, EK + 26, 4], [-100, EK + 26, 4], '100', 8], [[-4, EK + 26, 0], [-4, EK + 26, 100], '100', 8]],
  ulam: ({ UL }) => [[[-99.6, UL + 5, 43], [-99.6, UL + 5, 57], '14', 2], [[-99.6, UL + 5, 40], [-99.6, UL + 5, 43], '3', 1.4, BLUE], [[-99.6, UL + 5, 57], [-99.6, UL + 5, 60], '3', 1.4, BLUE]],
  room: ({ UL }) => [[[-110, UL + 1.2, 40.2], [-110, UL + 1.2, 59.8], '20', 1.4], [[-105, UL + 1.2, 56], [-116, UL + 1.2, 56], '11', 1.4, BLUE]],
  door: ({ UL }) => [[[FRONT + .5, UL + 5, 45], [FRONT + .5, UL + 5, 55], '10', 1.6], [[FRONT + .5, UL + 5, 40.2], [FRONT + .5, UL + 5, 45], '5', 1.4, BLUE], [[FRONT + .5, UL + 5, 55], [FRONT + .5, UL + 5, 59.8], '5', 1.4, BLUE]],
  heichal: ({ UL }) => [[[-122, UL + 2.4, MID], [-162, UL + 2.4, MID], '40', 2.4], [[-151, UL + 2.4, 40.4], [-151, UL + 2.4, 59.6], '20', 2.4, BLUE]],
  dvir: ({ UL }) => [[[-161.6, UL + 6.7, 46.5], [-161.6, UL + 6.7, 53.5], '7', 1.1], [[-161.6, UL, 45.4], [-161.6, UL + 6, 45.4], '6', 1.1, BLUE]],
  kodesh: ({ UL }) => [[[-164.4, UL + 1, MID], [-183.8, UL + 1, MID], '20', 1.8], [[-180, UL + 1, 40.4], [-180, UL + 1, 59.6], '20', 1.8, BLUE]],
  corner: ({ OC }) => [[[-211, OC + 9, -106], [-171, OC + 9, -106], '40', 3], [[-171, OC + 9, -106], [-171, OC + 9, -76], '30', 3, BLUE]],
};

// ---- things
const linen = std('#efe6cf', { roughness: 1 }), wood = std('#8a5a30');
function palm(h = 6.4) { // a palm tree of gold, flat against the wall
  const g = new T.Group(), m = metal(GOLDEN, .34); g.add(mesh(new T.CylinderGeometry(.16, .26, h, 10), m, 0, h / 2, 0)); for (let i = 0; i < 6; i++) g.add(mesh(new T.TorusGeometry(.23 - i * .012, .035, 6, 14).rotateX(PI / 2), m, 0, .5 + i * h / 7, 0));
  for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * PI * 1.35, leaf = mesh(new T.SphereGeometry(1, 12, 8), m, Math.sin(a) * 1.05, h + Math.cos(a) * .95, 0); leaf.scale.set(.2, 1.12, .07); leaf.rotation.z = -a; g.add(leaf); } for (const d of [-.22, .22]) g.add(mesh(new T.SphereGeometry(.17, 12, 8), m, d, h - .28, .06)); return g;
}
// A small door in the wall beside the gate of the Heichal, as wide as the wall leaves room for.
function small(k, z, how) {
  const { UL } = k.w.plan.levels, g = new T.Group(), gold = metal(GOLDEN, .34); g.position.set(FRONT + .14, UL, z); for (const d of [-1.25, 1.25]) g.add(mesh(new T.BoxGeometry(.3, 6.2, .3), gold, 0, 3.1, d)); g.add(mesh(new T.BoxGeometry(.3, .4, 2.8), gold, 0, 6.2, 0));
  if (how === 'open') g.add(mesh(new T.PlaneGeometry(2.2, 6).rotateY(PI / 2), new T.MeshBasicMaterial({ color: '#0d0905' }), .02, 3, 0)); const leaf = new T.Group(); leaf.position.set(.08, 0, -1.1); leaf.add(mesh(new T.BoxGeometry(.14, 5.9, 2.2), std('#7a4a26', { roughness: .6 }), 0, 3, 1.1)); for (const y of [1, 3, 5]) leaf.add(mesh(new T.BoxGeometry(.2, .26, 2.2), gold, 0, y, 1.1)); if (how === 'open') leaf.rotation.y = 1.9; else leaf.add(mesh(new T.BoxGeometry(.26, .34, 2.5), std('#4d2f1b'), .12, 3.9, 1.1)); g.add(leaf); return k.put(g);
}
// Water that runs along a way of points: [x, y, z, how wide].
const drops = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 128; c.height = 256; q.fillStyle = '#5b9aa4'; q.fillRect(0, 0, 128, 256); for (let i = 0; i < 150; i++) { q.strokeStyle = i % 3 ? 'rgba(214,238,240,.32)' : 'rgba(26,74,86,.35)'; q.lineWidth = 1 + rnd(i) * 2; const x = rnd(i + 7) * 128, y = rnd(i + 31) * 256, l = 14 + rnd(i + 3) * 44; for (const o of [0, -256]) { q.beginPath(); q.moveTo(x, y + o); q.quadraticCurveTo(x + 5, y + o + l / 2, x, y + o + l); q.stroke(); } } t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.userData = { keep: true }; return t; }; })();
function stream(k, way, speed = .35) {
  const pos = [], uv = [], ix = []; let s = 0; way.forEach(([x, y, z, w], i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; if (i) s += Math.hypot(x - way[i - 1][0], y - way[i - 1][1], z - way[i - 1][2]); pos.push(x + nx, y, z + nz, x - nx, y, z - nz); uv.push(0, s / 6, Math.max(.2, w / 4), s / 6); if (i) { const j = i * 2; ix.push(j - 2, j - 1, j, j, j - 1, j + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const map = drops().clone(); map.needsUpdate = true;
  const q = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: .16, metalness: .05, side: T.DoubleSide, transparent: true, opacity: .94 })); q.receiveShadow = true; k.each(t => { map.offset.y = -t * speed; }); return k.put(q);
}
// A tree beside the river, with fruit on it.
function tree(k, x, y, z, i, fruit) {
  const g = new T.Group(), h = 3.4 + rnd(i) * 1.6, green = std(['#4d7a35', '#5d8a3c', '#3f6d3a'][i % 3], { roughness: 1 }); g.add(mesh(new T.CylinderGeometry(.16, .3, h, 8), std('#6b4c30', { roughness: 1 }), 0, h / 2, 0)); for (let j = 0; j < 7; j++) { const a = j * 2.4 + i, r = j ? 1.15 : 0; g.add(mesh(new T.IcosahedronGeometry(1.05 + rnd(i * 7 + j) * .4, 1), green, Math.cos(a) * r, h + .5 + rnd(i + j * 3) * 1.1, Math.sin(a) * r)); }
  if (fruit) { const m = std(['#c8452c', '#e0a030', '#7b3b6b'][i % 3], { roughness: .55 }); for (let j = 0; j < 16; j++) { const a = j * 2.4, r = 1.7 + rnd(j + i) * .5; g.add(mesh(new T.SphereGeometry(.13, 10, 8), m, Math.cos(a) * r, h - .1 + rnd(j * 5 + i) * 1.7, Math.sin(a) * r)); } } g.position.set(x, y, z); return k.put(g);
}
// The river outside. Whoever stands in it is lower than the bank by as much as the water is deep.
function banks(k, how) {
  const { x, z } = RIVER, deep = { ankles: .28, knees: 1.05, hips: 1.95 }[how], wide = { ankles: 5, knees: 7, hips: 9, swim: 17 }[how] || 15, y = ground(k, x, z), Y = (a, b) => ground(k, a, b), way = []; k.hour(3); let top = y; for (let i = -14; i <= 14; i++) { const a = x + i * 4, b = z + Math.sin(i * .33) * 2.4; top = Math.max(Y(a, b), Y(a, b - wide / 2), Y(a, b + wide / 2)) + .08; way.push([a, top, b, wide + Math.sin(i * 1.7) * .7]); } stream(k, way, how === 'swim' ? .5 : .3);
  return { x, z, y, wide, deep, level: way[14][1], mid: (dx = 0) => z + Math.sin(dx / 4 * .33) * 2.4, Y };
}

export const VISION = {
  look(k, hour) { k.hour(hour ? +hour : 2.4); },
  amos(k, how) { k.hour(2.6); for (const [a, b, n, s, c] of LINES[how](k.w.plan.levels)) bar(k, a, b, n, s, c); },
  // The rod of six amos and the linen line, at the gate. Whoever holds them is not drawn.
  rod(k) { const { OC } = k.w.plan.levels, x = OUT + .55, z = 57.4; k.hour(1.6); const r = k.put(mesh(new T.CylinderGeometry(.075, .075, 6, 10), std('#b98a4a'))); r.position.set(x, OC + 2.96, z); r.rotation.z = -.12; for (let i = 0; i < 7; i++) { const q = k.put(mesh(new T.TorusGeometry(.09, .024, 6, 14).rotateX(PI / 2), std('#4a2f18'))), u = i - 3; q.position.set(x + Math.sin(.12) * u, OC + 2.96 + Math.cos(.12) * u, z); q.rotation.z = -.12; } for (let i = 0; i < 6; i++) k.put(mesh(new T.TorusGeometry(.62 - i * .05, .045, 8, 32).rotateX(PI / 2), linen, x + .5, OC + .06 + i * .075, z - 1.4)); },
  // Har Habayis from above, one amah for every two hundred and fifty, with the courts in it. The blue square is the size that it was in the days of Middos.
  mountain(k, how) {
    const { OC } = k.w.plan.levels, { x, z } = MODEL, y = OC + .3, s = 1 / 250, h = 6, stone = std('#d9cdb4', { roughness: 1 }), P = (a, b) => [x + (a - 344) * s, z + (b - 446) * s], box = (a0, a1, b0, b1, up, m, from = 0) => { const [p, q] = P((a0 + a1) / 2, (b0 + b1) / 2); k.put(mesh(new T.BoxGeometry((a1 - a0) * s, up, (b1 - b0) * s), m, p, y + from + up / 2, q)); }; k.hour(4); k.put(mesh(new T.BoxGeometry(13.4, .3, 13.4), std('#a9905c', { roughness: 1 }), x, y - .15, z));
    for (const d of [-1, 1]) { k.put(mesh(new T.BoxGeometry(.12, .24, h * 2 + .12), stone, x + d * h, y + .12, z)); k.put(mesh(new T.BoxGeometry(h * 2 + .12, .24, .12), stone, x, y + .12, z + d * h)); } box(-217, 112, -112, 212, .1, std('#efe6d2')); box(-106, 6, -6, 106, .1, std('#c9b88f'), .1); box(-200, -100, 15, 85, .5, std('#f4efe2'), .1); box(-66, -34, 34, 66, .12, std('#b7a27a'), .2);
    if (how === 'old') { const q = P(-311, -174); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) glow(k, x - h + i * 2 + .06, x - h + i * 2 + 1.94, z - h + j * 2 + .06, z - h + j * 2 + 1.94, y + .02, i === 2 && j === 2 ? '#2f6fe0' : '#ffc53d', i === 2 && j === 2 ? .7 : .22); return q; }
    const sides = { east: [[h + .5, -h], [h + .5, h]], north: [[-h, -h - .5], [h, -h - .5]], south: [[-h, h + .5], [h, h + .5]], west: [[-h - .5, -h], [-h - .5, h]] }; if (sides[how]) { const [a, b] = sides[how]; bar(k, [x + a[0], y + .3, z + a[1]], [x + b[0], y + .3, z + b[1]], '500', .8); }
  },
  // Four tables of hewn stone for the knives and the bowls, and the hooks.
  stone(k) { const { EK } = k.w.plan.levels; k.hour(2.6); for (let i = 0; i < 4; i++) { const x = -91 + i * 4.6, z = 15; k.put(mesh(new T.BoxGeometry(1.5, 1, 1.5), std('#d6ccb8', { roughness: .8 }), x, EK + .5, z)); if (i % 2) { const b = PROPS.bowl(); b.position.set(x, EK + 1.02, z); k.put(b); } else for (const d of [-.32, .1]) { k.put(mesh(new T.BoxGeometry(.72, .02, .12), metal('#dfe3ea'), x + .12, EK + 1.02, z + d)); k.put(mesh(new T.CylinderGeometry(.045, .045, .34, 8).rotateZ(PI / 2), wood, x - .4, EK + 1.04, z + d)); } } bar(k, [-91.75, EK + 1.5, 16.2], [-90.25, EK + 1.5, 16.2], '1½', .5); bar(k, [-92.1, EK, 16.2], [-92.1, EK + 1, 16.2], '1', .5, BLUE); },
  // Those who keep the charge of the Bayis before their chamber, and those of the Mizbeach.
  charge(k, who) { const { EK, EY } = k.w.plan.levels; k.hour(2); if (who === 'altar') { for (let i = 0; i < 4; i++) k.man('kohen', 30 + i, -12 + i * 2.6, 63 + (i % 2) * 1.5, NORTH, EY); return; } for (let i = 0; i < 6; i++) { const f = k.man('levi', 20 + i, -37 + i * 2.5, 24 + (i % 2) * 1.8, SOUTH, EK); if (i === 2) k.every(6, () => gesture(f.g, 'talk'), .6); } },
  // Palm trees carved on the wood, between the golden ribs. The keruvim beside them are not drawn.
  palms(k) { const { UL } = k.w.plan.levels; k.hour(3); for (let i = 0; i < 5; i++) for (const y of [1.6, 11, 21.6, 30.6]) for (const s of [-1, 1]) { const g = palm(6); g.position.set(-126 - i * 8, UL + y, MID - s * 9.72); g.rotation.y = s > 0 ? 0 : PI; k.put(g); } },
  // The chambers where the kohanim eat, and leave the clothes of the avodah.
  holy(k, how) { const { OC } = k.w.plan.levels; k.hour(5); const z = -58; if (how === 'eat') { for (let i = 0; i < 4; i++) { const f = k.man('kohen', 24 + i, -156 + i * 3.4, z - (i % 2), i < 2 ? EAST : WEST, OC); f.hold(i % 2 ? PROPS.breads() : PROPS.portion(), .72, 2, 0).act('carry'); } return; } for (let i = 0; i < 3; i++) k.man(i === 1 ? 'kohen' : 'man', 40 + i, -154 + i * 3.4, z, NORTH, OC); },
  // Light from the east, brighter and brighter. Nothing else is shown.
  light(k, how) {
    const sun = new T.DirectionalLight('#ffe2a6', 0), all = new T.AmbientLight('#ffe9c4', 0), to = new T.Object3D(); k.put(to); k.put(sun); k.put(all); sun.target = to; k.hour(how === 'full' ? .8 : 23.72);
    if (how === 'full') { to.position.set(-60, 10, MID); sun.position.set(-130, 40, MID); k.each(t => { const u = ease(t / 4); sun.intensity = 2.6 * u; all.intensity = 1.1 * u; }); const { UL } = k.w.plan.levels, m = new T.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), q = k.put(new T.Mesh(new T.PlaneGeometry(10, 20).rotateY(PI / 2), m)); q.position.set(FRONT - 2, UL + 10, MID); k.each(t => { m.opacity = .92 * ease(t / 4); }); return; }
    to.position.set(100, 0, MID); sun.position.set(900, 260, MID); k.each(t => { const u = ease(t / 7); sun.intensity = 3.4 * u; all.intensity = 1.3 * u; });
  },
  // The Mizbeach of the pasuk, a quarter of its size, seen from the south: 2, 4, and 4 with the horns.
  altar(k, how) {
    const { OC } = k.w.plan.levels, s = .26, g = new T.Group(), old = std('#e6dcc6', { roughness: 1 }), now = std('#ffd27a', { roughness: 1, emissive: '#6a4300', emissiveIntensity: .25 }), Y = OC + .35; g.position.set(MODEL.x, Y, MODEL.z); g.scale.setScalar(s); k.put(g); k.hour(4); g.add(mesh(new T.BoxGeometry(40, 1.3, 40), std('#6d4728'), 0, -.65, 0));
    const box = (m, h, a, b) => { const q = mesh(new T.BoxGeometry(h * 2, b - a, h * 2), m, 0, (a + b) / 2, 0); q.receiveShadow = true; g.add(q); }, P = (x, y, z) => [MODEL.x + x * s, Y + y * s, MODEL.z + z * s], b = (p, q, n, size = .55, c) => bar(k, P(...p), P(...q), n, size, c), L = ['yesod', 'sovev', 'top', 'fire', 'square', 'foot'], n = L.indexOf(how), whole = n < 0 || n > 2;
    box(n === 0 || n === 5 ? now : old, 16, 0, 2); if (whole || n >= 1) box(n === 1 ? now : old, 15, 2, 6); if (whole || n >= 2) box(n === 2 || n === 4 ? now : old, 14, 6, 9); if (whole || n >= 2) for (const x of [-13.5, 13.5]) for (const z of [-13.5, 13.5]) g.add(mesh(new T.BoxGeometry(1, 1, 1), n === 2 ? now : old, x, 9.5, z));
    if (how === 'yesod') { b([-17, 0, 16], [-17, 2, 16], '2'); b([15, 2.6, 16.6], [16, 2.6, 16.6], '1', .5, BLUE); } if (how === 'sovev') { b([-17, 2, 16], [-17, 6, 16], '4'); b([14, 6.6, 15.6], [15, 6.6, 15.6], '1', .5, BLUE); } if (how === 'top') b([-17, 6, 16], [-17, 10, 16], '4');
    if (how === 'fire') { g.add(mesh(new T.BoxGeometry(24, .1, 24), now, 0, 9.05, 0)); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b([0, 9.5, 0], [x * 12, 9.5, z * 12], '12'); } if (how === 'square') for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b([0, 9.5, 0], [x * 14, 9.5, z * 14], '14'); if (how === 'foot') b([15, 2.6, 16.6], [16, 2.6, 16.6], '1');
  },
  // The seven days in which the Mizbeach is begun.
  seven(k, how) {
    const { EK } = k.w.plan.levels, x = -24, z = 40; k.hour(2); if (how === 'blood') { const f = k.man('kohen', 21, -34.9, 66.9 - 1.3, WEST + .5, EK + 5 + 5 / 6); f.hold(PROPS.bowl(), .7, 1.98, 0).act('carry'); k.each(t => f.reach('R', new T.Vector3(-35.6, EK + 5.84 + 3.5 + .1 * Math.sin(t * 3), 64.6), .5 + .5 * Math.sin(t * .8))); return; }
    if (how === 'salt') { const f = k.man('kohen', 21, x, z - 2, SOUTH, EK), c = k.man('kohen', 14, x + 3.2, z + 1.8, NORTH + .6, EK); k.put(mesh(new T.BoxGeometry(2.6, .2, 1.6), std('#efe9dc'), x, EK + 1.6, z)); for (const d of [-1, 1]) k.put(mesh(new T.BoxGeometry(.3, 1.5, 1.2), std('#efe9dc'), x + d, EK + .75, z)); for (const d of [-.7, .5]) { const o = PROPS.portion(); o.position.set(x + d, EK + 1.86, z); k.put(o); } const grains = Array.from({ length: 22 }, (_, i) => k.put(mesh(new T.SphereGeometry(.03, 5, 4), std('#ffffff'), 0, -9, 0))); k.each(t => { f.reach('R', new T.Vector3(x + Math.sin(t * 2) * .6, EK + 3.1, z - .3), 1); grains.forEach((q, i) => { const u = (t * .9 + i / 22) % 1; q.position.set(x + Math.sin((t - u * .9) * 2) * .6 + (rnd(i) - .5) * .3, EK + 3 - u * 1.05, z - .2 + (rnd(i + 9) - .5) * .3); }); }); k.every(6, () => gesture(c.g, 'show'), 1); return; }
    const kinds = how === 'bull' ? ['bull'] : how === 'goat' ? ['goat'] : how === 'pair' ? ['bull', 'ram'] : ['goat', 'bull', 'ram']; kinds.forEach((q, i) => { const dz = (i - (kinds.length - 1) / 2) * 5; k.beast(q, x, EK, z + dz, WEST, i + 1); k.man('kohen', 20 + i * 3, x - 1, z + dz + 1.9, WEST, EK); });
    if (how === 'all') k.man('gadol', 0, x + 5, z, WEST, EK);
  },
  // The small door in the south that is closed, the one in the north, and the nasi.
  door(k, how) {
    const { UL } = k.w.plan.levels; k.hour(3); small(k, MID + 7.7, how === 'nasi' ? 'open' : 'shut'); small(k, MID - 7.7, 'shut');
    if (how === 'nasi') { const x = FRONT + 2.4, z = MID + 7.4; k.man('man', 27, x + 1.6, z - .2, WEST, UL); k.put(mesh(new T.CylinderGeometry(.9, .9, .1, 24), wood, x, UL + 1.6, z)); k.put(mesh(new T.CylinderGeometry(.1, .16, 1.6, 10), wood, x, UL + .8, z)); const a = PROPS.portion(), c = PROPS.cup(); a.scale.setScalar(.6); a.position.set(x - .1, UL + 1.78, z - .3); c.position.set(x + .3, UL + 1.65, z + .4); k.put(a); k.put(c); }
  },
  // The kohanim in linen, and in their own clothes when they go out to the people.
  linen(k, how) { const { UL, OC } = k.w.plan.levels; k.hour(2.4); if (how === 'in') { const g = k.man('gadol', 0, -109, MID, WEST, UL); g.g.userData.wear?.(['kesones', 'avnet', 'mitznefes', 'lavan']); return; } if (how === 'table') { const f = k.man('kohen', 21, -145, 48.2, NORTH, UL); f.hold(PROPS.breads(), .7, 1.98, 0).act('carry'); return; } if (how === 'serve') { for (let i = 0; i < 3; i++) k.man('kohen', 20 + i * 4, -28, 44 + i * 3, WEST, k.w.plan.levels.EK).hold(i === 1 ? PROPS.bowl() : PROPS.portion(), .7, 1.98, 0).act('carry'); return; } for (let i = 0; i < 5; i++) k.man('man', 60 + i, -58 + i * 3.4, -70, NORTH + (i - 2) * .1, OC); const a = k.man('man', 12, -52, -63, SOUTH + .2, OC); k.every(6, () => gesture(a.g, 'talk'), .6); },
  // The inner gate in the east on Shabbos and Rosh Chodesh: the people bow before it.
  gate(k, how) { const { OC, EY, EK } = k.w.plan.levels; k.hour(2.4); if (how === 'nasi') { const f = k.man('man', 27, 14, MID, WEST, EY); k.each(() => { f.turn = WEST; }); for (const d of [-3, 3]) k.man('kohen', 20 + d, -24, MID + d, WEST, EK).hold(PROPS.portion(), .7, 1.98, 0).act('carry'); return; } for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) k.man('man', 60 + r * 7 + i, 38 + r * 3.4, MID - 9 + i * 3 + (r % 2), WEST, OC).act('bow', .85); },
  // On a moed: in by one gate, and out by the one across from it.
  moed(k, how) {
    const { OC } = k.w.plan.levels; k.hour(2.8); const lane = (n, x0, z0, dir, len) => { for (let i = 0; i < n; i++) { const f = k.man(i === 4 && how === 'nasi' ? 'man' : 'man', (how === 'nasi' && i === 4 ? 27 : 100) + i + (dir > 0 ? 0 : 40), x0, z0, dir > 0 ? SOUTH : NORTH, OC), x = x0 + (i % 3 - 1) * 1.9, lag = i * 1.9; k.each((t, dt) => { const u = ((t * 2.6 + lag) % len) / len; f.g.position.set(x, OC, z0 + dir * u * len); f.stride = .6; f.g.userData.walk += dt * 4; }); } };
    if (how === 'south') { lane(14, CX, 214, -1, 26); return; } lane(16, CX, -94, 1, 30);
  },
  // The cooking places in the corners of the outer court.
  cook(k) {
    const { OC } = k.w.plan.levels, pot = () => lathe([[0, 0], [.55, 0], [.85, .35], [.86, .8], [.7, 1.05], [.78, 1.12], [.66, 1.08], [.74, .8], [.72, .38], [0, .1]], metal('#b06a3a', .5)); k.hour(6); for (let i = 0; i < 5; i++) { const x = -203.8 + i * 6.4, p = pot(); p.position.set(x, OC + 1.6, -104); k.put(p); const f = k.put(mesh(new T.ConeGeometry(.42, .8, 9), new T.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false }), x, OC + .6, -102.86)), s = Array.from({ length: 5 }, () => { const q = k.put(new T.Mesh(new T.SphereGeometry(.34, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .2, depthWrite: false }))); return q; }); k.each(t => { f.scale.set(1 + .1 * Math.sin(t * 9 + i), 1 + .22 * Math.sin(t * 13 + i * 2), 1); s.forEach((q, j) => { const u = (t * .3 + j / 5 + i * .13) % 1; q.position.set(x + Math.sin(u * 5 + j) * .2, OC + 2.8 + u * 3, -104); q.scale.setScalar(.5 + u * 1.3); q.material.opacity = .2 * (1 - u); }); }); }
    [[-200, 20], [-190.6, 24], [-181, 28]].forEach(([x, i], j) => { const f = k.man('kohen', i, x, -100.6, NORTH, OC); if (j === 1) { const o = k.put(mesh(new T.CylinderGeometry(.05, .05, 2.4, 8), wood)); k.each(t => { const a = t * 1.8, top = new T.Vector3(x + Math.cos(a) * .25, OC + 3.5, -103.1), low = new T.Vector3(x + Math.cos(a) * .4, OC + 2.2, -104 + Math.sin(a) * .3), d = top.clone().sub(low).normalize(); o.position.copy(low).addScaledVector(d, 1.2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); f.reach('R', low.clone().addScaledVector(d, 1.9), 1); }); } else k.every(6, () => gesture(f.g, j ? 'show' : 'think'), j); });
  },
  // The water: from under the threshold, on the right side, past the south of the Mizbeach, and out by the eastern gates.
  water(k, how) {
    const { UL, EK, EY, OC } = k.w.plan.levels, y = .07; k.hour(2.6); if (how === 'out') { stream(k, [[84, OC + y, 53, 1.5], [96, OC + y, 53.2, 1.6], [104, OC + y, 53.4, 1.6], [112, OC + y, 53.6, 1.7], [112.4, OC, 53.7, 1.7], [115.6, .1, 54, 1.8], [118, y, 54.6, 2], [130, y, 56, 2.4], [150, y, 57, 3], [190, y, 57, 4], [240, y, 56, 5]]); return; }
    stream(k, [[-116, UL + y, 50.6, .1], [-108, UL + y, 51.6, .16], [-100.2, UL + y, 53.6, .28], [-94, EK + y, 56, .4], [-90, EK + y, 60, .45], [-84, EK + y, 72, .5], [-78, EK + y, 88, .6], [-70, EK + y, 97, .7], [-58, EK + y, 98.2, .8], [-40, EK + y, 98, .9], [-24, EK + y, 90, 1], [-20.6, EK + y, 80, 1], [-16.4, EY + y, 72, 1.1], [-8, EY + y, 60, 1.2], [-1, EY + y, 54, 1.3], [6, EY + y, 53, 1.3], [27, EY + y, 53, 1.4], [31, OC + y, 53, 1.4], [60, OC + y, 53, 1.5]]);
  },
  // Outside, a thousand amos and a thousand more.
  river(k, how) {
    const r = banks(k, how), { x, z, level, Y } = r; if (r.deep) { const f = k.man('man', 33, x, r.mid(), EAST, level - r.deep); k.each((t, dt) => { const u = (t % 16) / 16 * 14 - 7; f.g.position.set(x + u, level - r.deep, r.mid(u)); f.stride = .35; f.g.userData.walk += dt * 2.4; }); return; }
    if (how === 'swim') { const a = k.man('man', 33, x - 2, z - 11.5, SOUTH, Y(x - 2, z - 11.5)); k.every(7, () => gesture(a.g, 'think'), .5); return; }
    for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) { const a = x + i * 6 + rnd(i + 20) * 3, b = r.mid(i * 6) + s * (r.wide / 2 + 3.2 + rnd(i * 3 + s + 50) * 3.4); if (s < 0 && (how === 'salt' || how === 'fish' && Math.abs(i) < 3)) continue; tree(k, a, Y(a, b) - .1, b, i + 30 + s, how === 'fruit'); }
    if (how === 'trees') { const a = k.man('man', 33, x - 3, z - 9.4, EAST - .4, Y(x - 3, z - 9.4)); k.every(8, () => gesture(a.g, 'show'), .8); }
    if (how === 'fruit') { const a = k.man('man', 44, x + 2, z - 9.2, NORTH, Y(x + 2, z - 9.2)); a.hold(PROPS.basket(), .7, 1.98, 0).act('carry'); }
    if (how === 'fish') {
      const net = (nx, nz) => { const w = 5, h = 2.6, m = new T.LineBasicMaterial({ color: '#cdbb94' }), pts = [], g0 = Y(nx, nz); for (let i = 0; i <= 14; i++) pts.push(nx - w / 2 + i * w / 14, g0 + .3, nz, nx - w / 2 + i * w / 14, g0 + h, nz - .5); for (let j = 0; j <= 8; j++) pts.push(nx - w / 2, g0 + .3 + j * (h - .3) / 8, nz - .5 * j / 8, nx + w / 2, g0 + .3 + j * (h - .3) / 8, nz - .5 * j / 8); const l = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)), m); k.put(l); for (const d of [-w / 2, w / 2]) k.put(mesh(new T.CylinderGeometry(.06, .08, h + .4, 7), wood, nx + d, g0 + h / 2, nz - .2)); };
      net(x - 7, z - 11); net(x + 6, z - 11.4); [[-7, 33], [.4, 41], [6.4, 52]].forEach(([d, i], j) => { const f = k.man('worker', i, x + d, z - 9.3, j === 1 ? SOUTH : NORTH, Y(x + d, z - 9.3)); k.every(6, () => gesture(f.g, j === 1 ? 'show' : 'think'), j); });
      for (let i = 0; i < 9; i++) { const q = k.put(mesh(new T.SphereGeometry(.3, 14, 10), metal('#c9d3d8', .35))); q.scale.set(1.5, .55, .4); const tail = mesh(new T.ConeGeometry(.3, .4, 4).rotateZ(-PI / 2), metal('#aab8bf', .4), -.34, 0, 0); q.add(tail); k.each(t => { const u = (t * .5 + i * .37) % 2.2, a = Math.min(1, u); q.visible = u < 1; const bx = x - 11 + i * 2.8, bz = z - 4 + (i * 2.7) % 9; q.position.set(bx + a * 2, level - .3 + Math.sin(a * PI) * 1.7, bz); q.rotation.z = Math.cos(a * PI) * .9; }); }
    }
    if (how === 'salt') { for (let i = 0; i < 40; i++) { const a = x - 16 + rnd(i) * 32, b = z - 9 - rnd(i + 60) * 6; const q = k.put(mesh(new T.IcosahedronGeometry(.3 + rnd(i + 5) * .5, 0), std('#f4f1ea', { roughness: .7 }), a, Y(a, b), b)); q.scale.y = .5; } }
  },
};
export const visions = [...['2.4', '5', '1.2', '23.72'].map(h => `look/${h}`), ...Object.keys(LINES).map(l => `amos/${l}`), 'rod', ...['plain', 'east', 'north', 'south', 'west', 'old'].map(m => `mountain/${m}`), 'stone', 'charge/bayis', 'charge/altar', 'palms', 'holy/eat', 'holy/leave', 'light/come', 'light/full', 'altar/all', 'altar/yesod', 'altar/sovev', 'altar/top', 'altar/fire', 'altar/square', 'altar/foot', 'seven/bull', 'seven/blood', 'seven/goat', 'seven/pair', 'seven/salt', 'seven/all', 'door/shut', 'door/nasi', 'linen/serve', 'linen/table', 'linen/in', 'linen/out', 'gate/nasi', 'gate/people', 'moed/north', 'moed/south', 'moed/nasi', 'cook', 'water/in', 'water/out', 'doors/fold'];
export const rivers = ['ankles', 'knees', 'hips', 'swim', 'trees', 'fish', 'salt', 'fruit'].map(r => `river/${r}`);
