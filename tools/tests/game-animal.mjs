// node game-animal.mjs tag phone|desk good|bad [seed]
import {boot} from './game-boot.mjs';const [tag,ph,how='good',seed='7']=process.argv.slice(2),{p,step,snap,done,sheet}=await boot('found-animal',tag,ph,+seed);await step(.2);await p.click('#sheet [data-key="1"]');
const D=()=>p.evaluate(()=>__g.run?.debug?.()),press=async id=>{await p.evaluate(id=>{__key(id,1);__key(id,0)},id);await step(.1)};let last=-1;
for(let n=0;n<200;n++){if(await sheet())break;const s=await D();if(!s)break;if(s.busy||s.i===last){await step(.4);continue}last=s.i;await step(.6);await snap('a'+s.i);const ok=s.c.far?'lost':s.male?'olah':'shelamim';await press(how==='bad'&&s.i%2?'pesach':ok);if(s.i===1)await snap('r')}
await done();
