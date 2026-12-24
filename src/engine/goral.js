import * as THREE from '../../vendor/three.module.min.js';
import { T } from './lang.js';
import { NAMES, NUMBERS, FINGERS, SRC, count } from '../data/goral.js';
// The goral in Lishkas HaGazis. The kohanim stand in a circle, the memuneh lifts the hat of one of them, everyone puts out fingers,
// and the count goes around until it reaches the number they agreed on. `make(kind, i)` gives a figure, and `move` poses it.
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export class Goral {
  constructor(o) { Object.assign(this, o, { on: false, folk: [], t: 0, stage: '', cam: null }); this.group = new THREE.Group(); this.scene.add(this.group);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1.15, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2462d8', transparent: true, opacity: .9, depthWrite: false }));
    this.hat = new THREE.Mesh(new THREE.LatheGeometry([[0, .42], [.2, .4], [.34, .28], [.36, .1], [.3, 0], [.26, .06], [0, .1]].map(a => new THREE.Vector2(...a)), 20), new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: .9 })); this.hat.castShadow = true; }
  tag(text, big) { text = T(text); const c = document.createElement('canvas'), q = c.getContext('2d'), h = 72; q.font = `700 ${big ? 46 : 34}px Assistant, sans-serif`; const w = Math.ceil(q.measureText(text).width) + 40; c.width = w; c.height = h; q.font = `700 ${big ? 46 : 34}px Assistant, sans-serif`; q.fillStyle = big ? '#1d4a9e' : '#fbfaf5'; q.beginPath(); q.roundRect(2, 6, w - 4, h - 12, 14); q.fill(); q.fillStyle = big ? '#fff' : '#1a2233'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, sizeAttenuation: false })), k = big ? .064 : .052; s.scale.set(w / h * k, k, 1); s.renderOrder = 9; return s; }
  // `lead` is true when the player is the memuneh. `done({won, place})` runs at the end; place is how far the player stands after the winner.
  start({ lot, place, me, lead, random = Math.random, done }) {
    this.stop(); Object.assign(this, { on: true, lot, me, lead, done, place, t: 0, stage: 'wait', stops: [], at: -1, clock: 0, r: random }); const n = lead ? 7 : lot.circle, R = n > 10 ? 6.6 : 4.9; this.R = R; this.n = n;
    const names = [...NAMES].sort(() => random() - .5), south = Math.atan2(-place.o, 0); // the player stands on the side of the door, with his back to the view
    this.folk = Array.from({ length: n }, (_, i) => { const a = south + i / n * Math.PI * 2, x = place.x + Math.cos(a) * R, z = place.z + Math.sin(a) * R, you = i === 0 && !lead, face = Math.atan2(z - place.z, place.x - x); let g = null; if (you) Object.assign(me, { x, z, y: place.y, eyeY: place.y, v: 0, speed: 0, face: face - Math.PI / 2 }); else { g = this.make('kohen', i); g.position.set(x, place.y, z); g.rotation.y = face; this.group.add(g); } return { i, x, z, g, face, name: you ? 'You' : names[i], fingers: 0, up: 0, tag: null }; });
    const mid = lead ? null : this.make('kohen', n + 3); if (mid) { mid.position.set(place.x, place.y, place.z); this.group.add(mid); } this.mid = mid; if (lead) Object.assign(me, { x: place.x, z: place.z, y: place.y, eyeY: place.y, v: 0, speed: 0, face: 0 });
    const elder = this.make('man', 5); elder.position.set(place.elder.x + 1.6, place.y, place.elder.z); this.group.add(elder); this.elder = elder;
    this.view = { pos: [place.x + (lead ? 0 : R * .22), place.y + (n > 10 ? 13.2 : 9.2), place.z - place.o * 7.4], look: [place.x, place.y + 1.2, place.z + place.o * (n > 10 ? -.6 : .4)] };
    this.names(); this.total = lead ? 24 + Math.floor(random() * 26) : NUMBERS[Math.floor(random() * NUMBERS.length)]; this.first = Math.floor(random() * n); this.begin();
  }
  label(f, text, big) { if (f.tag) { this.group.remove(f.tag); f.tag.material.map.dispose(); f.tag.material.dispose(); } f.tag = text == null ? null : this.tag(text, big); if (f.tag) { f.tag.position.set(f.x, this.place.y + 4.35, f.z); this.group.add(f.tag); } }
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
    if (mine === 0) { this.ui.say('A thumb is not counted, because it can be bent in and out to cheat. The Gemara says that the memuneh even strikes him for it.', [SRC.how, SRC.thumb]); this.fined = true; } else this.fined = false;
    if (!this.lead) return; this.stage = 'guess'; const w = this.winner, others = this.folk.map(f => f.i).filter(i => i !== w).sort(() => this.r() - .5).slice(0, 3); // near misses make a better puzzle
    const near = [(w + 1) % this.n, (w + this.n - 1) % this.n, others.find(i => i !== (w + 1) % this.n && i !== (w + this.n - 1) % this.n)], opts = [w, ...near].sort((a, b) => a - b);
    this.ui.ask(`Count to ${this.total}, beginning with ${this.folk[this.first].name}`, 'Go around in the order of the count, over the fingers and not over the men. On whom does the count end?', opts.map(i => ({ text: this.folk[i].name, go: () => { this.right = i === w; this.stage = 'count'; this.clock = 0; } })), `One round is ${this.folk.reduce((a, f) => a + f.fingers, 0)} fingers. He counts fingers because it is assur to count Jews themselves.`, SRC.fingers);
  }
  tick(dt, t, calm) {
    if (!this.on) return; this.t += dt; this.clock += dt; const P = this.place;
    for (const f of this.folk) { f.k = (f.k || 0) + (f.up - (f.k || 0)) * Math.min(1, dt * 6); if (f.g) { this.move(f.g, 0, calm ? 0 : t, f.k > .02 ? 'point' : null, f.k); f.g.userData.near(0); } }
    this.move(this.elder, 0, calm ? 0 : t);
    const cur = this.stage === 'count' && this.at >= 0 ? this.folk[this.stops[this.at].i] : this.stage === 'end' || this.stage === 'over' ? this.folk[this.winner] : this.folk[this.first];
    if (this.mid) { const w = Math.atan2(P.z - cur.z, cur.x - P.x), r = Math.atan2(Math.sin(w - this.mid.rotation.y), Math.cos(w - this.mid.rotation.y)); this.mid.rotation.y += r * Math.min(1, dt * 14); this.mid.userData.near(0); this.move(this.mid, 0, calm ? 0 : t, this.stage === 'hat' || this.stage === 'count' ? 'point' : null, this.stage === 'hat' || this.stage === 'count' ? 1 : 0); } else this.me.face = Math.atan2(P.x - cur.x, P.z - cur.z);
    if (this.stage === 'hat') { const c = this.clock % 3.4, up = ease(c / .8) * (1 - ease((c - 1.8) / .8)); this.hat.position.set(cur.x, P.y + 3.02 * this.size + up * 1.1, cur.z); this.hat.scale.setScalar(this.size * 1.12); }
    this.ring.position.set(cur.x, P.y + .06, cur.z); this.ring.scale.setScalar(1 + Math.sin(this.t * 6) * .05);
    if (this.stage === 'show' && this.clock > 1.5) { this.stage = 'count'; this.clock = 0; this.at = -1; }
    if (this.stage === 'count') { const n = this.stops.length, i = this.at, left = n - 1 - i, gap = i < 3 ? .34 : left < 7 ? .15 + (7 - left) * .055 : .075; if (this.clock >= gap) { this.clock = 0; this.at++; if (this.at >= n) { this.at = n - 1; return this.end(); } const s = this.stops[this.at]; this.ui.banner(`${s.sum}`, `Counting to ${this.total}`); this.sound.tone?.(330 + s.sum * 3, .07, .035, 'triangle'); } }
    if (this.stage === 'end' && this.clock > 1.7) { this.stage = 'over'; const place = this.lead ? 0 : (0 - this.winner + this.n) % this.n; this.done({ place, name: this.folk[this.winner].name, right: this.right, fined: this.fined, total: this.total }); }
  }
  end() { this.stage = 'end'; this.clock = 0; const f = this.folk[this.winner]; this.label(f, f.name === 'You' ? 'You!' : `${f.name}!`, true); this.sound.chime(); }
  stop() { this.on = false; for (const f of this.folk) this.label(f, null); this.group.traverse(o => { if (o.isMesh && o !== this.ring && o !== this.hat) { if (!o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); } }); this.group.clear(); this.folk = []; this.mid = null; }
}
