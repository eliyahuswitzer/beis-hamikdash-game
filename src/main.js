import * as THREE from '../vendor/three.module.min.js';
import { BUILDINGS, ROLES, DAYS, EFFECTS, SYSTEMS, SCREENS, missionsFor, elsewhere, make, walk } from './data/catalog.js';
import { JOBS } from './data/missions/avodos.js';
import { DEEDS } from './data/deeds.js';
import { CUES } from './data/cues.js';
import { SHITOS, DEFAULT_PREFS, amahMeters } from './data/shitos.js';
import { makeMaterials } from './engine/materials.js';
import { buildMeshes } from './engine/build.js';
import { Physics } from './engine/physics.js';
import { makeSky, makeLand, makeSand } from './engine/world.js';
import { makeDrain } from './engine/drain.js';
import { makeFire } from './engine/fire.js';
import { person, animal, move, trot, still, reachTo } from './engine/actors.js';
import { Post } from './engine/post.js';
import { Mission } from './engine/mission.js';
import { History } from './engine/history.js';
import { Thoughts } from './engine/thoughts.js';
import { Auto, FAST } from './engine/auto.js';
import { Nav } from './engine/nav.js';
import { Deeds } from './engine/deeds.js';
import { SPEEDS } from './engine/ui.js';
import { People } from './engine/people.js';
import { Guide } from './engine/guide.js';
import { Sound } from './audio/audio.js';
import { Controls } from './engine/controls.js';
import { UI } from './engine/ui.js';
import { Help, KEYS } from './engine/help.js';
import { Goral } from './engine/goral.js';
import { Games } from './engine/games.js';
import { GAMES } from './games/index.js';
import { Day } from './engine/day.js';
import { Acts } from './engine/acts.js';
import { SCENES } from './engine/scenes.js';
import { T, setLang } from './engine/lang.js';
import { hebrew } from './data/he.js';
import { save, NEW } from './engine/save.js';
import { Family } from './profiles/family.js';
import { Crowd } from './people/crowd.js';
import { makeWorld, startSystems } from './engine/api.js';
import { store } from './profiles/store.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = l => l.find(o => o.ready);
const choice = { building: BUILDINGS.find(o => o.id === 'sheini'), role: pick(ROLES), day: pick(DAYS) };
// The settings of the building the player chose: its own, those it shares with Bayis Sheini by name, and always the length of an amah.
const settings = () => { const b = choice.building; return b.settings === SHITOS ? SHITOS : [...(b.settings || []).filter(q => q !== 'amah').map(q => typeof q === 'string' ? SHITOS.find(o => o.id === q) : q), SHITOS.find(o => o.id === 'amah')]; }, defaults = () => ({ ...DEFAULT_PREFS, ...choice.building.defaults });
// Only what the player picked is stored, so a change of default reaches everyone else.
let picked = save.prefs(); const prefs = { ...DEFAULT_PREFS };
// A new player is a Kohen. After that, whoever he chose to be last.
const who = () => { const get = id => ROLES.find(o => o.id === id && o.ready); choice.role = get(picked.role) || get('kohen') || choice.role; }; who();
let seed = Math.random() * 1e6 | 0, def; const drawMission = () => { const l = missionsFor(choice); def = l.length ? make(l[0].id, seed) : walk(choice); }; drawMission();
if (!Object.keys(picked).length) try { const old = JSON.parse(localStorage.getItem('beis-hamikdash-prefs')) || {}, was = { altar: 'rambam', outline: 'tee', step: 'reby', cheil: 'wall', amah: 'naeh' }; for (const k in was) if (old[k] && old[k] !== was[k]) picked[k] = old[k]; } catch {}
const usePicked = () => { Object.assign(prefs, defaults()); for (const q of new Set([...SHITOS, ...settings()])) if (q.options.some(o => o.id === picked[q.id])) prefs[q.id] = picked[q.id]; }; usePicked();

const canvas = document.getElementById('view'), gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; 
let ratio = Math.min(devicePixelRatio, 1.75); gl.setPixelRatio(ratio);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .35, 4500), post = new Post(gl, scene, cam); scene.fog = new THREE.FogExp2('#d6ccb4', .0006);
const sky = makeSky(choice.day), envScene = new THREE.Scene(); envScene.add(sky.mesh); // bronze and gold reflect the sky and a warm floor
const ground = new THREE.Mesh(new THREE.CircleGeometry(2000, 24).rotateX(-Math.PI / 2).translate(0, -30, 0), new THREE.MeshBasicMaterial({ color: '#b89c70' })); envScene.add(ground);
scene.environment = new THREE.PMREMGenerator(gl).fromScene(envScene, 0, 1, 4000).texture; scene.environmentIntensity = .32; scene.add(sky.mesh);
const sun = new THREE.DirectionalLight('#ffdcaa', 4.1); sun.castShadow = true; const small = Math.min(innerWidth, innerHeight) < 600; if (small) post.quality = 1; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .12; sun.shadow.radius = 2.5;
scene.add(sun, sun.target, new THREE.HemisphereLight('#e8e0d4', '#d0ab78', .85));
const mats = makeMaterials(Math.min(8, gl.capabilities.getMaxAnisotropy()));

const me = { x: 0, y: 0, eyeY: 0, z: 0, face: 0, speed: 0, v: 0, up: 0, vy: 0, low: 0 }; let frames = 0, plan, phys, meshes, land, fire, drain, sheep, sheepAt = 'follow', trail = [], mission, eye, scale, mode = 'home', tour = null, t = 0, extra = [];
const ui = new UI({ choice: () => choice, more1: () => { const q = !day.adventure && elsewhere(choice)[0]; return q && { ...q, go: () => { rest(); day.on.move(q); day.pick(); } }; }, settings, pick: (k, o) => { if (choice[k] === o) return; choice[k] = o; if (k === 'role') { picked.role = o.id; save.setPrefs(picked); } usePicked(); seed++; drawMission(); mission = null; if (k === 'building') melt(); build(); newMission(); spawn(); }, more: openMore, allow: v => { picked.assur = v ? 'allow' : 'block'; save.setPrefs(picked); }, allowed: assur, isEasy: easy, easy: v => { picked.recall = v ? 'show' : 'hide'; save.setPrefs(picked); if (mission) ui.note(v && mission.step && def.note && mission.i > mission.def.steps.findIndex(q => q.id === def.note.after) ? def.note : null); }, where: () => [choice.building.name, choice.role.name, choice.day.name, ...(mission?.i >= 0 ? [`step ${mission.i + 1}`] : [])].join(', '), press: v => { ctl.btn = v; }, games: GAMES.length ? () => games.list() : null, lang: m => { picked.lang = m; save.setPrefs(picked); tongue(m); if (!(mission?.i >= 0)) fit(); if (mission) ui.score(mission); }, jump: () => { ctl.jump = true; }, crouch: () => { ctl.low = !ctl.low; }, hush: () => sound.hush?.(), rogues: v => { if (v) { picked.rogues = v; save.setPrefs(picked); } return rogues(); }, speed: v => { if (v) { picked.pace = v; save.setPrefs(picked); } return pace(); }, volume: (k, v) => { if (v != null) { (picked.sound ||= {})[k] = v; save.setPrefs(picked); sound.mix({ [k]: v }); } return picked.sound?.[k] ?? (k === 'music' ? .5 : 1); }, tells: v => tells(v), prefs: openPrefs, home, restart, quit, leave, aside: () => goral.on, playing: () => mode === 'play' || playing, adventure: () => day.hub(), timeline: () => points(), skip: () => skip(), watch: () => watchIt(), watchSpeed: d => faster(d), lastMistake: () => { const i = lastWrong(); return i < 0 ? '' : history.list[i].text; }, canRewind: () => lastWrong() >= 0, rewind: () => rewind(), place: () => mission?.i >= 0 && !def.free && mission.step ? { name: def.title, at: mission.i + 1, of: def.steps.length } : mission?.i >= 0 ? { name: def.free ? 'Walking around' : def.title } : null, left: () => { const d = save.aside(); return d && { name: d.name, at: d.at, of: d.of, go: goBack }; }, kept: () => save.running(), fresh: () => day.pick(), saved: () => { const d = save.running(); return d && !(mission?.i >= 0) ? () => { if (resume(d)) { home(); start(); } else home(); } : null; }, player: s => family.strip(s), finished: m => { if (!m.seen) family.played(m); return day.finished(m); }, modal: v => { ctl.enable(!v && mode === 'play'); document.body.classList.toggle('sheeted', v); } });
const ctl = new Controls(canvas, { view: () => { first = !(first || ctl.zoom < 2); if (!first && ctl.zoom < 2) ctl.zoom = 8.4; }, out: () => { if (!first) return false; first = false; ctl.zoom = 2.6; return true; }, prefs: openPrefs, more: openMore, speed: d => { if (auto.on) return faster(d); const v = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, SPEEDS.indexOf(pace()) + d))]; picked.pace = v; save.setPrefs(picked); ui.say(v === 1 ? 'Speed: normal' : `Speed: ${v}×`); } }), guide = new Guide(scene), sound = new Sound(), acts = new Acts(scene, sound); const help = new Help(open => { ctl.enable(!open && mode === 'play' && !ui.modal); }, () => ui.feedback()); let first = false, actAmt = 0, body = null, pose = null, poseAmt = 0, stride = 0, owner = null, nav, eidim = [], pass = new Set(), wentIn = false, offered = false, glide = null, waiting = [], acting = 0, near = 9, act = null, actK = 0, perf = null, carry = '', lamps = [], inside = ''; const glow = new THREE.PointLight('#ffb866', 90, 60, 1.5), flameGeo = new THREE.SphereGeometry(.07, 10, 10).scale(1, 2.3, 1), flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.1, .8) }); flameGeo.userData.keep = true; scene.add(glow); // act: the step being shown; perf: one that plays by itself

// A kohen picks what to do today, or lives through the adventure. Either way the day starts a mission or a goral here.
const goral = new Goral({ scene, ui, sound, size: 1, body: () => body, speak: text => speak('man', text), bubble: (p, text) => { bark = p && { p, t: 3.6, stay: true }; ui.bubble(text); }, move, make: (kind, i) => person(kind, i, scale) }); let playing = false;
const by = (l, id) => l.find(o => o.id === id), weekday = () => { choice.building = by(BUILDINGS, 'sheini'); choice.day = by(DAYS, 'chol'); usePicked(); };
let built = null; const fit = () => { if (built.building !== choice.building || built.day !== choice.day || built.role !== choice.role || built.owner !== !!def.owner || built.lang !== picked.lang || ((built.place || def.place) && built.def !== def)) build(); }; // builds again only when something asks for it
const open = d => { def = d; mission = null; tour = null; fit(); }, kohen = d => { weekday(); choice.role = by(ROLES, 'kohen'); open(d); };
const enter = () => { mode = 'play'; document.body.dataset.mode = 'play'; perf = act = pose = null; acting = 0; poseAmt = 0; }, rest = () => { auto.stop(); games.stop(); document.body.classList.remove('scene'); ui.beat(null); goral.stop(); if (mission?.i >= 0) { if (mission.i > 0 && mission.step && !def.free && !def.watched) { keepPlace(true); save.setAside(save.running()); } save.setRunning(null); } mission = null; w.leave(); acts.clear(); perf = act = pose = null; acting = 0; carry = ''; mode = 'home'; document.body.dataset.mode = 'home'; document.body.classList.remove('hurt'); tour = null; ui.goal(null); };
const day = new Day(ui, { rand: () => seed = Math.random() * 1e6 | 0, home: () => { rest(); home(); }, rest, play: (d, stay) => { goral.stop(); stay ? open(d) : kohen(d); begin(); }, missions: () => missionsFor(choice).filter(m => m.menu !== false), make, served: () => served(), sleep: () => w.emit('sleep'), title: () => choice.role.title, done: k => store.get('log')?.[k]?.ok || 0, walk: () => { open(walk(choice)); begin(); }, elsewhere: () => elsewhere(choice), who: () => choice.role.name, move: q => { mission = null; if (q.role) choice.role = q.role; if (q.building) choice.building = q.building; usePicked(); seed++; drawMission(); build(); newMission(); spawn(); mission = null; home(); },
  goral: o => { kohen(JOBS.deshen); newMission(); enter(); carry = ''; sheepAt = 'away'; placeLamb(); goral.size = scale / (1.72 / .48 / 3.35); sound.start(); goral.start({ ...o, place: plan.gazis, me }); }, recount: (line, done) => goral.recount(line, done), sorry: (lines, done) => goral.sorry(lines, done) });
// The small games. A game may move the player itself (`free` is false), and then the usual walking, talking and doors are off.
const games = new Games({ scene, ui, sound, me, calm, move, make: (k, i) => person(k, i, scale), size: () => scale, plan: () => plan, paused: () => ui.modal || help.open || mode !== 'play', floor: (x, z, y) => phys.floor(x, z, y), blocked: (x, z, y = me.y) => phys.hit(x, z, y), push: p => phys.push(p, .5), dist: p => cam.position.distanceTo(p), label: (text, big) => goral.tag(text, big), speak: text => speak('man', text), bubble: (p, text) => { bark = { p, t: 5 }; ui.bubble(text); }, gain: n => day.gain(n),
  put(x, z, face) { const y = phys.floor(x, z, 1e5) ?? 0; Object.assign(me, { x, z, y, eyeY: y, v: 0 }); if (face != null) me.face = ctl.yaw = face; }, crowd: v => { crowd.show(v && (def.crowd ?? choice.day.crowd ?? true)); if (owner) owner.g.visible = v; }, light: h => { w.hour = h ?? def.hour ?? choice.day.hour ?? 3; },
  place(g) { goral.stop(); ui.close(); tour = null; weekday(); if (g.building) { choice.building = by(BUILDINGS, g.building); usePicked(); } choice.role = by(ROLES, g.role || 'yisrael'); def = g.role === 'kohen' ? { ...JOBS.deshen } : { id: 'game', title: g.name, steps: [] }; def = { ...def, owner: undefined, place: g.place, crowd: g.crowd }; mission = null; fit(); newMission(); enter(); spawn(); sheepAt = 'away'; carry = ''; placeLamb(); ui.goal(null); ui.note(null); ctl.capture(); sound.start(); },
  goral: () => day.first(), dress: () => dress(), list: () => { rest(); ui.games(GAMES.filter(g => !g.hidden && (g.kind !== 'troublemakers' || rogues() === 'all' || rogues() === 'silly' && g.tone !== 'serious')), id => games.best(id), g => games.play(g), () => home()); }, home: () => { rest(); home(); } });
const playInside = id => new Promise(ok => { const g = GAMES.find(q => q.id === id); if (!g) { console.error(`There is no game called "${id}".`); return ok({ part: 0 }); } games.play(g, undefined, ok); });
const wearing = kind => { const old = body; scene.remove(old); body = person(kind || choice.role.body || 'man', 1, scale, true); scene.add(body); dress(); old.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); };
const crowd = new Crowd({ scene, on: { bump: (g, line) => bumped(g, line), fx: n => sound.fx(n), quiet: id => !!plan?.holy.includes(id) } }), may = id => !!choice.role.enter?.includes(id) || !!plan?.open?.includes(id) || !!choice.day.enter?.[choice.role.id]?.includes(id); let landKind = null, hour = 3, liveNow = false;
const w = makeWorld({ THREE, scene, cam, mats, me, calm, choice, prefs, acts, ui, sound, crowd, systems: SYSTEMS, make: person, move, wear: wearing, game: playInside, speak: (who, text, o) => speak(who, text, o), answer: t => answer(t), perform: (s, ok) => fx.perform(s, ok), door(x, z) { const d = meshes.userData.doors.reduce((a, q) => !a || Math.hypot(q.x - x, q.z - z) < Math.hypot(a.x - x, a.z - z) ? q : a, null); return d && { d, open(way) { if (way) d.way = way; d.goal = 1; d.bar.y0 = d.bar.y1 = -99; nav = new Nav(phys, plan, plan.zones.filter(q => q.id !== 'out' && !may(q.id))); if (mission) { mission.nav = nav; mission.way = null; } }, close() { d.goal = 0; } }; },
  bubble: (g, text) => { bark = { p: g, t: 5 }; ui.bubble(text); },
  put(x, z, face) { const y = phys.floor(x, z, 1e5) ?? 0; Object.assign(me, { x, z, y, eyeY: y, v: 0 }); if (face != null) me.face = ctl.yaw = face; trail = []; }, drop(g) { scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); },
  now: { get scale() { return scale; }, get live() { return liveNow; }, get plan() { return plan; }, get phys() { return phys; }, get easy() { return easy(); }, get mission() { return mission; }, get def() { return def; }, get body() { return body; }, get beast() { return sheep; }, get owner() { return owner; }, get carry() { return carry; }, set carry(v) { carry = v; }, get hour() { return hour; }, set hour(v) { hour = v; },
    get beastAt() { return sheepAt; }, set beastAt(v) { if (typeof v === 'object') { sheepAt = 'fixed'; sheep.position.set(v.x, v.y ?? phys.floor(v.x, v.z, 1e5) ?? 0, v.z); sheep.rotation.y = (v.turn || 0) * Math.PI / 180; } else sheepAt = v; placeLamb(); } } });
const tinted0 = m => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; return q; }; // clone() forgets the shader changes
// What a building may leave out gets an empty value here.
const complete = p => { p.levels = { ground: 0, ...p.levels }; for (const k of ['lamps', 'fires', 'glow', 'holy', 'corners']) p[k] ||= []; for (const k of ['air', 'ways', 'aims']) p[k] ||= {}; if (p.corners.length) for (const [i, [x, z, y]] of p.corners.slice(-4).entries()) { p.spots[`corner${i}`] ||= { x, z, y, r: 1.7 }; p.aims[`horn${i}`] ||= p.horn(x, z); } p.bounds ||= p.zones.reduce((b, z) => ({ x0: Math.min(b.x0, z.x0), x1: Math.max(b.x1, z.x1), z0: Math.min(b.z0, z.z0), z1: Math.max(b.z1, z.z1) }), { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }); return p; };
// The old picture stays for a moment and fades into the new one.
function melt() { if (mode !== 'home' || calm) return; camera(); post.render(); const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); c.className = 'melt'; canvas.after(c); requestAnimationFrame(() => requestAnimationFrame(() => { c.classList.add('gone'); setTimeout(() => c.remove(), 700); })); }
function build() { // everything that depends on the building, the player's settings and the mission
  for (const m of [owner?.g, ...eidim, meshes, fire?.group, body, ...crowd.all, ...extra]) if (m) { scene.remove(m); m.traverse(o => { if (o.geometry && !o.isSprite && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); }
  const b = choice.building; built = { lang: picked.lang, building: b, day: choice.day, role: choice.role, owner: !!def.owner, place: !!def.place, def }; plan = complete(b.layout(prefs)); choice.day.place?.(plan, w); def.place?.(plan, w); phys = new Physics(plan);
  for (const [k, m] of Object.entries(b.materials || {})) if (!mats[k]) { const q = mats[k] = (m.like ? tinted0(mats[m.like]) : new THREE.MeshStandardMaterial()); if (m.color) q.color.set(m.color); if (m.rough != null) q.roughness = m.rough; if (m.metal != null) q.metalness = m.metal; if (m.double) q.side = THREE.DoubleSide; q.userData.size = m.size || mats[m.like]?.userData.size || 8; }
  meshes = buildMeshes(plan, mats); if (b.decorate) meshes.add(b.decorate(THREE, mats, plan, w)); scene.add(meshes);
  { const kind = b.land || 'sand'; if (landKind !== kind) { if (land) scene.remove(land); landKind = kind; scene.add(land = typeof kind === 'function' ? kind(THREE, mats, plan) : kind === 'yerushalayim' ? makeLand(plan, mats) : makeSand()); } }
  fire = makeFire(plan.spots.altarFire || { x: 0, y: -400, z: 0 }, plan.fires); fire.group.visible = !!plan.spots.altarFire; scene.add(fire.group); if (drain) scene.remove(drain.group); drain = plan.drain ? makeDrain(plan.drain) : null; if (drain) scene.add(drain.group);
  const m = amahMeters(prefs); eye = 1.62 / m; acts.s = scale = 1.72 / m / 3.35; // people keep their size, so a longer amah makes the building larger
  crowd.build(plan, phys, scale);
  nav = new Nav(phys, plan, plan.zones.filter(z => z.id !== 'out' && !may(z.id)));
  body = person(choice.role.body || 'man', 1, scale, true); scene.add(body); dress();
  eidim = ['man', 'man'].map((k, i) => { const p = person(k, 11 + i * 3, scale); p.visible = false; scene.add(p); return p; });
  owner = def.owner ? { g: person('man', 7, scale), path: [], pose: null, amt: 0, k: 0 } : null; if (owner) { const s = plan.spots.owner; owner.g.position.set(s.x, phys.floor(s.x, s.z, 1e5) ?? 0, s.z); owner.g.rotation.y = Math.PI; scene.add(owner.g); }
  lamps.forEach(l => scene.remove(l)); lamps = plan.lamps.map((l, i) => { const f = new THREE.Mesh(flameGeo, flameMat); f.position.set(l.x, l.y + .16, l.z); f.visible = true; scene.add(f); return f; });
  guide.draft(plan); extra = [];
  for (const tb of plan.tables) { const top = new THREE.Mesh(new THREE.BoxGeometry(5, .25, 1.8), mats.cedar), jar = []; top.position.set(tb.x, tb.y + 1.7, tb.z); for (const d of [-2, 2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.7, 1.4), mats.cedar); l.position.set(tb.x + d, tb.y + .85, tb.z); jar.push(l); }
  for (const o of [top, ...jar]) { o.castShadow = o.receiveShadow = true; scene.add(o); extra.push(o); }
  phys.solid.push({ x0: tb.x - 2.5, x1: tb.x + 2.5, z0: tb.z - .9, z1: tb.z + .9, y0: tb.y, y1: tb.y + 2 }); }
  if (sheep) scene.remove(sheep); sheep = animal(def?.beast || 'lamb', scale); scene.add(sheep); placeLamb(); w.emit('build');
  if (mission) { mission.nav = nav; mission.plan = plan; me.y = phys.floor(me.x, me.z, 200, 0) ?? me.y; me.eyeY = me.y; }
}
// After the shechitah it lies on its side, with its back to the view and its neck where he will hold the bowl.
function lieDown() { const s = mission?.step?.show === 'fill' ? mission.step : def.steps.find(q => q.show === 'fill'); if (!s) return; const p = plan.spots[s.at], a = plan.aims[s.aim], l = Math.hypot(a.x - p.x, a.z - p.z), f = new THREE.Vector3((a.x - p.x) / l, 0, (a.z - p.z) / l), r = new THREE.Vector3(-f.z, 0, f.x), up = new THREE.Vector3(0, 1, 0), y = phys.floor(p.x, p.z, 1e5) ?? 0;
  sheep.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, f, up)); sheep.position.set(p.x, y + .36 * scale, p.z).addScaledVector(f, (1.95 - 1.45) * scale).addScaledVector(r, -.85 * scale); }
function placeLamb() { const s = plan.spots.lamb || plan.spots.start; sheep.visible = sheepAt !== 'away'; if (sheepAt === 'lying') return lieDown(); sheep.rotation.x = sheep.rotation.z = 0; if (sheepAt === 'tamid') { const q = plan.spots.tamidLamb; sheep.position.set(q.x, q.y, q.z); sheep.rotation.y = Math.PI; } if (sheepAt === 'north') { sheep.position.set(s.x, s.y, s.z); sheep.rotation.y = Math.PI; } }
// What the player still carries follows from how far the mission has got.
function dress() { const k = body.userData.kit; if (!k) return; const i = mission?.i ?? -1, past = id => (games.on && !games.kit) || i > def.steps.findIndex(s => s.id === id); k.staff.visible = !past('staff') && !perf?.z?.talk; k.pouch.visible = !past('money'); k.shoes.forEach(s => { s.visible = !past('shoes'); }); }
const way = (n, at) => plan.ways[n]?.map(q => [...q]) || (plan.spots[at] ? [[plan.spots[at].x, plan.spots[at].z]] : []);
let toward = null; // the way he turns by himself, until the player turns him
const fx = { emit: (n, d) => w.emit(n, d), before: (n, d) => w.hold(n, d), running: m => m === mission && mode === 'play', game: id => playInside(id), run(n) { { const i = n.indexOf(':'), k = i < 0 ? n : n.slice(0, i); if (EFFECTS[k]) return EFFECTS[k](w, i < 0 ? undefined : n.slice(i + 1)); } if (n.startsWith('drop')) setTimeout(dress); if (n === 'chime') sound.chime(); if (n === 'lambAway') { sheepAt = 'away'; placeLamb(); } if (n === 'lambNorth') { sheepAt = 'north'; placeLamb(); } if (n === 'offered') { offered = true; document.body.classList.add('hush'); later(.7, () => { sheepAt = 'away'; placeLamb(); }); setTimeout(() => document.body.classList.remove('hush'), 2200); } if (n === 'rise') { fire.goal = 1; carry = ''; }
    if (n === 'bowl' || n === 'noBowl') carry = n === 'bowl' ? 'bowl' : '';
    if (n.startsWith('carry:')) { carry = n.slice(6).replace('none', ''); acts.clearLeft(carry.replace('Full', '')); }
    if (n === 'song') { carry = ''; sound.song(); } if (n === 'risen') { carry = ''; fire.goal = 1; }
    if (n === 'slaughtered') { offered = true; owner.path = way('ownerBack', 'owner'); document.body.classList.add('hush'); later(.7, () => { sheepAt = 'lying'; placeLamb(); }); setTimeout(() => document.body.classList.remove('hush'), 1800); }
    if (n === 'ownerNorth') owner.path = way('ownerNorth', 'lambSide');
    if (n === 'ownerLeans') { const s = plan.spots.lambSide; owner.path = [[s.x, s.z]]; owner.then = () => { owner.g.rotation.y = Math.PI; owner.pose = 'lean'; }; sheepAt = 'north'; placeLamb(); }
    if (n === 'ownerStands') { owner.pose = null; owner.then = null; } if (n === 'noBowl' && owner) setTimeout(() => { if (owner) owner.pose = null; });
    if (n === 'ownerEast') { const s = plan.spots.tenufah; owner.path = []; owner.g.position.set(s.x + 2.6, s.y, s.z); owner.g.rotation.y = Math.PI; owner.pose = 'reach'; }
    if (n === 'rise' && owner) owner.pose = null; },
  turn(id) { const a = plan.aims[id]; if (a) toward = Math.atan2(me.x - a.x, me.z - a.z); },
  narrate: text => { if (hasty()) return; const m = mission, at = m.i; sound.narrate({ text, still: () => mission === m && (m.i === at || (m.i === at + 1 && !m.busy)) }); },
  easy, speak, think: text => { turn++; if (!hasty()) sound.think({ text, lang: 'en' }); }, geo(t, back) { people.geo(owner.g, t.who, { name: t.who, town: t.town }, back, t.seed); }, after(cb) { later(1.1, cb); }, watching: () => auto.on, allowed: assur, wrong(rule, text, then) { deeds.attempt(rule, { verb: text }, then); },
  face(d) { me.face = ctl.yaw = { west: Math.PI / 2 }[d]; }, pose(n, k = 0, s) { pose = n; if (n && s?.show) { act = s; actK = k; } else act = null; },
  perform(s, then, fail) { acting = 1; if (!hasty()) sound.doing(s); w.emit('scene', { show: s.show }); if (s.with && !s.pal) s = { ...s, pal: w.helper(s.with)?.g }; const z = SCENES[s.show]; if (s.show === 'take' || s.show === 'setDown') { const k = (s.effect || '').slice(6).replace('Full', ''); s.kind = s.show === 'setDown' || !k || k === 'none' ? 'portion' : k; } perf = { s, z, t: 0, was: cam.position.clone(), wasTo: cam.position.clone().addScaledVector(cam.getWorldDirection(new THREE.Vector3()), 6), len: z?.len || s.perform || s.hold || 1, then, fail, rush: s.rush && (s.show in SCENES) ? 0 : null, held: true }; } };
const partner = () => owner && Math.hypot(owner.g.position.x - me.x, owner.g.position.z - me.z) < 6 ? owner.g : close(crowd.folk, 6.5); // whoever he is dealing with
function spawn() { const s = plan.spots[def.start] || plan.spots[choice.role.start] || plan.spots.start, y = phys.floor(s.x, s.z, 1e5) ?? 0; Object.assign(me, { x: s.x, z: s.z, y, eyeY: y, face: s.yaw, v: 0 }); ctl.yaw = s.yaw; ctl.pitch = .05; trail = []; sheepAt = owner ? 'owner' : def.sheep || 'away'; carry = ''; lamps.forEach((l, i) => { l.visible = !def.lit || def.lit.includes(i); }); if (def.coals) acts.ember(plan.aims.innerAltar); if (plan.aims.rampTable && plan.spots.rampTable) acts.shelf(plan.aims.rampTable, plan.spots.rampTable); for (const s of def.steps) if (s.effect?.startsWith('carry:') && s.show === 'take' && !def.left) { const a = plan.aims[s.aim], q = plan.spots[s.at] || a; acts.lay(s.effect.slice(6), a, { x: q.x, z: q.z, y: q.y ?? phys.floor(q.x, q.z, 1e5) ?? 0 }); }
  if (def.left) for (const d of [0, .9, 1.8]) acts.leave('portion', new THREE.Vector3(plan.aims.rampLow.x - .4, (phys.floor(plan.aims.rampLow.x, plan.aims.rampLow.z + d, 1e5) ?? 0) + .15, plan.aims.rampLow.z + d), { size: 1.5 }); if (owner) { const o = plan.spots.owner; owner.path = []; owner.pose = null; owner.g.position.set(o.x, phys.floor(o.x, o.z, 1e5) ?? 0, o.z); owner.g.rotation.y = Math.PI; sheep.position.set(o.x + 1, owner.g.position.y, o.z + 3); sheep.rotation.y = 2.4; carry = ''; owner.g.position.y = plan.spots.owner.y ?? owner.g.position.y; } else sheep.position.set(s.x + 2, 0, s.z + 2); placeLamb(); }
const tongue = m => { setLang(m); sound.hebrew = m === 'he' ? hebrew : null; };
// The animal of this mission: a lamb, unless it names another in `beast`.
function herd() { const kind = def?.beast || 'lamb'; if (!sheep || sheep.userData.name === kind) return; const g = animal(kind, scale); g.position.copy(sheep.position); g.rotation.copy(sheep.rotation); scene.remove(sheep); sheep = g; scene.add(g); }
function newMission() { soon = []; auto.stop(); herd(); edge.told = false; history.clear(); sound.fresh(); acts.clear(); act = perf = null; acting = 0; mission = new Mission(def, plan, ui, fx); mission.nav = nav; offered = false; pass.clear(); document.getElementById('score').textContent = T('0 points'); crowd.show(def.crowd ?? choice.day.crowd ?? true); w.begin(def); dress(); w.hour = def.hour ?? choice.day.hour ?? 3; }
function home() { w.emit('home'); mode = 'home'; document.body.dataset.mode = 'home'; family.rest(); ui.home(mission?.i >= 0, start); }
const served = () => choice.role.id === 'kohen' && choice.building.id === 'sheini' && choice.day.id === 'chol'; // the goralos and the adventure belong to him
function start() { if (!(mission?.i >= 0)) return day.pick(); mode = 'play'; document.body.dataset.mode = 'play'; ui.close(); }
function begin() { enter(); fit(); newMission(); spawn(); w.emit('mission', { def }); if (def.free) { ui.close(); mission.i = 0; ui.goal(null); ctl.capture(); sound.start(); return ui.say('Walk around and look. The button with the name of the place shows its sources.'); } ui.intro(def, watch => { ui.close(); mission.go(0); if (watch === true) auto.start(); else ctl.capture(); sound.start(); sound.prepare('en', def.steps.filter(s => s.talk).map(s => s.talk.who)); }); }
// The step counts as done, without points and without waiting. Whoever skips stands ready at the next thing to do, and walks only where walking is the step.
function skip(watched) {
  if (games.on && games.inside && mission?.step?.type === 'game') { if (ui.modal) ui.close(); games.stop(); mission.busy = false; } // a step that is a game
  if (perf) { if (perf.rush != null) { perf.spilt = perf.rush; perf.rush = null; ui.beat(null); } perf.t = perf.len; return; } const s = mission?.step; if (!s || mission.busy || ui.modal || acting || pose || goral.on || games.on || def.free || help.open) return;
  history.still = take(); mission.skip(watched === true); const n = mission.step, here = n?.type === 'do' ? n : s, q = plan.spots[here.at]; if (!n || !q) return; const y = q.y ?? phys.floor(q.x, q.z, 1e5) ?? me.y; Object.assign(me, { x: q.x, z: q.z, y, eyeY: y, v: 0, up: 0, vy: 0 }); trail = []; const a = plan.aims[here.aim]; if (a) me.face = ctl.yaw = Math.atan2(me.x - a.x, me.z - a.z); sound.fx('swish');
}
// ---- going back in time, and going on after the page was closed. Both rest on the whole situation as plain data.
const n3 = v => +v.toFixed(3), place3 = g => [...g.position.toArray(), g.rotation.x, g.rotation.y, g.rotation.z].map(n3), stand = (g, p) => { g.position.set(p[0], p[1], p[2]); g.rotation.set(p[3], p[4], p[5]); };
const take = () => structuredClone({ m: mission.save(), me: [me.x, me.y, me.z, me.face].map(n3), yaw: n3(ctl.yaw), pitch: n3(ctl.pitch), sheepAt, sheep: place3(sheep), carry, offered, pass: [...pass], owner: owner && { p: place3(owner.g), path: owner.path, pose: owner.pose, lean: !!owner.then }, lamps: lamps.map(l => l.visible), acts: acts.save(), full: acts.full || 0, fire: fire.goal || 0, hour, wear: body.userData.kind, helpers: w.helpers.map(h => ({ id: h.id, p: place3(h.g), on: h.g.visible })), sys: w.saveSystems() });
function put(d) {
  soon = []; auto.stop(); const m = mission; people.stop?.(); perf = act = pose = null; acting = 0; pal = null; ui.beat(null); document.body.classList.remove('hurt', 'scene'); w.begin(def); pass.clear(); wentIn = false; if (owner) { owner.then = null; owner.path = []; owner.pose = null; }
  acts.load(d.acts); acts.full = d.full || 0; const ok = m.load(d.m); Object.assign(me, { x: d.me[0], y: d.me[1], z: d.me[2], face: d.me[3], eyeY: d.me[1], v: 0, up: 0, vy: 0, sore: 0, low: 0 }); ctl.yaw = d.yaw; ctl.pitch = d.pitch; trail = []; d.pass.forEach(q => pass.add(q)); carry = d.carry; offered = d.offered; sheepAt = d.sheepAt; placeLamb(); if (sheepAt !== 'lying') stand(sheep, d.sheep);
  if (owner && d.owner) { stand(owner.g, d.owner.p); if (d.owner.lean) fx.run('ownerLeans'); else Object.assign(owner, { path: d.owner.path, pose: d.owner.pose }); } lamps.forEach((l, i) => { l.visible = d.lamps[i] ?? true; }); fire.goal = d.fire; w.hour = d.hour; if (d.wear && d.wear !== body.userData.kind) wearing(d.wear); for (const h of d.helpers) { const q = w.helper(h.id); if (q) { stand(q.g, h.p); q.face(h.p[4] * 180 / Math.PI); q.g.visible = h.on; } } w.loadSystems(d.sys); ui.score(m); dress(); return ok;
}
// Watching it done. What must happen a moment later in the world waits in `soon`, so that it keeps pace.
let soon = []; const later = (s, fn) => soon.push([t + s, fn]), hasty = () => auto.on && auto.speed > 2; // too fast to listen to
const faster = d => { auto.speed = FAST[Math.max(0, Math.min(FAST.length - 1, FAST.indexOf(auto.speed) + d))]; picked.watch = auto.speed; save.setPrefs(picked); if (hasty()) sound.hush?.(); ui.watching(auto); }, watchIt = () => { if (auto.on) return auto.stop(); if (mode === 'play' && mission?.step && !def.free && !games.on && !goral.on && !help.open) auto.start(); };
addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) watchIt(); });
const thoughts = new Thoughts(ui, { easy, allowed: assur, think: text => fx.think(text) });
const auto = new Auto({ me, ctl, ui, thoughts, mission: () => mission, perf: () => perf, door: () => doorNear(), push: d => push(d), pass: () => skip(true), changed(on) { if (on) auto.speed = FAST.includes(picked.watch) ? picked.watch : 2; ui.watching(auto); if (on) document.exitPointerLock?.(); } });
const history = new History({ take, now: () => history.still && mission.step ? history.still : take(), ready: () => liveNow && !!mission && mission.i >= 0 && !mission.busy && !me.up && !perf && !act && !!mission.step, put(d) {
  w.emit('rewind'); ui.close(); mode = 'play'; document.body.dataset.mode = 'play'; acting = 1; document.body.classList.add('hush', 'back'); sound.fx('swish'); setTimeout(() => { put(d); document.body.classList.remove('hush', 'back'); if (mission.step) { ctl.capture(); ui.say('You are back to just before it.'); } }, 800); } });
w.on('step', e => (e.of || e.got) && history.add({ points: e.got, text: e.step.title, step: e.step.id, hidden: e.hidden, skipped: e.skipped, watched: e.watched, total: mission.score })); w.on('score', e => history.add({ ...e, step: e.step || mission.step?.id })); w.on('settled', () => history.open()); w.on('end', () => save.setRunning(null));
const lastWrong = () => { if (!mission || games.on) return -1; const i = mission.mistake(); return history.mistake(i >= 0 ? def.steps[i]?.id : null); };
function rewind() { const i = lastWrong(); if (i >= 0) history.go(i); }
function points() { if (!mission || games.on || goral.on || perf || acting) return; const over = !mission.step && !def.free; if (ui.modal && !over) return; ui.timeline(history, mission.score, i => { if (!history.go(i) && over) ui.finish(mission); }, () => { if (over) ui.finish(mission); }); }
// The mission is written down every two seconds and when the page is left, and offered as "Continue" next time.
let wrote = 0; function keepPlace(now) {
  if (!mission || !(mission.i >= 0) || !def.from || goral.on || games.on || (!mission.step && !def.free) || !history.still || (!now && t - wrote < 2)) return; wrote = t;
  save.setRunning({ name: def.title, at: def.free ? 0 : mission.i + 1, of: def.steps.length, building: choice.building.id, role: choice.role.id, day: choice.day.id, from: def.from, adventure: day.adventure, task: day.task && { id: day.task.id, job: day.task.job }, state: history.at === history.list.length || history.still ? history.still : take(), history: history.save() });
}
addEventListener('pagehide', () => keepPlace(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) keepPlace(true); });
function resume(d) {
  if (!d?.from || !d.state) return false; const get = (l, id) => l.find(o => o.id === id && o.ready), b = get(BUILDINGS, d.building), r = get(ROLES, d.role), q = get(DAYS, d.day), was = { ...choice }; if (!b || !r || !q) return false;
  try { Object.assign(choice, { building: b, role: r, day: q }); usePicked(); const f = d.from; def = f.id === 'walk' ? walk(choice) : make(f.id, f.seed, f.opts); if (!def) throw Error('no such mission'); if (f.seed != null) seed = f.seed; fit(); newMission(); spawn(); if (!put(d.state)) throw Error('the step is gone'); history.load(d.history); history.still = d.state; day.adventure = !!d.adventure; day.task = d.task || null; return true; }
  catch (e) { console.warn('The saved place could not be opened:', e.message); save.setRunning(null); Object.assign(choice, was); usePicked(); drawMission(); mission = null; build(); newMission(); spawn(); return false; }
}
addEventListener('keydown', e => { if (e.code === 'KeyN' && !e.repeat && !e.ctrlKey && !e.metaKey && mode === 'play' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) skip(); });
addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey && mode === 'play' && !help.open && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) points(); });
addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && mode === 'play' && !help.open && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) leave(); });
addEventListener('keydown', e => { if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || mode !== 'play' || help.open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const b = document.querySelector('#sheet:not([hidden]) [data-r]'); if (b) b.click(); else if (!ui.modal && !acting) rewind(); });
// The task that was left for another one. If one is running now, the two change places.
function goBack() { const d = save.aside(); if (!d) return; save.setAside(null); rest(); if (resume(d)) { home(); start(); } else home(); }
function quit() { rest(); home(); }
// The Main menu button, which is always there. A mission waits where it is, so that Continue goes on with it.
function leave() { const m = mission; tour = null; keepPlace(true); if (goral.on || games.on || !m || m.i < 0 || !m.step && !def.free || !history.still) return quit(); ui.close(); people.stop?.(); perf = act = pose = null; acting = 0; if (m.busy && history.still) put(structuredClone(history.still)); ui.beat(null); document.body.classList.remove('scene', 'hurt', 'hush'); home(); }
function restart() { if (games.on) return games.play(games.now); if (day.adventure) { rest(); return day.hub(); } const f = mission?.i >= 0 && def.from; if (!f) return day.pick(); day.on.play(f.id === 'walk' ? walk(choice) : make(f.id, seed = Math.random() * 1e6 | 0, f.opts), true); }
function openPrefs() { const from = mode; playing = from === 'play'; tour = { at: mode === 'home' ? homeCam(0) : null };
  ui.prefs(prefs, (q, o) => { const same = prefs[q.id] === o; prefs[q.id] = o; picked[q.id] = o; save.setPrefs(picked); if (!same) build(); tour = { view: q.view }; }, () => { tour = null; mode = from; from === 'home' ? home() : ui.close(); },
    () => { picked = {}; save.setPrefs(picked); Object.assign(prefs, defaults()); build(); const keep = mode; mode = from; openPrefs(); mode = keep; }, defaults());
}
// ---- the open world: what is assur, and what follows from it
function assur() { return picked.assur !== 'block'; }
function pace() { const old = { 1.25: 1, 1.5: 1.25, 2: 1.5 }[picked.speed]; return SPEEDS.includes(picked.pace) ? picked.pace : old || (picked.speed === .75 ? .75 : 1); } // how fast the player likes to go
function rogues() { return picked.rogues || 'all'; } // which troublemakers the Games list shows
function easy() { return picked.recall !== 'hide'; }
const high = () => me.y > (plan.levels.sovev ?? 1e9), close = (list, r) => list.find(f => f.visible && Math.hypot(f.position.x - me.x, f.position.z - me.z) < r && Math.abs(f.position.y - me.y) < 3);
const deeds = new Deeds(ui, { law: () => w.law, event: (n, d) => w.emit(n, d), crossings: () => plan.crossings, answer: t => answer(t), role: () => choice.role.id, can: n => ({ lamb: () => !owner && sheep.visible && Math.hypot(sheep.position.x - me.x, sheep.position.z - me.z) < 9, offered: () => offered && (def.type || 'olah') === 'olah', person: () => !!close(crowd.all, 5), kohen: () => !!close(crowd.all.filter(q => q.userData.kind === 'kohen'), 7), seals: () => ['seals', 'achiyah'].some(k => plan.spots[k] && Math.hypot(plan.spots[k].x - me.x, plan.spots[k].z - me.z) < 7) })[n](),
  score: (p, act) => mission.fine(p, act), newLamb: () => { mission.rewind('lamb'); sheepAt = 'follow'; sheep.position.set(me.x + 2, me.y, me.z + 2); placeLamb(); trail = []; dress(); },
  moment() {}, witnesses: on => eidim.forEach((p, i) => { p.visible = on; if (!on) return; const a = ctl.yaw + (i ? -.42 : .42), x = me.x - Math.sin(a) * 4.6, z = me.z - Math.cos(a) * 4.6; p.position.set(x, phys.floor(x, z, me.y + 1) ?? me.y, z); p.rotation.y = Math.atan2(z - me.z, me.x - x); p.userData.near(0); move(p, 0, 0, 'reach', .45); }),
  act: (anim, hidden, then) => { acting = 1; pose = anim || null; if (hidden) document.body.classList.add('hush'); setTimeout(() => { pose = null; acting = 0; document.body.classList.remove('hush'); then(); }, hidden ? 1100 : 900); },
  outside: then => { document.body.classList.add('hush'); setTimeout(() => { const at = sheepAt, s = plan.spots[def.start || 'start'], y = phys.floor(s.x, s.z, 1e5) ?? 0; Object.assign(me, { x: s.x, z: s.z, y, eyeY: y, face: s.yaw, v: 0 }); ctl.yaw = s.yaw; trail = []; pass.clear(); if (at === 'follow') sheep.position.set(s.x + 2, 0, s.z + 2); if (mission.step) mission.leg = 0; document.body.classList.remove('hush'); then(); }, 900); } });
function openMore() { if (mode === 'play' && !ui.modal && !acting && mission && !games.on) deeds.menu(phys.zone(me.x, me.z)?.id, high()); }
// ---- the people around him
const inAzarah = () => plan.holy.includes(phys.zone(me.x, me.z)?.id), someone = r => close(crowd.all, r);
// A line waits until the player has finished saying his own.
let turn = 0, mine = Promise.resolve();
function speak(who, text, o) { if (hasty()) return Promise.resolve(); const n = ++turn; return mine.then(() => n === turn && sound.say({ who, text, lang: 'en', ...o })); }
function answer(text) { turn++; mine = Promise.race([Promise.resolve(sound.say({ who: 'me', text, lang: 'en' })).catch(() => {}), new Promise(r => setTimeout(r, 6000))]); return mine; }
const people = new People(ui, { speak, answer, forgive: p => crowd.forgive(p), zone: () => phys.zone(me.x, me.z)?.id, allowed: assur, quietly: inAzarah, wrong: r => deeds.follow(r, { verb: r.act }, null, () => {}), hit: id => deeds.attempt(id, DEEDS.find(d => d.rule === id), () => {}),
  bonus(id, n, text) { if (!mission || mission.kind?.has(id)) return; (mission.kind ||= new Set()).add(id); mission.fine(n, text); sound.chime(); }, scene(show, pal, then) { const p = pal.position; fx.perform({ show, aim: { x: p.x, y: p.y + 2.5, z: p.z }, pal }, then); } });
let pal = null, palT = 0, bark = null, barkAt = 12, said = 0; const talkTo = p => { pal = p; palT = 1; apart(p, 2.4); people.menu(p); };
// Nobody stands inside anybody else. The player gives way, and next to a wall the other one does.
function apart(p, room) { const q = p.position; let dx = me.x - q.x, dz = me.z - q.z, l = Math.hypot(dx, dz); if (l >= room || Math.abs(q.y - me.y) > 2) return; if (l < .05) { dx = Math.sin(me.face); dz = Math.cos(me.face); l = 1; } const x = q.x + dx / l * room, z = q.z + dz / l * room; if (!phys.hit(x, z, me.y) && phys.floor(x, z, me.y) != null) { me.x = x; me.z = z; } else if (room > 2) { q.x = me.x - dx / l * room; q.z = me.z - dz / l * room; phys.push(q, .5); } }
// Somebody the player walked into says so, in words above the screen and aloud.
function bumped(p, line) { bark = { p, t: 4.5 }; ui.bubble(line.text); people.speak(p, people.who(p).name, line.text); }
// Now and then somebody nearby says something. Not in the Azarah, and not while the player is busy.
function chatter(dt, live) {
  if (pal) { const x = me.x - pal.position.x, z = me.z - pal.position.z, r = Math.atan2(-z, x) - pal.rotation.y; pal.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 7); pal.userData.near(0); if (ui.modal || perf) palT = 1.5; else if ((palT -= dt) < 0 || (pal === owner?.g)) pal = null; }
  if (bark && (!live && !bark.stay || (bark.t -= dt) < 0 || Math.hypot(bark.p.position.x - me.x, bark.p.position.z - me.z) > 24)) { bark = null; ui.bubble(null); barkAt = 14 + Math.random() * 14; }
  if (!bark && live && !inAzarah() && (barkAt -= dt) < 0) { const p = crowd.all.filter(q => q.userData.kind === 'man' && Math.hypot(q.position.x - me.x, q.position.z - me.z) < 15 && v.copy(q.position).project(cam).z < 1 && Math.abs(v.x) < .8)[0]; barkAt = 2; if (p) { const l = p.userData.mourner ? { text: people.mourning } : people.next(people.lines(p)); if (l) { bark = { p, t: 6 }; ui.bubble(l.text); } } }
}
tongue(picked.lang); if (picked.sound) sound.mix(picked.sound);
// How much the narrator says: everything, only what follows from an action, or nothing.
function tells(v) { if (v) { picked.tells = v; save.setPrefs(picked); } const n = picked.tells || (picked.sound?.narrator === 0 ? 'off' : 'all'); sound.tells = n === 'all' ? 'all' : 'results'; sound.mix({ narrator: n === 'off' ? 0 : 1 }); return n; } tells();
// The players. Another player, or news from another device, brings other preferences and progress.
const QUIET = { voices: 1, effects: 1, world: 1, music: .5 }, family = new Family(ui, { home: () => home(), idle: () => mode === 'home', changed() { const was = JSON.stringify(prefs); picked = save.prefs(); who(); usePicked(); day.a = save.adventure() || NEW(); sound.mix({ ...QUIET, ...picked.sound }); tells(); mission = null; if (JSON.stringify(prefs) !== was) build(); if (!resume(save.running())) { drawMission(); fit(); newMission(); spawn(); } } });
// Every building is seen from the same side and the same distance, measured from the front of its Heichal, so that flipping between them compares them.
const homeCam = q => { const f = plan.front; if (f) { const a = .36 + Math.sin(q * .05) * .1; return { pos: [f.x + Math.cos(a) * 180, f.y + 84 + Math.sin(q * .04) * 3, f.z + Math.sin(a) * 180], look: [f.x - 4, f.y + 34, f.z] }; } const h = plan.home; return typeof h === 'function' ? h(q) : h || { pos: [plan.spots.start.x, 60, plan.spots.start.z + 60], look: [plan.spots.start.x, 5, plan.spots.start.z] }; };

const v = new THREE.Vector3(), look = new THREE.Vector3();
function step(dt) {
  t += dt; if (soon.length) { const now = soon.filter(q => q[0] <= t); if (now.length) { soon = soon.filter(q => q[0] > t); for (const q of now) q[1](); } } const wasX = me.x, wasZ = me.z, live = mode === 'play' && !ui.modal && !help.open && !acting && !goral.on && !(games.on && !games.free); liveNow = live && !games.on; if (!help.open) w.tick(dt, t); if (liveNow) { history.tick(dt); keepPlace(); } ui.more(live && assur() && other);
  if (live) {
    if (toward != null) { const q = Math.atan2(Math.sin(toward - ctl.yaw), Math.cos(toward - ctl.yaw)); ctl.yaw += q * Math.min(1, dt * 3); me.face += Math.atan2(Math.sin(toward - me.face), Math.cos(toward - me.face)) * Math.min(1, dt * 5); if (Math.abs(q) < .03 || me.v > 1) toward = null; }
    const zoneNow = phys.zone(me.x, me.z)?.id; if (pass.size) { if (!may(zoneNow)) wentIn = true; else if (wentIn) { pass.clear(); wentIn = false; } }
    const c = pose ? { f: 0, s: 0 } : auto.on ? auto.read() : ctl.read(dt), back = mission?.step?.type === 'backout', want = Math.hypot(c.f, c.s) * (c.run && me.low < .3 ? 33 : 17) * (auto.on ? 1 : pace()) * (1 - .45 * me.low) * (me.sore > 0 ? .4 : 1) * (me.up ? .6 : 1); if (me.sore > 0) me.sore -= dt; me.v += (want - me.v) * Math.min(1, dt * 9); if (want === 0 && me.v < .3) me.v = 0;
    const sn = Math.sin(ctl.yaw), cs = Math.cos(ctl.yaw), l = Math.hypot(c.f, c.s); if (l > 0) { me.dx = (-sn * c.f + cs * c.s) / l; me.dz = (-cs * c.f - sn * c.s) / l; }
    const goal = back || eyes() || !me.v ? (back || eyes() ? ctl.yaw : me.face) : Math.atan2(-me.dx, -me.dz), turn = Math.atan2(Math.sin(goal - me.face), Math.cos(goal - me.face)); me.face += turn * Math.min(1, dt * 11);
    if (me.v) { const d = me.v * dt, n = Math.max(1, Math.ceil(d / .4)); for (let i = 0; i < n; i++) { go(me.x + me.dx * d / n, me.z); go(me.x, me.z + me.dz * d / n); } const keep = { x: me.x, z: me.z }; phys.clear(me); if (phys.hit(me.x, me.z, me.y) || phys.floor(me.x, me.z, me.y) == null) Object.assign(me, keep); }
    if (ctl.jump && !me.up && !pose) { { me.vy = 9.8; me.up = .001; ctl.low = false; sound.fx('cloth'); } } ctl.jump = false;
    const g = phys.stand(me.x, me.z, me.y + me.up); if (g != null) { const drop = me.y - g; if (drop > 1.3) { me.up += drop; me.eyeY -= drop; } me.y = g; } me.eyeY += (me.y - me.eyeY) * Math.min(1, dt * 14);
    const d = Math.hypot(me.x - wasX, me.z - wasZ); me.speed = d / dt; mission?.tick(me, me.face, dt, d > 1e-4 && { d, x: me.x - wasX }, ctl.press);
    if (d > 1e-3) { trail.push([me.x, me.y, me.z]); if (trail.length > 400) trail.shift(); }
    ui.zone(phys.zone(me.x, me.z)); if (zoneNow !== lastZone) { lastZone = zoneNow; w.emit('zone', { id: zoneNow }); }
  }
  if (me.up && !help.open) { me.vy -= 30 * dt; me.up = Math.max(0, me.up + me.vy * dt); if (!me.up) { const h = me.vy * me.vy / 60; me.vy = 0; sound.fx('thud', { vol: Math.min(1, .4 + h * .12) }); landed(h); } } if (!live) ctl.jump = false;
  me.low += ((live && ctl.low ? 1 : 0) - me.low) * Math.min(1, dt * 10); if (perf || mode !== 'play') ctl.low = false; const cb = document.getElementById('crouch'); if (cb.ariaPressed !== String(ctl.low)) cb.ariaPressed = String(ctl.low);
  if ((airAt -= dt) < 0) { airAt = .8; buttons(T); other = !!mission && live && !games.on && deeds.here(phys.zone(me.x, me.z)?.id, high()).length > 0; sound.place(mode === 'play' ? plan.air[phys.zone(me.x, me.z)?.id] || plan.air.har || {} : {}); }
  if (perf && !help.open) { // a scene plays by itself, and another press of the key hurries it along
    const p = perf, down = ctl.keys.has('KeyE') || ctl.keys.has('Space') || ctl.btn; if (!down) p.held = false; else if (!p.held) { if (p.rush != null) { p.spilt = p.rush; p.rush = null; ui.beat(null); p.held = true; ui.prompt(null); sound.fx('swish'); } else p.fast = true; }
    if (p.rush != null && !ui.modal) { p.rush += dt; const say = p.rush > 4.2 ? 'It is slowing down. Hurry!' : p.rush > 1.6 ? 'It is spilling on the floor!' : 'Catch it now!'; if (p.cry !== say) { p.cry = say; ui.beat(null); ui.beat(say, true); sound.fx('tick'); } if (p.rush > RUSH) { const f = p.fail; perf = act = pose = null; acting = 0; ui.beat(null); ui.prompt(null); document.body.classList.remove('scene'); f?.(); return; } } else if (p.rush == null) p.t += dt * (p.fast ? 3 : 1); const k = Math.min(1, p.t / p.len); actK = k; act = p.s; pose = p.z?.pose ? p.z.pose(k, acts) || 'none' : p.s.anim || 'none';
    if (p.z) { if (!p.on) { p.on = 1; document.body.classList.add('scene'); acts.stage(ctx()); p.pal = p.s.pal || partner(); p.y = me.eyeY; } const c = ctx(p.pal), was = [me.x, me.z]; acts.frame(c); const r = p.z.root?.(acts, c, k); if (r) { if (!phys.hit(r.x, r.z, me.y, .3)) { me.x = r.x; me.z = r.z; } if (r.face != null) { const q = r.face - me.face; me.face += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 8); } me.y = phys.floor(me.x, me.z, me.y) ?? me.y; me.eyeY += (me.y - me.eyeY) * Math.min(1, dt * 14); me.speed = Math.hypot(me.x - was[0], me.z - was[1]) / dt; } else me.speed = 0; for (const b of p.z.beats || []) if (k >= b[0] && !(p.said ||= new Set()).has(b[1])) { p.said.add(b[1]); ui.beat(b[1]); sound.fx?.('tick'); } for (const [at, n] of CUES[p.s.show] || []) if (k >= at && !(p.heard ||= new Set()).has(at)) { p.heard.add(at); sound.fx(n); } }
    if (k >= 1) { perf = act = pose = null; acting = 0; me.speed = 0; ui.beat(null); document.body.classList.remove('scene'); p.then(p.spilt || 0); } }
  const aim = act ? act.aim && (act.aim.x != null ? act.aim : plan.aims[act.aim]) : null; if (aim && pose && !perf?.z?.root) { const w = Math.atan2(me.x - aim.x, me.z - aim.z), to = (a, r) => Math.atan2(Math.sin(w - a), Math.cos(w - a)) * Math.min(1, dt * r); me.face += to(me.face, 9); ctl.yaw += to(ctl.yaw, 2.5); if (aim.from && !perf?.z?.root) { const l = Math.hypot(me.x - aim.x, me.z - aim.z) || 1, q = Math.min(1, dt * 5) * (1 - aim.from / l), x = me.x - (me.x - aim.x) * q, z = me.z - (me.z - aim.z) * q; if (!phys.hit(x, z, me.y)) { me.x = x; me.z = z; } } zoomTo = aim.close || 6.6; } // he turns to what he is doing
  const ready = live && mission?.ready(me), door = live && !ready ? doorNear() : null, task = live && games.on ? games.action : null, them = live && !ready && !door && mission && !games.on ? someone(4.2) : null; ui.prompt(perf?.rush != null ? { verb: 'Catch it!' } : task || (ready ? mission.step : door ? { verb: 'Push the door open' } : them ? { verb: 'Talk' } : null)); if ((task || door || them) && ctl.press) { if (!pushed) task ? task.fn() : door ? push(door) : talkTo(them); pushed = true; } else pushed = ctl.press; chatter(dt, live);
  for (const d of meshes.userData.doors) if (d.k !== d.goal) { d.k += (d.goal - d.k) * Math.min(1, dt * (d.shut ? 9 : 1.7)); if (Math.abs(d.goal - d.k) < .002) d.k = d.goal; for (const q of d.leaves) q.rotation.y = q.userData.e * d.way * (d.axis === 'z' ? 1 : 1) * d.k * 1.45; if (d.shut && d.k > .012) d.goal = 0; }
  { // the player's body: stride, arms, and bending for each action
    const u = body.userData, driven = games.on && !games.free, k = driven ? games.gait || 0 : Math.min(1, me.speed / 8) * (live || perf?.z?.root ? 1 : 0), was = Math.sin(u.walk); u.walk += (driven ? k * 11 : Math.min(me.speed, 29)) * dt * .72 / scale; const w = Math.sin(u.walk); if (k > .3 && was * w < 0 && !me.up) sound.step(u.kit?.shoes[0].visible ? 'shoe' : 'step');
    { const real = pose && pose !== 'none', other = real && u.last && u.last !== pose && poseAmt > .12; poseAmt += ((real && !other ? 1 : 0) - poseAmt) * Math.min(1, dt * (other ? 11 : 5)); if (real && !other) u.last = pose; actAmt += ((act ? 1 : 0) - actAmt) * Math.min(1, dt * 7); } const down = u.lie = games.held?.[0] === 'bow' ? (u.lie || 0) + (games.held[1] - (u.lie || 0)) * Math.min(1, dt * 7) : u.last === 'bow' ? poseAmt : games.on ? (u.lie || 0) * Math.max(0, 1 - dt * 7) : 0, flat = down * down * (3 - 2 * down); u.tilt.rotation.z = -1.5 * flat; u.tilt.position.set(-1.1 * flat, .32 * flat, 0); // full prostration, with arms and legs stretched out
    stride += (k - stride) * Math.min(1, dt * 8); const you = goral.on && !goral.lead && goral.folk[0], held = false; if (goral.on) stride = 0; u.low = me.low; u.air = Math.min(1, me.up * 1.6); u.sit += ((document.body.classList.contains('hurt') ? 1 : 0) - (u.sit ||= 0)) * Math.min(1, dt * 9); move(body, stride, calm ? 0 : t, you ? 'point' : games.held ? games.held[0] : held ? 'reach' : u.last, you ? you.k || 0 : games.held ? games.held[1] : held ? .7 : poseAmt); // `last` keeps the pose while the player straightens up again
    const bob = perf?.z?.bob?.(acts, actK); body.position.set(me.x, me.eyeY + me.up + (bob?.y || 0) * scale, me.z); body.rotation.y = me.face + Math.PI / 2; u.tilt.rotation.x = (bob?.roll || 0) + (t - edge.at < .2 && !me.up ? Math.sin((t - edge.from) * 17) * .16 : 0); const here = ctx(perf?.pal); acts.limbs(here, actAmt);
    acts.tick(help.open ? 0 : dt, here);
  }
  crowd.tick(dt, t, { me, cam, plan, phys, calm, pal, quality: post.quality, live, busy: !!perf || (games.on && !games.free) });
  guide.update(t, me, ctl.yaw, me.face, mode === 'play' && games.on ? games.way(me, nav) : mode === 'play' && mission?.step ? mission.route(me) : [], phys, calm); guide.group.visible &&= live && !pose; // the arrows step aside while he is doing something
  if (sheepAt === 'follow' && trail.length && !perf?.z?.herd) { let i = trail.length - 1, d = 0; while (i > 0 && d < 4.2) { d += Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][2] - trail[i - 1][2]); i--; } const q = trail[i], u = sheep.userData, s = sheep.position, ex = q[0] - s.x, ez = q[2] - s.z, e = Math.hypot(ex, ez); s.lerp(v.set(q[0], phys.floor(q[0], q[2], q[1]) ?? q[1], q[2]), Math.min(1, dt * 7)); phys.push(s, .75); if (e > .1) { const w = Math.atan2(-ez, ex); let r = w - sheep.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); sheep.rotation.y += r * Math.min(1, dt * 8); u.walk += dt * Math.min(13, 5 + e * 4); } u.k += ((e > .1 ? 1 : 0) - u.k) * Math.min(1, dt * 7); }
  if (act?.anim === 'lean' && ['lean', 'viduy'].includes(act.show) && sheepAt === 'north') { const q = 1 - Math.exp(-dt * 5); sheep.position.x += (me.x - .5 * scale - sheep.position.x) * q; sheep.position.z += (me.z - sheep.position.z) * q; } // it stands close, so his hands reach its head
  if (owner) lead(dt);
  if (sheep.visible) { if (sheepAt === 'north') sheep.userData.k = 0; if (sheepAt === 'lying') { still(sheep); if (Math.hypot(sheep.position.x - me.x, sheep.position.z - me.z) > 22) { sheepAt = 'away'; placeLamb(); } } else trot(sheep, sheep.userData.k, calm ? 0 : t); }
  if (perf?.z) { const c = ctx(perf.pal); if (perf.z.drive) { acts.frame(c); perf.z.drive(acts, c, actK); trot(sheep, sheep.userData.k, t); } acts.others(c); }
  drain?.look(...(perf?.z?.drain?.(actK) || [0, '#000', 0]));
  thoughts.tick(mission, me, !help.open && !games.on && !goral.on && !ui.modal && (live || perf?.rush != null));
  if (!help.open) goral.tick(dt, t, calm); games.tick(dt, t); indoors(dt); fire.boost += ((fire.goal || 0) - fire.boost) * dt * .5; fire.update(t); sky.mat.uniforms.t.value = calm ? 0 : t;
}
// Doors. A push opens both leaves away from the player, and one that stays shut says why.
const RUSH = 6.5;  let airAt = 0, pushed = false, lastZone, buttons = () => {}; const doorNear = () => meshes.userData.doors.find(d => { const a = d.axis === 'z' ? me.x - d.x : me.z - d.z, b = d.axis === 'z' ? me.z - d.z : me.x - d.x; return !d.goal && d.k < .01 && Math.abs(a) < 4 && Math.abs(b) < d.w / 2 && Math.abs(me.y - d.y) < 2; });
function push(d) {
  const side = Math.sign(d.axis === 'z' ? me.x - d.x : me.z - d.z) || 1, aim = d.axis === 'z' ? { x: d.x, y: d.y + 2.2, z: me.z } : { x: me.x, y: d.y + 2.2, z: d.z }; d.way = d.axis === 'z' ? side : -side;
  fx.perform({ show: d.shut ? 'doorshut' : 'door', aim, swing() { d.goal = d.shut ? .015 : 1; sound.fx('tap'); if (!d.shut) { d.bar.y0 = d.bar.y1 = -99; nav = new Nav(phys, plan, plan.zones.filter(z => z.id !== 'out' && !may(z.id))); if (mission) { mission.nav = nav; mission.way = null; } } } }, () => ui.say(d.say, d.src));
}
// What a scene needs to know about this moment.
function ctx(pal) { const aim = act?.aim ? (act.aim.x != null ? act.aim : plan.aims[act.aim]) : null; return { name: act && pose ? act.show : null, id: act?.id || act?.key, kind: act?.kind, k: actK, rush: perf?.rush ?? null, carry, body, me, aim, floor: me.eyeY, scale, beast: sheep, partner: pal, drain: plan.drain, spot: perf && mission?.step?.show === act?.show ? plan.spots[mission.step.at] : null, swing: act?.swing, flare(kind) { fire.boost += .9; if (kind) fire.burn(kind); }, light(q) { const f = lamps.find(l => Math.abs(l.position.z - q.z) < .1); if (f) f.visible = true; } }; }
let lastBlock = 0;
// How a jump ends depends on how far he fell, in amos. The top of the Mizbeach is close to nine above the floor, and the sovev about three below the top.
function landed(h) {
  if (h < 2.2) return; me.low = 1; if (h < 3.6) return; me.speed = me.v = 0;
  if (h < 6.4) { me.sore = 8; return ui.say(h > 4.2 ? 'Ouch. That was about two meters. You can walk, but not proudly.' : 'Ouch. Next time, take the ramp.'); }
  const at = plan.spots.fireSide, kohen = choice.role.id === 'kohen'; mission?.fine(-20, 'Fell from too high and broke a leg'); document.body.classList.add('hurt'); acting = 1; ui.beat('Ow.', true); ui.note(null);
  setTimeout(() => { acting = 0; ui.beat(null); if (mode === 'play') ui.outcome({ title: 'You broke your leg', points: -20, lines: [`You fell about ${Math.round(h * .48)} meters.`, ...(kohen ? ['A broken leg that can be seen when he walks is a mum. As long as you have it, you may not do any avodah, and you may not come near the Mizbeach.'] : []), 'In real life this would take many weeks. Here it heals right away, and you are back by the ramp.', 'Your mother would like a word with you.'], src: kohen ? [['Rambam, Bias Hamikdash 7:9', 'https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.7.9'], ['Rambam, Bias Hamikdash 6:1-2', 'https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.6.1-2']] : [] }, () => { document.body.classList.remove('hurt'); document.body.classList.add('hush'); setTimeout(() => { if (at && inAzarah()) { const s = plan.spots.rampFoot || at, y = phys.floor(s.x, s.z, 1e5); Object.assign(me, { x: s.x, z: s.z, y, eyeY: y }); trail = []; } document.body.classList.remove('hush'); }, 900); }); }, 1500);
}
// At the edge of a drop he sways for a moment. Whoever keeps pushing straight at it goes over; walking along it is safe.
const edge = { from: -9, at: -9, told: false };
function teeter(into) {
  if (Math.abs(into) < .5) return false; if (t - edge.at > .25) { edge.from = t; sound.fx('cloth'); if (!edge.told) { edge.told = true; ui.say('Careful, you are at the edge. Take one more step and you fall.'); } } edge.at = t;
  if (t - edge.from < .55) return false; edge.at = -9; me.up = .001; me.vy = 0; ctl.low = false; return true;
}
function go(x, z) {
  const h = me.y + me.up, e = me.up ? .1 : 1.15, r = plan.corners.length && Math.abs(h - plan.corners.at(-1)[2]) < .8 ? .3 : .8; if (phys.hit(x, z, h, r, e) && !(phys.hit(me.x, me.z, h, r, e) && phys.depth(x, z, h, r, e) <= phys.depth(me.x, me.z, h, r, e))) return; /* the sovev is only one amah wide */ if (phys.stand(x, z, h) == null) return;
  const q = phys.zone(x, z), at = phys.zone(me.x, me.z), open = !q || may(q.id) || q.id === 'out' || mission?.flags.has(q.needs) || (at?.id === q.id && q.needs !== 'never') || (!!at && !may(at.id) && !!deeds.crossing(q.id) && deeds.crossing(at.id) === deeds.crossing(q.id) && !!mission?.step?.revoke);
  if (!open && pass.has(deeds.crossing(q.id))) { /* the player chose to go in */ } else if (!open) { if (assur() && deeds.crossing(q.id)) { if (t - lastBlock > 1) { lastBlock = t; deeds.cross(q.id, () => pass.add(deeds.crossing(q.id))); } } else if (t - lastBlock > 5) { lastBlock = t; ui.say(q.say, q.saySrc); } return; }
  if (def.steps[0]?.id === 'staff' && q?.id === 'har' && phys.zone(me.x, me.z)?.id === 'out' && mission?.i >= 0 && mission.i < 4) { const left = [['staff', 'your staff'], ['shoes', 'your shoes on'], ['money', 'your money pouch'], ['feet', 'dust on your feet']].slice(mission.i).map(e => e[1]); if (t - lastBlock > 2) { lastBlock = t; if (assur()) deeds.handsFull(left.join(', '), () => deeds.on.outside(() => {})); else ui.say(`You still have ${left.join(', ')}. Leave them at the bench first.`, 'respect'); } return; }
  const f = phys.stand(x, z, h), drop = me.y - f; if (drop > 2.7 && !me.up && !teeter(x !== me.x ? me.dx : me.dz)) return;
  if (me.up) { me.up = Math.max(.001, me.up + drop); me.eyeY -= drop; } me.x = x; me.z = z; me.y = f;
}
// The owner of the korban walks his way, with the animal beside him.
function lead(dt) {
  const o = owner, u = o.g.userData, p = o.g.position, q = o.path[0]; let go = 0; if (q) { const dx = q[0] - p.x, dz = q[1] - p.z, l = Math.hypot(dx, dz), v = Math.min(l, 6.5 * dt); go = 1; p.x += dx / (l || 1) * v; p.z += dz / (l || 1) * v; p.y = phys.floor(p.x, p.z, 1e5) ?? p.y; const r = Math.atan2(-dz, dx) - o.g.rotation.y; o.g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 7); u.walk += v / scale * 1.1; if (l < .2) { o.path.shift(); if (!o.path.length) { o.then?.(); o.then = null; if (sheepAt === 'owner') { sheepAt = 'north'; placeLamb(); } } } }
  o.k += (go - o.k) * Math.min(1, dt * 6); if (o.pose) o.last = o.pose; o.amt += ((o.pose ? 1 : 0) - o.amt) * Math.min(1, dt * 4); u.near(cam.position.distanceTo(p)); move(o.g, o.k * .8, calm ? 0 : t, o.last, o.amt);
  if (o.pose === 'lean' && sheepAt === 'north' && sheep.visible) for (const [s, d] of [['L', -1], ['R', 1]]) reachTo(o.g, s, sheep.userData.bones[2].localToWorld(new THREE.Vector3(-.03, .2, .11 * d)), o.amt);
  if (o.pose === 'lean' && sheepAt === 'north') sheep.position.x += (p.x - .5 * scale - sheep.position.x) * Math.min(1, dt * 5);
  if (sheepAt === 'owner') { const s = sheep.position, dx = p.x - s.x, dz = p.z - s.z, l = Math.hypot(dx, dz), w = sheep.userData; if (l > 3.3) { const v = Math.min(l - 3.2, 7.5 * dt); s.x += dx / l * v; s.z += dz / l * v; phys.push(s, .75); s.y = phys.floor(s.x, s.z, 1e5) ?? s.y; const r = Math.atan2(-dz, dx) - sheep.rotation.y; sheep.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 7); w.walk += dt * 10; w.k += (1 - w.k) * Math.min(1, dt * 7); } else w.k += (0 - w.k) * Math.min(1, dt * 7); }
}
// The Heichal and Lishkas HaGazis are lit from inside, and the curtains part for whoever comes near.
function indoors(dt) {
  const z = phys.zone(me.x, me.z)?.id, n = lamps.filter(l => l.visible).length, g = plan.glow.find(q => q.zone === z && (q.before == null || me.x < q.before)), near = g || (plan.glow.length ? plan.glow.at(-1) : null); inside = g || null;
  glow.visible = !!near; if (near) { glow.position.set(near.x, near.y, near.z); glow.intensity = near.power + (near.lamps ? n * near.lamps + (calm ? 0 : Math.sin(t * 9) * 5) : 0); glow.color.set(near.color); }
  for (const f of lamps) f.scale.set(1, calm ? 1 : 1 + Math.sin(t * 11 + f.position.z * 9) * .12, 1);
  for (const d of meshes.userData.drapes) { const open = mode === 'play' && Math.abs(me.x - d.x) < 11 && Math.abs(me.z - d.z) < d.w / 2 + 2 ? 1 : 0; d.k += (open - d.k) * Math.min(1, dt * 3.5); for (const h of d.half) { const s = h.userData.s, w = 1 - .78 * d.k; h.scale.z = w; h.position.z = d.z + s * (d.w / 2 - d.w / 4 * w); } }
}
// The camera of a scene. It cuts from shot to shot, and comes in closer when a wall is in the way.
const eyeFrom = new THREE.Vector3(), eyeTo = new THREE.Vector3();
function staged() {
  const s = acts.shot(ctx(perf.pal), calm); if (!s) return false; body.visible = true; const clear = (a, b) => { const n = Math.ceil(a.distanceTo(b) / .3); for (let i = 2; i <= n; i++) { v.copy(a).lerp(b, i / n); if (phys.inside(v.x, v.y, v.z, .15)) return (i - 1) / n; } return 1; };
  if (perf.shot !== s.i) { perf.shot = s.i; acts.eyeAt = null; perf.flip = !s.free && clear(s.look, s.from) < .75 && clear(s.look, s.other) > clear(s.look, s.from); } const p = perf.flip ? s.other : s.from, q = s.free ? 1 : clear(s.look, p); eyeFrom.copy(s.look).lerp(p, Math.max(.35, q)); const mix = s.i || calm ? 1 : Math.min(1, (perf.t + (perf.rush ?? perf.spilt ?? 0)) / .5), m = mix * mix * (3 - 2 * mix);
  if (m < 1 && perf.was) { eyeFrom.lerpVectors(perf.was, eyeFrom, m); eyeTo.lerpVectors(perf.wasTo, s.look, m); } else eyeTo.copy(s.look); cam.position.copy(eyeFrom); cam.lookAt(eyeTo); return true;
}
let other = false; let side = 0, lift = 0, zoomTo = 6.6; const eyes = () => first || ctl.zoom < 2; // zoomed all the way in, the view is through his own eyes
function camera() {
  { const el = document.getElementById('sheet'), edge = innerWidth > 760 && el.classList.contains('edge'), low = mode === 'play' && !el.hidden && el.classList.contains('low') && !edge; side += ((!el.hidden && edge ? 195 : 0) - side) * (calm ? 1 : .12); const fov = goral.on && cam.aspect < 1 ? 98 : cam.aspect < .8 ? 80 : 66; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } lift += ((low ? Math.min(.36, el.offsetHeight / innerHeight * .62) : 0) - lift) * (calm ? 1 : .12); } // the view moves up so that a low panel does not cover the player
  const w = tour?.view || (tour ? tour.at : mode === 'home' ? homeCam(calm ? 0 : t) : null), wide = innerWidth > 760, open = document.body.classList.contains('sheeted') && (mode === 'home' || tour);
  if (open && wide) cam.setViewOffset(innerWidth, innerHeight, -Math.min(innerWidth * .19, 230), 0, innerWidth, innerHeight); else if (open) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .24, innerWidth, innerHeight); else if (side > 1) cam.setViewOffset(innerWidth, innerHeight, side, 0, innerWidth, innerHeight); else if (lift > .004) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * lift, innerWidth, innerHeight); else cam.clearViewOffset();
  if (goral.on && mode === 'play') { body.visible = true; cam.position.set(...goral.view.pos); cam.lookAt(...goral.view.look); }
  else if (games.on && games.cam && mode === 'play' && !w) { body.visible = true; cam.position.set(...games.cam.pos); cam.lookAt(...games.cam.look); }
  else if (w && w.pos) { cam.position.set(...w.pos); cam.lookAt(...w.look); }
  else if (w) { const h = plan.stand || { pos: [plan.spots.start.x, plan.spots.start.y || 0, plan.spots.start.z], look: homeCam(0).look }; cam.position.set(h.pos[0], h.pos[1] + eye, h.pos[2]); cam.lookAt(...h.look); } // standing in the Ezras Nashim at eye height
  else if (perf?.z?.shots && staged()) {}
  else if (first || ctl.zoom < 2) { body.visible = false; const down = poseAmt * (body.userData.last === 'bow' ? .75 : .3); cam.position.set(me.x, me.eyeY + me.up + eye * (1 - down - .19 * me.low), me.z); cam.rotation.set(ctl.pitch - down, ctl.yaw, 0, 'YXZ'); }
  else { // behind the shoulder, pulled in when a wall is in the way
    const yaw = ctl.yaw + poseAmt * .95, rise = Math.min(1, Math.max(0, ctl.zoom - 9) / 27) * (1 - poseAmt), pit = Math.max(-1.3, ctl.pitch - poseAmt * .12 - rise * .42), // from further off, the view also comes from higher up
       cp = Math.cos(pit - .1), bx = Math.sin(yaw) * cp, bz = Math.cos(yaw) * cp, by = -Math.sin(pit - .1), hx = me.x + Math.cos(yaw) * .7, hz = me.z - Math.sin(yaw) * .7, hy = me.eyeY + me.up * .55 + eye * (1.02 - .12 * me.low); let d = 0; const far = ctl.zoom + (Math.min(ctl.zoom, zoomTo) - ctl.zoom) * poseAmt; while (d < far && !phys.inside(hx + bx * (d + .3), hy + by * (d + .3), hz + bz * (d + .3))) d += .3;
    near = d < near ? d : near + (d - near) * .08; body.visible = near > 1.3; cam.position.set(hx + bx * near, hy + by * near, hz + bz * near); cam.rotation.set(pit, yaw, 0, 'YXZ'); } // it swings to the side while the player acts, so the hands can be seen
  if (w && !(goral.on && mode === 'play')) body.visible = false;
  // the shadow box follows whatever is being looked at, snapped to texels so edges do not crawl
  cam.getWorldDirection(look); const far = !!w && !!w.pos, roofed = !far && choice.building.id === 'sheini' && prefs.roof === 'all' && !(phys.zone(cam.position.x, cam.position.z)?.id !== 'har'), R = far ? 190 : roofed ? 200 : 85, c = v.copy(cam.position).addScaledVector(look, far ? 150 : roofed ? 120 : 50), px = 2 * R / sun.shadow.mapSize.x; c.y = far ? 20 : me.y; c.x = Math.round(c.x / px) * px; c.z = Math.round(c.z / px) * px;
  sun.target.position.copy(c); sun.position.copy(c).addScaledVector(sky.dir, 420); const s = sun.shadow.camera; if (s.right !== R) { s.left = s.bottom = -R; s.right = s.top = R; s.near = 10; s.far = 900; s.updateProjectionMatrix(); }
  sky.mesh.position.copy(cam.position); meshes.userData.update(cam.position);
  const want = inside && !w ? inside.dark ?? .95 : roofed ? 1.5 : .92; post.exposure += (want - post.exposure) * (w ? 1 : .06); // eyes adjust under the roof
  if (bark) { cam.updateMatrixWorld(); v.copy(bark.p.position); v.y += 3.9 * scale; v.project(cam); const b = document.getElementById('bubble'), w = b.offsetWidth / 2 + 10; b.style.transform = `translate(${Math.max(10, Math.min(innerWidth - 2 * w + 10, (v.x + 1) / 2 * innerWidth - w + 10))}px,${Math.max(80, (1 - v.y) / 2 * innerHeight - b.offsetHeight - 8)}px)`; b.style.visibility = v.z > 1 ? 'hidden' : ''; }
  const e = document.getElementById('mark'); if (!guide.group.visible) { e.hidden = true; return; }
  cam.updateMatrixWorld(); const m = guide.drop.position, q = v.copy(m).project(cam), behind = q.z > 1, mx = 1 - 70 / innerWidth, out = behind || Math.abs(q.x) > mx || Math.abs(q.y) > .9; let x = behind ? -Math.sign(q.x || 1) * mx : Math.max(-mx, Math.min(mx, q.x)), y = behind ? 0 : Math.max(-.5, Math.min(innerWidth <= 760 ? 1 - 400 / innerHeight : .72, q.y + .17));
  e.hidden = false; e.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px)`; { const n = Math.round(guide.length); e.lastElementChild.textContent = T(`${n} ${n === 1 ? 'amah' : 'amos'}`); } e.firstElementChild.textContent = out ? (x < 0 ? '◀' : '▶') : '';
}
function size() { gl.setPixelRatio(ratio); gl.setSize(innerWidth, innerHeight, false); post.size(innerWidth, innerHeight, ratio); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 80 : 66; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size(); build(); newMission(); spawn();

let last = 0, slow = 0, seen = 0;
// While the avodah is watched, one picture may hold many small steps of the world, but never more than the computer can do in time.
function run(dt, most = 24) { if (!auto.on || mode !== 'play') return step(dt); const from = performance.now(); let left = dt * auto.speed; while (left > 1e-5) { const d = Math.min(1 / 30, left); auto.tick(d); step(d); left -= d; if (!auto.on || performance.now() - from > most) break; } }
function frame(now) { const raw = (now - last) / 1000; last = now; post.time = calm ? 0 : t; const dt = Math.min(.05, raw); run(dt); camera(); post.render();
  // Slower machines step down one thing at a time: contact shadows, then glow, then sharpness.
  frames++; if (mode !== 'play' || auto.on && auto.speed > 1) { seen = 0; slow = 0; } else if (++seen > 60 && raw < .5) { slow = slow * .95 + raw * .05; if (slow > .03 && frames % 90 === 0) { if (post.quality) post.quality--; else if (ratio > .8) ratio *= .82; else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.setScalar(1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } size(); } } }
w.on('newday', () => { if (day.adventure) { day.a.day++; day.keep(); } });
buttons = startSystems(w, SYSTEMS, KEYS);
const api = window.__game = { w, auto, run, history, thoughts, make, resume, fire: () => fire, people, talkTo, folk: () => crowd.folk, walkers: () => crowd.walkers, crowd, perf: () => perf, acts, sheep: () => sheep, goral, games, day, sound, fx: Object.assign(fx, { reset() { perf = act = pose = null; acting = 0; } }), choice, deeds, nav: () => nav, def: () => def, glide: () => glide, seed: v => { seed = v; drawMission(); build(); newMission(); spawn(); }, post, me, ctl, prefs, step, plan: () => plan, mission: () => mission, camera, tour(v) { tour = v && { view: v }; }, floor: (x, z) => phys.floor(x, z, 200, 0) ?? 0, render() { camera(); post.render(); }, stop() { gl.setAnimationLoop(null); }, info: gl.info };
const show = () => { globalThis.loading?.(T('The stones are coming…'), .95); Promise.race([mats.ready, new Promise(ok => setTimeout(ok, 4000))]).then(() => globalThis.loaded?.()); if (!location.hash.includes('still')) gl.setAnimationLoop(frame); };
globalThis.loading?.(T('Building the courtyards…'), .88); const boot = d => { const now = d?.playing, back = resume(d?.state ? d : save.running()); home(); if (!back) family.first(); else if (now) start(); show(); };
self.claude?.hot?.snapshot?.(() => (keepPlace(true), { ...save.running(), playing: mode === 'play' }));
self.claude?.hot?.ready ? self.claude.hot.ready(boot) : boot();
