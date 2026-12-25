// node mishnah.mjs tag [phone] [yoma:3:8,sukkah:4:1]: compares the text with the edition when MISHNAH_TEXT names a folder with its chapters, then plays each line and takes a picture of it.
import fs from 'fs'; import { open } from './play.mjs';
const [tag, ph, only] = process.argv.slice(2), phone = ph === 'phone', { MASECHTOS } = await import('./masechtos.mjs'), dir = process.env.MISHNAH_TEXT;
if (dir) for (const book of MASECHTOS) for (const c in book.chapters) { const d = JSON.parse(fs.readFileSync(`${dir}/${book.id}${c}.json`)), v = d.versions.find(q => q.versionTitle.includes('Vilna 1913')); for (const m in book.chapters[c]) { const flat = t => t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().replace(/לי-ה/g, 'ליה').replace(/אלק(?=[א-ת])/g, 'אלה').replace(/(^|\s)קל(?=\s)/g, '$1אל'), a = flat(book.chapters[c][m].map(l => l.he).join(' ')), b = flat(v.text[m - 1]); console.log(book.id, c + ':' + m, a === b ? 'text ok' : 'TEXT DIFFERS\n' + a + '\n' + b); } }
const { b, p } = await open(phone ? 390 : 1280, phone ? 780 : 720, phone);
await p.evaluate(() => localStorage.setItem('beis-hamikdash-mishnah', JSON.stringify({ at: 'yoma:1:1', i: 0, voice: false }))); // with the voice, a line begins only when its recording is there
await p.click('button:has-text("Learn mishnayos")');
for (const at of (only || MASECHTOS.flatMap(b => Object.entries(b.chapters).flatMap(([c, ms]) => Object.keys(ms).map(m => `${b.id}:${c}:${m}`))).join()).split(',')) {
  const [id, c, m] = at.split(':'), book = MASECHTOS.find(b => b.id === id); await p.selectOption('#mishnah select', at);
  for (let i = 0; i < book.chapters[c][m].length; i++) {
    const r = await p.evaluate(async i => { const G = __game, f = G.w.film, row = document.querySelectorAll('#mishnah .line'); if (i) row[i].click(); await 0; let n = 0; while (n++ < 40 && f.left > f.long * .35) f.tick(f.long / 40); G.render(); return { i, left: +f.left.toFixed(1), long: +f.long.toFixed(1), step: G.mission().step?.id, k: G.perf() && +(G.perf().t / G.perf().len).toFixed(2), stop: f.stop }; }, i);
    await p.screenshot({ path: `/tmp/${tag}-${id}-${c}-${m}-${i}.jpg`, type: 'jpeg', quality: 70 }); console.log(at, JSON.stringify(r)); } }
await p.click('#mishnah .shut'); console.log('closed', await p.evaluate(() => [document.body.dataset.mode, __game.w.film.on, document.getElementById('view').style.cssText, !document.getElementById('sheet').hidden])); await b.close(); process.exit();
