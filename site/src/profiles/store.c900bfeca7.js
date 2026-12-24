// The players on this device. Each one has a nickname, a color, and whatever the game saves for him.
// `src/engine/save.js` reads and writes through here, so the rest of the game only ever sees the player who is playing.
// Kept on purpose to a nickname and game progress. Never add a real name, an email, a birth date or a real age.
const KEY = 'beis-hamikdash-players', VERSION = 1, MAX = 12;
export const COLORS = ['#1f4da0', '#a3262a', '#2f6b3a', '#7a4a9c', '#b0660f', '#1f7a80', '#8c3f63', '#4d5563'], LETTERS = 16, FULL = MAX;
// What the game saved before there were players. It becomes the first player's, and the old copy is left alone.
const OLD = { prefs: 'beis-hamikdash-shitos', adventure: 'beis-hamikdash-adventure', games: 'beis-hamikdash-games' };
const RANK = ['', 'bronze', 'silver', 'gold'], obj = v => !!v && typeof v === 'object' && !Array.isArray(v), num = v => Number.isFinite(v) && v > 0 ? v : 0;
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36).padStart(2, '0')).join('');
export const tidyName = s => String(s ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, LETTERS).trim();

// ---- putting two copies of the same thing together, so that nobody loses what he earned
const most = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = Math.max(num(o[k]), num(b[k])); return o; };
const mergeLog = (a = {}, b = {}) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) { const w = o[k]; o[k] = !w ? v : { name: v.name || w.name, n: Math.max(num(w.n), num(v.n)), ok: Math.max(num(w.ok), num(v.ok)), sum: Math.max(num(w.sum), num(v.sum)), ...(num(v.best) * (w.of || 1) > num(w.best) * (v.of || 1) ? { best: v.best, of: v.of } : { best: w.best, of: w.of }) }; } return o; };
const mergeGames = (a = {}, b = {}, newer) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) { const d = o[k] ? RANK.indexOf(v?.medal || '') - RANK.indexOf(o[k]?.medal || '') : 1; if (d > 0 || (!d && newer)) o[k] = v; } return o; };
const HOW = { log: mergeLog, games: mergeGames, adventure: (a, b, newer) => { const n = newer ? b : a, o = newer ? a : b; return { ...n, xp: Math.max(num(a.xp), num(b.xp)), day: Math.max(num(a.day), num(b.day), 1), ketores: !!(a.ketores || b.ketores), done: most(o.done, n.done) }; } };
export function mergePlayer(a, b) {
  if (a.gone || b.gone) return a.gone && b.gone ? (a.gone >= b.gone ? a : b) : a.gone ? a : b; // removed is removed
  const o = { id: a.id, name: '', color: '', made: Math.min(a.made, b.made), t: Math.max(a.t, b.t), data: {}, at: {}, era: {} }, who = b.t > a.t ? b : a; o.name = who.name; o.color = who.color;
  for (const k of new Set([...Object.keys(a.data), ...Object.keys(b.data)])) {
    const ea = num(a.era[k]), eb = num(b.era[k]), newer = num(b.at[k]) > num(a.at[k]); o.era[k] = Math.max(ea, eb); o.at[k] = Math.max(num(a.at[k]), num(b.at[k]));
    o.data[k] = !(k in a.data) ? b.data[k] : !(k in b.data) ? a.data[k] : ea !== eb ? (eb > ea ? b : a).data[k] : HOW[k] && obj(a.data[k]) && obj(b.data[k]) ? HOW[k](a.data[k], b.data[k], newer) : (newer ? b : a).data[k]; // a fresh start beats what was there before it
  }
  return o;
}
export const mergeLists = (a, b) => { const m = new Map(a.map(p => [p.id, p])); for (const p of b) m.set(p.id, m.has(p.id) ? mergePlayer(m.get(p.id), p) : p); return [...m.values()].sort((x, y) => (x.made || 0) - (y.made || 0)); };
// Anything that comes from outside is checked here, since a save can be edited by hand.
export function tidyFamily(d) {
  if (!obj(d) || !(d.v <= VERSION) || !Array.isArray(d.list)) return null; const list = [];
  for (const p of d.list.slice(0, 200)) { if (!obj(p) || !/^[a-z0-9-]{6,40}$/.test(p.id)) continue; if (p.gone) { list.push({ id: p.id, gone: num(p.gone) || 1 }); continue; }
    const pick = v => Object.fromEntries(Object.entries(obj(v) ? v : {}).filter(([k]) => /^[a-z]\w{0,30}$/i.test(k))); list.push({ id: p.id, name: tidyName(p.name), color: COLORS.includes(p.color) ? p.color : COLORS[0], made: num(p.made), t: num(p.t), data: pick(p.data), at: pick(p.at), era: pick(p.era) }); }
  return { v: VERSION, fid: /^[0-9A-Z]{12}$/.test(d.fid) ? d.fid : null, list };
}

export class Store {
  constructor(box = globalThis.localStorage) {
    try { this.box = box; box.getItem(KEY); } catch { this.box = null; } this.memory = null; this.heard = new Set();
    const d = this.read(), alive = d.list.filter(p => !p.gone); if (!alive.length) { const p = this.blank('', COLORS[0]); for (const [k, old] of Object.entries(OLD)) try { const v = JSON.parse(this.box?.getItem(old)); if (obj(v)) { p.data[k] = v; p.at[k] = p.made; } } catch {} d.list.push(p); d.now = p.id; this.write(d); }
    this.id = (alive.find(p => p.id === d.now) || d.list.find(p => !p.gone)).id;
  }
  // Read again each time, so that two open tabs don't erase each other.
  read() { let d = this.memory; try { d = JSON.parse(this.box.getItem(KEY)) || d; } catch {} const f = tidyFamily(d) || { v: VERSION, fid: null, list: [] }; return { ...f, now: d?.now, saved: num(d?.saved), login: !!d?.login }; }
  write(d) { this.memory = d; try { this.box.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } }
  blank(name, color) { const t = Date.now(); return { id: newId(), name: tidyName(name), color, made: t, t, data: {}, at: {}, era: {} }; }
  tell(what) { for (const f of this.heard) f(what); }
  // ---- the player who is playing
  get(k) { return this.now()?.data[k] ?? null; }
  set(k, v) {
    const d = this.read(), p = d.list.find(q => q.id === this.id && !q.gone); if (!p) return false; const was = p.data[k];
    if (k === 'adventure' && was && (num(v.day) < num(was.day) || num(v.xp) < num(was.xp) - 50)) p.era[k] = num(p.era[k]) + 1; // he started over, or loaded an older save
    p.data[k] = v; p.at[k] = Date.now(); const ok = this.write(d); this.tell('data'); return ok;
  }
  now() { return this.list().find(p => p.id === this.id) || null; }
  // ---- everyone on this device
  list() { return this.read().list.filter(p => !p.gone); }
  title(p, i = this.list().findIndex(q => q.id === p.id)) { return p.name || `Player ${i + 1}`; }
  add(name, color) { const d = this.read(); if (d.list.filter(p => !p.gone).length >= MAX) return null; const p = this.blank(name, color); d.list.push(p); this.write(d); this.tell('list'); return p; }
  edit(id, name, color) { const d = this.read(), p = d.list.find(q => q.id === id && !q.gone); if (!p) return; Object.assign(p, { name: tidyName(name), color, t: Date.now() }); this.write(d); this.tell('list'); }
  use(id) { const d = this.read(); if (!d.list.some(p => p.id === id && !p.gone)) return false; this.id = d.now = id; this.write(d); return true; }
  remove(id) { const d = this.read(), left = d.list.filter(p => !p.gone && p.id !== id); if (!left.length) return false; d.list = d.list.map(p => p.id === id ? { id, gone: Date.now() } : p); if (this.id === id) this.id = d.now = left[0].id; this.write(d); this.tell('list'); return true; }
  // ---- the copy that is kept elsewhere
  family() { const { v, fid, list } = this.read(); return { v, fid, list }; }
  get fid() { return this.read().fid; }
  get saved() { return this.read().saved; }
  // Whether a Google login remembers the code. Only yes or no, and only on this device. Never whose login it is.
  get login() { return this.read().login; }
  mark(yes = true) { const d = this.read(); d.login = !!d.fid && yes; this.write(d); }
  link(fid, saved = Date.now()) { const d = this.read(); if (d.fid !== fid) d.login = false; d.fid = fid; d.saved = saved; this.write(d); }
  unlink() { this.link(null, 0); }
  // Takes in a copy. `whole` puts it in place of what is here. It says whether the player who is playing changed.
  take(family, whole) {
    const d = this.read(), before = JSON.stringify(d.list.find(p => p.id === this.id)?.data); d.list = whole ? family.list : mergeLists(d.list, family.list); 
    let alive = d.list.filter(p => !p.gone); if (!alive.length) { const p = this.blank('', COLORS[0]); d.list.push(p); alive = [p]; } const was = this.id; if (!alive.some(p => p.id === this.id)) this.id = d.now = alive[0].id;
    this.write(d); return was !== this.id || before !== JSON.stringify(d.list.find(p => p.id === this.id)?.data);
  }
  // Nothing has been played and nobody was named, so there is nothing to lose.
  get empty() { const l = this.list(); return l.length === 1 && !l[0].name && !num(l[0].data.adventure?.xp) && !Object.keys(l[0].data.log || {}).length && !Object.keys(l[0].data.games || {}).length; }
}
export const store = new Store();
