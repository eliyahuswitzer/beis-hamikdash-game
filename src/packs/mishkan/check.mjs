// node src/packs/mishkan/check.mjs : walks the ways a player needs, in every setting, without a browser.
import { Physics } from '../../engine/physics.js';
import pack from './index.js';
const B = pack.buildings[0]; let bad = 0;
const walk = (phys, path) => { for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .3)); let y = phys.floor(ax, az, 1e5) ?? 0; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, f = phys.floor(x, z, y); if (f == null || phys.hit(x, z, f)) return [+x.toFixed(1), +z.toFixed(1)]; y = f; } } return null; };
for (const court of ['yosei', 'yehuda']) for (const planks of ['nechemya', 'yehuda']) {
  const p = B.layout({ ...B.defaults, 'mishkan-court': court, 'mishkan-planks': planks }), phys = new Physics(p), s = p.spots, m = p.measures, at = n => [s[n].x, s[n].z];
  const open = { olah: [at('start'), at('mishkan-gate'), at('mishkan-court'), at('mishkan-stand'), at('lambSide'), at('mishkan-stand'), at('mishkan-court'), at('mishkan-leave')],
    ohel: [at('mishkan-court'), at('mishkan-stand'), [-33, 15], [-36, 36], [-37.5, 36], at('kiyor'), [-37.5, 36], [-44.5, 36], [-46, 26.2], at('heichalOut'), [-51, 26.2], at('bowing'), at('innerAltar'), at('bowing'), [-58, 27.4], at('menorah')],
    ramp: [[-18, m.rampFoot - 1.5], [m.ax, m.rampFoot - 1.5], [m.ax, m.MID + m.aw + .5]] };
  const shut = { paroches: [at('bowing'), [-75, 26.2]], north: [[-12, 20], [-12, -6]], gatePillar: [[8, 25], [-8, 25]] };
  for (const [n, path] of Object.entries(open)) { const q = walk(phys, path); if (q) { bad++; console.log(court, planks, n, 'is blocked at', q); } }
  for (const [n, path] of Object.entries(shut)) if (!walk(phys, path)) { bad++; console.log(court, planks, n, 'should be blocked'); }
  for (const z of p.zones) for (const id of z.src || []) if (!pack.sources[id]) { bad++; console.log('no source', id); }
}
for (const st of pack.missions[0].make().steps) { if (!B.layout(B.defaults).spots[st.at]) { bad++; console.log('no spot', st.at); } if (!st.src?.length) { bad++; console.log('no source on', st.id); } }
if (bad) { console.log(bad + ' problems'); process.exit(1); } console.log('all ways are open, all barriers hold, every zone and step has its source');
// The small game, played with a stand-in for the engine: always right, then always wrong.
{ const { default: game, LOADS } = await import('./journey.js'); for (const good of [true, false]) { let done = null, seed = 5, guard = 0; const queue = [], api = { rand: () => (seed = seed * 16807 % 2147483647) / 2147483647, banner() {}, fx() {}, finish: r => { done = r; }, ask: (title, text, opts) => queue.push({ title, opts }) }; game.start(api);
  while (queue.length && guard++ < 99) { const q = queue.shift(), load = LOADS.find(l => l.name === q.title); const pick = !load ? q.opts[0] : q.opts.find(o => (o.text.toLowerCase().startsWith(load.who)) === good) ; pick.go(); }
  if (!done || done.score !== (good ? 10 : 0)) { console.log('the journey game went wrong', good, done); process.exit(1); } } console.log('the journey game ends with 10 of 10 and with 0 of 10'); }
