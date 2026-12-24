// node game-taunt.mjs tag phone|desk none|race|win|twice : runs the race evenly and shows off along the way
import {boot} from './game-boot.mjs';const [tag,ph,how='race']=process.argv.slice(2),{p,step,snap,done}=await boot('ramp-race',tag,ph,3);await step(.2);await snap('0');await p.click('#sheet [data-key="1"]');await step(2.8);
await p.evaluate(()=>{window.__n=0;window.__side=0;window.__go=(sec,want,max)=>{for(let i=0;i<sec*60;i++){if(!document.getElementById('sheet').hidden)return'sheet';const d=__g.run.debug();if(d.stage==='run'&&__n++%10===0){const k=__side?'right':'left';__key(k,1);__key(k,0);__side^=1}const b=document.querySelector('#pads [data-id=taunt]');if(!b.hidden&&d.taunts<max&&d.stage===want){__key('taunt',1);__key('taunt',0);return'taunted'}__game.step(1/60)}return'time'}});
const go=(...a)=>p.evaluate(a=>__go(...a),a);let r='';
if(how==='race'||how==='twice'){r+=await go(12,'run',1);await step(.5);await snap('taunt');await step(.7);await snap('back')}
if(how==='twice'){r+=await go(14,'run',2);await step(1.6);await snap('trip')}
if(how==='win'){r+=await go(20,'over',1);await step(.6);await snap('won')}
await go(1,'none',0);await snap('run');await go(45,'none',0);console.log(r,JSON.stringify(await p.evaluate(()=>__g.run?.debug?.())));await done();
