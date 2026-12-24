// Plays the whole mission by following the guide arrows with the real keys. argv: tag, port-module, mode
const tag=process.argv[2],mode=process.argv[3]||''; const {open}=await import('./play.mjs');
const {b,p}=await open(mode==='phone'?390:1280,mode==='phone'?780:760,mode==='phone'); const snap=async n=>{await p.evaluate(()=>{__game.step(.016);for(let i=0;i<60;i++)__game.camera();__game.render()});await p.screenshot({path:`/tmp/${tag}-${n}.jpg`,type:'jpeg',quality:80})};
await snap('home');await p.click('#sheet fieldset >> text=Yisrael');await p.waitForTimeout(500);await p.click('#sheet .go');await p.click(`#sheet .big:has-text("Bring your olah")`);await p.click('button:text-is("Begin")');await snap('00');
let last='';for(let g=0;g<60;g++){
 const r=await p.evaluate(async mode=>{const G=__game,m=G.mission(),k=G.ctl.keys,s=m.step;if(!s)return{end:1};k.clear();let n=0,mid=null;const i=m.i;
  while(m.i===i&&n++<5200){ if(m.ready(G.me)){k.delete('KeyW');k.delete('Shift');if(n%200<190)k.add('KeyE');else k.delete('KeyE');}else if(m.busy){if(G.perf()&&!mid&&G.perf().t>G.perf().len*.55&&!(window.sn??={})[s.id]){window.sn[s.id]=1;return{id:s.id,pose:1}}if(!G.perf()){k.clear()}}
   else if(!(s.type==='watch'&&m.told)){const q=m.route(G.me)[0],dx=q.x-G.me.x,dz=q.z-G.me.z;const back=s.type==='backout'&&mode!=='turn';G.ctl.yaw=back?Math.atan2(dx,dz):Math.atan2(-dx,-dz);k.clear();k.add(back?'KeyS':'KeyW');if(Math.hypot(dx,dz)>8&&!back)k.add('Shift')} else k.clear();
   G.step(1/60);if(n%20===0)await new Promise(r=>setTimeout(r,0))}
  k.clear();return{id:s.id,n,stuck:m.i===i,pos:[G.me.x,G.me.y,G.me.z].map(v=>+v.toFixed(1)),score:m.score}},mode);
 if(r.end)break; if(r.pose){await snap(r.id+'-pose');await p.evaluate(()=>{const G=__game,i=G.mission().i;G.ctl.keys.add('KeyE');for(let n=0;n<400&&G.mission().i===i;n++)G.step(1/60);G.ctl.keys.clear()});console.log(tag,r.id,'acted');await snap(r.id);continue}
 console.log(tag,JSON.stringify(r));await snap(r.id);if(r.stuck)break}
console.log(tag,(await p.innerText('#sheet').catch(()=>'')).split('\n')[0]);await b.close();process.exit()
