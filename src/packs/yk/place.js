// Where everything of Yom Kippur stands. Coordinates in amos, as in the building.
export const MID = 67.5, BULL = { x: -64, z: 39.6 }, KALPI = { x: -20.6, z: 50 }, STANDS = [{ x: -131.8, z: 71.8 }, { x: -130, z: 71.8 }], READ = { x: 64, z: MID };
// The linen sheet is held up on the roof of Lishkas HaParvah, in front of the place of immersion (Mishnah Yoma 3:3 and 3:6, Rambam 2:3). A winding stair leads up from the chamber beside it.
export const SHEET = ({ parvah: q }) => ({ ...q.sheet, z: q.sheet.z - .5 * q.o }); // half an amah in front of its place, so that he has room to stand between it and the water
export const climb = (p, up, down) => {
  const { up: rise, down: fall } = p.parvah, [foot, door] = fall.slice(-3), back = [...fall.slice(0, -2), { ...foot, x: foot.x + (door.x - foot.x) * .6, z: foot.z - .2 * p.parvah.o }, ...fall.slice(-2)]; // one more turn at the foot of the stair, or he walks into the corner of its second flight
  for (const id of up) p.routes[id] = rise; for (const id of down) p.routes[id] = back;
};
export function places(p) {
  const { EN, EK, UL } = p.levels, q = p.parvah, roof = SHEET(p), mate = q.mid + (q.o > 0 ? 5 : -1.8), /* he pours where he is not in front of the camera at the sheet */ bull = { x: BULL.x, z: BULL.z + 1.6 };
  Object.assign(p.spots, {
    'yk-start': { x: -61, z: 112, yaw: 0, y: EK }, 'yk-startStir': { x: -66, z: 98, yaw: 0, y: EK }, 'yk-startGoat': { x: -28, z: 53, yaw: -Math.PI / 2, y: EK },
    'yk-sheet': { x: roof.x, z: roof.z - 2.3 * q.o, r: 1.9, y: q.y, near: 2.2 }, 'yk-pourAt': { x: mate, z: q.Z(5.4), y: q.y }, 'yk-pour': { x: mate - 3.2, z: q.Z(5.4), r: 1.8, y: q.y, near: 2.2 }, 'yk-bull': { x: bull.x + 2.5, z: bull.z, r: 1.5, y: EK }, 'yk-lots': { x: KALPI.x - 2, z: KALPI.z, r: 1.4, y: EK },
    'yk-azazel': { x: -16.5, z: 56.5, r: 1.4, y: EK }, 'yk-goat': { x: -30, z: 47.6, r: 1.6, y: EK }, 'yk-stirAt': { x: -74.4, z: 63.6 }, 'yk-stir': { x: -74.4, z: 66.8, r: 1.7 }, 'yk-stand': { x: -130.9, z: 69.7, r: 1.3, y: UL, near: 1.6 }, 'yk-paroches': { x: -135.2, z: MID - 1.6, r: 1.5, y: UL, near: 1.6 },
    'yk-rovad': { x: -61, z: 71, r: 1.7, y: EK }, 'yk-kafAt': { x: -61, z: 74.2, y: EK }, 'yk-parts': { x: -61.5, z: 45.4, r: 1.7, y: EK }, 'yk-partsAt': { x: -61.5, z: 42.2, y: EK }, 'yk-ne': { x: -112.3, z: 65.3, r: 1.3, y: UL }, 'yk-top': { x: -114.5, z: 69.8, r: 1.3, y: UL }, 'yk-west': { x: -56.3, z: 90.4, r: 1.7, y: EK }, 'yk-seganAt': { x: KALPI.x - 1.4, z: KALPI.z + 3, y: EK }, 'yk-roshAt': { x: KALPI.x - 1.4, z: KALPI.z - 3, y: EK },
    'yk-ishAt': { x: -14.6 - 1.2, z: 61.2, y: EK }, 'yk-ish': { x: -18.6, z: 61.2, r: 1.7, y: EK }, 'yk-read': { x: READ.x, z: READ.z, r: 1.6, y: EN }, 'yk-seferAt': { x: READ.x + .2, z: READ.z - 3, y: EN }, 'yk-roshK': { x: READ.x - .6, z: READ.z - 5.6, y: EN }, 'yk-chazan': { x: READ.x - 1.4, z: READ.z - 8.2, y: EN }, 'yk-walk': { x: 86, z: MID, r: 3, y: EN } });
  Object.assign(p.aims, { 'yk-sheet': { x: roof.x, y: q.y + 2, z: roof.z + 1.3 * q.o }, 'yk-bull': { x: bull.x, y: EK + 2.6, z: bull.z }, 'yk-lots': { x: KALPI.x, y: EK + 1.9, z: KALPI.z }, 'yk-azazel': { x: -18.8, y: EK + 1.9, z: 56.5 }, 'yk-goat': { x: -30, y: EK + 1.4, z: 45 }, 'yk-stirAt': { x: -74.4, y: UL, z: 63.6 }, 'yk-paroches': { x: -138, y: UL + 2.6, z: MID - 1.6 },
    'yk-stand': { x: -130.9, y: UL + 1.65, z: 71.8 }, 'yk-kafAt': { x: -61, y: EK, z: 74.2 }, 'yk-partsAt': { x: -61.5, y: EK, z: 42.2 }, 'yk-gold': { x: -114.5, y: UL + 2.1, z: MID }, 'yk-west': { x: -53.7, y: EK + .8, z: 90.4 }, 'yk-ishAt': { x: -15.8, y: EK, z: 61.2 }, 'yk-pourAt': { x: mate, y: q.y, z: q.Z(5.4) }, 'yk-seferAt': { x: READ.x + .2, y: EN, z: READ.z - 3 }, 'yk-people': { x: READ.x + 12, y: EN + 2, z: READ.z } });
  p.aims['yk-menorah'] = { ...p.aims.menorah5, lamps: [...p.aims.menorah5.lamps, ...p.aims.menorah2.lamps] };
  for (const s of STANDS) { p.box('gold', s.x - .12, s.x + .12, UL, UL + 1.45, s.z - .12, s.z + .12); p.box('gold', s.x - .4, s.x + .4, UL + 1.45, UL + 1.6, s.z - .4, s.z + .4); p.guard({ x0: s.x - .4, x1: s.x + .4, z0: s.z - .4, z1: s.z + .4, y0: UL, y1: UL + 2 }); } // the two golden stands for the bowls. Where in the Heichal they stood is a guess
}
export const court = p => { places(p); const { EK, EY, EN, UL } = p.levels;
  Object.assign(p.spots, { 'yk-court': { x: -6.6, z: 52, r: 1.6, yaw: Math.PI / 2, y: EY }, 'yk-friendAt': { x: -6.4, z: 55, y: EY }, 'yk-listen': { x: READ.x + 11.6, z: READ.z + 1, r: 1.8, y: EN }, 'yk-friend2At': { x: READ.x + 12.4, z: READ.z + 4, y: EN } });
  Object.assign(p.aims, { 'yk-friendAt': { x: -6.4, y: EY, z: 55 }, 'yk-friend2At': { x: READ.x + 12.4, y: EN, z: READ.z + 4 }, 'yk-door': { x: -77, y: UL + 2.6, z: MID }, 'yk-reader': { x: READ.x, y: EN + 2.4, z: READ.z }, 'yk-ground': { x: -10, y: EY, z: 52 } }); };
export const inside = ({ x, z }) => x > 5 && !(x > 56 && x < 94 && z > 54 && z < 82); // the pack has its own people in the Azarah, and room for the reading
