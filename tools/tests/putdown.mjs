import {open} from './play.mjs';const [id,step,carry]=process.argv.slice(2),{b,p}=await open(560,420);p.on('pageerror',e=>console.log('ERR',e.message));
await p.evaluate(id=>{const G=__game;G.stop();G.day.on.play(G.make(id,5),true)},id);await p.click('#sheet button:text-is("Begin")');
console.log(await p.evaluate(([s,c])=>{const G=__game,m=G.mission();const i=m.def.steps.findIndex(q=>q.id===s||q.show===s);m.go(i);G.fx.run('carry:'+c);const y=G.floor(-62,112,1e5);Object.assign(G.me,{x:-62,z:112,y,eyeY:y,face:1,v:0,up:0});G.ctl.yaw=1;for(let k=0;k<40;k++)G.step(1/30);return JSON.stringify([m.step.id,m.step.show,G.w.carry,document.getElementById('verb').textContent])},[step,carry]));
await p.evaluate(()=>{const G=__game;G.ctl.btn=true;G.step(1/30);G.step(1/30);G.ctl.btn=false});
const P=[];for(let i=0;i<6;i++){await p.evaluate(()=>{const G=__game;for(let k=0;k<18;k++){G.step(1/30);G.camera()}G.render()});P.push(`/tmp/pd${i}.jpg`);await p.screenshot({path:P.at(-1),type:'jpeg'})}
await b.close();const {execSync}=await import('child_process');execSync(`ffmpeg -y -loglevel error -i /tmp/pd%d.jpg -vf scale=420:-1,tile=3x2 -frames:v 1 /tmp/pd.jpg`);process.exit()
