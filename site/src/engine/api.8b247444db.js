// An error in one frame is told once in the console, and the game goes on. The browser would otherwise never ask for another frame.
const told = new Set();
export function trouble(e, where) { const k = `${where}: ${e?.message}`; if (told.has(k)) return; told.add(k); console.error(`The game goes on after an error in ${where}:`, e); }
// `w` is the world as a pack sees it. Everything in it is described in docs/architecture.md.
// `c` gives access to the running game: its parts, and `c.now`, whose fields are always the current ones.
export function makeWorld(c) {
  const { ui, sound, now } = c, heard = new Map(), first = new Map(), waits = new Set(), helpers = new Map(), T0 = Math.PI / 180; let run = 0;
  const w = {
    THREE: c.THREE, scene: c.scene, cam: c.cam, mats: c.mats, me: c.me, calm: c.calm, choice: c.choice, prefs: c.prefs, acts: c.acts, ui, sound,
    get scale() { return now.scale; }, get live() { return now.live; }, get plan() { return now.plan; }, get phys() { return now.phys; }, get zone() { return now.phys?.zone(c.me.x, c.me.z, c.me.y)?.id; }, get easy() { return now.easy; }, get mentor() { return now.mentor; },
    get mission() { return now.mission; }, get def() { return now.def; }, get body() { return now.body; }, get beast() { return now.beast; }, get owner() { return now.owner; }, get folk() { return c.crowd.all; }, get crowd() { return c.crowd; },
    get lying() { return now.lying; }, get beastAt() { return now.beastAt; }, set beastAt(v) { now.beastAt = v; }, get carry() { return now.carry; }, set carry(v) { now.carry = v; }, get hour() { return now.hour; }, set hour(v) { now.hour = v; w.emit('hour', { hour: v }); },
    look: null, show: on => c.show(on), // look(kind) says how the player looks, and show(true or 'face') brings his figure up close behind a panel, until show(false) or until the panel closes
    mentorOff: () => c.mentorOff(), put: (x, z, face) => c.put(x, z, face), door: (x, z) => c.door(x, z), // the door closest to that place: open(), close()
    wear: kind => c.wear(kind),
    score(points, text, src) { now.mission?.fine(points, text, src); },
    ask: (...a) => ui.ask(...a), open: (name, data) => ui.open(w, name, data),
    speak: (who, text, o) => Promise.resolve(c.speak(who, text, o)), answer: text => Promise.resolve(c.answer(text)), think: text => Promise.resolve(sound.think({ text, lang: 'en' })),
    // Spoken lines, large on the screen, one after another: {text, en, who, lang, hold}. A line stays until it has been said, and at least `hold` seconds.
    async words(lines) { for (const l of lines) { const q = typeof l === 'string' ? { text: l } : l; ui.words(q); await Promise.all([w.wait(q.hold ?? 1.2 + q.text.length * .07), q.who ? Promise.race([Promise.resolve(sound.say({ who: q.who, text: q.text, lang: q.lang || 'en' })).catch(() => {}), w.wait(12)]) : null]); } ui.words(null); },
    perform: (show, o = {}) => new Promise(ok => c.perform({ show, ...o }, ok)), game: id => c.game(id),
    // Seconds of the game, so they stand still behind a list of controls. It never ends for a mission that the player has left.
    wait: s => new Promise(ok => waits.add({ left: s, ok, run })),
    on(name, fn) { if (!heard.has(name)) heard.set(name, new Set()); heard.get(name).add(fn); return () => heard.get(name).delete(fn); },
    emit(name, data = {}) { for (const f of heard.get(name) || []) try { f(data, w); } catch (e) { console.error(`${name}:`, e); } },
    // Something that has to happen before `name` goes on. The only one now is 'finish', the last page of a mission.
    before(name, fn) { if (!first.has(name)) first.set(name, []); first.get(name).push(fn); },
    async hold(name, data) { for (const f of first.get(name) || []) try { await f(data, w); } catch (e) { console.error(`${name}:`, e); } },
    helper: id => helpers.get(id),
    // ---- for the core only
    begin(def) { run++; w.leave(); for (const h of def.helpers || []) helpers.set(h.id, helper(h)); },
    leave() { for (const h of helpers.values()) c.drop(h.g); helpers.clear(); for (const q of waits) if (q.run !== run) waits.delete(q); ui.words(null); },
    tick(dt, t) { for (const q of [...waits]) if ((q.left -= dt) <= 0) { waits.delete(q); if (q.run === run) q.ok(); } for (const h of helpers.values()) h.tick(dt, t); for (const s of [c.choice.building, ...c.systems]) try { s.tick?.(dt, w); } catch (e) { trouble(e, s.id); } }, // one that fails doesn't stop the others
    saveSystems: () => Object.fromEntries(c.systems.filter(s => s.save).map(s => [s.id, s.save(w)])), loadSystems(d = {}) { for (const s of c.systems) if (d[s.id] !== undefined) s.load?.(d[s.id], w); },
    get helpers() { return [...helpers.values()]; },
  };
  // A person of the mission. The angles are in degrees from the east, as in plan.people.
  function helper(o) {
    const at = now.plan.spots[o.at] || now.plan.spots.start, g = c.make(o.kind || 'kohen', o.look ?? 21 + helpers.size, now.scale), floor = (x, z, y) => now.phys.floor(x, z, y) ?? 0; let path = [], speed = 5, then = null, turn = null, k = 0, amt = 0, pose = null, want = 0;
    g.position.set(at.x, at.y ?? floor(at.x, at.z, 1e5), at.z); g.rotation.y = (o.face ?? 0) * T0; g.visible = !o.hidden; g.userData.name = o.name; c.scene.add(g);
    return { g, id: o.id, name: o.name,
      go(p, v = 5) { path = (typeof p === 'string' ? [now.plan.spots[p]] : p).map(q => typeof q === 'string' ? now.plan.spots[q] : q).map(q => Array.isArray(q) ? q : [q.x, q.z]); speed = v; turn = null; return new Promise(ok => { then = ok; }); },
      put(x, z, deg, y) { path = []; g.position.set(x, y ?? floor(x, z, 1e5), z); if (deg != null) g.rotation.y = turn = deg * T0; }, face(deg) { turn = deg * T0; }, faceTo(p) { turn = Math.atan2(-(p.z - g.position.z), p.x - g.position.x); },
      pose(n, a = 1) { if (n) pose = n; want = n ? a : 0; }, say(text, o2) { c.bubble(g, text); return w.speak(o2?.who || o.voice || 'kohen', text); }, hide() { g.visible = false; }, show() { g.visible = true; },
      tick(dt, t) {
        const q = path[0]; let go = 0; if (q) { const dx = q[0] - g.position.x, dz = q[1] - g.position.z, l = Math.hypot(dx, dz), v = Math.min(l, speed * dt); if (l > 1e-4) { g.position.x += dx / l * v; g.position.z += dz / l * v; g.position.y = floor(g.position.x, g.position.z, g.position.y + 2); g.userData.walk += v / now.scale * 1.1; turn = Math.atan2(-dz, dx); } go = Math.min(1, speed / 7); if (l < .15) { path.shift(); if (!path.length) { const f = then; then = null; f?.(); } } }
        if (turn != null) { const r = turn - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 9); } k += (go - k) * Math.min(1, dt * 9); amt += (want - amt) * Math.min(1, dt * 6); g.userData.near(c.cam.position.distanceTo(g.position)); if (g.visible) c.move(g, k * .8, c.calm ? 0 : t, pose, amt);
      } };
  }
  return w;
}
// The keys and buttons of the systems, and their start. A key does nothing while a panel is open or a scene plays.
export function startSystems(w, systems, keys) {
  const box = document.getElementById('extras'), shown = [];
  for (const s of systems) {
    for (const [code, [name, go]] of Object.entries(s.keys || {})) { keys.push([code.replace(/^(Key|Digit)/, ''), name]); addEventListener('keydown', e => { if (e.code === code && !e.repeat && !e.ctrlKey && !e.metaKey && w.live && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) go(w); }); }
    if (s.button) { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => w.live && s.button.go(w); box.append(b); shown.push([b, s.button]); }
    s.start?.(w);
  }
  return T => { for (const [b, o] of shown) { b.hidden = !w.live || o.when?.(w) === false; const text = T(typeof o.text === 'function' ? o.text(w) : o.text); if (b.textContent !== text) b.textContent = text; } };
}
