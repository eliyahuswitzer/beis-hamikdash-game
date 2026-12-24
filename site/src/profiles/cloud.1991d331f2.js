// Saving online. One family is one document in Firestore, found only by its family code. There is no list of families, so the code works like a key.
// The document holds nicknames, colors, game settings and progress, and nothing else. Google login only remembers a parent's family code for them.
import { CLOUD } from '../data/cloud.js';
import { tidyFamily } from './store.js';
const SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', SIZE = 12, fail = m => { throw new Error(m); }; // no I, L, O or U, which are easy to mix up
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(SIZE)), b => SIGNS[b % 32]).join('');
export const showCode = c => c.replace(/(.{4})(?=.)/g, '$1-');
export const readCode = t => { const c = String(t).toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0'); return c.length === SIZE && [...c].every(x => SIGNS.includes(x)) ? c : null; };
const web = async (url, o) => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000); try { return await fetch(url, { ...o, signal: stop.signal }); } catch { return fail('offline'); } finally { clearTimeout(t); } }; // no answer in 20 seconds counts as offline
const json = (body, method = 'POST') => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
export class Cloud {
  constructor(conf = CLOUD) { this.conf = conf; this.base = conf.base || `https://firestore.googleapis.com/v1/projects/${conf.project}/databases/(default)/documents`; }
  get on() { return !!this.conf.project && this.conf.hosts.includes(location.hostname); }
  get login() { return this.on && !!this.conf.client; }
  url(path) { return `${this.base}/${path}?${new URLSearchParams({ key: this.conf.key })}`; }
  // {family, stamp}, or null when there is nothing under this code.
  async read(code) {
    const r = await web(this.url(`families/${code}`), { cache: 'no-store' }); if (r.status === 404) return null; if (!r.ok) fail(r.status === 429 ? 'busy' : 'failed'); const d = await r.json(); let raw = null; try { raw = JSON.parse(d.fields.d.stringValue); } catch {}
    if (raw?.v > 1) fail('newer'); return { family: tidyFamily(raw) || fail('failed'), stamp: d.updateTime };
  }
  // `stamp` is what read() gave, or null for a new family. False means that another device saved in between, so read again.
  async write(code, family, stamp) {
    const name = `projects/${this.conf.project}/databases/(default)/documents/families/${code}`, fields = { v: { integerValue: '1' }, d: { stringValue: JSON.stringify({ v: family.v, list: family.list }) } };
    const r = await web(`${this.base}:commit?${new URLSearchParams({ key: this.conf.key })}`, json({ writes: [{ update: { name, fields }, currentDocument: stamp ? { updateTime: stamp } : { exists: false } }] })); if (r.ok) return true;
    const why = (await r.json().catch(() => null))?.error?.status; return ['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED', 'NOT_FOUND'].includes(why) ? false : fail(r.status === 429 ? 'busy' : 'failed');
  }
  async erase(code) { const r = await web(this.url(`families/${code}`), { method: 'DELETE' }); if (!r.ok && r.status !== 404) fail('failed'); }
  // ---- Google login. Google's script is loaded only when the screen with its button is open, and before the press, because browsers open a window only right after a press.
  load() { return this.ready ||= new Promise((ok, no) => { if (globalThis.google?.accounts?.oauth2) return ok(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; const lost = () => { this.ready = null; s.remove(); no(new Error('offline')); }, t = setTimeout(lost, 15000); s.onload = () => { clearTimeout(t); ok(); }; s.onerror = () => { clearTimeout(t); lost(); }; document.head.append(s); }); }
  // Opens Google's window, and returns {uid, token} for this one visit. Nothing of it is kept.
  // Google's window can hide behind the game's, so it is noted in `wait.win`, for showing it again or closing it. It can also stay open for ever, so the caller has to be able to stop waiting.
  async google(wait = {}) {
    await this.load(); if (wait.over) fail('closed'); const access = await new Promise((ok, no) => { const open = window.open; window.open = (...a) => wait.win = open.apply(window, a); try { google.accounts.oauth2.initTokenClient({ client_id: this.conf.client, scope: 'openid email', include_granted_scopes: false, callback: r => r.error ? no(new Error('closed')) : ok(r.access_token), error_callback: e => no(new Error(e?.type === 'popup_failed_to_open' ? 'blocked' : 'closed')) }).requestAccessToken(); } finally { window.open = open; } });
    const r = await web(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${this.conf.key}`, json({ postBody: new URLSearchParams({ access_token: access, providerId: 'google.com' }).toString(), requestUri: location.origin, returnSecureToken: true, returnIdpCredential: false })); if (!r.ok) fail('failed'); const d = await r.json(); return { uid: d.localId, token: d.idToken };
  }
  async codeOf(who) { const r = await web(this.url(`logins/${who.uid}`), { headers: { Authorization: `Bearer ${who.token}` } }); if (r.status === 404) return null; if (!r.ok) fail('failed'); return readCode((await r.json()).fields?.f?.stringValue || ''); }
  async keep(who, code) { const o = json({ fields: { f: { stringValue: code } } }, 'PATCH'); o.headers.Authorization = `Bearer ${who.token}`; const r = await web(this.url(`logins/${who.uid}`), o); if (!r.ok) fail('failed'); }
  async forget(who) { const r = await web(this.url(`logins/${who.uid}`), { method: 'DELETE', headers: { Authorization: `Bearer ${who.token}` } }); if (!r.ok && r.status !== 404) fail('failed'); const q = await web(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${this.conf.key}`, json({ idToken: who.token })); if (!q.ok) fail('failed'); }
}
