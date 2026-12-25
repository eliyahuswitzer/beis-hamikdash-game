// Where everything of Sukkos stands. Coordinates in amos, as in the building.
export const MID = 67.5, POOL = { x0: -98, x1: -78, z0: 426, z1: 446 }, BROOK = { x: 40, z: 436 }, CUPS = [{ x: -51.1, z: 90.6 }, { x: -49.7, z: 90.6 }], LIGHTS = [{ x: 72, z: 28 }, { x: 72, z: 107 }], DANCE = { x: 66, z: MID };
export const waterGate = p => p.doors.filter(d => d.axis !== 'z' && d.z > 134 && d.z < 142).sort((a, b) => Math.abs(a.x + 38) - Math.abs(b.x + 38))[0]; // Shaar HaMayim, in the south
const kohenPlaces = p => {
  const { EK } = p.levels, g = waterGate(p), top = p.spots.fireSide.y;
  Object.assign(p.spots, { 'sukkos-har': { x: 10, z: 372, r: 6, y: 0 }, 'sukkos-gate': { x: g.x, z: 128, r: 3.4, y: EK }, 'sukkos-holdAt': { x: -58, z: 100, y: EK }, 'sukkos-top': { x: -38, z: 88.6, r: 2, y: top }, 'sukkos-cups': { x: -50.4, z: 88.5, r: 1.4, y: top }, 'sukkos-wineAt': { x: -48.6, z: 88.7, y: top } });
  Object.assign(p.aims, { 'sukkos-cups': { x: CUPS[0].x, y: top + .5, z: CUPS[0].z }, 'sukkos-wineAt': { x: -48.6, y: top, z: 88.7 }, 'sukkos-holdAt': { x: -58, y: EK, z: 100 }, 'sukkos-trumpets': { x: g.x, y: EK + 3, z: 131.6 } });
};
export const water = p => {
  kohenPlaces(p); const { x0, x1, z0, z1 } = POOL, cz = (z0 + z1) / 2;
  p.box('stone', x0 - 1, x1 + 1, 0, 1.1, z0 - 1, z0, { solid: 1 }); p.box('stone', x0 - 1, x1 + 1, 0, 1.1, z1, z1 + 1, { solid: 1 }); p.box('stone', x0 - 1, x0, 0, 1.1, z0, z1, { solid: 1 }); p.box('stone', x1, x1 + 1, 0, 1.1, z0, z1, { solid: 1 }); // the pool of the Shiloach. It is really farther down, in the valley
  Object.assign(p.spots, { 'sukkos-start': { x: x1 + 16, z: cz + 2, yaw: Math.PI / 2 }, 'sukkos-pool': { x: x1 + 2.6, z: cz, r: 1.7 }, 'sukkos-boyAt': { x: x1 + 12, z: 415 }, 'sukkos-boy': { x: x1 + 9.6, z: 415, r: 1.9 } }); Object.assign(p.aims, { 'sukkos-pool': { x: x1 - .5, y: .7, z: cz }, 'sukkos-boyAt': { x: x1 + 12, y: 0, z: 415 } });
};
export const aravos = p => {
  kohenPlaces(p); const { EK } = p.levels, { x, z } = BROOK;
  Object.assign(p.spots, { 'sukkos-start': { x: x - 20, z: z + 1, yaw: -Math.PI / 2 }, 'sukkos-willow': { x: x - 3.6, z, r: 1.8 }, 'sukkos-callAt': { x: 14, z: 405 }, 'sukkos-call': { x: 11, z: 402, r: 2.4 }, 'sukkos-stand': { x: -57, z: 76, r: 1.8, y: EK }, 'sukkos-lulav': { x: -60.6, z: 101, r: 2, y: EK }, 'sukkos-east': { x: -17.6, z: 84, r: 3.2, y: EK }, 'sukkos-north': { x: -38, z: 54.6, r: 3.2, y: EK }, 'sukkos-west': { x: -60, z: 74, r: 3.2, y: EK }, 'sukkos-south': { x: -38, z: 130.4, r: 3.2, y: EK }, 'sukkos-friendAt': { x: -63, z: 103, y: EK } });
  Object.assign(p.aims, { 'sukkos-willow': { x: x - .6, y: 3.4, z }, 'sukkos-callAt': { x: 14, y: 0, z: 405 }, 'sukkos-stand': { x: -53.9, y: EK + .85, z: 76 }, 'sukkos-lulav': { x: -63, y: EK + 1.8, z: 101 }, 'sukkos-mizbeach': { x: -38, y: EK + 6, z: 76.5 } });
};
export const RING = [[-60, 101], [-60, 131], [-38, 131], [-17, 131], [-17, 100], [-17, 74], [-17, 54.5], [-38, 54.5], [-60, 54.5], [-60, 76]]; // all around the Mizbeach and its ramp, to the right
export const lulavs = p => {
  const { EY, EN, EK } = p.levels, top = p.spots.fireSide.y;
  Object.assign(p.spots, { 'sukkos-start': { x: 60, z: 70, yaw: Math.PI / 2, y: EN }, 'sukkos-friendAt': { x: 40, z: 70.6, y: EN }, 'sukkos-friend': { x: 42.6, z: 70.6, r: 1.9, y: EN }, 'sukkos-court': { x: -9, z: 84, r: 2, y: EY }, 'sukkos-next': { x: -9, z: 84, r: 2, y: EY }, 'sukkos-nextAt': { x: -9, z: 87, y: EY }, 'sukkos-out': { x: 20, z: 64, r: 2.2, y: EN }, 'sukkos-outAt': { x: 22.8, z: 64, y: EN } });
  Object.assign(p.aims, { 'sukkos-friendAt': { x: 40, y: EN, z: 70.6 }, 'sukkos-nextAt': { x: -9, y: EY, z: 87 }, 'sukkos-ahead': { x: -15, y: EK, z: 84 }, 'sukkos-corner': { x: CUPS[0].x, y: top + 1, z: CUPS[0].z }, 'sukkos-outAt': { x: 22.8, y: EN, z: 64 } });
};
// The Ezras Nashim at night.
export const night = p => {
  const { EN, EY } = p.levels, c = LIGHTS[0], h = EN + 47.6;
  for (const q of LIGHTS) { p.box('gold', q.x - 4.4, q.x + 4.4, h - .3, h, q.z - 4.4, q.z + 4.4, { walk: 1 }); p.guard({ x0: q.x - 1.4, x1: q.x + 1.4, z0: q.z - 1.4, z1: q.z + 1.4, y0: EN, y1: EN + 6 }); }
  // The ladders that anybody may climb. The young kohanim are busy on the others, and one has the table of the seals at its foot.
  p.ladders = [...(p.ladders || []), ...LIGHTS.flatMap((q, k) => (k ? [1, 3] : [0, 3]).map(i => { const a = i * Math.PI / 2, u = Math.cos(a), v = Math.sin(a); return { id: `sukkos-${k}${i}`, x: q.x + u * 9, z: q.z + v * 9, face: Math.atan2(u, v), y0: EN, y1: h, lean: 3.6, top: { x: q.x + u * 3.5, z: q.z + v * 3.5, y: h } }; }))];
  Object.assign(p.spots, {
    'sukkos-start': { x: 126, z: MID, yaw: Math.PI / 2, y: EN }, 'sukkos-asks': { x: 100, z: 71, r: 2, y: EN }, 'sukkos-asksAt': { x: 97.2, z: 71, y: EN }, 'sukkos-watch': { x: 88, z: MID, r: 3, y: EN }, 'sukkos-chossid': { x: 84, z: 60, r: 2, y: EN }, 'sukkos-chossidAt': { x: 81.4, z: 60, y: EN }, 'sukkos-steps': { x: 27, z: MID, r: 3, y: EN }, 'sukkos-sleep': { x: 45, z: 57, r: 2.2, y: EN }, 'sukkos-sleepAt': { x: 45, z: 54.4, y: EN }, 'sukkos-east': { x: 132, z: MID, r: 3.4, y: EN },
    'sukkos-basket': { x: 112, z: 62, r: 2, y: EN }, 'sukkos-jars': { x: 98, z: 48, r: 2, y: EN }, 'sukkos-ladder': { x: c.x + 11, z: c.z, r: 2, y: EN }, 'sukkos-high': { x: c.x + 3.5, z: c.z + 2.9, r: 1.5, y: h }, 'sukkos-nikanor': { x: 8.4, z: MID + 1.8, r: 1.8, y: EY }, 'sukkos-mate': { x: 8.4, z: MID - 1.8, y: EY }, 'sukkos-tenth': { x: 15.3, z: MID + 1.8, r: 1.3 }, 'sukkos-floor': { x: 22, z: MID + 1.8, r: 2, y: EN },
    'sukkos-rooms': { x: 9, z: 88, r: 2, y: EN }, 'sukkos-roomsAt': { x: 8.6, z: 85.2, y: EN }, 'sukkos-mystep': { x: 11, z: 73.4, r: 1.2 }, 'sukkos-loud': { x: 19, z: 78, r: 2, y: EN }, 'sukkos-loudAt': { x: 21.6, z: 78, y: EN } });
  Object.assign(p.aims, { 'sukkos-asksAt': { x: 97.2, y: EN, z: 71 }, 'sukkos-lamps': { x: c.x, y: h + 3, z: c.z }, 'sukkos-dance': { x: DANCE.x, y: EN + 2, z: DANCE.z }, 'sukkos-juggle': { x: DANCE.x, y: EN + 4, z: DANCE.z }, 'sukkos-chossidAt': { x: 81.4, y: EN, z: 60 }, 'sukkos-leviim': { x: 9, y: EN + 5, z: MID }, 'sukkos-sleepAt': { x: 45, y: EN, z: 54.4 }, 'sukkos-back': { x: 100, y: EN + 3, z: MID }, 'sukkos-basket': { x: 112, y: EN + .5, z: 59 }, 'sukkos-jars': { x: 98, y: EN + .7, z: 45.4 }, 'sukkos-ladder': { x: c.x + 8.6, y: EN + 3, z: c.z },
    'sukkos-bowl': { x: c.x + 1.77, y: h + 2, z: c.z + 1.77 }, 'sukkos-city': { x: c.x + 60, y: h - 8, z: c.z + 60 }, 'sukkos-mate': { x: 8.4, y: EY, z: MID - 1.8 }, 'sukkos-eastward': { x: 60, y: EN + 2, z: MID }, 'sukkos-roomsAt': { x: 8.6, y: EN, z: 85.2 }, 'sukkos-play': { x: 60, y: EN + 2, z: 70 }, 'sukkos-loudAt': { x: 21.6, y: EN, z: 78 } });
};
// Whoever comes by goes around the dancers, and not through them.
const AROUND = [{ x: 84, z: 49, near: 3 }, { x: 48, z: 49, near: 3 }];
export const visit = p => { night(p); Object.assign(p.routes, { steps: AROUND, east: [...AROUND].reverse() }); };
export const young = p => { night(p); p.routes.climb = []; p.routes.nikanor = [{ x: 56, z: 48, near: 3 }, { x: 26, z: MID, near: 3 }]; };
export const outside = ({ x, z }) => !(x > 5 && x < 146 && z > -5 && z < 140) && !(x < 5 && x > -90 && z > 0 && z < 135); // the Ezras Nashim and the Azarah get people of their own
