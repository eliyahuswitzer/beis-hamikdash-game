// node ket.mjs tag phone|desk whole|lesson lag err : a player with a reaction time (seconds) and an error
import {open} from './play.mjs';const [tag,ph,mode,lag='.2',err='.1',seed='4']=process.argv.slice(2),P=ph==='phone',{b,p}=await open(P?411:1200,720,P);
await p.evaluate(async seed=>{const g=(await import('/src/games/ketores.js')).default;window.__g={};const G=__game.games,f=G.finish.bind(G);G.finish=r=>{__g.result=r;f(r)};__g.run=G.play(g,seed)},+seed);await p.waitForTimeout(300);
const snap=n=>p.screenshot({path:`/tmp/${tag}-${n}.jpg`,type:'jpeg',quality:82});if(tag!=='x')await snap('0');else await p.evaluate(()=>{const C=CanvasRenderingContext2D.prototype;for(const k of['fill','stroke','fillRect','ellipse','roundRect','fillText'])C[k]=()=>{}});
await p.evaluate(([lag,err])=>{const on={},hist=[];const set=(k,v)=>{if(!!on[k]===!!v)return;on[k]=v;document.querySelector(`#pads [data-id=${k}]`)?.dispatchEvent(new PointerEvent(v?'pointerdown':'pointerup',{bubbles:true,pointerId:k==='l'?1:2,pointerType:'touch'}))};let part='',lt=0,side='l',rel={};
window.__bot=()=>{const d=__g.run.debug();if(d.stage!=='do'){set('l',0);set('r',0);hist.length=0;part='';return}hist.push(JSON.parse(JSON.stringify(d)));const o=hist[Math.max(0,hist.length-1-Math.round(lag*60))],s=o.s,n=()=>(Math.random()-.5)*2*err;if(part!==d.id){part=d.id;lt=d.t;rel={tl:0,tr:0,l:.96-lag*.55+n()*.35,r:.96-lag*.55+n()*.35}}
if(d.id==='fill')for(const k of'lr')set(k,s[k]<rel[k]&&!s['end'+k]);
if(d.id==='carry')for(const k of'lr'){set(k,0);const dt=d.t-(rel['t'+k]||-9);if(d.t<.02)rel['t'+k]=0;const v=s[k]+s['v'+k]*lag+n()*.5<-.05;if(v&&dt>lag+.12){set(k,1);rel['t'+k]=d.t}}
if(d.id==='draw'){set('l',0);set('r',0);const g=s.th+s.v*lag*1.2+n()*.6;if(d.t-lt>.13&&(Math.abs(g)>.1||d.t-lt>.3)){const k=Math.abs(g)>.1?(g>0?'r':'l'):side;set(k,1);side=k==='l'?'r':'l';lt=d.t}}
if(d.id==='turn'){const v=(s.run||0)+s.v*.25+n()*.1<.2;set('l',v);set('r',v)}
if(d.id==='heap'){const f=Math.sin((s.phase||0)+lag*2+n()*.5)>.45;set('l',f);set('r',f)}
if(d.id==='smoke'){set('l',0);set('r',0);if(s.fill>=1&&d.t-lt>.62){set(side,1);side=side==='l'?'r':'l';lt=d.t}}}},[+lag,+err]);
await p.click(`#sheet [data-key="${mode==='whole'?2:1}"]`);if(tag==='x')await p.evaluate(()=>{__g.n=600});let last='',log=[],n=0;
for(let i=0;i<400;i++){const r=await p.evaluate(()=>{const log=[];for(let i=0;i<(__g.n||30);i++){if(!document.getElementById('sheet').hidden)break;__game.step(1/60);__bot()}const d=__g.run?.debug?.()||{};return{id:d.id,stage:d.stage,kept:d.kept,t:d.t,sheet:!document.getElementById('sheet').hidden,res:__g.result&&[__g.result.medal,__g.result.lines]}});
 if(r.id!==last){last=r.id;n=0;}n++;if(n===5&&tag!=='x')await snap(r.id);if(r.stage==='after')log.push(r.id+':'+r.kept);if(r.res)log.push(JSON.stringify(await p.evaluate(()=>__g.run?.debug?.().lost)));if(r.res){console.log(tag,lag,err,JSON.stringify(r.res),[...new Set(log)].join(' '));if(tag!=='x')await snap('end');break}if(r.sheet)await p.click('#sheet [data-key="1"]')}
await b.close();process.exit()
