// What each player has done, and what there is to do. The progress screen is drawn from this.
import { MISSIONS, ROLES } from '../data/catalog.js';
import { RANKS, rank } from '../data/adventure.js';
import { GAMES } from '../games/index.js';
import { store } from './store.js';
const NAMES = { "A Yisrael's korban": 'Korbanos you brought as a Kohen', 'An avodah of the day': 'Avodos of the day' }; // headings on the progress screen
export const keyOf = def => def.id === 'kohen-korban' && def.type ? `korban-${def.type}` : def.id;
// Called when a mission's last page opens. The page can open more than once, so a mission is written down only the first time.
export function played(m) {
  if (m.logged) return; m.logged = true; const log = { ...(store.get('log') || {}) }, k = keyOf(m.def), was = log[k] || { n: 0, ok: 0, sum: 0, best: 0, of: m.max }, got = Math.max(0, m.score), ok = !m.outcome?.stop;
  log[k] = { name: m.def.title || m.def.name || k, n: was.n + 1, ok: was.ok + (ok ? 1 : 0), sum: was.sum + got, ...(ok && got * was.of >= was.best * m.max ? { best: got, of: m.max } : { best: was.best, of: was.of }) }; store.set('log', log);
}
// One player's progress, as plain data.
export function progress(p) {
  const log = p.data.log || {}, a = p.data.adventure || {}, games = p.data.games || {}, xp = a.xp || 0, r = rank(xp), next = RANKS[r + 1], seen = new Set();
  const one = (key, name) => { seen.add(key); const l = log[key], n = Math.max(l?.ok || 0, a.done?.[key] || 0), share = l?.of ? l.best / l.of : 0; return { key, name, n, tries: l?.n || n, best: l?.best || 0, of: l?.of || 0, stars: !n ? 0 : share >= 1 ? 3 : share >= .75 ? 2 : 1 }; };
  const heads = new Map(); for (const m of MISSIONS) { const role = ROLES.find(r => r.id === [m.role].flat()[0]), h = NAMES[m.group] || `As a ${role?.name || 'guest'}`; if (!heads.has(h)) heads.set(h, []); if (!seen.has(m.key || m.id)) heads.get(h).push(one(m.key || m.id, m.name)); }
  const groups = [...heads].map(([name, items]) => ({ name, items })).filter(g => g.items.length);
  const more = Object.keys(log).filter(k => !seen.has(k)).map(k => one(k, log[k].name)); if (more.length) groups.push({ name: 'More that you did', items: more });
  if (GAMES.length) groups.push({ name: 'Games', games: true, items: GAMES.filter(g => !g.hidden).map(g => ({ key: g.id, name: g.name, medal: games[g.id]?.medal || '', show: games[g.id]?.show || '', n: games[g.id] ? 1 : 0 })) });
  const all = groups.flatMap(g => g.items);
  return { xp, day: a.day || 1, level: r + 1, levels: RANKS.length, rank: RANKS[r].name, from: RANKS[r].xp, next: next?.name, to: next?.xp, groups, done: all.filter(i => i.n).length, total: all.length, points: Object.values(log).reduce((s, l) => s + (l.sum || 0), 0), stars: all.reduce((s, i) => s + (i.stars || 0), 0), medals: GAMES.filter(g => games[g.id]?.medal).length, ranks: RANKS.map((q, i) => ({ name: q.name, xp: q.xp, state: i < r ? 'past' : i === r ? 'now' : 'ahead' })) };
}
