// Pictures for Middos: golden lines that measure the building, and models of what can't be seen from outside. The models stand in the Azarah, and are cut open where the mishnah looks in. stage.js explains how a picture works.
// Every number stands in the mishnah of its line. What a model leaves open or guesses is said beside the line (`game`).
import { T, std, metal, mesh, ease } from '../days/kit.js';
import { PROPS } from '../../engine/acts.js';
import { gesture } from '../../engine/actors.js';
const PI = Math.PI, EAST = 0, NORTH = PI / 2, SOUTH = -PI / 2, WEST = PI, MID = 67.5, GOLD = '#ffc53d', BLUE = '#2f6fe0';
export const MODEL = { x: -19, z: 38 }, QUARRY = { x: 262, z: 168 }, ROAD = { x: -25, z: 300 }, MOUNT = { x: 520, z: MID };
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

export function measure(p) {
  const { EK, EN, UL, EY } = p.levels;
  Object.assign(p.spots, { 'measure-model': { ...MODEL, y: EK }, 'measure-road': { ...ROAD, y: 0 }, 'measure-post': { x: -82, z: 146, y: 0 }, 'measure-ulam': { x: -86.5, z: MID, y: UL }, 'measure-north': { x: -50, z: 20, y: EK }, 'measure-nashim': { x: 72, z: MID, y: EN }, 'measure-se': { x: 120, z: 115, y: EN }, 'measure-nw': { x: 25, z: 20, y: EN }, 'measure-ne': { x: 120, z: 20, y: EN }, 'measure-sw': { x: 25, z: 115, y: EN }, 'measure-yisrael': { x: -5, z: 100, y: EY }, 'measure-altar': { x: -38, z: 76.5, y: EK }, 'measure-steps': { x: -66, z: MID, y: EK }, 'measure-wall': { x: -20.4, z: 72, y: EK } });
}

// ---- lines and signs, drawn over everything else
const over = (color, o = {}) => new T.MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false, ...o });
export function sign(text, size = 1, color = '#1c3f8f') {
  const c = document.createElement('canvas'), q = c.getContext('2d'), font = '800 64px Assistant, "Frank Ruhl Libre", sans-serif'; q.font = font; const w = Math.ceil(q.measureText(text).width) + 56; c.width = Math.max(96, w); c.height = 96; q.font = font; q.fillStyle = color; q.beginPath(); q.roundRect(3, 3, c.width - 6, 90, 44); q.fill(); q.lineWidth = 5; q.strokeStyle = '#fff'; q.stroke(); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, c.width / 2, 51);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })); s.scale.set(size * c.width / 96, size, 1); s.renderOrder = 12; return s;
}
export function bar(k, a, b, text, size = 1, color = GOLD) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(), g = new T.Group(), m = over(color), r = size * .07, q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()), put = (o, u) => { o.position.lerpVectors(A, B, u); o.quaternion.copy(q); o.renderOrder = 11; g.add(o); return o; };
  put(new T.Mesh(new T.CylinderGeometry(r, r, l, 8), m), .5); for (const u of [0, 1]) put(new T.Mesh(new T.CylinderGeometry(r * 4.4, r * 4.4, r * 1.6, 16), m), u); if (text) { const s = sign(text, size); s.position.lerpVectors(A, B, .5); g.add(s); } return k.put(g);
}
export const at = (k, text, x, y, z, size, color) => { const s = sign(text, size, color); s.position.set(x, y, z); return k.put(s); };
export const glow = (k, x0, x1, z0, z1, y, color = GOLD, a = .45) => { const q = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2), new T.MeshBasicMaterial({ color, transparent: true, opacity: a, depthWrite: false, toneMapped: false })); q.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); return k.put(q); };

// ---- what is measured in the building itself. Every row: from, to, the number, and its size. A sign has a place and its words, taken from the mishnah.
const LINES = {
  har: ({ EK }) => ({ bars: [[[-287, 40, 385], [213, 40, 385], '500', 44], [[213, 40, -115], [213, 40, 385], '500', 44]] }),
  sides: ({ EK }) => ({ bars: [[[-60, 46, 140], [-60, 46, 385], '1', 38], [[5, 46, MID], [213, 46, MID], '2', 38], [[-120, 46, -5], [-120, 46, -115], '3', 38], [[-192, 46, MID], [-287, 46, MID], '4', 38]] }),
  soreg: () => ({ bars: [[[165, 0, 84], [165, 1.67, 84], '10', .7]] }),
  cheil: () => ({ bars: [[[161, .3, 80], [151, .3, 80], '10', 1.5]] }),
  twelve: ({ EN }) => ({ bars: [[[151.5, 0, 80], [151.5, EN, 80], '12 × ½', 1.1], [[151.5, EN + .3, 80], [145.5, EN + .3, 80], '12 × ½', 1.1]] }),
  gate: ({ EY }) => ({ bars: [[[5.6, EY + .4, MID - 5], [5.6, EY + .4, MID + 5], '10', 2.4], [[5.6, EY, MID + 6.4], [5.6, EY + 20, MID + 6.4], '20', 2.4]] }),
  nashim: ({ EN }) => ({ bars: [[[5, EN + 6, MID], [140, EN + 6, MID], '135', 12], [[72, EN + 6, 0], [72, EN + 6, 135], '135', 12]] }),
  corners: ({ EN }) => ({ bars: [[5, 45, 0], [100, 140, 0], [5, 45, 95], [100, 140, 95]].flatMap(([a, b, z]) => [[[a, EN + 17, z + 20], [b, EN + 17, z + 20], '40', 9], [[(a + b) / 2, EN + 17, z], [(a + b) / 2, EN + 17, z + 40], '', 9]]) }),
  court: ({ EK }) => ({ bars: [[[0, EK + 32, 10], [-187, EK + 32, 10], '187', 15], [[-5, EK + 32, 0], [-5, EK + 32, 135], '135', 15]] }),
  yisrael: ({ EY }) => ({ bars: [[[-5.5, EY + 4, 0], [-5.5, EY + 4, 135], '135', 7], [[0, EY + 4, 100], [-11, EY + 4, 100], '11', 5]] }),
  kohanim: ({ EK }) => ({ bars: [[[-16.5, EK + 4, 0], [-16.5, EK + 4, 135], '135', 7], [[-11, EK + 4, 100], [-22, EK + 4, 100], '11', 5]] }),
  ramp: ({ EK, AZ }) => ({ bars: [[[-29.4, EK + .4, AZ + 62], [-29.4, EK + .4, AZ + 30], '32', 2.4], [[-46, EK + .5, AZ + 62.6], [-30, EK + .5, AZ + 62.6], '16', 2.4]] }),
  between: ({ EK }) => ({ bars: [[[-54, EK + 1.4, 92], [-76, EK + 1.4, 92], '22', 2.6]] }),
  ulam: ({ UL }) => ({ bars: [[[-75, UL + 1, MID - 10], [-75, UL + 1, MID + 10], '20', 4], [[-75, UL, MID + 12.6], [-75, UL + 40, MID + 12.6], '40', 4]] }),
  beams: ({ UL }) => ({ bars: [0, 1, 2, 3, 4].map(i => [[-74, UL + 40.5 + i * 1.5, MID - 11 - i], [-74, UL + 40.5 + i * 1.5, MID + 11 + i], String(22 + i * 2), 1.2]) }),
  heichal: ({ UL }) => ({ bars: [[[-91, UL + .6, MID - 5], [-91, UL + .6, MID + 5], '10', 1.5], [[-91, UL, MID + 5.6], [-91, UL + 20, MID + 5.6], '20', 1.5]] }),
  whole: ({ EK }) => ({ bars: [[[-74, EK, 126], [-74, EK + 100, 126], '100', 13], [[-74, EK + 104, 17.5], [-74, EK + 104, 117.5], '100', 13], [[-76, EK + 104, 122], [-176, EK + 104, 122], '100', 13]] }),
  length: ({ EK }) => ({ bars: [[0, -11, '11'], [-11, -22, '11'], [-22, -54, '32'], [-54, -76, '22'], [-76, -176, '100'], [-176, -187, '11']].map(([a, b, t], i) => [[a, EK + 30, 128 + (i % 2) * 5], [b, EK + 30, 128 + (i % 2) * 5], t, 9, i % 2 ? '#8ad0ff' : GOLD]) }),
  width: ({ EK, AZ }) => ({ bars: [[AZ + 62, AZ, '62'], [AZ, AZ - 8, '8'], [AZ - 8, AZ - 32, '24'], [AZ - 32, AZ - 36, '4'], [AZ - 36, AZ - 40, '4'], [8, 0, '8']].map(([a, b, t], i) => [[-24, EK + 12, a], [-24, EK + 12, b], t, i === 3 || i === 4 ? 3.4 : 5, i % 2 ? '#8ad0ff' : GOLD]) }),
  rest: ({ EK, AZ }) => ({ bars: [[[-24, EK + 12, AZ + 62], [-24, EK + 12, 135], '12½', 5], [[-24, EK + 12, AZ - 40], [-24, EK + 12, 8], '12½', 5, '#8ad0ff']] }),
  // names, as the mishnah writes them
  harGates: () => ({ signs: [['חולדה', 10, 34, 385, 32], ['חולדה', -60, 34, 385, 32], ['קיפונוס', -287, 50, MID, 32], ['טדי', -60, 50, -115, 32], ['שער המזרחי', 213, 34, MID, 32]] }),
  south: () => ({ signs: [['שער הדלק', -150, 48, 138, 9], ['שער הבכורות', -95, 48, 138, 9], ['שער המים', -38, 48, 138, 9]] }),
  north: () => ({ signs: [['שער הנצוץ', -38, 48, -3, 9], ['שער הקרבן', -75, 48, -3, 9], ['בית המוקד', -162, 48, -20, 9]] }),
  east: ({ EY }) => ({ signs: [['שער נקנור', 5, EY + 24, MID, 3.4], ['פנחס המלביש', 5.6, EY + 11.4, MID - 15.3, 1.7], ['עושי חביתין', 5.6, EY + 11.4, MID + 15.3, 1.7]] }),
  chambers: ({ EN }) => ({ signs: [['נזירים', 120, EN + 20, 115, 8], ['העצים', 120, EN + 20, 20, 8], ['מצורעים', 25, EN + 20, 20, 8], ['בית שמניה', 25, EN + 20, 115, 8]] }),
  south4: () => ({ signs: [['שער העליון', -165, 50, 138, 9], ['שער הדלק', -120, 50, 138, 9], ['שער הבכורות', -75, 50, 138, 9], ['שער המים', -30, 50, 138, 9]] }),
  north4: () => ({ signs: [['שער יכניה', -165, 50, -3, 9], ['שער הקרבן', -120, 50, -3, 9], ['שער הנשים', -75, 50, -3, 9], ['שער השיר', -30, 50, -3, 9]] }),
  // the sixteen and more places of the guards, in the order of the mishnah
  rooms: ({ EK }) => ({ signs: [['1', -56.6, EK + 22, 146, 24], ['2', -38, EK + 22, -3, 24], ['3', -162, EK + 22, -20, 24]] }),
};
const POSTS = { // the Leviim. Where the two chambers were isn't stated
  har: [[10, 379], [-60, 379], [-281, MID], [-60, -109], [207, MID]], harCorners: [[207, 379], [207, -109], [-281, 379], [-281, -109]], gates: [[12, MID], [-38, 150], [-95, 150], [-150, 150], [-75, -20]], corners: [[8, -12], [8, 147], [-196, -12], [-196, 147]], chambers: [[-120, -12], [-120, 150]], behind: [[-198, MID]],
};
function posts(k, how) {
  k.hour(how === 'kohanim' ? 21.5 : 21.5); const names = Object.keys(POSTS), upto = how === 'all' ? names : [how]; let n = 0; if (how === 'kohanim') { lines(k, 'rooms', 21.5); return; }
  for (const id of names) for (const [x, z] of POSTS[id]) { n++; if (!upto.includes(id)) continue; const y = 26, lamp = new T.Mesh(new T.CylinderGeometry(5, 9, 24, 20, 1, true), over('#ffb347', { opacity: .4, side: T.DoubleSide })); lamp.position.set(x, 10, z); k.put(lamp); at(k, String(n), x, y, z, 27); }
}
function lines(k, name, hour = 4) { k.hour(hour); const { bars = [], signs = [] } = LINES[name](k.w.plan.levels); for (const b of bars) bar(k, ...b); for (const s of signs) at(k, ...s); }

// ---- the model of the Heichal, in amos: x goes from the front (0) to the back (100), z from the north (0) to the south (100), y up. Six walls in the north and in the south, one inside the other, and four in the west, with the cells between them (Rambam, Beis Habechirah 4:4-5 and 4:10, and the Bartenura on 4:3).
const NW = [15, 20, 23, 28, 34, 38.7], WW = [100, 95, 89, 84.3], t = 1.3, S = .09, FLOORS = [6, 19.3, 32.6, 46];
function boxes() {
  const l = [], b = (m, x0, x1, y0, y1, z0, z1) => l.push([m, x0, x1, y0, y1, z0, z1]), both = (m, x0, x1, y0, y1, z0, z1) => { b(m, x0, x1, y0, y1, z0, z1); b(m, x0, x1, y0, y1, 100 - z1, 100 - z0); };
  b('base', 0, 16, 0, 6, 0, 100); b('base', 16, 100, 0, 6, 15, 85); // the closed foundation
  both('stone', 0, 5, 6, 96, 0, 40); b('stone', 0, 5, 46, 96, 40, 60); both('stone', 5, 16, 6, 96, 0, 5); both('stone', 16, 22, 6, 96, 15, 45); both('stone', 14.8, 16, 6, 96, 5, 15); b('stone', 16, 22, 26, 96, 45, 55); b('stone', 5, 16, 94, 96, 5, 95); // the Ulam and the wall of the Heichal with its gate
  const end = [0, 0, 1, 1, 2, 3]; NW.forEach((z, i) => { both(i === 5 ? 'wall' : 'stone', 22, WW[end[i]] - (i === 1 || i === 3 ? t : 0), 6, i === 5 ? 46 : 46, z, z + t); }); WW.forEach((x, j) => { const z = NW[[0, 2, 4, 5][j]]; b(j === 3 ? 'wall' : 'stone', x - (j === 3 ? 1.3 : t), x, 6, j === 1 ? 32.6 : 46, z, 100 - z); });
  for (const y of FLOORS.slice(1)) { both('floor', 22, 98.7, y - .7, y, 15 + t, 38.7); b('floor', 84.3, 98.7, y - .7, y, 38.7, 61.3); }
  for (const y of [46, 91]) { b('gold', 22, 84, y, y + 1, 38.7, 61.3); for (let x = 23; x < 84; x += 5) b('cedar', x, x + 1.2, y + 1, y + 3, 38.7, 61.3); b('cedar', 22, 84, y + 3, y + 4, 38.7, 61.3); b('lime', 22, 84, y + 4, y + 5, 38.7, 61.3); }
  b('wall', 22, 84, 51, 91, 38.7, 40); b('wall', 30, 84, 51, 91, 60, 61.3); b('wall', 22, 25, 51, 91, 60, 61.3); b('wall', 25, 30, 61, 91, 60, 61.3); b('wall', 82.7, 84, 51, 91, 40, 60); // the upper room, with its door to the south
  for (const [m, y0, y1, w] of [['stone', 96, 99, 1.2], ['iron', 99, 100, .3]]) { both(m, 22, 84, y0, y1, 38.7, 38.7 + w); b(m, 84 - w, 84, y0, y1, 38.7, 61.3); both(m, 0, 16, y0, y1, 0, w); b(m, 0, w, y0, y1, 0, 100); both(m, 16 - w, 16, y0, y1, 0, 15); both(m, 16, 22, y0, y1, 15, 15 + w); both(m, 22 - w, 22, y0, y1, 15, 38.7); }
  both('gold', 22, 83, 6, 46, 40, 40.15); b('blue', 62, 62.15, 6, 46, 40, 60); b('blue', 62.85, 63, 6, 46, 40, 60); b('gold', 82.85, 83, 6, 46, 40, 60);
  return l;
}
const PAINT = () => ({ base: std('#8c8272'), stone: std('#d9cdb4'), wall: std('#f1e6cc'), floor: std('#a9805a'), gold: std('#e0a93a', { metalness: .35, roughness: .45 }), cedar: std('#7a4a26'), lime: std('#efeadd'), iron: metal('#6c7078', .4), blue: std('#3a3f9e') });
const W = (k, x, y, z) => [MODEL.x + (50 - x) * S, k.w.plan.levels.EK + .5 + y * S, MODEL.z + (z - 50) * S];
function model(k, { x0 = 0, x1 = 100, y1 = 100, z0 = 0, z1 = 100 } = {}) {
  const g = new T.Group(), paint = PAINT(); k.hour(4);
  for (const [m, a, A, b, B, c, C] of boxes()) { const X0 = Math.max(a, x0), X1 = Math.min(A, x1), Y1 = Math.min(B, y1), Z0 = Math.max(c, z0), Z1 = Math.min(C, z1); if (X1 - X0 < .01 || Y1 - b < .01 || Z1 - Z0 < .01) continue; const p = W(k, (X0 + X1) / 2, (b + Y1) / 2, (Z0 + Z1) / 2), q = mesh(new T.BoxGeometry((X1 - X0) * S, (Y1 - b) * S, (Z1 - Z0) * S), paint[m], ...p); q.receiveShadow = true; g.add(q); }
  const { EK } = k.w.plan.levels; g.add(mesh(new T.BoxGeometry(10.4, .5, 10.4), std('#6d4728'), MODEL.x, EK + .25, MODEL.z)); return k.put(g);
}
const mbar = (k, a, b, text, size = .5, color) => bar(k, W(k, ...a), W(k, ...b), text, size, color);
const cell = (k, x, y, z, w, h, d, n) => { const q = new T.Mesh(new T.BoxGeometry(w * S, h * S, d * S), new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .5, depthWrite: false })); q.position.set(...W(k, x, y, z)); k.put(q); if (n) at(k, String(n), ...W(k, x, y, z), .42); };
const GAPS = NW.slice(0, 5).map((z, i) => [z + t, NW[i + 1]]);
const HEICHAL = {
  whole(k) { model(k); mbar(k, [-3, 0, 104], [-3, 100, 104], '100', .8); mbar(k, [-3, 103, 0], [-3, 103, 100], '100', .8); mbar(k, [0, 103, 104], [100, 103, 104], '100', .8); },
  // cut through from the north to the south, seen from the east
  north(k) { model(k, { x0: 44 }); let n = 0; for (const y of FLOORS.slice(0, 3)) for (const [a, b] of GAPS) cell(k, 50, y + 6, (a + b) / 2, 12, 12, b - a - .2, ++n); },
  south(k) { model(k, { x0: 44 }); let n = 0; for (const y of FLOORS.slice(0, 3)) for (const [a, b] of GAPS) cell(k, 50, y + 6, 100 - (a + b) / 2, 12, 12, b - a - .2, ++n); },
  // cut through from the front to the back, seen from the south
  west(k) { model(k, { z1: 50 }); let n = 0; const rows = [[84.3, 87.7], [89, 93.7], [95, 98.7]]; for (const y of FLOORS.slice(0, 2)) for (const [a, b] of rows) cell(k, (a + b) / 2, y + 6, 46, b - a, 12, 8, ++n); for (const [a, b] of [rows[0], [89, 98.7]]) cell(k, (a + b) / 2, 38.6, 46, b - a, 12, 8, ++n); },
  // the three openings of one cell, and the five of the one in the northeast
  three(k) { model(k, { x0: 44 }); cell(k, 50, 25.3, 25.5, 12, 12, 4.8); [[25.5, 22.2, 22.9], [25.5, 22.2, 28.3], [25.5, 31.2, 25.5]].forEach(([, y, z], i) => at(k, String(i + 1), ...W(k, 43, y, z), .5)); },
  five(k) { model(k, { x0: 26, y1: 60 }); cell(k, 32, 25.3, 21.6, 12, 12, 2.6); [[38, 25.3, 21.6], [32, 31.6, 21.6], [32, 19, 21.6], [25.8, 25.3, 21.6], [32, 25.3, 24]].forEach(([x, y, z], i) => at(k, String(i + 1), ...W(k, x, y, z), .5)); },
  height(k, how) {
    model(k, { z1: 50 }); const low = [[0, 6, '6'], [6, 46, '40'], [46, 47, '1'], [47, 49, '2'], [49, 50, '1'], [50, 51, '1']], up = [[51, 91, '40'], [91, 92, '1'], [92, 94, '2'], [94, 95, '1'], [95, 96, '1'], [96, 99, '3'], [99, 100, '1']]; (how === 'up' ? up : low).forEach(([a, b, n], i) => { const x = 40, thin = b - a < 5; mbar(k, [x, a, 51], [x, b, 51], thin ? '' : n, .5, i % 2 ? '#8ad0ff' : GOLD); if (thin) { const s = 47 - i * 7; at(k, n, ...W(k, s, (a + b) / 2 + (how === 'up' && i ? 0 : 0), 51), .36); } });
  },
  crow(k) { model(k); mbar(k, [-2, 96, 101], [-2, 99, 101], '3', .4); mbar(k, [-2, 99, 101], [-2, 100, 101], '1', .3, '#8ad0ff'); },
  long(k) { model(k, { y1: 22 }); let x = 0; [5, 11, 6, 40, 1, 20, 6, 6, 5].forEach((d, i) => { mbar(k, [x, 24, 50 + (i % 2) * 5], [x + d, 24, 50 + (i % 2) * 5], String(d), d < 7 ? .36 : .5, i % 2 ? '#8ad0ff' : GOLD); x += d; }); },
  wide(k) { model(k, { y1: 22 }); let z = 15; [5, 3, 5, 6, 6, 20, 6, 6, 5, 3, 5].forEach((d, i) => { mbar(k, [70 + (i % 2) * 5, 24, z], [70 + (i % 2) * 5, 24, z + d], String(d), d < 7 ? .36 : .5, i % 2 ? '#8ad0ff' : GOLD); z += d; }); },
  wings(k) { model(k); for (const [a, b] of [[0, 15], [85, 100]]) mbar(k, [17, 60, a], [17, 60, b], '15', .5); mbar(k, [102, 48, 15], [102, 48, 85], '70', .6); },
  lion(k) { model(k); mbar(k, [-2, 103, 0], [-2, 103, 100], '100', .7); mbar(k, [101, 48, 15], [101, 48, 85], '70', .7); },
  // up through the winding way in the north, and round over the roofs of the cells to the door of the upper room
  way(k, how) {
    model(k, how === 'roof' ? {} : { y1: 96 }); const path = [[23, 8, 21.6], [92, 47, 21.6], [92, 47, 78.4], [27.5, 47, 78.4], [27.5, 51.5, 63]], m = over(GOLD); for (let i = 0; i < 4; i++) { const a = new T.Vector3(...W(k, ...path[i])), b = new T.Vector3(...W(k, ...path[i + 1])), d = b.clone().sub(a), q = new T.Mesh(new T.CylinderGeometry(.035, .035, d.length(), 8), m); q.position.copy(a).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); q.renderOrder = 11; k.put(q); }
    const who = k.put(new T.Mesh(new T.SphereGeometry(.16, 18, 12), over('#fff'))); who.renderOrder = 13; const pts = path.map(q => new T.Vector3(...W(k, ...q))), long = pts.slice(1).map((q, i) => q.distanceTo(pts[i])), all = long.reduce((a, b) => a + b), [from, to] = { north: [0, 1], west: [1, 2], south: [2, 4] }[how] || [0, 4], sum = n => long.slice(0, n).reduce((a, b) => a + b, 0); k.each(t => { let s = sum(from) + (sum(to) - sum(from)) * ease((t % 9) / 7.5); let i = 0; while (i < 3 && s > long[i]) s -= long[i++]; who.position.lerpVectors(pts[i], pts[i + 1], Math.min(1, s / long[i])); });
  },
  // the upper room without its roof
  upper(k, how) {
    model(k, { y1: 66 }); const cedar = std('#8a5a30'); const put = (x0, x1, y0, y1, z0, z1, m) => k.put(mesh(new T.BoxGeometry((x1 - x0) * S, (y1 - y0) * S, (z1 - z0) * S), m, ...W(k, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)));
    if (how === 'poles') { put(26, 26.6, 51, 66, 58.6, 59.2, cedar); put(28.6, 29.2, 51, 66, 58.6, 59.2, cedar); return; }
    for (let z = 40; z < 60; z += 1.6) put(62, 63, 51, 51.6, z, z + .8, cedar); if (how !== 'holes') return;
    const dark = std('#120c07'); for (const [x, z] of [[67, 44], [67, 55], [78, 44], [78, 55]]) put(x, x + 2.6, 51, 51.12, z, z + 2.6, dark); const crate = k.put(mesh(new T.BoxGeometry(2.2 * S, 3 * S, 2.2 * S), cedar)), rope = k.put(mesh(new T.CylinderGeometry(.012, .012, 1, 6), std('#c9b48e'))), top = W(k, 68.3, 62, 45.3); k.each(t => { const u = .5 - .5 * Math.cos(t * .8), y = 57 - 6 * u, p = W(k, 68.3, y, 45.3); crate.position.set(...p); rope.position.set(p[0], (p[1] + top[1]) / 2, p[2]); rope.scale.y = Math.max(.01, top[1] - p[1]); });
  },
};

// ---- the doors of the Heichal, in amos: the wall is six thick, the opening ten wide. The top is left off.
function doors(k, how) {
  const { EK } = k.w.plan.levels, s = .34, g = new T.Group(), stone = std('#d9cdb4'), gold = std('#e0a93a', { metalness: .35, roughness: .45 }), bare = std('#b9a988'); k.hour(4); g.position.set(MODEL.x, EK + .4, MODEL.z); g.scale.setScalar(s); k.put(g); const box = (m, x0, x1, y0, y1, z0, z1, to = g) => { const q = mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); to.add(q); return q; };
  box(std('#efe9dc'), -16, 9, -1.2, 0, -15, 15); for (const d of [-1, 1]) { const q = (a, b) => d < 0 ? [-b, -a] : [a, b]; box(stone, -3, 3, 0, 14, ...q(5, 14)); box(gold, -3.12, -3, 0, 14, ...q(10, 14)); box(bare, -3.1, -3, 0, 14, ...q(5, 10)); }
  const leaves = [], leaf = (x, d, open, fold) => { const h = new T.Group(); h.position.set(x, 0, d * 5); g.add(h); const w = fold ? 2.5 : 5, a = box(gold, -.16, .16, .1, 13.4, Math.min(0, -d * w), Math.max(0, -d * w), h); let far = null; if (fold) { far = new T.Group(); far.position.z = -d * 2.5; h.add(far); box(gold, -.16, .16, .1, 13.4, Math.min(0, -d * 2.5), Math.max(0, -d * 2.5), far); } leaves.push({ h, far, open: open * d, d }); return a; };
  const all = how !== 'out' && how !== 'in' && how !== 'back', out = how === 'out' || all, inn = how !== 'out'; // the front of the wall is in the east
  if (how === 'fold') { for (const d of [-1, 1]) { leaf(2.5, d, PI / 2, true); leaf(-2.5, d, -PI / 2, true); } } else for (const d of [-1, 1]) { if (out || how === 'in' || how === 'back') leaf(2, d, PI / 2); if (inn) leaf(-3, d, PI); }
  k.each(t => { const u = how === 'four' ? 0 : how === 'back' ? .55 + .45 * Math.sin(t * .9) : ease((t % 9 - 1) / 2.4) * (1 - ease((t % 9 - 7) / 1.4)); leaves.forEach((q, i) => { const inner = i % 2 === 1 || how === 'out'; const v = how === 'back' && !(i % 2) ? 1 : how === 'in' && !(i % 2) ? 1 : u; q.h.rotation.y = q.open * v; if (q.far) q.far.rotation.y = -2 * q.open * v * .985; }); });
}

// ---- the Mizbeach, in amos, built up layer by layer. Its south is in front.
function altar(k, how) {
  const { EK } = k.w.plan.levels, s = .23, g = new T.Group(), old = std('#e6dcc6', { roughness: 1 }), now = std('#ffd27a', { roughness: 1, emissive: '#6a4300', emissiveIntensity: .25 }), more = std('#8fb6e8', { roughness: 1 }), X = MODEL.x, Z = MODEL.z; g.position.set(X, EK + .3, Z); g.scale.setScalar(s); k.put(g); k.hour(4); g.add(mesh(new T.BoxGeometry(38, 1.3, 38), std('#6d4728'), 0, -.65, 0));
  const box = (m, x0, x1, y0, y1, z0, z1) => { const q = mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); q.receiveShadow = true; g.add(q); return q; }, P = (x, y, z) => [X + x * s, EK + .3 + y * s, Z + z * s], b = (p, q, n, size = .5, c) => bar(k, P(...p), P(...q), n, size, c), both = (y, h, n) => { b([-h, y, h + 1], [h, y, h + 1], n); b([h + 1, y, -h], [h + 1, y, h], n); };
  const foot = m => { box(m, -16, 16, 0, 1, -16, -15); box(m, -16, -15, 0, 1, -15, 16); box(m, -15, -14, 0, 1, 15, 16); box(m, 15, 16, 0, 1, -15, -14); box(m, -15, 15, 0, 1, -15, 15); };
  if (how === 'shlomo' || how === 'bavel') { // in the days of Shlomo 28 on 28, and then four amos more in the south and in the west
    const lay = (m, o) => { box(m, -14 + o, 14 + o, 0, 1, -14 - o, 14 - o); }; for (const [h, a, c] of [[14, 0, 1], [13, 1, 6], [12, 6, 9]]) box(how === 'shlomo' && h === 14 ? now : old, 2 - h, 2 + h, a, c, -2 - h, -2 + h); if (how === 'bavel') for (const [h, a, c] of [[16, 0, 1], [15, 1, 6], [14, 6, 9]]) { box(more, -h, h, a, c, h - 4, h); box(more, -h, 4 - h, a, c, -h, h - 4); }
    if (how === 'shlomo') { b([-12, 1.2, 13], [16, 1.2, 13], '28'); b([17, 1.2, -16], [17, 1.2, 12], '28'); b([-8, 9.4, -2], [12, 9.4, -2], '20'); } else { b([0, 9.4, 10], [0, 9.4, 14], '4'); b([-14, 9.4, 0], [-10, 9.4, 0], '4'); } return;
  }
  const L = ['yesod', 'sovev', 'body', 'horns', 'walk', 'fire', 'twelve', 'line', 'foot'], n = L.indexOf(how); if (how === 'yesod') box(now, -16, 16, 0, 1, -16, 16); else foot(how === 'foot' ? now : old);
  if (n >= 1) box(n === 1 ? now : old, -15, 15, 1, 6, -15, 15); if (n >= 2) box(n === 2 ? now : old, -14, 14, 6, 9, -14, 14); if (n >= 3) for (const x of [-14, 13]) for (const z of [-14, 13]) box(n === 3 ? now : old, x, x + 1, 9, 10, z, z + 1);
  const ring = (r, m, y) => { box(m, -r, r, 9, y, -r, 1 - r); box(m, -r, r, 9, y, r - 1, r); box(m, -r, 1 - r, 9, y, 1 - r, r - 1); box(m, r - 1, r, 9, y, 1 - r, r - 1); };
  if (how === 'yesod') { both(1, 16, '32'); b([-15, 1.4, 6], [15, 1.4, 6], '30', .5, '#8ad0ff'); } if (how === 'sovev') { both(6, 15, '30'); b([-14, 6.4, 6], [14, 6.4, 6], '28', .5, '#8ad0ff'); b([-15.6, 1, 16], [-15.6, 6, 16], '5', .45, '#8ad0ff'); } if (how === 'body') both(9, 14, '28'); if (how === 'horns') { ring(14, now, 9.08); both(9.3, 13, '26'); } if (how === 'walk') { ring(13, now, 9.08); both(9.3, 12, '24'); }
  if (how === 'fire' || how === 'twelve') box(now, -12, 12, 9, 9.08, -12, 12); if (how === 'fire') both(9.3, 12, '24'); if (how === 'twelve') for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b([0, 9.4, 0], [x * 12, 9.4, z * 12], '12');
  if (n >= 7) box(std('#b3121b'), -15.12, 15.12, 4.85, 5.15, -15.12, 15.12); if (how === 'foot') { b([-16, 1.6, 17], [-15, 1.6, 17], '1', .5); b([17, 1.6, -16], [17, 1.6, -15], '1', .5); }
}
// The twelve steps before the Ulam, by how wide each one is.
function stairs(k, how) {
  const { EK } = k.w.plan.levels, s = .5, wide = [1, 1, 1, 3, 1, 1, 3, 1, 1, 1, 1, how === 'five' ? 5 : 4], all = wide.reduce((a, b) => a + b), m = std('#efe9dc', { roughness: .5 }), m2 = std('#dccfae', { roughness: .6 }); k.hour(4); let x = all / 2;
  wide.forEach((d, i) => { const h = .5 * (i + 1); k.put(mesh(new T.BoxGeometry(d * s, h * s, 7 * s), i % 2 ? m : m2, MODEL.x + (x - d / 2) * s, EK + h * s / 2, MODEL.z)); at(k, String(d), MODEL.x + (x - d / 2) * s, EK + h * s + .3, MODEL.z + 3.2 * s, .42, d > 1 ? '#a35a00' : '#1c3f8f'); x -= d; });
}

// ---- people
const tint = (f, color) => { const pal = f.g.userData.mat.userData.u.pal.value, c = new T.Color(color); for (const i of [6, 7, 8, 9, 10, 12]) { pal[i].x = c.r; pal[i].y = c.g; pal[i].z = c.b; } };
export const ground = (k, x, z) => { const r = new T.Raycaster(new T.Vector3(x, 400, z), new T.Vector3(0, -1, 0)); r.camera = k.w.cam; const h = r.intersectObjects(k.w.scene.children.filter(o => o !== k.c.group && !o.isSprite), true).find(q => q.object.isMesh && !q.object.isInstancedMesh && q.point.y < 300); return h ? h.point.y : 0; };
const torch = () => PROPS.torch ? PROPS.torch() : (() => { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.05, .07, 1.5, 8), std('#5a3820')), mesh(new T.SphereGeometry(.17, 12, 10), new T.MeshBasicMaterial({ color: '#ffb04a' }), 0, .85, 0)); return g; })();
// Outside the wall went three galleries, one above the other. The wall steps in an amah at each floor, and the beams lie on the ledge.
function ledges(k) {
  const { EK } = k.w.plan.levels, s = .42, stone = std('#d9cdb4'), wood = std('#8a5a30'), pale = std('#efe6d2'), box = (m, x0, x1, y0, y1, d = 9) => k.put(mesh(new T.BoxGeometry((x1 - x0) * s, (y1 - y0) * s, d * s), m, MODEL.x + (x0 + x1) / 2 * s, EK + (y0 + y1) / 2 * s, MODEL.z)); k.hour(4);
  for (const [w, y] of [[0, 0], [-1, 6], [-2, 12]]) box(stone, -6, w, y, y + 6); box(pale, 5, 6, 0, 18.6); for (const [w, y] of [[0, 6], [-1, 12], [-2, 18]]) box(wood, w - 1, 5, y, y + .6); box(pale, -6, 6, -.3, 0, 12);
  const P = (x, y) => [MODEL.x + x * s, EK + y * s, MODEL.z + 4.7 * s]; bar(k, P(0, 2.6), P(5, 2.6), '5', .7); bar(k, P(-1, 8.8), P(5, 8.8), '6', .7); bar(k, P(-2, 14.8), P(5, 14.8), '7', .7);
}
export const MEASURE = {
  still(k, hour) { k.hour(hour ? +hour : 4); },
  // The slab over the way down to the shitin, lifted by its ring.
  slab(k) {
    const { slab: [x, z], floor: y } = k.w.plan.drain, f = k.man('kohen', 21, x - 1.9, z, EAST, y), s = new T.Group(); k.hour(4); s.add(mesh(new T.BoxGeometry(1, .08, 1), std('#e9e4d8', { roughness: .35 }), .5, 0, 0), mesh(new T.TorusGeometry(.17, .03, 8, 24), metal('#8a6a3c', .4), .2, .14, 0)); s.position.set(x - .5, y + .1, z); k.put(s); s.scale.x = -1; s.position.x = x + .5; k.put(mesh(new T.BoxGeometry(.94, .03, .94), new T.MeshBasicMaterial({ color: '#080504' }), x, y + .075, z));
    k.each(t => { const u = ease((t % 9 - 1) / 2) * (1 - ease((t % 9 - 7) / 1.6)); s.rotation.z = -1.05 * u; const ring = s.localToWorld(new T.Vector3(.86, .1, 0)); f.act('stoop', .9 - .35 * u); f.reach('R', ring, 1); f.reach('L', ring, .7); });
  },
  // Salt for the korban, in a heap and in bowls.
  salt(k) {
    const { EK } = k.w.plan.levels, { x, z } = MODEL, white = std('#fbfaf6', { roughness: 1 }); k.hour(4); const heap = mesh(new T.LatheGeometry([[0, 1.25], [.16, 1.2], [.5, .82], [.95, .4], [1.35, .12], [1.7, 0]].map(a => new T.Vector2(...a)).reverse(), 40), white, x, EK, z); k.put(heap);
    [[-2.7, EAST, 17], [2.7, WEST, 24]].forEach(([dx, a, i], j) => { const f = k.man('kohen', i, x + dx, z + .3, a, EK), bowl = PROPS.bowl(); f.hold(bowl, .75, 2, -.35); k.each(t => { const u = .5 - .5 * Math.cos(t * 1.5 + j * 2.4); f.act('stoop', .5 * u); f.reach('L', f.at(.72, 2, -.42), 1); f.reach('R', f.at(.75 + .75 * u, 2.25 - 1.15 * u, .05 - .2 * (1 - u)), 1); }); });
    for (const [dx, dz] of [[-1.3, 1.9], [.2, 2.3], [1.5, 1.8]]) { k.put(mesh(new T.CylinderGeometry(.46, .34, .5, 24), std('#8a6a48'), x + dx, EK + .25, z + dz)); k.put(mesh(new T.SphereGeometry(.42, 20, 8, 0, 7, 0, PI / 2), white, x + dx, EK + .46, z + dz)); };
  },
  // The window in the west side of the ramp, an amah on an amah.
  niche(k) {
    const { EK, AZ } = k.w.plan.levels, x = -46, z = AZ + 47, f = k.man('kohen', 28, x - 1.9, z, EAST, EK), bird = k.put(new T.Group()); k.hour(4); k.put(mesh(new T.BoxGeometry(.06, 1, 1), new T.MeshBasicMaterial({ color: '#0d0906' }), x - .02, EK + 1.6, z)); for (const [y, dz, h, w] of [[2.16, 0, .12, 1.24], [1.04, 0, .12, 1.24], [1.6, .56, 1.24, .12], [1.6, -.56, 1.24, .12]]) k.put(mesh(new T.BoxGeometry(.1, h, w), std('#c9bb9c'), x - .04, EK + y, z + dz));
    const dove = PROPS.dove?.(); if (dove) { dove.scale.setScalar(1); bird.add(dove); } k.each(t => { const u = ease((t % 7 - 1) / 1.8), p = f.at(.8 + .95 * u, 2.1 - .5 * u, .1); bird.position.copy(p); bird.visible = t % 7 < 5; f.act('stoop', .35 * u); f.reach('R', p, t % 7 < 5 ? 1 : 0); });
  },
  ledges,
  lines: (k, name) => lines(k, name), posts, doors, altar, stairs, heichal: (k, a) => { const [name, how] = a.split('.'); HEICHAL[name](k, how); },
  // Ish Har Habayis on his round, with torches before him. The guard sleeps.
  guard(k, how) {
    k.hour(21.5); const x = -82, z = 146, lamp = k.put(new T.PointLight('#ff9d4a', 90, 26, 1.6)); lamp.position.set(x + 4, 4.5, z + 3); const g = k.man('levi', 5, x - 1.4, z - .4, EAST, 0); if (how === 'awake') k.every(5, () => gesture(g.g, 'greet'), .6); else { g.g.position.y = .45; g.g.position.x = x + 1.2; k.each(() => { g.g.userData.tilt.rotation.z = 1.5; g.g.position.y = .45; }); }
    const ish = k.man('levi', 12, x + 3.4, z + .4, WEST, 0); [[5.2, -1.6], [5.4, 2.2]].forEach(([dx, dz], i) => { const f = k.man('levi', 23 + i, x + dx, z + dz, WEST, 0); f.hold(torch(), .55, 2.5, .3); k.each(() => { f.reach('R', f.at(.5, 2.1, .3), 1); }); }); if (how === 'awake') return; const staff = mesh(new T.CylinderGeometry(.05, .06, 3.6, 8), std('#5a3820')); ish.hold(staff, .7, 1.9, .3); k.each(t => { const u = Math.max(0, Math.sin(t * 1.6)); staff.rotation.z = -.9 * u; ish.reach('R', ish.at(.62, 2.1, .3), 1); });
    if (how === 'burn') { const c = k.put(mesh(new T.BoxGeometry(1.5, .1, 1.1), std('#5a4630'), x + 1, .1, z + 1.8)), fl = Array.from({ length: 7 }, (_, i) => k.put(mesh(new T.ConeGeometry(.16, .7, 8), new T.MeshBasicMaterial({ color: i % 2 ? '#ff7a1a' : '#ffc23d', transparent: true, opacity: .85 }), x + .5 + (i % 4) * .32, .5, z + 1.5 + Math.floor(i / 4) * .5))); k.each(t => fl.forEach((q, i) => { q.scale.y = .7 + .5 * Math.sin(t * 9 + i * 2); })); }
  },
  // Everybody turns to the right when he comes in from the south. A mourner goes the other way.
  around(k, how) {
    k.hour(3); const { x, z } = ROAD; for (let i = 0; i < 9; i++) { const f = k.man('man', 40 + i, x, z, EAST, 0), lag = i * 5.2 + rnd(i) * 2; k.each((t, dt) => { f.g.position.set(x - 23 + ((t * 3.4 + lag) % 46), 0, z - 5 + (i % 3) * 1.7); f.stride = .6; f.turn = EAST; f.g.userData.walk += dt * 3.6; }); }
    if (how === 'right') return; const m = k.man('man', 61, x + 3, z + 2.2, WEST, 0); m.act('bow', .16); if (how === 'alone') { k.each((t, dt) => { m.g.position.x = x + 9 - (t * 1.8) % 18; m.stride = .4; m.turn = WEST; m.g.userData.walk += dt * 2; }); return; }
    const a = k.man('man', 52, x - .4, z + 1.6, EAST, 0), b = k.man('man', 55, x - .2, z + 3.6, EAST + .3, 0); k.every(6, () => gesture(a.g, 'ask'), .4); k.every(6, () => gesture(m.g, 'talk'), 2); k.every(6, () => gesture(b.g, 'comfort'), 3.6);
  },
  // The chamber of the nezirim: the shelamim cook, and the hair goes under the pot.
  nazir(k) {
    k.hour(4); const { EN } = k.w.plan.levels, x = 120, z = 115, pot = mesh(new T.SphereGeometry(1, 22, 14, 0, 7, .9, 2.24), metal('#8a5a3a', .5), x, EN + 1.75, z); pot.material.side = T.DoubleSide; k.put(pot); k.put(mesh(new T.CircleGeometry(.8, 24).rotateX(-PI / 2), std('#a9703c', { roughness: .3 }), x, EN + 2.1, z)); for (let i = 0; i < 3; i++) { const a = i * 2.1; k.put(mesh(new T.CylinderGeometry(.09, .09, 1.2, 8), std('#4a4038'), x + Math.cos(a) * .7, EN + .6, z + Math.sin(a) * .7)); }
    const fl = Array.from({ length: 12 }, (_, i) => k.put(mesh(new T.ConeGeometry(.16, .8, 8), new T.MeshBasicMaterial({ color: i % 2 ? '#ff7a1a' : '#ffc23d', transparent: true, opacity: .85 }), x + Math.cos(i * 2.4) * .55 * rnd(i + 3), EN + .4, z + Math.sin(i * 2.4) * .55 * rnd(i + 3)))); k.each(t => fl.forEach((q, i) => { q.scale.y = .7 + .5 * Math.sin(t * 9 + i * 2); }));
    const f = k.man('man', 47, x - 2.1, z + .3, EAST, EN), hair = new T.Group(), dark = std('#3a2616', { roughness: 1 }); for (let i = 0; i < 9; i++) { const q = mesh(new T.TorusGeometry(.12 + rnd(i) * .1, .03, 6, 14), dark, (rnd(i + 5) - .5) * .4, (rnd(i + 8) - .5) * .2, (rnd(i + 2) - .5) * .4); q.rotation.set(i, i * 2, 0); hair.add(q); } k.put(hair); k.each(t => { const u = ease((t % 6 - 1) / 1.6), p = f.at(.8, 1.9, 0); hair.position.set(p.x + (x - .5 - p.x) * u, p.y + (EN + .5 - p.y) * u * u, p.z + (z - p.z) * u); hair.visible = t % 6 < 3.4; f.act('stoop', .45 * u); f.reach('R', hair.position.clone(), 1 - ease((u - .7) / .3)); });
    const g = k.man('man', 58, x + 2.3, z - .8, WEST + .2, EN); k.every(6, () => gesture(g.g, 'nod'), 1);
  },
  // Stones that iron never touched, dug out of virgin soil.
  dig(k) {
    k.hour(4); const { x, z } = QUARRY, y = ground(k, x, z), soil = std('#9c7f52', { roughness: 1 }), rock = std('#d8ceb8', { roughness: 1 }), hill = mesh(new T.SphereGeometry(1, 36, 14), soil, x - 1, y - 4, z - 9); hill.scale.set(17, 9, 9); k.put(hill); k.put(mesh(new T.CylinderGeometry(3.4, 3, .1, 26), std('#5f4a2e', { roughness: 1 }), x, y + .03, z)); for (let i = 0; i < 13; i++) { const q = mesh(new T.DodecahedronGeometry(.42 + rnd(i) * .38, 1), rock, x + (i < 6 ? (rnd(i + 3) - .5) * 4 : 6 + (i % 3) * 1.1), y + (i < 6 ? .28 : .3), z + (i < 6 ? (rnd(i + 11) - .5) * 4 : -1.6 + Math.floor((i - 6) / 3) * 1.2)); q.scale.y = .75; k.put(q); }
    [[-3.6, 1.4, EAST + .3], [2.2, 3.4, NORTH + .4]].forEach(([dx, dz, a], i) => { const f = k.man('man', 42 + i * 7, x + dx, z + dz, a, y), s = new T.Group(); s.add(mesh(new T.CylinderGeometry(.045, .045, 2.6, 8), std('#6d4728')), mesh(new T.BoxGeometry(.5, .7, .06), std('#7a5a36'), 0, -1.5, 0)); f.hold(s, .7, 1.7, .1); k.each(t => { const u = .5 + .5 * Math.sin(t * 2.2 + i * 2); f.act('stoop', .3 + .4 * u); s.rotation.z = .5 - .5 * u; f.reach('R', f.at(.62, 2.2 - .5 * u, .15), 1); f.reach('L', f.at(.85, 1.5 - .5 * u, -.1), 1); }); });
    const c = k.man('man', 63, x + 4.2, z + .2, EAST, y), st = mesh(new T.DodecahedronGeometry(.5, 1), rock); c.hold(st, .85, 1.9, 0).act('carry');
  },
  // The Mizbeach is whitened with a cloth, and never with iron.
  lime(k, how) {
    const { EK } = k.w.plan.levels, x = -19.2; k.hour(4); [[70, 14], [76.5, 21], [83, 28]].slice(0, how === 'cloth' ? 2 : 3).forEach(([z, i], j) => { const f = k.man('kohen', i, x, z, WEST, EK), c = k.put(mesh(new T.BoxGeometry(.12, .5, .6), std(how === 'cloth' ? '#e9d9b4' : '#ffffff', { roughness: 1 }))); k.each(t => { const p = f.at(1.45, 2.7 + .8 * Math.sin(t * 2 + j * 2), .15 + .3 * Math.sin(t * 1.1 + j)); c.position.copy(p); f.reach('R', p, 1); }); });
    if (how !== 'cloth') for (const z of [73.4, 79.8]) { k.put(mesh(new T.CylinderGeometry(.6, .5, .9, 20), std('#7a5a36'), x + .4, EK + .45, z)); k.put(mesh(new T.CylinderGeometry(.53, .53, .06, 20), std('#ffffff'), x + .4, EK + .88, z)); }
  },
  // In the Ulam: the cedar poles between the walls, the golden chains, the crowns in the windows, and a leaf for the vine.
  ulam(k, how) {
    const { UL } = k.w.plan.levels, gold = metal(GOLD, .3), cedar = std('#8a5a30'); k.hour(4); const lamp = k.put(new T.PointLight('#ffd9a0', 260, 60, 1.4)); lamp.position.set(-84, UL + 14, MID);
    if (how === 'poles') { for (let y = 16; y < 46; y += 9) for (let i = 0; i < 9; i++) k.put(mesh(new T.CylinderGeometry(.4, .4, 11, 12).rotateZ(PI / 2), cedar, -86.5, UL + y, MID - 36 + i * 9)); return; }
    if (how === 'leaf') { const f = k.man('kohen', 14, -89.3, MID - 7.4, WEST, UL), q = new T.Group(), s = new T.Shape(); s.moveTo(0, -.3); s.quadraticCurveTo(.36, -.1, 0, .34); s.quadraticCurveTo(-.36, -.1, 0, -.3); q.add(mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }).rotateY(PI / 2), gold)); k.put(q); k.each(t => { const u = ease((t % 8 - 1) / 2.2), p = f.at(.8 + .5 * u, 2.2 + 2.1 * u, .2); q.position.copy(p); q.scale.setScalar(1.3); f.reach('R', p, t % 8 < 5 ? 1 : 0); }); return; }
    const chains = [MID - 8, MID + 8].map(z => { const n = 74; const c = new T.InstancedMesh(new T.TorusGeometry(.2, .055, 6, 14), gold, n), d = new T.Object3D(); for (let i = 0; i < n; i++) { d.position.set(-86.4, UL + 45.6 - i * .6, z); d.rotation.set(0, i % 2 ? PI / 2 : 0, 0); d.scale.set(1, 1.4, 1); d.updateMatrix(); c.setMatrixAt(i, d.matrix); } k.put(c); return z; });
    for (let i = 0; i < 4; i++) { const g = new T.Group(), z = MID + [-13, -8.4, 8.4, 13][i]; g.add(mesh(new T.CylinderGeometry(.75, .66, .5, 26, 1, true), gold)); g.children[0].material.side = T.DoubleSide; for (let j = 0; j < 8; j++) { const a = j * PI / 4; g.add(mesh(new T.ConeGeometry(.14, .55, 8), gold, Math.cos(a) * .72, .48, Math.sin(a) * .72)); } g.position.set(-91.1, UL + 33, z); k.put(g); k.put(mesh(new T.BoxGeometry(.2, 3.4, 2.6), std('#1b130c'), -91.75, UL + 33.8, z)); k.put(mesh(new T.BoxGeometry(1.4, .2, 2.4), std('#d9cdb4'), -91.2, UL + 32.6, z)); }
    const lads = chains.map((z, i) => k.man('kohen', 33 + i, -86.95, z, EAST, UL)); k.each(t => lads.forEach((f, i) => { const u = how === 'crowns' ? 26 + Math.sin(t * .5 + i) * .8 : 4 + ((t * 1.5 + i * 3) % 13), y = UL + u; f.g.position.y = y; f.turn = EAST; const a = Math.sin(t * 4 + i); f.reach('R', new T.Vector3(-86.4, y + 3.3 + .4 * a, z(i)), 1); f.reach('L', new T.Vector3(-86.4, y + 3.3 - .4 * a, z(i)), 1); f.act('stoop', .12); })); function z(i) { return chains[i]; }
  },
  // On Har Hamishchah the kohen looks over the low eastern wall, at the entrance of the Heichal.
  parah(k, how) {
    k.hour(4); const { x, z } = MOUNT, y = ground(k, x, z), f = k.man('kohen', 14, x, z, WEST, y); k.c.group.userData.mount = y; const b = k.beast('bull', x + 3.4, y + .3, z + 3, WEST); b.g.traverse(q => { if (q.material?.color && !q.isSprite) { q.material = q.material.clone(); q.material.color.set('#5c2210'); } }); if (how === 'go') { const c = k.man('kohen', 21, x + 1.6, z + 5, WEST, ground(k, x + 1.6, z + 5)); k.man('kohen', 28, x + 5.4, z + .6, WEST, ground(k, x + 5.4, z + .6)); return; }
    b.g.visible = false; const bowl = PROPS.bowl ? PROPS.bowl() : null; if (bowl) f.hold(bowl, .7, 1.95, -.3); k.each(t => { f.reach('L', f.at(.68, 2, -.32), 1); const u = Math.max(0, Math.sin(t * 2.2)); f.reach('R', f.at(.7 + .7 * u, 2.1 + 1 * u, .25), 1); });
  },
  // The Sanhedrin found a fault in his family, or didn't.
  check(k, how) {
    const c = k.w.plan.court, { EK } = k.w.plan.levels, { x, z } = { x: MODEL.x, z: MODEL.z }; k.hour(3); const f = k.man('kohen', 14, x, z, how === 'black' ? EAST : WEST, EK); if (how === 'black') { tint(f, '#17161a'); k.each((t, dt) => { f.g.position.x = x - 4 + (t * 1.1) % 11; f.turn = EAST; f.act('bow', .14); f.stride = .35; f.g.userData.walk += dt * 1.6; }); return; }
    tint(f, '#fbfaf4'); for (let i = 0; i < 7; i++) { const a = PI + (i - 3) * .42, g = k.man('kohen', 20 + i, x + Math.cos(a) * 4.4, z + Math.sin(a) * 4.4, Math.atan2(Math.sin(a), -Math.cos(a)), EK); k.every(5, () => gesture(g.g, how === 'glad' ? 'cheer' : 'greet'), .3 + rnd(i) * 2); } if (how === 'glad') k.every(5, () => gesture(f.g, 'pray'), .6);
  },
};
export const measures = ['still', 'slab', 'niche', 'salt', 'heichal/whole', 'heichal/north', 'heichal/south', 'heichal/west', 'heichal/three', 'heichal/five', 'heichal/height.low', 'heichal/height.up', 'heichal/crow', 'heichal/long', 'heichal/wide', 'heichal/wings', 'heichal/lion', 'heichal/way.north', 'heichal/way.west', 'heichal/way.south', 'heichal/way.roof', 'heichal/upper.poles', 'heichal/upper.row', 'heichal/upper.holes',
  ...Object.keys(LINES).map(n => `lines/${n}`), ...['kohanim', 'all', ...Object.keys(POSTS)].map(n => `posts/${n}`), ...['four', 'out', 'in', 'back', 'fold'].map(n => `doors/${n}`), ...['yesod', 'sovev', 'body', 'horns', 'walk', 'fire', 'shlomo', 'bavel', 'twelve', 'line', 'foot'].map(n => `altar/${n}`), 'stairs/four', 'stairs/five', 'ledges', 'guard/awake', 'guard/asleep', 'guard/burn', 'around/right', 'around/alone', 'around/talk', 'nazir', 'dig', 'lime/lime', 'lime/cloth', 'ulam/poles', 'ulam/chains', 'ulam/crowns', 'ulam/leaf', 'parah/go', 'parah/look', 'check/black', 'check/white', 'check/glad'];
