// node first-visit.mjs: what a first visit on a phone fetches, zipped, the biggest files first
import { open } from './play.mjs';
const { b, p } = await open(390, 780, true), got = []; p.on('response', async r => { try { const u = r.url(); const z = (await import('zlib')).gzipSync(await r.body()).length; got.push([z, u.split(/:\d+\//)[1]]); } catch {} });
await p.reload(); await p.waitForFunction(() => window.__game && document.querySelector('.langs button')); await p.waitForTimeout(6000);
got.sort((a, b) => b[0] - a[0]); console.log(got.length, 'files', (got.reduce((a, g) => a + g[0], 0) / 1e6).toFixed(2), 'MB'); got.slice(0, 22).forEach(g => console.log((g[0] / 1e3).toFixed(0), g[1])); await b.close(); process.exit();
