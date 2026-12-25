// Lists the lines that have no Hebrew yet, and marked words that are not found in the Hebrew of their line.
//   node tools/check_he.mjs              the lines in src/data/, with every mission drawn many times
//   node tools/check_he.mjs lines.json   the lines written by tools/lines.mjs, with a number in each blank
//   node tools/check_he.mjs --show       all of them, each with its Hebrew and its default form
Object.assign(globalThis, { innerWidth: 1280, innerHeight: 800 }); // some games look at the size of the screen while loading
import { readFileSync, readdirSync } from 'fs';
import { hebrew, mixed, missing } from '../src/data/he.js';
const data = new URL('../src/data/', import.meta.url), all = new Set(), marks = [], file = process.argv.slice(2).find(a => !a.startsWith('--'));
const TEXT = new Set(['text', 'title', 'verb', 'done', 'during', 'wrongSay', 'ask', 'miss', 'name', 'intro', 'finished', 'note', 'who', 'effect', 'say', 'ref', 'act', 'link', 'opt', 'opts', 'about', 'what', 'hook', 'again', 'lines']);
const SKIP = new Set(['view', 'at', 'aim', 'show', 'anim', 'id', 'flags', 'codes', 'warn', 'wish', 'holds']);
const add = s => { for (const t of /\{town\}/.test(s) ? ['Lod', 'Yericho'].map(x => s.replace('{town}', x)) : [s]) if (/[A-Za-z]{2}/.test(t)) all.add(t.trim()); };
const isStep = o => 'at' in o && 'type' in o; // on a step, `effect` is an instruction to the engine and not a line
function walk(v, take) {
  if (typeof v === 'string') { if (take) add(v); return; } if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { v.forEach(x => walk(x, take)); return; }
  if (v.mark && v.text) for (const m of v.mark) { add(m); marks.push([v.text, m]); }
  for (const k in v) { if (SKIP.has(k) || (k === 'effect' && isStep(v))) continue; if (k === 'src' || k === 'introSrc') { for (const s of Array.isArray(v[k]?.[0]) ? v[k] : [v[k]]) if (Array.isArray(s) && typeof s[0] === 'string') add(s[0]); } else walk(v[k], TEXT.has(k)); }
}
if (file) {
  const piece = t => /^[ ,{]|\}\{|%2C/.test(t) || t.split('“').length !== t.split('”').length; // pieces that the engine joins, which the other run checks whole
  for (const l of JSON.parse(readFileSync(file, 'utf8'))) if (!/data\/(rules|he)\.js/.test(l.file) && !piece(l.en)) add(l.en.replace(/\{(\d+|name)\}/g, '5'));
} else {
  const load = async f => import(new URL(f, data)), SELF = ['he.js', 'cues.js', 'feedback.js', 'rules.js'];
  for (const f of readdirSync(data)) if (f.endsWith('.js') && !SELF.includes(f)) { const m = await load(f); for (const k in m) if (typeof m[k] !== 'function') walk(m[k], /^(NOTE|QUESTIONS|SOON|NAMES|TOWNS)$/.test(k)); }
  const { ISSURIM, KORBAN } = await load('rules.js'), plain = t => t.replace(/ ?(GUESS|RAV)(:[^.]*\.?|\.?)/g, '').trim(); // the engine leaves these remarks out too
  for (const r of Object.values(ISSURIM)) { add(r.act); add(plain(r.on)); if (!/^(Same|None)$/.test(r.by)) add(plain(r.by)); r.src.forEach(s => add(s[0])); } for (const t of Object.values(KORBAN.thoughts)) add(t.name); for (const a of KORBAN.after) add(plain(a.rule));
  const played = m => { walk(m, true); if (!m.settle) return; const minds = m.steps.filter(s => s.mind && !s.counted); for (let n = 0; n < 4; n++) for (const s of minds) walk(m.settle(minds.map(q => { const c = q.choices[q === s ? n % q.choices.length : 0]; return { step: q.id, id: c.id, text: c.text }; })), true); };
  const { kohenKorban } = await load('missions/kohen-korban.js'), { JOBS, LOTS, avodah } = await load('missions/avodos.js'), { olahNedavah } = await load('missions/yisrael-olah.js');
  for (let s = 0; s < 400; s++) played(kohenKorban(s * 7919 + 3)); for (const id in JOBS) played(avodah(id, 1)); walk(LOTS, true); played(olahNedavah);
  if (readdirSync(new URL('missions/', data)).includes('unusual.js')) for (const u of (await load('missions/unusual.js')).UNUSUAL) { walk(u, true); for (let s = 1; s < 40; s++) for (const v of u.variants || [undefined]) played(u.make(s, v)); }
}
for (const s of all) { const h = hebrew(s); if (process.argv.includes('--show')) console.log(`${s}\n    ${h}\n    ${mixed(s)}`); }
const none = missing(), lost = [...new Set(marks.filter(([t, m]) => !hebrew(t).includes(hebrew(m)) || !mixed(t).includes(mixed(m))).map(([t, m]) => `${m}  in  ${t}`))];
console.log(`${all.size} lines, ${none.length} with no Hebrew yet`); none.forEach(l => console.log(`  ${l}`)); if (lost.length) console.log(`${lost.length} marked words are not in their line\n  ${lost.join('\n  ')}`);
process.exitCode = none.length || lost.length ? 1 : 0;
