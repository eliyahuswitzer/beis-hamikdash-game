// Prints the address of every Sefaria source that the game names, for import_quotes.py.
import * as C from '../src/data/catalog.js';import {readFileSync} from 'fs';import {execSync} from 'child_process';
const u=new Set(),add=s=>{if(Array.isArray(s))for(const q of s)if(Array.isArray(q)&&typeof q[1]==='string')u.add(q[1])};
for(const b of C.BUILDINGS)for(const r of C.ROLES)for(const d of C.DAYS)for(const m of C.missionsFor({building:b,role:r,day:d}))for(const seed of [1,2,3,5,8,13,21,34]){try{const q=C.make(m.id,seed);add(q.src);add(q.introSrc);for(const s of q.steps)add(s.src)}catch(e){console.error(m.id,e.message)}}
const n=u.size;for(const f of execSync("grep -rlE sefaria.org src --include=*.js").toString().trim().split('\n'))for(const x of readFileSync(f,'utf8').matchAll(/https:\/\/www\.sefaria\.org\/[^'"`\s\\]+/g))if(!x[0].includes('$'))u.add(x[0]);
console.error(n,u.size);console.log([...u].join('\n'));process.exit()
