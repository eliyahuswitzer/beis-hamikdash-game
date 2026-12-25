// node stories-sides.mjs tag id step[,step] [phone]: starts each of the steps from eight sides of its spot, and takes a picture of every line: /tmp/<tag>-<step>-<side>-<line>.jpg
const [tag,id,steps,mode]=process.argv.slice(2),{open}=await import('./play.mjs'),phone=mode==='phone',{b,p}=await open(phone?390:900,phone?780:560,phone);let bad=0;p.on('pageerror',e=>{bad++;console.log(String(e))});
for(let side=0;side<8;side++){
 await p.evaluate(()=>{if(document.body.dataset.mode!=='home')document.getElementById('main').click();[...document.querySelectorAll('#sheet button')].find(q=>/^Stories/.test(q.textContent)).click()});
 await p.click(`[data-story="story-${id}"]`);await p.click('button:text-is("Begin")');let last='',n=0;
 for(let g=0;g<900;g++){const r=await p.evaluate(({want,side})=>{const G=__game,m=G.mission(),s=m.step,sheet=document.getElementById('sheet');if(!s)return{end:1};if(!sheet.hidden){const i=(s.choices||[]).findIndex(c=>c.id===null||c.id==null&&!c.miss);sheet.querySelectorAll('[data-key]')[Math.max(0,i)]?.click();return{ask:s.id}}
   if(!want.includes(s.id)){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyN'}));for(let i=0;i<8;i++)G.step(1/30);return{skip:s.id}}
   if(!m.busy){const q=G.plan().spots[s.at],a=side*Math.PI/4,r=want.includes(s.id)?(q.r||2)*.92:.2;Object.assign(G.me,{x:q.x+Math.cos(a)*r,z:q.z+Math.sin(a)*r});const k=G.ctl.keys;for(let i=0;i<80&&!m.busy&&sheet.hidden&&m.step===s;i++){if(i%40<30)k.add('KeyE');else k.delete('KeyE');G.step(1/60)}k.clear();return{try:s.id,busy:m.busy}}
   const box=document.getElementById('story');for(let i=0;i<10;i++)G.step(1/30);return{id:s.id,line:box.hidden?'':box.innerText}},{want:steps.split(','),side});
  if(process.env.TRACE&&g<60)console.log(JSON.stringify(r).slice(0,120));if(r.end)break;if(r.line&&r.line!==last){last=r.line;if(steps.split(',').includes(r.id)){await p.evaluate(()=>{for(let i=0;i<4;i++)__game.camera();__game.render()});await p.screenshot({path:`/tmp/${tag}-${r.id}-${side}-${n++}.jpg`,type:'jpeg',quality:75})}}
  if(r.line)await p.evaluate(()=>document.querySelector('#story button')?.click())}
 console.log(side,n,'pictures')}
console.log(bad?`${bad} errors`:'no errors');await b.close();process.exit(bad?1:0);
