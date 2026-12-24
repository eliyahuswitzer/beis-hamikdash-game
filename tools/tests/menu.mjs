import {open,shot} from './play.mjs';const ph=process.argv[2]==='phone';const {b,p}=await open(ph?390:1280,ph?780:800,ph);
await p.click('button:text-is("Kohen")');await p.waitForTimeout(500);await p.click('#sheet .go');await p.waitForTimeout(300);await shot(p,'menu'+(ph?'p':''));console.log((await p.innerText('#sheet')).slice(0,300));
await p.click('#sheet button:has-text("Shelamim")');await p.waitForTimeout(400);console.log((await p.innerText('#sheet')).slice(0,200));await p.click('button:text-is("Begin")');
await p.evaluate(()=>{for(let i=0;i<60;i++)__game.step(1/60)});await shot(p,'menu2'+(ph?'p':''));
await p.evaluate(()=>{__game.mission().fine(-5,'test')});await b.close();process.exit()
