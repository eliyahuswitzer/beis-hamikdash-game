// Small signed-distance toolkit and a surface-nets mesher. Lengths are centimetres.
export const { abs, min, max, sqrt, sin, cos, atan2, hypot, PI, floor, exp } = Math;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const ball = (x, y, z, a, b, c, r) => hypot(x - a, y - b, z - c) - r;
export const egg = (x, y, z, a, b, c, p, q, r) => { x -= a; y -= b; z -= c; const k0 = hypot(x / p, y / q, z / r), k1 = hypot(x / (p * p), y / (q * q), z / (r * r)); return k1 < 1e-9 ? -min(p, q, r) : k0 * (k0 - 1) / k1; };
export const limb = (x, y, z, a, b, r0, r1 = r0) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); return hypot(px - ux * t, py - uy * t, pz - uz * t) - mix(r0, r1, t); };
export const box = (x, y, z, hx, hy, hz, r) => { const a = abs(x) - hx + r, b = abs(y) - hy + r, c = abs(z) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
const hash = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647 - 12345); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const f = (a, b, c) => hash(i + a, j + b, k + c); return mix(mix(mix(f(0, 0, 0), f(1, 0, 0), u), mix(f(0, 1, 0), f(1, 1, 0), u), v), mix(mix(f(0, 0, 1), f(1, 0, 1), u), mix(f(0, 1, 1), f(1, 1, 1), u), v), w); };
export const cells = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const p = i + a, q = j + b, r = k + c; m = min(m, hypot(p + hash(p, q, r) - x, q + hash(q, r, p) - y, r + hash(r, p, q) - z)); } return m; };

// Meshes f over [lo,hi] with cells of size h, looking only at blocks the surface can reach.
export function mesh(f, lo, hi, h) {
  const N = 8, id = new Map(), P = [], I = [], blocks = lo.map((v, i) => Math.ceil((hi[i] - v) / h / N)), reach = h * N * .87 * 1.7 + 1, vals = new Map();
  const S = N + 2, g = new Float64Array(S ** 3), key = (i, j, k) => (i * 4096 + j) * 4096 + k;
  const quads = [];
  for (let a = 0; a < blocks[0]; a++) for (let b = 0; b < blocks[1]; b++) for (let c = 0; c < blocks[2]; c++) {
    const o = [a * N, b * N, c * N], cen = o.map((v, i) => lo[i] + (v + N / 2) * h); if (abs(f(...cen)) > reach) continue;
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) for (let k = 0; k < S; k++) g[(i * S + j) * S + k] = f(lo[0] + (o[0] + i) * h, lo[1] + (o[1] + j) * h, lo[2] + (o[2] + k) * h);
    const at = (i, j, k) => g[(i * S + j) * S + k];
    const vert = (i, j, k) => { const q = key(o[0] + i, o[1] + j, o[2] + k); if (id.has(q)) return id.get(q); let n = 0, x = 0, y = 0, z = 0;
      const e = (i0, j0, k0, i1, j1, k1) => { const u = at(i + i0, j + j0, k + k0), v = at(i + i1, j + j1, k + k1); if (u < 0 !== v < 0) { const t = u / (u - v); x += i0 + (i1 - i0) * t; y += j0 + (j1 - j0) * t; z += k0 + (k1 - k0) * t; n++; } };
      for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) { e(0, u, v, 1, u, v); e(u, 0, v, u, 1, v); e(u, v, 0, u, v, 1); }
      const r = P.length / 3; P.push(lo[0] + (o[0] + i + x / n) * h, lo[1] + (o[1] + j + y / n) * h, lo[2] + (o[2] + k + z / n) * h); id.set(q, r); return r; };
    // each edge is owned by one block; the four cells round it are offset by one so they stay inside this grid
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      const s = at(i + 1, j + 1, k + 1) < 0;
      const E = (di, dj, dk, q) => { const t = at(i + 1 + di, j + 1 + dj, k + 1 + dk) < 0; if (s === t) return; const v = q.map(c => vert(...c)); s ? quads.push(v) : quads.push([v[3], v[2], v[1], v[0]]); };
      E(1, 0, 0, [[i + 1, j, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i + 1, j, k + 1]]);
      if (i + 1 < S) E(0, 1, 0, [[i, j + 1, k], [i, j + 1, k + 1], [i + 1, j + 1, k + 1], [i + 1, j + 1, k]]);
      E(0, 0, 1, [[i, j, k + 1], [i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]]);
    }
  }
  // S = N+2 gives corners 0..N+1, so cells reach N and the edge loop above is always in range
  for (const q of quads) { const d = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2; if (d(q[0], q[2]) < d(q[1], q[3])) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[1], q[3], q[1], q[2], q[3]); }
  return { P, I };
}
export const grad = (f, x, y, z, e) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };

// Bakes parts {f, lo, hi, h, mat, skin(x,y,z)->[[bone,weight]..], hide} into one packed figure.
export function bake(parts, k = 1) { // k > 1 gives the coarser version used from a distance
  const all = (x, y, z) => { let d = 1e9; for (const p of parts) if (!p.noAO) { const v = boxd(p, x, y, z); if (v < d) d = min(d, v > 4 ? v : p.f(x, y, z)); } return d; };
  const boxd = (p, x, y, z) => hypot(max(p.lo[0] - x, 0, x - p.hi[0]), max(p.lo[1] - y, 0, y - p.hi[1]), max(p.lo[2] - z, 0, z - p.hi[2]));
  const out = { P: [], N: [], A: [], M: [], B: [], W: [], I: [] }; const stat = {};
  for (const p of parts) {
    if (p.hiOnly && k > 1) continue;
    const h = p.h * (k > 1 ? p.k || k : 1), m = p.raw || mesh(p.f, p.lo.map(v => v - h * 1.5), p.hi.map(v => v + h * 1.5), h), n = m.P.length / 3, map = new Int32Array(n).fill(-1), deep = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2]; for (const q of parts) if (q !== p && !q.noAO && !(p.keep) && boxd(q, x, y, z) === 0 && q.f(x, y, z) < -(p.sink ?? .5) * (k > 1 ? 2.4 : 1)) { deep[i] = 1; break; } if (p.cut && p.cut(x, y, z)) deep[i] = 1; }
    let tris = 0;
    for (let i = 0; i < m.I.length; i += 3) { const t = [m.I[i], m.I[i + 1], m.I[i + 2]]; if (deep[t[0]] && deep[t[1]] && deep[t[2]]) continue; tris++;
      for (const v of t) { if (map[v] < 0) { map[v] = out.P.length / 3; const x = m.P[v * 3], y = m.P[v * 3 + 1], z = m.P[v * 3 + 2], g = p.raw ? m.N.slice(v * 3, v * 3 + 3) : grad(p.f, x, y, z, max(.06, h * .3)); out.P.push(x, y, z); out.N.push(...g);
        let o = 0, w = .5; for (const r of [.7, 1.8, 4, 8, 14]) { o += w * clamp((r - all(x + g[0] * r, y + g[1] * r, z + g[2] * r)) / r, 0, 1); w *= .72; } out.A.push(p.noAO ? .72 : clamp(1 - o * .72, .12, 1)); out.M.push(p.raw ? m.M[v] : typeof p.mat === 'function' ? p.mat(x, y, z) : p.mat);
        const s = p.skin(x, y, z).filter(e => e[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4), T = s.reduce((a, e) => a + e[1], 0); for (let j = 0; j < 4; j++) { out.B.push(s[j]?.[0] ?? 0); out.W.push(s[j] ? s[j][1] / T : 0); } } out.I.push(map[v]); } }
    stat[p.name] = tris;
  }
  console.log(' ', k > 1 ? 'low ' : 'high', out.P.length / 3, 'verts', out.I.length / 3, 'tris', JSON.stringify(stat)); return out;
}
// 26 bytes a vertex: int16 position (1/100 cm), int8 normal, uint8 shade, material, bones, weights; then uint32 or uint16 indices.
export function pack(o) {
  const n = o.P.length / 3, t = o.I.length, wide = n > 65535, b = Buffer.alloc(8 + n * 6 + n * 4 + n * 2 + n * 8 + 4 + t * (wide ? 4 : 2)); let q = 8; b.writeUInt32LE(n, 0); b.writeUInt32LE(t, 4);
  for (const v of o.P) { b.writeInt16LE(Math.round(v * 100), q); q += 2; } for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) b.writeInt8(Math.round(o.N[i * 3 + j] * 127), q++); q++; }
  for (let i = 0; i < n; i++) { b[q++] = Math.round(o.A[i] * 255); b[q++] = o.M[i]; } for (const v of o.B) b[q++] = v; for (const v of o.W) b[q++] = Math.round(v * 255); q += (4 - q % 4) % 4;
  for (const v of o.I) { wide ? b.writeUInt32LE(v, q) : b.writeUInt16LE(v, q); q += wide ? 4 : 2; } return b.subarray(0, q).toString('base64');
}
