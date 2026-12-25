// The same avodah in another building, in the middle of it. Steps belong together by what they are for, not by their number, so their ids are the same in every building.
// A building that has no such step says so, and the player goes on from the nearest one. Going back without having done anything there opens the exact place again.
const PAIRS = [['korban-olah', 'mishkan-kohen-olah'], ['olah', 'rishon-olah', 'mishkan-yisrael-olah', 'shlishi-yisrael-olah']];
const plain = id => id.replace(/^mishkan-/, '');
// Which mission of building `b` is the same avodah as mission `id`, or null.
export function twin(id, b, missions) { const has = m => m && [m.building].flat().includes(b); if (has(missions.find(m => m.id === id))) return id; return PAIRS.find(l => l.includes(id))?.find(q => has(missions.find(m => m.id === q))) || null; }
// The step of `to` that belongs to step `i` of `from`: the same one, else the next that both have, else the one before.
export function same(from, i, to) {
  const at = s => to.findIndex(q => plain(q.id) === plain(s.id)), n = at(from[i]); if (n >= 0) return { i: n, exact: true };
  for (let k = i + 1; k < from.length; k++) { const q = at(from[k]); if (q >= 0) return { i: q, exact: false }; }
  for (let k = i - 1; k >= 0; k--) { const q = at(from[k]); if (q >= 0) return { i: q, exact: false }; } return { i: 0, exact: false };
}
// What he earned so far, for the steps of the other building that come before step `n`. A step that only that building has counts as watched.
// `was` is what he had there before, for steps that the building he comes from doesn't have.
export function carry(m, to, n, was = []) {
  const by = new Map([...was, ...m.results].map(r => [plain(r.id), r])), ids = new Map(to.map(s => [plain(s.id), s.id]));
  return { results: to.slice(0, n).map(s => { const r = by.get(plain(s.id)); return r ? { ...r, id: s.id, got: Math.min(r.got, s.points), of: s.points } : { id: s.id, got: 0, of: s.points, skipped: true, watched: true }; }), fines: structuredClone(m.fines), picks: m.picks.map(p => ({ ...p, step: ids.get(plain(p.step)) || p.step })), kind: new Set(m.kind), met: m.met };
}
