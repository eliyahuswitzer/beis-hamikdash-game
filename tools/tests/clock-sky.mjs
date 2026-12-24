// node clock-sky.mjs [phone] [look:[x,z,yaw,pitch]] [hours...]: a picture of the Azarah at each hour, in /tmp/sky-<hour>.jpg
const a=process.argv.slice(2),ph=a[0]==='phone';if(ph)a.shift();const look=a[0]?.includes(':')?JSON.parse(a.shift().slice(5)):null;const {open}=await import('./play.mjs'),{b,p}=await open(ph?390:960,ph?780:540,ph);
await p.evaluate(()=>{const G=__game;G.day.on.walk()});
for(const h of a.length?a.map(Number):[-1.2,-.5,0,.5,3,6,10,11.6,12.2,15]){await p.evaluate(([h,look])=>{const G=__game,w=G.w;if(look){w.put(look[0],look[1],look[2]);G.ctl.yaw=look[2];G.ctl.pitch=look[3]??.05;}else{w.put(-10,95,.9);G.ctl.yaw=1.1;G.ctl.pitch=.02;}w.hour=h;for(let i=0;i<14;i++)G.step(1/60);for(let i=0;i<50;i++)G.camera();G.render()},[h,look]);await p.screenshot({path:`/tmp/${process.env.TAG||'sky'}-${ph?'p':''}${h}.jpg`,type:'jpeg',quality:80})}
console.log('done');await b.close();process.exit()
