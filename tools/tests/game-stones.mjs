// node game-stones.mjs tag phone|desk good|bad [seed]
import {boot} from './game-boot.mjs';const [tag,ph,how='good',seed='7']=process.argv.slice(2),{p,step,snap,done,sheet}=await boot('whole-stones',tag,ph,+seed);await step(.2);await p.click('#sheet [data-key="1"]');
const D=()=>p.evaluate(()=>__g.run?.debug?.()),press=async id=>{await p.evaluate(id=>{__key(id,1);__key(id,0)},id);await step(.1)};let shot={};
for(let n=0;n<400;n++){if(await sheet())break;const s=await D();if(!s)break;if(s.busy){if(s.q.iron&&!s.q.touched&&n%5===4)await snap('iron');await step(.4);continue}
if(s.felt<6.2){await p.evaluate(()=>__key('feel',1));if(s.q.nick&&!shot[s.i]){for(let k=0;k<200;k++){await step(.05);if((await D()).q.found)break}await snap('n'+s.i);shot[s.i]=1}else await step(1);await p.evaluate(()=>__key('feel',0));if(!s.q.nick&&!shot[s.i]){shot[s.i]=1;await snap('w'+s.i)}continue}
const bad=!!(s.q.nick||s.q.touched);await press((how==='bad'&&s.i%2?!bad:bad)?'unfit':'fit')}
console.log((await sheet()).slice(0,200));if(how==='bad'){await p.click('#sheet button:has-text("trowel")');await step(.1);await p.click('#sheet [data-key="1"]')}await step(.1);await p.click('#sheet button:has-text("cloth")');await done();
