// Jumping into the fire on the Mizbeach. A mishap to laugh about: he is in and out in a moment, two kohanim pull him away and pat the smoke out of his clothes. Nobody is burned, and nobody lies on the pyre.
import * as THREE from '../../vendor/three.module.min.js';
const IN = .35, OUT = 1.3, LEN = 6.2, COAT = [.42, .37, .33], ease = k => k * k * (3 - 2 * k), at = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
const LINKS = { fire: ['Vayikra 6:6', 'https://www.sefaria.org/Leviticus.6.6'], out: ['Rambam, Temidin Umusafin 2:6', 'https://www.sefaria.org/Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings.2.6'], clothes: ['Rambam, Klei Hamikdash 8:4', 'https://www.sefaria.org/Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_who_Serve_Therein.8.4'], danger: ['Rambam, Rotzeach 11:5', 'https://www.sefaria.org/Mishneh_Torah%2C_Murderer_and_the_Preservation_of_Life.11.5'] };
export class Blaze {
  constructor(o) { Object.assign(this, o); this.now = this.sooty = null; } // o: scene, me, make, move, reachTo, floor, body, scale, acts, flare, fx, beat, bubble
  get on() { return !!this.now; }
  // Is this place inside a fire? `h` is the height of his feet.
  spot(plan, x, z, h) { return plan.solid.find(s => s.fire && x > s.x0 - .8 && x < s.x1 + .8 && z > s.z0 - .8 && z < s.z1 + .8 && Math.abs(h - s.y0) < 3); }
  start(s, priest, done) {
    this.clear(); const { me } = this, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, l = Math.hypot(me.x - cx, me.z - cz) || 1, ox = (me.x - cx) / l, oz = (me.z - cz) / l, y = s.y0;
    const flat = (x, z) => { const f = this.floor(x, z, y + .5); return f != null && Math.abs(f - y) < .3; }, away = [2.6, 1.8, 1, 0].find(d => flat(me.x + ox * d, me.z + oz * d)) ?? 0;
    const n = this.now = { t: 0, y, from: [me.x, me.z], hot: [me.x - ox * 1.3, me.z - oz * 1.3], safe: [me.x + ox * away, me.z + oz * away], ox, oz, priest, done, said: 0, men: [] };
    for (const side of [-1, 1]) { const px = -oz * side, pz = ox * side, near = [n.safe[0] + px * 2 - ox * .3, n.safe[1] + pz * 2 - oz * .3]; if (!flat(...near)) continue; // on the small Mizbeach of the Mishkan there may be room for one only
      const d = [9, 7, 5, 3, 1.5].find(d => flat(near[0] + px * d + ox * d * .4, near[1] + pz * d + oz * d * .4)) ?? 0, g = this.make('kohen', 61 + side * 7); g.position.set(near[0] + px * d + ox * d * .4, y, near[1] + pz * d + oz * d * .4); this.scene.add(g); n.men.push({ g, from: [g.position.x, g.position.z], near, k: 0, side }); }
    me.v = me.speed = 0; this.flare(); this.fx('flare'); this.beat('Hot! Hot! Hot!', true);
  }
  // Only the clothes turn sooty, never his skin. In a palette, the fourth number says what a color is for: 1 is cloth.
  soot(on) { const pal = this.body()?.userData.mat.userData.u.pal.value; if (this.sooty) { this.sooty.pal.forEach((p, i) => p.copy(this.sooty.was[i])); this.sooty = null; } if (on && pal) { this.sooty = { pal, was: pal.map(p => p.clone()) }; for (const p of pal) if (p.w > .5 && p.w < 1.5) { p.x *= COAT[0]; p.y *= COAT[1]; p.z *= COAT[2]; } } }
  tick(dt, t) {
    const n = this.now; if (!n) return; const { me } = this, was = [me.x, me.z]; n.t += dt; const q = n.t;
    if (q < IN) { me.x = at(n.from[0], n.hot[0], q / IN); me.z = at(n.from[1], n.hot[1], q / IN); } else { const k = ease(Math.min(1, (q - IN) / (OUT - IN))); me.x = at(n.hot[0], n.safe[0], k); me.z = at(n.hot[1], n.safe[1], k); }
    if (q >= IN && !this.sooty) this.soot(true); me.speed = q < 3 ? 13 : 0; me.y = me.eyeY = n.y; me.up = q < IN ? .9 : q < 3 ? Math.abs(Math.sin(q * 11)) * .35 : 0; me.vy = 0; me.low = q > 3 ? .55 : 0; // he hops from foot to foot, and then crouches and gets his breath back
    me.face = Math.atan2(-n.ox, -n.oz) + (q > OUT && q < 3 ? Math.sin(q * 5) * .5 : 0); if (q < IN) me.face += Math.PI;
    const g = this.body(), s = g.scale.x; if (q > IN && q < LEN && Math.random() < dt * (q < 3.6 ? 26 : 9)) this.acts.puff(new THREE.Vector3(me.x + (Math.random() - .5) * .9, n.y + me.up + (.6 + Math.random() * 2) * s, me.z + (Math.random() - .5) * .9), new THREE.Vector3((Math.random() - .5) * .4, 1.3 + Math.random(), (Math.random() - .5) * .4), '#8b8680', .55, 1.7, { grow: 1.5, opacity: .6 });
    if (q > OUT && !n.hiss) { n.hiss = 1; this.fx('sizzle'); }
    for (const m of n.men) { const k = Math.max(0, Math.min(1, q / 1.1)), p = m.g.position, x = p.x, z = p.z; p.x = at(m.from[0], m.near[0], k); p.z = at(m.from[1], m.near[1], k); const v = dt ? Math.hypot(p.x - x, p.z - z) / dt : 0; m.k += ((v > .5 ? 1.6 : 0) - m.k) * Math.min(1, dt * 9); m.g.userData.walk += v * dt / s * 1.1; m.g.rotation.y = Math.atan2(-(me.z - p.z), me.x - p.x); m.g.userData.near?.(9); this.move(m.g, m.k, t);
      if (q > .8 && q < 5.4) { const pat = q > 1.6 ? Math.sin(q * 13 + m.side) : 0, up = n.y + me.up + (q < 1.6 ? 2 : 1.7 + .5 * Math.sin(q * 2.1 + m.side)) * s, to = new THREE.Vector3(at(me.x, p.x, .22 + .12 * pat), up, at(me.z, p.z, .22 + .12 * pat)); this.reachTo(m.g, 'R', to, Math.min(1, (q - .8) * 4)); if (q < 1.7) this.reachTo(m.g, 'L', to, Math.min(1, (q - .8) * 4)); } }
    const lines = [[.55, 'Get out of there! Grab my hand!'], [3, 'What were you thinking?']]; while (n.said < 2 && q > lines[n.said][0]) { const m = n.men[n.said % Math.max(1, n.men.length)]; if (m) this.bubble(m.g, lines[n.said][1]); if (n.said === 1) this.beat(null); n.said++; }
    if (q > LEN && !n.told) { n.told = 1; me.speed = 0; n.done(this.told(n.priest)); }
  }
  told(priest) { return { title: 'You jumped into the fire', points: -20, lines: ['The kohanim pulled you out right away. Your clothes are singed, and you will smell of smoke until Shabbos.', ...(priest ? ['Bigdei kehunah that are dirty or torn are pasul for the avodah, so you get clean ones before you go on.'] : []), 'This fire is for the korbanos. Nobody may put it out, not even one coal of it.', 'In real life a fire like this would hurt you very badly, and nobody may put himself in danger.'], src: [LINKS.fire, LINKS.out, ...(priest ? [LINKS.clothes] : []), LINKS.danger] }; }
  clear() { this.soot(false); if (!this.now) return; for (const m of this.now.men) { this.scene.remove(m.g); m.g.userData.mat?.dispose(); m.g.traverse(o => o.skeleton?.dispose()); } this.now = null; this.me.low = this.me.up = this.me.speed = 0; this.beat(null); this.bubble(null); }
}
