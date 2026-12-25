// node turning.mjs [phone]: walks on the Mizbeach the right way and the wrong way, and checks what the game says about it (src/engine/turns.js)
import { open } from './play.mjs';
const ph = process.argv[2] === 'phone', { b, p } = await open(ph ? 390 : 1200, ph ? 780 : 760, ph); let bad = 0; p.on('pageerror', e => { bad++; console.log('ERR', e.message); });
const run = (building, id, step, to, back, carry = '') => p.evaluate(async ([building, id, step, to, back, carry]) => {
  const C = await import('/src/data/catalog.js'), G = __game; G.w.ui.on.pick('building', C.BUILDINGS.find(q => q.id === building)); await new Promise(r => setTimeout(r, 300)); G.choice.role = C.ROLES.find(r => r.id === 'kohen'); G.day.on.play(G.make(id, 5), true); document.querySelector('#sheet button')?.click();
  const m = G.mission(), P = G.w.plan, ph = G.w.phys, at = n => { const q = P.spots[n]; return { x: q.x, z: q.z, y: q.y ?? ph.floor(q.x, q.z, 1e5) }; }; m.go(m.def.steps.findIndex(s => s.id === step)); const g = at(to), go = (x, z) => { const n = Math.ceil(Math.hypot(x - g.x, z - g.z) * 3), a = { ...g }; for (let i = 1; i <= n; i++) { g.x = a.x + (x - a.x) * i / n; g.z = a.z + (z - a.z) * i / n; g.y = ph.floor(g.x, g.z, g.y + 1.3) ?? ph.floor(g.x, g.z, 1e5); m.turns.tick(g, carry); } };
  m.turns.tick(g, carry); const was = m.score; if (back === 'arrows') for (let i = 0; i < 30; i++) { const w = m.route(g).filter(t => Math.hypot(t.x - g.x, t.z - g.z) > .9)[0]; if (!w) break; go(w.x, w.z); } else for (const [x, z] of back) go(x, z);
  return { lost: m.score - was, says: [...m.flags].filter(f => f.startsWith('turn')).join(), end: [g.x, g.y, g.z].map(Math.round).join() };
}, [building, id, step, to, back, carry]);
const ok = (name, r, want) => { const good = r.says === want && r.lost === (want ? -5 * want.split(',').length : 0); if (!good) bad++; console.log(good ? 'ok  ' : 'FAIL', name, JSON.stringify(r)); };
for (const B of ['sheini', 'rishon', 'shlishi']) {
  ok(`${B}: after the four corners, with the arrows`, await run(B, 'korban-chatas', 'shirayim', 'corner3', 'arrows'), '');
  ok(`${B}: after burning, with the arrows`, await run(B, 'korban-olah', 'jug', 'fireSide', 'arrows'), '');
  ok(`${B}: wine alone, with the arrows`, await run(B, 'avodah-wine', 'pour', 'rampFoot', 'arrows', 'jug'), '');
}
ok('mishkan: after the four corners, with the arrows', await run('mishkan', 'mishkan-kohen-chatas', 'shirayim', 'corner3', 'arrows'), '');
ok('straight down after burning', await run('sheini', 'avodah-deshen', 'pile', 'fireSide', [[-38, 88], [-38, 100], [-38, 118]]), 'turn-down');
ok('left at the northeast corner', await run('sheini', 'korban-chatas', 'corner2', 'corner1', [[-23.25, 91], [-23.25, 70]]), 'turn-left');
ok('to the right with the wine', await run('sheini', 'avodah-wine', 'pour', 'fireSide', [[-25.6, 84.5], [-25.6, 66.5], [-41, 66.5]], 'jug'), 'turn-wine');
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit();
