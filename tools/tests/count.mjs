// The anonymous totals, without a server: what would be sent is caught here. `node tests/count.mjs`
import { pathToFileURL } from 'url'; import path from 'path';
const root = process.env.GAME || path.resolve(import.meta.dirname, '../..'), t = (n, v) => { console.log(v ? 'ok  ' : 'FAIL', n); if (!v) process.exitCode = 1; };
const heard = {}, doc = {}, win = {}, sent = []; let every, later;
Object.assign(globalThis, { document: { hidden: false, body: { dataset: { mode: 'play' } }, addEventListener: (n, f) => { doc[n] = f; } }, location: { hostname: 'beishamikdashgame.com' }, addEventListener: (n, f) => { win[n] = f; }, setInterval: f => { every = f; }, setTimeout: f => { later = f; } });
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { sendBeacon: (u, d) => { sent.push(JSON.parse(d)); return true; } } });
const pack = (await import(pathToFileURL(path.join(root, 'src/packs/count/index.js')))).default, def = { from: { id: 'a-task' } }, w = { on: (n, f) => { heard[n] = f; }, choice: { building: { id: 'sheini' }, role: { id: 'levi' }, day: { id: 'chol' } }, def, mission: { def, i: 0, step: { id: 'one' } } };
const hide = v => { document.hidden = v; doc.visibilitychange(); }, last = () => sent.at(-1).add;
navigator.globalPrivacyControl = true; pack.systems[0].start(w); t('nothing when the browser asks not to be tracked', !every && !later && !win.pagehide);
delete navigator.globalPrivacyControl; location.hostname = 'localhost'; pack.systems[0].start(w); t('nothing at another address', !every && !later && !win.pagehide); location.hostname = 'beishamikdashgame.com';
pack.systems[0].start(w); later(); t('a visit', last()['visit:all'] === 1 && Object.keys(sent[0]).join() === 'day,add');
heard.mission({ def }); every(); hide(true); t('stopped at a step', last()['start:a-task'] === 1 && last()['stop:a-task/one'] === 1 && !('visit:all' in last()));
hide(false); w.mission.step = { id: 'two' }; every(); heard.mission({ def, going: true }); hide(true); t('going on moves it, and is no new start', last()['stop:a-task/one'] === -1 && last()['stop:a-task/two'] === 1 && !('start:a-task' in last()));
hide(false); w.mission.step = null; heard.end({ mission: { def, outcome: { stop: true } } }); hide(true); t('finished and spoiled', last()['finish:a-task'] === 1 && last()['spoil:a-task'] === 1 && last()['stop:a-task/two'] === -1);
const n = sent.length; win.pagehide(); t('nothing twice', sent.length === n);
hide(false); w.film = { on: true }; heard.mission({ def }); hide(true); t('a film counts as no task', sent.length === n);
hide(false); navigator.sendBeacon = () => { throw Error('blocked'); }; heard.game({ id: 'g' }); let ok = true; try { hide(true); } catch { ok = false; } t('a failure stays quiet', ok);
