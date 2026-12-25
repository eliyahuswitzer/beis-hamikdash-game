// The sources of both packs, as [name, address]. Each was read in Hebrew.
const s = (book, at) => `https://www.sefaria.org/${book}.${at}`, r = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, s(book, `${c}.${h}`)], m = (name, book) => (c, h) => [`Mishnah ${name} ${c}:${h}`, s(`Mishnah_${book}`, `${c}.${h}`)];
export const klei = r('Klei Hamikdash', 'Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein'), temidin = r('Temidin Umusafin', 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings'), bayis = r('Beis Habechirah', 'Mishneh_Torah%2C_The_Chosen_Temple'),
  bias = r('Bias Hamikdash', 'Mishneh_Torah%2C_Admission_into_the_Sanctuary'), maaseh = r("Ma'aseh Hakorbanos", 'Mishneh_Torah%2C_Sacrificial_Procedure'), tefillah = r('Tefillah', 'Mishneh_Torah%2C_Prayer_and_the_Priestly_Blessing');
export const issurei = r('Issurei Mizbeach', 'Mishneh_Torah%2C_Things_Forbidden_on_the_Altar'), shekalim = m('Shekalim', 'Shekalim');
export const tamid = m('Tamid', 'Tamid'), middos = m('Middos', 'Middot');
export const arachin = ['Arachin 11b', s('Arakhin', '11b')], tehillim = c => [`Tehillim ${c}`, s('Psalms', c)];
export const yoma = d => [`Yoma ${d}`, s('Yoma', d)], melachim = r('Melachim', 'Mishneh_Torah%2C_Kings_and_Wars'), yomaMishnah = m('Yoma', 'Yoma');
export const shmuel = (c, h) => [`Shmuel I ${c}:${h}`, s('I_Samuel', `${c}.${h}`)], brachos = d => [`Brachos ${d}`, s('Berakhot', d)];
