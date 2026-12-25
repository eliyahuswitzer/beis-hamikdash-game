// The masechtos of the Mishnayos view, for tests outside the browser: index.js itself needs a page.
export const MASECHTOS = await Promise.all(['yoma', 'sukkah', 'tamid', 'middos', 'bikkurim', 'pesachim', 'shekalim', 'zevachim', 'menachos', 'yechezkel'].map(async n => (await import(`../../src/packs/mishnah/${n}.js`)).default));
