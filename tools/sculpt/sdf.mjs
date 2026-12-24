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

// Bakes parts {name, f, lo, hi, h, mat, skin(x,y,z)->[[bone,weight]..]}. Each part keeps its own vertices, with three lists of triangles: near, middle and far.
// `around` are the parts it may be hidden under or shaded by (default: all the others). `cull: false` keeps a part whole, because what covers it can be taken off.
export function bake(parts, S) {
  const boxd = (p, x, y, z) => hypot(max(p.lo[0] - x, 0, x - p.hi[0]), max(p.lo[1] - y, 0, y - p.hi[1]), max(p.lo[2] - z, 0, z - p.hi[2])), out = {}; let sum = [0, 0, 0, 0];
  for (const p of parts) {
    if (p.only === false) continue;
    const near = parts.filter(q => q !== p && !q.noAO && !(p.not || []).includes(q.name)), all = (x, y, z) => { let d = p.raw ? 1e9 : p.f(x, y, z); for (const q of near) { const v = boxd(q, x, y, z); if (v < d) d = min(d, v > 4 ? v : q.f(x, y, z)); } return d; };
    const h = p.h, m = p.raw || mesh(p.f, p.lo.map(v => v - h * 1.5), p.hi.map(v => v + h * 1.5), h), n = m.P.length / 3, map = new Int32Array(n).fill(-1), deep = new Uint8Array(n);
    if (!p.keep) for (let i = 0; i < n; i++) { const x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2]; if (p.cut?.(x, y, z)) deep[i] = 1; else for (const q of near) if (!q.loose && boxd(q, x, y, z) === 0 && q.f(x, y, z) < -(p.sink ?? .5)) { deep[i] = 1; break; } }
    const o = { P: [], N: [], A: [], M: [], B: [], W: [], I: [] }, lock = [];
    for (let i = 0; i < m.I.length; i += 3) { const t = [m.I[i], m.I[i + 1], m.I[i + 2]]; if (deep[t[0]] && deep[t[1]] && deep[t[2]]) continue;
      for (const v of t) { if (map[v] < 0) { map[v] = o.P.length / 3; const x = m.P[v * 3], y = m.P[v * 3 + 1], z = m.P[v * 3 + 2], g = p.raw ? m.N.slice(v * 3, v * 3 + 3) : grad(p.f, x, y, z, max(.06, h * .3)); o.P.push(x, y, z); o.N.push(...g);
        let a = 0, w = .5; for (const r of [.7, 1.8, 4, 8, 14]) { a += w * clamp((r - all(x + g[0] * r, y + g[1] * r, z + g[2] * r)) / r, 0, 1); w *= .72; } o.A.push(p.shades ? p.shades[v] : p.noAO ? .85 : clamp(1 - a * .72, .12, 1)); o.M.push(p.raw ? m.M[v] : typeof p.mat === 'function' ? p.mat(x, y, z) : p.mat); lock.push(p.lock?.(x, y, z) ? 1 : 0);
        const s = p.skin(x, y, z).filter(e => e[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4), T = s.reduce((a, e) => a + e[1], 0); for (let j = 0; j < 4; j++) { o.B.push(s[j]?.[0] ?? 0); o.W.push(s[j] ? s[j][1] / T : 0); } } o.I.push(map[v]); } }
    if (!o.I.length) { console.log('  nothing left of', p.name); continue; }
    // fewer triangles where the surface is flat. The color number counts as a feature, so that edges between colors stay sharp.
    const N = o.P.length / 3, at = new Float32Array(N * 5); for (let i = 0; i < N; i++) { at.set(o.N.slice(i * 3, i * 3 + 3), i * 5); at[i * 5 + 3] = o.A[i]; at[i * 5 + 4] = o.M[i] * 3.7 % 1.9; }
    const pos = new Float32Array(o.P), few = (from, share, err, lk) => S.simplifyWithAttributes(from, pos, 3, at, 5, [.5, .5, .5, .35, 1], lk ? new Uint8Array(lock) : null, Math.max(12, Math.floor(o.I.length * share / 3) * 3), err, ['ErrorAbsolute'])[0], full = new Uint32Array(o.I), q = p.lod || {};
    const L0 = p.raw && !p.few ? full : few(full, 0, q.near ?? .09, 1), L1 = p.far === 0 ? new Uint32Array(0) : few(L0, 0, q.mid ?? .45), L2 = p.far === 0 || p.far === 1 ? new Uint32Array(0) : few(L1, 0, q.far ?? 1.5);
    // drop the vertices that no list uses, and put those of the far versions first
    const re = new Int32Array(N).fill(-1); let c = 0; const use = []; for (const L of [L2, L1, L0]) for (const v of L) if (re[v] < 0) { re[v] = c++; use.push(v); }
    const pick = (a, k) => { const r = new Array(c * k); for (let i = 0; i < c; i++) for (let j = 0; j < k; j++) r[i * k + j] = a[use[i] * k + j]; return r; };
    out[p.name] = { P: pick(o.P, 3), N: pick(o.N, 3), A: pick(o.A, 1), M: pick(o.M, 1), B: pick(o.B, 4), W: pick(o.W, 4), I: [L0, L1, L2].map(L => Array.from(L, v => re[v])) };
    const r = [c, L0.length / 3, L1.length / 3, L2.length / 3]; sum = sum.map((v, i) => v + r[i]); console.log('  ' + p.name.padEnd(10), o.I.length / 3, '->', r.join(' '));
  }
  console.log('  total', sum.join(' ')); return out;
}
// Per vertex: int16 position (1/100 cm), int8 normal, uint8 shade, material, bones, weights. Then the three uint16 lists.
export function pack(o) {
  const n = o.P.length / 3, t = o.I.map(l => l.length); if (n > 65535) throw Error('too many vertices'); const b = Buffer.alloc(16 + n * 20 + 4 + (t[0] + t[1] + t[2]) * 2); let q = 16; b.writeUInt32LE(n, 0); t.forEach((v, i) => b.writeUInt32LE(v, 4 + i * 4));
  for (const v of o.P) { b.writeInt16LE(clamp(Math.round(v * 100), -32767, 32767), q); q += 2; } for (let i = 0; i < n; i++) { const l = hypot(o.N[i * 3], o.N[i * 3 + 1], o.N[i * 3 + 2]) || 1; for (let j = 0; j < 3; j++) b.writeInt8(Math.round(o.N[i * 3 + j] / l * 127), q++); q++; }
  for (let i = 0; i < n; i++) { b[q++] = Math.round(o.A[i] * 255); b[q++] = o.M[i]; } for (const v of o.B) b[q++] = v; for (const v of o.W) b[q++] = Math.round(v * 255); q += q % 2; for (const l of o.I) for (const v of l) { b.writeUInt16LE(v, q); q += 2; } return b.subarray(0, q).toString('base64');
}
