// node famhe.mjs [phone]: the players' screens in Hebrew and in the mixed language. A nickname stays as it was typed. Pictures go to /tmp/famhe*.jpg
import {open} from './play.mjs';const ph=process.argv[2]==='phone',{b,p}=await open(ph?390:1280,ph?780:800,ph),bad=[];const is=(n,v)=>{console.log(v?'ok  ':'BAD ',n);if(!v)bad.push(n)},T=()=>p.innerText('#sheet'),ready=()=>p.waitForFunction(()=>window.__game&&document.getElementById('load').hidden),snap=async n=>{await p.evaluate(()=>{__game.camera();__game.render()});await p.screenshot({path:`/tmp/famhe${ph?'p':''}-${n}.jpg`,type:'jpeg',quality:85})};
for(const lang of ['mixed','he']){
  await p.evaluate(lang=>{localStorage.clear();localStorage['beis-hamikdash-shitos']=JSON.stringify({lang})},lang);await p.reload();await ready();
  is(`${lang}: a player with no nickname`,lang==='he'?/שחקן 1/.test(await T()):/Player 1/.test(await T()));
  await p.click('.player .who');await p.click('#sheet .new');await p.fill('#sheet input','Levi');await p.click('#sheet [type=submit]');
  is(`${lang}: Levi on the first screen`,/^\s*L?\s*Levi/m.test(await p.innerText('.player')));is(`${lang}: read aloud`,/^Levi\. /.test(await p.getAttribute('.player .who','aria-label')));
  await p.click('.player .who');const who=await T();is(`${lang}: Levi in the list`,/Levi/.test(who)&&(lang==='mixed'||/מי משחק/.test(who)));await snap(lang+'-who');
  await p.locator('#sheet .acts button').nth(-2).click();await p.locator('.one:has-text("Levi")').click();await p.locator('#sheet .acts button').last().click();const sure=await p.locator('#sheet .acts button').last().innerText();is(`${lang}: ${sure}`,/Levi$/.test(sure)&&(lang==='mixed'||/למחוק/.test(sure)));await snap(lang+'-edit');
  await p.locator('#sheet [data-esc]').click();await p.locator('.one:has-text("Levi")').first().click();await p.locator('.player button').nth(1).click();is(`${lang}: Levi over the progress`,await p.innerText('#sheet h2')==='Levi');await snap(lang+'-progress');
  if(lang==='he'){const left=(await T()).match(/[A-Za-z][A-Za-z ’']+/g)?.filter(t=>!/^Levi/.test(t));is('no English is left: '+(left||[]).join(' | '),!left?.length);}
}
console.log(bad.length?`${bad.length} BAD`:'all ok');await b.close();process.exit(bad.length)
