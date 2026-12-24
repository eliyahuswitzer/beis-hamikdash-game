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
const PASS = 'beis-hamikdash-pass', MINUTE = 60000, QUICK = 60000; // browsers let a page that is closing send no more than 64 KB
export class Cloud {
  constructor(conf = CLOUD) { this.conf = conf; this.base = conf.base || `https://firestore.googleapis.com/v1/projects/${conf.project}/databases/(default)/documents`; }
  get on() { return !!this.conf.project && this.conf.hosts.includes(location.hostname); }
  get login() { return this.on && !!this.conf.client; }
  url(path) { return `${this.base}/${path}?${new URLSearchParams({ key: this.conf.key })}`; }
  // ---- App Check: Google's check that a request comes from the game's own page, and not from somebody's program. It is off while `check` in src/data/cloud.js is empty, and then none of Google's script is loaded.
  // One pass is good for as long as Firebase says (30 minutes to 7 days), and is kept on the device, so that a player costs few checks. Without a pass the game still tries: whether a pass is needed is decided in Firebase.
  async pass(quick) {
    if (!this.conf.check) return null; const now = Date.now(); try { this.slip ||= JSON.parse(localStorage.getItem(PASS)); } catch {} if (this.slip?.t && this.slip.site === this.conf.check && this.slip.till > now + MINUTE) return this.slip.t; if (quick || this.rest > now) return null;
    try { return await (this.asking ||= this.ask().finally(() => { this.asking = null; })); } catch { this.rest = Date.now() + 5 * MINUTE; return null; }
  }
  // Google allows hiding reCAPTCHA's badge as long as the page says that it is used, and the players' screen does. recaptcha.net is Google's address for it without the other cookies of google.com.
  async ask() {
    const { check, app } = this.conf; await (this.guard ||= new Promise((ok, no) => { const s = document.createElement('script'), lost = () => { this.guard = null; s.remove(); no(new Error('offline')); }, t = setTimeout(lost, 15000); s.src = `https://www.recaptcha.net/recaptcha/enterprise.js?render=${encodeURIComponent(check)}`; s.async = true; s.onload = () => grecaptcha.enterprise.ready(() => { clearTimeout(t); ok(); }); s.onerror = () => { clearTimeout(t); lost(); }; document.head.append(s); }));
    const sign = await Promise.race([grecaptcha.enterprise.execute(check, { action: 'save' }), new Promise((_, no) => setTimeout(() => no(new Error('offline')), 15000))]), r = await web(`https://firebaseappcheck.googleapis.com/v1/${app}:exchangeRecaptchaEnterpriseToken?${new URLSearchParams({ key: this.conf.key })}`, json({ recaptchaEnterpriseToken: sign })); if (!r.ok) fail('failed');
    const d = await r.json(); this.slip = { site: check, t: d.token, till: Date.now() + parseFloat(d.ttl) * 1000 }; try { localStorage.setItem(PASS, JSON.stringify(this.slip)); } catch {} return d.token;
  }
  // Every request to the database goes through here. A pass that is refused is thrown away, and a new one is tried once.
  async send(url, o = {}, quick) {
    for (let again = false; ; again = true) { const t = await this.pass(quick), r = await web(url, t ? { ...o, headers: { ...o.headers, 'X-Firebase-AppCheck': t } } : o); if (!t || again || quick || r.status !== 401 && r.status !== 403) return r; this.slip = null; try { localStorage.removeItem(PASS); } catch {} }
  }
  // {family, stamp}, or null when there is nothing under this code.
  async read(code) {
    const r = await this.send(this.url(`families/${code}`), { cache: 'no-store' }); if (r.status === 404) return null; if (!r.ok) fail(r.status === 429 ? 'busy' : 'failed'); const d = await r.json(); let raw = null; try { raw = JSON.parse(d.fields.d.stringValue); } catch {}
    if (raw?.v > 1) fail('newer'); return { family: tidyFamily(raw) || fail('failed'), stamp: d.updateTime };
  }
  // `stamp` is what read() or the last write() gave, or null for a new family. It returns the new stamp. False means that another device saved in between, so read again.
  // `quick` is for a page that is being closed: the browser finishes sending it after the page is gone.
  async write(code, family, stamp, quick) {
    const name = `projects/${this.conf.project}/databases/(default)/documents/families/${code}`, fields = { v: { integerValue: '1' }, d: { stringValue: JSON.stringify({ v: family.v, list: family.list }) } };
    const o = json({ writes: [{ update: { name, fields }, currentDocument: stamp ? { updateTime: stamp } : { exists: false } }] }); if (quick && new Blob([o.body]).size < QUICK) o.keepalive = true;
    const r = await this.send(`${this.base}:commit?${new URLSearchParams({ key: this.conf.key })}`, o, quick); if (r.ok) { const d = await r.json(); return d.writeResults?.[0]?.updateTime || d.commitTime; }
    const why = (await r.json().catch(() => null))?.error?.status; return ['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED', 'NOT_FOUND'].includes(why) ? false : fail(r.status === 429 ? 'busy' : 'failed');
  }
  async erase(code) { const r = await this.send(this.url(`families/${code}`), { method: 'DELETE' }); if (!r.ok && r.status !== 404) fail('failed'); }
  // ---- Google login. Google's script is loaded only when the screen with its button is open, and before the press, because browsers open a window only right after a press.
  load() { return this.ready ||= new Promise((ok, no) => { if (globalThis.google?.accounts?.oauth2) return ok(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; const lost = () => { this.ready = null; s.remove(); no(new Error('offline')); }, t = setTimeout(lost, 15000); s.onload = () => { clearTimeout(t); ok(); }; s.onerror = () => { clearTimeout(t); lost(); }; document.head.append(s); }); }
  // Opens Google's window, and returns {uid, token} for this one visit. Nothing of it is kept.
  // Google's window can hide behind the game's, so it is noted in `wait.win`, for showing it again or closing it. It can also stay open for ever, so the caller has to be able to stop waiting.
  async google(wait = {}) {
    await this.load(); if (wait.over) fail('closed'); const access = await new Promise((ok, no) => { const open = window.open; window.open = (...a) => wait.win = open.apply(window, a); try { google.accounts.oauth2.initTokenClient({ client_id: this.conf.client, scope: 'openid email', include_granted_scopes: false, callback: r => r.error ? no(new Error('closed')) : ok(r.access_token), error_callback: e => no(new Error(e?.type === 'popup_failed_to_open' ? 'blocked' : 'closed')) }).requestAccessToken(); } finally { window.open = open; } });
    const r = await web(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${this.conf.key}`, json({ postBody: new URLSearchParams({ access_token: access, providerId: 'google.com' }).toString(), requestUri: location.origin, returnSecureToken: true, returnIdpCredential: false })); if (!r.ok) fail('failed'); const d = await r.json(); return { uid: d.localId, token: d.idToken };
  }
  async codeOf(who) { const r = await this.send(this.url(`logins/${who.uid}`), { headers: { Authorization: `Bearer ${who.token}` } }); if (r.status === 404) return null; if (!r.ok) fail('failed'); return readCode((await r.json()).fields?.f?.stringValue || ''); }
  async keep(who, code) { const o = json({ fields: { f: { stringValue: code } } }, 'PATCH'); o.headers.Authorization = `Bearer ${who.token}`; const r = await this.send(this.url(`logins/${who.uid}`), o); if (!r.ok) fail('failed'); }
  async forget(who) { const r = await this.send(this.url(`logins/${who.uid}`), { method: 'DELETE', headers: { Authorization: `Bearer ${who.token}` } }); if (!r.ok && r.status !== 404) fail('failed'); const q = await web(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${this.conf.key}`, json({ idToken: who.token })); if (!q.ok) fail('failed'); }
}
