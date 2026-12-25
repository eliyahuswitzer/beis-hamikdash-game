// A small game for a Kohen: before the camp travels, Aharon and his sons cover every holy vessel, and only then do the sons of Kehas come to carry it (Bamidbar 4:5-15).
// Nothing is asked. The cloths lie folded inside the entrance, and the player carries each one to a vessel and spreads it. A wrong cloth is carried back.
// Shown here: the aron, the shulchan, the menorah and the golden Mizbeach. The Mizbeach of copper has a cloth of argaman (4:13), which lies here too and fits nothing inside.
import { look } from './decorate.js';
const S = 'https://www.sefaria.org/', B = (v, to = v) => [`Bamidbar 4:${v === to ? v : v + '-' + to}`, `${S}Numbers.4.${v === to ? v : v + '-' + to}`];
export const CLOTHS = { techeiles: ['a cloth of techeiles', '#2c57a6'], shani: ['a cloth of tolaas shani', '#b3202a'], argaman: ['a cloth of argaman', '#6b2d7a'], tachash: ['a cover of tachash skin', '#6f7f93'] };
export const VESSELS = [
  { id: 'aron', name: 'the aron', layers: ['paroches', 'tachash', 'techeiles'], src: B(5, 6), box: [-75, 25, 1.7, 2.8, 3.4], why: 'The paroches covers the aron first, then the skin, and only on the aron is the techeiles on the outside.' },
  { id: 'shulchan', name: 'the shulchan', layers: ['techeiles', 'shani', 'tachash'], src: B(7, 8), box: [-65, 23, 2.4, 1.6, 3.3], why: 'Techeiles under the vessels and the bread, tolaas shani over them, and the skin on top.' },
  { id: 'menorah', name: 'the menorah', layers: ['techeiles', 'tachash'], src: B(9, 10), box: [-65, 27.5, 1.2, 3, 3.5], why: 'Techeiles over it and its vessels, and then all of it goes into the skin, on a carrying frame.' },
  { id: 'gold', name: 'the golden Mizbeach', layers: ['techeiles', 'tachash'], src: B(11), box: [-62.5, 25, 1.2, 1.2, 2.2], why: 'Techeiles, then the skin, and then its poles are put in.' },
];
export const medal = (wrong, seconds) => !wrong && seconds < 150 ? 'gold' : wrong <= 1 ? 'silver' : wrong <= 4 ? 'bronze' : '';
export default {
  id: 'mishkan-cover', name: 'Cover the vessels', what: 'Carry each cloth to its vessel and spread it, before the camp travels', kind: 'skill', role: 'kohen', building: 'mishkan', goal: 'Cover every vessel',
  start(api) {
    const { THREE, me, plan } = api, veil = plan.spots['mishkan-veil'], total = VESSELS.reduce((n, v) => n + v.layers.length, 0); let carry = null, wrong = 0, laid = 0, time = 0, over = false, was = '';
    api.put(-52.5, 25, Math.PI / 2); api.crowd?.(false); api.walk?.(true);
    const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .9 }), folded = c => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.9, .09, .6), mat(c)); m.position.y = .05 + i * .1; g.add(m); } return g; };
    const piles = Object.entries(CLOTHS).map(([id, [name, color]], i) => { const g = folded(color); g.position.set(-54.5, api.floor(-54.5, 22 + i * 2), 22 + i * 2); api.group.add(g); const t = api.tag?.(name.replace(/^a /, '')); if (t) t.position.set(-54.5, 1.5, 22 + i * 2); return { id, name, color, x: -54.5, z: 22 + i * 2, g }; });
    const hand = new THREE.Group(); api.group.add(hand); hand.visible = false;
    const done = Object.fromEntries(VESSELS.map(v => [v.id, 0])), near = (x, z, r) => Math.hypot(me.x - x, me.z - z) < r;
    const drape = (v, id) => { const [x, z, sx, sz, h] = v.box, k = done[v.id] * .07, m = new THREE.Mesh(new THREE.BoxGeometry(sx + k, h + k / 2, sz + k), mat(id === 'paroches' ? '#3b3f8f' : CLOTHS[id][1])); m.position.set(x, (h + k / 2) / 2, z); api.group.add(m); };
    const lay = (v, id) => { const want = v.layers[done[v.id]]; if (id !== want) { wrong++; api.fx('tap'); api.say(`Not on ${v.name} now. ${v.why}`, [v.src]); return false; } drape(v, id); done[v.id]++; laid++; api.fx('chime'); api.score?.(Math.max(0, laid * 10 - wrong * 5)); if (done[v.id] === v.layers.length) api.say(`${v.name.charAt(0).toUpperCase() + v.name.slice(1)} is covered. ${v.why}`, [v.src]); return true; };
    const end = () => { over = true; api.button(null); look.veil = true; api.finish({ medal: medal(wrong, time), title: wrong ? 'The vessels are covered, after some carrying back' : 'Every vessel is covered', lines: [`You spread ${total} covers${wrong ? `, and carried the wrong one ${wrong} ${wrong > 1 ? 'times' : 'time'}` : ' and each one was right'}.`, 'Only when Aharon and his sons have finished covering do the sons of Kehas come to carry, so that they do not touch what is holy. The Mizbeach of copper gets the cloth of argaman.'], src: [B(15), B(5, 14)], score: Math.max(0, total * 10 - wrong * 5), show: wrong ? `${wrong} carried back` : 'All right the first time' }); };
    const where = v => v.id === 'aron' ? near(veil.x, veil.z, 1.9) : near(v.box[0], v.box[1], Math.max(v.box[2], v.box[3]) / 2 + 1.7);
    api.arrow?.({ x: veil.x, z: veil.z, r: 1.6 }); // first to the paroches, around the shulchan on the north
    api.say('The cloud has lifted. Cover each holy vessel for the journey. The cloths lie inside the entrance. The paroches itself covers the aron first.', [B(5, 15)]);
    return {
      tick(dt) {
        if (over) return; time += dt; api.banner('Cover the vessels', `${laid} of ${total} covers`);
        hand.visible = !!carry; if (carry) { hand.position.set(me.x - Math.sin(me.face) * .7, (me.y || 0) + 1.25, me.z - Math.cos(me.face) * .7); hand.rotation.y = me.face; }
        const v = VESSELS.find(q => done[q.id] < q.layers.length && where(q)), p = piles.find(q => near(q.x, q.z, 1.4)); let key = '', verb = null, fn = null;
        if (v && !carry && v.layers[done[v.id]] === 'paroches') { key = 'veil'; verb = 'Take down the paroches and cover the aron'; fn = () => { look.veil = false; lay(v, 'paroches'); api.arrow?.(null); }; }
        else if (v && carry) { key = 'lay' + v.id + carry.id; verb = `Spread it over ${v.name}`; fn = () => { const c = carry; if (lay(v, c.id)) { carry = null; hand.clear(); if (laid === total) end(); } }; }
        else if (p && !carry) { key = 'take' + p.id; verb = `Take ${p.name}`; fn = () => { carry = p; hand.clear(); hand.add(folded(p.color)); api.fx('tick'); }; }
        else if (p && carry) { key = 'back'; verb = 'Put it back'; fn = () => { carry = null; hand.clear(); }; }
        if (key !== was) { was = key; api.button(verb, fn); }
      },
      end() { look.veil = true; },
    };
  },
};
