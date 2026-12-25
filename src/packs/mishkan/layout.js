// The Mishkan in the midbar, in amos. +x is east, +z is south, y is up, and the ground is y = 0.
// The courtyard is x -100..0 and z 0..50, with its entrance in the east. Everything that is a guess is listed in NOTES.md.
// layout() gives the floors, the solids, the places and the rules. decorate.js draws the cloth, the pillars and the vessels.
import { Plan } from '../../engine/plan.js';

// One place for every number, so that layout() and decorate() cannot disagree.
export function measures(prefs = {}) {
  const yosei = prefs['mishkan-court'] !== 'yehuda', taper = prefs['mishkan-planks'] === 'yehuda';
  const m = {
    yosei, taper, bare: prefs['mishkan-view'] === 'frame', half: prefs['mishkan-covers'] === 'half',
    X0: -100, X1: 0, Z0: 0, Z1: 50, MID: 25,            // the courtyard: Shemos 27:18
    hang: yosei ? 15 : 5,                                // height of the hangings: Zevachim 59b-60a
    gate: 20,                                            // width of the entrance: Shemos 27:16
    ox0: -80, ox1: -50, oz0: 20, oz1: 30, wall: 10,      // inside of the Ohel Moed: Rashi, Shemos 26:5 and 27:18
    veil: -70,                                           // the paroches, 20 amos in: Rashi, Shemos 26:35
    thick: 1, top: taper ? .04 : 1,                      // planks: Shabbos 98b. A fingerbreadth is about .04 amah
    ax: -25,                                             // middle of the Mizbeach. Its place along the courtyard is a guess
  };
  // Rabbi Yosei: 5 by 5 and 10 high. Rabbi Yehuda: 10 by 10 and 3 high. The height counts the horns, as in the Mikdash (a guess).
  m.aw = yosei ? 2.5 : 5; m.atop = yosei ? 9 : 2; m.ah = m.atop + 1;
  m.rampFoot = yosei ? m.Z1 - 1 : m.MID + m.aw + 10;     // Rashi, Shemos 27:5
  m.rw = 1.5;                                            // half the width of the ramp: a guess
  m.band = yosei ? [6, 7] : [1.5, 2]; m.net = yosei ? [5, 6] : [1, 1.5]; // the karkov on the side, and the michbar under it
  m.kiyor = { x: -40, z: m.MID + Math.max(m.aw, 5) + 2 }; // drawn a little to the south: Zevachim 59a
  m.t = y => m.thick + (m.top - m.thick) * Math.max(0, Math.min(1, y / m.wall)); // how thick a plank is at a height
  m.posts = { door: [20.2, 22.6, 25, 27.4, 29.8], veil: [21, 23.67, 26.33, 29] };  // even spacing is a guess
  return m;
}

export function layout(prefs = {}) {
  const p = new Plan(), m = measures(prefs), { X0, X1, Z0, Z1, MID, hang, ox0, ox1, oz0, oz1, wall, veil, ax, aw, atop } = m;
  p.measures = m; p.levels = { ground: 0 };
  p.bounds = { x0: -200, x1: 120, z0: -100, z1: 150 };
  p.walk.push({ x0: p.bounds.x0, x1: p.bounds.x1, z0: p.bounds.z0, z1: p.bounds.z1, y: 0 });   // sand. The land draws it
  for (const r of [{ x0: p.bounds.x0 - 2, x1: p.bounds.x0 }, { x0: p.bounds.x1, x1: p.bounds.x1 + 2 }]) p.guard({ ...r, z0: p.bounds.z0, z1: p.bounds.z1 });
  for (const r of [{ z0: p.bounds.z0 - 2, z1: p.bounds.z0 }, { z0: p.bounds.z1, z1: p.bounds.z1 + 2 }]) p.guard({ ...r, x0: p.bounds.x0, x1: p.bounds.x1 });
  const solid = (x0, x1, z0, z1, y1, y0 = 0) => p.solid.push({ x0, x1, z0, z1, y0, y1 });

  // ---- The courtyard: hangings on pillars 5 amos apart, and the screen of its gate ----
  const g0 = MID - m.gate / 2, g1 = MID + m.gate / 2, c = .12;
  solid(X0, X1, Z0 - c, Z0 + c, hang); solid(X0, X1, Z1 - c, Z1 + c, hang); solid(X0 - c, X0 + c, Z0, Z1, hang);
  solid(X1 - c, X1 + c, Z0, g0, hang); solid(X1 - c, X1 + c, g1, Z1, hang);
  p.pillars = [];
  for (let x = X0; x <= X1; x += 5) p.pillars.push({ x, z: Z0, side: 'n' }, { x, z: Z1, side: 's' });
  for (let z = Z0 + 5; z < Z1; z += 5) p.pillars.push({ x: X0, z, side: 'w' }, { x: X1, z, side: 'e', gate: z >= g0 && z <= g1 });
  for (const q of p.pillars) if (q.gate) p.guard({ x0: q.x - .25, x1: q.x + .25, z0: q.z - .25, z1: q.z + .25, y0: 0, y1: hang });
  p.screens = [{ id: 'gate', x: X1, z: MID, w: m.gate, h: hang }, { id: 'door', x: ox1 + .75, z: MID, w: 10, h: wall }];

  // ---- The Ohel Moed: 20 planks on the north, 20 on the south and 8 on the west, each in two silver sockets ----
  if (!m.bare) p.box('paroches', ox0 - m.top, ox1, wall, wall + .2, oz0 - m.top, oz1 + m.top, { over: 1, src: 'mishkan-curtains' }); // the lower curtains, seen from inside as the roof
  solid(ox0, ox1, oz0 - 1, oz0, wall); solid(ox0, ox1, oz1, oz1 + 1, wall); solid(ox0 - 1, ox0, oz0 - 1, oz1 + 1, wall);
  for (const z of m.posts.door) p.guard({ x0: ox1 + .4, x1: ox1 + .5, z0: z - .05, z1: z + .05, y0: 0, y1: wall }); // thin, so that a person fits between them
  m.way = [m.posts.veil[1] + .25, m.posts.veil[2] - .25];                       // where a person can push past the paroches: between its two middle pillars, which leads between the poles of the aron. A guess
  solid(veil - .5, veil + .1, oz0, m.way[0], wall); solid(veil - .5, veil + .1, m.way[1], oz1, wall); // the paroches and its four pillars
  p.extra('shulchan', -65, 0, oz0 + 3); p.guard({ x0: -66, x1: -64, z0: oz0 + 2.5, z1: oz0 + 3.5, y0: 0, y1: 3 });        // 2.5 from the north wall
  p.extra('menorah', -65, 0, oz1 - 2.5); p.guard({ x0: -65.5, x1: -64.5, z0: oz1 - 3.9, z1: oz1 - 1.1, y0: 0, y1: 4 });   // 2.5 from the south wall
  p.extra('goldaltar', -62.5, 0, MID); p.guard({ x0: -63, x1: -62, z0: MID - .5, z1: MID + .5, y0: 0, y1: 2 });           // between them, a little to the east
  p.lamps = Array.from({ length: 7 }, (_, i) => ({ x: -65, y: 3.02, z: oz1 - 2.5 + (i - 3) * .42 }));
  p.aron = { x: -75, z: MID }; p.guard({ x0: -75.8, x1: -74.2, z0: MID - 1.3, z1: MID + 1.3, y0: 0, y1: 4 });
  for (const z of [MID - 1.3, MID + 1.3]) p.guard({ x0: -78, x1: veil - .5, z0: z - .06, z1: z + .06, y0: 0, y1: 1.5 }); // its poles, which nobody steps over
  p.before = [{ kind: 'jar', x: -73.3, z: MID - 2.6 }, { kind: 'staff', x: -73.3, z: MID + 2.6 }];                    // the jar of mahn and the staff of Aharon, before the aron
  p.glow = [{ zone: 'heichal', x: -63, y: 6, z: MID, color: '#ffb866', power: 70, dark: .6 }, { zone: 'mishkan-kodesh', x: -73, y: 6, z: MID, color: '#ffd9a0', power: 45, dark: .6 }];

  // ---- The Mizbeach of copper, its ramp on the south, and the kiyor ----
  const a0 = ax - aw, a1 = ax + aw, n0 = MID - aw, n1 = MID + aw;
  p.box('bronze', a0, a1, 0, atop, n0, n1, { solid: 1, walk: 1, src: 'mishkan-altar' });
  for (const x of [a0, a1 - 1]) for (const z of [n0, n1 - 1]) { p.box('bronze', x, x + 1, atop, atop + 1, z, z + 1); p.guard({ x0: x + .2, x1: x + .8, z0: z + .2, z1: z + .8, y0: atop, y1: atop + 1 }); }
  p.box('bronze', a0 - .14, a1 + .14, m.band[0], m.band[1], n0 - .14, n1 + .14, { src: 'mishkan-karkov' });
  p.ramp('mishkan-earth', ax - m.rw, ax + m.rw, m.rampFoot, n1, 0, atop, { src: 'mishkan-ramp' });
  p.hearth = { x: ax, y: atop, z: MID, r: m.yosei ? .5 : 3 }; p.guard({ x0: ax - p.hearth.r, x1: ax + p.hearth.r, z0: MID - p.hearth.r, z1: MID + p.hearth.r, y0: atop, y1: atop + 3, fire: 1 });
  p.guard({ x0: m.kiyor.x - 1.1, x1: m.kiyor.x + 1.1, z0: m.kiyor.z - 1.1, z1: m.kiyor.z + 1.1, y0: 0, y1: 3.2 });

  // ---- Places ----
  const north = n0 - 6;
  // A plain table north of the Mizbeach, for the vessels and the pieces. No source says where they waited: it is here so that nothing appears from nowhere.
  const tx = a0 - 9, tz = north - 1; p.tables.push({ x: tx, z: tz, y: 0 });
  const ks = { x: m.kiyor.x, z: m.kiyor.z + 2.5 };                              // the kohen washes at the southern spout
  Object.assign(p.spots, {
    start: { x: 46, z: MID + 2.5, yaw: Math.PI / 2 }, kohenStart: { x: -12, z: MID + 9, yaw: Math.PI / 2 },
    'mishkan-gate': { x: 6, z: MID + 2.5, r: 4 }, 'mishkan-court': { x: -9, z: MID + 2.5, r: 4.5 }, 'mishkan-stand': { x: -12, z: north, r: 4 }, 'mishkan-leave': { x: 14, z: MID + 2.5, r: 6 },
    lamb: { x: ax, z: north, y: 0 }, lambSide: { x: ax + 1.8, z: north, r: 1.9, y: 0 },
    kiyor: { x: ks.x, z: ks.z, r: 2.2 }, rampFoot: { x: ax, z: m.rampFoot + (m.yosei ? -1.5 : 2), r: 2.5, y: 0 },
    meet: { x: -8, z: MID + 5, r: 2.6, y: 0 }, owner: { x: -5, z: MID + 5 }, kohenSide: { x: ax - 1.5, z: north + 3.2, r: 2.2, y: 0 },
    wineTable: { x: tx + 1.2, z: tz + 2.4, r: 2, y: 0 }, limbTable: { x: tx - 1.2, z: tz + 2.4, r: 2, y: 0 },
    neCorner: { x: a1 + 2.2, z: n0 - 2.2, r: 2.4, y: 0 }, swCorner: { x: a0 - 2.2, z: n1 + 2.2, r: 2.4, y: 0 }, yesod: { x: a0 - 1.4, z: n1 + 1.6, r: 2.2, y: 0 },
    rampLow: { x: ax, z: m.rampFoot - 3.4, r: 1.6 }, 'mishkan-rampOn': { x: ax, z: m.rampFoot - 1.3, r: 1.3 },
    fireSide: { x: ax, z: MID + p.hearth.r + 1.3, r: 1.5, y: atop },
    heichalOut: { x: ox1 + 4, z: MID + 1.2, r: 3 }, innerAltar: { x: -60.4, z: MID, r: 1.8, y: 0 }, menorah: { x: -62.9, z: oz1 - 2.5, r: 1.7 }, bowing: { x: -56, z: MID + 1.2, r: 2.4, y: 0 },
    tenufah: { x: a1 + 3, z: MID, r: 2.4, y: 0 },                                  // tenufah is done east of the Mizbeach (Rambam, Maaseh HaKorbanos 9:6-7, of the Mikdash)
    'mishkan-veil': { x: veil + 1.6, z: MID, r: 1.4, y: 0 }, 'mishkan-aron': { x: -72.6, z: MID, r: 1.3, y: 0 }, // outside the paroches, and between the poles before the aron
  });
  p.aims = {
    kiyor: { x: ks.x, y: 2.05, z: m.kiyor.z + 1.1, from: 1.45, single: 1, close: 5.2 }, owner: { x: -5, y: 0, z: MID + 5 },
    bowlTable: { x: tx + 1.2, y: 1.84, z: tz }, wineTable: { x: tx + 1.2, y: 1.84, z: tz }, limbTable: { x: tx - 1.2, y: 1.84, z: tz },
    neCorner: { x: a1, y: Math.min(3.6, atop * .4), z: n0, sx: 1, sz: -1 }, swCorner: { x: a0, y: Math.min(3.6, atop * .4), z: n1, sx: -1, sz: 1 }, yesod: { x: a0 + .4, y: .1, z: n1 + .15 }, lamb: { x: ax - 2.6, y: 1.6, z: north },
    innerAltar: { x: -62.5, y: 2.05, z: MID, close: 6 }, menorah: { x: -65, y: 3, z: oz1 - 2.5, from: 2.1, close: 5 }, west: { x: veil, y: 3, z: MID }, aron: { x: -75, y: 1.9, z: MID, close: 5 },
    fire: { x: ax, y: atop + .9, z: MID },
  };
  p.front = { x: ox1, y: 0, z: MID };
  p.home = q => { const a = .32 + Math.sin(q * .05) * .22; return { pos: [-40 + Math.cos(a) * 118, 46 + Math.sin(q * .04) * 3, MID + Math.sin(a) * 118], look: [-48, 5, MID] }; };

  // ---- Rules by place. The first match wins, so the inner places come first. ----
  p.zones.push(
    { id: 'mishkan-kodesh', name: 'Kodesh HaKodashim', x0: ox0 - 1, x1: veil, z0: oz0, z1: oz1, src: ['mishkan-aron', 'mishkan-before', 'mishkan-paroches'], needs: 'never', say: 'Nobody goes in here, except the Kohen Gadol on Yom Kippur.', saySrc: 'mishkan-paroches' },
    { id: 'heichal', name: 'Ohel Moed', x0: ox0 - 1.2, x1: ox1 + .2, z0: oz0 - 1.2, z1: oz1 + 1.2, src: ['mishkan-ohel', 'mishkan-planks', 'mishkan-curtains', 'mishkan-vessels'], needs: 'heichal', say: 'Only kohanim, for their avodah, go in here.', saySrc: 'mishkan-ohel' },
    { id: 'between', name: 'Between the Ohel Moed and the Mizbeach', x0: ox1 + .2, x1: a0 - .5, z0: Z0, z1: Z1, src: ['mishkan-kiyor', 'mishkan-between'], needs: 'never', say: 'A Yisrael does not go between the Ohel Moed and the Mizbeach.', saySrc: 'mishkan-between' },
    { id: 'yisrael', name: 'Courtyard of the Mishkan', x0: X0, x1: X1, z0: Z0, z1: Z1, src: ['mishkan-court', 'mishkan-hangings', 'mishkan-altar', 'mishkan-ramp', 'mishkan-karkov', 'mishkan-table', 'mishkan-camps'] },
    { id: 'har', name: 'Machaneh Leviyah', x0: p.bounds.x0, x1: p.bounds.x1, z0: p.bounds.z0, z1: p.bounds.z1, src: ['mishkan-camps', 'mishkan-levi', 'mishkan-cloud'] });
  p.holy = ['yisrael', 'between', 'heichal', 'mishkan-kodesh'];
  p.air = { har: { crowd: .3 }, yisrael: { crowd: .1 } };

  // People: [x, z, dress, facing in degrees from east]. In the midbar the kohanim are few: Aharon and his sons.
  p.people.push([ax + 5, n0 - 3, 'kohen', 200], [m.kiyor.x + 4, m.kiyor.z + 2, 'kohen', 160],
    [-10, 14, 'man', 180], [-8, 36, 'man', 170], [9, 14, 'levi', 0], [9, 37, 'levi', 0], [-50, -9, 'levi', 270], [-50, 59, 'levi', 90], [-109, 25, 'levi', 180],
    [30, 20, 'man', 200], [34, 23, 'man', 20], [52, 44, 'man', 180], [24, 60, 'man', 250], [60, 8, 'man', 140], [-30, -30, 'levi', 90], [-70, 80, 'levi', 300]);
  p.walkers.push([[70, 30], [16, 27]], [[40, -40], [40, 70]], [[-120, -20], [-120, 70]], [[-90, -24], [10, -24]], [[-80, 74], [20, 74]]);
  p.aims.rampLow = { x: ax - .5, y: atop * 4.6 / (m.rampFoot - n1), z: m.rampFoot - 4.6 };
  p.routes = { 'mishkan-ramp': [[ax - 7, m.rampFoot - 1.3]] }; // around to the foot of the ramp, which stands an amah from the hangings
  p.aims['mishkan-lamps'] = { ...p.aims.menorah, lamps: p.lamps };
  p.aims.east = { x: a1 + 5.6, y: 0, z: MID };
  // The four horns, in the order of a chatas: southeast, northeast, northwest, southwest. The kohen walks between the horns and the fire (Zevachim 62a)
  { const c = (p.hearth.r + aw - 1) / 2, at = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
    p.exit = [[ax, MID + c, atop], [ax, n1 - .2, atop]]; p.loop = { c: [ax, MID], pts: at.map(([sx, sz]) => [ax + sx * c, MID + sz * c]) };
    p.corners = [[ax, m.rampFoot, 0], [ax, (m.rampFoot + n1) / 2, null], [ax, n1 - .2, atop], [ax, MID + c, atop], ...at.map(([sx, sz]) => [ax + sx * c, MID + sz * c, atop, 1])];
    at.forEach(([sx, sz], i) => { p.spots[`corner${i}`] = { x: ax + sx * c, z: MID + sz * c, y: atop, r: .8 }; p.aims[`horn${i}`] = { x: ax + sx * (aw - .5), y: atop + .7, z: MID + sz * (aw - .5) }; }); }
  p.ways = { ownerNorth: [[-10, north + 2], [ax + 5, north], [ax + 2.6, north - 2.6]], ownerBack: [[ax + 6, north], [-8, north + 2], [-5, MID + 5]] };
  p.levels.sovev = atop - .5;
  return p;
}
