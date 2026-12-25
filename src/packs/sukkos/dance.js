// The dancing at the Simchas Beis Hashoevah: an outer circle hand in hand, an inner circle with torches, one in the middle who throws eight of them, and the people who stand close around to see.
// Whoever walks into it breaks it up: they stumble, sit down and laugh, and a hand from the player gets the circle going again. The jokes are theirs, about themselves.
import { T } from '../days/kit.js';
import { gesture, face, watch, talk } from '../../engine/actors.js';
import { torch, rnd } from './things.js';
import { DANCE } from './place.js';
const PI = Math.PI, OUT = 16, IN = 9, R1 = 7.5, R2 = 4.1, V = (x, y, z) => new T.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), toward = (dx, dz) => Math.atan2(-dz, dx);
export const D = { on: false }; // the dance that stands now
const SAY = {
  cut: ['I went to the left. Everybody went to the left. And then came you.', 'Forty years I dance here, and I never sat down in the middle before.', 'My knee was holding up this whole circle. I told them.', 'Who put a person in the middle of my dance?'],
  wrong: ['The other way! The other way! Now nobody knows which way.', 'He dances against us. My brother-in-law also dances like that.'],
  torch: ['Eight in the air was easy. It is the floor that I never practiced.', 'Don’t move. I am still counting them.'],
  hand: ['Thank you. The night is still young. I am not.', 'Pull slowly. I come in several parts.', 'Good, good. Which way were we going?', 'You have strong hands. Next time, bring also eyes.'],
  again: ['From the beginning! And you stand where I can see you.', 'Now we had a rest too. Everybody, hands!'],
  alone: ['Nu, nobody comes to help? Then we help each other. Up!'] };
let said = {}; const line = k => { const l = SAY[k], i = said[k] = ((said[k] ?? -1) + 1) % l.length; return l[i]; };

export function dance(w, c, { torches, EN, few }) {
  const s = w.scale, X = DANCE.x, Z = DANCE.z, all = [], lamp = new T.PointLight('#ff9a48', 0, 34, 1.2); lamp.position.set(X, EN + 9, Z); c.group.add(lamp);
  let beat = 0, spin = 0, pace = 1, off = 0, state = 'dance', since = 0, helped = 0, cost = 0, back = 0, wrongT = 0, lastA = null, drop = null, breath = 0, quiet = false, fixed = 0, stood = 0, song = '';
  const music = name => { if (name !== song) { song = name; w.sound.theme?.(name || 'calm'); } }; // the flutes play while they dance, a hundred beats a minute like their steps
  const say = k => { const text = line(k), n = ++D.n; document.body.classList.add('dance-talk'); w.words([{ text: `“${text}”`, who: 'man', hold: 1.4 + text.length * .035 }]).then(() => { if (n === D.n) document.body.classList.remove('dance-talk'); }); };
  // ---- the dancers. Each one knows his place in the circle, and what he does now: dance, reel, sit, rise or return.
  const add = (ring, i) => { const f = c.add('man', (ring ? 90 : 120) + i, X, Z, 0, EN), d = { f, ring, i, st: 'dance', t: 0, sit: 0, x: 0, z: 0, k: 1 }; if (ring) { d.torch = torch(); f.g.add(d.torch); torches.push(d.torch); } f.each = (q, t, dt) => step(d, t, dt); all.push(d); return d; };
  const outer = Array.from({ length: OUT }, (_, i) => add(0, i)), inner = Array.from({ length: IN }, (_, i) => add(1, i));
  const angle = d => d.ring ? d.i / IN * PI * 2 - spin * 1.25 : d.i / OUT * PI * 2 + spin, near = d => Math.hypot(d.f.g.position.x - w.me.x, d.f.g.position.z - w.me.z);
  const home = d => { const a = angle(d), pull = Math.pow(Math.max(0, Math.sin(beat * .5)), 2) * pace, r = d.ring ? R2 - .5 * pull : R1 - 1.1 * pull; return { a, r, pull, x: X + Math.cos(a) * r, z: Z + Math.sin(a) * r }; };
  function step(d, t, dt) {
    const f = d.f, u = f.g.userData, p = f.g.position; d.t += dt; const h = home(d); u.sit = d.sit = Math.max(0, Math.min(1, d.sit + ((d.st === 'sit' ? 1 : 0) - d.sit) * Math.min(1, dt * (d.st === 'sit' ? 9 : 3.4)))); f.bob = 0; u.tilt.position.y = 0;
    if (d.st === 'dance') {
      const hop = Math.abs(Math.sin(beat + (d.ring ? 0 : d.i % 2 * .25))) * pace; p.set(h.x, EN + hop * .3, h.z); f.stride = .55 * pace; u.walk += dt * 5.2 * pace; // hopping to the beat, in and out of the circle together
      if (d.ring) { f.turn = toward(Math.sin(h.a), -Math.cos(h.a)) + Math.sin(beat * .5 + d.i) * .35; const toss = tossed(d), y = 3.7 + Math.sin(beat + d.i) * .15; d.torch.position.set(.5, y + toss * 3.1, .5); d.torch.rotation.z = toss ? tossK * PI * 4 : -.1; const k = toss > .25 ? 0 : 1; f.reach('R', f.at(.5, y - .25 + (k ? 0 : -.5), .5), .97); f.reach('L', f.at(.35 + Math.sin(beat) * .25, 3.1 + Math.sin(beat) * .2, -.95), .85); }
      else { f.turn = toward(X - p.x, Z - p.z) - .3 * pace; const l = outer[(d.i + 1) % OUT], r = outer[(d.i + OUT - 1) % OUT], hy = (1.75 + 1.15 * h.pull + .12 * Math.sin(beat)) * s; for (const [side, o] of [['L', l], ['R', r]]) { const q = o.f.g.position; if (o.st === 'dance') f.reach(side, V((p.x + q.x) / 2, (p.y + q.y) / 2 + hy, (p.z + q.z) / 2), .96 * d.k); } d.k = Math.min(1, d.k + dt * 2); }
      return;
    }
    if (d.torch) { d.torch.position.set(.95, d.st === 'sit' ? 2.4 : 2.9, .45); d.torch.rotation.z = -.15; f.reach('R', f.at(.95, d.st === 'sit' ? 2.15 : 2.65, .45), .95); }
    p.y = EN; f.stride *= 1 - Math.min(1, dt * 6);
    if (d.st === 'reel') { const v = Math.max(0, 1 - d.t / .8) * 4.2; p.x += d.x * v * dt; p.z += d.z * v * dt; f.stride = Math.min(1, v / 4); u.walk += dt * v * 1.6; if (d.t > .85) { if (d.falls) { d.st = 'sit'; c.jump || w.sound.fx('thud', { vol: .5, rate: .9 + rnd(d.i) * .3 }); face(f.g, 'startled', 1); } else d.st = 'stand'; d.t = 0; d.mood = 1 + rnd(d.i) * 1.6; } }
    else if (d.st === 'sit' || d.st === 'stand') { if (d.mood != null && d.t > d.mood) { d.mood = null; const sit = d.st === 'sit', how = sit ? ['laugh', 'shrug', 'hips'][d.i % 3] : ['laugh', 'ask', 'clap', 'laugh'][d.i % 4]; if (!d.torch) gesture(f.g, sit && how === 'hips' ? 'scratch' : how, { len: 3.4 }); face(f.g, how === 'ask' ? 'kind' : 'laugh', 5); } f.turn = toward(w.me.x - p.x, w.me.z - p.z); }
    else if (d.st === 'rise') { if (d.t > .9) { d.st = back ? 'return' : 'stand'; d.t = 0; } }
    else if (d.st === 'return') { const dx = h.x - p.x, dz = h.z - p.z, l = Math.hypot(dx, dz), v = Math.min(l, dt * 5); if (l > .1) { p.x += dx / l * v; p.z += dz / l * v; f.turn = toward(dx, dz); f.stride = .7; u.walk += v * 1.1; } else { d.st = 'dance'; d.k = 0; watch(f.g, null); } }
  }
  // Now and then the whole inner circle throws the torches up, and catches them.
  let tossK = 0; const tossed = d => state === 'dance' && tossK > 0 ? 4 * tossK * (1 - tossK) : 0;
  // ---- the one in the middle
  const jug = c.add('man', 99, X, Z, 0, EN), eight = Array.from({ length: 8 }, () => { const t = torch(); c.group.add(t); torches.push(t); return t; }), lying = eight.map((_, i) => ({ a: i / 8 * PI * 2 + rnd(i), r: 1.5 + rnd(i + 4) * 1.6 })); let held = 1;
  jug.each = (q, t, dt) => { jug.g.userData.sit = 0; if (state === 'dance' && !drop) jug.turn += dt * .5; held += ((drop ? 0 : 1) - held) * Math.min(1, dt * 5); const k0 = drop ? Math.min(1, (since2 += dt) / .8) : 0;
    eight.forEach((o, i) => { const u = ((t * .42 + i / 8) % 1 + 1) % 1, up = u < .8, k = up ? u / .8 : (u - .8) / .2, z = up ? .62 - 1.24 * k : -.62 + 1.24 * k, y = up ? 2.5 + 21.6 * k * (1 - k) : 2.5 - .5 * Math.sin(k * PI); if (!drop) { o.position.copy(jug.at(.95, y, z)); o.rotation.set(up ? k * PI * 4 : 0, jug.turn, 0); return; } if (!o.from) o.from = o.position.clone(); const l = lying[i], e = Math.min(1, k0 * (1 + rnd(i) * .3)); o.position.set(o.from.x + (X + Math.cos(l.a) * l.r - o.from.x) * e, Math.max(EN + .12, o.from.y + (EN + .12 - o.from.y) * e * e), o.from.z + (Z + Math.sin(l.a) * l.r - o.from.z) * e); o.rotation.set(PI / 2 * e, l.a, (1 - e) * 5); });
    if (held > .5) { jug.reach('R', jug.at(.9, 2.35 + Math.sin(t * 21) * .14, .6), .97); jug.reach('L', jug.at(.9, 2.35 - Math.sin(t * 21) * .14, -.6), .97); } }; let since2 = 0;
  const pick = () => { drop = null; eight.forEach(o => { delete o.from; }); };
  // ---- those who came to see and to hear stand close, and leave a way through on the east and on the west
  const crowd = []; for (const [r, n, o] of [[12.4, few ? 18 : 27, 0], ...(few ? [] : [[14.9, 27, .5]])]) for (let i = 0; i < n; i++) { const a = (i + o) / n * PI * 2 + rnd(i + r) * .06, x = X + Math.cos(a) * (r + rnd(i + 5) * .5), z = Z + Math.sin(a) * (r + rnd(i + 5) * .5); if (Math.abs(wrap(a)) < .26 || Math.abs(wrap(a - PI)) < .26 || Math.hypot(x - 83, z - 60) < 3.4) continue; const f = c.add('man', 150 + crowd.length, x, z, toward(X - x, Z - z), EN), j = crowd.length, base = f.turn; f.g.userData.act.lookT = 1; f.each = (q, t) => { const on = state === 'dance' && !f.path.length, k = Math.abs(Math.sin(beat * 1 + (j % 2) * .1)); if (!on) return; q.g.userData.tilt.position.y = j % 4 === 1 ? k * .25 : 0; q.turn = base + Math.sin(beat * .5 + j) * .12; if (j % 3 !== 2) { f.reach('R', f.at(.9, 2.5, .05 + k * .33), .9); f.reach('L', f.at(.9, 2.5, -.05 - k * .33), .9); } }; crowd.push(f); }
  // Whoever stands between the camera and the player is not drawn, so that he can be seen in the crowd. In a scene everybody is there.
  const clear = () => { const m = w.me, k = w.cam.position, dx = m.x - k.x, dz = m.z - k.z, l = Math.hypot(dx, dz), on = !off && w.live && !w.acts.name && l < 24 && l > 1 && Math.hypot(m.x - X, m.z - Z) < 24; for (const f of people) { const p = f.g.position, u = on ? ((p.x - k.x) * dx + (p.z - k.z) * dz) / l : 9e9; f.g.visible = !(on && Math.hypot(p.x - k.x, p.z - k.z) < 2.6 || u > -1.5 && u < l - 1.2 && Math.abs((p.x - k.x) * dz - (p.z - k.z) * dx) / l < (f.g.visible ? 1.1 : 1.4)); } }, people = [...all.map(d => d.f), jug, ...crowd];
  // ---- breaking it up
  const knock = (d, x, z, falls) => { if (d.st !== 'dance' && d.st !== 'return') return; const l = Math.hypot(x, z) || 1; Object.assign(d, { st: 'reel', t: 0, x: x / l, z: z / l, falls, k: 0 }); gesture(d.f.g, 'stumble'); watch(d.f.g, w.me.clone?.() ?? V(w.me.x, w.me.y + 3 * s, w.me.z)); };
  function mess(kind, first) {
    if (state !== 'dance' || off) return; state = 'mess'; since = 0; helped = 0; back = 0; const n = first?.i ?? 0, at = first?.ring === 0 ? n : Math.round(wrap(Math.atan2(w.me.z - Z, w.me.x - X) - spin) / (PI * 2) * OUT + OUT) % OUT; w.sound.fx('thud'); c.after(.35, () => w.sound.fx('gasp', { vol: .7 }));
    if (first) knock(first, first.f.g.position.x - w.me.x, first.f.g.position.z - w.me.z, true);
    // One pulls the next with him, all the way around on both sides
    for (let i = 0; i <= OUT / 2; i++) for (const q of [1, -1]) { const d = outer[(at + q * i + OUT * 2) % OUT]; c.after(.12 + i * .16, () => { const a = angle(d); knock(d, -Math.sin(a) * q * .8 - Math.cos(a) * .5, Math.cos(a) * q * .8 - Math.sin(a) * .5, i < 2 || d.i % 3 === 0); }); }
    inner.forEach((d, i) => c.after(.6 + i * .11, () => { const a = angle(d); knock(d, Math.sin(a) + Math.cos(a) * .4, -Math.cos(a) + Math.sin(a) * .4, false); }));
    if (kind === 'torch' || rnd(cost + 3) > .4) c.after(kind === 'torch' ? 0 : 1.1, () => { drop = {}; since2 = 0; w.sound.fx('clang', { vol: .5 }); gesture(jug.g, 'hips', { len: 5 }); });
    c.after(1.9, () => { crowd.forEach((f, i) => { if (f.path.length) return; const a = ['laugh', 'startle', 'laugh', 'clap', 'shrug'][i % 5]; gesture(f.g, a, { len: 3 }); face(f.g, a === 'startle' ? 'startled' : 'laugh', 4); }); w.sound.fx('cheer', { vol: .5 }); });
    c.after(2.3, () => state === 'mess' && say(kind)); if (cost < 3) w.score(cost++ ? -5 : -10, 'Broke up the dancing'); c.after(5.5, () => state === 'mess' && w.ui.say('The circle fell apart. Go to somebody who sits on the floor and give him a hand, so that they can start again.')); w.me.v *= .1;
  }
  const down = () => all.concat().filter(d => d.st === 'sit').sort((a, b) => near(a) - near(b));
  function restart(alone) { if (state !== 'mess') return; state = 'gather'; since = 0; say(alone ? 'alone' : 'again'); all.forEach((d, i) => { d.mood = null; gesture(d.f.g, null); c.after(i * .07, () => { if (d.st === 'sit') { d.st = 'rise'; d.t = 0; } back = 1; if (d.st === 'stand' || d.st === 'reel') { d.st = 'return'; d.t = 0; } }); }); c.after(.8, () => { pick(); gesture(jug.g, null); }); }
  function snap() { if (state === 'dance') return; state = 'dance'; back = 0; pace = 1; pick(); all.forEach(d => { d.st = 'dance'; d.sit = 0; d.k = 1; d.mood = null; d.f.g.userData.sit = 0; gesture(d.f.g, null); }); }
  Object.assign(D, { on: true, n: (D.n || 0) + 1, w, all, look: () => state, mess, snap,
    hand() { const d = down()[0]; return !off && state === 'mess' && since > 2 && d && near(d) < 3.6 ? d : null; },
    help() { const d = D.hand(); if (!d) return; const p = d.f.g.position; w.me.face = Math.atan2(-(p.x - w.me.x), -(p.z - w.me.z)); gesture(w.body, 'beckon', { len: 1 }); d.st = 'rise'; d.t = 0; gesture(d.f.g, 'heart', { len: 2 }); face(d.f.g, 'happy', 4); talk(d.f.g, 2); w.sound.fx('cloth'); helped++; since = Math.min(since, 14); if (helped >= 3 || !down().length) c.after(1.1, () => { restart(); if (!fixed++) w.score(5, 'Helped the dancers to start again'); }); else say('hand'); } });
  return { calm() { quiet = true; snap(); }, // the call of the morning: from now on nobody is in the way
    end() { snap(); off = 1; lamp.visible = false; for (const o of eight) o.visible = false; for (const d of all) { d.f.each = d.torch ? () => { d.torch.position.set(.95, 2.9, .45); d.torch.rotation.z = -.15; d.f.reach('R', d.f.at(.95, 2.65, .45), .95); } : null; d.f.g.userData.tilt.position.y = 0; d.f.g.position.y = EN; } jug.each = null; crowd.forEach(f => { f.each = null; }); return [...all.map(d => d.f), jug, ...crowd]; },
    tick(dt) {
      clear(); music(!off && !quiet && state === 'dance' && Math.hypot(w.me.x - X, w.me.z - Z) < 90 ? 'dance' : ''); if (off) return; if (/^sukkos-/.test(w.acts.name || '') && w.mission?.busy) snap(); since += dt; const go = state === 'dance' ? 1 : 0; pace += (go - pace) * Math.min(1, dt * (go ? 1.6 : 5)); beat += dt * 5.236 * (.25 + .75 * pace); spin += dt * .2 * pace; breath += dt; tossK = state === 'dance' && breath % 9 > 7.8 ? (breath % 9 - 7.8) / 1.2 : 0; lamp.intensity = 30 + Math.sin(beat * 2.3) * 2;
      if (state === 'gather' && since > 2 && all.every(d => d.st === 'dance') || state === 'gather' && since > 14) { snap(); w.sound.fx('cheer'); w.sound.song(); } if (state === 'mess' && since > 30) restart(true); { const d = since > 5 && w.live && w.me.speed < 2 && D.hand(); stood = d ? stood + dt : 0; if (stood > .6) { stood = 0; D.help(); } } // whoever stands still beside him gives him a hand
      const m = w.me, dx = m.x - X, dz = m.z - Z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); if (quiet || state !== 'dance' || !w.live || Math.abs(m.y - EN) > 3) { lastA = null; return; }
      if (r < 1.7 * s) return mess('torch'); for (const d of all) if (near(d) < 1.15 * s) return mess(wrongT > .8 ? 'wrong' : 'cut', d);
      // Between the circles he can run along, and against them it doesn't go for long
      if (r < R1 + 1.6 && lastA != null && dt > 0) { const v = wrap(a - lastA) / dt; wrongT = v < -.25 ? wrongT + dt : Math.max(0, wrongT - dt); if (wrongT > 1.6) { wrongT = 0; lastA = null; return mess('wrong', all.concat().sort((p, q) => near(p) - near(q))[0]); } } else wrongT = 0; lastA = a;
    }, stop() { music(''); D.on = false; D.n++; document.body.classList.remove('dance-talk'); } };
}
export const hands = { id: 'sukkos-hands', start() { const css = document.createElement('style'); css.textContent = '.dance-talk #words p{font-size:clamp(1rem,1.9vw,1.35rem);display:inline-block;max-width:30em;margin:0 auto;padding:.45em .9em;border-radius:.6em;background:#1a1510b8;text-shadow:none}'; document.head.append(css); },
  keys: { KeyZ: ['Give a dancer a hand (at the Simchas Beis Hashoevah)', () => D.on && D.help()] }, button: { text: 'Give him a hand', when: () => D.on && !!D.hand(), go: () => D.help() } };
