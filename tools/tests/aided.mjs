import {open} from './play.mjs';const {b,p}=await open(500,400);p.on('pageerror',e=>console.log('ERR',e.message));
await p.evaluate(()=>{const G=__game;G.day.on.play(G.make('korban-olah',5),true)});await p.click('button:text-is("Watch it done")');
console.log(await p.evaluate(()=>{const G=__game,m=G.mission();G.auto.speed=4;let n=0;while(!(G.perf()&&m.step.points)&&n++<9000)G.run(1/60,1e9);const id=m.step.id,i=m.i;G.auto.stop();n=0;while(m.i===i&&n++<3000)G.step(1/30);return JSON.stringify([id,m.results.at(-1),m.score])}));await b.close();process.exit()
