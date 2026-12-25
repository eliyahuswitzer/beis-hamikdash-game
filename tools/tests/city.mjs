// Plays the errand to the high stone along the arrows. argv: phone
const phone=process.argv[2]==='phone';const {open}=await import('./play.mjs');const {b,p}=await open(phone?390:1280,phone?780:760,phone);
const snap=async n=>{await p.evaluate(()=>{const G=__game;for(let j=0;j<24;j++){for(let i=0;i<4;i++)G.camera();G.step(.03)}for(let i=0;i<20;i++)G.camera();G.render()});await p.screenshot({path:`/tmp/city-m${phone?'p':''}-${n}.jpg`,type:'jpeg',quality:82})};
await p.click('#sheet fieldset >> text=Yisrael');await p.click('#sheet .go');await p.click('#sheet .big:has-text("Return something lost")');await p.click('button:text-is("Begin")');
await p.evaluate(async()=>{const G=__game;G.stop();for(let i=0;i<300&&!G.w.scene.children.find(o=>o.name==='city')?.visible;i++){G.step(.02);await new Promise(r=>setTimeout(r,30))}});
for(let g=0;g<30;g++){const r=await p.evaluate(async()=>{const G=__game,m=G.mission(),k=G.ctl.keys,s=m.step;if(!s)return{end:1,score:m.score};const i=m.i,t0=performance.now();let n=0;const sheet=()=>{const l=[...document.querySelectorAll('#sheet:not([hidden]) .opt')];return l.length?l:null};
  while(m.i===i&&n++<5000){const o=sheet();if(o){k.clear();const good=m.step.choices?.findIndex(c=>!c.mark)??0;(o[Math.max(0,good)]||o[0]).click()}
   else if(m.busy)k.clear();else if(m.ready(G.me)){k.delete('KeyW');k.delete('ShiftLeft');if(n%40<20)k.add('KeyE');else k.delete('KeyE')}
   else{const q=m.route(G.me)[0],dx=q.x-G.me.x,dz=q.z-G.me.z;G.ctl.yaw=Math.atan2(-dx,-dz);k.clear();k.add('KeyW')}
   G.step(1/30);if(n%20===0)await new Promise(r=>setTimeout(r,0));if(s.id==='call'&&!window.up&&m.ready(G.me)){window.up=1;return{id:'call-up'}}if(s.id==='second'&&G.perf()&&!window.hd){window.hd=1;for(let j=0;j<30;j++)G.step(1/30);return{id:'second-talk'}}}
  k.clear();return{id:s.id,n,stuck:m.i===i,pos:[G.me.x,G.me.y,G.me.z].map(v=>+v.toFixed(1)),score:m.score,ms:Math.round(performance.now()-t0),people:G.crowd.people.length}});
 console.log(JSON.stringify(r));await snap(r.id||'end');if(r.end||r.stuck)break}
await b.close();process.exit();
