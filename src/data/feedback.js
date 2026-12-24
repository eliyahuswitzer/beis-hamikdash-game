// Where players leave feedback and ideas: a form that opens in a new tab, so it works wherever the game is hosted.
// The button stays hidden while `url` is empty. `whereField` is the form's id for its "Where in the game" question, such as entry.123.
export const FEEDBACK = { url: 'https://docs.google.com/forms/d/e/1FAIpQLSec7c3oBOo0vFB-BZa9Bej-HhkqBKCdWkHxDXLQmN2hp7KKsg/viewform?usp=pp_url', whereField: 'entry.2038768521' };
export const VERSION = 'v10.1';
export const feedbackLink = where => { if (!FEEDBACK.url) return ''; const u = new URL(FEEDBACK.url); if (FEEDBACK.whereField) u.searchParams.set(FEEDBACK.whereField, `${VERSION}, ${where}`); return u.href; };
