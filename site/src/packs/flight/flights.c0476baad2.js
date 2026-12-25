// Camera flights for the Beis Hamikdash and Mishkan.
// Coordinates come directly from game/src/data/buildings/bayis-sheini.js,
// game/src/engine/world.js, and game/src/packs/{mishkan,rishon,shlishi}/layout.js.
// +x is east, +z is south, y is up, 1 unit = 1 amah (48 cm).
// Red-line safety: Bayis Sheini never passes x = -134 (sheini-heichal stops at x = -108);
// Mishkan, Bayis Rishon, and Bayis Shlishi stay strictly outside their inner sanctuary buildings.

export const FLIGHTS = {
  // 1. Sunrise approach from Har HaZeisim's olive terraces across Kidron Valley and east wall
  //    down to man's eye height in Ezras Nashim looking up the 15 semicircular steps & rising Heichal.
  'sheini-arrival': {
    building: 'Bayis Sheini',
    hour: 0.3,
    seconds: 22,
    keys: [
      { t: 0.00, pos: [505, 134, 136], look: [-35, 42, 67.5], fov: 46, focus: 430 },
      { t: 0.22, pos: [360, 86, 108],  look: [-48, 40, 67.5], fov: 48, focus: 330 },
      { t: 0.44, pos: [232, 47, 84],   look: [-52, 38, 67.5], fov: 50, focus: 220 },
      { t: 0.58, pos: [172, 43, 74],   look: [-48, 36, 67.5], fov: 52, focus: 165 },
      { t: 0.70, pos: [128, 39, 71],   look: [-46, 36, 67.5], fov: 54, focus: 120 },
      { t: 0.83, pos: [88, 19.5, 69.5],look: [-46, 36, 67.5], fov: 56, focus: 76 },
      { t: 0.93, pos: [66, 11.4, 68.2],look: [-46, 36, 67.5], fov: 58, focus: 56 },
      { t: 1.00, pos: [55, 9.4, 67.5], look: [-48, 37, 67.5], fov: 58, focus: 48 },
    ],
  },

  // 2. Through bronze Shaar Nikanor at eye height, lifting smoothly past the Mizbeach & ramp's east side
  //    to a balanced wide composition of the entire 100-amah Heichal front with altar fire & vertical smoke.
  'sheini-azarah': {
    building: 'Bayis Sheini',
    hour: 2,
    seconds: 16,
    keys: [
      { t: 0.00, pos: [11.5, 16.7, 67.5],  look: [-42, 23.0, 69.0], fov: 54, focus: 46 },
      { t: 0.15, pos: [2.0, 16.7, 67.5],   look: [-44, 24.5, 72.0], fov: 54, focus: 42 },
      { t: 0.32, pos: [-8.8, 20.8, 76.0],  look: [-44, 27.5, 76.5], fov: 56, focus: 36 },
      { t: 0.50, pos: [-11.8, 26.2, 98.0], look: [-46, 30.0, 77.5], fov: 58, focus: 42 },
      { t: 0.68, pos: [-17.5, 30.5, 114.5],look: [-54, 39.0, 75.5], fov: 62, focus: 58 },
      { t: 0.85, pos: [-9.0, 39.5, 116.0], look: [-68, 53.0, 74.5], fov: 68, focus: 80 },
      { t: 1.00, pos: [-2.5, 45.5, 114.0], look: [-76, 61.5, 74.0], fov: 72, focus: 88 },
    ],
  },

  // 3. Reverent slow glide up the twelve Ulam steps and through the parted curtains into the golden Heichal,
  //    stopping cleanly at x = -108 with the Paroches far away (30 amos) and closed.
  'sheini-heichal': {
    building: 'Bayis Sheini',
    hour: 2.5,
    seconds: 14,
    keys: [
      { t: 0.00, pos: [-61.0, 20.6, 67.5], look: [-92.0, 33.5, 67.5],  fov: 54, focus: 28 },
      { t: 0.24, pos: [-72.0, 24.0, 67.5], look: [-96.0, 30.5, 67.5],  fov: 54, focus: 24 },
      { t: 0.48, pos: [-83.5, 26.2, 67.5], look: [-114.0, 28.0, 67.5], fov: 52, focus: 22 },
      { t: 0.74, pos: [-96.0, 25.8, 67.5], look: [-120.0, 26.4, 67.5], fov: 52, focus: 20 },
      { t: 1.00, pos: [-108.0, 25.6, 67.5],look: [-122.0, 26.2, 67.5], fov: 52, focus: 14 },
    ],
  },

  // 4. Night watch: the blazing Mizbeach fire bathes the court and Heichal in warm amber under stars.
  'sheini-night': {
    building: 'Bayis Sheini',
    hour: 14,
    seconds: 12,
    keys: [
      { t: 0.00, pos: [-56.0, 25.8, 43.0], look: [-37.0, 33.5, 76.5], fov: 58, focus: 38 },
      { t: 0.34, pos: [-32.0, 27.0, 42.0], look: [-38.0, 34.5, 76.5], fov: 58, focus: 35 },
      { t: 0.68, pos: [-13.5, 29.0, 60.0], look: [-42.0, 35.5, 76.0], fov: 60, focus: 36 },
      { t: 1.00, pos: [-12.5, 32.5, 88.0], look: [-48.0, 37.5, 73.0], fov: 62, focus: 42 },
    ],
  },

  // 5. Dawn glide low over the desert tents of the Leviim, rising smoothly over the east hangings
  //    into a golden dawn reveal of the Mishkan courtyard (strictly outside the Ohel Moed).
  'mishkan-dawn': {
    building: 'Mishkan',
    hour: 0.2,
    seconds: 18,
    keys: [
      { t: 0.00, pos: [198, 7.6, 52],  look: [-35, 11.5, 25], fov: 50, focus: 135 },
      { t: 0.28, pos: [132, 8.2, 38],  look: [-40, 10.5, 25], fov: 50, focus: 102 },
      { t: 0.56, pos: [58, 12.2, 31],  look: [-44, 10.0, 25], fov: 52, focus: 76 },
      { t: 0.78, pos: [12, 20.2, 32],  look: [-48, 9.5, 25],  fov: 55, focus: 56 },
      { t: 1.00, pos: [-10, 20.6, 40], look: [-52, 9.5, 25],  fov: 58, focus: 45 },
    ],
  },

  // 6. Bayis Rishon: low past the twelve bronze oxen of the Yam and wheeled stands (clear of kohenStart),
  //    centering on the open Ulam entrance and rising up Yachin and Boaz to their ornate capitals.
  'rishon-reveal': {
    building: 'Bayis Rishon',
    hour: 3,
    seconds: 16,
    keys: [
      { t: 0.00, pos: [-55.0, 18.2, 123.5], look: [-70.0, 19.8, 113.0], fov: 48, focus: 18 },
      { t: 0.24, pos: [-59.4, 20.2, 107.0], look: [-70.0, 20.8, 112.0], fov: 48, focus: 13 },
      { t: 0.44, pos: [-59.5, 22.4, 86.0],  look: [-85.0, 27.5, 70.5],  fov: 52, focus: 30 },
      { t: 0.64, pos: [-60.8, 25.0, 68.5],  look: [-86.0, 28.5, 67.5],  fov: 50, focus: 26 },
      { t: 0.84, pos: [-61.5, 33.0, 67.5],  look: [-86.0, 36.5, 67.5],  fov: 48, focus: 25 },
      { t: 1.00, pos: [-59.0, 38.2, 67.5],  look: [-86.0, 41.2, 67.5],  fov: 50, focus: 27 },
    ],
  },

  // 7. Bayis Shlishi (Yechezkel's vision): sweeping over the geometric outer court and tall gates
  //    into a symmetrical inner-court reveal of the full 100-amah Heichal and Mizbeach (outside the Heichal).
  'shlishi-reveal': {
    building: 'Bayis Shlishi',
    hour: 3,
    seconds: 16,
    keys: [
      { t: 0.00, pos: [145, 76, 146], look: [-42, 34, 50], fov: 54, focus: 195 },
      { t: 0.28, pos: [84, 58, 112],  look: [-48, 36, 50], fov: 56, focus: 140 },
      { t: 0.56, pos: [30, 44, 84],   look: [-56, 40, 50], fov: 58, focus: 92 },
      { t: 0.80, pos: [-4, 35, 70],   look: [-74, 48, 50], fov: 62, focus: 76 },
      { t: 1.00, pos: [-4, 34, 58],   look: [-88, 53, 50], fov: 64, focus: 84 },
    ],
  },

  // 8. Hero portrait: low dignified arc around the kohen north-east of the Mizbeach,
  //    tilted gently upward so his white honeycomb tunic, embroidered belt, and hat stand against open sky.
  'kohen-hero': {
    building: 'Bayis Sheini',
    hour: 2.5,
    seconds: 6,
    keys: [
      { t: 0.00, pos: [-15.8, 16.68, 48.2], look: [-19.0, 18.72, 51.5], fov: 44, focus: 4.8 },
      { t: 0.34, pos: [-17.8, 16.66, 46.8], look: [-19.0, 18.76, 51.5], fov: 43, focus: 4.9 },
      { t: 0.68, pos: [-20.4, 16.66, 46.8], look: [-19.0, 18.76, 51.5], fov: 42, focus: 4.9 },
      { t: 1.00, pos: [-22.4, 16.70, 48.2], look: [-19.0, 18.72, 51.5], fov: 42, focus: 4.8 },
    ],
  },

  // 9. Sunset farewell: smooth pull-back and crane-up from the Azarah over Shaar Nikanor,
  //    keeping the blazing Mizbeach fire, straight smoke column, and entire Heichal roof framed in rose-gold dusk.
  'end-day': {
    building: 'Bayis Sheini',
    hour: 11.7,
    seconds: 12,
    keys: [
      { t: 0.00, pos: [-14, 24.5, 58.0], look: [-58, 38.0, 72.0], fov: 58, focus: 48 },
      { t: 0.28, pos: [-4, 41.0, 62.0],  look: [-64, 47.0, 70.0], fov: 60, focus: 68 },
      { t: 0.54, pos: [18, 56.0, 68.0],  look: [-66, 52.0, 68.5], fov: 62, focus: 96 },
      { t: 0.78, pos: [66, 74.0, 78.0],  look: [-62, 53.0, 67.5], fov: 62, focus: 145 },
      { t: 1.00, pos: [132, 92.0, 90.0], look: [-58, 52.0, 67.5], fov: 62, focus: 205 },
    ],
  },
};
