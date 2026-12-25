// The screens for players: who is playing, adding and changing a player, their progress, and saving online.
import { store, COLORS, LETTERS, FULL, tidyName, mergeLists } from './store.js';
import { progress, played } from './log.js';
import { Cloud, newCode, showCode, readCode } from './cloud.js';
import { T } from '../engine/lang.js';
// `el` puts its text through the translation. `raw` shows it as it is, for a nickname or a code: a child called Levi stays Levi.
const raw = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, el = (t, c, x) => raw(t, c, T(x));
const title = (p, i) => p.name || T(store.title(p, i)), GAP = '\u0001', named = (line, p) => T(line(GAP)).replace(GAP, () => title(p)); // the line is translated first, and only then gets the nickname
const COLOR = ['Blue', 'Red', 'Green', 'Purple', 'Orange', 'Teal', 'Plum', 'Gray'];
const WHY = { offline: "We couldn't get online. Everything is still saved on this device.", blocked: 'The browser blocked Google’s window. Allow pop-ups for this page, and press again.', left: 'Another screen was open when Google answered, so nothing was changed.', closed: 'Google’s window was closed, so nothing was changed.', nobody: 'There are no players under that code. Check it against the other device.', erased: 'What was online has been erased from another device. The players are still here.', newer: 'What is online comes from a newer version of the game. Reload the page, and try again.', busy: 'Too many people are saving right now. Try again in a little while.', failed: 'Saving online had a problem. Everything is still saved on this device.', slow: 'Google didn’t answer, so nothing was changed. Press again to open its window again.' };
const PATIENCE = 180; // seconds to wait for Google's window. Typing a password and a code from a phone takes time
const PLAY = 120000, REST = 20000, LOOK = 600000, TRY = 30000; // between two saves while playing, and on the first screen. After LOOK the first screen checks whether another device saved. TRY is the first wait after a save that failed
const copy = v => JSON.parse(JSON.stringify(v));
const PENCIL = 'M4 20l1-4.5L16.2 4.3a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19z';
const stars = n => { const s = el('span', 'stars', '★'.repeat(n) + '☆'.repeat(3 - n)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', T(n === 1 ? '1 star of 3' : `${n} stars of 3`)); return s; };
const bar = (now, from, to) => { const b = el('div', 'bar'), i = el('i'); i.style.width = `${to ? Math.max(0, Math.min(100, Math.round((now - from) / (to - from) * 100))) : 100}%`; b.append(i); return b; };
const flat = v => v && typeof v === 'object' ? Array.isArray(v) ? v.map(flat) : Object.keys(v).sort().map(k => [k, flat(v[k])]) : v, same = (a, b) => JSON.stringify(flat(a)) === JSON.stringify(flat(b));
export class Family {
  // on: {home(), changed(), idle()}. `changed` loads the player who is playing now, and `idle` says that the first screen is open.
  constructor(ui, on, net = new Cloud()) { Object.assign(this, { ui, on, net, say: '', busy: false, pending: false }); store.heard.add(() => this.later()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.away(); }); addEventListener('pagehide', () => this.away()); }
  played(m) { played(m); }
  face(p, big) { const s = store.title(p), f = el('span', big ? 'face big' : 'face', [...s.replace(/^Player (?=\d)/, '')][0]?.toUpperCase()); f.style.background = p.color; f.setAttribute('aria-hidden', 'true'); return f; }
  // ---- the strip at the top of the first screen
  strip(sheet) {
    const p = store.now(), g = progress(p), box = el('div', 'player'), who = this.ui.button('', () => this.who(), 'who'), t = el('span'); t.append(raw('b', '', title(p)), el('small', '', this.net.on ? 'Players and login' : 'Choose or add players')); who.append(this.face(p), t); who.setAttribute('aria-label', named(n => `${n}. Choose or add players`, p));
    box.append(who, this.ui.button('My progress', () => this.progress())); sheet.prepend(box); sheet.scrollTop = 0;
  }
  // With several players, the game asks first who is playing.
  first() { if (store.list().length < 2) return false; this.who(true); return true; }
  // ---- who is playing
  who(first) {
    if (this.answer) { const go = this.answer; this.answer = null; this.run(go); return; } // Google answered while another screen was open
    if (this.net.login && !store.login) this.net.load().catch(() => {});
    this.ui.sheet(s => {
      s.append(el('h2', '', 'Who is playing?')); const w = el('div', 'players'), l = store.list();
      l.forEach((p, i) => { const g = progress(p), b = this.ui.button('', () => this.pick(p.id), 'one'), t = el('span'); t.append(raw('b', '', title(p, i)), el('small', '', `Level ${g.level}. ${g.done} of ${g.total} done`)); b.append(this.face(p, true), t); if (p.id === store.id) b.setAttribute('aria-current', 'true'); const c = el('div', 'card'); c.append(b, this.pencil(p)); w.append(c); });
      if (l.length < FULL) { const b = this.ui.button('', () => this.edit(), 'one new'), f = el('span', 'face big', '+'); f.setAttribute('aria-hidden', 'true'); b.append(f, el('b', '', 'Add a player')); w.append(b); }
      s.append(w); if (l.some(p => !p.name)) s.append(el('p', 'note', 'Press the pencil to choose a nickname.')); s.append(el('p', 'note', 'Every player has separate progress and preferences. A parent can add one for each child.')); this.cloud(s);
      const a = el('div', 'acts'); if (l.length > 1) a.append(this.ui.button('Everyone’s progress', () => this.everyone())); a.append(this.ui.button('Rename or change a player', () => l.length > 1 ? this.which() : this.edit(l[0]))); if (!first) { const b = this.ui.button('Back', () => this.on.home()); b.dataset.esc = ''; a.append(b); } s.append(a);
    }, 'menu family');
  }
  pencil(p) { const b = this.ui.button('', () => this.edit(p), 'pencil'), n = 'http://www.w3.org/2000/svg', i = document.createElementNS(n, 'svg'), d = document.createElementNS(n, 'path'); i.setAttribute('viewBox', '0 0 24 24'); i.setAttribute('aria-hidden', 'true'); d.setAttribute('d', PENCIL); i.append(d); b.append(i); b.title = T('Rename or change'); b.setAttribute('aria-label', named(n => `Rename or change ${n}`, p)); return b; }
  pick(id) { const was = store.id; store.use(id); if (was !== id) this.on.changed(); this.on.home(); }
  which() { this.ui.sheet(s => { s.append(el('h2', '', 'Which player do you want to change?')); const w = el('div', 'players'); for (const p of store.list()) { const b = this.ui.button('', () => this.edit(p), 'one'); b.append(this.face(p, true), raw('b', '', title(p))); w.append(b); } const a = el('div', 'acts'), b = this.ui.button('Back', () => this.who()); b.dataset.esc = ''; a.append(b); s.append(w, a); }, 'menu family'); }
  // Adding a player, or changing one.
  edit(p) {
    const used = store.list().map(q => q.color); let color = p?.color || COLORS.find(c => !used.includes(c)) || COLORS[used.length % COLORS.length];
    this.ui.sheet(s => {
      s.append(el('h2', '', p ? 'Change this player' : 'Add a player')); const f = el('form'), label = el('label', '', 'Nickname'), i = el('input'), msg = el('p', 'note', 'Use a nickname, and not a full name.'); i.type = 'text'; i.maxLength = LETTERS; i.autocomplete = 'off'; i.spellcheck = false; i.dir = 'auto'; i.value = p?.name || ''; i.placeholder = p ? title(p) : T(`Player ${store.list().length + 1}`); i.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); }); label.append(i);
      const c = el('fieldset', 'colors'); c.append(el('legend', '', 'Color')); COLORS.forEach((v, n) => { const b = this.ui.button('', () => { color = v; c.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }); b.style.background = v; b.setAttribute('aria-label', T(COLOR[n])); b.setAttribute('aria-pressed', v === color); c.append(b); });
      const a = el('div', 'acts'), ok = el('button', 'go', p ? 'Save' : 'Add and play'), back = this.ui.button('Back', () => this.who()); ok.type = 'submit'; back.dataset.esc = ''; a.append(ok, back);
      if (p && store.list().length > 1) a.append(this.ui.button('Remove this player', e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('bad'); b.textContent = named(n => `Press again to erase ${n}`, p); msg.textContent = T('All of this player’s progress will be erased, and it can’t be brought back.'); return; } const mine = p.id === store.id; store.remove(p.id); if (mine) this.on.changed(); this.who(); }));
      f.onsubmit = e => { e.preventDefault(); const name = tidyName(i.value), same = name && store.list().some(q => q.id !== p?.id && q.name.toLowerCase() === name.toLowerCase()); if (same) { msg.textContent = T('Another player already has this nickname. Pick a different one.'); i.focus(); return; } if (p) { store.edit(p.id, name, color); this.who(); } else { const n = store.add(name, color); if (n) this.pick(n.id); } };
      f.append(label, msg, c, a); s.append(f);
    }, 'menu family'); document.querySelector('#sheet input')?.focus({ preventScroll: true });
  }
  // ---- progress
  progress(p = store.now(), back = () => this.on.home()) {
    const g = progress(p); this.ui.sheet(s => {
      const h = el('div', 'head'), t = el('div'); t.append(raw('h2', '', title(p)), el('p', '', `Level ${g.level} of ${g.levels}: ${g.rank}`)); h.append(this.face(p, true), t); s.append(h, bar(g.xp, g.from, g.to), el('p', 'note', g.next ? `${g.xp} experience. ${g.to - g.xp} more in Adventure to reach: ${g.next}.` : `${g.xp} experience. This is the highest rank.`));
      const n = el('dl', 'sums'), sum = (v, k) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); n.append(d); }; sum(`${g.done} of ${g.total}`, 'Done'); sum(g.points.toLocaleString(), 'Points earned'); sum(String(g.stars), 'Stars'); if (g.groups.some(q => q.games)) sum(String(g.medals), 'Medals'); s.append(n);
      for (const q of g.groups) { const f = el('section'); const e = el('h3', '', q.name); e.append(el('small', '', `${q.items.filter(i => i.n).length} of ${q.items.length}`)); const w = el('ul', 'tiles');
        for (const i of q.items) { const li = el('li', i.n ? 'got' : ''); li.append(el('b', '', i.name)); if (q.games) li.append(el('span', i.medal ? `medal ${i.medal}` : '', i.medal ? { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' }[i.medal] : i.n ? 'Played' : 'Not yet'), ...(i.show ? [el('span', '', i.show)] : [])); else { if (i.n) li.append(stars(i.stars)); li.append(el('span', '', !i.tries ? 'Not yet' : !i.n ? 'Tried, and not done yet' : `${i.n === 1 ? 'Done once' : `Done ${i.n} times`}${i.of ? `. Best: ${i.best} of ${i.of} points` : ''}`)); } w.append(li); }
        f.append(e, w); s.append(f); }
      const d = el('details'), o = el('ol', 'ranks'); d.append(el('summary', '', 'All the ranks'), o); for (const r of g.ranks) { const li = el('li', r.state); li.append(el('span', '', r.name), el('small', '', r.state === 'past' ? 'Reached' : r.state === 'now' ? 'You are here' : `${r.xp} experience`)); o.append(li); }
      s.append(el('p', 'note', 'Every mission gives one star when it is finished, two for three quarters of its points, and three for all of them.'), d);
      const a = el('div', 'acts'), b = this.ui.button('Back', back, 'go'); b.dataset.esc = ''; a.append(b); if (store.list().length > 1) a.append(this.ui.button('Everyone’s progress', () => this.everyone())); s.append(a);
    }, 'menu family wide');
  }
  everyone() {
    this.ui.sheet(s => {
      s.append(el('h2', '', 'Everyone’s progress')); const w = el('div', 'rows');
      for (const p of store.list()) { const g = progress(p), b = this.ui.button('', () => this.progress(p, () => this.everyone()), 'row'), t = el('span', 'mid'); t.append(raw('b', '', title(p)), el('small', '', `Level ${g.level}: ${g.rank}`), bar(g.xp, g.from, g.to)); const n = el('span', 'end'); n.append(el('b', '', `${g.done} of ${g.total}`), el('small', '', `${g.points.toLocaleString()} points`)); b.append(this.face(p, true), t, n); w.append(b); }
      const a = el('div', 'acts'), b = this.ui.button('Back', () => this.who(), 'go'); b.dataset.esc = ''; a.append(b); s.append(w, el('p', 'note', 'Press a player to see everything they did.'), a);
    }, 'menu family wide');
  }
  // ---- saving online
  // The box at the bottom of the players' screen.
  cloud(s) {
    if (!this.net.on) return; const box = el('div', 'cloud'), code = store.fid, when = store.saved ? new Date(store.saved).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : ''; box.append(el('b', '', code ? 'Saved online' : 'Play on any device'));
    const p = el('p', 'note', this.busy ? 'Working on it…' : this.wait ? 'Waiting for Google’s window. If you don’t see it, it may be behind this one.' : this.say || (code ? `Last saved ${when}. It saves by itself while you play.` : 'Save the players online, and get a family code that opens them on another device. Only nicknames, game settings and progress are saved.')); p.setAttribute('role', 'status'); box.append(p); if (code && store.login) box.append(el('p', 'note', 'Connected to a Google login. Log in with it on another device, and these players open there too.')); const a = el('div', 'acts'), add = (t, f, c) => { const b = this.ui.button(t, f, c); b.disabled = this.busy; a.append(b); }, login = (t, c) => { if (!this.net.login) return; if (this.wait) { add('Show Google’s window', () => this.front(), 'go'); add('Cancel', () => { this.cancel(); this.who(); }); } else add(t, () => this.login(), c); };
    if (code) { if (!store.login || this.wait) login('Connect a Google login', ''); add('Show the family code', () => this.show()); add('Stop saving online', () => this.ui.ask('Stop saving online on this device?', `The players stay online. To open them again you need the family code: ${showCode(code)}`, [{ text: 'Stop, and keep the players here too', go: () => { this.cancel(); store.unlink(); this.who(); } }, { text: 'Stop, and take the players off this device', go: () => this.leave() }, { text: 'Go on saving', esc: true, go: () => this.who() }])); add('Erase what is online', () => this.erase()); }
    else { login('Log in with Google', 'go'); add('Save online', () => this.begin(), this.net.login ? '' : 'go'); add('I have a family code', () => this.enter()); }
    const more = el('a', '', 'What is saved'); more.href = 'privacy.html'; more.target = '_blank'; more.rel = 'noopener'; a.append(more); box.append(a); if (this.net.conf?.check) box.append(el('p', 'note', 'This site is protected by reCAPTCHA.')); s.append(box);
  }
  async run(work) { if (this.busy) return; this.cancel(); this.busy = true; this.say = ''; this.who(); let next; try { next = await work(); } catch (e) { this.say = WHY[e.message] || WHY.failed; if (!WHY[e.message]) console.error(e); } this.busy = false; if (next) next(); else this.again(); }
  begin() { this.run(async () => { await this.start(); return () => this.show(); }); }
  async start() { store.link(newCode(), 0); try { await this.sync(); } catch (e) { store.unlink(); throw e; } }
  show() { const code = store.fid; this.ui.sheet(s => { const msg = el('p', 'note', 'Whoever has this code can open and change your players, so share it only with your family.'), a = el('div', 'acts'), b = this.ui.button('Done', () => this.who(), 'go'); b.dataset.esc = ''; a.append(b, this.ui.button('Copy', async () => { try { await navigator.clipboard.writeText(showCode(code)); msg.textContent = T('Copied.'); } catch { msg.textContent = T('Copying is blocked here. Write the code down.'); } }));
    s.append(el('h2', '', 'Your family code'), raw('p', 'code', showCode(code)), el('p', '', 'On another device, open the game, press the player’s name, and choose “I have a family code”. Keep the code somewhere safe. If you lose it, and this device too, the players can’t be opened again.'), msg, a); }, 'menu family'); }
  enter() { this.ui.sheet(s => { const f = el('form'), label = el('label', '', 'Family code'), i = el('input', 'codebox'), msg = el('p', 'note', 'It has twelve letters and numbers.'), a = el('div', 'acts'), ok = el('button', 'go', 'Open the players'), back = this.ui.button('Back', () => this.who()); i.type = 'text'; i.maxLength = 20; i.autocomplete = 'off'; i.spellcheck = false; i.dir = 'ltr'; i.autocapitalize = 'characters'; i.placeholder = 'XXXX-XXXX-XXXX'; i.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); }); ok.type = 'submit'; back.dataset.esc = ''; label.append(i); a.append(ok, back); msg.setAttribute('role', 'status');
    f.onsubmit = e => { e.preventDefault(); const c = readCode(i.value); if (!c) { msg.textContent = T('That is not a whole family code. Check it against the other device.'); i.focus(); return; } this.run(() => this.open(c)); }; f.append(label, msg, a); s.append(el('h2', '', 'Open your family’s players'), f); }, 'menu family'); document.querySelector('#sheet input')?.focus({ preventScroll: true }); }
  // Brings in the players of a code. When somebody already played here, the player decides what happens to that.
  async open(code, login) {
    const far = await this.net.read(code); if (!far) throw new Error('nobody'); this.know(code, far.family.list, far.stamp); const join = async whole => { store.link(code, 0); if (store.take(far.family, whole)) this.on.changed(); await this.sync(); if (login) store.mark(); }; if (code === store.fid) { await this.sync(false); if (login) store.mark(); return; } if (store.empty) { await join(true); return; }
    return () => this.ui.ask('What about the players who are here now?', 'Somebody has already played on this device.', [{ text: 'Keep them, and add them to the family', go: () => this.run(() => join(false)) }, { text: 'Erase them, and use only the family’s players', go: () => this.run(() => join(true)) }, { text: 'Change nothing', esc: true, go: () => this.who() }]);
  }
  // Google's window. While it is open everything else still works, and choosing something else that goes online stops the waiting.
  // `work` gets the login. If another screen is open by then, nothing is done, so that it never cuts into a mission. With `later` it is done when the players' screen opens again.
  async google(work, later) {
    this.cancel(); const w = this.wait = { work, later }; this.say = ''; this.who(); w.timer = setTimeout(() => { if (this.wait === w) { this.cancel(); this.say = WHY.slow; this.again(); } }, PATIENCE * 1000);
    let who, why; try { who = await this.net.google(w); } catch (e) { why = e.message; } if (this.wait !== w) return; clearTimeout(w.timer); this.wait = null;
    if (why) { this.say = WHY[why] || WHY.failed; this.again(); } else if (this.here) this.run(() => work(who)); else if (later) this.answer = () => work(who); else this.say = WHY.left;
  }
  get here() { return !!document.querySelector('#sheet:not([hidden]) .cloud'); }
  again() { if (this.here) this.who(); }
  cancel() { const w = this.wait; if (!w) return; this.wait = null; w.over = true; clearTimeout(w.timer); try { w.win?.close(); } catch {} }
  // Brings Google's window to the front, or opens a new one when it is gone.
  front() { const w = this.wait?.win; if (w && !w.closed) w.focus(); else if (this.wait) this.google(this.wait.work, this.wait.later); }
  login() { this.google(async who => { const code = await this.net.codeOf(who), there = code && await this.net.read(code); if (there) return this.open(code, true); if (!store.fid) await this.start(); await this.net.keep(who, store.fid); store.mark(); }, true); }
  // Only takes the players away once everything of theirs is online.
  leave() { this.run(async () => { await this.sync(true); store.unlink(); store.take({ list: [] }, true); this.on.changed(); this.say = 'The players are saved online, and were taken off this device.'; }); }
  erase() {
    const done = async who => { await this.net.erase(store.fid); if (who) await this.net.forget(who); store.unlink(); this.say = 'What was online has been erased. The players are still on this device.'; };
    this.ui.ask('Erase what is online?', 'The players stay on this device. Other devices keep what they already have, but nothing new will reach them.', [{ text: 'Erase it', go: () => this.run(() => done()) }, ...(this.net.login ? [{ text: 'Erase it, and my Google login too', go: () => this.google(done) }] : []), { text: 'Keep it', esc: true, go: () => this.who() }]);
  }
  // Puts what is here together with what is online, and writes it. The last copy that was read or written is remembered with its stamp, so a save needs no reading first: if another device saved in between, the database refuses it, and only then it is read again.
  // With `look` it always reads first. `quick` is for a page that is being hidden or closed.
  async sync(look = this.look, quick) {
    const code = store.fid, fresh = !store.saved; this.dirty = false;
    for (let i = 0; i < 4; i++) {
      if (look || i || this.far?.code !== code) { const r = await this.net.read(code); if (store.fid !== code) return; this.far = null; if (!r && !fresh) { store.unlink(); throw new Error('erased'); } if (r) this.know(code, r.family.list, r.stamp); this.look = look = false; this.seen = Date.now(); }
      const far = this.far, here = store.family(), all = copy({ ...here, list: far ? mergeLists(here.list, far.list) : here.list }); let stamp = far?.stamp;
      if (!far || !same(all.list, copy(mergeLists(far.list, far.list)))) { // merged with itself, since merging fills in zeros, and those alone are not worth a save
        this.sent = Date.now(); stamp = await this.net.write(code, all, stamp, quick); }
      if (stamp) { if (store.fid !== code) return; this.know(code, all.list, stamp); store.link(code); if (this.on.idle()) this.settle(all); else this.pending = all; return; }
    }
    throw new Error('busy');
  }
  know(code, list, stamp) { this.far = { code, list: copy(list), stamp }; }
  settle(all) { this.pending = null; if (store.take(all)) this.on.changed(); }
  // Call it when the first screen opens. What came from another device is put in place only there, never in the middle of a mission.
  rest() { if (this.pending) this.settle(this.pending); if (!this.net.on || !store.fid) return; if (Date.now() - (this.seen || 0) > LOOK) this.look = true; if (this.look || this.dirty) this.plan(0); }
  // Saves by itself: a little after something new happens, and then not again for a while, so that thousands of players can save at once. What is still waiting is sent when the page is hidden or closed.
  later() { this.dirty = true; this.plan(8000); }
  plan(wait) {
    if (!this.net.on || !store.fid) return; const due = Math.max(Date.now() + wait, (this.sent || 0) + (this.on.idle() ? REST : PLAY), this.hold || 0); if (this.timer && this.due <= due) return;
    clearTimeout(this.timer); this.due = due; this.timer = setTimeout(() => { this.timer = 0; this.push(); }, due - Date.now());
  }
  async push(quick) {
    if (!store.fid) return; if (this.busy || this.going) return this.plan(8000); this.going = true;
    try { await this.sync(quick ? false : this.look, quick); this.fails = this.hold = 0; } catch (e) { this.dirty = true; if (e.message === 'erased') this.say = WHY.erased; this.fails = (this.fails || 0) + 1; this.hold = Date.now() + Math.min(TRY * 2 ** (this.fails - 1), LOOK) * (1 + Math.random() / 2); } // each time it waits longer, and not every device for the same time
    this.going = false; if (this.dirty) this.plan(0);
  }
  away() { if (this.dirty && this.net.on && store.fid && !this.busy && !this.going && this.far?.code === store.fid && !(this.hold > Date.now())) { clearTimeout(this.timer); this.timer = 0; this.push(true); } }
}
