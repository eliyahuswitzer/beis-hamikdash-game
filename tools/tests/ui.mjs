// node ui.mjs: pictures of the buttons at a phone's and a small window's size
import {open} from './play.mjs';
for(const [n,w,h,t] of [['phone',390,780,true],['small',1000,600,false]]){const {b,p}=await open(w,h,t);const S=q=>p.screenshot({path:`/tmp/ui-${n}-${q}.jpg`,type:'jpeg'});
await p.waitForTimeout(400);await S('home');
await p.evaluate(()=>{const G=__game;G.w.pick.mission('korban-olah','sheini')});await p.waitForTimeout(500);await S('intro');
await p.evaluate(()=>{const s=document.getElementById('sheet');[...s.querySelectorAll('button')].find(b=>/Begin|Start|Play/.test(b.textContent))?.click()});await p.waitForTimeout(300);
for(const st of ['meet','mizrak','shechitah','kabbalah']){const r=await p.evaluate(async st=>{const G=__game;let k=0;while(G.mission()?.step?.id!==st&&k++<40){if(G.on?.skip)G.on.skip();else document.getElementById('skip')?.click();for(let i=0;i<200;i++)G.step(1/30);const s=document.getElementById('sheet');if(!s.hidden)[...s.querySelectorAll('button')].filter(b=>!/menu/i.test(b.textContent))[0]?.click()}const m=G.mission(),s=G.plan().spots[m.step.at]||{};Object.assign(G.me,{x:s.x??G.me.x,z:s.z??G.me.z});for(let i=0;i<30;i++)G.step(1/30);for(let i=0;i<60;i++)G.camera();G.render();
 const R=id=>{const e=document.getElementById(id);if(!e||e.hidden)return;const r=e.getBoundingClientRect();return r.width?[id,...[r.left,r.top,r.right,r.bottom].map(Math.round)]:0};return JSON.stringify([m.step.id,...['quick','extras','action','do','goal','thoughts','mentor','hud','map','watch','skip','swap','way'].map(R).filter(Boolean)])},st);console.log(n,r);await S(st)}
await b.close()}process.exit()
