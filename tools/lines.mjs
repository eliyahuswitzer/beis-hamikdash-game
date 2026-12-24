// node lines.mjs [folder] [out.json]: every line of text a player can see or hear, for translating and for the voices.
// Needs acorn (npm i acorn). Each entry: {id, en, kind, who?, file, line, blanks}. A blank such as {0} stands for something filled in while playing.
import { parse } from 'acorn'; import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
const root = path.resolve(process.argv[2] || '.'), out = process.argv[3] || 'lines.json', skip = /engine\/(actors|build|materials|post|physics|nav|plan|fire|drain|world|acts|controls|save)\.js$|buildings\/|figures\/|audio\/(audio|text)\.js$|games\/example\.js$|data\/(feedback|he)\.js$/, found = new Map();
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
const SILENT = new Set(['id', 'at', 'show', 'anim', 'effect', 'effect0', 'aim', 'type', 'kind', 'grant', 'revoke', 'source', 'task', 'needs', 'rule', 'flags', 'punishments', 'class', 'className', 'who_id', 'font', 'url', 'href', 'key', 'side', 'role', 'module', 'after', 'via', 'wrongAt', 'weather', 'basis', 'wish', 'status', 'view', 'cat', 'zone', 'note_dev']);
const good = s => { const t = s.replace(/\{\d+\}/g, '').trim(); return /[A-Za-z]{2}/.test(t) && !/^https?:|^[#.\/]|^[a-z][\w-]*$|=>|\.js|px|^(Key|Arrow|Digit|Bracket|Numpad)[A-Z]|^M[\d ]|rgba?\(|sans-serif/.test(t) && (/^[^a-z]*[A-Z“"‘]/.test(t) || /\s/.test(t)) && !/^[a-z-]+( [a-z-]+){0,2}$/.test(t.match(/[A-Z“,.?!]/) ? 'X' : /^\s|\s$/.test(s) || t.split(' ').length > 2 ? 'X' : t); };
for (const f of files(path.join(root, 'src'))) {
  if (skip.test(f)) continue; const code = fs.readFileSync(f, 'utf8'), rel = path.relative(root, f); let ast; try { ast = parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true }); } catch (e) { console.error(rel, e.message); continue; }
  const add = (en, node, up, blanks) => {
    if (!good(en)) return; const key = up.key, kind = key === 'talk' || up.talk || /say$|lines?$|bubble/i.test(key || '') && /people/.test(rel) ? 'say' : up.mind ? 'think' : 'text', id = createHash('sha1').update(en).digest('hex').slice(0, 8), e = found.get(id); if (e) { e.also = (e.also || 0) + 1; if (kind !== 'text') e.kind = kind; return; } found.set(id, { id, en, kind, field: key || undefined, file: rel, line: node.loc.start.line, ...(blanks?.length ? { blanks } : {}) });
  };
  const walk = (n, up) => {
    if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(q => walk(q, up)); if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration') return;
    if (n.type === 'Property') { const k = n.key.name ?? n.key.value; if (SILENT.has(k) || (k === 'start' && n.value.type === 'Literal')) return; return walk(n.value, { ...up, key: k, talk: up.talk || k === 'talk' }); }
    if (n.type === 'ObjectExpression') { const mind = up.mind || n.properties.some(p => p.key && (p.key.name === 'mind')); return n.properties.forEach(p => walk(p, { ...up, mind })); }
    if (n.type === 'Literal') { if (typeof n.value === 'string') add(n.value, n, up); return; }
    if (n.type === 'TemplateLiteral') { const blanks = n.expressions.map(e => code.slice(e.start, e.end).slice(0, 80)); add(n.quasis.map((q, i) => q.value.cooked + (i < blanks.length ? `{${i}}` : '')).join(''), n, up, blanks); return n.expressions.forEach(e => walk(e, up)); }
    if (n.type === 'BinaryExpression' && /[=<>]/.test(n.operator)) return; if (n.type === 'SwitchCase') return walk(n.consequent, up);
    if (n.type === 'CallExpression') { const name = n.callee.property?.name || n.callee.name; if (['getElementById', 'querySelector', 'querySelectorAll', 'addEventListener', 'fx', 'includes', 'startsWith', 'endsWith', 'has', 'add', 'remove', 'toggle', 'createElement', 'setAttribute', 'removeProperty', 'getContext', 'matchMedia', 'error', 'run'].includes(name)) return n.callee.type === 'MemberExpression' ? walk(n.callee.object, up) : undefined; if (name === 'el') return walk(n.arguments.slice(2), up); }
    for (const k in n) if (k !== 'loc' && k !== 'type' && typeof n[k] === 'object') walk(n[k], up);
  };
  walk(ast, {});
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<head[\s\S]*?<\/head>/g, ''); for (const m of html.matchAll(/>([^<>]+)<|aria-label="([^"]+)"/g)) { const en = (m[1] || m[2]).trim(); if (/[A-Za-z]{2}/.test(en)) { const id = createHash('sha1').update(en).digest('hex').slice(0, 8); if (!found.has(id)) found.set(id, { id, en, kind: 'text', file: 'index.html' }); } }
const list = [...found.values()]; fs.writeFileSync(out, JSON.stringify(list, null, 1)); console.log(list.length, 'lines,', list.reduce((a, l) => a + l.en.split(/\s+/).length, 0), 'words'); const by = {}; for (const l of list) by[l.file] = (by[l.file] || 0) + 1; console.log(by);
