// node overview.mjs [role] [part] [parts]: presses the marks on the page "Every activity", and checks that each begins, in the building, role and day that its row says.
// The roles are yisrael, levi, kohen, gadol and any. The kohen has the most, so run it in parts: kohen 0 3, kohen 1 3, kohen 2 3.
import {open} from './play.mjs';
const role=process.argv[2]||'levi',part=+(process.argv[3]||0),parts=+(process.argv[4]||1),{b,p}=await open(640,400);let err=[];p.on('console',m=>m.type()==='error'&&!/ERR_|404/.test(m.text())&&err.push(m.text().slice(0,200)));p.on('pageerror',e=>err.push(e.message));
const list=()=>p.evaluate(()=>{for(let i=0;i<4&&!document.querySelector('.every');i++){if(document.body.dataset.mode!=='home'){if(!document.getElementById('sheet').hidden)document.querySelector('#sheet [data-esc]')?.click();document.getElementById('main').click()}[...document.querySelectorAll('#sheet button')].find(b=>/Every activity/.test(b.textContent))?.click()}return !!document.querySelector('.every')});
await list();const n=await p.evaluate(r=>document.querySelectorAll(`.every [data-role=${r}] .yes`).length,role);let ok=0,bad=0;
for(let i=part;i<n;i+=parts){err=[];if(!await list()){console.log('The page does not open');bad++;break}
const r=await p.evaluate(({role,i})=>{const q=document.querySelectorAll(`.every [data-role=${role}] .yes`)[i],label=q.getAttribute('aria-label');let u=q.closest('tr');while(u&&!u.classList.contains('under'))u=u.previousElementSibling;const day=(u?.innerText||'').split(' · ')[0];q.click();document.querySelector('#sheet.menu.wide:not([hidden]) .picks .big')?.click();
const c=__game.choice;return{label,day,mode:document.body.dataset.mode,building:c.building.name,role:c.role.id,now:c.day.name}},{role,i});
const good=r.mode==='play'&&!err.length&&r.label.includes(`, ${r.building}:`)&&(role==='any'||r.role===role)&&(/^(Games|The goralos|)$/.test(r.day)||r.day===r.now);good?ok++:bad++;if(!good)console.log('BAD',JSON.stringify(r),err.join(' | '))}
console.log(role,`${ok} good, ${bad} bad, of ${n}`);await b.close();process.exit(bad?1:0);
