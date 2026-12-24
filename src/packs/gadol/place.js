// The places and people that the Kohen Gadol's missions add to Bayis Sheini.
export const MID = 67.5;
export const helpers = new Map(); // the people of the running mission, for the scenes
export function common(p) {
  const L = p.levels, eitz = p.labels.find(l => l.t === 'Lishkas HaEitz') || { x: -128, side: -1 }, S = eitz.side < 0 ? 0 : 135, o = eitz.side < 0 ? 1 : -1, T = p.levels;
  // His chamber, Lishkas Parhedrin, is the wood chamber behind Lishkas HaGazis (Rambam, Beis Habechirah 5:17).
  p.box('cedar', eitz.x - 2.5, eitz.x + 2.5, L.EK, L.EK + 9, Math.min(S, S + o * .3), Math.max(S, S + o * .3)); p.box('gold', eitz.x - 3, eitz.x + 3, L.EK + 9, L.EK + 9.6, Math.min(S, S + o * .45), Math.max(S, S + o * .45));
  // Two chambers at Nikanor: Pinchas the dresser on the right, and the makers of the chavitin on the left. Which side of the wall their doors were on is a guess.
  for (const z of [MID - 15, MID + 15]) { p.box('cedar', -.3, 0, L.EY, L.EY + 8, z - 2.2, z + 2.2); p.box('gold', -.45, 0, L.EY + 8, L.EY + 8.6, z - 2.8, z + 2.8); }
  p.box('cedar', -1.7, -.4, L.EY + 1.4, L.EY + 1.65, MID - 21.5, MID - 18, { solid: 1 }); for (const z of [MID - 21.2, MID - 18.3]) p.box('cedar', -1.5, -.6, L.EY, L.EY + 1.4, z - .12, z + .12);
  Object.assign(p.spots, { gadolStart: { x: eitz.x, z: S + o * 5, yaw: -Math.PI / 2, y: L.EK }, 'gadol-dresser': { x: -3.6, z: MID - 17, r: 2.6, y: L.EY }, ulamSteps: { x: -76.9, z: MID, r: 3, y: L.UL }, 'gadol-ramp': { x: -38, z: L.AZ + 44, r: 3.2 }, 'gadol-se': corner(p, 1, 1), 'gadol-ne': corner(p, 1, -1), 'gadol-nw': corner(p, -1, -1) });
  Object.assign(p.aims, { 'gadol-people': { x: -20, y: L.EY + 3, z: MID }, 'gadol-dresser': { x: -.6, y: L.EY + 2.5, z: MID - 17 } });
  // Where the chavitin wait: on the lower half of the ramp, on its west side (Mishnah Tamid 4:3).
  const r = p.ramps.find(q => q.src === 'ramp') || p.ramps.at(-1), z = r.zLow + (r.zHigh - r.zLow) * .3, y = r.y0 + (r.y1 - r.y0) * .3;
  p.spots['gadol-kevesh'] = { x: -41.6, z: z + 1.6, r: 2.4 }; p.aims['gadol-kevesh'] = { x: -44, y: y + .05, z };
  return { L: T, o, S };
}
const corner = (p, sx, sz) => { const h = p.horn(-38 + sx, p.levels.AZ + 16 + sz); return { x: h.x - sx * 2.2, z: h.z - sz * 2.2, r: 2.4 }; };
