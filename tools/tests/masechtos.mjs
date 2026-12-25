// The masechtos of the Mishnayos view, for tests outside the browser: index.js itself needs a page.
export const MASECHTOS = await Promise.all(['yoma', 'sukkah', 'tamid'].map(async n => (await import(`../../src/packs/mishnah/${n}.js`)).default));
