import * as THREE from '../../vendor/three.module.min.js';
import { T } from './lang.js';
import { save } from './save.js';
// Runs the small games in src/games/: races, puzzles and games of skill. A game is a file that exports {id, name, what, kind, role, start(api)}.
// start(api) returns {tick(dt), end()}, both optional. Everything a game adds through the api is taken away when it ends.
const XP = { bronze: 10, silver: 25, gold: 50 }, RANK = ['', 'bronze', 'silver', 'gold'], $ = id => document.getElementById(id);
export class Games {
  constructor(o) {
    Object.assign(this, o, { on: false, now: null, run: null, cam: null, free: true, target: null, action: null, figures: [] }); this.group = new THREE.Group(); this.scene.add(this.group); this.keys = new Map();
    const held = e => this.on && !this.paused() && this.keys.get(e.code);
    addEventListener('keydown', e => { const b = held(e); if (!b || e.ctrlKey || e.metaKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) b.down(); }, true); // before the walking keys see it
    addEventListener('keyup', e => { const b = this.keys.get(e.code); if (b) { b.up(); if (this.on) e.stopImmediatePropagation(); } }, true); addEventListener('blur', () => { for (const b of this.keys.values()) b.up(); });
  }
  best(id) { return save.games()[id] || null; }
  play(game, seed = Math.random() * 1e9 | 0, inside) { // inside: a step of a mission is waiting for its result
    try { this.stop(); Object.assign(this, { on: true, now: game, seed, free: true, kit: false, inside }); if (!inside) this.place(game); this.dress(); document.body.classList.add('gaming'); this.sound.theme?.(game.music || 'calm'); this.ui.banner(game.name, game.goal || ''); this.run = game.start(this.api(seed)) || {}; if (!inside) this.event?.('game', { id: game.id }); return this.run; } catch (e) { console.error(e); this.stop(); this.on = false; if (inside) { inside({ part: 0 }); return; } document.body.classList.remove('gaming'); this.home(); this.ui.say('This game could not start. Please send us a note with the Feedback button.'); }
  }
  stop() {
    if (!this.on) return; const r = this.run; this.on = false; this.run = null; try { r?.end?.(); } catch (e) { console.error(e); } this.sound.theme?.();
    for (const f of this.figures) f.free(); this.figures = []; this.group.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); this.group.clear(); this.pads(null); $('game').replaceChildren(); Object.assign(this, { cam: null, target: null, action: null, now: null, free: true, held: null, gait: 0 }); this.crowd(true); this.light(null); this.ui.bubble(null); document.body.classList.remove('gaming', 'driven'); $('goal').hidden = true;
  }
  tick(dt, t) { if (!this.on || this.paused()) return; if (this.keys.size && document.pointerLockElement) document.exitPointerLock(); /* the mouse is needed for the buttons */ for (const f of this.figures) f.tick(dt, t); this.run?.tick?.(dt); }
  // The way to the game's target, around walls.
  way(p, nav) { const q = this.target; if (!q) return []; const c = this.path; if (!c || c.q !== q || Math.hypot(c.x - p.x, c.z - p.z) > 1.5) this.path = { q, x: p.x, z: p.z, pts: nav.path(p, q) }; while (this.path.pts.length && Math.hypot(this.path.pts[0].x - p.x, this.path.pts[0].z - p.z) < 1.2) this.path.pts.shift(); return [...this.path.pts, q]; }
  pads(list) {
    for (const b of this.keys.values()) b.up(); this.keys.clear(); const box = $('pads'); box.replaceChildren(); box.hidden = !list; if (!list) return {}; const all = {};
    for (const o of list) {
      const b = all[o.id] = { held: false, el: document.createElement('button'), down: () => { if (b.held) return; b.held = true; b.el.dataset.on = ''; o.press?.(); }, up: () => { if (!b.held) return; b.held = false; delete b.el.dataset.on; o.release?.(); } }; b.el.type = 'button'; b.el.className = o.side || ''; const k = [o.key || []].flat(); b.el.textContent = T(o.text); if (k[0]) { const c = document.createElement('kbd'); c.textContent = o.label || k[0].replace(/^(Key|Digit)/, '').replace('Arrow', ''); b.el.prepend(c); }
      b.el.addEventListener('pointerdown', e => { e.preventDefault(); try { b.el.setPointerCapture(e.pointerId); } catch {} if (!this.paused()) b.down(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.el.addEventListener(n, b.up); b.el.oncontextmenu = e => e.preventDefault(); for (const c of k) this.keys.set(c, b); box.append(b.el);
    }
    return all;
  }
  // A person who belongs to the game. path is [[x, z], …]; he walks it at `speed` amos a second.
  person(kind, i, at = {}) {
    const o = this, g = this.make(kind, i), f = { g, path: [], speed: 5, stride: 0, turn: null, pose: null, amt: 0, then: null, get x() { return g.position.x; }, get z() { return g.position.z; },
      put(x, z, face, y) { g.position.set(x, y ?? o.floor(x, z, 1e5) ?? 0, z); if (face != null) f.face(face, true); return f; },
      face(a, now) { f.turn = a + Math.PI / 2; if (now) g.rotation.y = f.turn; return f; }, // the same angle as `me.face`
      go(path, speed = 5) { f.path = path.map(p => Array.isArray(p) ? p : [p.x, p.z]); f.speed = speed; f.turn = null; return new Promise(ok => { f.then = ok; }); },
      act(pose, amt = 1) { f.pose = pose; f.amt = amt; return f; }, say(text, voice = true) { o.bubble({ position: g.position }, text); if (voice) o.speak(text); return f; },
      remove() { f.free(); o.figures = o.figures.filter(q => q !== f); }, free() { o.group.remove(g); g.traverse(m => { if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose(); m.skeleton?.dispose(); }); },
      tick(dt, t) {
        const p = f.path[0]; let go = 0; if (p) { const dx = p[0] - g.position.x, dz = p[1] - g.position.z, l = Math.hypot(dx, dz), v = Math.min(l, f.speed * dt); if (l > 1e-4) { g.position.x += dx / l * v; g.position.z += dz / l * v; g.position.y = o.floor(g.position.x, g.position.z, g.position.y + 2) ?? g.position.y; g.userData.walk += v / o.size() * 1.1; o.push(g.position); f.turn = Math.atan2(-dz, dx); } go = Math.min(1, f.speed / 7); if (l < .15) { f.path.shift(); if (!f.path.length) { const n = f.then; f.then = null; n?.(); } } }
        if (f.turn != null) { const r = f.turn - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 9); } f.stride += (go - f.stride) * Math.min(1, dt * 9); f.k = (f.k || 0) + ((f.pose ? f.amt : 0) - (f.k || 0)) * Math.min(1, dt * 7); if (f.pose) f.last = f.pose; g.userData.near(o.dist(g.position)); o.move(g, f.stride, t, f.last, f.k);
      } };
    this.group.add(g); this.figures.push(f); f.put(at.x ?? 0, at.z ?? 0, at.face ?? 0, at.y); return f;
  }
  tag(text, big) { const s = this.label(text, big); this.group.add(s); return s; }
  api(seed) {
    const o = this; let s = (seed % 2147483646) + 1; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647, alive = fn => (...a) => o.on ? fn(...a) : undefined;
    return { THREE, seed, rand, pick: l => l[Math.floor(rand() * l.length)], me: o.me, get plan() { return o.plan(); }, get scale() { return o.size(); }, calm: o.calm, touch: matchMedia('(pointer:coarse)').matches, group: o.group, layer: $('game'), ui: o.ui, sound: o.sound, tempo: v => o.sound.tempo?.(v), best: o.best(o.now.id),
      floor: (x, z, y = 1e5) => o.floor(x, z, y) ?? 0, blocked: (x, z, y) => o.blocked(x, z, y),
      put: (x, z, face) => o.put(x, z, face), // stand the player somewhere
      walk: alive(v => { o.free = v; document.body.classList.toggle('driven', !v); }), // false: the game moves the player itself, with put(), stride() and camera()
      stride: v => { o.gait = v; }, pose: (n, k = 1) => { o.held = n ? [n, k] : null; }, camera: v => { o.cam = v; }, // {pos: [x, y, z], look: [x, y, z]}, or null for the usual view
      kit: alive(v => { o.kit = v; o.dress(); }), // true: the player keeps the staff, pouch and shoes of a man who is still outside
      goral: () => { o.stop(); o.goral(); }, // the first goral of the day, such as in `next` of finish()
      arrow: alive((p, dist = 2.6) => { o.target = p ? { r: dist, ...(typeof p === 'string' ? o.plan().spots[p] : p) } : null; }), there: p => { const q = typeof p === 'string' ? o.plan().spots[p] : p; return Math.hypot(q.x - o.me.x, q.z - o.me.z) < (q.r || 2.6); },
      button: alive((verb, fn) => { o.action = verb ? { verb, fn } : null; }), // the blue button, or E
      buttons: alive(l => o.pads(l)), // [{id, text, key: 'KeyA', side: 'left' | 'right', press(), release()}], and it returns {id: {held}}
      person: alive((kind, i, at) => o.person(kind, i, at)), crowd: alive(v => o.crowd(v)), tag: alive((t, big) => o.tag(t, big)), light: alive(h => o.light(h)),
      banner: (t, sub = '') => o.ui.banner(t, sub), say: (t, src) => o.ui.say(t, src), ask: alive((t, text, opts, note, src) => o.ui.ask(t, text, opts.map(q => ({ ...q, go: () => o.on && q.go?.() })), note, src)), fx: (n, v) => o.sound.fx(n, v), speak: (text, who) => o.sound.say({ who: who || 'man', text, lang: 'en' }), score: n => { $('score').textContent = T(`${n} points`); }, wait: (sec, fn) => setTimeout(alive(fn), sec * 1000),
      finish: alive(r => o.finish(r)) };
  }
  // r: {medal: 'gold' | 'silver' | 'bronze' | null, title, lines: [], src: [[text, address]], score, lower: true when a smaller score is better, show: the score as text, next: {text, go}}
  finish(r) {
    if (this.inside) { const done = this.inside, part = r.part ?? { gold: 1, silver: .8, bronze: .6 }[r.medal] ?? 0; this.inside = null; this.stop(); return done({ ...r, part }); }
    this.event?.('gameover', { id: this.now.id, medal: r.medal || '' }); const g = this.now, was = this.best(g.id), better = r.score != null && (was?.score == null || (r.lower ? r.score < was.score : r.score > was.score)), up = RANK.indexOf(r.medal || '') - RANK.indexOf(was?.medal || ''), xp = up > 0 ? XP[r.medal] - (XP[was?.medal] || 0) : 0, seed = this.seed;
    save.setGame(g.id, { medal: up > 0 ? r.medal : was?.medal || '', score: better ? r.score : was?.score ?? null, show: better ? r.show ?? String(r.score) : was?.show ?? '' }); const rank = xp ? this.gain(xp) : ''; this.free = true; this.cam = this.cam || null; this.over = true; this.run = { end: this.run?.end };
    this.ui.gameOver({ ...r, name: g.name, better: better && was?.score != null, best: this.best(g.id).show, xp, rank, again: () => this.play(g), same: () => this.play(g, seed), list: () => { this.stop(); this.list(); }, home: () => { this.stop(); this.home(); } });
  }
}
