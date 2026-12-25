// What the game offers, gathered from the packs in src/packs/. What a pack may hold is described in docs/architecture.md.
import * as packs from '../packs/index.js';
import { SOURCES } from './sources.js';
import { ISSURIM } from './rules.js';
import { CUES } from './cues.js';
import { SCENES } from '../engine/scenes.js';
import { SHOWS, PROPS } from '../engine/acts.js';
import { GAMES } from '../games/index.js';
export const PACKS = Object.values(packs);
// What is still to come, greyed out until a pack brings it, and the order on the first screen.
export const BUILDINGS = [{ id: 'mishkan', name: 'Mishkan' }, { id: 'rishon', name: 'Bayis Rishon' }, { id: 'sheini', name: 'Bayis Sheini' }, { id: 'shlishi', name: 'Bayis Shlishi' }];
export const ROLES = [{ id: 'yisrael', name: 'Yisrael' }, { id: 'levi', name: 'Levi' }, { id: 'kohen', name: 'Kohen' }, { id: 'gadol', name: 'Kohen Gadol' }];
export const DAYS = [{ id: 'chol', name: 'Ordinary weekday' }, { id: 'shabbos', name: 'Shabbos' }, { id: 'chodesh', name: 'Rosh Chodesh' }, { id: 'pesach', name: 'Erev Pesach' }, { id: 'shavuos', name: 'Shavuos' }, { id: 'rosh', name: 'Rosh Hashanah' }, { id: 'yk', name: 'Yom Kippur' }, { id: 'sukkos', name: 'Sukkos' }, { id: 'chanukah', name: 'Chanukah' }];
export const MISSIONS = [], SOON = [], EFFECTS = {}, SYSTEMS = [], SCREENS = {}, HOME = [], ROOMS = [], SCRIPTS = {};
const from = {}, add = (what, to, more = {}, pack) => { for (const [k, v] of Object.entries(more)) { if (k in to) throw Error(`Two things are called "${k}" in ${what}: one in the pack "${pack}", and one in ${from[what + k] ? `the pack "${from[what + k]}"` : 'the game itself'}.`); from[what + k] = pack; to[k] = v; } };
const put = (list, items = [], pack) => { for (const o of items) { const i = list.findIndex(q => q.id === o.id); if (i < 0) list.push(o); else if (list[i].ready) throw Error(`Two packs bring "${o.id}": "${list[i].pack}" and "${pack}".`); else list[i] = o; o.pack = pack; } };
for (const p of PACKS) {
  put(BUILDINGS, p.buildings, p.id); put(ROLES, p.roles, p.id); put(DAYS, p.days, p.id); MISSIONS.push(...(p.missions || [])); SOON.push(...(p.soon || [])); SYSTEMS.push(...(p.systems || [])); GAMES.push(...(p.games || [])); ROOMS.push(...(p.rooms || []));
  HOME.push(...(p.systems || []).filter(s => s.home?.text).map(s => s.home)); // buttons on the first screen
  for (const [what, to] of [['sources', SOURCES], ['issurim', ISSURIM], ['cues', CUES], ['scenes', SCENES], ['shows', SHOWS], ['props', PROPS], ['effects', EFFECTS], ['screens', SCREENS], ['scripts', SCRIPTS]]) add(what, to, p[what], p.id);
}
{ const seen = new Set(); for (const m of MISSIONS) { if (seen.has(m.id)) throw Error(`Two missions are called "${m.id}".`); seen.add(m.id); } }
const fits = (want, id) => want === '*' || want === id || (Array.isArray(want) && want.includes(id));
// The missions for what the player chose. `make` gives one of them its data, and remembers how, so that it can be saved.
export const missionsFor = c => MISSIONS.filter(m => fits(m.building, c.building.id) && fits(m.role, c.role.id) && fits(m.day, c.day.id));
// What the same role can do in the other buildings and not here, and when there is nothing here at all, what other roles can do here. It is counted from the missions, so it is always right.
export const elsewhere = c => {
  const list = d => missionsFor({ ...c, ...d }).filter(m => m.menu !== false), here = list({}), has = new Set(here.flatMap(m => [m.key || m.id, m.name])), out = [];
  for (const b of BUILDINGS) if (b.ready && b !== c.building) { const n = list({ building: b }).filter(m => !has.has(m.key || m.id) && !has.has(m.name)).length; if (n) out.push({ n, building: b, text: `${here.length ? `${n} more` : n} ${n > 1 ? 'things' : 'thing'} to do in ${b.id === 'mishkan' ? 'the ' : ''}${b.name}`, what: `As a ${c.role.name}` }); }
  if (!here.length) for (const r of ROLES) if (r.ready && r !== c.role) { const n = list({ role: r }).length; if (n) out.push({ n, role: r, text: `${n} ${n > 1 ? 'things' : 'thing'} to do as a ${r.name}`, what: `Here, in ${c.building.id === 'mishkan' ? 'the ' : ''}${c.building.name}` }); }
  return out.sort((a, b) => b.n - a.n);
};
export const make = (id, seed, opts) => { const m = MISSIONS.find(q => q.id === id); return m && { ...m.make(seed, opts), from: { id, seed, opts } }; };
// A walk without a mission, for a building, role or day that has none yet.
export const walk = c => ({ id: 'walk', free: true, title: c.building.name, steps: [], intro: '', from: { id: 'walk' } });
