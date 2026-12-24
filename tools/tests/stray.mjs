// node stray.mjs [phone]: things done in the wrong place: what the button says, what the page says, picking it up again, and going back in time
import {open} from './play.mjs';const ph=process.argv[2]==='phone',only=process.argv[3],{b,p}=await open(ph?390:1100,ph?780:700,ph);let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x??'')};p.on('pageerror',e=>ok('error',0,e.message));
const run=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)__game.step(1/30)},s),txt=async()=>(await p.innerText('#sheet')).replace(/\n+/g,' / ');
const go=async(id,opts,step,carry,full)=>{await p.evaluate(([id,o])=>{const G=__game;G.day.on.play(G.make(id,5,o),true)},[id,opts]);await p.click('#sheet button:text-is("Begin")');await run(.3);await p.evaluate(([s,c,f])=>{const G=__game,m=G.mission();document.exitPointerLock?.();m.go(m.def.steps.findIndex(q=>q.id===s));if(c)G.fx.run('carry:'+c);if(f)G.acts.full=f},[step,carry,full]);await run(.4)};
const at=async(x,z,y,face=0)=>{await p.evaluate(([x,z,y,f])=>{const G=__game,h=G.floor?.(x,z,y??1e5)??y;Object.assign(G.me,{x,z,y:h,eyeY:h,face:f,v:0,up:0,vy:0});G.ctl.yaw=f},[x,z,y,face]);await run(1.2);return p.evaluate(()=>document.getElementById('act').hidden?null:document.getElementById('verb').textContent)};
const press=async(s=8)=>{await p.evaluate(()=>{const G=__game;G.ctl.btn=true;G.step(1/30);G.step(1/30);G.ctl.btn=false;G.step(1/30)});await run(s)};const hid=()=>p.evaluate(()=>document.getElementById('sheet').hidden),st=()=>p.evaluate(()=>{const G=__game,m=G.mission();return{step:m.step?.id,score:m.score,busy:m.busy,carry:G.w.carry,left:G.acts.left.length}});
const T=[
['east side of the ramp',['avodah-head',{},'set','headleg'],[-34,115,null,-1.57],/Put it down here/,/east side/,'again'],
['upper half',['avodah-head',{},'set','headleg'],[-38,98,null,0],/Put it down/,/upper half/,'again'],
['limb on the floor',['avodah-head',{},'set','headleg'],[-60,112,null,1],/Put it down/,/on the floor/,'again'],
['flour on the floor',['avodah-soles',{},'burn','flour'],[-60,112,null,1],/Put it down/,/not the place for the flour/,'again'],
['wine on the floor',['avodah-wine',{},'pour','jug'],[-60,112,null,1],/Pour the wine/,/wine is on the floor/,'on'],
['ash',['avodah-deshen',{},'pile','panFull'],[-60,112,null,1],/Pile/,/place of the ash/,'again'],
['blood on the floor',['avodah-dam',{},'ne','bowl',.9],[-62,108,null,2.6],/Pour the blood out/,/blood is on the floor/,'again'],
['southeast',['avodah-dam',{},'ne','bowl',.9],[-19.8,94.7,null,.78],/Throw the blood/,/atoned/,'stop'],
['the ramp',['avodah-dam',{},'ne','bowl',.9],[-38,112,null,0],/Pour the blood/,/atoned/,'stop'],
['rest of the blood',['avodah-dam',{},'rest','bowl',.6],[-62,108,null,2.6],/Pour it out/,/southern yesod/,'on'],
['tamid in the south',['avodah-shechitah',{},'shechitah'],[-66,112,null,1.57],/Do the shechitah/,/pasul/,'stop',14],
['tamid at another ring',['avodah-shechitah',{},'shechitah'],[-34,44,null,1.57],/Do the shechitah/,/not its ring/,'on',14],
['olah in the south',['korban-olah',null,'shechitah'],[-66,112,null,1.57],/Do the shechitah/,/pasul/,'stop',14],
];
for(const [n,g,a,verb,page,end,len] of T){if(only&&!n.includes(only))continue;await go(...g);const v=await at(...a);ok(n+': button',verb.test(v||''),v);if(!v)continue;const was=await st();
 await p.evaluate(()=>{const G=__game;G.ctl.btn=true;G.step(1/30);G.step(1/30);G.ctl.btn=false});await run(len?4.5:1.5);await p.evaluate(()=>__game.render());await p.screenshot({path:`/tmp/st-${n.replace(/ /g,'_')}${ph?'p':''}.jpg`,type:'jpeg',quality:80});await run(len||5);const t=await txt();ok('  page',!(await hid())&&page.test(t),t.slice(0,330));
 const mid=await st();if(await hid())continue;await p.click('#sheet .go');await run(4.5);const now=await st();
 if(end==='again')ok('  in his hands again',now.step===was.step&&now.carry===was.carry&&!now.busy&&now.score<was.score,JSON.stringify([was,now]));if(end==='on')ok('  goes on',now.step!==was.step&&now.score<=was.score,JSON.stringify([was,now]));if(end==='stop')ok('  it ends',!now.step,(await txt()).slice(0,140));
 await p.evaluate(()=>{const s=document.getElementById('sheet');const q=s.hidden?null:s.querySelector('[data-r]');q?q.click():__game.history.go(__game.history.list.findLastIndex(e=>e.points<0))});await p.waitForTimeout(1000);await run(.5);const back=await st();ok('  back in time',back.step===was.step&&back.score===was.score&&back.carry===was.carry,JSON.stringify(back));}
console.log(bad?'BAD':'all ok');await b.close();process.exit()
