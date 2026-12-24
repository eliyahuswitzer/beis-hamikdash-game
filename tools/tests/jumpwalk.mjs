import {open} from './play.mjs';const {b,p}=await open(390,780,true);
await p.click('#sheet .go');await p.click('#sheet .big:has-text("Just walk around")');await p.waitForTimeout(400);
const c=await p.context().newCDPSession(p),box=await p.locator('#jump').boundingBox(),A={x:90,y:560,id:1},A2={x:90,y:470,id:1},J={x:box.x+20,y:box.y+20,id:2},T=(type,l)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:l});
const run=n=>p.evaluate(n=>{let m=0;for(let i=0;i<n;i++){__game.step(1/60);m=Math.max(m,__game.me.up)}return[+m.toFixed(2),+__game.me.speed.toFixed(1)]},n);
await T('touchStart',[A]);await T('touchMove',[A2]);console.log('walking',await run(20));await T('touchStart',[A2,J]);console.log('jumped while walking (height, speed)',await run(25));await run(60);await T('touchEnd',[]);
await p.tap('#jump');console.log('a tap by itself',await run(25));await run(60);console.log('only once',await run(30));await b.close();process.exit()
