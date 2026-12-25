// Where the stories are told. Coordinates in amos, as in the building.
export const MID = 67.5;
// The talks before the avodah are in the Ezras Nashim, near the steps up to Shaar Nikanor, and those after it in the Ezras Yisrael.
export function places(p) {
  const { EN, EY, EK, UL } = p.levels;
  Object.assign(p.spots, { 'un-start': { x: 66, z: MID, yaw: Math.PI / 2, y: EN }, 'un-tale': { x: 53.6, z: 71, r: 3, y: EN }, 'un-court': { x: -6.8, z: 56, r: 2.4, y: EY }, 'un-gate': { x: 2.9, z: MID, r: 1.7, y: EY },
    'un-paroches': { x: -135.2, z: MID - 1.6, r: 1.5, y: UL, near: 1.6 }, 'un-ne': { x: -114.9, z: 69.6, r: 1.3, y: UL }, 'un-west': { x: -56.3, z: 90.4, r: 1.7, y: EK } });
  Object.assign(p.aims, { 'un-tale': { x: 49, y: EN + 2.4, z: 71 }, 'un-court': { x: -10.8, y: EY + 2.4, z: 56 }, 'un-gate': { x: 7, y: EY + 2, z: MID }, 'un-paroches': { x: -138, y: UL + 2.6, z: MID - 1.6 }, 'un-gold': { x: -114.5, y: UL + 2.1, z: MID }, 'un-west': { x: -53.7, y: EK + .8, z: 90.4 } });
}
// Nobody of the crowd stands where a story is told.
export const clear = q => [[51, 71], [-9, 56], [8, MID]].every(([x, z]) => Math.hypot(q.x - x, q.z - z) > 9);
