// The sources of this pack, as [name, address]. Each was read in Hebrew.
const s = (book, at) => `https://www.sefaria.org/${book}.${at}`, r = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, s(book, `${c}.${h}`)], m = (name, book) => (c, h) => [`Mishnah ${name} ${c}:${h}`, s(`Mishnah_${book}`, `${c}.${h}`)];
export const bayis = r('Beis Habechirah', 'Mishneh_Torah%2C_The_Chosen_Temple'), temidin = r('Temidin Umusafin', 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings'), bias = r('Bias Hamikdash', 'Mishneh_Torah%2C_Admission_into_the_Sanctuary');
export const tamid = m('Tamid', 'Tamid'), middos = m('Middos', 'Middot'), tamid27 = ['Tamid 27a', s('Tamid', '27a')], arachin = m('Arachin', 'Arakhin');
