// node tablet.mjs: a touch tablet starts with light graphics, and starts the next time with the level that was kept
import {open} from './play.mjs';const {b,p}=await open(1280,800,true);let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,JSON.stringify(x))};
const q=()=>p.evaluate(()=>({q:__game.post.quality,w:__game.post.w}));const a=await q();ok('starts light',a.q===1,a);
const set=async at=>{await p.evaluate(at=>localStorage.setItem('beis-hamikdash-graphics',JSON.stringify({at,q:0,ratio:.8,shadow:1024,most:0})),at);await p.reload();await p.waitForFunction(()=>window.__game&&document.getElementById('load').hidden);return q()};
const c=await set(Date.now());ok('kept',c.q===0,c);const d=await set(Date.now()-13e8);ok('after two weeks again',d.q===1,d);
await p.evaluate(()=>__game.render());console.log(bad?'BAD':'all ok');await b.close();process.exit()
