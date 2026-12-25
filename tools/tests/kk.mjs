// kk.mjs [phone]: the Kodesh Hakodashim of the Mishkan stays closed for every role, and pictures of its inside
import {open} from './play.mjs';const ph=process.argv[2]==='phone';const {b,p}=await open(ph?390:1280,ph?780:720,ph);let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x??'')};p.on('pageerror',e=>ok('error',0,e.message));
const run=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)__game.step(1/30)},s);
await p.evaluate(async()=>{const G=__game,C=await import('/src/data/catalog.js');G.stop();G.w.ui.on.pick('building',C.BUILDINGS.find(q=>q.id==='mishkan'))});
for(const r of ['yisrael','levi','kohen','gadol']){
 const id=await p.evaluate(async r=>{const G=__game,C=await import('/src/data/catalog.js');const q=C.ROLES.find(q=>q.id===r);G.w.ui.on.pick('role',q);return q?.id},r);
 await p.evaluate(()=>document.querySelector('#sheet .go')?.click());await p.waitForTimeout(300);await p.locator('#sheet button:has-text("Just walk around")').first().click({timeout:4000}).catch(e=>ok('click',0,e.message.slice(0,80)));await run(1);
 const head=await p.evaluate(()=>({hid:document.getElementById('sheet').hidden,t:document.getElementById('sheet').innerText.slice(0,160)}));
 for(const z of [25,24.3,25.8,23,27]){await p.evaluate(z=>{const G=__game;document.getElementById('sheet').hidden=true;Object.assign(G.me,{x:-67,z,y:G.floor?.(-67,z,1e5)??0,v:0,up:0,vy:0,face:Math.PI/2});G.me.eyeY=G.me.y;G.ctl.yaw=Math.PI/2},z);
 await p.keyboard.down('KeyW');await run(1);await p.evaluate(()=>{__game.me.up=.01;__game.me.vy=5});await run(3);await p.keyboard.up('KeyW');const x=await p.evaluate(()=>[__game.me.x,__game.me.z].map(v=>+v.toFixed(2)));ok(`${id} at ${z}`,x[0]>-70,x.join(' ')+(z===25?' '+JSON.stringify(head):''));}}
await p.evaluate(()=>{const G=__game;document.getElementById('sheet').hidden=true});
for(const [x,z,n] of [[-68,25,'out'],[-70.8,25,'in']]){await p.evaluate(([x,z])=>{const G=__game;Object.assign(G.me,{x,z,y:G.floor(x,z,1e5)??0,v:0,up:0,vy:0,face:Math.PI/2});G.me.eyeY=G.me.y;G.ctl.yaw=Math.PI/2;for(let i=0;i<30;i++)G.step(1/30);G.render()},[x,z]);await p.screenshot({path:`/tmp/kk-${n}.jpg`,type:'jpeg'});}
console.log(bad?'BAD':'all ok');await b.close();process.exit()
