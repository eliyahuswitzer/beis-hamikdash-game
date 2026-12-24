import * as THREE from '../vendor/three.module.min.js';
import { BUILDINGS, ROLES, DAYS, MISSIONS } from './data/catalog.js';
import { JOBS } from './data/missions/avodos.js';
import { DEEDS } from './data/deeds.js';
import { CUES, AIR } from './data/cues.js';
import { SHITOS, DEFAULT_PREFS, amahMeters } from './data/shitos.js';
import { makeMaterials } from './engine/materials.js';
import { buildMeshes } from './engine/build.js';
import { Physics } from './engine/physics.js';
import { makeSky, makeLand } from './engine/world.js';
import { makeDrain } from './engine/drain.js';
import { makeFire } from './engine/fire.js';
import { person, lamb, move, trot, still, reachTo } from './engine/actors.js';
import { Post } from './engine/post.js';
import { Mission } from './engine/mission.js';
import { Nav } from './engine/nav.js';
import { Deeds } from './engine/deeds.js';
import { SPEEDS } from './engine/ui.js';
import { People } from './engine/people.js';
import { Guide } from './engine/guide.js';
import { Sound } from './audio/audio.js';
import { Controls } from './engine/controls.js';
import { UI } from './engine/ui.js';
import { Help } from './engine/help.js';
import { Goral } from './engine/goral.js';
import { Games } from './engine/games.js';
import { GAMES } from './games/index.js';
import { Day } from './engine/day.js';
import { Acts } from './engine/acts.js';
import { SCENES } from './engine/scenes.js';
import { T, setLang } from './engine/lang.js';
import { save } from './engine/save.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = l => l.find(o => o.ready);
const choice = { building: pick(BUILDINGS), role: pick(ROLES), day: pick(DAYS) };
let seed = Math.random() * 1e6 | 0, def; const drawMission = () => { def = MISSIONS.find(m => m.building === choice.building.id && m.role === choice.role.id && m.day === choice.day.id).mission(seed); }; drawMission();
// Only what the player picked is stored, so a change of default reaches everyone else.
let picked = save.prefs(); const prefs = { ...DEFAULT_PREFS };
if (!Object.keys(picked).length) try { const old = JSON.parse(localStorage.getItem('beis-hamikdash-prefs')) || {}, was = { altar: 'rambam', outline: 'tee', step: 'reby', cheil: 'wall', amah: 'naeh' }; for (const k in was) if (old[k] && old[k] !== was[k]) picked[k] = old[k]; } catch {}
for (const q of SHITOS) if (q.options.some(o => o.id === picked[q.id])) prefs[q.id] = picked[q.id];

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

const me = { x: 0, y: 0, eyeY: 0, z: 0, face: 0, speed: 0, v: 0, up: 0, vy: 0, low: 0 }; let frames = 0, plan, phys, meshes, land, fire, drain, folk = [], sheep, sheepAt = 'follow', trail = [], mission, eye, scale, mode = 'home', tour = null, t = 0, extra = [];
const ui = new UI({ choice: () => choice, pick: (k, o) => { if (choice[k] === o) return; choice[k] = o; seed++; drawMission(); mission = null; build(); newMission(); spawn(); }, more: openMore, allow: v => { picked.assur = v ? 'allow' : 'block'; save.setPrefs(picked); }, allowed: assur, isEasy: easy, easy: v => { picked.recall = v ? 'show' : 'hide'; save.setPrefs(picked); if (mission) ui.note(v && mission.step && def.note && mission.i > mission.def.steps.findIndex(q => q.id === def.note.after) ? def.note : null); }, where: () => [choice.building.name, choice.role.name, choice.day.name, ...(mission?.i >= 0 ? [`step ${mission.i + 1}`] : [])].join(', '), press: v => { ctl.btn = v; }, games: GAMES.length ? () => games.list() : null, lang: m => { picked.lang = m; save.setPrefs(picked); setLang(m); if (mission) ui.score(mission); }, jump: () => { ctl.jump = true; }, crouch: () => { ctl.low = !ctl.low; }, hush: () => sound.hush?.(), speed: v => { if (v) { picked.speed = v; save.setPrefs(picked); } return pace(); }, volume: (k, v) => { if (v != null) { (picked.sound ||= {})[k] = v; save.setPrefs(picked); sound.mix({ [k]: v }); } return picked.sound?.[k] ?? (k === 'music' ? .5 : 1); }, prefs: openPrefs, home, restart, quit, aside: () => goral.on, playing: () => mode === 'play' || playing, adventure: () => day.hub(), redo: m => redo(m), canRewind: () => mission && (mission.mistake() >= 0 || !!moment), rewind: () => rewind(), finished: m => choice.role.id === 'kohen' ? day.finished(m) : null, modal: v => { ctl.enable(!v && mode === 'play'); document.body.classList.toggle('sheeted', v); } });
const ctl = new Controls(canvas, { view: () => { first = !(first || ctl.zoom < 2); if (!first && ctl.zoom < 2) ctl.zoom = 8.4; }, out: () => { if (!first) return false; first = false; ctl.zoom = 2.6; return true; }, prefs: openPrefs, more: openMore, speed: d => { const v = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, SPEEDS.indexOf(pace()) + d))]; picked.speed = v; save.setPrefs(picked); ui.say(v === 1 ? 'Speed: normal' : `Speed: ${v}×`); } }), guide = new Guide(scene), sound = new Sound(), acts = new Acts(scene, sound); const help = new Help(open => { ctl.enable(!open && mode === 'play' && !ui.modal); }, () => ui.feedback()); let first = false, actAmt = 0, body = null, walkers = [], pose = null, poseAmt = 0, stride = 0, owner = null, nav, eidim = [], pass = new Set(), wentIn = false, offered = false, glide = null, waiting = [], acting = 0, near = 9, act = null, actK = 0, perf = null, carry = '', lamps = [], inside = ''; const glow = new THREE.PointLight('#ffb866', 90, 60, 1.5), flameGeo = new THREE.SphereGeometry(.07, 10, 10).scale(1, 2.3, 1), flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.1, .8) }); flameGeo.userData.keep = true; scene.add(glow); // act: the step being shown; perf: one that plays by itself

// A kohen picks what to do today, or lives through the adventure. Either way the day starts a mission or a goral here.
const goral = new Goral({ scene, ui, sound, size: 1, move, make: (kind, i) => person(kind, i, scale) }); let playing = false;
const kohen = d => { const was = choice.role.id, had = !!owner; choice.role = ROLES.find(r => r.id === 'kohen'); def = d; mission = null; tour = null; if (was !== 'kohen' || had !== !!def.owner) build(); };
const enter = () => { mode = 'play'; document.body.dataset.mode = 'play'; perf = act = pose = null; acting = 0; poseAmt = 0; }, rest = () => { games.stop(); document.body.classList.remove('scene'); ui.beat(null); goral.stop(); mission = null; acts.clear(); perf = act = pose = null; acting = 0; carry = ''; mode = 'home'; document.body.dataset.mode = 'home'; document.body.classList.remove('hurt'); tour = null; ui.goal(null); };
const day = new Day(ui, { rand: () => seed = Math.random() * 1e6 | 0, home: () => { rest(); home(); }, rest, play: d => { goral.stop(); kohen(d); begin(); },
  goral: o => { kohen(JOBS.deshen); newMission(); enter(); carry = ''; sheepAt = 'away'; placeLamb(); goral.size = scale / (1.72 / .48 / 3.35); sound.start(); goral.start({ ...o, place: plan.gazis, me }); } });
// The small games. A game may move the player itself (`free` is false), and then the usual walking, talking and doors are off.
const games = new Games({ scene, ui, sound, me, calm, move, make: (k, i) => person(k, i, scale), size: () => scale, plan: () => plan, paused: () => ui.modal || help.open || mode !== 'play', floor: (x, z, y) => phys.floor(x, z, y), blocked: (x, z, y = me.y) => phys.hit(x, z, y), push: p => phys.push(p, .5), dist: p => cam.position.distanceTo(p), label: (text, big) => goral.tag(text, big), speak: text => speak('man', text), bubble: (p, text) => { bark = { p, t: 5 }; ui.bubble(text); }, gain: n => day.gain(n),
  put(x, z, face) { const y = phys.floor(x, z, 1e5) ?? 0; Object.assign(me, { x, z, y, eyeY: y, v: 0 }); if (face != null) me.face = ctl.yaw = face; }, crowd: v => { for (const f of [...folk, ...walkers, ...(owner ? [owner.g] : [])]) f.visible = v; }, light: () => {},
  place(g) { goral.stop(); ui.close(); tour = null; const was = choice.role.id, r = g.role || 'yisrael'; choice.role = ROLES.find(o => o.id === r); if (r === 'kohen') def = JOBS.deshen; else drawMission(); mission = null; if (was !== choice.role.id || owner) build(); newMission(); enter(); spawn(); sheepAt = 'away'; carry = ''; placeLamb(); ui.goal(null); ui.note(null); ctl.capture(); sound.start(); },
  goral: () => day.first(), dress: () => dress(), list: () => { rest(); ui.games(GAMES, id => games.best(id), g => games.play(g), () => home()); }, home: () => { rest(); home(); } });
function build() { // everything that depends on preferences
  for (const m of [owner?.g, ...eidim, meshes, fire?.group, body, ...folk, ...walkers, ...extra]) if (m) { scene.remove(m); m.traverse(o => { if (o.geometry && !o.isSprite && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); }
  plan = choice.building.module.layout(prefs); phys = new Physics(plan); meshes = buildMeshes(plan, mats); scene.add(meshes);
  if (!land) scene.add(land = makeLand(plan, mats));
  fire = makeFire(plan.spots.altarFire, plan.fires || []); scene.add(fire.group); if (drain) scene.remove(drain.group); drain = plan.drain ? makeDrain(plan.drain) : null; if (drain) scene.add(drain.group);
  const m = amahMeters(prefs); eye = 1.62 / m; acts.s = scale = 1.72 / m / 3.35; // people keep their size, so a longer amah makes the building larger
  folk = plan.people.map(([x, z, kind, deg], i) => { const p = person(kind, i, scale); Object.assign(p.userData, { id: i, kind }); p.position.set(x, phys.floor(x, z, 60, 0) ?? 0, z); p.rotation.y = deg * Math.PI / 180; scene.add(p); return p; });
  walkers = plan.walkers.map((path, i) => { const w = person(i % 4 === 3 ? 'woman' : 'man', i + 3, scale); Object.assign(w.userData, { path, leg: 1, dir: 1, going: 1, id: i + 60, kind: i % 4 === 3 ? 'woman' : 'man', mourner: i === 2 }); w.position.set(path[0][0], 0, path[0][1]); scene.add(w); return w; });
  nav = new Nav(phys, plan, plan.zones.filter(z => z.id !== 'out' && !choice.role.enter.includes(z.id)));
  body = person(choice.role.id === 'kohen' ? 'kohen' : 'man', 1, scale, true); scene.add(body); dress();
  eidim = ['man', 'man'].map((k, i) => { const p = person(k, 11 + i * 3, scale); p.visible = false; scene.add(p); return p; });
  owner = def.owner ? { g: person('man', 7, scale), path: [], pose: null, amt: 0, k: 0 } : null; if (owner) { const s = plan.spots.owner; owner.g.position.set(s.x, phys.floor(s.x, s.z, 1e5) ?? 0, s.z); owner.g.rotation.y = Math.PI; scene.add(owner.g); }
  lamps.forEach(l => scene.remove(l)); lamps = plan.lamps.map((l, i) => { const f = new THREE.Mesh(flameGeo, flameMat); f.position.set(l.x, l.y + .16, l.z); f.visible = true; scene.add(f); return f; });
  guide.draft(plan); extra = [];
  for (const tb of plan.tables) { const top = new THREE.Mesh(new THREE.BoxGeometry(5, .25, 1.8), mats.cedar), jar = []; top.position.set(tb.x, tb.y + 1.7, tb.z); for (const d of [-2, 2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.7, 1.4), mats.cedar); l.position.set(tb.x + d, tb.y + .85, tb.z); jar.push(l); }
  for (const o of [top, ...jar]) { o.castShadow = o.receiveShadow = true; scene.add(o); extra.push(o); }
  phys.solid.push({ x0: tb.x - 2.5, x1: tb.x + 2.5, z0: tb.z - .9, z1: tb.z + .9, y0: tb.y, y1: tb.y + 2 }); }
  if (sheep) scene.remove(sheep); sheep = lamb(scale); scene.add(sheep); placeLamb();
  if (mission) { mission.nav = nav; mission.plan = plan; me.y = phys.floor(me.x, me.z, 200, 0) ?? me.y; me.eyeY = me.y; }
}
// After the shechitah it lies on its side, with its back to the view and its neck where he will hold the bowl.
function lieDown() { const s = mission?.step?.show === 'fill' ? mission.step : def.steps.find(q => q.show === 'fill'); if (!s) return; const p = plan.spots[s.at], a = plan.aims[s.aim], l = Math.hypot(a.x - p.x, a.z - p.z), f = new THREE.Vector3((a.x - p.x) / l, 0, (a.z - p.z) / l), r = new THREE.Vector3(-f.z, 0, f.x), up = new THREE.Vector3(0, 1, 0), y = phys.floor(p.x, p.z, 1e5) ?? 0;
  sheep.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, f, up)); sheep.position.set(p.x, y + .36 * scale, p.z).addScaledVector(f, (1.95 - 1.45) * scale).addScaledVector(r, -.85 * scale); }
function placeLamb() { const s = plan.spots.lamb; sheep.visible = sheepAt !== 'away'; if (sheepAt === 'lying') return lieDown(); sheep.rotation.x = sheep.rotation.z = 0; if (sheepAt === 'tamid') { const q = plan.spots.tamidLamb; sheep.position.set(q.x, q.y, q.z); sheep.rotation.y = Math.PI; } if (sheepAt === 'north') { sheep.position.set(s.x, s.y, s.z); sheep.rotation.y = Math.PI; } }
// What the player still carries follows from how far the mission has got.
function dress() { const k = body.userData.kit; if (!k) return; const i = mission?.i ?? -1, past = id => (games.on && !games.kit) || i > def.steps.findIndex(s => s.id === id); k.staff.visible = !past('staff') && !perf?.z?.talk; k.pouch.visible = !past('money'); k.shoes.forEach(s => { s.visible = !past('shoes'); }); }
const fx = { run(n) { if (n.startsWith('drop')) setTimeout(dress); if (n === 'chime') sound.chime(); if (n === 'lambAway') { sheepAt = 'away'; placeLamb(); } if (n === 'lambNorth') { sheepAt = 'north'; placeLamb(); } if (n === 'offered') { offered = true; document.body.classList.add('hush'); setTimeout(() => { sheepAt = 'away'; placeLamb(); }, 700); setTimeout(() => document.body.classList.remove('hush'), 2200); } if (n === 'rise') { fire.goal = 1; carry = ''; }
    if (n === 'bowl' || n === 'noBowl') carry = n === 'bowl' ? 'bowl' : '';
    if (n.startsWith('carry:')) { carry = n.slice(6).replace('none', ''); acts.clearLeft(carry.replace('Full', '')); }
    if (n === 'song') { carry = ''; sound.song(); } if (n === 'risen') { carry = ''; fire.goal = 1; }
    if (n === 'slaughtered') { offered = true; owner.path = [[-33, plan.levels.AZ - 14], [-7.5, plan.levels.AZ - 14], [-5, 60]]; document.body.classList.add('hush'); setTimeout(() => { sheepAt = 'lying'; placeLamb(); }, 700); setTimeout(() => document.body.classList.remove('hush'), 1800); }
    if (n === 'ownerNorth') owner.path = [[-7.5, 70], [-7.5, plan.levels.AZ - 14], [plan.spots.lambSide.x + 1, plan.levels.AZ - 14], [plan.spots.lambSide.x + .8, plan.levels.AZ - 16.6]];
    if (n === 'ownerLeans') { const s = plan.spots.lambSide; owner.path = [[s.x, s.z]]; owner.then = () => { owner.g.rotation.y = Math.PI; owner.pose = 'lean'; }; sheepAt = 'north'; placeLamb(); }
    if (n === 'ownerStands') { owner.pose = null; owner.then = null; } if (n === 'noBowl' && owner) setTimeout(() => { if (owner) owner.pose = null; });
    if (n === 'ownerEast') { const s = plan.spots.tenufah; owner.path = []; owner.g.position.set(s.x + 2.6, s.y, s.z); owner.g.rotation.y = Math.PI; owner.pose = 'reach'; }
    if (n === 'rise' && owner) owner.pose = null;
    if (n === 'fourCorners') { carry = 'bowl'; glide = { pts: plan.corners, i: 0, wait: 0, done: () => { document.body.classList.add('hush'); setTimeout(() => { const s = plan.spots.yesod; Object.assign(me, { x: s.x, z: s.z + 1, y: s.y, eyeY: s.y }); document.body.classList.remove('hush'); }, 700); } }; } },
  easy, speak, think: text => { turn++; sound.think({ text, lang: 'en' }); }, geo(t, back) { people.geo(owner.g, t.who, { name: t.who, town: t.town }, back, t.seed); }, after(cb) { glide ? waiting.push(cb) : setTimeout(cb, 1100); }, allowed: assur, wrong(rule, text, then) { deeds.attempt(rule, { verb: text }, then); },
  face(d) { me.face = ctl.yaw = { west: Math.PI / 2 }[d]; }, pose(n, k = 0, s) { pose = n; if (n && s?.show) { act = s; actK = k; } else act = null; },
  perform(s, then, fail) { acting = 1; const z = SCENES[s.show]; if (s.show === 'take' || s.show === 'setDown') { const k = (s.effect || '').slice(6).replace('Full', ''); s.kind = s.show === 'setDown' || !k || k === 'none' ? 'portion' : k; } perf = { s, z, t: 0, was: cam.position.clone(), wasTo: cam.position.clone().addScaledVector(cam.getWorldDirection(new THREE.Vector3()), 6), len: z?.len || s.perform || s.hold || 1, then, fail, rush: s.rush && (s.show in SCENES) ? 0 : null, held: true }; } };
const partner = () => owner && Math.hypot(owner.g.position.x - me.x, owner.g.position.z - me.z) < 6 ? owner.g : close([...folk], 6.5); // whoever he is dealing with
function spawn() { const s = plan.spots[def.start || 'start'], y = phys.floor(s.x, s.z, 1e5) ?? 0; Object.assign(me, { x: s.x, z: s.z, y, eyeY: y, face: s.yaw, v: 0 }); ctl.yaw = s.yaw; ctl.pitch = .05; trail = []; sheepAt = owner ? 'owner' : def.sheep || 'follow'; carry = ''; lamps.forEach((l, i) => { l.visible = !def.lit || def.lit.includes(i); }); if (def.coals) acts.ember(plan.aims.innerAltar); for (const s of def.steps) if (s.effect?.startsWith('carry:') && s.show === 'take' && !def.left) { const a = plan.aims[s.aim], k = s.effect.slice(6); acts.leave(k, new THREE.Vector3(a.x, a.y + (k === 'portion' || k === 'logs' ? .16 : 0), a.z), { size: 1.15, turn: k === 'pan' ? -Math.PI / 2 : k === 'logs' ? Math.PI / 2 : 0 }); }
  if (def.left) for (const d of [0, .9, 1.8]) acts.leave('portion', new THREE.Vector3(plan.aims.rampLow.x - .4, (phys.floor(plan.aims.rampLow.x, plan.aims.rampLow.z + d, 1e5) ?? 0) + .15, plan.aims.rampLow.z + d), { size: 1.5 }); if (owner) { const o = plan.spots.owner; owner.path = []; owner.pose = null; owner.g.position.set(o.x, phys.floor(o.x, o.z, 1e5) ?? 0, o.z); owner.g.rotation.y = Math.PI; sheep.position.set(o.x + 1, owner.g.position.y, o.z + 3); sheep.rotation.y = 2.4; carry = ''; owner.g.position.y = plan.spots.owner.y ?? owner.g.position.y; } else sheep.position.set(s.x + 2, 0, s.z + 2); placeLamb(); }
function newMission() { moment = null; acts.clear(); act = perf = null; acting = 0; mission = new Mission(def, plan, ui, fx); mission.nav = nav; offered = false; glide = null; pass.clear(); document.getElementById('score').textContent = T('0 points'); }
function home() { mode = 'home'; document.body.dataset.mode = 'home'; ui.home(mission?.i >= 0, start); }
function start() { if (choice.role.id === 'kohen' && !(mission?.i >= 0)) { rest(); return day.menu(); } mode = 'play'; document.body.dataset.mode = 'play'; if (mission?.i >= 0) return ui.close(); begin(); }
function begin() { enter(); newMission(); spawn(); ui.intro(def, () => { ui.close(); mission.go(0); ctl.capture(); sound.start(); sound.prepare('en', def.steps.filter(s => s.talk).map(s => s.talk.who)); }); }
// The moment before something assur, kept so that the player can go back to it. The points that were taken off stay off.
let moment = null; const keep = () => { moment = mission && { m: mission, d: structuredClone(mission.save()), leg: mission.leg, me: { x: me.x, y: me.y, z: me.z }, yaw: ctl.yaw, face: me.face, sheepAt, sheep: sheep.position.clone(), carry, offered, pass: [...pass] }; };
function rewind() {
  if (!mission || games.on) return; if (mission.mistake() >= 0) return redo(mission); const s = moment; moment = null; if (!s || s.m !== mission) return; const m = mission; ui.close(); people.stop?.(); perf = act = pose = null; acting = 1; ui.beat(null); document.body.classList.remove('hurt', 'scene'); document.body.classList.add('hush', 'back'); sound.fx('swish');
  setTimeout(() => { acting = 0; Object.assign(me, s.me, { eyeY: s.me.y, v: 0, up: 0, vy: 0, sore: 0, face: s.face }); ctl.yaw = s.yaw; pass.clear(); wentIn = false; s.pass.forEach(q => pass.add(q)); ({ sheepAt, carry, offered } = s); placeLamb(); if (sheepAt === 'follow') sheep.position.copy(s.sheep); trail = []; const f = m.fines; m.load({ ...s.d, fines: f }); m.leg = s.leg; m.busy = false; ui.score(m); dress(); document.body.classList.remove('hush', 'back'); ctl.capture(); ui.say('You are back to just before it. The points stay off.'); }, 800);
}
addEventListener('keydown', e => { if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || mode !== 'play' || help.open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const b = document.querySelector('#sheet:not([hidden]) [data-r]'); if (b) b.click(); else if (!ui.modal && !acting && mission && (mission.mistake() >= 0 || moment)) rewind(); });
// Back to just before a mistake. What he carries and where the animal is follow from the steps he has already done.
function redo(m) {
  const i = m.mistake(); if (i < 0) return; ui.close(); mission = m; mode = 'play'; document.body.dataset.mode = 'play'; perf = act = pose = null; acting = 0; glide = null; carry = ''; fire.goal = 0; for (const s of def.steps.slice(0, i)) { const e = s.effect || ''; if (e.startsWith('carry:')) carry = e.slice(6).replace('none', ''); if (e === 'bowl') carry = 'bowl'; if (/^(noBowl|rise|risen|song)$/.test(e)) carry = ''; }
  const s = def.steps[i], q = plan.spots[s.at], done = id => i > def.steps.findIndex(e => e.id === id) && def.steps.some(e => e.id === id); offered = done('shechitah'); if (owner || def.sheep === 'lying') { sheepAt = offered || def.sheep === 'lying' ? (done('zerikah') ? 'away' : 'lying') : 'north'; if (owner) { owner.path = []; owner.pose = null; const o = plan.spots.lambSide; owner.g.position.set(o.x + (offered ? 24 : 1), phys.floor(o.x, o.z, 1e5) ?? 0, o.z + (offered ? 6 : 0)); } }
  document.body.classList.add('hush', 'back'); setTimeout(() => { const y = q.y ?? phys.floor(q.x, q.z, 1e5) ?? 0; Object.assign(me, { x: q.x, z: q.z, y, eyeY: y, v: 0, up: 0 }); const a = plan.aims[s.aim]; if (a) me.face = ctl.yaw = Math.atan2(me.x - a.x, me.z - a.z); trail = []; m.back(i); placeLamb(); acts.clearMarks(); document.body.classList.remove('hush', 'back'); ctl.capture(); }, 900);
}
function quit() { rest(); home(); }
function restart() { if (games.on) return games.play(games.now); if (choice.role.id === 'kohen') { rest(); return day.adventure ? day.hub() : day.menu(); } seed++; drawMission(); mission = null; fire.goal = 0; pose = null; dress(); tour = null; start(); }
function openPrefs() { const from = mode; playing = from === 'play'; tour = { at: mode === 'home' ? homeCam(0) : null };
  ui.prefs(prefs, (q, o) => { const same = prefs[q.id] === o; prefs[q.id] = o; picked[q.id] = o; save.setPrefs(picked); if (!same) build(); tour = { view: q.view }; }, () => { tour = null; mode = from; from === 'home' ? home() : ui.close(); },
    () => { picked = {}; save.setPrefs(picked); Object.assign(prefs, DEFAULT_PREFS); build(); const keep = mode; mode = from; openPrefs(); mode = keep; }, DEFAULT_PREFS);
}
// ---- the open world: what is assur, and what follows from it
function assur() { return picked.assur !== 'block'; }
function pace() { return SPEEDS.includes(picked.speed) ? picked.speed : 1; } // how fast the player likes to go
function easy() { return picked.recall !== 'hide'; }
const high = () => me.y > plan.levels.EK + 3, close = (list, r) => list.find(f => f.visible && Math.hypot(f.position.x - me.x, f.position.z - me.z) < r && Math.abs(f.position.y - me.y) < 3);
const deeds = new Deeds(ui, { answer: t => answer(t), role: () => choice.role.id, can: n => ({ lamb: () => !owner && sheep.visible && Math.hypot(sheep.position.x - me.x, sheep.position.z - me.z) < 9, offered: () => offered && (def.type || 'olah') === 'olah', person: () => !!close([...folk, ...walkers], 5), kohen: () => !!close(folk.filter((_, i) => plan.people[i][2] === 'kohen'), 7), seals: () => ['seals', 'achiyah'].some(k => Math.hypot(plan.spots[k].x - me.x, plan.spots[k].z - me.z) < 7) })[n](),
  score: (p, act) => mission.fine(p, act), newLamb: () => { mission.rewind('lamb'); sheepAt = 'follow'; sheep.position.set(me.x + 2, me.y, me.z + 2); placeLamb(); trail = []; dress(); },
  moment: keep, witnesses: on => eidim.forEach((p, i) => { p.visible = on; if (!on) return; const a = ctl.yaw + (i ? -.42 : .42), x = me.x - Math.sin(a) * 4.6, z = me.z - Math.cos(a) * 4.6; p.position.set(x, phys.floor(x, z, me.y + 1) ?? me.y, z); p.rotation.y = Math.atan2(z - me.z, me.x - x); p.userData.near(0); move(p, 0, 0, 'reach', .45); }),
  act: (anim, hidden, then) => { acting = 1; pose = anim || null; if (hidden) document.body.classList.add('hush'); setTimeout(() => { pose = null; acting = 0; document.body.classList.remove('hush'); then(); }, hidden ? 1100 : 900); },
  outside: then => { document.body.classList.add('hush'); setTimeout(() => { const at = sheepAt, s = plan.spots[def.start || 'start'], y = phys.floor(s.x, s.z, 1e5) ?? 0; Object.assign(me, { x: s.x, z: s.z, y, eyeY: y, face: s.yaw, v: 0 }); ctl.yaw = s.yaw; trail = []; pass.clear(); if (at === 'follow') sheep.position.set(s.x + 2, 0, s.z + 2); if (mission.step) mission.leg = 0; document.body.classList.remove('hush'); then(); }, 900); } });
function openMore() { if (mode === 'play' && !ui.modal && !acting && !glide && mission && !games.on) deeds.menu(phys.zone(me.x, me.z)?.id, high()); }
// ---- the people around him
const inAzarah = () => ['yisrael', 'kohanim', 'south', 'between', 'ulam', 'heichal', 'gazis'].includes(phys.zone(me.x, me.z)?.id), someone = r => close([...folk, ...walkers], r);
// A line waits until the player has finished saying his own.
let turn = 0, mine = Promise.resolve();
function speak(who, text) { const n = ++turn; mine.then(() => n === turn && sound.say({ who, text, lang: 'en' })); }
function answer(text) { turn++; mine = Promise.race([Promise.resolve(sound.say({ who: 'me', text, lang: 'en' })).catch(() => {}), new Promise(r => setTimeout(r, 6000))]); }
const people = new People(ui, { speak, answer, zone: () => phys.zone(me.x, me.z)?.id, allowed: assur, quietly: inAzarah, wrong: r => deeds.follow(r, { verb: r.act }, null, () => {}), hit: id => deeds.attempt(id, DEEDS.find(d => d.rule === id), () => {}),
  bonus(id, n, text) { if (!mission || mission.kind?.has(id)) return; (mission.kind ||= new Set()).add(id); mission.fine(n, text); sound.chime(); }, scene(show, pal, then) { const p = pal.position; fx.perform({ show, aim: { x: p.x, y: p.y + 2.5, z: p.z }, pal }, then); } });
let pal = null, palT = 0, bark = null, barkAt = 12, said = 0; const talkTo = p => { pal = p; palT = 1; people.menu(p); };
// Now and then somebody nearby says something. Not in the Azarah, and not while the player is busy.
function chatter(dt, live) {
  if (pal) { const x = me.x - pal.position.x, z = me.z - pal.position.z, r = Math.atan2(-z, x) - pal.rotation.y; pal.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 7); pal.userData.near(0); if (ui.modal || perf) palT = 1.5; else if ((palT -= dt) < 0 || (pal === owner?.g)) pal = null; }
  if (bark && (!live || (bark.t -= dt) < 0 || Math.hypot(bark.p.position.x - me.x, bark.p.position.z - me.z) > 24)) { bark = null; ui.bubble(null); barkAt = 14 + Math.random() * 14; }
  if (!bark && live && !inAzarah() && (barkAt -= dt) < 0) { const p = [...folk, ...walkers].filter(q => q.userData.kind === 'man' && Math.hypot(q.position.x - me.x, q.position.z - me.z) < 15 && v.copy(q.position).project(cam).z < 1 && Math.abs(v.x) < .8)[0]; barkAt = 2; if (p) { const l = p.userData.mourner ? { text: people.mourning } : people.next(people.lines(p)); if (l) { bark = { p, t: 6 }; ui.bubble(l.text); } } }
}
setLang(picked.lang); if (picked.sound) sound.mix(picked.sound);
const homeCam = q => { const a = -.13 + Math.sin(q * .05) * .2; return { pos: [-10 + Math.cos(a) * 128, 88 + Math.sin(q * .04) * 5, 67 + Math.sin(a) * 210 + 34], look: [-70, 30, 67] }; };

const v = new THREE.Vector3(), look = new THREE.Vector3();
function step(dt) {
  t += dt; const wasX = me.x, wasZ = me.z, live = mode === 'play' && !ui.modal && !help.open && !acting && !glide && !goral.on && !(games.on && !games.free); ui.more(live && assur() && other); if (glide && !ui.modal && !help.open) follow(dt);
  if (live) {
    const zoneNow = phys.zone(me.x, me.z)?.id; if (pass.size) { if (!choice.role.enter.includes(zoneNow)) wentIn = true; else if (wentIn) { pass.clear(); wentIn = false; } }
    const c = pose ? { f: 0, s: 0 } : ctl.read(dt), back = mission?.step?.type === 'backout', want = Math.hypot(c.f, c.s) * (c.run && me.low < .3 ? 28 : 13.5) * pace() * (1 - .45 * me.low) * (me.sore > 0 ? .4 : 1); if (me.sore > 0) me.sore -= dt; me.v += (want - me.v) * Math.min(1, dt * 9); if (want === 0 && me.v < .3) me.v = 0;
    const sn = Math.sin(ctl.yaw), cs = Math.cos(ctl.yaw), l = Math.hypot(c.f, c.s); if (l > 0) { me.dx = (-sn * c.f + cs * c.s) / l; me.dz = (-cs * c.f - sn * c.s) / l; }
    const goal = back || eyes() || !me.v ? (back || eyes() ? ctl.yaw : me.face) : Math.atan2(-me.dx, -me.dz), turn = Math.atan2(Math.sin(goal - me.face), Math.cos(goal - me.face)); me.face += turn * Math.min(1, dt * 11);
    if (me.v) { const d = me.v * dt, n = Math.max(1, Math.ceil(d / .4)); for (let i = 0; i < n; i++) { go(me.x + me.dx * d / n, me.z); go(me.x, me.z + me.dz * d / n); } const keep = { x: me.x, z: me.z }; phys.clear(me); if (phys.hit(me.x, me.z, me.y) || phys.floor(me.x, me.z, me.y) == null) Object.assign(me, keep); }
    if (ctl.jump && !me.up && !pose) { { me.vy = 9.8; me.up = .001; ctl.low = false; sound.fx('cloth'); } } ctl.jump = false;
    const g = phys.stand(me.x, me.z, me.y + me.up); if (g != null) { const drop = me.y - g; if (drop > 1.3) { me.up += drop; me.eyeY -= drop; } me.y = g; } me.eyeY += (me.y - me.eyeY) * Math.min(1, dt * 14);
    const d = Math.hypot(me.x - wasX, me.z - wasZ); me.speed = d / dt; mission?.tick(me, me.face, dt, d > 1e-4 && { d, x: me.x - wasX }, ctl.press);
    if (d > 1e-3) { trail.push([me.x, me.y, me.z]); if (trail.length > 400) trail.shift(); }
    ui.zone(phys.zone(me.x, me.z));
  }
  if (me.up && !help.open) { me.vy -= 30 * dt; me.up = Math.max(0, me.up + me.vy * dt); if (!me.up) { const h = me.vy * me.vy / 60; me.vy = 0; sound.fx('thud', { vol: Math.min(1, .4 + h * .12) }); landed(h); } } if (!live) ctl.jump = false;
  me.low += ((live && ctl.low ? 1 : 0) - me.low) * Math.min(1, dt * 10); if (perf || mode !== 'play') ctl.low = false; const cb = document.getElementById('crouch'); if (cb.ariaPressed !== String(ctl.low)) cb.ariaPressed = String(ctl.low);
  if ((airAt -= dt) < 0) { airAt = .8; other = !!mission && live && !games.on && deeds.here(phys.zone(me.x, me.z)?.id, high()).length > 0; sound.place(mode === 'play' ? AIR[phys.zone(me.x, me.z)?.id] || AIR.har : {}); }
  if (perf && !help.open) { // a scene plays by itself, and another press of the key hurries it along
    const p = perf, down = ctl.keys.has('KeyE') || ctl.keys.has('Space') || ctl.btn; if (!down) p.held = false; else if (!p.held) { if (p.rush != null) { p.spilt = p.rush; p.rush = null; ui.beat(null); p.held = true; ui.prompt(null); sound.fx('swish'); } else p.fast = true; }
    if (p.rush != null && !ui.modal) { p.rush += dt; const say = p.rush > 4.2 ? 'It is slowing down. Hurry!' : p.rush > 1.6 ? 'It is spilling on the floor!' : 'Catch it now!'; if (p.cry !== say) { p.cry = say; ui.beat(null); ui.beat(say, true); sound.fx('tick'); } if (p.rush > RUSH) { const f = p.fail; perf = act = pose = null; acting = 0; ui.beat(null); ui.prompt(null); document.body.classList.remove('scene'); f?.(); return; } } else if (p.rush == null) p.t += dt * (p.fast ? 3 : 1); const k = Math.min(1, p.t / p.len); actK = k; act = p.s; pose = p.z?.pose ? p.z.pose(k) || 'none' : p.s.anim || 'none';
    if (p.z) { if (!p.on) { p.on = 1; document.body.classList.add('scene'); acts.stage(ctx()); p.pal = p.s.pal || partner(); p.y = me.eyeY; } const c = ctx(p.pal), was = [me.x, me.z]; acts.frame(c); const r = p.z.root?.(acts, c, k); if (r) { if (!phys.hit(r.x, r.z, me.y, .3)) { me.x = r.x; me.z = r.z; } if (r.face != null) { const q = r.face - me.face; me.face += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 8); } me.y = phys.floor(me.x, me.z, me.y) ?? me.y; me.eyeY += (me.y - me.eyeY) * Math.min(1, dt * 14); me.speed = Math.hypot(me.x - was[0], me.z - was[1]) / dt; } else me.speed = 0; for (const b of p.z.beats || []) if (k >= b[0] && !(p.said ||= new Set()).has(b[1])) { p.said.add(b[1]); ui.beat(b[1]); sound.fx?.('tick'); } for (const [at, n] of CUES[p.s.show] || []) if (k >= at && !(p.heard ||= new Set()).has(at)) { p.heard.add(at); sound.fx(n); } }
    if (k >= 1) { perf = act = pose = null; acting = 0; me.speed = 0; ui.beat(null); document.body.classList.remove('scene'); p.then(p.spilt || 0); } }
  const aim = act ? act.aim && (act.aim.x != null ? act.aim : plan.aims[act.aim]) : null; if (aim && pose && !perf?.z?.root) { const w = Math.atan2(me.x - aim.x, me.z - aim.z), to = (a, r) => Math.atan2(Math.sin(w - a), Math.cos(w - a)) * Math.min(1, dt * r); me.face += to(me.face, 9); ctl.yaw += to(ctl.yaw, 2.5); if (aim.from && !perf?.z?.root) { const l = Math.hypot(me.x - aim.x, me.z - aim.z) || 1, q = Math.min(1, dt * 5) * (1 - aim.from / l), x = me.x - (me.x - aim.x) * q, z = me.z - (me.z - aim.z) * q; if (!phys.hit(x, z, me.y)) { me.x = x; me.z = z; } } zoomTo = aim.close || 6.6; } // he turns to what he is doing
  const ready = live && mission?.ready(me), door = live && !ready ? doorNear() : null, task = live && games.on ? games.action : null, them = live && !ready && !door && mission && !games.on ? someone(4.2) : null; ui.prompt(perf?.rush != null ? { verb: 'Catch it!' } : task || (ready ? mission.step : door ? { verb: 'Push the door open' } : them ? { verb: 'Talk' } : null)); if ((task || door || them) && ctl.press) { if (!pushed) task ? task.fn() : door ? push(door) : talkTo(them); pushed = true; } else pushed = ctl.press; chatter(dt, live);
  for (const d of meshes.userData.doors) if (d.k !== d.goal) { d.k += (d.goal - d.k) * Math.min(1, dt * (d.shut ? 9 : 1.7)); if (Math.abs(d.goal - d.k) < .002) d.k = d.goal; for (const q of d.leaves) q.rotation.y = q.userData.e * d.way * (d.axis === 'z' ? 1 : 1) * d.k * 1.45; if (d.shut && d.k > .012) d.goal = 0; }
  { // the player's body: stride, arms, and bending for each action
    const u = body.userData, driven = games.on && !games.free, k = driven ? games.gait || 0 : Math.min(1, me.speed / 8) * (live || perf?.z?.root ? 1 : 0), was = Math.sin(u.walk); u.walk += (driven ? k * 11 : Math.min(me.speed, 24)) * dt * .72 / scale; const w = Math.sin(u.walk); if (k > .3 && was * w < 0 && !me.up) sound.step(u.kit?.shoes[0].visible ? 'shoe' : 'step');
    { const real = pose && pose !== 'none', other = real && u.last && u.last !== pose && poseAmt > .12; poseAmt += ((real && !other ? 1 : 0) - poseAmt) * Math.min(1, dt * (other ? 11 : 5)); if (real && !other) u.last = pose; actAmt += ((act ? 1 : 0) - actAmt) * Math.min(1, dt * 7); } const down = u.last === 'bow' ? poseAmt : 0, flat = down * down * (3 - 2 * down); u.tilt.rotation.z = -1.5 * flat; u.tilt.position.set(-1.1 * flat, .32 * flat, 0); // full prostration, with arms and legs stretched out
    stride += (k - stride) * Math.min(1, dt * 8); const you = goral.on && !goral.lead && goral.folk[0], held = carry && carry !== 'bowl' && poseAmt < .7; if (goral.on) stride = 0; u.low = me.low; u.air = Math.min(1, me.up * 1.6); u.sit += ((document.body.classList.contains('hurt') ? 1 : 0) - (u.sit ||= 0)) * Math.min(1, dt * 9); move(body, stride, calm ? 0 : t, you ? 'point' : games.held ? games.held[0] : held ? 'reach' : u.last, you ? you.k || 0 : games.held ? games.held[1] : held ? .7 : poseAmt); // `last` keeps the pose while the player straightens up again
    const bob = perf?.z?.bob?.(acts, actK); body.position.set(me.x, me.eyeY + me.up + (bob?.y || 0) * scale, me.z); body.rotation.y = me.face + Math.PI / 2; u.tilt.rotation.x = bob?.roll || 0; const here = ctx(perf?.pal); acts.limbs(here, actAmt);
    if (u.bowl) u.bowl.visible = carry === 'bowl' && !(act && acts.bowls.has(act.show)) && !perf?.z?.hands;
    acts.tick(help.open ? 0 : dt, here);
  }
  for (const f of walkers) { const u = f.userData; if (f === pal) { move(f, 0, t); continue; } const q = u.path[u.leg], dx = q[0] - f.position.x, dz = q[1] - f.position.z, l = Math.hypot(dx, dz); if (l < .5) { if (!u.path[u.leg + u.dir]) u.dir *= -1; u.leg += u.dir; continue; } const v = 2.5 * dt; f.position.x += dx / l * v; f.position.z += dz / l * v; phys.push(f.position, .5); f.position.y = phys.floor(f.position.x, f.position.z, 1e5) ?? 0; const r = Math.atan2(-dz, dx) - f.rotation.y; f.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 6); const far = cam.position.distanceTo(f.position); u.near(far); u.walk += v / scale * 1.35; if (far < 160) move(f, .62, t); }
  guide.update(t, me, ctl.yaw, me.face, mode === 'play' && games.on ? games.way(me, nav) : mode === 'play' && mission?.step ? mission.route(me) : [], phys, calm); guide.group.visible &&= live && !pose; // the arrows step aside while he is doing something
  if (sheepAt === 'follow' && trail.length && !perf?.z?.herd) { let i = trail.length - 1, d = 0; while (i > 0 && d < 4.2) { d += Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][2] - trail[i - 1][2]); i--; } const q = trail[i], u = sheep.userData, s = sheep.position, ex = q[0] - s.x, ez = q[2] - s.z, e = Math.hypot(ex, ez); s.lerp(v.set(q[0], phys.floor(q[0], q[2], q[1]) ?? q[1], q[2]), Math.min(1, dt * 7)); phys.push(s, .75); if (e > .1) { const w = Math.atan2(-ez, ex); let r = w - sheep.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); sheep.rotation.y += r * Math.min(1, dt * 8); u.walk += dt * Math.min(13, 5 + e * 4); } u.k += ((e > .1 ? 1 : 0) - u.k) * Math.min(1, dt * 7); }
  if (act?.anim === 'lean' && ['lean', 'viduy'].includes(act.show) && sheepAt === 'north') { const q = 1 - Math.exp(-dt * 5); sheep.position.x += (me.x - .5 * scale - sheep.position.x) * q; sheep.position.z += (me.z - sheep.position.z) * q; } // it stands close, so his hands reach its head
  if (owner) lead(dt);
  if (sheep.visible) { if (sheepAt === 'north') sheep.userData.k = 0; if (sheepAt === 'lying') { still(sheep); if (Math.hypot(sheep.position.x - me.x, sheep.position.z - me.z) > 22) { sheepAt = 'away'; placeLamb(); } } else trot(sheep, sheep.userData.k, calm ? 0 : t); }
  folk.forEach((f, i) => { const far = cam.position.distanceTo(f.position); f.userData.near(far); if (!calm && far < (i + frames) % 3 * 45 + 20) move(f, 0, t); }); // distant people move at a lower rate
  if (perf?.z) { const c = ctx(perf.pal); if (perf.z.drive) { acts.frame(c); perf.z.drive(acts, c, actK); trot(sheep, sheep.userData.k, t); } acts.others(c); }
  drain?.look(...(perf?.z?.drain?.(actK) || [0, '#000', 0]));
  if (!help.open) goral.tick(dt, t, calm); games.tick(dt, t); indoors(dt); fire.boost += ((fire.goal || 0) - fire.boost) * dt * .5; fire.update(t); sky.mat.uniforms.t.value = calm ? 0 : t;
}
// Doors. A push opens both leaves away from the player, and one that stays shut says why.
const RUSH = 6.5;  let airAt = 0, pushed = false; const doorNear = () => meshes.userData.doors.find(d => { const a = d.axis === 'z' ? me.x - d.x : me.z - d.z, b = d.axis === 'z' ? me.z - d.z : me.x - d.x; return !d.goal && d.k < .01 && Math.abs(a) < 4 && Math.abs(b) < d.w / 2 && Math.abs(me.y - d.y) < 2; });
function push(d) {
  const side = Math.sign(d.axis === 'z' ? me.x - d.x : me.z - d.z) || 1, aim = d.axis === 'z' ? { x: d.x, y: d.y + 2.2, z: me.z } : { x: me.x, y: d.y + 2.2, z: d.z }; d.way = d.axis === 'z' ? side : -side;
  fx.perform({ show: d.shut ? 'doorshut' : 'door', aim, swing() { d.goal = d.shut ? .015 : 1; sound.fx('tap'); if (!d.shut) { d.bar.y0 = d.bar.y1 = -99; nav = new Nav(phys, plan, plan.zones.filter(z => z.id !== 'out' && !choice.role.enter.includes(z.id))); if (mission) { mission.nav = nav; mission.way = null; } } } }, () => ui.say(d.say, d.src));
}
// What a scene needs to know about this moment.
function ctx(pal) { const aim = act?.aim ? (act.aim.x != null ? act.aim : plan.aims[act.aim]) : null; return { name: act && pose ? act.show : null, id: act?.id || act?.key, kind: act?.kind, k: actK, rush: perf?.rush ?? null, carry: carry === 'bowl' ? '' : carry, body, me, aim, floor: me.eyeY, scale, beast: sheep, partner: pal, drain: plan.drain, spot: perf && mission?.step?.show === act?.show ? plan.spots[mission.step.at] : null, swing: act?.swing, flare(kind) { fire.boost += .9; if (kind) fire.burn(kind); }, light(q) { const f = lamps.find(l => Math.abs(l.position.z - q.z) < .1); if (f) f.visible = true; } }; }
let lastBlock = 0;
// How a jump ends depends on how far he fell, in amos. The top of the Mizbeach is close to nine above the floor, and the sovev about three below the top.
function landed(h) {
  if (h < 2.2) return; me.low = 1; if (h < 3.6) return; me.speed = me.v = 0;
  if (h < 6.4) { me.sore = 8; return ui.say(h > 4.2 ? 'Ouch. That was about two meters. You can walk, but not proudly.' : 'Ouch. Next time, take the ramp.'); }
  if (!moment || moment.m !== mission) keep(); const at = plan.spots.fireSide, kohen = choice.role.id === 'kohen'; mission?.fine(-20, 'Jumped from too high and broke a leg'); document.body.classList.add('hurt'); acting = 1; ui.beat('Ow.', true); ui.note(null);
  setTimeout(() => { acting = 0; ui.beat(null); if (mode === 'play') ui.outcome({ title: 'You broke your leg', points: -20, lines: [`You fell about ${Math.round(h * .48)} meters.`, ...(kohen ? ['A broken leg that can be seen when he walks is a mum. As long as you have it, you may not do any avodah, and you may not come near the Mizbeach.'] : []), 'In real life this would take many weeks. Here it heals right away, and you are back by the ramp.', 'Your mother would like a word with you.'], src: kohen ? [['Rambam, Bias Hamikdash 7:9', 'https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.7.9'], ['Rambam, Bias Hamikdash 6:1-2', 'https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.6.1-2']] : [] }, () => { document.body.classList.remove('hurt'); document.body.classList.add('hush'); setTimeout(() => { if (at && inAzarah()) { const s = plan.spots.rampFoot, y = phys.floor(s.x, s.z, 1e5); Object.assign(me, { x: s.x, z: s.z, y, eyeY: y }); trail = []; } document.body.classList.remove('hush'); }, 900); }); }, 1500);
}
function go(x, z) {
  const h = me.y + me.up, e = me.up ? .1 : 1.15; if (phys.hit(x, z, h, .8, e) && !(phys.hit(me.x, me.z, h, .8, e) && phys.depth(x, z, h, .8, e) <= phys.depth(me.x, me.z, h, .8, e))) return; if (phys.stand(x, z, h) == null) return;
  const q = phys.zone(x, z), at = phys.zone(me.x, me.z), open = !q || choice.role.enter.includes(q.id) || q.id === 'out' || mission?.flags.has(q.needs) || (at?.id === q.id && q.needs !== 'never') || (!!at && !choice.role.enter.includes(at.id) && !!deeds.crossing(q.id) && deeds.crossing(at.id) === deeds.crossing(q.id) && !!mission?.step?.revoke);
  if (!open && pass.has(deeds.crossing(q.id))) { /* the player chose to go in */ } else if (!open) { if (assur() && deeds.crossing(q.id)) { if (t - lastBlock > 1) { lastBlock = t; deeds.cross(q.id, () => pass.add(deeds.crossing(q.id))); } } else if (t - lastBlock > 5) { lastBlock = t; ui.say(q.say, q.saySrc); } return; }
  if (choice.role.id === 'yisrael' && q?.id === 'har' && phys.zone(me.x, me.z)?.id === 'out' && mission?.i >= 0 && mission.i < 4) { const left = [['staff', 'your staff'], ['shoes', 'your shoes on'], ['money', 'your money pouch'], ['feet', 'dust on your feet']].slice(mission.i).map(e => e[1]); if (t - lastBlock > 2) { lastBlock = t; if (assur()) deeds.handsFull(left.join(', '), () => deeds.on.outside(() => {})); else ui.say(`You still have ${left.join(', ')}. Leave them at the bench first.`, 'respect'); } return; }
  const f = phys.stand(x, z, h), drop = me.y - f; if (drop > 2.7 && !me.up) return; // nobody walks off the Mizbeach, but he can jump
  if (me.up) { me.up = Math.max(.001, me.up + drop); me.eyeY -= drop; } me.x = x; me.z = z; me.y = f;
}
// Walks the player along set points, stopping to put blood on each corner.
function follow(dt) {
  const g = glide, q = g.pts[g.i]; if (!q) { glide = null; pose = null; g.done(); setTimeout(() => waiting.splice(0).forEach(f => f()), 1500); me.speed = 0; return; }
  if (g.wait > 0) { g.wait -= dt; me.speed = 0; pose = 'reach'; act = { show: 'dab', key: 'dab' + g.i, aim: plan.horn(me.x, me.z) }; actK = 1 - g.wait / 1.6; if (g.wait <= 0) { pose = act = null; g.i++; } return; }
  const dx = q[0] - me.x, dz = q[1] - me.z, l = Math.hypot(dx, dz), v = Math.min(l, 16 * dt), goal = Math.atan2(-dx, -dz), last = g.pts[g.i - 1]; me.speed = 14; me.x += dx / (l || 1) * v; me.z += dz / (l || 1) * v; const turn = Math.atan2(Math.sin(goal - me.face), Math.cos(goal - me.face)); me.face += turn * Math.min(1, dt * 8); ctl.yaw += Math.atan2(Math.sin(goal - ctl.yaw), Math.cos(goal - ctl.yaw)) * Math.min(1, dt * 1.6);
  const y = phys.floor(me.x, me.z, 1e5); me.y = q[2] != null && last?.[2] != null ? q[2] : y ?? me.y; me.eyeY += (me.y - me.eyeY) * Math.min(1, dt * 10); if (l < .15) { if (q[3]) { g.wait = 1.6; me.face = Math.atan2(me.x - plan.spots.altarFire.x, me.z - plan.spots.altarFire.z); } else g.i++; }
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
  const z = phys.zone(me.x, me.z)?.id, inH = z === 'heichal' && me.x < -98, inG = z === 'gazis'; inside = inH ? 'heichal' : inG ? 'gazis' : ''; const n = lamps.filter(l => l.visible).length;
  if (z === 'gazis') { glow.position.set(plan.gazis.x, plan.gazis.y + 11, plan.gazis.z); glow.intensity = 130; glow.color.set('#ffe2b4'); } else { glow.position.set(-116, plan.levels.UL + 11, plan.lamps[3].z - 5); glow.intensity = 90 + n * 30 + (calm ? 0 : Math.sin(t * 9) * 5); glow.color.set('#ffb866'); }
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
  else if (w) { cam.position.set(53, plan.levels.EN + eye, 80); cam.lookAt(-76, 52, 66); } // standing in the Ezras Nashim at eye height
  else if (perf?.z?.shots && staged()) {}
  else if (first || ctl.zoom < 2) { body.visible = false; const down = poseAmt * (body.userData.last === 'bow' ? .75 : .3); cam.position.set(me.x, me.eyeY + me.up + eye * (1 - down - .19 * me.low), me.z); cam.rotation.set(ctl.pitch - down, ctl.yaw, 0, 'YXZ'); }
  else { // behind the shoulder, pulled in when a wall is in the way
    const yaw = ctl.yaw + poseAmt * .95, rise = Math.min(1, Math.max(0, ctl.zoom - 9) / 27) * (1 - poseAmt), pit = Math.max(-1.3, ctl.pitch - poseAmt * .12 - rise * .42), // from further off, the view also comes from higher up
       cp = Math.cos(pit - .1), bx = Math.sin(yaw) * cp, bz = Math.cos(yaw) * cp, by = -Math.sin(pit - .1), hx = me.x + Math.cos(yaw) * .7, hz = me.z - Math.sin(yaw) * .7, hy = me.eyeY + me.up * .55 + eye * (1.02 - .12 * me.low); let d = 0; const far = ctl.zoom + (Math.min(ctl.zoom, zoomTo) - ctl.zoom) * poseAmt; while (d < far && !phys.inside(hx + bx * (d + .3), hy + by * (d + .3), hz + bz * (d + .3))) d += .3;
    near = d < near ? d : near + (d - near) * .08; body.visible = near > 1.3; cam.position.set(hx + bx * near, hy + by * near, hz + bz * near); cam.rotation.set(pit, yaw, 0, 'YXZ'); } // it swings to the side while the player acts, so the hands can be seen
  if (w && !(goral.on && mode === 'play')) body.visible = false;
  // the shadow box follows whatever is being looked at, snapped to texels so edges do not crawl
  cam.getWorldDirection(look); const far = !!w && !!w.pos, roofed = !far && prefs.roof === 'all' && !(phys.zone(cam.position.x, cam.position.z)?.id !== 'har'), R = far ? 190 : roofed ? 200 : 85, c = v.copy(cam.position).addScaledVector(look, far ? 150 : roofed ? 120 : 50), px = 2 * R / sun.shadow.mapSize.x; c.y = far ? 20 : me.y; c.x = Math.round(c.x / px) * px; c.z = Math.round(c.z / px) * px;
  sun.target.position.copy(c); sun.position.copy(c).addScaledVector(sky.dir, 420); const s = sun.shadow.camera; if (s.right !== R) { s.left = s.bottom = -R; s.right = s.top = R; s.near = 10; s.far = 900; s.updateProjectionMatrix(); }
  sky.mesh.position.copy(cam.position); meshes.userData.update(cam.position);
  const want = inside === 'heichal' && !w ? 1.02 : inside && !w ? .95 : roofed ? 1.5 : .92; post.exposure += (want - post.exposure) * (w ? 1 : .06); // eyes adjust under the roof
  if (bark) { cam.updateMatrixWorld(); v.copy(bark.p.position); v.y += 3.9 * scale; v.project(cam); const b = document.getElementById('bubble'), w = b.offsetWidth / 2 + 10; b.style.transform = `translate(${Math.max(10, Math.min(innerWidth - 2 * w + 10, (v.x + 1) / 2 * innerWidth - w + 10))}px,${Math.max(80, (1 - v.y) / 2 * innerHeight - b.offsetHeight - 8)}px)`; b.style.visibility = v.z > 1 ? 'hidden' : ''; }
  const e = document.getElementById('mark'); if (!guide.group.visible) { e.hidden = true; return; }
  cam.updateMatrixWorld(); const m = guide.drop.position, q = v.copy(m).project(cam), behind = q.z > 1, mx = 1 - 70 / innerWidth, out = behind || Math.abs(q.x) > mx || Math.abs(q.y) > .9; let x = behind ? -Math.sign(q.x || 1) * mx : Math.max(-mx, Math.min(mx, q.x)), y = behind ? 0 : Math.max(-.5, Math.min(innerWidth <= 760 ? 1 - 400 / innerHeight : .72, q.y + .17));
  e.hidden = false; e.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px)`; e.lastElementChild.textContent = T(`${Math.round(Math.hypot(m.x - me.x, m.z - me.z))} ${Math.round(Math.hypot(m.x - me.x, m.z - me.z)) === 1 ? 'amah' : 'amos'}`); e.firstElementChild.textContent = out ? (x < 0 ? '◀' : '▶') : '';
}
function size() { gl.setPixelRatio(ratio); gl.setSize(innerWidth, innerHeight, false); post.size(innerWidth, innerHeight, ratio); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 80 : 66; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size(); build(); newMission(); spawn();

let last = 0, slow = 0, seen = 0;
function frame(now) { const raw = (now - last) / 1000; last = now; post.time = calm ? 0 : t; const dt = Math.min(.05, raw); step(dt); camera(); post.render();
  // Slower machines step down one thing at a time: contact shadows, then glow, then sharpness.
  frames++; if (mode !== 'play') { seen = 0; slow = 0; } else if (++seen > 60 && raw < .5) { slow = slow * .95 + raw * .05; if (slow > .03 && frames % 90 === 0) { if (post.quality) post.quality--; else if (ratio > .8) ratio *= .82; else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.setScalar(1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } size(); } } }
const api = window.__game = { fire: () => fire, people, talkTo, folk: () => folk, walkers: () => walkers, perf: () => perf, acts, sheep: () => sheep, goral, games, day, sound, fx: Object.assign(fx, { reset() { perf = act = pose = null; acting = 0; } }), choice, deeds, nav: () => nav, def: () => def, glide: () => glide, seed: v => { seed = v; drawMission(); build(); newMission(); spawn(); }, post, me, ctl, prefs, step, plan: () => plan, mission: () => mission, camera, tour(v) { tour = v && { view: v }; }, floor: (x, z) => phys.floor(x, z, 200, 0) ?? 0, render() { camera(); post.render(); }, stop() { gl.setAnimationLoop(null); }, info: gl.info };
const boot = d => { if (d?.role && (d.role !== choice.role.id || d.seed !== seed)) { choice.role = ROLES.find(r => r.id === d.role); seed = d.seed; drawMission(); build(); newMission(); spawn(); } home(); if (d?.mission && d.mission.i >= 0) { mode = 'play'; document.body.dataset.mode = 'play'; ui.close(); Object.assign(me, d.me); me.eyeY = me.y; ctl.yaw = me.face = d.yaw; if (mission.load(d.mission)) { sheepAt = d.sheepAt; placeLamb(); } else { spawn(); mission.go(0); } ui.score(mission); dress(); } mats.ready.then(() => { document.getElementById('load').hidden = true; }); if (!location.hash.includes('still')) gl.setAnimationLoop(frame); };
self.claude?.hot?.snapshot?.(() => ({ role: choice.role.id, seed, me: { x: me.x, y: me.y, z: me.z }, yaw: ctl.yaw, sheepAt, mission: mission?.save() }));
self.claude?.hot?.ready ? self.claude.hot.ready(boot) : boot();
