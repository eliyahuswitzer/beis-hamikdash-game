// node game-stick.mjs tag phone|desk good|bad [seed]: small early corrections, or none until it is late
import {boot} from './game-boot.mjs';const [tag,ph,how='good',seed='7']=process.argv.slice(2),{p,step,snap,done}=await boot('straight-as-a-stick',tag,ph,+seed);await step(.2);await snap('0');await p.click('#sheet [data-key="1"]');
const play=s=>p.evaluate(([how,s])=>{for(let n=0;n<s*60&&document.getElementById('sheet').hidden;n++){__game.step(1/60);const d=__g.run?.debug?.();if(d?.stage!=='run'||n%(how==='good'?18:36))continue;const e=d.a+d.v*.6;if(Math.abs(e)>(how==='good'?.07:.2)){const k=e>0?'l':'r';__key(k,1);__key(k,0)}}},[how,s]);
await play(9);await snap('1');await play(12);await snap('2');await play(50);await done();
