// Opens one part of a figure. squeeze() in tools/sculpt/squeeze.mjs writes it, and says how the bytes are laid out.
const back = z => (z >>> 1) ^ -(z & 1);
export function unpack(str) {
  const bin = atob(str), b = new Uint8Array(bin.length); for (let i = 0; i < b.length; i++) b[i] = bin.charCodeAt(i);
  const d = new DataView(b.buffer), n = d.getUint32(0, true), t = [4, 8, 12].map(o => d.getUint32(o, true) / 3); let q = 16;
  const bytes = (wide, used = wide) => { const out = new Uint8Array(n * wide); for (let j = 0; j < used; j++) { let v = 0; for (let i = 0; i < n; i++) out[i * wide + j] = v = (v + back(b[q++])) & 255; } return out; };
  const pos = new Int16Array(n * 3); for (let j = 0; j < 3; j++) { let v = 0; for (let i = 0; i < n; i++) pos[i * 3 + j] = v += back(b[q + i] | b[q + n * 3 + i] << 8); q += n; } q += n * 3;
  const nor = new Int8Array(bytes(4, 3).buffer), look = bytes(2), bone = bytes(4), weight = bytes(4);
  const index = t.map(m => { const out = new Uint16Array(m * 3), at = i => b[q + i] | b[q + m * 3 + i] << 8; let v = 0; for (let i = 0; i < m; i++) { v += at(i); const w = v + at(m + i); out[i * 3] = v; out[i * 3 + 1] = w; out[i * 3 + 2] = w + back(at(m * 2 + i)); } q += m * 6; return out; });
  return { n, pos, nor, look, bone, weight, index };
}
