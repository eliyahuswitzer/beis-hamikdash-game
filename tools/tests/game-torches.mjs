// node game-torches.mjs tag phone|desk|low good|bad [seed]: throws on the beat, or a little wild
import {boot} from './game-boot.mjs';const [tag,ph,how='good',seed='7']=process.argv.slice(2),{p,step,snap,done,sheet}=await boot('eight-torches',tag,ph,+seed);await step(1);await snap('0');await p.click('#sheet [data-key="1"]');
const play=s=>p.evaluate(([how,s])=>{for(let n=0;n<s*60&&document.getElementById('sheet').hidden;n++){const d=__g.run?.debug?.();if(d?.off!=null){window.__aim??=how==='bad'?(Math.random()-.5)*.36:(Math.random()-.5)*.08;if(d.off>=__aim){const k=d.next<0?'l':'r';__key(k,1);__key(k,0);__aim=null}}__game.step(1/60)}},[how,s]);
for(let i=0;i<30;i++){await play(5);const s=await sheet();await snap('p'+i);console.log(JSON.stringify(await p.evaluate(()=>__g.run.debug?.()||{})));if(/Play again/.test(s))break}
await done();
