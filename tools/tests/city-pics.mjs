// Pictures from places in the city. argv: a list of [name, x, z, yaw, pitch, hour, zoom] as JSON, then width, height
const {open}=await import('./play.mjs'); const V=JSON.parse(process.argv[2]),W=+(process.argv[3]||1280),H=+(process.argv[4]||760),role=process.argv[5]||'Yisrael';
const {b,p}=await open(W,H,W<600);
await p.click(`#sheet fieldset >> text=${role}`);await p.waitForTimeout(300);
await p.evaluate(()=>{const G=__game;const s=G.w;G.def().free;});
await p.click('#sheet .go');await p.waitForTimeout(300);const all=await p.$$eval('#sheet button',l=>l.map(x=>x.textContent.trim().slice(0,60)));if(process.env.LIST)console.log(all);
await p.click('#sheet button:has-text("Just walk around")').catch(()=>console.log('no walk',all));await p.waitForTimeout(300);
for(const [n,x,z,yaw,pit=-.05,hour,zoom] of V){const t=Date.now();
 const r=await p.evaluate(async([x,z,yaw,pit,hour,zoom])=>{const G=__game,w=G.w;G.stop?.();const c=()=>w.scene.children.find(o=>o.name==='city');w.put(x,z,yaw);G.me.y=G.me.eyeY=G.floor(x,z);const t=performance.now();for(let i=0;i<400&&!(c()&&c().visible);i++){G.step(.02);await new Promise(r=>setTimeout(r,20))}const load=performance.now()-t;if(hour!=null)w.hour=hour;for(let i=0;i<40;i++){G.ctl.yaw=yaw;G.ctl.pitch=pit;if(zoom)G.ctl.zoom=zoom;G.step(.05);G.camera()}for(let i=0;i<60;i++)G.camera();G.render();return{y:G.me.y,zone:G.ui?.z||w.phys.zone(G.me.x,G.me.z,G.me.y)?.name,load:Math.round(load),calls:G.info.render.calls,tris:G.info.render.triangles,seen:!!c()?.visible}},[x,z,yaw,pit,hour,zoom]);
 await p.screenshot({path:`/tmp/city-${n}.jpg`,type:'jpeg',quality:84});console.log(n,JSON.stringify(r),Date.now()-t)}
await b.close();process.exit();
