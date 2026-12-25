// node compare.mjs [width] [height] [touch]: opens the page "Compare the buildings" and tries the search, the parts, the machlokes tick, the sources and Back.
import {open,shot} from './play.mjs';
import {GROUPS} from '../../src/packs/compare/rows.js';
const w=+(process.argv[2]||1280),h=+(process.argv[3]||800),{b,p}=await open(w,h,!!process.argv[4]);let bad=0;const err=[];p.on('pageerror',e=>err.push(e.message));
const say=(ok,what,more='')=>{if(!ok)bad++;console.log(ok?'good':'BAD',what,more)},total=GROUPS.reduce((n,g)=>n+g.rows.length,0);
const seen=()=>p.evaluate(()=>[...document.querySelectorAll('.compare tbody tr:not(.part)')].filter(r=>r.offsetParent||r.getClientRects().length).map(r=>r.querySelector('th').textContent));
const type=t=>p.evaluate(t=>{const i=document.querySelector('#sheet input[type=search]');i.value=t;i.oninput()},t),part=id=>p.evaluate(id=>document.querySelector(`#sheet .who [data-part=${id}]`).click(),id);
for(const g of GROUPS)for(const [name,...c] of g.rows)if(c.length!==4||c.some(([t,m,...s])=>!t||!s.length&&!/^[nup]$/.test(m||'')))say(false,'a cell without a text or a source',name);
await p.evaluate(()=>{document.getElementById('main').click();const all=[...document.querySelectorAll('#sheet button')];const mine=all.find(b=>/Compare the buildings/.test(b.textContent)||b.dataset.go==='compare');mine?.click()});
say(await p.$('.compare'),'opens from the first screen');say((await seen()).length===total,'every detail is there',total);await shot(p,`compare-${w}`);
await type('altar');let s=await seen();say(s.length>1&&s.length<total,'an English word finds the Hebrew one',s.length);await type('zzz');say(!(await seen()).length,'a word that is not there finds nothing');await type('');
await part('vessels');say((await seen()).length===GROUPS.find(g=>g.id==='vessels').rows.length,'one part alone');await shot(p,`compare-part-${w}`);await part('all');
await p.evaluate(()=>document.querySelector('#sheet .tick input').click());say((await seen()).length===GROUPS.flatMap(g=>g.rows).filter(([,...c])=>c.some(x=>x[1]==='m')).length,'only where there is a machlokes');
say(await p.evaluate(()=>[...document.querySelectorAll('.compare .from a')].every(a=>/^https:\/\/www\.sefaria\.org\/\S+$/.test(a.href)&&a.target==='_blank')),'every source is an address on Sefaria');
say(await p.evaluate(()=>{const s=document.getElementById('sheet');return s.scrollWidth<=s.clientWidth&&document.documentElement.scrollWidth<=innerWidth}),'nothing is wider than the screen');
await p.evaluate(()=>document.querySelector('#sheet [data-esc]').click());say(!await p.$('.compare')&&await p.evaluate(()=>document.body.dataset.mode)==='home','Back goes to the first screen');say(!err.length,'no errors',err.join(' | '));
await b.close();process.exit(bad?1:0);
