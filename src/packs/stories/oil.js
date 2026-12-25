// The one jar of oil: Shabbos 21b. The player is a kohen who comes back into the Heichal with the Chashmonaim.
import { q, ours, hear, act, begin, ref, aimAt, roam } from './tell.js';
import { jar } from './cast.js';
import { T as say } from '../../engine/lang.js';
import { T, std, mesh, V, ease } from '../days/kit.js';
import { GRIPS, CARRY } from '../../people/hold.js';
GRIPS['story-jar'] = GRIPS.jug; CARRY['story-jar'] = { at: [.62, 1.8, 0] };
const G = 'Shabbos 21b', SH = ref(G, 'Shabbat.21b.10'), ME = ref('Menachos 28b', 'Menachot.28b.12'), RH = ref('Rambam, Chanukah 3:2', 'Mishneh_Torah%2C_Scroll_of_Esther_and_Hanukkah.3.2');
// The jars on the floor: [x, z, fallen over, turn]. The one with the whole seal stands in the far corner.
const JARS = [[-101, 60, 1, .4], [-104.6, 75.4, 0, 1], [-110.4, 59.4, 0, 2.2], [-116.5, 75.8, 1, 2.8], [-127.5, 59.2, 1, -.6], [-128.4, 75.6, 0, .2], [-133.4, 66.5, 1, 1.7]], GOOD = { x: -135.4, z: 59.6 };
const BROKEN = ['The seal is broken. Somebody has opened this one.', 'No seal at all. Next.', 'This one was opened too.', 'Half a seal. That is not a seal.', 'Broken. They went through everything.', 'Empty, and with no seal.', 'This seal is cracked right through.'];
let tray = null;
const spits = w => { // seven spits of iron, covered with tin, until they could afford silver, and then gold
  const g = new T.Group(), tin = std('#b9bfc4', { metalness: .85, roughness: .5 }), L = w.plan.lamps, UL = w.plan.levels.UL, m = L[3]; g.add(mesh(new T.BoxGeometry(1.1, .22, 3.3), tin, 0, .11, 0), mesh(new T.BoxGeometry(.16, .12, 2.9), tin, 0, 1.6, 0));
  for (const l of L) { const z = l.z - m.z, h = l.y - UL - .12; g.add(mesh(new T.CylinderGeometry(.045, .06, h, 8), tin, 0, h / 2, z), mesh(new T.CylinderGeometry(.16, .08, .14, 14, 1, true), tin, 0, h + .05, z), mesh(new T.CircleGeometry(.15, 14).rotateX(-Math.PI / 2), std('#a9842c', { roughness: .15 }), 0, h + .09, z)); } return g; };
function place(p) {
  const { UL } = p.levels; p.extras = p.extras.filter(e => e.k !== 'menorah'); p.open = [...(p.open || []), 'heichal', 'ulam'];
  Object.assign(p.spots, { 'story-start': { x: -84, z: 67.5, yaw: Math.PI / 2, y: UL }, 'story-in': { x: -103, z: 67.5, r: 4, y: UL }, 'story-hall': { x: -118, z: 67.5, r: 60, y: UL }, 'story-jar': { x: GOOD.x + 1.5, z: GOOD.z + 1.3, r: 2.2, y: UL }, 'story-menorah': { ...p.spots.menorah, y: UL, r: 1.9 } });
  Object.assign(p.aims, { 'story-jar': { ...GOOD, y: UL }, 'story-lamps': { ...p.aims.menorah, lamps: p.lamps } });
  for (const [x, z] of JARS) p.guard({ x0: x - .25, x1: x + .25, z0: z - .25, z1: z + .25, y0: UL, y1: UL + 1 });
}
function stage(w, c) {
  const { UL } = w.plan.levels, m = w.plan.lamps[3]; c.thing(spits(w), m.x, UL, m.z); JARS.forEach(([x, z, down, turn], i) => { const j = jar(['#a5694a', '#8f5a3c', '#b57a55'][i % 3], false); j.scale.setScalar(1.25); const o = c.thing(j, x, UL + (down ? .33 : 0), z, turn); if (down) o.rotation.set(0, turn, 1.5, 'YXZ'); });
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 5 + i * .9, s = c.thing(mesh(new T.DodecahedronGeometry(.1 + (i % 4) * .06), std('#b7a98d', { roughness: 1 })), -113 + Math.cos(a) * r * 1.2, UL + .08, 67.5 + Math.sin(a) * Math.min(9, r * .6)); s.rotation.set(i, i * 2, 0); } // dust and rubble
  tray = c.thing(jar('#b98256', true), GOOD.x, UL, GOOD.z); tray.scale.setScalar(.95); const men = [c.add('kohen', 41, -99, 71, Math.PI), c.add('kohen', 47, -106, 63, 2.5), c.add('kohen', 52, -112, 72.5, 1.2)];
  begin({ me: 'You', people: { friend: { f: men[0], name: 'Another kohen', voice: 'yehuda' }, second: { f: men[1], name: 'A kohen', voice: 'elazar' } }, gather() { men[0].go([[-114, 71, UL, Math.PI]], 5); men[1].go([[-115.5, 73.6, UL, Math.PI]], 5); men[2].go([[-117, 77, UL, 2.6]], 5); }, awe() { for (const f of men) f.act('awe', 1); } });
  const set = { start() { tray.visible = true; w.carry = ''; men[0].act('stoop', .5); men[1].act('stoop', .7); men[2].act('stoop', .4); }, taken() { tray.visible = false; w.carry = 'story-jar'; for (const f of men) f.act(null); men[0].go([[-114, 71, UL, Math.PI]], 5); men[1].go([[-115.5, 73.6, UL, Math.PI]], 5); men[2].go([[-117, 77, UL, 2.6]], 5); }, lit() { w.carry = 'story-jar'; }, done() { w.carry = ''; } };
  return { run: { set: n => set[n]?.() } };
}
// The player walks from jar to jar and looks at the seals. Nothing shows the way: he has to look around.
const search = roam({ places: [...JARS.map(([x, z]) => ({ x, z })), GOOD], goal: JARS.length, near: 2.4, found(i, s, w) { w.sound.fx(i < JARS.length ? 'setdown' : 'chime'); if (i < JARS.length) w.ui.say(BROKEN[i]); } });
// Eight evenings, one after the other, and the same oil.
const days = async (s, w, o) => { const { UL } = w.plan.levels, m = w.plan.lamps[3]; aimAt([m.x + 6.5, UL + 5, m.z - 4.6], [m.x, UL + 2.4, m.z], [-.12, 0, .1]); const sign = document.createElement('div'); sign.id = 'storyday'; document.body.append(sign);
  try { for (let i = 1; i <= 8 && !o.off; i++) { sign.textContent = say(`Day ${i}`); w.sound.fx(i === 1 ? 'chime' : 'tick'); w.hour = 12.6; await w.wait(.55); w.hour = 18; await w.wait(.5); if (i < 8) { w.hour = 25; await w.wait(.35); } } } finally { sign.remove(); w.hour = 12.6; } };
export const shows = { 'story-light': { run(a, c, dt) { a.hold('story-jar', a.L.clone(), { size: .8, grip: 'L', tip: -.9 * Math.max(0, Math.sin(a.t * 3)) }); const l = c.aim.lamps, n = Math.floor(c.k * l.length + .2); for (let i = 0; i < l.length; i++) if (i < n) a.at((i + .8) / l.length - .02, 'l' + l[i].z, () => c.light(l[i])); const p = l[Math.min(l.length - 1, n)]; if (Math.random() < dt * 40) a.drop(V(p.x, p.y + .5, p.z), V(0, -.5, 0), '#e8c040', .025, { floor: p.y, life: 1 }); }, limbs(b, k, t, q) { b.aR.rotation.z += (.35 + Math.sin(t * 5) * .12) * q; b.aL.rotation.z += .3 * q; } } };
export const scenes = {
  'story-light': { len: 7, shots: [[0, [1.1, .55, 1.7], [-.9, .1, 0], { of: 'lamp', to: [.9, .45, 1.4], free: 1 }]], hands: (a, c, k) => ({ R: a.lamp(c, k).add(V(.25, .28, 0)), L: a.lamp(c, k).add(V(.55, .35, .25)), k: ease(k / .08) }) },
  'story-jar': { len: 2.6, pose: k => k < .7 ? 'wash' : null, shots: [[0, [-.4, 2.6, 3.2], [1.4, .8, 0], { to: [-.3, 2.4, 2.7] }]], tick(a, c, k) { const f = ease((k - .3) / .4), to = a.carryAt(c.body, 'story-jar'); if (k > .28) { if (tray) tray.visible = false; a.hold('story-jar', V(c.aim.x, c.aim.y + .02, c.aim.z).lerp(to, f), { size: 1.15 }); } a.at(.3, 'g', () => a.sound.fx?.('lift')); } },
};
export const props = { 'story-jar': () => { const g = jar('#b98256', true); g.scale.setScalar(.8); return g; } };
export default {
  id: 'story-oil', kind: 'Gemara', building: 'sheini', role: 'kohen', name: 'The one jar of oil', what: 'You are a kohen on the first Chanukah. Find the jar that is still sealed, and light', from: 'Shabbos 21b',
  make: () => ({
    title: 'The one jar of oil', finished: 'They lit from one jar for eight days', start: 'story-start', hour: 11.4, lit: [], crowd: () => false, place, stage, introSrc: [SH, RH],
    intro: 'You are a kohen. The Chashmonaim have won, and you walk back into the Heichal. The Greeks were here, and they made the oils in the Heichal tamei. The menorah must be lit.',
    steps: [
      hear('in', 'story-in', 'Go into the Heichal', [q('שכשנכנסו יוונים להיכל טמאו כל השמנים שבהיכל', 'When the Greeks came into the Heichal, they made all the oils in the Heichal tamei', G, { view: (s, w) => { const y = w.plan.levels.UL; aimAt([-98.5, y + 9, 73], [-122, y + 1, 65], [-.4, 0, -.1]); } }), q('וכשגברה מלכות בית חשמונאי ונצחום בדקו', 'And when the kingdom of the house of the Chashmonaim grew strong and defeated them, they searched', G)], { points: 10, effect0: 'story-set:start', src: [SH] }),
      { ...hear('search', 'story-hall', 'Search for a jar that nobody opened', [ours('Jars are lying everywhere. Walk up to each one, and look at its seal.'), search], { points: 20, src: [SH], done: 'This one is whole, and it has the seal of the Kohen Gadol.' }), walk: true, wide: true },
      act('take', 'story-jar', 'Look at the seal', 'There is one more, in the corner', [q('ולא מצאו אלא פך אחד של שמן שהיה מונח בחותמו של כהן גדול', 'And they found only one jar of oil, which was lying there with the seal of the Kohen Gadol', G, { view: (s, w) => { const y = w.plan.levels.UL; aimAt([GOOD.x + 2.3, y + 1.9, GOOD.z + 2.1], [GOOD.x, y + .6, GOOD.z], [-.1, -.03, -.1]); } })], { ask: 'Why can this jar be used, and the others not?', choices: [{ text: 'Its seal is whole, so nobody opened it', id: null }, { text: 'It is the biggest, so it will burn the longest', mark: ['the biggest'], miss: 'There was only enough in it for one day. What counts is the seal: it is whole, so nobody has opened this jar.' }], src: [SH] }),
      { id: 'lift', type: 'do', points: 5, title: 'Take the jar', at: 'story-jar', aim: 'story-jar', verb: 'Take the jar', show: 'story-jar', hold: 2.6, effect: 'story-set:taken', src: [SH] },
      act('one', 'story-menorah', 'Stand before the menorah', 'Bring it to the menorah', [q('ולא היה בו אלא להדליק יום אחד', 'And there was only enough in it to light for one day', G), ours('This menorah is not gold. Seven iron spits, covered with tin, were all that they had.', null, { view: (s, w) => { const y = w.plan.levels.UL, m = w.plan.lamps[3]; aimAt([m.x + 4.6, y + 2.8, m.z - 2.6], [m.x, y + 1.7, m.z], [-.1, 0, .1]); } })], { aim: 'story-lamps', src: [SH, ME, ref('Megillas Taanis, Kislev', 'Megillat_Taanit%2C_Kislev.8')], done: 'The Gemara in Menachos: when they grew richer they made it of silver, and later again of gold.' }),
      { id: 'light', type: 'do', points: 20, title: 'Light the menorah', at: 'story-menorah', aim: 'story-lamps', verb: 'Light the lamps', show: 'story-light', hold: 7, effect: 'story-set:lit', src: [SH], done: 'All seven are burning. Tomorrow there will be nothing left. Or will there?' },
      hear('eight', 'story-menorah', 'Come back every evening', [s => s.gather(), days, s => s.awe(), q('נעשה בו נס והדליקו ממנו שמונה ימים', 'A miracle happened with it, and they lit from it for eight days', G, { view: (s, w) => { const y = w.plan.levels.UL, m = w.plan.lamps[3]; aimAt([m.x + 7.5, y + 4.2, m.z - 6], [m.x + 1, y + 2.2, m.z], [-.1, 0, .1]); } }), q('לשנה אחרת קבעום ועשאום ימים טובים בהלל והודאה', 'The next year they fixed them and made them days of joy, with Hallel and thanks', G)], { points: 10, effect: 'story-set:done', src: [SH, RH] })] }),
};
