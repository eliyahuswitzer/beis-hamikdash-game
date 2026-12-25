// node shlishi.mjs <mission id> [phone]: plays a mission of Bayis Shlishi by following the arrows with the real keys. PREFS={"s3east":"radak"} tries another setting.
const id=process.argv[2],mode=process.argv[3]||''; const {open}=await import('./play.mjs');
const {b,p}=await open(mode==='phone'?390:1280,mode==='phone'?780:760,mode==='phone'); const snap=async n=>{await p.evaluate(()=>{__game.step(.016);for(let i=0;i<60;i++)__game.camera();__game.render()});await p.screenshot({path:`/tmp/${id}-${n}.jpg`,type:'jpeg',quality:70})};
await p.evaluate(id=>__game.w.pick.mission(id,'shlishi'),id);await p.waitForTimeout(800);
for(let i=0;i<4;i++){const t=await p.evaluate(()=>{const s=document.getElementById('sheet');if(s.hidden)return'';const q=[...s.querySelectorAll('button')].find(b=>/Begin|Start|Play/.test(b.textContent));q?.click();return s.innerText.slice(0,80)});if(!t)break;await p.waitForTimeout(400)}
console.log(await p.evaluate(()=>({mode:document.body.dataset.mode,b:__game.choice.building.id,r:__game.choice.role.id,d:__game.choice.day.id,m:__game.def().id,at:[__game.me.x,__game.me.y,__game.me.z].map(v=>+v.toFixed(1))})));
for(let g=0;g<30;g++){
 const r=await p.evaluate(async()=>{const G=__game,m=G.mission(),k=G.ctl.keys,s=m.step;if(!s)return{end:1};k.clear();let n=0;const i=m.i,tr=[];window.__says??=(()=>{const a=[],o=G.w.ui.say.bind(G.w.ui);G.w.ui.say=(t,...r)=>{a.push(String(t).slice(0,90));return o(t,...r)};return a})();
  while(m.i===i&&n++<9000){ if(m.ready(G.me)){k.delete('KeyW');k.delete('Shift');if(n%200<190)k.add('KeyE');else k.delete('KeyE');}else if(m.busy){if(!G.perf())k.clear()}
   else if(!(s.type==='watch'&&m.told)){const q=m.route(G.me)[0],dx=q.x-G.me.x,dz=q.z-G.me.z;G.ctl.yaw=Math.atan2(-dx,-dz);k.clear();k.add('KeyW');if(Math.hypot(dx,dz)>8)k.add('Shift')} else k.clear();
   if(n%700===0&&n){const q=m.route(G.me)[0];tr.push([n,+G.me.x.toFixed(1),+G.me.z.toFixed(1),+G.me.y.toFixed(1),'to',+q.x.toFixed(1),+q.z.toFixed(1),G.w.zone,m.busy?'busy':'',m.told?'told':'',document.body.dataset.mode])}G.step(1/60);if(n%20===0)await new Promise(r=>setTimeout(r,0))}
  k.clear();return{id:s.id,n,stuck:m.i===i,pos:[G.me.x,G.me.y,G.me.z].map(v=>+v.toFixed(1)),zone:G.w.zone,score:m.score,missed:m.missed,tr:m.i===i?tr:undefined,says:window.__says.splice(0)}});
 if(r.end)break; console.log(JSON.stringify(r));await snap(r.id);if(r.stuck)break}
console.log('END',(await p.innerText('#sheet').catch(()=>'')).split('\n').slice(0,3).join(' | '));await snap('end');await b.close();process.exit()
