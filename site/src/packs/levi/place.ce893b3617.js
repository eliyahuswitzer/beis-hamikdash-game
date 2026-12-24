// The places, people and small pieces of building that the Levi's missions add to Bayis Sheini.
export const MID = 67.5;
// People of the running mission, by id, so that a scene can move them.
export const helpers = new Map();
export function common(p) {
  const L = p.levels, d = { x: -12, z: MID - 18, r: 2.6, y: L.EY + (L.EK > L.EY ? 1 : 0) };
  // The Leviim kept their instruments in rooms under the Ezras Yisrael that opened into the Ezras Nashim (Middos 2:6). Their place along that wall is a guess.
  for (const z of [MID + 22, MID - 22]) { p.box('cedar', 5, 5.35, L.EN, L.EN + 6, z - 2, z + 2, { solid: 1 }); p.box('stone', 5, 5.6, L.EN + 6, L.EN + 6.7, z - 2.8, z + 2.8); }
  p.box('cedar', 6.2, 7.6, L.EN + 1.3, L.EN + 1.5, MID + 25.4, MID + 28.6, { solid: 1 }); for (const z of [MID + 25.6, MID + 28.4]) p.box('cedar', 6.3, 7.5, L.EN, L.EN + 1.3, z - .15, z + .15);
  Object.assign(p.spots, { leviStart: { x: 34, z: MID + 20, r: 4, yaw: Math.PI / 2 }, 'levi-chamber': { x: 9.6, z: MID + 27, r: 2.4, y: L.EN }, 'levi-friend': { x: 22, z: MID + 12, r: 3, y: L.EN }, 'levi-gatekeeper': { x: 9.5, z: MID + 5, r: 5, y: L.EY }, duchan: d, 'levi-segan': { x: -51.2, z: L.AZ + 24.6 }, 'levi-cymbal': { x: -18, z: d.z + 6 }, 'levi-w1': { x: 27, z: MID + 17 }, 'levi-w2': { x: 20, z: MID + 11 }, 'levi-w3': { x: 7.4, z: MID + 6.6 }, 'levi-inside': { x: -4, z: MID - 6, r: 5, y: L.EY } });
  Object.assign(p.aims, { 'levi-shelf': { x: 6.9, y: L.EN + 1.5, z: MID + 27 } });
  return d;
}
// Eleven more Leviim on the duchan. With the player they are twelve, and fewer than twelve do not sing (Rambam, Klei Hamikdash 3:3).
export function choir(p, d) { p.leviim = Array.from({ length: 11 }, (_, i) => [d.x + (i % 2 ? .1 : -.1), d.z + (i < 5 ? i - 5 : i - 4) * 2.1]); p.people = p.people.filter(q => !(q[0] < d.x - 3 && q[0] > d.x - 14 && Math.abs(q[1] - d.z) < 9)); // nobody stands in front of them
  for (const [x, z] of p.leviim) p.people.push([x, z, 'levi', 180]); }
