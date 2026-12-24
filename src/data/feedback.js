// Where players leave feedback and ideas. The box in the game sends to this form in the background, and the form itself is the way out when that fails.
// The buttons stay hidden while `form` is empty. `kind`, `text` and `where` are the form's ids for its three questions.
export const FEEDBACK = { form: 'https://docs.google.com/forms/d/e/1FAIpQLSec7c3oBOo0vFB-BZa9Bej-HhkqBKCdWkHxDXLQmN2hp7KKsg', kind: 'entry.1961513012', text: 'entry.302541283', where: 'entry.2038768521' };
// What it can be about. The first three are the form's own choices, word for word. The last one goes to its "Other".
export const KINDS = ['Something is broken', 'An idea', 'A halachic correction', 'Something else'];
export const VERSION = 'v13.1';
export function answers(where, kind = '', text = '') {
  const a = new URLSearchParams(), other = kind === KINDS[3];
  if (kind) a.set(FEEDBACK.kind, other ? '__other_option__' : kind); if (other) a.set(`${FEEDBACK.kind}.other_option_response`, kind);
  if (text) a.set(FEEDBACK.text, text); a.set(FEEDBACK.where, `${VERSION}, ${where}`); return a;
}
// The form with the same answers filled in. An address can't be very long, so a long text stays out of it.
export const formLink = (where, kind, text) => { const full = `${FEEDBACK.form}/viewform?usp=pp_url&${answers(where, kind, text)}`; return full.length < 6000 ? { url: full, whole: true } : { url: `${FEEDBACK.form}/viewform?usp=pp_url&${answers(where, kind)}`, whole: false }; };
