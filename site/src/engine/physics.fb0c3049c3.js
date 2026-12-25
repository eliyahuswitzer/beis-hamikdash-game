// Floors and solids are axis-aligned, so walking is a few comparisons a frame.
export class Physics {
  constructor(plan) { this.walk = plan.walk; this.solid = plan.solid; this.zones = plan.zones; this.deep = plan.walk.filter(w => w.deep); }
  top(s, z, x) { const r = s.slope; return s.at ? s.at(x, z) : r ? r.y0 + (r.y1 - r.y0) * Math.max(0, Math.min(1, (r.zLow - z) / (r.zLow - r.zHigh))) : s.y ?? s.y1; } // height of a floor or solid, which may slope. Open land has `at(x, z)`, its height at any place
  // The floor of a tunnel, for someone who is in it. Null for everybody else.
  under(x, z, feet, step = 1.2) { let best = null; for (const w of this.deep) if (x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1 && w.y <= feet + step && feet < w.y + w.deep && (best == null || w.y > best)) best = w.y; return best; }
  floor(x, z, feet, step = 1.2) {
    // The highest floor here, or null if it is too high to step onto. Assumes no floor is above another, except above a tunnel.
    if (this.deep.length) { const d = this.under(x, z, feet, step); if (d != null) return d; }
    let best = -1e9; for (const w of this.walk) if (w.y > best && x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1 && (!w.disc || (x - w.disc.x) ** 2 + (z - w.disc.z) ** 2 <= w.disc.r ** 2)) best = Math.max(best, this.top(w, z, x));
    return best > -1e8 && best <= feet + step ? best : null;
  }
  // `step` is how high he can step up. In the air it is almost nothing, so nobody jumps into the middle of a bench.
  hit(x, z, feet, r = .8, step = 1.15) { for (const s of this.solid) if (!s.round && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && this.top(s, z, x) > feet + (s.walk || s.slope ? 1.15 : step) && s.y0 < feet + 3) return true; return false; }
  // How far a point is into the margin around walls. Someone who steps down beside a ramp starts inside it, and may only move outward.
  depth(x, z, feet, r = .8, step = 1.15) { let d = 0; for (const s of this.solid) if (!s.round && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && this.top(s, z, x) > feet + (s.walk || s.slope ? 1.15 : step) && s.y0 < feet + 3) d = Math.max(d, Math.min(x - s.x0 + r, s.x1 + r - x, z - s.z0 + r, s.z1 + r - z)); return d; }
  // What he stands on: the floor, or the top of something low that he jumped onto.
  stand(x, z, feet) { let y = this.floor(x, z, feet); for (const s of this.solid) if (!s.round && !s.slope && !s.over && s.y1 <= feet + .12 && (y == null || s.y1 > y) && x > s.x0 - .45 && x < s.x1 + .45 && z > s.z0 - .45 && z < s.z1 + .45) y = s.y1; return y; }
  // Moves something that is not steered by the player out of anything solid, to the nearest side.
  push(p, r = .7) { for (const s of this.solid) { if (s.round || s.slope || s.walk || s.over || s.y0 > p.y + 2 || s.y1 < p.y + .3) continue; const a = p.x - s.x0 + r, b = s.x1 + r - p.x, c = p.z - s.z0 + r, d = s.z1 + r - p.z, m = Math.min(a, b, c, d); if (m <= 0) continue; if (m === a) p.x -= a; else if (m === b) p.x += b; else if (m === c) p.z -= c; else p.z += d; } this.clear(p, r); }
  // Slide around columns instead of stopping at them.
  clear(p, r = .8) { for (const s of this.solid) { const c = s.round; if (!c || s.y0 > p.y + 3 || s.y1 < p.y + 1) continue; let dx = p.x - c.x, dz = p.z - c.z; const l = Math.hypot(dx, dz), m = c.r + r; if (l >= m) continue; if (l < .01) { dx = 1; dz = 0; } const k = m / Math.max(l, .01); p.x = c.x + (dx - dz * .04) * k; p.z = c.z + (dz + dx * .04) * k; } }
  // Is this point inside something? Used to keep the camera out of walls.
  inside(x, y, z, g = .3) { for (const s of this.solid) if (!s.round && x > s.x0 - g && x < s.x1 + g && z > s.z0 - g && z < s.z1 + g && y > s.y0 - g && y < this.top(s, z, x) + g) return true; const f = this.under(x, z, y) ?? this.floor(x, z, 1e5); return f != null && y < f + g; }
  // A zone in a tunnel has `top`, and counts only for someone below that height.
  zone(x, z, y) { return this.zones.find(q => (q.top == null || y < q.top) && x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1); }
}
