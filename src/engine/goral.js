import * as THREE from '../../vendor/three.module.min.js';
import { T } from './lang.js';
import { NAMES, NUMBERS, FINGERS, SRC, THREE_NOTE, REMARKS, SKIPPED, WAITING, count } from '../data/goral.js';
// The goral in Lishkas HaGazis. The kohanim stand in a circle, the memuneh lifts the hat of one of them, everyone puts out fingers,
// and the count goes around until it reaches the number they agreed on. `make(kind, i)` gives a figure, and `move` poses it.
const BLUE = new THREE.Color('#2462d8'), GOLD = new THREE.Color('#ffb52e'), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export class Goral {
  constructor(o) { Object.assign(this, o, { on: false, folk: [], t: 0, stage: '', cam: null }); this.group = new THREE.Group(); this.scene.add(this.group);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1.15, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2462d8', transparent: true, opacity: .9, depthWrite: false }));
    this.hat = new THREE.Mesh(new THREE.LatheGeometry([[0, .42], [.2, .4], [.34, .28], [.36, .1], [.3, 0], [.26, .06], [0, .1]].map(a => new THREE.Vector2(...a)), 20), new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: .9 })); this.hat.castShadow = true; }
  // The running number, next to the circle on the floor. One picture is drawn again for each finger.
  number() {
    if (this.num) return this.num; const c = document.createElement('canvas'); c.width = 220; c.height = 130; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = this.num = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, sizeAttenuation: false })); s.renderOrder = 10;
    s.write = (n, gold) => { const q = c.getContext('2d'); q.clearRect(0, 0, 220, 130); q.fillStyle = gold ? '#ffb52e' : '#1d4a9e'; q.beginPath(); q.roundRect(6, 6, 208, 118, 34); q.fill(); q.lineWidth = 7; q.strokeStyle = '#fff'; q.stroke(); q.font = '800 92px Assistant, sans-serif'; q.fillStyle = gold ? '#1a2233' : '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(n), 110, 70); t.needsUpdate = true; }; return s;
  }
  // A small ring that lights up on the hand of whoever is counted.
  spark() { if (this.dot) return this.dot; const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 128; q.lineWidth = 15; q.strokeStyle = '#fff'; q.beginPath(); q.arc(64, 64, 52, 0, 7); q.stroke(); q.lineWidth = 9; q.strokeStyle = '#f0a016'; q.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = this.dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 9; return s; }
  // A person in the circle says something.
  say(f, line) { const g = f === 'memuneh' ? this.mid : f.g || { position: this.me }; if (!g || !line) return; this.bubble?.(g, line.text); this.speak?.(line.text); }
  tag(text, big) { text = T(text); const c = document.createElement('canvas'), q = c.getContext('2d'), h = 72; q.font = `700 ${big ? 46 : 34}px Assistant, sans-serif`; const w = Math.ceil(q.measureText(text).width) + 40; c.width = w; c.height = h; q.font = `700 ${big ? 46 : 34}px Assistant, sans-serif`; q.fillStyle = big ? '#1d4a9e' : '#fbfaf5'; q.beginPath(); q.roundRect(2, 6, w - 4, h - 12, 14); q.fill(); q.fillStyle = big ? '#fff' : '#1a2233'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, sizeAttenuation: false })), k = big ? .064 : .052; s.scale.set(w / h * k, k, 1); s.renderOrder = 9; return s; }
  // `lead` is true when the player is the memuneh. `done({won, place})` runs at the end; place is how far the player stands after the winner.
  start({ lot, place, me, lead, random = Math.random, done }) {
    this.stop(); document.body.classList.add('counting'); Object.assign(this, { on: true, again: false, tally: null, lot, me, lead, done, place, t: 0, stage: 'wait', stops: [], at: -1, clock: 0, r: random }); const n = lead ? 7 : lot.circle, R = n > 10 ? 6.6 : 4.9; this.R = R; this.n = n;
    const names = [...NAMES].sort(() => random() - .5), south = Math.atan2(-place.o, 0); // the player stands on the side of the door, with his back to the view
    this.folk = Array.from({ length: n }, (_, i) => { const a = south + i / n * Math.PI * 2, x = place.x + Math.cos(a) * (place.narrow || R), z = place.z + Math.sin(a) * (place.narrow ? R * 1.08 : R), you = i === 0 && !lead, face = Math.atan2(z - place.z, place.x - x); let g = null; if (you) Object.assign(me, { x, z, y: place.y, eyeY: place.y, v: 0, speed: 0, face: face - Math.PI / 2 }); else { g = this.make('kohen', i); g.position.set(x, place.y, z); g.rotation.y = face; this.group.add(g); } return { i, x, z, g, face, name: you ? 'You' : names[i], fingers: 0, up: 0, tag: null }; });
    const mid = lead ? null : this.make('kohen', n + 3); if (mid) { mid.position.set(place.x, place.y, place.z); this.group.add(mid); } this.mid = mid; if (lead) Object.assign(me, { x: place.x, z: place.z, y: place.y, eyeY: place.y, v: 0, speed: 0, face: 0 });
    const elder = this.make('man', 5); elder.position.set(place.elder.x + 1.6, place.y, place.elder.z); elder.visible = !place.elder.seated; this.group.add(elder); this.elder = elder;
    this.view = { pos: [place.x + (lead ? 0 : R * .22), place.y + (n > 10 ? 13.2 : 10.2), place.z - place.o * 7.4], look: [place.x, place.y + 1.2, place.z + place.o * (n > 10 ? -.6 : -.7)] };
    this.names(); this.total = lead ? 24 + Math.floor(random() * 26) : NUMBERS[Math.floor(random() * NUMBERS.length)]; this.first = Math.floor(random() * n); this.begin();
  }
  label(f, text, big) { if (f.tag) { this.group.remove(f.tag); f.tag.material.map.dispose(); f.tag.material.dispose(); } f.tag = text == null ? null : this.tag(text, big); if (f.tag) { f.tag.position.set(big && innerWidth < innerHeight ? f.x + (this.place.x - f.x) * .3 : f.x, this.place.y + 4.35, f.z); this.group.add(f.tag); } }
  names() { this.folk.forEach(f => this.label(f, f.name, f.name === 'You')); }
  begin() {
    const f = this.folk[this.first], who = f.name === 'You' ? 'you' : f.name; this.ui.banner(this.lead ? 'You are the memuneh over the goralos' : this.lot.name, `The number is ${this.total}`); this.stage = 'hat'; this.clock = 0; this.hat.visible = true; this.group.add(this.hat, this.ring); this.ring.position.set(f.x, this.place.y + .05, f.z);
    this.ui.ask(this.lead ? 'You run the goral' : this.lot.name, `${this.lead ? '' : this.lot.about + ' '}They agree on the number ${this.total}. ${this.lead ? `You lift ${who === 'you' ? 'your' : `${who}'s`} hat and put it back.` : `The memuneh lifts ${who === 'you' ? 'your hat' : `${who}'s hat`} and puts it back.`} The count will begin with ${who === 'you' ? 'you' : 'him'}.`, [{ text: this.lead ? 'Say “Hatzbiu”' : 'Get ready', go: () => this.lead ? this.show(null) : this.fingers() }], null, SRC.how);
  }
  fingers() {
    this.stage = 'call'; this.ui.ask('“Hatzbiu!”', 'The memuneh calls to put out your fingers. What do you put out?', FINGERS.map(f => ({ text: f.text, go: () => this.show(f.n) })), 'Everyone puts out his fingers at the same moment, so nobody can know who will win.', SRC.how);
  }
  show(mine) {
    this.stage = 'show'; this.clock = 0; this.hat.visible = false; for (const f of this.folk) { f.fingers = f.name === 'You' ? mine : this.r() < .62 ? 1 : 2; f.up = 1; this.label(f, f.name === 'You' ? (mine ? `You: ${mine}` : 'You: not counted') : this.lead ? `${f.name}: ${f.fingers}` : `${f.fingers}`, f.name === 'You'); }
    this.stops = count(this.folk.map(f => f.fingers), this.first, this.total); this.winner = this.stops.at(-1).i; this.sound.tone?.(420, .2, .05);
    if (mine === 0) { this.ui.say('A thumb is not counted, because it can be bent in and out to cheat. The Gemara says that the memuneh even strikes him for it.', [SRC.how, SRC.thumb]); this.fined = true; } else this.fined = false; if (mine === 3) this.ui.say(THREE_NOTE, [SRC.how]);
    if (!this.lead) return; this.stage = 'guess'; const w = this.winner, others = this.folk.map(f => f.i).filter(i => i !== w).sort(() => this.r() - .5).slice(0, 3); // near misses make a better puzzle
    const near = [(w + 1) % this.n, (w + this.n - 1) % this.n, others.find(i => i !== (w + 1) % this.n && i !== (w + this.n - 1) % this.n)], opts = [w, ...near].sort((a, b) => a - b);
    this.ui.ask(`Count to ${this.total}, beginning with ${this.folk[this.first].name}`, 'Go around in the order of the count, over the fingers and not over the men. On whom does the count end?', opts.map(i => ({ text: this.folk[i].name, go: () => { this.right = i === w; this.go(); } })), `One round is ${this.folk.reduce((a, f) => a + f.fingers, 0)} fingers. He counts fingers because it is assur to count Jews themselves.`, SRC.fingers);
  }
  go() { this.stage = 'count'; this.clock = 0; this.at = -1; this.gap = .25; this.lit = 0; if (this.lead) this.byHand(); }
  // The player is the memuneh: every tap, click or key counts the next finger. Holding counts on steadily, and "Count the rest" lets it run by itself.
  byHand() {
    const h = this.hand = { held: 0, on: false, since: 9, beats: [], steady: 0, best: 0, taps: 0, slips: 0, quiet: 0, off: [] }, listen = (n, f) => { addEventListener(n, f, true); h.off.push(() => removeEventListener(n, f, true)); }, free = () => this.on && this.hand === h && !this.ui.modal; if (document.pointerLockElement) document.exitPointerLock();
    const box = h.box = document.createElement('div'), make = (text, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = T(text); box.append(b); return b; }; box.className = 'goral-hand'; const key = document.createElement('small'); make('Count', 'count').append(key); key.textContent = T('Tap, or press any key'); make('Count the rest', 'rest').addEventListener('click', () => { this.letGo(); this.gap = .1; this.clock = 0; }); document.body.append(box);
    const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); }, mine = e => { const b = e.target.closest?.('button, a, input, select, summary, #sheet'); return !b || b.classList.contains('count'); }, up = () => { h.on = false; h.held = 0; }, down = () => { h.on = true; h.held = 0; this.tap(); };
    listen('keydown', e => { if (!free() || e.ctrlKey || e.metaKey || e.altKey || e.key === '?' || e.key !== ' ' && e.key !== 'Enter' && !/^Arrow/.test(e.key) && e.key.length > 1) return; if (e.key === 'Enter' && e.target.closest?.('.rest')) return; stop(e); if (!e.repeat) down(); }); listen('keyup', up); listen('blur', up);
    listen('pointerdown', e => { if (!free() || !mine(e) || e.button > 0) return; stop(e); down(); }); listen('pointerup', up); listen('pointercancel', up); for (const n of ['mousedown', 'click', 'contextmenu']) listen(n, e => { if (free() && mine(e)) stop(e); });
  }
  letGo() { const h = this.hand; if (!h) return; for (const f of h.off) f(); h.box.remove(); this.hand = null; this.tally = h; }
  tap() {
    const h = this.hand, d = h.since; if (this.at >= this.stops.length - 1) return; h.quiet = 0;
    if (h.taps && d < .1) { h.slips++; h.steady = 0; h.beats = []; h.since = 0; this.sound.fx?.('wrong', { vol: .4 }); if (!(h.said > this.t - 2.6)) { h.said = this.t; const f = this.folk[this.stops[this.at + 1].i]; this.say(f, SKIPPED[h.slips % SKIPPED.length]); } return; }
    h.taps++; if (h.taps > 1) { const avg = h.beats.length ? h.beats.reduce((a, b) => a + b) / h.beats.length : d; if (d < 1.6 && Math.abs(d - avg) < avg * .28) h.steady++; else { h.steady = 0; h.beats = []; } h.beats.push(d); if (h.beats.length > 5) h.beats.shift(); h.best = Math.max(h.best, h.steady); } h.since = 0; this.step();
  }
  // Counts one more finger: the flash, the sound and the number.
  step() {
    const n = this.stops.length; if (++this.at >= n) { this.at = n - 1; return this.end(); } const s = this.stops[this.at], next = this.stops[this.at + 1], left = n - 1 - this.at, of = this.folk[s.i], h = this.hand; this.clock = 0; this.lit = 1; this.number().write(s.sum); this.ui.banner(`${s.sum}`, h?.steady >= 4 ? `Counting to ${this.total}. A steady beat!` : `Counting to ${this.total}`);
    // Slow at first, then quicker and quicker, and slow again near the end. Between two people it waits a little longer.
    const round = this.folk.reduce((a, f) => a + f.fingers, 0), start = this.again ? round : this.lead ? 0 : 6, base = this.at < start ? .36 : Math.max(this.again ? .1 : .085, .36 - (this.at - start) * .022); this.gap = Math.max(base, left < 10 ? .12 + (10 - left) * .05 : 0); if (next && next.i !== s.i) this.gap *= 1.35; if (!next) this.gap = .5; else if (h) this.gap = .3;
    const f = 392 * 2 ** (s.k * 4 / 12) * (left < 10 ? 1 + (10 - left) * .03 : 1); this.sound.tone?.(f, .11, .07, 'triangle'); this.sound.fx?.('tap', { vol: of.name === 'You' ? .6 : .3 }); if (h?.steady >= 8 && h.steady % 4 === 0) this.sound.fx?.('clap', { vol: .2 });
    if (this.again && (this.chat -= this.gap) < 0 && left > 8) { this.chat = 3.4; const list = this.said ||= []; if (!list.length) list.push(...[...REMARKS].sort(() => this.r() - .5)); const who = this.folk.filter(q => q.g && q.i !== this.winner); this.say(who[Math.floor(this.r() * who.length)], list.pop()); }
  }
  // Somebody complained. The memuneh counts the same fingers again, slower, and the others have something to say about it.
  recount(line, done) { this.again = true; this.done = done; this.chat = 2.2; this.stage = 'again'; this.clock = 0; this.ui.banner('The memuneh counts again', `The number is ${this.total}`); this.sound.fx?.('gasp', { vol: .4 }); this.folk.forEach(f => this.label(f, f.name === 'You' ? `You: ${f.fingers || 'not counted'}` : `${f.fingers}`, f.name === 'You')); this.say('memuneh', line); }
  // The player takes it back, and the memuneh and the winner answer him.
  sorry(lines, done) { const you = this.folk[0]; this.stage = 'sorry'; this.clock = 0; this.done = done; this.ui.banner(this.lot.name, ''); this.talk = [[0, () => this.say(you, lines.says)], [3.4, () => this.say('memuneh', lines.memuneh)], [7, () => this.say(this.folk[this.winner], lines.winner)], [10.2, () => { this.stage = 'over'; this.done(); }]]; }
  tick(dt, t, calm) {
    if (!this.on) return; this.t += dt; this.clock += dt; const P = this.place;
    for (const f of this.folk) { f.k = (f.k || 0) + (f.up - (f.k || 0)) * Math.min(1, dt * 6); if (f.g) { this.move(f.g, 0, calm ? 0 : t, f.k > .02 ? 'point' : null, f.k); f.g.userData.near(0); } }
    this.move(this.elder, 0, calm ? 0 : t);
    const cur = this.stage === 'count' && this.at >= 0 ? this.folk[this.stops[this.at].i] : ['end', 'over', 'sorry'].includes(this.stage) ? this.folk[this.winner] : this.folk[this.first];
    if (this.mid) { const w = Math.atan2(P.z - cur.z, cur.x - P.x), r = Math.atan2(Math.sin(w - this.mid.rotation.y), Math.cos(w - this.mid.rotation.y)); this.mid.rotation.y += r * Math.min(1, dt * 14); this.mid.userData.near(0); this.move(this.mid, 0, calm ? 0 : t, this.stage === 'hat' || this.stage === 'count' ? 'point' : null, this.stage === 'hat' || this.stage === 'count' ? 1 : 0); } else this.me.face = Math.atan2(P.x - cur.x, P.z - cur.z);
    if (this.stage === 'hat') { const c = this.clock % 3.4, up = ease(c / .8) * (1 - ease((c - 1.8) / .8)); this.hat.position.set(cur.x, P.y + 3.02 * this.size + up * 1.1, cur.z); this.hat.scale.setScalar(this.size * 1.12); }
    if (this.stage === 'sorry') while (this.talk[0]?.[0] <= this.clock) this.talk.shift()[1]();
    // The circle lights up once for each finger, and the number stands beside it on the right.
    const counting = this.stage === 'count' && this.at >= 0, won = ['end', 'over', 'sorry'].includes(this.stage), lit = this.lit = Math.max(0, (this.lit || 0) - dt / Math.max(.09, Math.min(.3, (this.gap || .3) * .75))), glow = won ? 1 : lit; this.ring.material.color.copy(BLUE).lerp(GOLD, glow); this.ring.position.set(cur.x, P.y + .06, cur.z); this.ring.scale.setScalar(1 + (calm ? 0 : counting ? lit * .45 : won ? .25 + Math.sin(this.t * 5) * .08 : Math.sin(this.t * 6) * .05));
    const num = this.number(); num.visible = counting || won; if (num.visible) { if (num.parent !== this.group) this.group.add(num); const k = .088 * (won ? 1.45 : 1 + (calm ? 0 : lit * .3)); num.scale.set(k * 220 / 130, k, 1); const side = -P.o * (cur.x - P.x) > this.R * .4 && innerWidth < innerHeight ? 1 : -1; num.position.set(cur.x + side * P.o * 2.3, P.y + .5, cur.z); }
    const dot = this.spark(), body = cur.g || this.body?.(); dot.visible = counting && lit > .02 && !!body; if (dot.visible) { if (dot.parent !== this.group) this.group.add(dot); body.updateWorldMatrix(true, true); body.userData.bones.hR.getWorldPosition(dot.position); dot.scale.setScalar(calm ? .9 : .6 + lit * .6); dot.material.opacity = lit; }
    if (this.stage === 'show' && this.clock > 1.5) this.go();
    if (this.stage === 'again' && this.clock > 3.2) this.go();
    const h = this.hand; if (this.stage === 'count' && h && this.at < this.stops.length - 1) {
      h.since += dt; h.quiet += dt; if (h.on && (h.held += dt) > .45) { h.quiet = 0; h.steady = 0; h.beats = []; if (this.clock >= .16) { h.since = 0; this.step(); } }
      if (h.quiet > 7 && this.at >= 0) { h.quiet = -6; const f = this.folk[Math.floor(this.r() * this.n)]; this.say(f, WAITING[(h.asked = (h.asked || 0) + 1) % WAITING.length]); }
    } else if (this.stage === 'count' && this.clock >= this.gap) this.step();
    if (this.stage === 'end' && this.clock > 1.7) { this.stage = 'over'; const place = this.lead ? 0 : (0 - this.winner + this.n) % this.n; this.done({ place, name: this.folk[this.winner].name, right: this.right, fined: this.fined, total: this.total, steady: !!this.tally && this.tally.taps >= 12 && this.tally.best >= 10 && !this.tally.slips }); }
  }
  end() { this.letGo(); this.stage = 'end'; this.clock = 0; const f = this.folk[this.winner]; this.label(f, f.name === 'You' ? 'You!' : `${f.name}!`, true); this.number().write(this.total, true); this.sound.fx?.(this.again ? 'chime' : 'win'); if (f.name === 'You') this.sound.fx?.('cheer', { vol: .6 }); }
  stop() { this.letGo(); this.on = false; document.body.classList.remove('counting'); for (const f of this.folk) this.label(f, null); this.group.traverse(o => { if (o.isMesh && o !== this.ring && o !== this.hat) { if (!o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); } }); this.group.clear(); this.folk = []; this.mid = null; this.bubble?.(null); }
}
