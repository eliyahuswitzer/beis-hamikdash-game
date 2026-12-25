import { translate } from '../data/words.js';
// The language on the screen: 'mixed' is English with the Hebrew words in Hebrew letters, and it is what a new player gets.
// The game itself is written in English everywhere. T() turns a finished line into the player's language, just before it is shown.
export const LANGS = [['mixed', 'English + עברית'], ['en', 'English'], ['he', 'עברית']];
let now = 'mixed'; const still = [];
export const mode = () => now, T = t => typeof t === 'string' ? translate(t, now) : t;
export function setLang(m) {
  now = LANGS.some(l => l[0] === m) ? m : 'mixed'; document.documentElement.lang = now === 'he' ? 'he' : 'en'; document.body.dir = now === 'he' ? 'rtl' : 'ltr';
  if (!still.length) for (const n of document.querySelectorAll('[data-t]')) still.push([n, n.dataset.t || n.textContent, n.getAttribute('aria-label')]);
  for (const [n, t, a] of still) { if (n.dataset.t !== '-') n.textContent = T(t); if (a) n.setAttribute('aria-label', T(a)); }
}
