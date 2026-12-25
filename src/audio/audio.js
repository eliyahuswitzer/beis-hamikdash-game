// All the sound of the game: effects, the air of the place, spoken lines, and thoughts. No dependencies.
// It replaces src/engine/sound.js: start, step, water, coins, chime, song, noise and tone still work as they did.
import { sentences, key } from './text.js';
import { DOING } from './doing.js';

// Effects that come in several versions, so that they don't repeat, and how loud each one is beside the others.
const SETS = { step: ['step1', 'step2', 'step3', 'step4', 'step5'], shoe: ['shoe1', 'shoe2'], coins: ['coins1', 'coins2', 'coins3'], baa: ['baa1', 'baa2'] };
const LEVEL = { step: .34, shoe: .3, baa: .5, goat: .4, coins: .4, birds: .22, wind: .3, crowd: .45, fire: .5, water: .45, trumpets: .55, harp: .5, chime: .55, thought: .5, clap: .4, cheer: .5, swish: .5, cloth: .5, tap: .5, magreifah: 1, flute: .35 };
const wait = s => new Promise(r => setTimeout(r, s * 1000));

const SOFT = .5;
export class Sound {
  constructor(o = {}) {
    this.base = new URL(o.clips || './clips/', import.meta.url); this.cast = o.cast || null;
    this.volume = { voices: 1, effects: 1, world: 1, music: .5, narrator: 1 }; this.muted = false; this.deviceVoice = true; this.held = {}; this.air = {}; this.files = {}; this.ready = {}; this.turn = 0; this.line = null; this.scene = 'calm'; this.pace = 1; this.heard = new Map(); this.did = new Set(); this.tells = 'all'; this.hebrew = null; this.mine = 1; // how fast the player's own recordings play: a little over 1 is a younger and higher voice, a little under it an older and deeper one
    // Any click, tap or key wakes the sound, so it can't stay silent because one call to start() was missed or refused.
    if (o.wake !== false) for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, () => this.start(), true);
    document.addEventListener('visibilitychange', () => { const a = this.a; if (!a) return; this.seen = null; if (document.hidden) { a.suspend(); this.tune?.pause(); } else { a.resume(); this.playing(); } });
  }

  // Call from a click or a key: browsers allow no sound before that. Calling it again is harmless.
  start() {
    if (document.hidden) return;
    try {
      if (this.a && this.broken()) this.drop();
      this.a ||= this.build(new (window.AudioContext || window.webkitAudioContext)()); if (this.a.state !== 'running') this.a.resume().catch(() => {}); this.playing();
    } catch (e) { console.warn('No sound:', e); }
  }
  // A browser can lose its sound for good: the speaker or headset changed, the computer slept, or a filter broke. Then its clock stands still,
  // or what comes out is not a number. Looked at on each click or key, but not more than once in two seconds.
  broken() {
    const a = this.a, now = performance.now(), was = this.seen; if (a.state === 'closed') return true; if (was && now - was.at < 2000) return false; this.seen = { at: now, t: a.currentTime };
    const d = new Float32Array(this.ear.fftSize); this.ear.getFloatTimeDomainData(d); return d.some(x => !Number.isFinite(x)) || !!was && a.currentTime - was.t < .01;
  }
  // Lets go of the broken one. Everything already fetched and decoded is kept for the next.
  drop() { const a = this.a; this.turn++; this.tale = (this.tale || 0) + 1; this.speaking = false; this.telling = null; this.line = null; clearTimeout(this.rest); this.rest = 0; this.tune?.pause(); this.tune = this.seen = this.round = this.a = null; this.held = {}; this.air = {}; this.low = 1; a.close?.().catch(() => {}); }
  build(a) {
    const g = (v, to) => { const n = a.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }, f = (type, hz, to) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.connect(to); return n; };
    const limit = a.createDynamicsCompressor(); limit.threshold.value = -10; limit.ratio.value = 6; limit.connect(a.destination); this.ear = a.createAnalyser(); limit.connect(this.ear);
    const out = g(1, limit), veil = f('lowpass', 20000, out), world = g(1, veil), fx = g(1, veil), voices = g(1, out), music = g(0, veil); // the veil muffles everything else while he thinks
    // Speech: close and clear, with a little of the stone court around it.
    const speech = g(1, voices), court = a.createConvolver(); court.buffer = this.room(a, .9, .004, 5); speech.connect(court); court.connect(g(.16, voices));
    // Thought: far less of the voice itself, and much more of what drifts after it.
    const body = g(1), mind = f('highpass', 170, f('lowpass', 3600, body)); body.connect(g(.62, voices));
    const drift = a.createConvolver(); drift.buffer = this.room(a, 3.6, .22, 2.1); body.connect(drift); drift.connect(g(.62, voices));
    const echo = a.createDelay(1), again = g(.38), dark = f('lowpass', 1700, again); echo.delayTime.value = .34; body.connect(echo); echo.connect(dark); again.connect(echo); again.connect(g(.55, drift)); again.connect(g(.4, voices));
    for (const [side, ms, hz] of [[-.75, .019, .23], [.75, .027, .31]]) { const d = a.createDelay(.1), o = a.createOscillator(), p = a.createStereoPanner(); d.delayTime.value = ms; o.frequency.value = hz; o.connect(g(.0045, d.delayTime)); o.start(); p.pan.value = side; body.connect(d); d.connect(p); p.connect(g(.33, voices)); } // two wavering doubles, one at each ear
    // The narrator: warm and close, with no room around him, so that he is clearly not one of the people there.
    const teller = g(1, out), close = a.createBiquadFilter(); close.type = 'lowshelf'; close.frequency.value = 220; close.gain.value = 2.5; close.connect(g(.72, teller));
    this.meter = a.createAnalyser(); this.meter.fftSize = 512; speech.connect(this.meter);
    this.bus = { out, veil, world, music, effects: fx, voices, speech, mind, narrator: teller, tell: close }; this.mix({}, a); this.effects().catch(() => {});
    return a;
  }
  room(a, len, rise, fall) { // the echo of a room, from noise: `rise` is how slowly it swells
    const n = a.sampleRate * len | 0, b = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / a.sampleRate, k = .25 + .6 * Math.exp(-t * 1.5); y += ((Math.random() * 2 - 1) - y) * k; d[i] = y * Math.min(1, t / rise) * Math.exp(-t * fall); } } return b;
  }

  // Volumes from 0 to 1: { voices, effects, world, music, narrator }, and `muted`. The music is then made softer by SOFT, so that the voices and the rest are heard well over it.
  mix(v, a = this.a) { const { muted, ...rest } = v; for (const k in rest) if (rest[k] !== null && Number.isFinite(+rest[k])) this.volume[k] = Math.min(1, Math.max(0, +rest[k])); // a damaged setting must not silence everything
    if (muted !== undefined) this.muted = muted; if (!a) return; const t = a.currentTime; for (const k of ['voices', 'effects', 'world', 'narrator']) this.bus[k].gain.setTargetAtTime(this.volume[k], t, .05); this.bus.music.gain.setTargetAtTime(this.volume.music * SOFT * (this.low || 1), t, .3); this.playing(); this.bus.out.gain.setTargetAtTime(this.muted ? 0 : 1, t, .03); if (this.muted) try { speechSynthesis.cancel(); } catch {} }

  // A pack may start with a tag (ID3), such as the note saying that a file was made with AI. Places are counted from after it.
  // --- music. `calm` is two pieces that take turns, with a rest between them. They are streamed, and nothing is fetched while the music is off.
  // A game has a theme of its own, a short piece that goes around: race, rush, reap, solemn, dance, hands or puzzle, or none for a game that makes its own music.
  theme(name = 'calm') { if (name === this.scene) return; this.scene = name; this.pace = 1; this.playing(); }
  // Faster and faster: 1 is the usual speed, and a game may go up to about 2.5. The music itself speeds up less, so that it stays music.
  tempo(v = 1) { this.pace = Math.min(3, Math.max(.5, v || 1)); this.round?.s && this.round.s.playbackRate.setTargetAtTime(this.rate(), this.a.currentTime, .5); }
  rate() { return 1 + (this.pace - 1) * .3; }
  playing() {
    if (!this.a) return; const on = this.volume.music > 0 && !this.muted && !document.hidden, calm = this.scene === 'calm', r = this.round;
    if (r && (!on || r.name !== this.scene)) { this.round = null; if (r.s) { r.s.gain.gain.setTargetAtTime(0, this.a.currentTime, .35); r.s.stop(this.a.currentTime + 2.5); } }
    if (!on || !calm) this.tune?.pause(); if (!on) return; if (!calm) { if (!this.round && this.scene !== 'none') this.loopOf(this.scene); return; }
    if (this.rest) return;
    if (!this.tune) {
      const m = this.tune = new Audio(), next = () => { this.piece = 1 - (this.piece ?? (Math.random() * 2 | 0)); m.src = new URL(`music-${this.piece + 1}.mp3`, this.base); }, later = (s, go) => { this.rest = setTimeout(() => { this.rest = 0; go(); this.playing(); }, s * 1000); };
      next(); this.a.createMediaElementSource(m).connect(this.bus.music); m.onended = () => later(7, next); m.onerror = () => { if (m === this.tune) later(5, next); };
    }
    if (this.tune.paused) this.tune.play().catch(() => {});
  }
  async loopOf(name) {
    const r = this.round = { name }; try {
      const all = await (this.themes ||= this.load(this.a, 'themes.json').catch(e => { this.themes = null; throw e; })); if (!all[name]) return; const [edge, long] = all[name], file = `theme-${name}.mp3`;
      const buffer = await (this.ready[file] ||= this.bytes(file).then(b => this.a.decodeAudioData(b.slice(0))).catch(e => { delete this.ready[file]; throw e; })); if (this.round !== r) return;
      const s = r.s = this.play(buffer, this.bus.music, { rate: this.rate() }); s.loop = true; s.loopStart = edge; s.loopEnd = edge + long;
    } catch { if (this.round === r) setTimeout(() => { if (this.round === r) this.round = null; }, 4000); } // the next click or key tries again
  }
  under(low) { this.low = low; if (this.a) this.bus.music.gain.setTargetAtTime(this.volume.music * SOFT * low, this.a.currentTime, .25); } // softer while someone talks

  // --- files: each pack is fetched once, and each clip in it is decoded when it is first needed
  async load(a, name) { const r = await fetch(new URL(name, this.base)); if (!r.ok) throw Error(name); return r.json(); }
  bytes(name) { return this.files[name] ||= fetch(new URL(name, this.base)).then(r => { if (!r.ok) throw Error(name); return r.arrayBuffer(); }).then(b => { const h = new Uint8Array(b, 0, 10); return h[0] === 73 && h[1] === 68 && h[2] === 51 ? b.slice(10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9])) : b; }).catch(e => { delete this.files[name]; throw e; }); }
  // One recording out of a pack. When the pack is not here yet, only that part of it is fetched, so that a line starts at once even on a slow phone. A server that can't send a part sends the whole pack, once.
  async part(pack, at, len) { const skip = (await this.index()).heads?.[pack] || 0;
    if (!this.files[pack] && !this.wholeOnly) try { const r = await fetch(new URL(pack, this.base), { headers: { Range: `bytes=${at + skip}-${at + skip + len - 1}` } }); if (r.status === 206) { const b = await r.arrayBuffer(); if (b.byteLength === len && new Uint8Array(b, 0, 1)[0] === 255) return b; } else { this.wholeOnly = true; r.body?.cancel(); } } catch {}
    return (await this.bytes(pack)).slice(at, at + len);
  }
  clip(pack, at, len) { return this.ready[pack + at] ||= this.part(pack, at, len).then(b => this.a.decodeAudioData(b)).catch(e => { delete this.ready[pack + at]; throw e; }); }
  // Whatever could not be fetched or decoded is forgotten, so that the next time asks for it again.
  effects() { return this.effectsReady ||= this.load(this.a, 'effects.json').then(async i => { this.fxIndex = i; await this.bytes('effects.mp3'); }).catch(e => { this.effectsReady = null; throw e; }); }
  async effect(name) { await this.effects(); const e = this.fxIndex[name]; return e && { buffer: await this.clip('effects.mp3', e[0], e[1]), loop: e[2] }; }
  play(buffer, to, { vol = 1, rate = 1, pan = 0, when = 0 } = {}) { const a = this.a, s = a.createBufferSource(), g = a.createGain(), p = a.createStereoPanner(); s.buffer = buffer; s.playbackRate.value = rate; g.gain.value = vol; p.pan.value = pan; s.connect(g).connect(p).connect(to); s.start(when || a.currentTime); s.gain = g; return s; }

  // The flute is music too, so the music of the game steps back while it plays.
  // --- effects. `pan` is -1 for the left ear to 1 for the right; `far` is the distance in amos.
  async fx(name, { vol = 1, pan = 0, far = 0, rate = 1 } = {}) {
    if (!this.a || this.muted) return; const set = SETS[name], pick = set ? set[Math.random() * set.length | 0] : name;
    try { const e = await this.effect(pick); if (e && name === 'flute' && !this.speaking) { this.under(.35); setTimeout(() => this.speaking || this.under(1), e.buffer.duration * 1000); } if (e) return this.play(e.buffer, this.bus.effects, { vol: vol * (LEVEL[name] ?? .6) / (1 + far / 9), pan, rate: rate * (set ? .94 + Math.random() * .12 : 1) }); } catch {}
  }
  // A sound that lasts as long as it is asked for: call this on every frame while the water runs, and it fades by itself afterward.
  hold(name, vol = 1) {
    if (!this.a) return; const h = this.held[name] ||= {}; h.vol = vol; clearTimeout(h.end); h.end = setTimeout(() => { h.on = false; this.fade(h); }, 340); if (h.on) { h.g?.gain.setTargetAtTime(vol * (LEVEL[name] ?? .6), this.a.currentTime, .08); return; }
    h.on = true; this.loop(name, this.bus.effects).then(s => { if (!s) return; if (h.s) this.fade(h); h.s = s; h.g = s.gain; if (!h.on) return this.fade(h); h.g.gain.setTargetAtTime(h.vol * (LEVEL[name] ?? .6), this.a.currentTime, .08); });
  }
  fade(h, s = .16) { if (!h.s) return; const t = this.a.currentTime; h.g.gain.setTargetAtTime(0, t, s); h.s.stop(t + s * 6); h.s = h.g = null; }
  async loop(name, to) { try { const e = await this.effect(name); if (!e) return; const s = this.play(e.buffer, to, { vol: 0 }); s.loop = true; s.loopStart = .12; s.loopEnd = .12 + (e.loop || e.buffer.duration - .15); return s; } catch {} }
  // What is heard all around: place({ crowd: .5, fire: .8, wind: .3, birds: .4 }). Anything left out fades away. Fine to call often.
  place(now) {
    if (!this.a) return; for (const n of new Set([...Object.keys(this.air), ...Object.keys(now)])) {
      const h = this.air[n] ||= {}, v = (now[n] || 0) * (LEVEL[n] ?? .4); h.want = v; if (h.g) h.g.gain.setTargetAtTime(v, this.a.currentTime, .7); else if (v > .002 && !h.busy) { h.busy = true; this.loop(n, this.bus.world).then(s => { h.busy = false; if (s) { h.s = s; h.g = s.gain; h.g.gain.setTargetAtTime(h.want, this.a.currentTime, .7); } }); }
    }
  }

  // Set `hebrew` to a function that gives the Hebrew of an English line, and every line is said in Hebrew. Set it to null for English.
  // --- voices. Both answer with a promise that ends when the line does. A new line takes the place of the last one.
  // `full` is the whole question when `text` is only its quoted words, for a question whose Hebrew exists only as a whole.
  say(l) { return this.voice(l, false); }
  think(l) { return this.voice(l, true); }
  // A thought that comes back is quieter: the second time clearly, from the third a little more, and never lower than that. fresh() starts over, for a new mission.
  fresh() { this.heard.clear(); this.did.clear(); }
  again(text) { const k = key(text), n = this.heard.get(k) || 0; this.heard.set(k, n + 1); return [1, .55, .42][Math.min(n, 2)]; }
  // Fetches voices early: the player's own, and those of the people named in `who`. Any other is fetched when it first speaks.
  prepare(lang, who = []) { if (lang === 'en' && this.hebrew) lang = 'he'; if (this.a) return this.index().then(i => Promise.all([...new Set(['me', ...who].map(w => `voice-${lang}-${this.voiceOf(w)}.mp3`))].filter(p => i.packs.includes(p)).map(p => this.bytes(p)))).catch(() => {}); }
  index() { return this.voices ||= Promise.all([this.load(this.a, 'index.json'), this.cast || fetch(new URL('../cast.json', this.base)).then(r => r.json())]).then(([i, c]) => { this.cast = c; return i; }).catch(e => { this.voices = null; throw e; }); }
  voiceOf(who, mind) { const c = this.cast; return mind || who === 'me' ? c.me : c.names[who] || c.others[parseInt(key(who || ''), 16) % c.others.length]; }
  // The recordings that make up a line: all of it in one if there is one, else the longest runs of sentences. Null if any of it is missing. A line that got nikud since it was recorded still finds the recording without it.
  recorded(clips, parts, v, mind) {
    const out = []; for (let i = 0; i < parts.length;) { let j = parts.length, c; for (; j > i && !c; j--) { const t = parts.slice(i, j).join(' '), all = clips[key(t)] || clips[key(t.replace(/[\u05b0-\u05bc\u05bf\u05c1\u05c2\u05c7]/g, ''))]; c = all && (all[v] || (!mind && (all[Object.keys(all).find(n => n !== this.cast.me)] || all[this.cast.me]))); } if (!c) return null; out.push(c); i = j + 1; } return out;
  }
  hush() { this.turn++; this.speaking = false; this.untell(false); const t = this.a?.currentTime; for (const s of this.line || []) { s.gain.gain.setTargetAtTime(0, t, .05); try { s.stop(t + .4); } catch {} } this.line = null; if (this.a) this.lift(); try { speechSynthesis.cancel(); } catch {} }
  veil(on) { const t = this.a.currentTime, v = this.bus; v.veil.frequency.setTargetAtTime(on ? 700 : 20000, t, on ? .18 : .5); v.world.gain.setTargetAtTime(this.volume.world * (on ? .4 : 1), t, .3); }
  lift() { this.veil(false); this.under(1); }
  async voice({ text, full, lang = 'en', who, pan = 0, far = 0 }, mind) {
    if (!this.a || !text) return; if (lang === 'en' && this.hebrew) { let h = this.hebrew(text); if (full && h === text && (h = this.hebrew(full)) !== full) h = [...h.matchAll(/[“״]([^”״]+)[”״]/g)].map(m => m[1]).join(' '); if (h && h !== text && h !== full) { text = h; lang = 'he'; } } this.hush(); if (this.muted || !this.volume.voices) return; this.speaking = true; const turn = this.turn, a = this.a, parts = sentences(text); let clips = [];
    try {
      const i = await this.index(), v = this.voiceOf(who, mind), found = this.recorded(i.clips[lang] || {}, parts, v, mind);
      if (found) clips = await Promise.all(found.map(c => this.clip(i.packs[c[0]], c[1], c[2])));
    } catch {}
    if (turn !== this.turn) return; const soft = mind ? this.again(text) : 1; this.under(mind ? .35 : .5); if (mind) { this.veil(true); this.fx('thought', { vol: soft }); }
    if (clips.length) { const rate = mind || who === 'me' ? this.mine : 1;
      let t = a.currentTime + (mind ? .32 : .04); this.line = clips.map(b => { const s = this.play(b, mind ? this.bus.mind : this.bus.speech, { when: t, rate, vol: mind ? soft : 1 / (1 + far / 14), pan: mind ? 0 : pan }); t += b.duration / rate + (mind ? .34 : .16); return s; });
      await wait(t - a.currentTime + (mind ? .9 : 0));
    } else await this.device(text, lang, mind, soft);
    if (turn === this.turn) { this.speaking = false; this.line = null; this.lift(); }
  }
  // The narrator tells how a step came out. He waits until nobody is speaking or thinking, and gives way when somebody starts. `still` says whether
  // his words are still of use: when it answers false he stays silent. A line that comes back is quieter, and one with no recording is not said at all.
  // A source in brackets is left out.
  async narrate({ text, lang = 'en', still = () => true }) {
    if (!this.a || !text) return; if (lang === 'en' && this.hebrew) { const h = this.hebrew(text); if (h && h !== text) { text = h; lang = 'he'; } } text = text.replace(/\s*\([^)]*\d[^)]*\)/g, '');
    const tale = this.tale = (this.tale || 0) + 1; for (let n = 0; this.doingNow && n < 25; n++) { await wait(.2); if (tale !== this.tale) return; } // what he is saying about the action itself comes to its end first
    this.untell(false); if (this.muted || !this.volume.narrator) return;
    try {
      const clips = await this.told(text, lang); if (!clips) return;
      for (let n = 0; this.speaking && n < 60; n++) { await wait(.2); if (tale !== this.tale) return; if (!this.speaking) await wait(.25); } if (tale !== this.tale || this.speaking || !still()) return;
      await this.tell(clips, this.again(text));
    } catch {} if (tale === this.tale) this.quiet();
  }
  // What is being done, said as the movement starts: doing(step), with the step of the mission. It never waits and never talks over anybody. Once in a mission for each action, and not when the
  // player is going fast. `sound.tells = 'results'` turns only this off. The lines are in doing.js.
  async doing(step, now = performance.now()) {
    const l = step && (DOING[step.title] || DOING[step.verb]); if (!this.a || !l || this.tells === 'results' || this.muted || !this.volume.narrator || this.speaking || this.telling) return;
    if (this.did.has(l) || now - (this.didAt ?? -1e9) < 7000) return; this.did.add(l); this.didAt = now; const [en, he] = l[Math.random() * l.length | 0], tale = this.tale = (this.tale || 0) + 1; this.doingNow = true;
    try { const clips = await this.told(this.hebrew ? he : en, this.hebrew ? 'he' : 'en'); if (clips && tale === this.tale && !this.speaking && performance.now() - now < 1200) await this.tell(clips, .9); } catch {}
    this.doingNow = false; if (tale === this.tale) this.quiet();
  }
  async told(text, lang) { const i = await this.index(), found = this.recorded(i.clips[lang] || {}, sentences(text), 'narrator', true); return found && Promise.all(found.map(c => this.clip(i.packs[c[0]], c[1], c[2]))); }
  async tell(clips, vol) { let t = this.a.currentTime + .05; this.under(.6); this.telling = clips.map(b => { const s = this.play(b, this.bus.tell, { when: t, vol }); t += b.duration + .22; return s; }); await wait(t - this.a.currentTime); }
  quiet() { if (!this.telling) return; this.telling = null; if (!this.speaking) this.under(1); }
  untell(waiting = true) { if (waiting) this.tale = (this.tale || 0) + 1; if (!this.telling) return; const t = this.a.currentTime; for (const s of this.telling) { s.gain.gain.setTargetAtTime(0, t, .06); try { s.stop(t + .4); } catch {} } this.telling = null; this.under(1); }
  // The device's own voice, for a line that has no recording yet, and only a man's: with none, nothing is said. It can't be given an echo, so a thought is only softer and slower.
  device(text, lang, mind, soft = 1) {
    const synth = window.speechSynthesis, man = /\b(male|david|mark|guy|george|ryan|christopher|eric|roger|steffan|brian|andrew|daniel|alex|fred|james|arthur|aaron|gordon|rishi|oliver|liam|william|connor|thomas|reed|rocko|ralph|asaf|avri)\b/i;
    const v = (synth?.getVoices() || []).find(q => (lang === 'he' ? /^(he|iw)/i : /^en/i).test(q.lang) && man.test(q.name)); if (!this.deviceVoice || !v) return Promise.resolve();
    return new Promise(done => { const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = mind ? .82 : .95; u.volume = this.volume.voices * (mind ? .55 * soft : 1); u.onend = u.onerror = done; synth.speak(u); });
  }
  // How loud the speaker is right now, from 0 to 1, to move a mouth or a head with it.
  get talking() { if (!this.meter || !this.line) return 0; const d = this.scope ||= new Uint8Array(512); this.meter.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128)); return Math.min(1, m / 60); }

  // --- the names the game already uses
  step(kind = 'step') { this.fx(kind); }
  water() { this.hold('water'); }
  coins() { this.fx('coins'); }
  chime() { this.fx('chime'); }
  song() { this.fx('harp'); }
  noise(len, type, f0, f1, vol, q = 1) { const a = this.a; if (!a) return; const n = a.sampleRate * len | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * Math.PI); const f = a.createBiquadFilter(), t = a.currentTime; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + len); f.connect(this.bus.effects); this.play(b, f, { vol }); }
  tone(f, len, vol, type = 'sine') { const a = this.a; if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0003, t + len); o.connect(g).connect(this.bus.effects); o.start(t); o.stop(t + len); }
}
