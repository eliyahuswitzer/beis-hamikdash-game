// node solid.mjs: nobody may stand in or walk through anything solid, and low things that are not solid are listed
import {open} from './play.mjs';const {b,p}=await open(800,600);
console.log(await p.evaluate(async()=>{const G=__game,P=G.plan(),out=[];const {Physics}=await import('/src/engine/physics.js');const ph=new Physics(P),fl=(x,z)=>ph.floor(x,z,1e5)??0;
const bad=(x,z,r)=>{const y=fl(x,z);return P.solid.find(s=>!s.over&&x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r&&(!s.round||Math.hypot(x-s.round.x,z-s.round.z)<s.round.r+r)&&ph.top(s,z)>y+.3&&s.y0<y+3)};
P.people.forEach((q,i)=>{const s=bad(q[0],q[1],.45);if(s)out.push(['person',i,q[2],q[0],q[1],JSON.stringify(s).slice(0,110)])});
P.walkers.forEach((w,i)=>{for(let j=1;j<w.length;j++){const[a,c]=[w[j-1],w[j]],l=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let d=0;d<l;d+=.4){const s=bad(a[0]+(c[0]-a[0])*d/l,a[1]+(c[1]-a[1])*d/l,.5);if(s){out.push(['walker',i,j,d|0,JSON.stringify(s).slice(0,110)]);break}}}});
for(const k of['lamb','tamidLamb','owner','lambSide'])if(P.spots[k]){const s=bad(P.spots[k].x,P.spots[k].z,.5);if(s)out.push(['spot',k,JSON.stringify(s).slice(0,110)])}
const seen=new Set();for(const q of P.boxes){if(q.solid)continue;const x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2,y=fl(x,z);if(q.y0<y+2.6&&q.y1>y+.6&&(q.x1-q.x0)*(q.z1-q.z0)>.3&&!ph.hit(x,z,y,.1)&&!P.walk.some(w=>w.x0===q.x0&&w.z0===q.z0))out.push(['open',q.mat,q.x0,q.x1,q.y0-y,q.y1-y,q.z0,q.z1].map(v=>typeof v==='number'?Math.round(v*10)/10:v))}
return out.map(o=>o.join(' ')).join('\n')}));await b.close();process.exit()
