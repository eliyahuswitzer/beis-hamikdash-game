// Stonework, in the same smooth solids as the people.
import { abs, min, max, sin, cos, atan2, hypot, PI, clamp, mix, smin, smax, limb } from './sdf.mjs';
export function capital(low) { // a column capital with two rings of leaves and curling corners; 50 units are one column radius, foot at y = 0
  const f = (x, y, z) => { const r = hypot(x, z), th = atan2(z, x), t = clamp(y / 90, 0, 1); let d = max(r - mix(42, 47, t * t), abs(y - 45) - 47);
    d = smin(d, hypot(r - 43, y - 2) - 3.4, 1); // ring under the leaves
    if (low) { d = smin(d, max(r - 46 - 14 * clamp(y / 62, 0, 1) ** 2.5, y - 62, -y), 3); const e = max(abs(x), abs(z)); return min(d, max(e - 40 - (y - 70) * 1.05, abs(y - 82) - 12), max(e - 62, abs(y - 97) - 8)); } // plain far version: coarse leaves could look like a face
    const ring = (n, off, h, base, lean, w) => { const p = 2 * PI / n, a = ((th + off) % p + p * 1.5) % p - p / 2, u = clamp((y - 4) / h, 0, 1), side = abs(a) * r, out = base + lean * u ** 3.2, curl = h + 4; const wide = w * (1 - .55 * u ** 4) + 1.6 * abs(sin(y * .42)); // lobed edge
      let l = max(abs(r - out - 1.5 + side * side * .012) - 2.6 + .9 * cos(side * 1.05) * (side < w ? 1 : 0) * .8, side - wide, y - curl); l = smin(l, max(hypot(r - out - 5.5, y - h) - 4.6, side - w * .62), 2.5); return max(l, -y); };
    d = smin(d, ring(8, 0, 34, 44, 11, 14.5), 1.5); d = smin(d, ring(8, PI / 8, 60, 43, 15, 13), 1.5);
    const q = PI / 2, a = ((th + PI / 4) % q + q * 1.5) % q - q / 2, sx = r * cos(a), sz = r * sin(a), vol = hypot(sx - 66, y - 80), ang = atan2(y - 80, sx - 66); let v = max(vol - 11.5 + 1.6 * sin(vol * 1.5 - ang), abs(sz) - 5.5 + vol * .12); v = smin(v, limb(sx, y, sz, [46, 54, 0], [58, 84, 0], 4.5, 5), 4); d = smin(d, v, 2);
    const m = ((th) % q + q * 1.5) % q - q / 2, fx = r * cos(m), fz = r * sin(m); d = smin(d, max(hypot(fz, y - 90) - 8 + 1.6 * cos(atan2(y - 90, fz) * 6), abs(fx - 56) - 4), 1); // flower in the middle of each side
    const ab = (g) => { const c = 118 - g; return max(max(abs(x), abs(z)) - 64 - g, -(hypot(fx - c - 48, fz) - 104), (abs(x) + abs(z)) * .7071 - 80 - g); }; d = min(d, smax(ab(0), abs(y - 93.5) - 3.4, 1), smax(ab(2.5), abs(y - 100.5) - 4.3, 1)); return d; };
  return { name: low ? 'far' : 'capital', f, lo: [-72, -2, -72], hi: [72, 105, 72], h: low ? 6.4 : 2.6, mat: 0, skin: () => [[0, 1]], lod: low ? { near: .3 } : { near: .3, mid: .6, far: 1.2 } };
}
