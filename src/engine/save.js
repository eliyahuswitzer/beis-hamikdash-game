// Everything the game remembers goes through here, so it can move to another kind of storage in one place.
// `prefs` holds the shitos the player picked. `adventure` holds progress, and has a version number so old saves can be brought up to date.
const KEYS = { prefs: 'beis-hamikdash-shitos', adventure: 'beis-hamikdash-adventure', games: 'beis-hamikdash-games' }, VERSION = 1, TAG = 'BHMK1.';
export const NEW = () => ({ v: VERSION, xp: 0, day: 1, ketores: false, done: {} });
const read = k => { try { return JSON.parse(localStorage.getItem(KEYS[k])); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(KEYS[k], JSON.stringify(v)); return true; } catch { return false; } };
const num = (v, d) => Number.isFinite(v) && v >= 0 ? Math.floor(v) : d;
const clean = d => { if (!d || typeof d !== 'object' || !(d.v <= VERSION)) return null; const n = NEW(); return { v: VERSION, xp: num(d.xp, n.xp), day: Math.max(1, num(d.day, n.day)), ketores: d.ketores === true, done: Object.fromEntries(Object.entries(d.done || {}).filter(([k, v]) => /^[\w-]{1,30}$/.test(k) && Number.isFinite(v)).map(([k, v]) => [k, num(v, 0)])) }; };
export const save = {
  prefs: () => read('prefs') || {}, setPrefs: v => write('prefs', v),
  adventure: () => clean(read('adventure')), setAdventure: v => write('adventure', v),
  games: () => read('games') || {}, setGame: (id, v) => write('games', { ...(read('games') || {}), [id]: v }),
  // A save as text, to carry to another browser or address.
  toText: a => TAG + btoa(JSON.stringify({ a, p: save.prefs(), g: Object.fromEntries(Object.entries(save.games()).map(([k, v]) => [k, v.medal])) })),
  fromText(t) { try { t = t.trim(); if (!t.startsWith(TAG)) return null; const d = JSON.parse(atob(t.slice(TAG.length))), a = clean(d.a); if (a && d.g && typeof d.g === 'object') for (const [k, m] of Object.entries(d.g)) if (/^[\w-]{1,30}$/.test(k) && ['gold', 'silver', 'bronze'].includes(m) && !save.games()[k]) save.setGame(k, { medal: m, score: null, show: '' }); return a && { adventure: a, prefs: d.p && typeof d.p === 'object' ? d.p : {} }; } catch { return null; } },
};
