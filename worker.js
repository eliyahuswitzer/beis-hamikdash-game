// The game's own small server. It answers only at /count; every file of the game is served without it, and goes on when this fails.
//   POST /count  { day, add: { "kind:name": change } }   adds to the totals of a day
//   GET  /count?days=30, with the header `x-key`           gives the totals, for the page /numbers
// What it keeps: day, kind, name, and a number. Never an internet address, a browser, a device, a time of day, or which of the totals came from one visit.
// The country and the state come from Cloudflare, which already knows roughly where a request comes from. Only their totals are kept, apart from everything else.
import { DurableObject } from 'cloudflare:workers';
const HOST = 'https://beishamikdashgame.com', KEY = '2a9c4fab0761db399620f8eaeef40341e628c93bb9b060da01e563419d68e7ec'; // the SHA-256 of the key in the private link. The key itself is not here
const KINDS = new Set(['visit', 'time', 'mins', 'start', 'finish', 'spoil', 'stop', 'building', 'role', 'day', 'play', 'played']);
const today = (back = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(Date.now() - back * 864e5);
const no = status => new Response(null, { status, headers: { 'cache-control': 'no-store' } });
const same = async key => { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('') === KEY; };
export class Totals extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS totals (day TEXT, kind TEXT, name TEXT, n INTEGER NOT NULL, PRIMARY KEY (day, kind, name)) WITHOUT ROWID'); }
  add(day, list) { for (const [kind, name, n] of list) this.sql.exec('INSERT INTO totals VALUES (?1, ?2, ?3, max(0, ?4)) ON CONFLICT DO UPDATE SET n = max(0, n + ?4)', day, kind, name, n); }
  read(from) {
    return { days: this.sql.exec("SELECT day, kind, n FROM totals WHERE day >= ? AND kind IN ('visit', 'mins') ORDER BY day", from).toArray(), sums: this.sql.exec('SELECT kind, name, sum(n) AS n FROM totals WHERE day >= ? GROUP BY kind, name HAVING sum(n) > 0 ORDER BY n DESC', from).toArray(), first: this.sql.exec('SELECT min(day) AS day FROM totals').one().day };
  }
}
async function count(request, env) {
  if (request.headers.get('origin') !== HOST) return no(403);
  const text = await request.text(); if (text.length > 8000) return no(413);
  let d; try { d = JSON.parse(text); } catch { return no(400); }
  if (!d || typeof d.add !== 'object' || !d.add) return no(400);
  const day = [today(), today(1)].find(q => q === d.day), list = []; if (!day) return no(400); // a visit counts on the day it began
  for (const [k, n] of Object.entries(d.add).slice(0, 80)) { const q = /^([a-z]+):([\w-]{1,48}(?:\/[\w-]{1,48})?)$/.exec(k); if (q && KINDS.has(q[1]) && Number.isInteger(n) && n && Math.abs(n) <= (q[1] === 'mins' ? 720 : 20)) list.push([q[1], q[2], n]); }
  if (d.add['visit:all'] === 1) { const { country, region } = request.cf || {}; list.push(['place', [country || 'unknown', region].filter(Boolean).join('/').slice(0, 80), 1]); }
  if (list.length) await env.TOTALS.getByName('all').add(day, list);
  return no(204);
}
export default { async fetch(request, env) {
  const url = new URL(request.url); if (url.pathname !== '/count') return new Response('Not found', { status: 404 });
  try {
    if (request.method === 'POST') return await count(request, env);
    if (request.method !== 'GET') return no(405);
    if (!await same(request.headers.get('x-key') || '')) return no(403);
    const days = Math.min(3650, Math.max(1, parseInt(url.searchParams.get('days'), 10) || 30));
    return Response.json({ today: today(), from: today(days - 1), ...await env.TOTALS.getByName('all').read(today(days - 1)) }, { headers: { 'cache-control': 'no-store' } });
  } catch (e) { console.error(e.message); return no(503); }
} };
