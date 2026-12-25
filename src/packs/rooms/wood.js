import { person, move, gesture } from '../../engine/actors.js';
import { bare } from './life.js';
import { bayis, middos, bias, wood, taanis } from './refs.js';
// Lishkas Ha'etzim, in the northeast corner of the Ezras Nashim and open to the sky (Mishnah Middos 2:5; Rambam, Beis Habechirah 5:8).
// Kohanim with a mum check the wood for the Mizbeach here (Rambam, Bias Hamikdash 6:12). Nobody in this file jokes about a mum.
const X = 130.8, Z = 12, LONG = 1.4, R = .2, TOP = 1.9, EAST = 0, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, on = (k, a, b, s = .06) => ease((k - a) / s) * ease((b - k) / s);
const GOOD = 7.4, ASIDE = 16.6, READY = 3.8, PILE = 129.2; // the piles: the good wood north of the table, the rest south of it, and what was checked before he came
export function chamber(p) {
  const Y = p.levels.EN; p.box('cedar', X - .9, X + .9, Y + TOP - .15, Y + TOP, Z - 2.5, Z + 2.5, { solid: 1 }); for (const x of [X - .85, X + .6]) for (const z of [Z - 2.4, Z + 2.15]) p.box('cedar', x, x + .25, Y, Y + TOP - .15, z, z + .25);
  p.logs(136, Y, 10); p.logs(136, Y, 15); for (const z of [GOOD, ASIDE, READY]) p.solid.push({ x0: PILE - .8, x1: PILE + .8, z0: z - 1.1, z1: z + 1.1, y0: Y, y1: Y + 1 });
  Object.assign(p.spots, { 'etzim-start': { x: 52, z: 62, y: Y, yaw: -Math.PI / 2 - .5 }, 'etzim-in': { x: 108, z: 18.4, r: 4, y: Y }, 'etzim-talk': { x: 125.6, z: 13.6, r: 2.6, y: Y }, 'etzim-table': { x: 128.5, z: Z, r: 2.2, y: Y }, 'etzim-pile': { x: 127, z: 4.4, r: 2, y: Y }, 'etzim-man': { x: 127.2, z: 16.4, y: Y }, 'etzim-fit': { x: 27, z: 60, y: Y }, 'etzim-hand': { x: 29.6, z: 60, r: 2.4, y: Y } });
  Object.assign(p.aims, { 'etzim-table': { x: X - .45, y: Y + TOP, z: Z }, 'etzim-man': { x: 127.2, y: Y + 3, z: 16.4 }, 'etzim-pile': { x: PILE, y: Y + .92, z: READY }, 'etzim-hand': { x: 27, y: Y + 2, z: 60 } });
  p.etzim = { Y }; p.zones.unshift({ id: 'etzim', name: 'Lishkas Ha’etzim, where the wood is checked', x0: 101.5, x1: 140, z0: 0, z1: 38.5, src: ['etzim'] }); p.open = [...(p.open || []), 'etzim']; p.air.etzim = { crowd: .2, birds: .5 };
}
// The logs that can come up. `see` is what he finds when he turns it around, `is` what is to be done with it.
const LOGS = {
  fresh: { see: 'This log was cut last week, and it is still moist. There are small holes in the bark already, with dust around them.', is: 'aside', miss: { good: 'Something lives in there. A log that got a worm while it was moist is not fit for the Mizbeach.', scrape: 'That helps only when the wood was already dry. This one got its worm while it was moist, and all of it is not fit.' }, done: 'It goes aside. It was a nice log, except to look at closely.' },
  dry: { see: 'This log has been dry since last year. At one end there are a few holes, and they are new.', is: 'scrape', miss: { good: 'Not with the holes in it. Look at that end once more.', aside: '“Not so fast,” says the old kohen. “Somebody carried that all the way here. The worm came when the wood was already dry, so there is something you can do.”' }, done: 'When the wood was already dry, they scrape away the place where the worm was, and the rest is good.' },
  clean: { see: 'You turn it around twice. No holes and no dust. It is new wood of a fig tree.', is: 'good', miss: { aside: '“What is wrong with it?” asks the old kohen. You look for something wrong with it. You both look. It is a good log.', scrape: 'There is nothing to scrape off. You would only make it smaller.' }, done: 'Fig, nut and etz shemen are what they usually bring.' },
  beam: { see: 'No worm. But it is straight on every side, there is paint on it, and a hole for a peg. It used to hold up somebody’s roof.', is: 'aside', miss: { good: 'There is no worm in it, but wood from a building that was taken down is not fit. They bring only new wood.', scrape: 'You can take off the paint, but it stays an old beam. They bring only new wood.' }, done: 'Only new wood is brought. Somebody will be missing this one when it rains.' },
};
const SAY = { good: 'It is good. Put it with the good wood', aside: 'It is not fit. Put it aside', scrape: 'Scrape that place off, and then it is good' }, NTH = ['first', 'second', 'third'];
export const order = seed => { const l = ['fresh', 'dry', seed % 2 ? 'clean' : 'beam'], n = seed % 3; return [...l.slice(n), ...l.slice(0, n)]; };
const act = (id, at, title, verb, show, aim, o) => ({ id, type: 'do', points: 10, title, at, aim, verb, hold: 1, show, ...o });
export const etzim = {
  id: 'rooms-etzim', building: 'sheini', role: 'kohen', day: 'chol', name: 'Check the wood for the Mizbeach', what: 'Lishkas Ha’etzim, where one small worm decides about a whole log',
  make(seed = 1) {
    const logs = order(seed);
    return { id: 'rooms-etzim', seed, logs, title: 'Check the wood for the Mizbeach', finished: 'Your wood is on its way to the fire', again: 'Check more wood', start: 'etzim-start', hour: 4.6, crowd: .5, sheep: 'away', introSrc: [bias(6, 12), middos(2, 5), bayis(5, 8)],
      intro: 'You are a kohen, and at the moment you have a mum. It will pass, but until then you don’t do the avodah. Nobody sends you home. You belong to your beis av, you get your share of the kodashim, and there is work that waits for you: in Lishkas Ha’etzim, in the corner of the Ezras Nashim, they check every piece of wood before it goes up on the Mizbeach.',
      place(p) { const way = [{ x: 95.4, z: 44, near: 2.4 }, { x: 98, z: 20, near: 2 }]; p.routes.come = way; p.routes.hand = [...way].reverse(); }, // around the table of the seals
      helpers: [{ id: 'etzim', kind: 'man', look: 7, at: 'etzim-man', face: 90, name: 'An old kohen' }, { id: 'etzim-fit', kind: 'kohen', at: 'etzim-fit', face: 0, name: 'A Kohen from your beis av' }],
      steps: [
        { id: 'come', type: 'reach', points: 5, title: 'Go to Lishkas Ha’etzim, in the northeast corner', at: 'etzim-in', src: [middos(2, 5), bayis(5, 8)], done: 'There is a chamber like this in each of the four corners. None of them has a roof.' },
        { id: 'meet', type: 'do', points: 10, title: 'Say shalom to the old kohen at the table', at: 'etzim-talk', aim: 'etzim-man', verb: 'Say shalom', hold: .8, show: 'rooms-greet', talk: { who: 'An old kohen', text: '“Shalom! Sit. No, not on that, that’s for the Mizbeach. I have been looking at wood for forty years. Take each log, turn it all the way around, and look for a worm. At home I do it with the chairs.”' }, src: [middos(2, 5), bias(6, 12)], done: 'The good wood goes on the left of the table, and the rest on the right.' },
        ...logs.flatMap((k, i) => [
          act('look' + i, 'etzim-table', `Take the ${NTH[i]} log, and look it over`, 'Turn it around', 'etzim-look', 'etzim-table', { points: 5, src: [middos(2, 5), wood(6, 2)], done: LOGS[k].see }),
          act('sort' + i, 'etzim-table', `Decide about the ${NTH[i]} log`, 'Decide', 'etzim-sort', 'etzim-table', { points: 15, hold: 0, perform: LOGS[k].is === 'scrape' ? 6 : 3.4, ask: `${LOGS[k].see} What do you do with it?`, choices: ['good', 'aside', 'scrape'].map(c => c === LOGS[k].is ? { text: SAY[c], id: null } : { text: SAY[c], mark: [SAY[c].split('. ').pop().split(',')[0]], miss: LOGS[k].miss[c] }), src: [wood(6, 2), ...(k === 'clean' ? [wood(7, 3)] : [middos(2, 5)])], done: LOGS[k].done }),
        ]),
        act('story', 'etzim-talk', 'The old kohen wants to tell you something', 'Listen', null, 'etzim-man', { points: 15, hold: 0, ask: '“Once a wicked kingdom put guards on the roads, so that nobody could bring wood to Yerushalayim. One family brought it anyway. How did they get past?”', choices: [
          { text: 'They made ladders out of the wood', id: null }, { text: 'They said that it was for a very big chair', mark: ['a very big chair'], miss: '“My brother-in-law would say that,” says the old kohen. “They were smarter. Think of something that people carry on the shoulder, and that is made of wood.”' }, { text: 'They ran faster than the guards', mark: ['ran faster'], miss: '“With all that wood on their shoulders? You carry some first, and then you tell me.”' }], src: [taanis], done: '“They said: we are going to take doves out of a dovecote, and the ladders are for that. After the guards they took the ladders apart, and brought up the wood. The Chachamim say about them: zecher tzaddik livrachah.”' }),
        act('take', 'etzim-pile', 'Take some of the good wood', 'Take it', 'take', 'etzim-pile', { points: 5, effect: 'carry:logs', src: [middos(2, 5)], done: 'You looked at it from all sides, and you know that it is good.' }),
        act('hand', 'etzim-hand', 'Bring it to the kohen by the fifteen steps', 'Give it to him', 'etzim-give', 'etzim-hand', { points: 15, effect: 'etzim-gone', src: [bias(6, 1), bias(6, 12)], done: 'He carries it in from here. This evening the kodashim are divided, and you get your share like everybody else in your beis av.' }),
      ] };
  },
};
export const effects = { 'etzim-gone'(w) { w.carry = ''; const q = w.helper('etzim-fit'); yard.given = true; q?.go([[20, 64], [2, 67.5], [-9, 67.5]], 5.5); } };
// The table and its logs, the two piles, and those who work there. It is made when the player first comes near.
export const yard = {
  id: 'rooms-etzim-life', grab: -1,
  start(w) { this.w = w; w.on('build', () => { this.clear(); this.worn = null; }); w.on('mission', () => { this.grab = -1; this.given = false; }); },
  past(id) { const { w } = this, d = w.def; return d?.id === 'rooms-etzim' && !!w.mission && w.mission.i > d.steps.findIndex(s => s.id === id); },
  clear() { const g = this.group; if (!g) return; this.w.scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); this.group = null; this.logs = null; },
  // Where a log lies: on the table in its row, in front of whoever checks, or on one of the piles.
  home: (i, Y) => [X + .45, Y + TOP + R, Z + (i - 1) * 1.55, EAST], front: Y => [X - .5, Y + TOP + R, Z, EAST], pile: (good, n, Y) => [PILE, Y + R + 2 * .36, (good ? GOOD : ASIDE) + (n - .5) * .42, Math.PI / 2],
  make(Y) {
    const { w } = this, { THREE } = w, g = this.group = new THREE.Group(), std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .95, ...o }), add = (geo, mat, x, y, z, to = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; to.add(q); return q; }; w.scene.add(g);
    const bark = ['#8a6b49', '#7a5a3c', '#6d5138', '#957653'], end = std('#d9b98a'), log = (color, r = R) => [new THREE.CylinderGeometry(r, r * .94, LONG, 14).rotateX(Math.PI / 2), [std(color), end, end]];
    for (const z of [GOOD, ASIDE, READY]) for (let row = 0; row < 2; row++) for (let i = 0; i < 4 - row; i++) { const q = add(...log(bark[(i + row * 2) % 4]), PILE, Y + R + row * .36, z + (i - 1.5 + row / 2) * .42); q.rotation.y = Math.PI / 2 + .05 * Math.sin(i * 5 + row); }
    // The logs of the mission, by what they are.
    const hole = std('#1c120a', { roughness: 1 }), dust = std('#ecd9ae', { roughness: 1 }), dot = (to, a, z, r) => { for (const [m, s, d] of [[dust, r * 1.9, .97], [hole, r, 1]]) { const q = add(new THREE.SphereGeometry(s, 10, 6).scale(1, .25, 1), m, Math.sin(a) * R * d, Math.cos(a) * R * d, z, to); q.rotation.z = -a; q.castShadow = false; } };
    this.kinds = { fresh: () => { const q = new THREE.Group(); add(...log('#6f7a45'), 0, 0, 0, q); for (const [a, z] of [[.2, -.3], [.9, -.05], [-.5, .25], [1.6, .4], [2.6, -.2], [3.6, .1], [4.6, -.4]]) dot(q, a, z, .026); return q; }, clean: () => { const q = new THREE.Group(); add(...log('#a08a68'), 0, 0, 0, q); return q; },
      dry: () => { const q = new THREE.Group(); add(...log('#94805e'), 0, 0, 0, q); q.userData.holes = new THREE.Group(); q.add(q.userData.holes); for (const [a, z] of [[.1, .5], [.6, .42], [-.5, .55], [1.3, .52], [2.4, .46], [4, .5]]) dot(q.userData.holes, a, z, .024); const s = q.userData.bare = add(new THREE.CylinderGeometry(R * 1.01, R * .95, .4, 14).rotateX(Math.PI / 2), end, 0, 0, .51, q); s.visible = false; return q; },
      beam: () => { const q = new THREE.Group(); add(new THREE.BoxGeometry(.34, .34, LONG), std('#7b6a58'), 0, 0, 0, q); for (const s of [-1, 1]) add(new THREE.BoxGeometry(.345, .1, LONG * .99), std('#8d3b2c'), 0, s * .06, 0, q).castShadow = false; add(new THREE.BoxGeometry(.12, .36, .12), hole, 0, 0, .3, q); return q; } };
    this.knife = new THREE.Group(); add(new THREE.BoxGeometry(.06, .03, .5), std('#9aa0a8', { metalness: .8, roughness: .35 }), 0, 0, 0, this.knife); add(new THREE.CylinderGeometry(.04, .04, .26, 8).rotateX(Math.PI / 2), std('#5d4027'), 0, 0, .36, this.knife); g.add(this.knife);
    this.men = [[118, 15.8, Math.PI / 2, .8, 0], [124.4, 23.2, -Math.PI / 2, .5, 0], [128.4, Z + .9, EAST, .85, 1]].map(([x, z, r, age, home], i) => { const p = person('man', 104 + i * 6, w.scale, false, { age }); p.position.set(x, Y, z); p.rotation.y = r; p.userData.home = home; g.add(p); return p; });
  },
  tick(dt, w) {
    const m = w.plan?.etzim, me = w.me; if (!m) return; const own = w.def?.id === 'rooms-etzim' && !!w.mission;
    // Whoever may not do the avodah now is not shown in the bigdei kehunah.
    if ((own || this.worn) && !w.body?.userData.lie) { const want = own ? 'man' : null; if (this.worn !== want) { this.worn = want; w.wear(want || undefined); } } if (own) bare(w.body);
    const fit = own && w.helper('etzim-fit'); if (fit) { let q = fit.g.userData.wood; if (!q) { q = fit.g.userData.wood = w.acts.make ? w.acts.make('logs') : this.pair(w); q.position.set(.62, 1.95, 0); q.rotation.y = Math.PI / 2; fit.g.add(q); } q.visible = !!this.given || this.past('hand'); if (q.visible) for (const s of [['L', -.42], ['R', .42]]) w.acts.reach(fit.g, s[0], fit.g.localToWorld(new w.THREE.Vector3(.62, 1.8, s[1])), 1); }
    if (Math.hypot(me.x - 124, me.z - 14) > 60) { if (this.group) this.group.visible = false; return; } if (!this.group) this.make(m.Y); const g = this.group, t = this.t = (this.t || 0) + dt; g.visible = true;
    const key = own ? w.def.logs.join() : ''; if (this.key !== key || !this.logs) { this.key = key; for (const q of this.logs || []) g.remove(q); this.logs = own ? w.def.logs.map(k => { const q = this.kinds[k](); q.userData.kind = k; g.add(q); return q; }) : []; }
    let good = 0, aside = 0; this.logs.forEach((q, i) => { const is = LOGS[q.userData.kind].is, fine = is !== 'aside', n = fine ? good++ : aside++; if (q.userData.bare) { const f = this.past('sort' + i) || this.grab === i && this.scraped; q.userData.bare.visible = f; q.userData.holes.visible = !f; } if (this.grab === i) return; const [x, y, z, r] = this.past('sort' + i) ? this.pile(fine, n, m.Y) : this.past('look' + i) ? this.front(m.Y) : this.home(i, m.Y); q.position.set(x, y, z); q.rotation.set(0, r, 0); });
    if (!this.cut) { this.knife.position.set(X - .7, m.Y + TOP + .03, Z + 1.9); this.knife.rotation.set(0, .4, 0); }
    this.men.forEach((p, i) => { p.visible = !(own && p.userData.home); if (!p.visible) return; p.userData.near(p.position.distanceTo(w.cam.position)); move(p, 0, w.calm ? 0 : t + i * 2, i === 2 ? null : 'stoop', .4 + .15 * Math.sin(t * .7 + i * 2)); }); if (!w.calm && (this.chat = (this.chat || 4) - dt) < 0) { this.chat = 7; if (this.men[2].visible) gesture(this.men[2], 'nod'); }
  },
  pair(w) { const { THREE } = w, q = new THREE.Group(); for (const z of [-.2, .2]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, 1.6, 10).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8a5a36', roughness: .95 })); l.position.z = z; l.castShadow = true; q.add(l); } return q; },
};
const S = Math.sin, V = (x = 0, y = 0, z = 0) => new yard.w.THREE.Vector3(x, y, z), close = (a, c, gap, k) => { const d = Math.max(0, a.S.d - gap * a.s) * ease(k / .16); return { x: a.S.x + a.S.f.x * d, z: a.S.z + a.S.f.z * d }; };
const now = () => { const w = yard.w, id = w.mission?.step?.id || '', i = +id.slice(-1); return { i, q: yard.logs?.[i], Y: w.plan.etzim.Y, kind: w.def.logs?.[i] }; }, mix = (p, q, f, up = 0) => V(p[0] + (q.x - p[0]) * f, p[1] + (q.y - p[1]) * f + up * S(f * Math.PI), p[2] + (q.z - p[2]) * f);
// The hands hold a log at both ends.
const ends = q => ({ L: q.localToWorld(V(0, 0, -.5)).add(V(0, -.12, 0)), R: q.localToWorld(V(0, 0, .5)).add(V(0, -.12, 0)) });
export const scenes = {
  // He takes a log from the row, turns it around in his hands, and lays it down in front of him.
  'etzim-look': { len: 6.4, pose: () => null, shots: [[0, [-.7, 3.7, 2.8], [1.4, 2, 0], { to: [-.4, 3.4, 2.3] }], [.3, [.15, 3.5, 1.05], [1.15, 2.2, 0], { to: [.2, 3.4, .9] }], [.8, [-.7, 3.7, 2.8], [1.4, 2, 0]]], root: (a, c, k) => close(a, c, 1.15, k),
    hands(a, c, k) { const { q } = now(); return q && { ...ends(q), k: on(k, .1, .93) }; }, limbs(b, k, t, q) { b.head.rotation.z -= .3 * on(k, .2, .85) * q; b.spine.rotation.z -= .12 * (1 - on(k, .3, .75)) * q; },
    tick(a, c, k) { const { i, q, Y } = now(); if (!q) return; yard.grab = k < .985 ? i : -1; const h = a.B(1.02, 2.35, 0), hold = { x: h.x, y: h.y, z: h.z }, f = ease((k - .16) / .16), d = ease((k - .78) / .14); q.position.copy(d > 0 ? mix(yard.front(Y), hold, 1 - d) : mix(yard.home(i, Y), hold, f, .2)); q.rotation.set(0, EAST + (a.face || 0) * on(k, .3, .8, .1), 0); q.children.forEach(m => m); q.rotateZ(-6.6 * ease((k - .32) / .44)); a.at(.17, 'u', () => a.sound.fx?.('lift')); a.at(.92, 'd', () => a.sound.fx?.('wood', { vol: .5 })); } },
  // What he decided: to the good wood, aside, or first the knife.
  'etzim-sort': { len: 3.4, pose: () => null, shots: [[0, [3.5, 4.5, 0], [.2, 1.6, 0], { to: [3.8, 4.8, 0] }]],
    root(a, c, k) { const { kind, Y } = now(), is = LOGS[kind]?.is, cut = is === 'scrape' ? .55 : 0, j = (k - cut) / (1 - cut), side = is === 'aside' ? 1 : -1, near = close(a, c, 1.15, k), f = ease((j - .2) / .3); return { x: near.x + (PILE - .35 - near.x) * f * 0, z: near.z + side * 1.9 * f, face: a.S.face + (Math.atan2(-side, .55) - a.S.face) * ease((j - .18) / .25) }; },
    hands(a, c, k) { const { q, kind } = now(); if (!q) return; const cut = LOGS[kind].is === 'scrape' ? .55 : 0; if (k < cut) return { L: ends(q).L, R: yard.knife.localToWorld(V(0, 0, .36)), k: on(k, .05, .53) }; return { ...ends(q), k: on(k, cut + .03, .93) }; }, limbs(b, k, t, q) { b.spine.rotation.z -= .3 * on(k, .02, .95) * q; b.head.rotation.z -= .15 * q; },
    tick(a, c, k) {
      const { i, q, Y, kind } = now(); if (!q) return; const is = LOGS[kind].is, cut = is === 'scrape' ? .55 : 0, j = (k - cut) / (1 - cut), side = is === 'aside' ? 1 : -1; yard.grab = k < .985 ? i : -1; yard.cut = cut && k > .06 && k < .52;
      if (cut && k < cut) { const s = (k * 16) % 1, [x, y, z] = yard.front(Y); q.position.set(x, y, z); q.rotation.set(0, EAST, 0); q.rotateZ(-4.2 * ease((k - .08) / .42)); if (yard.cut) { yard.knife.position.set(x - .02, y + R + .03, z + .3 + .3 * s); yard.knife.rotation.set(.12, 0, 0); if (s > .5) a.puff(V(x, y + R, z + .6), V(-.5 * S(k * 80), .5, .6), '#e3c793', .06, .5, { opacity: .8 }); a.at(Math.floor(k * 16) / 16 + .01, 's' + Math.floor(k * 16), () => a.sound.fx?.('wood', { vol: .25 })); } yard.scraped = k > .4; return; }
      yard.scraped = !!cut; const n = yard.logs.slice(0, i).filter(l => (LOGS[l.userData.kind].is === 'aside') === (is === 'aside')).length, to = yard.pile(is !== 'aside', n, Y), h = a.B(.95, 1.95, 0), up = ease((j - .08) / .16), dn = ease((j - .56) / .28); q.position.copy(dn > 0 ? mix(to, h, 1 - dn) : mix(yard.front(Y), h, up, .1)); q.rotation.set(0, dn > 0 ? a.face + (Math.PI / 2 * -side - a.face) * dn : a.face * up, 0); a.at(cut + .84 * (1 - cut), 'd', () => a.sound.fx?.('wood', { vol: .6 }));
    } },
  // He holds out the wood, and the other kohen takes it into his arms.
  'etzim-give': { len: 3.6, talk: 1, pose: () => null, shots: [[0, [.6, 3.4, 4.2], [1.2, 2.1, 0], { to: [.7, 3.1, 3.6] }]], root: (a, c, k) => close(a, c, 1.7, k), tick(a, c, k) { if (k > .5 && !yard.given) { yard.given = true; yard.w.carry = ''; a.sound.fx?.('wood', { vol: .5 }); } } },
};
export const shows = Object.fromEntries(Object.keys(scenes).map(k => [k, {}]));
