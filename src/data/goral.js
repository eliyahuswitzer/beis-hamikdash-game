// The words, names and numbers of the goral. The procedure follows the Rambam, Hilchos Temidin Umusafin 4:1-4.
export const NAMES = ['Aviya', 'Eliezer', 'Isamar', 'Pinchas', 'Uzi', 'Zerachya', 'Merayos', 'Amaryah', 'Achituv', 'Tzadok', 'Achimaatz', 'Azaryah', 'Yochanan', 'Shalum', 'Chilkiyah', 'Serayah', 'Yehotzadak', 'Yeshua'];
export const NUMBERS = [80, 100];
const url = (b, r) => `https://www.sefaria.org/${b}.${r}`, T = 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings';
export const SRC = { how: ['Rambam, Temidin Umusafin 4:3', url(T, '4.3')], fingers: ['Rambam, Temidin Umusafin 4:4', url(T, '4.4')], thumb: ['Yoma 23a', url('Yoma', '23a')], where: ['Rambam, Temidin Umusafin 4:1', url(T, '4.1')], officer: ['Rambam, Klei Hamikdash 7:1', url('Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein', '7.1')] };
export const FINGERS = [{ n: 1, text: 'One finger' }, { n: 2, text: 'Two fingers' }, { n: 3, text: 'Three fingers' }, { n: 0, text: 'A thumb' }];
// Who ends the count. It begins with `start`, goes around over the fingers, and stops at `total`. Returns every stop on the way.
export function count(fingers, start, total) { const stops = []; let sum = 0, i = start; if (!fingers.some(f => f > 0)) return stops; while (sum < total) { if (fingers[i] > 0) { sum = Math.min(total, sum + fingers[i]); stops.push({ i, sum }); } i = (i + 1) % fingers.length; } return stops; }
