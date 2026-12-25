import { store } from '../profiles/store.js';
// Everything the game remembers goes through here, so it can move to another kind of storage in one place.
// `prefs` holds the shitos the player picked. `adventure` holds progress, and has a version number so old saves can be brought up to date.
const RUN = 'beis-hamikdash-running-', VERSION = 1, TAG = 'BHMK1.';
export const NEW = () => ({ v: VERSION, xp: 0, day: 1, ketores: false, done: {} });
const read = k => store.get(k), write = (k, v) => store.set(k, v); // the player who is playing, on this device
const num = (v, d) => Number.isFinite(v) && v >= 0 ? Math.floor(v) : d;
const clean = d => { if (!d || typeof d !== 'object' || !(d.v <= VERSION)) return null; const n = NEW(); return { v: VERSION, xp: num(d.xp, n.xp), day: Math.max(1, num(d.day, n.day)), ketores: d.ketores === true, done: Object.fromEntries(Object.entries(d.done || {}).filter(([k, v]) => /^[\w-]{1,30}$/.test(k) && Number.isFinite(v)).map(([k, v]) => [k, num(v, 0)])) }; };
export const save = {
  prefs: () => read('prefs') || {}, setPrefs: v => write('prefs', v),
  clock: () => { const v = read('clock'); return Number.isFinite(v) ? v : null; }, setClock: v => write('clock', v), // how fast the day goes
  character: () => read('character') || {}, setCharacter: v => write('character', v), // how the player's figure looks and sounds
  adventure: () => clean(read('adventure')), setAdventure: v => write('adventure', v),
  games: () => read('games') || {}, setGame: (id, v) => write('games', { ...(read('games') || {}), [id]: v }),
  // The mission that is running, on this device only: too much to send, and of use only here. A save of another player waits for him.
  running() { try { const d = JSON.parse(localStorage.getItem(RUN + store.id)); return d?.v === 1 ? d : null; } catch { return null; } },
  // A task that was left for a new one. It waits until the player goes back to it, or leaves another one.
  aside() { try { const d = JSON.parse(localStorage.getItem(RUN + store.id + '-aside')); return d?.v === 1 ? d : null; } catch { return null; } },
  setAside(d) { try { if (d) localStorage.setItem(RUN + store.id + '-aside', JSON.stringify({ ...d, v: 1 })); else localStorage.removeItem(RUN + store.id + '-aside'); } catch {} },
  setRunning(d) { try { if (d) localStorage.setItem(RUN + store.id, JSON.stringify({ v: 1, ...d })); else localStorage.removeItem(RUN + store.id); } catch {} },
  // A save as text, to carry to another browser or address.
  toText: a => TAG + btoa(JSON.stringify({ a, p: save.prefs(), g: Object.fromEntries(Object.entries(save.games()).map(([k, v]) => [k, v.medal])) })),
  fromText(t) { try { t = t.trim(); if (!t.startsWith(TAG)) return null; const d = JSON.parse(atob(t.slice(TAG.length))), a = clean(d.a); if (a && d.g && typeof d.g === 'object') for (const [k, m] of Object.entries(d.g)) if (/^[\w-]{1,30}$/.test(k) && ['gold', 'silver', 'bronze'].includes(m) && !save.games()[k]) save.setGame(k, { medal: m, score: null, show: '' }); return a && { adventure: a, prefs: d.p && typeof d.p === 'object' ? d.p : {} }; } catch { return null; } },
};
