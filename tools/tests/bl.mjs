// node bl.mjs tag wait [phone]: catches the blood after waiting so many seconds (99: never)
import {open} from './play.mjs';const [tag,w,ph]=process.argv.slice(2),{b,p}=await open(ph?390:900,ph?780:560,!!ph);
await p.evaluate(async()=>{const m=await import('/src/data/missions/kohen-korban.js');__game.day.on.play(m.kohenKorban(5,'shelamim'))});await p.click('button:text-is("Begin")');
const run=s=>p.evaluate(s=>{for(let i=0;i<s*60;i++){__game.step(1/60);__game.camera()}__game.render()},s),pic=n=>p.screenshot({path:`/tmp/${tag}-${n}.jpg`,type:'jpeg',quality:82});
await p.evaluate(()=>{const G=__game,m=G.mission(),i=m.def.steps.findIndex(s=>s.id==='kabbalah');G.sheep.visible=false;m.go(i);const q=G.plan().spots.kohenSide;Object.assign(G.me,{x:q.x,z:q.z,y:q.y,eyeY:q.y})});await run(3);console.log(await p.innerText('#sheet'));await pic('ask');await p.click('.opt >> nth=0');
let t=0;for(const s of [1,3,5]){if(+w<s)break;await run(s-t);t=s;await pic('w'+s);}
if(+w<9){await run(Math.max(0,+w-t));await p.evaluate(()=>{__game.ctl.keys.add('KeyE')});await run(.2);await p.evaluate(()=>__game.ctl.keys.clear());await run(1.4);await pic('catch');await run(3)}else await run(3);console.log((await p.innerText('#sheet')).slice(0,500),'|',await p.innerText('#toast'),'|',await p.innerText('#score'),await p.evaluate(()=>__game.mission().step?.id));await pic('end');await b.close();process.exit()
