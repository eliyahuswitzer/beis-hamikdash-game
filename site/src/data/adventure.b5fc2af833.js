// The adventure: a kohen who gains experience. `xp` is what a rank takes, and `opens` is what it lets the player choose.
// These ranks belong to the game. In halachah, experience never makes anyone fit for avodah, and the hub says so.
export const RANKS = [
  { name: 'New to the avodah', xp: 0, opens: ['olah'] },
  { name: 'Trusted with shelamim', xp: 140, opens: ['shelamim'] },
  { name: 'Trusted with chatas and asham', xp: 320, opens: ['sin'] },
  { name: 'Called to the first goral', xp: 500, opens: ['lot1'] },
  { name: 'Called to the second goral', xp: 640, opens: ['lot2'] },
  { name: 'Called to every goral', xp: 820, opens: ['lot3', 'lot4'] },
  { name: 'Memuneh over the goralos', xp: 1100, opens: ['lead'] },
];
export const TASKS = [
  { id: 'olah', name: "Bring a Yisrael's olah", types: ['olah'] },
  { id: 'shelamim', name: 'Bring shelamim or a todah', types: ['shelamim', 'todah'] },
  { id: 'sin', name: 'Bring a chatas or an asham', types: ['chatas', 'asham'] },
  { id: 'morning', name: 'Go to the morning goralos', from: 'lot1', what: 'Win an avodah of the daily tamid, and then do it' },
  { id: 'lead', name: 'Run the goral as the memuneh', what: 'Work out who won, and count it before everyone' },
];
export const LOST = 15, LEAD = 40, STEADY = 5, THUMB = -10; // experience for joining a goral and not winning, for running one correctly, for counting it with a steady beat, and for a thumb
export const NOTE = 'The ranks are only part of the game. In halachah, experience does not make a kohen fit, and every kohen of the beis av may join the goralos.';
export const rank = xp => RANKS.findLastIndex(r => xp >= r.xp);
export const opened = xp => new Set(RANKS.slice(0, rank(xp) + 1).flatMap(r => r.opens));
export const needs = id => RANKS.find(r => r.opens.includes(id))?.xp ?? 0;
