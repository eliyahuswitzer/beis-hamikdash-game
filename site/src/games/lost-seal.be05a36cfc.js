// A puzzle: a man paid for his nesachim and lost the seal. Looking harder does not help. The money and the seals are compared in the evening, and that is the answer.
import * as THREE from '../../vendor/three.module.min.js';
import { toward, deck, sefaria, looks, pads as makePads, allowed } from './kit.js';
export const SRC = { lost: ['Mishnah Shekalim 5:5', sefaria('Mishnah_Shekalim', '5.5')], evening: ['Mishnah Shekalim 5:4', sefaria('Mishnah_Shekalim', '5.4')], day: ['Rambam, Klei Hamikdash 7:12', sefaria('Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein', '7.12')] };
const HINTS = [{ id: 'lost-seal-hint-1', text: 'Look closely at any seal before you use it. What day is it today?' }, { id: 'lost-seal-hint-2', text: 'If he paid and never used it, where is his money now?' }, { id: 'lost-seal-hint-3', text: 'Yochanan and Achiyah sit down together every evening. There is a bench over there.' }];
const FINDS = [{ id: 'lost-seal-10', text: 'A sandal strap. Just the one.' }, { id: 'lost-seal-11', text: 'Half a date. Somebody was saving it.' }, { id: 'lost-seal-12', text: 'A list: oil, flour, and “ask Mother what else”.' }, { id: 'lost-seal-13', text: 'A very surprised beetle.' }];
export default {
  id: 'lost-seal', music: 'puzzle', name: 'The lost seal', what: 'A man lost what he paid for. Work out how he can get it back', goal: 'Help the man who lost his seal', kind: 'puzzle', role: 'yisrael',
  start(api) {
    looks(api); const { seals, achiyah } = api.plan.spots, EN = api.plan.levels.EN, D = Math.PI, luck = api.rand() < .6, finds = deck(FINDS, api.rand), mean = allowed(api);
    let accused = 0, hints = 0, old = false, seen = false, asked = false, tried = false, met = false, done = false, near = null, looked = 0, minutes = 0;
    api.crowd(false); api.arrow(null); api.put(48, 67, -D / 2);
    const man = api.person('man', 5, { x: 56, z: 66, face: D / 2 }), other = api.person('man', 24, { x: 112, z: 84, face: 0 }), yochanan = api.person('levi', 6, { x: seals.x, z: 37.2, face: D }), keeper = api.person('levi', 9, { x: achiyah.x, z: 37.2, face: D }), aunt = api.person('woman', 3, { x: 96, z: 98, face: D });
    // The bench where the player can wait.
    const bench = { x: 60, z: 82 }, wood = new THREE.MeshStandardMaterial({ color: '#7a5230', roughness: .8 }); for (const [w, h, d, x, y] of [[7, .3, 1.7, 0, 1.25], [.4, 1.1, 1.5, -2.8, .55], [.4, 1.1, 1.5, 2.8, .55]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(bench.x + x, EN + y, bench.z); m.castShadow = m.receiveShadow = true; api.group.add(m); }
    const spots = [
      { p: man, verb: 'Talk to him', go: talkMan }, { p: other, verb: 'Talk to him', go: talkOther }, { p: { x: seals.x, z: 41 }, who: yochanan, verb: 'Talk to Yochanan', go: talkYochanan }, { p: { x: achiyah.x, z: 41 }, who: keeper, verb: 'Talk to Achiyah', go: talkKeeper }, { p: aunt, verb: 'Talk to her', go: talkAunt }, { p: bench, verb: 'Sit down', go: sit },
      ...[[66, 52], [104, 54], [80, 78], [124, 66]].map(([x, z]) => ({ p: { x, z }, verb: 'Look around here', look: true, go: search })) ];
    const pads = makePads(api, [{ id: 'hint', text: 'Ask for a hint', key: 'KeyH', side: 'hint', press: hint }]);
    const box = (who, text, opts, src) => api.ask(who, text, opts, null, src), back = { text: 'I will think about it.', go() {} };
    api.ask('The lost seal', 'It is a weekday in the Ezras Nashim. A man is turning out his sleeves, one after the other, for the third time.', [{ text: 'See what is wrong', go: () => man.say('My seal! I had it. I paid for it, and now it is gone.') }], 'Walk around, talk to people and look at things. There are no arrows this time.');
    function hint() { if (done) return; const h = HINTS[Math.min(hints, 2)]; hints++; api.say(h.text); if (hints >= 3) { api.arrow({ ...bench, r: 3 }); } }
    function accuse(who) { accused++; api.fx('gasp', { vol: .5 }); who.act('point', .7); setTimeout(() => who.act(null), 1500); }
    function talkMan() {
      met = true; const opts = [{ text: 'When did you see it last?', go: () => { man.say('I paid Yochanan and he gave me a seal that says “kid”. Then I met my cousin, and we talked. We talked a lot.'); } }];
      if (old) opts.unshift({ text: 'Here, take this seal. Somebody found it.', go: () => { tried = true; old = false; man.say('That is it! Or its brother. Come, to Achiyah!'); man.go([[achiyah.x - 4, 46], [achiyah.x, 42.5]], 9).then(() => { keeper.say('This one says the third day. Today is the fourth. Where did you get it?'); seen = true; api.fx('wrong', { vol: .5 }); setTimeout(() => man.go([[achiyah.x - 8, 52], [56, 66]], 6), 2600); }); } });
      if (mean) opts.push({ text: 'I am sure that somebody took it. Him, over there!', go: () => { accuse(other); other.say('Me? I am standing here with my own hands in my own sleeves!'); } });
      if (asked) opts.unshift({ text: 'Don’t look any more. Wait until the evening.', go: () => man.say('Until the evening? Fine. I will wait. I will wait very loudly.') });
      box('The man who lost his seal', looked > 1 ? 'You are still looking? You are a good person. My cousin went home.' : 'Somebody took it. I am sure. Well, almost sure. I paid good money for it!', [...opts, back], SRC.lost);
    }
    function talkOther() {
      if (old || tried) return void other.say(tried ? 'It did not work? Strange. It worked in my head.' : 'No need to thank me. Well, a little.');
      box('A helpful man', 'He lost a seal? What luck, I found one! It says “kid” and everything. Take it, take it. Achiyah is busy, he will never look.', [{ text: 'Let me look at it first.', go: () => { seen = true; api.ask('The seal', 'It says “kid”. Under that, in smaller letters, it says “the third day”.', [{ text: 'Today is the fourth day. No, thank you.', go: () => { other.say('Days! They write days on them now?'); api.fx('chime', { vol: .4 }); } }, { text: 'Take it anyway', go: () => { old = true; api.fx('tap'); } }], null, SRC.day); } }, { text: 'Thank you! I will bring it to him.', go: () => { old = true; api.fx('tap'); other.say('Tell him that it was me. Or better, don’t.'); } }, ...(mean ? [{ text: 'You are the thief!', go: () => { accuse(other); other.say('A thief brings things back? What kind of a thief is that?'); } }] : []), back], SRC.day);
    }
    function talkYochanan() {
      box('Yochanan, over the seals', 'He paid me, that is true, I remember the talking. But I can’t give a second seal for one payment. If I did that for everybody, I would be paying for it myself.', [
        { text: 'So where is his money now?', go: () => { asked = true; api.ask('Yochanan, over the seals', 'In the box, with everybody’s. In the evening I bring the money and Achiyah brings the seals that he received, and we put them side by side.', [{ text: 'And if there is more money than seals?', go: () => { yochanan.say('Now you are thinking like a treasurer.'); api.fx('chime', { vol: .4 }); } }, back], null, SRC.evening); } },
        { text: 'Could he pay a second time?', go: () => yochanan.say('He could. But then he would have paid twice, and he told me already what he thinks of paying once.') },
        ...(mean ? [{ text: 'Perhaps you never gave it to him.', go: () => { accuse(yochanan); yochanan.say('I have been sitting here since the morning, and I have a very good memory for faces. Yours too, now.'); } }] : []), back ], SRC.evening);
    }
    function talkKeeper() { box('Achiyah, over the nesachim', 'With a seal, he gets his wine, oil and flour at once. Without a seal, I have only a man with a story. The stories are very good here.', [{ text: 'What do you do with the seals?', go: () => { asked = true; keeper.say('I keep every one of them until the evening. Then we count, Yochanan and I.'); } }, ...(old ? [{ text: 'Here is a seal.', go: () => { old = false; tried = seen = true; api.fx('wrong', { vol: .5 }); keeper.say('The third day. And today is the fourth. This is exactly why we write the day on them.'); } }] : []), back], SRC.day); }
    function talkAunt() { aunt.say(asked ? 'Evening comes by itself. It is the one thing here that nobody has to stand in line for.' : 'Young people run around. When I lose something, I sit down. You would be surprised.'); }
    function search() { looked++; const f = finds(); api.fx('rustle'); near.used = true; api.say(f.text); if (looked === 3) man.say('Did you look under the thing? And behind the other thing?'); }
    function sit() {
      if (!met) return void api.say('It is a good bench. But there is a man over there who needs help.');
      api.ask('The bench', 'It is a good bench. You can see both desks from here.', [{ text: 'Rest for a moment', go: () => { minutes++; api.say(minutes > 1 ? 'Another moment goes by. The man looks in his sleeve again.' : 'A moment goes by. The line at the desks moves a little.'); } }, { text: 'Wait here until the evening', go: evening }, { text: 'Get up', go() {} }]);
    }
    function evening() {
      done = true; pads.show(false); api.button(null); api.arrow(null); api.walk(false); api.light(11.6); api.fx('coins'); const mid = (seals.x + achiyah.x) / 2, tall = innerWidth < innerHeight;
      yochanan.put(mid - 1.6, 43, -D / 2); keeper.put(mid + 1.6, 43, D / 2); man.put(mid - 4.2, 45, -D / 2 - .4); api.put(mid + 4, 45.4, D / 2 + .4); aunt.remove(); other.put(mid + 9, 54, .5); api.camera({ pos: [mid + 1, EN + (tall ? 6 : 4.6), tall ? 56 : 52.5], look: [mid, EN + 2.1, 43] });
      api.ask('Evening', 'Everybody else has gone home. Yochanan pours out the money and Achiyah lays the seals in rows. They count. They look at each other, and they count again.', [{ text: 'Well?', go: result }], null, [SRC.evening, SRC.lost]);
    }
    function result() {
      const medal = accused ? (accused > 1 ? null : 'bronze') : hints > 1 || tried ? 'silver' : 'gold';
      if (luck) { api.fx('win'); man.act('reach', .8); } else api.fx('cloth');
      api.finish({ medal, title: luck ? 'There is money for one seal too many' : 'The money and the seals match', lines: [
        luck ? 'Exactly the price of one “kid”. So he paid and nobody used his seal, and Achiyah gives him his nesachim.' : 'There is no money left over, so somebody’s seal was used for every payment. He doesn’t get nesachim for the lost one. But you found out properly, and that was the puzzle.',
        ...(luck ? ['He finds the seal on his way home, of course. It was in the other sleeve.'] : ['He says that he will tie the next one to his cousin.']),
        accused ? 'You blamed somebody who had done nothing. He is owed an apology.' : 'You didn’t blame anybody.', ...(tried ? ['The found seal was from another day. The day is written on each seal because of cheats.'] : seen ? ['You saw that the found seal had the wrong day on it.'] : []), 'Where the two of them sat isn’t written, so their places here are a guess.' ], src: [SRC.lost, SRC.evening, SRC.day], score: medal === 'gold' ? 3 : medal === 'silver' ? 2 : 1, show: 'Solved' });
    }
    // While they talk, the view is from the side, so that both faces can be seen above the panel.
    let away = false; function aside(p) { const a = api.me, l = Math.hypot(a.x - p.x, a.z - p.z) || 1, nx = -(a.z - p.z) / l, nz = (a.x - p.x) / l, s = nz >= 0 ? 1 : -1, mx = (a.x + p.x) / 2, mz = (a.z + p.z) / 2, y = api.floor(p.x, p.z), v = innerWidth < innerHeight; api.camera({ pos: [mx + nx * s * (v ? 13 : 9), y + 4.6, mz + nz * s * (v ? 13 : 9)], look: [mx, y + (v ? .9 : 2), mz] }); away = true; }
    function tick() {
      if (away) { away = false; if (!done) api.camera(null); } if (done) return; let best = null, d = 5; for (const s of spots) { if (s.used) continue; const l = Math.hypot(s.p.x - api.me.x, s.p.z - api.me.z); if (l < d) { d = l; best = s; } }
      if (best !== near) { near = best; api.button(best ? best.verb : null, best ? () => { const p = best.who || best.p; if (p.face) { toward(api, p); aside(p); } best.go(); } : null); }
      api.banner('The lost seal', met ? 'Find a way for him to get his nesachim' : 'Help the man who lost his seal');
    }
    return { tick, debug: () => ({ near: near?.verb, accused, hints, old, asked, met, done, luck, spots: spots.map(s => [s.p.x, s.p.z, s.verb]) }) };
  },
};
