// The Menorah in the morning: some lamps still burn and some went out. Which ones to clean, and where the fire for each may come from. Follows the Rambam, who says that the middle lamp is the western one.
import { T } from '../engine/lang.js';
import { shuffle, sefaria, looks, pads as makePads, later, remark, tally, hints as makeHints, tall } from './kit.js';
const TM = 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings';
export const SRC = { clean: ['Rambam, Temidin Umusafin 3:12', sefaria(TM, '3.12')], fire: ['Rambam, Temidin Umusafin 3:13-14', sefaria(TM, '3.13-14')], five: ['Rambam, Temidin Umusafin 3:16-17', sefaria(TM, '3.16-17')], west: ['Rambam, Beis Habechirah 3:8', sefaria('Mishneh_Torah%2C_The_Chosen_Temple', '3.8')], mishnah: ['Mishnah Tamid 3:9', sefaria('Mishnah_Tamid', '3.9')] };
const HINTS = [{ id: 'which-flame-hint-1', text: 'One of the seven is not like the others.' }, { id: 'which-flame-hint-2', text: 'There is always a fire that never goes out. It is outside.' }, { id: 'which-flame-hint-3', text: 'Nobody does all seven at once. After five, somebody outside is waiting.' }];
const GREET = [{ id: 'which-flame-1', text: 'You again? Somebody runs up and down a lot this morning.' }, { id: 'which-flame-2', text: 'Mind the steps. I say it to everybody, and I am the one who trips.' }, { id: 'which-flame-3', text: 'Is it warm in there? It is not warm out here.' }], MID = 3, MORNINGS = 4;
export default {
  id: 'which-flame', music: 'puzzle', name: 'Which flame?', what: 'Some of the Menorah’s lamps went out. Work out how to put it right', goal: 'Put the Menorah in order', kind: 'puzzle', role: 'kohen',
  start(api) {
    looks(api); const { THREE } = api, wait = later(), L = api.plan.lamps, UL = api.plan.levels.UL, scene = api.group.parent, r = api.rand;
    // The engine draws its own seven flames. They are put out while this game shows which lamps burn.
    const own = scene.children.filter(o => o.isMesh && L.some(l => Math.abs(l.x - o.position.x) + Math.abs(l.z - o.position.z) + Math.abs(l.y + .16 - o.position.y) < .02)), geo = new THREE.SphereGeometry(.075, 12, 12).scale(1, 2.1, 1).translate(0, .06, 0), mat = new THREE.MeshBasicMaterial({ color: '#ffd27a' });
    const flames = L.map(l => { const m = new THREE.Mesh(geo, mat); m.position.set(l.x, l.y + .16, l.z); api.group.add(m); return m; }), glow = new THREE.PointLight('#ffb45c', 0, 26, 1.5); glow.position.set(L[MID].x + 1, L[MID].y + 1, L[MID].z); api.group.add(glow); const carried = new THREE.Mesh(geo, mat); carried.visible = false; api.group.add(carried);
    const greet = shuffle(GREET, r); let day = 0, lamps = [], chosen = null, fire = false, before = 0, wentOut = false, trips = 0, errors = 0, busy = false, over = false, t = 0;
    api.crowd(false); api.walk(false); api.put(-112, L[0].z - 12, Math.PI / 2); const cam = () => { const p = tall(); api.camera({ pos: [L[MID].x + (p ? 7.6 : 5.6), L[MID].y + (p ? 1.6 : 1.2), L[MID].z], look: [L[MID].x, L[MID].y - (p ? 1.5 : .55), L[MID].z] }); }; cam();
    const help = makeHints(api, HINTS), pads = makePads(api, [ // seen from the front, the southern lamp is on the left
      ...L.map((_, i) => ({ id: `lamp${i}`, text: '', big: '●', key: `Digit${7 - i}`, label: String(7 - i), side: 'lamp', press: () => lamp(i) })).reverse(),
      { id: 'next', text: 'Fire from another lamp', key: 'KeyA', side: 'way', press: () => light('next') }, { id: 'out', text: 'Fire from the outer Mizbeach', key: 'KeyS', side: 'way', press: () => light('out') }, { id: 'small', text: 'Bring a little lamp to it', key: 'KeyD', side: 'way', press: () => light('small') },
      { id: 'leave', text: 'Go out to the Azarah', key: 'KeyG', side: 'way', press: leave }, { id: 'hint', text: 'Ask for a hint', key: 'KeyH', side: 'way', press: () => help.ask() } ]), sum = tally(api, pads);
    function morning() {
      day++; const out = [[0, 5], [MID, 1], [0, 1, 2, 3, 4, 5, 6], shuffle([0, 1, 2, 4, 5, 6], r).slice(0, 3).concat(r() < .7 ? MID : [])][day - 1]; if (day < 3) { const k = Math.floor(r() * 3); if (day === 1) { out[0] = k; out[1] = 4 + k; } else out[1] = [0, 1, 2, 4, 5, 6][Math.floor(r() * 6)]; }
      lamps = L.map((_, i) => ({ on: !out.includes(i), clean: false, done: false })); chosen = null; fire = false; wentOut = false; draw();
    }
    const count = () => lamps.filter(l => l.done).length;
    function draw() { lamps.forEach((l, i) => { flames[i].visible = l.on; pads.set(`lamp${i}`, { hot: chosen === i }); const e = document.querySelector(`#pads [data-id=lamp${i}]`); e.classList.toggle('lit', l.on); e.classList.toggle('done', l.done); }); carried.visible = fire; glow.intensity = 14 + 14 * lamps.filter(l => l.on).length; const picking = chosen != null; for (const k of ['next', 'out', 'small']) pads.set(k, { hidden: !picking }); pads.set('leave', { hidden: picking }); pads.set('hint', { hidden: picking }); api.banner(`Morning ${day} of ${MORNINGS}`, picking ? 'Clean, with new oil. Where does its fire come from?' : `${count()} of 7 lamps in order`); }
    const bad = (id, text, src, should) => { errors++; sum.wrong(id, should); api.fx('wrong', { vol: .5 }); remark(api, wait, text, src); };
    function lamp(i) {
      const l = lamps[i], id = `lamp${i}`; if (busy || over || l.done) return; if (chosen === i) { chosen = null; return draw(); }
      if (count() === 5 && !wentOut) { chosen = null; draw(); return bad(id, 'Stop at five. Another avodah comes in between, and then somebody comes back for the last two. That way the whole Azarah notices.', [SRC.five], ['leave']); }
      if (l.on) { l.done = true; api.fx('oil'); api.fx('pour', { vol: .4 }); sum.right(id); chosen = null; draw(); return after(); } // it still burns: he only puts it right
      if (!l.clean) { l.clean = true; api.fx('scrape', { vol: .5 }); wait(.35, () => api.fx('pour', { vol: .5 })); } chosen = i; draw();
    }
    function light(how) {
      if (chosen == null || busy) return; const i = chosen, l = lamps[i], any = lamps.some(q => q.on);
      if (how === 'small') return bad('small', 'No. The lamps are fixed in the Menorah, and to light one from an ordinary little lamp is a disgrace to it.', [SRC.fire], [i === MID || !any ? 'out' : 'next']);
      if (how === 'next') { if (i === MID) return bad('next', 'Not this one. The western lamp takes its fire only from the outer Mizbeach.', [SRC.fire, SRC.west], ['out']); if (!any) return bad('next', 'From which one? They are all out.', [SRC.fire], ['out']); sum.right('next'); return kindle(i); }
      if (fire) { sum.right('out'); return kindle(i); } sum.right('out'); trips++; go(() => { fire = true; kindle(i); });
    }
    function kindle(i) { const l = lamps[i]; l.on = l.done = true; chosen = null; fire = false; api.fx('flare', { vol: .5 }); draw(); after(); }
    function go(then) { busy = true; pads.show(false); api.fx('step'); api.banner('In the Azarah', 'He takes fire from the outer Mizbeach'); wait(.5, () => api.fx('scoop')); wait(1.5, () => { busy = false; pads.show(true); then(); }); }
    function leave() {
      if (busy || over) return; const n = count(); if (n < 5) return bad('leave', n ? 'Not yet. He does five lamps before he goes out.' : 'You have only just come in.', [SRC.five]);
      if (wentOut || n > 5) return; wentOut = true; sum.right('leave'); busy = true; pads.show(false); api.fx('gate', { vol: .4 }); api.banner('In the Azarah', 'Another avodah is done now'); const g = greet[(day - 1) % greet.length]; api.say(g.text); api.speak(g.text); wait(2.6, () => { busy = false; pads.show(true); draw(); });
    }
    function after() {
      if (count() < 7) return; busy = true; api.fx('chime'); api.banner(`Morning ${day} of ${MORNINGS}`, 'All seven are in order'); wait(1.8, () => { busy = false; if (day < MORNINGS) return morning(); over = true; pads.show(false);
        const medal = !errors && !help.n ? 'gold' : errors <= 2 && help.n < 3 ? 'silver' : errors <= 7 ? 'bronze' : null;
        api.finish({ medal, title: 'The Menorah is in order', lines: ['A lamp that went out gets a new wick and new oil, half a log. One that still burns is only put right.', 'The western lamp is lit only from the outer Mizbeach. The others may be lit from each other.', 'Five first, then another avodah, and then the last two.', errors ? `You made ${errors} ${errors === 1 ? 'mistake' : 'mistakes'} in ${MORNINGS} mornings.` : `${MORNINGS} mornings without one mistake.`, 'This follows the Rambam, who says that the middle lamp is the western one, and that lamps are lit in the morning, too. Others disagree. The Mishnah describes the order in another way.'], src: Object.values(SRC), score: sum.points, show: `${sum.points} points` }); });
    }
    api.ask('Which flame?', 'It is morning. You won the lottery for the Menorah, and you come in with the golden jug. Some lamps still burn, and some went out in the night.', [{ text: 'Go up the three steps', go: morning }], 'Choose a lamp to work on it. Nobody will tell you the rules unless you ask.', [SRC.mishnah]);
    return { tick(dt) { t += dt; wait.tick(dt); cam(); flames.forEach((f, i) => { if (!api.calm) f.scale.y = 1 + Math.sin(t * 11 + i * 2) * .1; }); for (const o of own) o.visible = false; }, end() { for (const o of own) o.visible = true; geo.dispose(); mat.dispose(); }, debug: () => ({ day, lamps, chosen, count: lamps.length ? count() : 0, wentOut, errors, busy, own: own.length }) };
  },
};
