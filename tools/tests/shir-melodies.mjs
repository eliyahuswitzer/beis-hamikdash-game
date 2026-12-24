// The singing game with test melodies: in step with a recording, on three screens. node tools/tests/shir-melodies.mjs (pictures go to /tmp)
import fs from 'fs'; import path from 'path'; const root=path.resolve(import.meta.dirname,'../..');
const TM=[
 {id:'t1',name:'Test one',origin:'Made up for a test',source:{text:'Test source',url:'https://example.org'},license:'x',bpm:96,phrases:[[[62,1],[64,.5],[65,.5],[67,1],[69,2],[67,.5],[65,.5],[64,1],[62,2]],[[69,1],[70,.5],[69,.5],[67,1],[72,2],[70,.5],[69,.5],[67,1],[69,2]],[[65,1],[64,.5],[62,.5],[64,1],[62,3],[null,1]]],audio:{file:'tmp-test.wav',at:.25}},
 {id:'t2',name:'Test two',origin:'Made up',source:{text:'S2',url:'https://example.org/2'},license:'x',bpm:120,phrases:[[[57,2],[60,1],[62,1],[64,4]],[[69,1],[67,1],[65,1],[64,1],[62,2],[57,4]],[[64,.5],[65,.5],[64,.5],[65,.5],[67,4],[62,2],[57,4]]]},
 {id:'t3',name:'Test three',origin:'Made up',source:{text:'S3',url:'https://example.org/3'},license:'x',bpm:100,phrases:[[[60,1],[60,1],[67,1],[67,1],[69,2],[67,4]],[[65,1],[64,1],[62,1],[60,3]]]}];
{ // a tone for each note
 const m=TM[0],R=22050,b=60/m.bpm;let ns=[],t=.25;for(const p of m.phrases)for(const[q,l]of p){if(q)ns.push([t,l*b,q]);t+=l*b;}const N=Math.ceil((t+.3)*R),d=new Int16Array(N);for(const[a,l,q]of ns){const f=440*2**((q-69)/12);for(let i=0;i<l*R;i++)d[Math.floor(a*R)+i]=8000*Math.sin(2*Math.PI*f*i/R)*Math.exp(-i/R*2);}
 const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+N*2,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(R,24);h.writeUInt32LE(R*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(N*2,40);fs.writeFileSync(root+'/src/audio/tmp-test.wav',Buffer.concat([h,Buffer.from(d.buffer)]));}
const {open}=await import('./play.mjs');
const run=async(w,h,ph,kind,real)=>{
  const {b,p}=await open(w,h,ph);
  await p.evaluate(async({TM})=>{(await import('/src/packs/levi/melodies.js')).MELODIES.splice(0,99,...TM);const m=(await import('/src/packs/levi/index.js')).default,G=__game,R=await import('/src/packs/index.js');G.choice.building=Object.values(R).flatMap(p=>p.buildings||[]).find(q=>q.id==='sheini');G.choice.role=Object.values(R).flatMap(p=>p.roles||[]).find(r=>r.id==='levi');G.day.on.play(m.missions[0].make(0,{}),true);},{TM});
  await p.click('button:text-is("Begin")');
  await p.evaluate(async kind=>{const m=(await import('/src/packs/levi/index.js')).default,G=__game;const s=G.w.plan.spots.duchan;Object.assign(G.me,{x:s.x,z:s.z});window.__res=null;G.games.play(m.games.find(g=>g.id===kind),1,kind==='levi-shir'?undefined:r=>{window.__res=r});},kind);
  if(kind==='levi-shir'){await p.click('#sheet button');}
  const out=await p.evaluate(async real=>{const G=__game,T=G.games,K=c=>T.keys.get(c),set=(c,v)=>{const q=K(c);if(q)v?q.down():q.up()},log=[];let last=performance.now(),t0=last,lt=0;
    for(let i=0;i<(real?1e9:300);i++){const D=T.run.debug();set('KeyA',D.now==='low');set('KeyD',D.now==='high');let dt=1/30;if(real){await new Promise(r=>setTimeout(r,16));const n=performance.now();dt=Math.min(.1,(n-last)/1000);last=n;if(n-t0>14000)break;if(n-t0>lt*1000){lt++;log.push([((n-t0)/1000).toFixed(2),D.t.toFixed(2)])}}T.tick(dt,0);}
    for(let i=0;i<30;i++)G.camera();G.step(.001);G.render();return{ok:T.run.debug().ok,t:T.run.debug().t,ctx:T.sound.a?.state,log:log.join(' ')}},real);
  console.log(w,kind,JSON.stringify(out)); await p.screenshot({path:`/tmp/mel-${w}-${kind.replace(':','_')}.jpg`,type:'jpeg'});
  const end=await p.evaluate(()=>{const G=__game,T=G.games,K=c=>T.keys.get(c),set=(c,v)=>{const q=K(c);if(q)v?q.down():q.up()};let n=0;while(T.on&&document.getElementById('sheet').hidden&&n++<6000){const D=T.run?.debug?.()||{};set('KeyA',D.now==='low');set('KeyD',D.now==='high');T.tick(1/30,0);}return document.getElementById('sheet').innerText.replace(/\n+/g,' / ').slice(0,600)});
  console.log('  ',end); await p.screenshot({path:`/tmp/mel-${w}-end.jpg`,type:'jpeg'}); await b.close();
};
await run(1280,760,0,'levi-shir:sunday',true); await run(390,780,1,'levi-shir',false); await run(1000,760,0,'levi-shir:tuesday',false);
fs.unlinkSync(root+'/src/audio/tmp-test.wav'); process.exit();
