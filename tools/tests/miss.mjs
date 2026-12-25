// node miss.mjs mission opts step:choice ... : picks a wrong answer at each step named, and prints what is said
const [id,opts,...w]=process.argv.slice(2),{open}=await import('./play.mjs'),{b,p}=await open(640,400,false);
for(const q of w){const [step,n]=q.split(':');
await p.evaluate(([id,o])=>{const G=__game;G.day.on.play(G.make(id,+5,JSON.parse(o)))},[id,opts]);await p.click('button:text-is("Begin")');
await p.evaluate(step=>{const G=__game,m=G.mission();for(let i=0;i<40&&m.step.id!==step;i++){m.skip();document.querySelector('#sheet:not([hidden]) button')?.click();for(let j=0;j<20;j++)G.step(1/30)}const S=G.w.plan.spots[m.step.at];Object.assign(G.me,{x:S.x,z:S.z,y:S.y??G.w.phys.floor(S.x,S.z,1e5)});for(let j=0;j<900&&document.getElementById('sheet').hidden;j++){j%90<60?G.ctl.keys.add('KeyE'):G.ctl.keys.delete('KeyE');G.step(1/30)}G.ctl.keys.clear()},step);
const t=async()=>(await p.innerText('#sheet')).replace(/\n+/g,' / ');console.log(step,'ASK',await t());await p.click(`#sheet [data-key="${n}"]`);await p.waitForTimeout(50);console.log('  ->',await t());await p.click('#sheet button');console.log('  next',await p.evaluate(()=>{const G=__game;for(let j=0;j<60;j++)G.step(1/30);return [G.mission().step?.id,G.mission().score]}));}
await b.close();process.exit()
