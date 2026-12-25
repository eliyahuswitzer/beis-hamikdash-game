// node hebrew-later.mjs [phone]: the Hebrew lines come only when Hebrew is picked, stay after a refresh, and a lost connection leaves the language as it was
import { open } from './play.mjs';
const ph = process.argv[2] === 'phone', { b, p } = await open(ph ? 390 : 1100, ph ? 780 : 720, ph), asked = []; p.on('request', q => /data\/(he|words)\.js/.test(q.url()) && asked.push(q.url().split('/').pop()));
const ok = (t, v) => console.log(v ? 'ok  ' : 'FAIL', t), title = () => p.evaluate(() => document.querySelector('#sheet').innerText.slice(0, 160).replace(/\s+/g, ' ')), dir = () => p.evaluate(() => document.body.dir);
await p.reload(); await p.waitForFunction(() => window.__game && document.querySelector('.langs button')); ok('without the Hebrew at first', !asked.includes('he.js') && asked.includes('words.js')); console.log(await title());
await p.route('**/data/he.js', r => r.abort()); await p.locator('.langs button').nth(2).click(); await p.waitForTimeout(800); ok('no connection: the language stays', await dir() === 'ltr'); await p.unroute('**/data/he.js');
await p.locator('.langs button').nth(2).click(); await p.waitForFunction(() => document.body.dir === 'rtl', null, { timeout: 15000 }).catch(() => {}); ok('Hebrew after a second try', await dir() === 'rtl'); console.log(await title());
await p.reload(); await p.waitForFunction(() => window.__game && document.querySelector('.langs button')); ok('Hebrew after a refresh', await dir() === 'rtl' && /[א-ת]/.test(await title())); console.log(await title());
await p.locator('.langs button').nth(1).click(); await p.waitForTimeout(500); ok('back to English', await dir() === 'ltr'); await b.close(); process.exit();
