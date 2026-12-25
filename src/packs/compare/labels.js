// The name and the address of a source, from its address on Sefaria: "Rashi_on_Ezekiel.41.12" is "Rashi, Yechezkel 41:12".
const BOOKS = { Exodus: 'Shemos', Leviticus: 'Vayikra', Numbers: 'Bamidbar', I_Kings: 'Melachim I', II_Kings: 'Melachim II', I_Chronicles: 'Divrei Hayamim I', II_Chronicles: 'Divrei Hayamim II', Ezekiel: 'Yechezkel', Jeremiah: 'Yirmiyahu', Ezra: 'Ezra', Haggai: 'Chaggai',
  Middot: 'Middos', Arakhin: 'Arachin', Taanit: 'Taanis', Kelim: 'Keilim', Bava_Batra: 'Bava Basra', Menachot: 'Menachos', Horayot: 'Horayos',
  'Mishneh_Torah,_The_Chosen_Temple': 'Rambam, Beis HaBechirah', 'Mishneh_Torah,_Vessels_of_the_Sanctuary_and_Those_who_Serve_Therein': 'Rambam, Klei HaMikdash', 'Mishneh_Torah,_Kings_and_Wars': 'Rambam, Melachim', 'Mishneh_Torah,_Sacrificial_Procedure': "Rambam, Ma'aseh HaKorbanos", The_Third_Beit_HaMikdash: 'Tzuras HaBayis' };
const name = b => { const on = /^(\w+?)_on_(.+)$/.exec(b); return on ? `${on[1]}, ${name(on[2])}` : BOOKS[b] || (b.startsWith('Mishnah_') ? `Mishnah ${name(b.slice(8))}` : b.replace(/_/g, ' ')); };
// A daf has a third number, the paragraph on Sefaria. It is left out of the name and kept in the address.
export const label = ref => { const [b, a, v] = ref.split('.'); return `${name(b)} ${/[ab]$/.test(a) || !v ? a : `${a}:${v}`}`; };
export const address = ref => `https://www.sefaria.org/${ref.replace(/,/g, '%2C')}`;
