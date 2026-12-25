// Opens one game for a test: node game-….mjs tag phone|desk|low (a computer window of 1000 by 600). Returns {b, p, P, step(seconds), snap(name), key(id, on), sheet()}
import {open} from './play.mjs';
export async function boot(game,tag,ph,seed=7){const P=ph==='phone',{b,p}=await open(P?411:ph==='low'?1000:1200,ph==='low'?600:720,P);
await p.evaluate(async([game,seed,P])=>{const g=(await import(`/src/games/index.js`)).GAMES.find(q=>q.id===game)||(await import(`/src/games/${game}.js`)).default;window.__g={};const G=__game.games,f=G.finish.bind(G);G.finish=r=>{__g.result=r;f(r)};__g.run=G.play(g,seed);
window.__key=(id,on)=>{const el=document.querySelector(`#pads [data-id=${id}]`);if(P)el.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{bubbles:true,pointerId:1,pointerType:'touch'}));else{const code=[...G.keys].find(([k,v])=>v.el===el)[0];dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}))}};},[game,seed,P]);
const step=s=>p.evaluate(s=>{for(let i=0;i<s*60&&document.getElementById('sheet').hidden;i++)__game.step(1/60)},s);
const snap=async n=>{await p.evaluate(()=>{for(let i=0;i<30;i++)__game.camera();__game.render()});await p.screenshot({path:`/tmp/${tag}-${n}.jpg`,type:'jpeg',quality:82})};
const sheet=()=>p.evaluate(()=>{const s=document.getElementById('sheet');return s.hidden?'':s.innerText.replace(/\n+/g,' / ')});
const done=async()=>{console.log(tag,(await sheet()).slice(0,650));await snap('end');await b.close();process.exit()};return{b,p,P,step,snap,sheet,done}}
