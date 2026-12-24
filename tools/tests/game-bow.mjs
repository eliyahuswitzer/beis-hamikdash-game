// node game-bow.mjs tag phone|desk [delay in seconds]
import {boot} from './game-boot.mjs';const [tag,ph,lag='0.1']=process.argv.slice(2),{p,step,snap,done}=await boot('bow-together',tag,ph);await step(.2);await snap('0');await p.click('#sheet [data-key="1"]');await step(3);await snap('1');
for(let n=0;n<9;n++){const end=await p.evaluate(([lag,n])=>{for(let i=0;i<60*20;i++){const d=__g.run.debug();if(d.i===n&&d.t>=d.blast+lag){__key('bow',1);__key('bow',0);return}__game.step(1/60)}},[+lag,n]);if(n===0||n===4){await step(1);await snap('b'+n);await step(1.3)}else await step(2)}
await step(2);console.log(JSON.stringify(await p.evaluate(()=>__g.run?.debug?.())));await done()
