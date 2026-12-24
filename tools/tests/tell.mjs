// The feedback box, without sending anything: the form's address is answered here. `node tests/tell.mjs [phone]`
const phone=process.argv[2]==='phone',{open}=await import('./play.mjs'),{b,p}=await open(phone?390:1280,phone?780:760,phone);
const got=[];let mode='ok';await p.context().route('**/formResponse',r=>{got.push(new URLSearchParams(r.request().postData()));return mode==='ok'?r.fulfill({status:200,body:''}):r.abort()});
const msg=()=>p.textContent('#sheet [role=status]'),t=(n,v)=>console.log(v?'ok  ':'FAIL',n);
const openBox=async()=>{await p.click('#sheet button:text-is("Feedback")');await p.waitForSelector('#tell')};
const shot=n=>p.screenshot({path:`/tmp/tell-${phone?'phone':'desk'}-${n}.jpg`,type:'jpeg',quality:80});
await openBox();await p.click('#sheet button.go');t('empty is refused',/Write something/.test(await msg()));
await p.fill('#tell','Write to me at a@b.com');await p.click('#sheet button.go');t('an email is refused',/take it out/.test(await msg())&&!got.length);
await p.fill('#tell','wasd e f p v ? 123 the ramp');await p.click('#sheet button:has-text("An idea")');await shot('box');
await p.click('#sheet button:text-is("Close")');await openBox();t('the draft is kept',await p.inputValue('#tell')==='wasd e f p v ? 123 the ramp');
mode='fail';await p.click('#sheet button.go');await p.waitForSelector('#sheet .out a');const l=new URL(await p.getAttribute('#sheet .out a','href'));t('failing offers the form, filled in',l.searchParams.get('entry.302541283')==='wasd e f p v ? 123 the ramp'&&l.searchParams.get('entry.1961513012')==='An idea'&&await p.inputValue('#tell')!=='');await shot('failed');
await p.fill('#tell','ש'.repeat(1900));await p.click('#sheet button.go');await p.waitForSelector('#sheet .out button');t('a long one is copied',!/302541283/.test(await p.getAttribute('#sheet .out a','href')));
mode='ok';got.length=0;await p.fill('#tell','The ramp & the "sovev" = fine?');await p.click('#sheet button:has-text("Something else")');await p.click('#sheet button.go');await p.waitForSelector('text=Thank you');const g=got[0];t('sent whole, once',got.length===1&&g.get('entry.302541283')==='The ramp & the "sovev" = fine?'&&g.get('entry.1961513012')==='__other_option__'&&g.get('entry.1961513012.other_option_response')==='Something else'&&/^v[\d.]+, Bayis Sheini/.test(g.get('entry.2038768521')));await shot('sent');
await p.click('#sheet button:text-is("Close")');await openBox();t('the box is empty again',await p.inputValue('#tell')==='');await p.fill('#tell','another');await p.click('#sheet button.go');t('too soon is refused',/wait a moment/.test(await msg())&&got.length===1);
await p.keyboard.press('Escape');t('back on the first screen',await p.isVisible('#sheet.home'));
await b.close();process.exit();
