// What the player's own character says and thinks: every such line must have a recording
import {open} from './play.mjs';const {b,p}=await open(900,700,0);const got=[];p.on('response',r=>{if(/voice-/.test(r.url()))got.push(r.url().split('/').pop()+' '+r.status())});
await p.evaluate(()=>{const g=__game,s=g.sound;window.heard=[];for(const k of ['say','think'])s[k]=l=>{heard.push(k+': '+(l.who||'')+': '+l.text);return Promise.resolve()}});
await p.evaluate(()=>{const G=__game;G.day.on.play(G.make('korban-olah',5),true)});await p.click('button:text-is("Begin")');
await p.evaluate(()=>{const m=__game.mission();m.go(m.def.steps.findIndex(s=>s.talk));m.close()});await p.waitForTimeout(400);
await p.click('#sheet button:has-text("geography")');for(let i=0;i<3;i++){await p.waitForTimeout(400);const q=p.locator('#sheet button').first();if(await q.count()&&await q.isVisible())await q.click()}await p.waitForTimeout(500);
await p.evaluate(()=>{const m=__game.mission();m.talkAgain(m.step,()=>{})});await p.waitForTimeout(300);await p.click('#sheet button:has-text("remember")');await p.waitForTimeout(300);console.log((await p.evaluate(()=>heard)).join('\n'),got);await b.close();process.exit()
