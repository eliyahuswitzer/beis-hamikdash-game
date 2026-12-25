// Out of Har Habayis and into Yerushalayim. The plan of the streets is always there; what they look like, and who walks in them, is fetched only when the player comes near a way out.
import { place, AREA, MID } from './layout.js';
import { sources } from './sources.js';
import { missions, props } from './stone.js';
const MARKET = new Set(['chol']); // days on which people buy and sell
const system = {
  id: 'city', root: null, open: null, seen: false, loading: null,
  start(w) { this.w = w; w.on('build', () => this.fresh()); w.on('mission', () => { this.kept = null; if (this.life) { this.life.found.clear(); this.life.did.clear(); } }); if (w.plan) this.fresh(); },
  get here() { return this.w?.choice?.building.id === 'sheini' && !!this.w.plan?.city; },
  market() { return MARKET.has(this.w.choice.day.id); },
  // A new building was built, with new people. What was drawn before can stay.
  fresh() {
    this.life?.leave(); this.awake = false; if (!this.here) { this.show(false); return; }
    if (this.root && this.open !== this.market()) { this.show(false); this.w.scene.remove(this.root); this.root.traverse(o => o.geometry?.dispose()); this.root = null; } if (this.near()) this.come(); else this.show(false);
  },
  near(m = 0) { const { x, z } = this.w.me; return z > 335 - m || x < -245 + m && Math.abs(z - MID) < 75 + m || x < -287; },
  async come() {
    if (this.root) { if (!this.seen) this.show(true); if (!this.awake) { this.awake = true; this.life.enter(this.w, this.root); } return; }
    if (this.loading) return; const open = this.market();
    this.loading = Promise.all([import('./streets.js'), import('./life.js')]).then(async ([s, l]) => { if (!this.w.plan.city) return; const root = await s.build(this.w, open); this.streets = s; this.life = l.life; this.open = open; this.root = root; root.visible = false; if (this.kept) l.life.load(this.kept); this.w.scene.add(root); }).catch(e => { console.warn('city:', e); this.failed = this.w.calm ? 1e9 : 20; }).finally(() => { this.loading = null; });
  },
  // The city of the scenery is seen from afar, and this one from close by. Under this one the hills are lowered, because the streets have their own height.
  show(on) {
    this.seen = on; if (this.root) this.root.visible = on; const land = this.land(); if (land) { if (land.quarter) land.quarter.visible = !on; land.dig(on); }
    if (on) for (const b of this.w.plan.city.shut) b.y0 = b.y1 = -999;
  },
  land() {
    const g = this.w.scene.children.find(o => o.userData.isA4Land); if (!g) return null; if (g !== this.ground?.g) { const m = g.children.find(o => o.name === 'a4-yerushalayim-terrain'), a = m?.geometry.attributes.position; if (!a) return null; const was = a.array.slice(), low = a.array.slice();
      const deep = (x, z, x0, x1, z0, z1) => Math.min(x - x0, x1 - x, z - z0, z1 - z); for (let i = 0; i < a.count; i++) { const x = was[i * 3], z = was[i * 3 + 2], d = Math.max(deep(x, z, AREA.x0 - 4, z > 660 ? 100 : AREA.x1, 455, 915), deep(x, z, -186, -40, 880, 1066)); if (d > -6) low[i * 3 + 1] -= d < 12 ? 5 : 34; else if (x < -287 && x > -350 && z < 470 && z > 10) low[i * 3 + 1] = Math.min(low[i * 3 + 1], -3); }
      this.ground = { g, quarter: g.userData.quarter, dig(on) { if (this.on === !!on) return; this.on = !!on; a.array.set(on ? low : was); a.needsUpdate = true; } }; }
    return this.ground;
  },
  tick(dt, w) {
    if (!this.here) return; if (this.failed > 0) { this.failed -= dt; return; }
    if (this.near() || w.mission?.step?.at?.startsWith('city-')) this.come(); else if (this.seen && !this.near(45)) { this.show(false); }
    if (!this.root || !this.awake) return; this.streets.night(this.root, w.hour); for (const g of this.root.children) g.userData.update?.(w.cam.position); this.life.tick(dt, w);
  },
  keys: { KeyZ: ['Look at the place you are in (in the city)', w => system.awake && system.life.look(w)] },
  button: { text: w => system.life?.word(w) || '', when: w => !!(system.awake && system.life.word(w)), go: w => system.life.look(w) },
  save() { return this.life?.save?.() ?? this.kept ?? null; }, load(d) { this.kept = d; this.life?.load?.(d); },
};
export default { id: 'city', missions, props, rooms: [{ building: 'sheini', place: p => place(p) }], systems: [system], sources };
