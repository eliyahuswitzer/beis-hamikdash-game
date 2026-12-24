// node places.mjs: a mission is put aside and taken up again exactly where it was, two at a time and across buildings, and one begins at a given step
import {open} from './play.mjs';const {b,p}=await open(1200,700);let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,JSON.stringify(x)??'')};p.on('pageerror',e=>ok('error',0,e.message));
const r=await p.evaluate(async()=>{const G=__game,w=G.w,out=[],st=()=>({id:w.def.id,b:w.choice.building.id,i:G.mission().i,x:+G.me.x.toFixed(1),z:+G.me.z.toFixed(1)}),run=async()=>{for(let i=0;i<40;i++)G.step(1/30);await new Promise(r=>setTimeout(r,30))};
 out.push(w.places.at('korban-chatas','flay'),st());await run();const a=w.places.now(),A=st();out.push(w.places.at('mishkan-kohen-olah','shechitah'),st());await run();const c=w.places.now(),C=st();
 out.push(w.places.open(a),st());await run();out.push(w.places.open(c),st());await run();w.film.on;return{out,A,C,ids:G.mission().def.steps.map(s=>s.id)}});
const [s1,p1,s2,p2,o1,q1,o2,q2]=r.out;ok('begins at a step',s1&&s2,[p1,p2]);const same=(a,b)=>a.id===b.id&&a.b===b.b&&a.i===b.i&&Math.hypot(a.x-b.x,a.z-b.z)<1;ok('the first is back',o1&&same(q1,r.A),[q1,r.A]);ok('and the second',o2&&same(q2,r.C),[q2,r.C]);
console.log(bad?'BAD '+r.ids:'all ok');await b.close();process.exit()
