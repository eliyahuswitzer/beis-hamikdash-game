// squeeze({n, pos, nor, look, bone, weight, index}) puts one part of a figure into text that gzip makes small. src/figures/unpack.js opens it.
// The points are put in the order in which the triangles use them, and the triangles in the order of their first point, which changes nothing on the screen.
// Then comes the count of points and of the three lists, and after them one column after another, each number as its step from the one before:
// positions (x, y, z: all low bytes, then all high bytes), normals (3), shade and material, bones (4), weights (4), and for each list of triangles
// the first point, the way to the second and the way from there to the third (low bytes, then high bytes).
const fold = v => ((v << 1) ^ (v >> 31));
export function squeeze(o) {
  const { n } = o, to = new Int32Array(n).fill(-1), order = []; for (const l of o.index) for (const v of l) if (to[v] < 0) { to[v] = order.length; order.push(v); } for (let v = 0; v < n; v++) if (to[v] < 0) { to[v] = order.length; order.push(v); }
  const out = [], byte = (a, wide, used = wide) => { for (let j = 0; j < used; j++) { let was = 0; for (const v of order) { const x = a[v * wide + j]; out.push(fold(((x - was) << 24) >> 24) & 255); was = x; } } };
  const two = l => { for (const v of l) out.push(v & 255); for (const v of l) out.push(v >> 8 & 255); };
  const steps = []; for (let j = 0; j < 3; j++) { let was = 0; for (const v of order) { const x = o.pos[v * 3 + j]; steps.push(fold(((x - was) << 16) >> 16) & 65535); was = x; } } two(steps);
  byte(o.nor, 4, 3); byte(o.look, 2); byte(o.bone, 4); byte(o.weight, 4);
  for (const l of o.index) {
    const T = []; for (let i = 0; i < l.length; i += 3) { const t = [to[l[i]], to[l[i + 1]], to[l[i + 2]]], r = t.indexOf(Math.min(...t)); T.push([t[r], t[(r + 1) % 3], t[(r + 2) % 3]]); }
    T.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let was = 0; two([...T.map(t => { const s = t[0] - was; was = t[0]; return s; }), ...T.map(t => t[1] - t[0]), ...T.map(t => { const s = fold(t[2] - t[1]); if (s > 65535) throw Error('a triangle too far apart'); return s; })]);
  }
  const head = Buffer.alloc(16); head.writeUInt32LE(n, 0); o.index.forEach((l, i) => head.writeUInt32LE(l.length, 4 + i * 4)); return Buffer.concat([head, Buffer.from(out)]).toString('base64');
}
