// node cover.mjs [phone] [he]: the Kohen covers the vessels of the Mishkan, with one wrong cloth on the way
import {open} from './play.mjs';const ph=process.argv.includes('phone'),{b,p}=await open(ph?390:1100,ph?780:700,ph);p.on('pageerror',e=>console.log('ERR',e.message));
if(process.argv.includes('he'))await p.evaluate(async()=>{const l=await import('/src/engine/lang.js');(l.setMode||l.set||l.setLang||console.log)?.('he')});
await p.evaluate(()=>__game.w.pick.game('mishkan-cover'));await p.waitForTimeout(500);console.log('page',(await p.innerText('#sheet').catch(()=>'')).replace(/\n+/g,' / ').slice(0,200));
console.log('on',await p.evaluate(()=>[__game.games.on,__game.games.now?.id]));
const C=await p.evaluate(async()=>{const m=await import('/src/packs/mishkan/cover.js');return{v:m.VESSELS.map(v=>[v.id,v.layers,v.box]),c:Object.keys(m.CLOTHS)}});
const go=(x,z)=>p.evaluate(([x,z])=>{Object.assign(__game.me,{x,z});for(let i=0;i<4;i++)__game.step(.016)},[x,z]),act=()=>p.evaluate(()=>{const v=__game.games.action;const t=v?.verb;v?.fn();__game.step(.016);return t});
const veil=await p.evaluate(()=>{const v=__game.plan().spots['mishkan-veil'];return[v.x,v.z]});
await go(...veil);console.log(await act());
let one=true;for(const [id,ls,box] of C.v)for(const l of ls){if(l==='paroches')continue;const pile=q=>go(-54.5,22+C.c.indexOf(q)*2);const at=()=>id==='aron'?go(...veil):go(box[0]+box[2]/2+1.2,box[1]);
 if(one&&id==='shulchan'){one=false;await pile('argaman');console.log(await act());await at();console.log('wrong',await act());await pile('argaman');await act()}
 await pile(l);const a=await act();await at();console.log(id,l,a,'|',await act())}
await p.evaluate(()=>{for(let i=0;i<30;i++)__game.camera();__game.render()});await p.screenshot({path:`/tmp/cover-${ph?'phone':'pc'}.jpg`,type:'jpeg'});await p.waitForTimeout(800);console.log('end',(await p.innerText('#sheet').catch(()=>'')).replace(/\n+/g,' / ').slice(0,300));await b.close();process.exit()
