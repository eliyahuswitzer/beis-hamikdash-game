// Floors and solids are axis-aligned, so walking is a few comparisons a frame.
export class Physics {
  constructor(plan) { this.walk = plan.walk; this.solid = plan.solid; this.zones = plan.zones; }
  top(s, z) { const r = s.slope; return r ? r.y0 + (r.y1 - r.y0) * Math.max(0, Math.min(1, (r.zLow - z) / (r.zLow - r.zHigh))) : s.y ?? s.y1; } // height of a floor or solid, which may slope
  floor(x, z, feet, step = 1.2) {
    // The highest floor here, or null if it is too high to step onto. Assumes no floor is above another.
    let best = -1e9; for (const w of this.walk) if (w.y > best && x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1 && (!w.disc || (x - w.disc.x) ** 2 + (z - w.disc.z) ** 2 <= w.disc.r ** 2)) best = Math.max(best, this.top(w, z));
    return best > -1e8 && best <= feet + step ? best : null;
  }
  hit(x, z, feet, r = .8) { for (const s of this.solid) if (!s.round && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && this.top(s, z) > feet + 1.15 && s.y0 < feet + 3) return true; return false; }
  // How far a point is into the margin around walls. Someone who steps down beside a ramp starts inside it, and may only move outward.
  depth(x, z, feet, r = .8) { let d = 0; for (const s of this.solid) if (!s.round && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && this.top(s, z) > feet + 1.15 && s.y0 < feet + 3) d = Math.max(d, Math.min(x - s.x0 + r, s.x1 + r - x, z - s.z0 + r, s.z1 + r - z)); return d; }
  // Slide around columns instead of stopping at them.
  clear(p, r = .8) { for (const s of this.solid) { const c = s.round; if (!c || s.y0 > p.y + 3 || s.y1 < p.y + 1) continue; let dx = p.x - c.x, dz = p.z - c.z; const l = Math.hypot(dx, dz), m = c.r + r; if (l >= m) continue; if (l < .01) { dx = 1; dz = 0; } const k = m / Math.max(l, .01); p.x = c.x + (dx - dz * .04) * k; p.z = c.z + (dz + dx * .04) * k; } }
  // Is this point inside something? Used to keep the camera out of walls.
  inside(x, y, z, g = .3) { for (const s of this.solid) if (!s.round && x > s.x0 - g && x < s.x1 + g && z > s.z0 - g && z < s.z1 + g && y > s.y0 - g && y < this.top(s, z) + g) return true; const f = this.floor(x, z, 1e5); return f != null && y < f + g; }
  zone(x, z) { return this.zones.find(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1); }
}
