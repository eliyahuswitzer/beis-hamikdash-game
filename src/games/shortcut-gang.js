// The gate of Har Habayis. Some people come in with a staff, shoes, a money belt or dusty feet, and some only want a shortcut.
import * as THREE from '../../vendor/three.module.min.js';
import { T } from '../engine/lang.js';
import { clamp, deck, shuffle, sefaria, el, looks, pads as makePads, later, remark, tally } from './kit.js';
export const SRC = { rule: ['Rambam, Beis Habechirah 7:2', sefaria('Mishneh_Torah%2C_The_Chosen_Temple', '7.2')], mishnah: ['Mishnah Berachos 9:5', sefaria('Mishnah_Berakhot', '9.5')] };
export const THINGS = {
  staff: { name: 'His staff', said: [{ id: 'shortcut-gang-1', text: 'What staff? This is a very straight friend of mine.' }, { id: 'shortcut-gang-6', text: 'It holds me up. Fine, I will hold myself up.' }], in: 'He went in with his staff.' },
  shoes: { name: 'His shoes', said: [{ id: 'shortcut-gang-4', text: 'My wife said to take off my shoes. My wife is always right. I was getting to it.' }, { id: 'shortcut-gang-7', text: 'They are new. I wanted somebody to notice.' }], in: 'He went in with his shoes on.' },
  belt: { name: 'His money', said: [{ id: 'shortcut-gang-8', text: 'That is not money. That is my retirement.' }, { id: 'shortcut-gang-9', text: 'I forgot that it was there. I counted it only twice today.' }], in: 'He went in with his money.' },
  dust: { name: 'Dusty feet', said: [{ id: 'shortcut-gang-2', text: 'The dust is from Yericho. It has sentimental value.' }, { id: 'shortcut-gang-10', text: 'You should have seen them before I wiped them.' }], in: 'He went in with dust on his feet.' },
  cut: { name: 'A shortcut', said: [{ id: 'shortcut-gang-3', text: 'I am not cutting through. I am visiting, quickly, in a straight line.' }, { id: 'shortcut-gang-11', text: 'Around? Do you know how far around is?' }], in: 'He went in on one side and out on the other. You were his shortcut.' },
};
const GOOD = [{ id: 'shortcut-gang-20', text: 'I am going up to say thank you. It was a good year.' }, { id: 'shortcut-gang-21', text: 'First time here. Is it always this beautiful?' }, { id: 'shortcut-gang-22', text: 'My grandfather told me about this gate.' }, { id: 'shortcut-gang-23', text: 'I came to hear the Levi’im.' }, { id: 'shortcut-gang-24', text: 'I left everything with my brother. He has never been so popular.' }];
const CUT = [{ id: 'shortcut-gang-30', text: 'This is the quickest way to the north market, yes?' }, { id: 'shortcut-gang-31', text: 'In here, out over there. My donkey is meeting me on the other side.' }, { id: 'shortcut-gang-32', text: 'Shalom, shalom. I am only passing through.' }, { id: 'shortcut-gang-33', text: 'Which gate is closest to the fish? Any gate.' }];
const HURT = [{ id: 'shortcut-gang-5', text: 'I washed them twice. Do you want to count my toes?' }, { id: 'shortcut-gang-12', text: 'Me? I left it all at the bench. Go and look.' }, { id: 'shortcut-gang-13', text: 'I ironed for this, and you stop me?' }];
const COUNT = 20, EVERY = 5, LIVES = 3, PACE = [1, 1.25, 1.5, 1.75, 2, 2.25]; // people, people in a level, mistakes at the end before the gate closes, and how fast each level goes
export default {
  id: 'shortcut-gang', tone: 'silly', music: 'rush', name: 'The shortcut gang', what: 'Stand at the gate and spot who is not ready to go in', kind: 'troublemakers', role: 'yisrael',
  start(api) {
    const wait = later(); looks(api); const gx = 10, gz = api.plan.zones.find(z => z.id === 'har').z1 - 1, stop = [gx - .2, gz + 13], bench = api.plan.spots.bench, basin = api.plan.spots.basin, r = api.rand, says = Object.fromEntries(Object.entries(THINGS).map(([k, v]) => [k, deck(v.said, r)])), good = deck(GOOD, r), cuts = deck(CUT, r), hurt = deck(HURT, r);
    const card = el('div', 'g-card'), words = el('span'), bar = el('i'); card.append(words, bar); card.hidden = true; api.layer.append(card);
    // Who comes: seven who are ready, and thirteen who are not. Later some of them have two things wrong.
    const list = shuffle([...Array(7).fill([]), ['staff'], ['shoes'], ['belt'], ['dust'], ['cut'], ['cut'], ['cut'], ['staff', 'shoes'], ['belt', 'dust'], ['shoes', 'dust'], ['staff', 'belt'], ['staff'], ['belt']].slice(0, COUNT), r).sort((a, b) => Math.min(a.length, 2) * (r() < .6) - Math.min(b.length, 2) * (r() < .6));
    const std = (color, rough = .85) => new THREE.MeshStandardMaterial({ color, roughness: rough }), wood = std('#6d4728'), leather = std('#8a5a30'), hide = std('#3f2413'), dusty = new THREE.MeshStandardMaterial({ color: '#6e4f2b', roughness: 1 }), coin = std('#d8b56a', .4);
    let n = 0, now = null, stage = 'wait', right = 0, wrong = [], flash = 0, time = 0, nags = 0, more = false, lives = LIVES, first = null;
    api.walk(false); api.crowd(false); api.put(gx + 3, gz + 2.6, Math.PI); view(); const pads = makePads(api, [...Object.entries(THINGS).map(([id, t], i) => ({ id, text: t.name, key: `Digit${i + 1}`, side: 'pick', press: () => point(id) })), { id: 'ok', text: 'Go in', key: ['Digit6', 'Enter'], label: '6', side: 'pick', press: () => point('ok') }]), sum = tally(api, pads); sum.level(1, 1);
    api.ask('The shortcut gang', 'You are helping at the gate of Har Habayis today. Nobody goes in with a staff, with shoes on, with a money belt or coins tied in a cloth, or with dust on his feet. And nobody goes in just to get to the other side.', [{ text: 'Open the gate', go: () => { stage = 'open'; send(); } }], 'Look at each one from head to toe, and listen to him. Point out everything that is wrong, or let him in.', [SRC.rule, SRC.mishnah]);
    function view() { const tall = innerWidth < innerHeight, y = api.floor(stop[0], stop[1]); api.camera({ pos: [stop[0] + 1.3, y + 2.9, stop[1] - (tall ? 6.6 : 5.6)], look: [stop[0], y + (tall ? 1.7 : 1.95), stop[1]] }); }
    // Things in his hand, on his belt and on his feet, each on the bone that carries it.
    function dress(f, bad) {
      const u = f.g.userData, b = u.bones, on = {}, put = (k, geo, mat, to, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; to.add(m); (on[k] ||= []).push(m); return m; };
      if (bad.includes('staff')) { put('staff', new THREE.CylinderGeometry(.045, .038, 3.5, 8), wood, b.hR, .05, -.12, 0); put('staff', new THREE.SphereGeometry(.085, 12, 10), wood, b.hR, .05, 1.64, 0); }
      if (bad.includes('belt')) { if (r() < .5) { put('belt', new THREE.SphereGeometry(.17, 14, 12).scale(1, 1.15, .8), leather, b.hips, .3, -.12, .16); put('belt', new THREE.TorusGeometry(.07, .022, 6, 14).rotateX(Math.PI / 2), coin, b.hips, .3, .07, .16); } else { put('belt', new THREE.SphereGeometry(.15, 12, 10), std('#e9e0c8'), b.hL, .05, -.3, 0); put('belt', new THREE.ConeGeometry(.09, .16, 10), std('#e9e0c8'), b.hL, .05, -.12, 0); put('belt', new THREE.CylinderGeometry(.05, .05, .02, 12), coin, b.hL, .16, -.36, .05); } }
      for (const [k, mat, h] of [['shoes', hide, .17], ['dust', dusty, .11]]) if (bad.includes(k)) for (const l of [b.sL, b.sR]) { const len = -.86; put(k, new THREE.CapsuleGeometry(.115, .3, 4, 10).rotateZ(Math.PI / 2).scale(1, h / .115 * .62, 1), mat, l, .1, len + (k === 'dust' ? .05 : 0), 0); put(k, new THREE.CylinderGeometry(k === 'dust' ? .1 : .108, k === 'dust' ? .115 : .118, k === 'dust' ? .34 : .2, 12), mat, l, 0, len + (k === 'dust' ? .22 : .14), 0); }
      if (bad.includes('dust')) for (const l of [b.sL, b.sR]) for (let i = 0; i < 14; i++) put('dust', new THREE.SphereGeometry(.03 + r() * .035, 6, 5), dusty, l, (r() - .4) * .5, -.94 + r() * .3, (r() - .5) * .4);
      return on;
    }
    function send() {
      if (n === COUNT && !more) return half(); if (more && lives <= 0) return end(); const step = Math.floor(n / EVERY), pace = PACE[Math.min(step, PACE.length - 1)]; if (step + 1 > sum.reached) sum.level(step + 1, pace);
      const bad = list[n] || extra(), i = [0, 2, 3, 6, 9, 10, 13, 16][n % 8] + (n > 7 ? 21 : 0), f = api.person('man', i, { x: gx + 1.5, z: stop[1] + 13, face: 0 }); const q = now = { f, bad: [...bad], on: dress(f, bad), here: false, left: 0, wait: 12 / pace, pace, any: false }; n++; const h = bad.includes('staff'); if (h) f.act('reach', .12);
      f.go([stop], 7 * pace).then(() => { q.here = true; q.left = q.wait; f.face(Math.PI * .02 - .1); const l = bad.includes('cut') ? cuts() : r() < .65 || !bad.length ? good() : null; speak(l ? l.text : 'Shalom.'); });
    }
    function speak(t) { words.textContent = `“${T(t)}”`; card.hidden = false; api.speak(t); }
    function away(q, path, speed = 7) { q.f.go(path, speed).then(() => q.f.remove()); now = null; wait((q.pause || .3) / q.pace, send); }
    function off(q, k) { for (const m of q.on[k] || []) m.visible = false; if (k === 'staff') q.f.act(null); }
    const inside = [[gx + .4, gz + 3], [gx + .4, gz - 6]];
    function point(id) {
      const q = now; if (stage !== 'open' || !q?.here) return;
      if (id === 'ok') { q.here = false; if (q.bad.length) { sum.wrong('ok', q.bad); miss(THINGS[q.bad[0]].in); return away(q, inside); } if (!q.any && !q.told) right++; sum.right('ok'); flash = .5; api.fx('chime', { vol: .4 }); card.hidden = true; return away(q, inside); }
      const at = q.bad.indexOf(id); if (at < 0) { sum.wrong(id, q.bad.length ? q.bad : ['ok']); if (!q.told) { q.told = true; miss(q.any || q.bad.length ? 'That was not it.' : 'He had done nothing wrong.'); } api.fx('gasp', { vol: .5 }); return speak(hurt().text); }
      q.bad.splice(at, 1); q.any = true; sum.right(id); api.fx('tap'); speak(says[id]().text); flash = .5; q.f.act('stoop', .5); wait(.6, () => { if (id !== 'staff') q.f.act(null); }); q.left = Math.max(q.left, 4);
      if (id === 'cut') { q.here = false; if (!q.told) right++; q.pause = 1.5; return away(q, [[gx + 9, stop[1] + 3], [gx + 26, stop[1] + 6]], 6); }
      off(q, id); if (id === 'dust') api.fx('splash', { vol: .5 }); if (id === 'belt') api.fx('coins'); q.fixed = (q.fixed || 0) + 1; if (!q.bad.length) { q.here = false; if (!q.told) right++; q.pause = 1.5; wait(1.5, () => { card.hidden = true; }); return away(q, id === 'dust' ? [[basin.x + 6, basin.z + 1]] : [[bench.x + 12, bench.z - 4]]); }
    }
    function miss(t) { wrong.push(t); if (more) lives--; flash = -.9; api.fx('wrong', { vol: .6 }); remark(api, wait, t, [SRC.rule]); }
    function tick(dt) {
      if (stage !== 'open') return; wait.tick(dt); view(); time += dt; const q = now; flash -= Math.sign(flash) * dt; if (Math.abs(flash) < .03) flash = 0; card.className = `g-card${flash > 0 ? ' good' : flash < 0 ? ' bad' : ''}${q?.here && q.left < 3 ? ' low' : ''}`; bar.hidden = !q?.here;
      if (q?.here) { q.left -= dt; bar.style.setProperty('--v', clamp(q.left / q.wait)); if (q.left <= 0) { q.here = false; nags++; sum.wrong(null, q.bad.length ? q.bad : ['ok']); miss(q.bad.length ? `You took too long. ${THINGS[q.bad[0]].in}` : 'He got tired of waiting, and went in by himself.'); away(q, inside); } }
      api.banner('The shortcut gang', more ? `${n} people. ${Math.max(0, lives)} mistakes left` : `${Math.min(n, COUNT)} of ${COUNT}. ${right} judged right`);
    }
    function extra() { const all = ['staff', 'shoes', 'belt', 'dust'], k = r(); return k < .25 ? [] : k < .45 ? ['cut'] : shuffle(all, r).slice(0, k < .7 ? 1 : k < .92 ? 2 : 3); }
    // After twenty the medal is settled. Whoever likes can go on, faster and faster, until three mistakes.
    function half() { first = right; stage = 'half'; card.hidden = true; api.ask('Twenty people', `You judged ${right} of ${COUNT} right, and you have ${sum.points} points. More people are coming, and they are in a hurry.`, [{ text: 'Keep going until three mistakes', go: () => { more = true; stage = 'open'; send(); } }, { text: 'Close the gate', go: end }]); }
    function end() { stage = 'done'; card.hidden = true; pads.show(false); const right = first, medal = right === COUNT ? 'gold' : right >= COUNT - 3 ? 'silver' : right >= COUNT * .6 ? 'bronze' : null; api.finish({ medal, title: medal === 'gold' ? 'Nobody got past you' : medal ? 'A good day at the gate' : 'It was a long day at the gate', lines: [`You judged ${right} of the first ${COUNT} people right.`, ...(more ? [`After them you went on to level ${sum.reached}, and ${n - COUNT} more people came.`] : []), ...(wrong.length ? [wrong.at(-1)] : ['The bench is now full of staffs, shoes and very straight friends.']), 'Whoever wants the other side walks around the outside. He may only go in for a mitzvah.', 'The rules are real. That somebody stood at the gate and checked is made up.'], src: [SRC.rule, SRC.mishnah], score: sum.points, show: `${sum.points} points` }); }
    return { tick, debug: () => ({ stage, here: !!now?.here, bad: now?.bad, n, right, wrong }) };
  },
};
