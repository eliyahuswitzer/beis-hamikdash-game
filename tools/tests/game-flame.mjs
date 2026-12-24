// node game-flame.mjs tag phone|desk good|bad [seed]
import {boot} from './game-boot.mjs';const [tag,ph,how='good',seed='7']=process.argv.slice(2),{p,step,snap,done,sheet}=await boot('which-flame',tag,ph,+seed);await step(.2);await p.click('#sheet [data-key="1"]');await step(.5);await snap('0');
const d=()=>p.evaluate(()=>__g.run?.debug?.()),press=async id=>{await p.evaluate(id=>{__key(id,1);__key(id,0)},id);await step(.1)};if(how==='bad')for(const k of ['lamp3','leave'])await press(k);let shot=0;
for(let n=0;n<200;n++){if(await sheet())break;const s=await d();if(!s)break;if(s.busy){await step(.5);continue}if(s.chosen!=null){if(shot++<1)await snap('pick');if(how==='bad'&&n%3===0)await press('small');await press(s.chosen===3||!s.lamps.some(l=>l.on)?'out':'next');continue}if(s.count===5&&!s.wentOut){if(how==='bad')await press('lamp'+s.lamps.findIndex(l=>!l.done));await press('leave');if(shot<9){shot=9;await snap('out')}continue}
const all=s.lamps.every(l=>!l.on),i=all?3:s.lamps.findIndex(l=>!l.done);if(i<0){await step(.5);continue}await press('lamp'+i)}
console.log(JSON.stringify(await p.evaluate(()=>__g.result?.medal)));await done();
