import { PLACES } from '../data/places.js';
// Doing a thing in the wrong place. Whatever the player has in his hands he can put down, pour or throw where he stands, he sees it happen, and then he learns what follows.
// `o` gives {me, plan(), phys, mission(), carry(), full(), tamid(), def(), clear(x, z)}. look() says what he could do here, or null. Nothing is offered close to the right place, so that nobody does it by accident.
const SHUT = ['heichal', 'ulam', 'kodesh', 'kodesh_hakodashim', 'gazis'];
const THINGS = { bowl: 'the bowl', jug: 'the jug', pan: 'the pan', panFull: 'the pan', basket: 'the teni', flour: 'the flour', breads: 'the chavitin', kaf: 'the kaf', logs: 'the logs', emurim: 'the emurim', cup: 'the cup' };
const TITLE = { pasul: 'The korban is pasul', atoned_pasul: 'The meat is pasul, but the owner is atoned for', aveirah: 'That is an aveirah' };
const NAMES = { 'shechitah-ring': 'That was not its ring', 'holachah-spill': 'The blood is on the floor', 'zerikah-order': 'You began at the second corner', 'shirayim-floor': 'It did not go onto the southern yesod', 'shirayim-outside': 'It did not go onto the southern yesod', 'limbs-lower-east': 'That is the east side of the ramp', 'limbs-upper-half': 'That is the upper half of the ramp', 'limbs-top': 'It is up there too early', 'limbs-floor': 'It is on the floor', 'limbs-outside': 'That piece is pasul', 'salting-elsewhere': 'That is not where it is salted', 'burning-beside': 'It is lying next to the fire', 'ash-west': 'That is not the place of the ash', 'nesachim-fire': 'The wine went onto the fire', 'nesachim-other-corner': 'That was not the corner for the wine', 'nesachim-feet': 'The wine is on the floor', 'tenufah-west': 'That is not where it is waved' };
const north = ['olah', 'chatas', 'asham'], yesod = ['sheini', 'rishon']; // where the southeast corner is known to have no yesod
export class Astray {
  constructor(o) { Object.assign(this, { o, still: 0, now: null }); }
  // He is offered it only when he stands still for a moment, away from the right place.
  tick(dt, free) { const { me } = this.o; this.still = free && me.v < .6 ? this.still + dt : 0; this.now = this.still > .45 ? this.look() : null; return this.now; }
  // Where he stands, measured on the Mizbeach of this building.
  where() {
    const { me, phys } = this.o, plan = this.o.plan(), A = plan.aims, a = A.neCorner, b = A.swCorner, zone = phys.zone(me.x, me.z, me.y)?.id, inside = plan.holy.includes(zone), ramp = plan.walk.filter(w => w.slope).sort((p, q) => (q.x1 - q.x0) * (q.z1 - q.z0) - (p.x1 - p.x0) * (p.z1 - p.z0))[0];
    const r = { zone, inside, shut: SHUT.includes(zone), top: !!A.fire && me.y > A.fire.y - 2.7 }; if (!a || !b) return r;
    r.x0 = b.x; r.x1 = a.x; r.z0 = a.z; r.z1 = b.z; const on = ramp && me.x > ramp.x0 && me.x < ramp.x1 && me.z > ramp.z0 && me.z < ramp.z1 && !r.top; if (on) { const s = ramp.slope; r.ramp = { west: me.x < (ramp.x0 + ramp.x1) / 2, up: (s.zLow - me.z) / (s.zLow - s.zHigh) }; }
    r.corner = [['ne', r.x1, r.z0], ['nw', r.x0, r.z0], ['se', r.x1, r.z1], ['sw', r.x0, r.z1]].find(([, x, z]) => Math.hypot(me.x - x, me.z - z) < 5.4)?.[0]; r.north = me.z < r.z0; r.low = me.y < (plan.levels.sovev ?? 1e9) - 1.5; return r;
  }
  // A free place on the floor in front of him, or null.
  spot(far = 2.1) { const { me, phys, clear } = this.o; for (const d of [far, 1.6, 1.2]) { const x = me.x - Math.sin(me.face) * d, z = me.z - Math.cos(me.face) * d, y = phys.floor(x, z, me.y); if (y != null && Math.abs(y - me.y) < 1 && clear(x, z)) return { x, y, z }; } return null; }
  look() {
    const m = this.o.mission(), s = m?.step, { me } = this.o, plan = this.o.plan(); if (!s || s.type !== 'do' || m.busy || m.def.free) return null; const at = plan.spots[s.at]; if (!at || Math.hypot(at.x - me.x, at.z - me.z) < (at.r || 2) + 3 && Math.abs((at.y ?? me.y) - me.y) < 2.4) return null;
    const w = this.where(), carry = this.o.carry(), type = m.def.type, tamid = this.o.tamid(), blood = carry === 'bowl' && this.o.full() > .1; if (w.shut) return null;
    const down = this.spot(), put = (row, verb = 'Put it down here', show = 'setDown', o = {}) => down && { row, verb, show, aim: down, step: s, ...o };
    if (s.show === 'shechitah') {
      if (!this.o.room(s)) return null; // the animal doesn't fit here
      if (!w.inside) return { row: 'shechitah-outside', verb: 'Do the shechitah here', show: 'shechitah', bring: true, step: s }; if (w.top || w.ramp || !w.low) return null;
      if (w.north) return tamid && w.x0 < me.x && me.x < w.x1 ? { row: 'shechitah-ring', verb: 'Do the shechitah here', show: 'shechitah', bring: true, step: s } : null;
      return tamid || north.includes(type) ? { row: 'shechitah-south', verb: 'Do the shechitah here', show: 'shechitah', bring: true, step: s } : null;
    }
    if (blood) {
      const rest = s.show === 'yesod', wall = !rest && ['throwBlood', 'dab'].includes(s.show) && w.low && !w.ramp && w.corner && plan.aims.neCorner, q = wall && { x: w.corner[1] === 'e' ? w.x1 : w.x0, y: plan.aims.neCorner.y, z: w.corner[0] === 'n' ? w.z0 : w.z1, sx: w.corner[1] === 'e' ? 1 : -1, sz: w.corner[0] === 'n' ? -1 : 1 }, onto = row => ({ row, verb: 'Throw the blood here', show: 'throwBlood', aim: q, step: s });
      if (rest) return put(w.inside ? 'shirayim-floor' : 'shirayim-outside', 'Pour it out here', 'yesod', { gone: true });
      if (!w.inside) return put('zerikah-outside', 'Pour the blood here', 'yesod'); if (['throwBlood', 'dab'].includes(s.show) && w.ramp) return put('zerikah-ramp', 'Pour the blood here', 'yesod');
      if (wall && s.show === 'dab') return onto('zerikah-below'); if (wall && w.corner === 'se' && yesod.includes(this.o.building())) return onto('zerikah-southeast'); if (wall && w.corner === 'sw' && /northeast/.test(s.title)) return { row: 'zerikah-order', verb: 'Throw the blood here', step: s, swap: true }; if (wall) return null;
      return put('holachah-spill', 'Pour the blood out here', 'yesod', { gather: true });
    }
    if (s.show === 'tenufah') return w.inside && !w.top && !w.ramp ? { row: 'tenufah-west', verb: 'Wave it here', show: null, anim: 'reach', step: s, lift: true } : null;
    if (!carry) return null;
    if (s.show === 'wine') { const top = w.top, wine = (row, o) => put(row, 'Pour the wine here', 'pourOut', { gone: true, ...o }); if (!w.inside) return wine('nesachim-outside'); if (!top) return w.low && !w.ramp ? wine('nesachim-feet') : null; const f = plan.aims.fire; return Math.hypot(f.x - me.x, f.z - me.z) < 9 ? wine('nesachim-fire', { aim: { x: f.x, y: f.y - 1, z: f.z } }) : w.corner ? wine('nesachim-other-corner') : null; }
    if (s.show === 'pileCoals') return w.inside && w.low && !w.ramp ? put('ash-west', 'Pile the coals here', 'pileCoals', { coals: true }) : null;
    const limb = s.show === 'salt' && s.kind === 'leave', offering = ['toFire', 'flour', 'breads'].includes(s.show);
    if (limb) { if (!w.inside) return put('limbs-outside'); if (w.top) return put('limbs-top'); if (w.ramp) return w.ramp.up > .5 ? put('limbs-upper-half') : w.ramp.west ? null : put('limbs-lower-east'); return put('limbs-floor'); }
    if (offering && !w.inside) return s.show === 'toFire' ? put('limbs-outside') : put('flour-outside'); if (s.show === 'toFire' && w.top) return put('burning-beside'); if (s.show === 'toFire' && w.low && !w.ramp) return put('limbs-floor');
    if (s.show === 'salt') return w.inside && w.low && !w.ramp ? put('salting-elsewhere', 'Salt them here', 'salt', { on: true }) : null;
    return put(null, 'Put it down here'); // a thing about which nothing is written: it simply has to be picked up again
  }
  // What the page says afterward. `again` means that he takes it up again and goes on as before.
  result(q) {
    const r = PLACES[q.row], s = q.step; if (!r) return { title: `This is not the place for ${THINGS[this.o.carry()] || 'it'}`, points: -5, lines: [`The next thing to do: ${s.title.replace(/^./, c => c.toLowerCase())}.`], src: s.src || [], again: true };
    const stop = ['pasul', 'atoned_pasul', 'aveirah'].includes(r.out), title = NAMES[q.row] || TITLE[r.out], lines = [r.what, r.fix].filter(t => t && t !== `${title}.`); return { title, points: r.points, lines, src: r.src, stop: stop || q.row === 'limbs-outside', again: r.again && !stop, code: stop ? 'place' : undefined };
  }
}
