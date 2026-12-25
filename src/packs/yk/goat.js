// Talking to the goat on the long way. The man speaks, and the goat answers as a goat: it bleats, looks, tugs, stops, or eats something. What it means is what he makes of it.
// The jokes are about the man and what happens on the way, never about the goat of the avodah or what it carries. Toward the end he grows quiet.
import { S } from './stage.js';
import { MID } from './place.js';
import { W, X } from './way.js';
// say: what he tells it. goat: what it does, and does: how that looks. then: what he makes of it. calm: how much better it walks afterwards.
const TALK = {
  crowd: [
    { say: 'Don’t look down. I am not looking down either.', goat: 'peer', does: 'The goat looks down.', then: 'Well, one of us is brave.', calm: .2 },
    { say: 'They are not shouting at you. I think they are shouting at me.', goat: 'bleat', does: 'It bleats back at the whole crowd.', then: 'Thank you. I wanted to say that, but I am a polite person.', calm: .15 },
    { say: 'Easy, easy. We walk together, and nobody pulls anybody.', goat: 'near', does: 'It comes closer, and leans against your leg.', then: 'Good. You are doing better than I am.', calm: .35 }],
  city: [
    { say: 'Twelve mil. Have you ever walked twelve mil?', goat: 'stop', does: 'It stops, and looks back at the city.', then: 'I didn’t mean that you should think about it. I shouldn’t have said a number.', calm: 0 },
    { say: 'You see the important man behind us? He asked me if I slept well.', goat: 'bleat', does: 'It bleats, right at him.', then: 'I told him the same thing, in more words.', calm: .15 },
    { say: 'Look back once. You can see the whole Heichal from here.', goat: 'back', does: 'It turns its head, and stands still for a moment.', then: 'Yes. I also can’t stop looking.', calm: .25 }],
  near: [
    { say: 'Did you hear him? ‘Here is food, and here is water.’ I am fasting, and he is reading me a menu.', goat: 'eat', does: 'It pulls out a bush, and eats it in front of you.', then: 'That was not kind.', calm: .15 },
    { say: 'What do you think, are we walking too fast?', goat: 'tug', does: 'It pulls you to the side, toward something green.', then: 'I asked about the speed, not about the direction.', calm: .05 },
    { say: 'My wife made me wear a coat. A coat, for the desert.', goat: 'chew', does: 'It takes the end of your belt into its mouth.', then: 'Not that one! I need it, to walk home respectably.', calm: .1 }],
  hills: [
    { say: 'One more hill, and we will see the booth.', goat: 'stare', does: 'It looks at you for a long time.', then: 'Fine. I said that on the last hill too.', calm: .1 },
    { say: 'You have four legs and I have two. This isn’t fair.', goat: 'bleat', does: 'It bleats, and walks ahead of you.', then: 'And no modesty either.', calm: .2 },
    { say: 'It is getting hot. Walk in my shadow, there is enough of me.', goat: 'near', does: 'It really does walk into your shadow.', then: 'So you do listen. I will be careful what I say from now on.', calm: .35 }],
  carry: [
    { say: 'Comfortable up there?', goat: 'bleat', does: 'It bleats directly into your ear.', then: 'I will take that as a yes. That ear was the good one.', calm: .2 },
    { say: 'When I was small, my father carried me like this. We were going up for the regel.', goat: 'rest', does: 'It lays its head on your shoulder.', then: 'He never said that I was heavy. Now I understand what he was not saying.', calm: .3 },
    { say: 'Please don’t eat my beard.', goat: 'chew', does: 'It had not thought of that until now.', then: 'I have only myself to blame.', calm: .1 }],
  desert: [
    { say: 'Listen. No people, no birds. Only your feet and mine.', goat: 'peer', does: 'It lifts its head, and listens too.', then: 'I didn’t know that quiet could be so big.', calm: .3 },
    { say: 'All year I tell myself: tomorrow I will be a little better. And then it is tomorrow.', goat: 'stare', does: 'It looks at you, and doesn’t look away.', then: 'You are right. It is today.', calm: .2 },
    { say: 'There is a neighbor whom I still have to ask forgiveness from. I meant to do it before yesterday.', goat: 'stop', does: 'It stands still in the middle of the way.', then: 'I will go to him first, before I go home. Come, let us walk.', calm: .2 },
    { say: 'Everyone in Yerushalayim is thinking of us now, and nobody can see us.', goat: 'near', does: 'It walks close beside you.', then: 'That is how it is with most things that matter.', calm: .3 }],
  last: [
    { say: 'They will stop soon, and then it is only the two of us.', goat: 'near', does: 'It moves a little closer to you.', then: 'Yes. I would also like it better if they came along.', calm: .2 },
    { say: 'You never once asked me where we are going.', goat: 'peer', does: 'It looks ahead, along the way.', then: 'I ask that all the time. Today I just walk where I was told to walk.', calm: .2 },
    { say: 'I had a joke for this part of the way.', goat: 'stare', does: 'It waits.', then: 'I don’t need it any more.', calm: .1 }],
  alone: [
    { say: 'Come. Quietly now.', goat: 'near', does: 'It walks beside you, step for step.', then: '', calm: .5 },
    { say: 'I keep thinking that a person really can leave things behind, and go home without them.', goat: 'stare', does: 'It looks at you.', then: 'I hope that I will remember this tomorrow.', calm: .3 },
    { say: '…', goat: 'peer', does: 'Neither of you says anything. The wind comes up from below.', then: '', calm: .4 }],
};
const PAT = { say: null, text: 'Say nothing, and scratch it behind the ears', goat: 'near', does: 'It closes its eyes for a moment.', then: '', calm: .3 };
const PLACE = { gate: 'crowd', push: 'crowd', one: 'city', b2: 'near', three: 'near', b4: 'hills', b5: 'hills', lift: 'hills', b6: 'carry', seven: 'carry', b8: 'desert', b9: 'desert', two: 'desert', alone: 'last', wool: 'alone' };
const LINES = { eat: 'It has found something to eat. Talk to it, or just walk on.', stop: 'It stands still, and looks back. A good word may help.', tug: 'It wants to go somewhere else. A good word may help.' };
let mem = { said: [], calm: .3, told: 0 }, act = null, k = 0, wait = 12, turn = 0; // act: what it does now
export const memory = () => mem;
const start = (goat, s = 2.6) => { act = goat; k = s; };

// It walks after him on the rope. One that was spoken to walks beside him, and one that is uneasy stays behind, stops, tugs, and eats what it finds.
export function mood(w, S, dt) {
  const b = S.azazel, p = b.g.position, m = w.me, s = w.scale, open = m.x > W.x0 + 6, f = m.face, dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz), soft = (key, v, r = 4) => { b[key] += (v - b[key]) * Math.min(1, dt * r); };
  if (w.live && open && !act && m.speed > 6 && (wait -= dt * (1.5 - mem.calm)) < 0) { wait = 17 + Math.random() * 14; const l = mem.calm > .75 ? ['bleat'] : ['eat', 'stop', 'tug', 'bleat', 'eat'], a = l[Math.random() * l.length | 0]; start(a, 3.4); if (a === 'bleat') bleat(w); else if (LINES[a] && mem.told < 3) { mem.told++; w.ui.say(LINES[a]); } }
  if (act && ((k -= dt) < 0 || d > 17)) { act = null; } mem.calm = Math.max(.15, mem.calm - dt * .003);
  const face = Math.atan2(-dz, dx), side = Math.atan2(Math.sin(face - b.g.rotation.y), Math.cos(face - b.g.rotation.y)), still = ['eat', 'stop', 'stare', 'back'].includes(act);
  soft('low', act === 'eat' || act === 'chew' ? 1 : 0); soft('look', act === 'stare' || act === 'near' ? Math.max(-1.3, Math.min(1.3, side)) : act === 'stop' || act === 'back' ? 1.3 : 0, 3); soft('up', act === 'bleat' ? .8 + Math.sin(k * 16) * .25 : act === 'peer' ? .7 : 0, 7);
  b.speed = Math.max(4, (d - 2) * 3); if (still) { b.path = []; return; }
  if (act === 'tug') { b.speed = 7; b.path = d < 9 ? [[p.x + .6, p.z + (p.z < MID ? -1 : 1) * 3]] : []; return; }
  const by = open || act ? 2 : 0, back = act || mem.calm > .55 ? -1.5 : 1.6, x = by ? m.x + Math.cos(f) * by + Math.sin(f) * back : m.x, z = by ? m.z - Math.sin(f) * by + Math.cos(f) * back : m.z, far = Math.hypot(x - p.x, z - p.z); b.path = far > (by ? .8 : 3 * s) ? [[x, z]] : []; if (by) { b.speed = Math.max(3, far * 4); if (far < .9 && m.speed < 1) b.turn = f + Math.PI / 2; } if (d > 40) b.put(m.x + 1.5, m.y, m.z + 1.5);
}
const quiet = () => { talking.busy = false; document.body.classList.remove('goat-talk'); };
// bleat1 calm, 2 asking, 3 complaining, 4 close to his ear, 5 short and soft (src/audio/SOUNDS.md)
const bleat = w => w.sound.fx(S.held ? 'bleat4' : mem.calm > .75 ? ['bleat1', 'bleat5'][Math.random() * 2 | 0] : ['bleat2', 'bleat3'][Math.random() * 2 | 0]), close = () => S.azazel?.g.visible && (S.led || S.held);

export const talking = { id: 'yk-goat-talk', save: () => ({ said: [...mem.said], calm: mem.calm, told: mem.told }), load(v) { mem = { said: [...(v.said || [])], calm: v.calm ?? .3, told: v.told || 0 }; act = null; turn++; quiet(); },
  start(w) { const css = document.createElement('style'); css.textContent = '.goat-talk #words p{font-size:clamp(1rem,1.9vw,1.35rem);display:inline-block;max-width:30em;margin:0 auto;padding:.45em .9em;border-radius:.6em;background:#1a1510b8;text-shadow:none}'; document.head.append(css); // smaller than a line of the avodah, so the goat stays in view
    w.on('mission', () => { mem = { said: [], calm: .3, told: 0 }; act = null; wait = 12; turn++; quiet(); }); },
  keys: { KeyY: ['Talk to the goat (on the way to the desert)', w => talking.can(w) && talking.open(w)] }, button: { text: 'Talk to the goat', when: w => talking.can(w), go: w => talking.can(w) && talking.open(w) },
  can: w => !!S.way && close() && !!PLACE[w.mission?.step?.id] && !w.mission.busy && !talking.busy,
  open(w) {
    const place = S.held ? 'carry' : PLACE[w.mission.step.id] === 'carry' ? 'desert' : PLACE[w.mission.step.id], left = TALK[place].filter(q => !mem.said.includes(q.say)).slice(0, 3), go = q => () => talking.say(w, q);
    w.ask('What do you say to the goat?', '', [...left.map(q => ({ text: q.say === '…' ? 'Say nothing' : `“${q.say}”`, go: go(q) })), ...(left.length < 3 && !S.held && place !== 'alone' || !left.length ? [{ text: PAT.text, go: go(PAT) }] : [])]);
  },
  async say(w, q) {
    const n = ++turn, on = () => n === turn && !w.ui.modal && close(); talking.busy = true; document.body.classList.add('goat-talk'); if (q.say) mem.said.push(q.say); start('near', 9);
    try {
      if (q.say && q.say !== '…') await w.words([{ text: `“${q.say}”`, who: 'me', hold: 1.4 + q.say.length * .035 }]); else await w.wait(.5); if (!on()) return;
      mem.calm = Math.min(1, mem.calm + q.calm); start(q.goat, 3.6); if (q.goat === 'bleat') bleat(w); await w.words([{ text: q.does, hold: 2.6 }]); if (!on() || !q.then) return;
      await w.words([{ text: `“${q.then}”`, who: 'me', hold: 1.4 + q.then.length * .035 }]);
    } finally { if (n === turn) quiet(); }
  } };

// The way is long. Whoever doesn't want to walk all of it goes on just before the next place, with the goat and with those who walk along.
export const ahead = { id: 'yk-ahead', aim: w => { const s = w.mission?.step, q = s && S.way && w.plan.spots[s.at]; return q && w.me.x > W.x0 && q.x > W.x0 && Math.abs(q.x - w.me.x) > 70 && !w.mission.busy ? q : null; },
  keys: { KeyI: ['Skip ahead (on the way to the desert)', w => ahead.go(w)] }, button: { text: w => /^yk-(b\d|by\d|lastSeat)$/.test(w.mission?.step?.at) ? (w.mission.step.at === 'yk-lastSeat' ? 'Skip back to the last booth' : 'Skip ahead to the next booth') : 'Skip ahead', when: w => !!ahead.aim(w), go: w => ahead.go(w) },
  go(w) { const q = ahead.aim(w); if (!q || ahead.busy) return; ahead.busy = true; const on = q.x > w.me.x; document.body.classList.add('hush'); setTimeout(() => { if (ahead.aim(w) === q) { w.put(q.x + (on ? -24 : 24), MID, on ? -Math.PI / 2 : Math.PI / 2); if (S.led) S.azazel.put(w.me.x - 2, w.me.y, w.me.z + 1.4, 0); } ahead.busy = false; setTimeout(() => document.body.classList.remove('hush'), 350); }, 650); } };
export { X };
