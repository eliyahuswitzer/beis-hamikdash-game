// node make.mjs man|elder|kohen|woman|lamb|capital  writes ../../src/figures/<name>.js
import fs from 'fs'; import { bake, pack } from './sdf.mjs'; import { person, lamb, capital, JOINT, PARENT, LJOINT, LPARENT } from './figures.mjs';
const name = process.argv[2], spec = { man: { beard: 1, short: 1 }, elder: { beard: 1, long: 1 }, kohen: { kohen: 1, beard: 1 }, woman: { woman: 1 }, lamb: 0 }[name], make = low => name === 'capital' ? capital(low) : name === 'lamb' ? lamb() : person({ ...spec, low }), fig = make(), t = Date.now();
console.log(name); const hi = pack(bake(fig.parts)), lo = pack(bake(make(1).parts, 2.7)), shoes = name === 'man' ? pack(bake(fig.shoes)) : null, r = l => JSON.stringify(l);
fs.mkdirSync('../../src/figures', { recursive: true });
fs.writeFileSync(`../../src/figures/${name}.js`, `// Sculpted by tools/sculpt/make.mjs. Do not edit by hand.\nexport default { joints: ${r(name === 'lamb' ? LJOINT : JOINT)}, parents: ${r(name === 'lamb' ? LPARENT : PARENT)},\nhi: '${hi}',\nlo: '${lo}'${shoes ? `,\nshoes: '${shoes}'` : ''} };\n`);
console.log(name, ((Date.now() - t) / 1000).toFixed(0) + 's', (fs.statSync(`../../src/figures/${name}.js`).size / 1024 | 0) + ' KB');
