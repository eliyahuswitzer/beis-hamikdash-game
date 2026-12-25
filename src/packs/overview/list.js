// Every activity of the game, and in which buildings it can be played. It is counted from what the packs bring, so nothing here changes when a mission or a game is added.
import { twin } from '../../engine/flip.js';

const all = (want, list) => list.filter(o => o.ready && (want === '*' || [want].flat().includes(o.id)));

// Gives [{ role, rows: [{ name, what, day, group, in: Map(building id => { mission } or { game } or { goral } or { walk }) }] }].
// `day` is null for what has no day of its own. The same avodah in two buildings is one row, also when each building has its own mission for it.
export function activities({ BUILDINGS, ROLES, DAYS, MISSIONS }, games, goralos) {
  const sections = ROLES.filter(r => r.ready).map(role => {
    const rows = [], seen = new Set();
    for (const day of DAYS.filter(d => d.ready)) {
      // The mission that is in the most buildings gives its name to the row.
      const here = MISSIONS.filter(m => m.menu !== false && all(m.role, [role]).length && all(m.day, [day]).length), wide = [...here].sort((a, b) => all(b.building, BUILDINGS).length - all(a.building, BUILDINGS).length), found = [];
      for (const m of wide) {
        if (seen.has(`${m.id} ${day.id}`)) continue; const at = new Map();
        for (const b of BUILDINGS.filter(q => q.ready)) { const id = all(m.building, [b]).length ? m.id : twin(m.id, b.id, here); if (id) { at.set(b.id, { mission: id }); seen.add(`${id} ${day.id}`); } }
        found.push({ order: here.indexOf(m), name: m.name, what: new Set([...at.values()].map(o => o.mission)).size > 1 ? '' : m.what, day, group: m.group || '', in: at }); // two missions in one row describe themselves by their own building
      }
      // Missions of one group stand together, where the first of them stands.
      const first = new Map(); found.sort((a, b) => a.order - b.order); for (const r of found) if (!first.has(r.group)) first.set(r.group, r.group ? r.order : -1); found.sort((a, b) => first.get(a.group) - first.get(b.group) || a.order - b.order); rows.push(...found);
      if (goralos.role === role.id && goralos.day === day.id) for (const [name, what, lead] of [['Join the morning goralos', 'Put out your fingers, and win an avodah of the daily tamid', false], ['Run the goral as the memuneh', 'Work out who won', true]]) rows.push({ name, what, day, group: 'The goralos', in: new Map([[goralos.building, { goral: true, lead }]]) });
    }
    // A game that names no building is played in the Bayis Sheini.
    for (const g of games) if ((g.role || 'yisrael') === role.id) rows.push({ name: g.name, what: g.what, day: null, group: 'Games', in: new Map([[g.building || 'sheini', { game: g.id }]]) });
    return { role, rows };
  });
  return [...sections, { role: null, rows: [{ name: 'Just walk around', what: 'No task and no arrows. Go where you like', day: null, group: '', in: new Map(BUILDINGS.filter(b => b.ready).map(b => [b.id, { walk: true }])) }] }];
}
