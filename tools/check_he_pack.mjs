// node tools/check_he_pack.mjs <pack>: lines of the missions and lists of one pack that have no Hebrew yet, with every mission drawn many times.
import { hebrew, missing } from '../src/data/he.js';
const p = (await import(`../src/packs/${process.argv[2]}/index.js`)).default, SKIP = new Set(['view', 'at', 'aim', 'show', 'anim', 'id', 'flags', 'codes', 'warn', 'wish', 'holds', 'effect0', 'effect1', 'type', 'building', 'role', 'day', 'kind', 'face', 'code', 'cover', 'dir', 'start', 'body', 'from', 'sound', 'pose', 'sky', 'zone', 'phase']);
const seen = new Set(), add = s => { if (/[A-Za-z]{2}/.test(s) && !/^https?:|^[a-z0-9:-]+$/.test(s) && !seen.has(s)) { seen.add(s); hebrew(s.trim()); } };
const src = v => { for (const s of Array.isArray(v?.[0]) ? v : [v]) if (typeof s?.[0] === 'string') add(s[0]); };
function walk(v, d = 0) { if (d > 9) return; if (typeof v === 'string') return add(v); if (!v || typeof v !== 'object') return; for (const k in v) { if (SKIP.has(k) || (k === 'effect' && 'type' in v && 'title' in v)) continue; /^(src|introSrc)$/.test(k) ? src(v[k]) : walk(v[k], d + 1); } }
for (const m of p.missions || []) for (let s = 1; s < (m.make.length ? 60 : 2); s++) {
  const d = m.make(s * 7919 + 3); walk({ name: m.name, what: m.what, again: m.again, group: m.group }); walk({ ...d, from: 0 });
  if (d.settle) { const minds = d.steps.filter(q => q.mind && !q.counted); for (let n = 0; n < 4; n++) for (const q of minds) walk(d.settle(minds.map(z => { const c = z.choices[z === q ? n % z.choices.length : 0]; return { step: z.id, id: c.id, text: c.text }; }))); }
}
const none = missing(); console.log(`${seen.size} lines, ${none.length} with no Hebrew yet`); none.forEach(l => console.log(`  ${l}`));
