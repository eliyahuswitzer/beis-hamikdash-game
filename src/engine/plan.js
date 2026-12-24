// A Plan collects building pieces as plain data, plus floors to walk on and solids to bump into.
export class Plan {
  constructor() { Object.assign(this, { boxes: [], columns: [], halves: [], ramps: [], lattices: [], extras: [], walk: [], solid: [], spots: {}, routes: {}, zones: [], people: [], walkers: [], tables: [], labels: [], doors: [] }); }
  box(mat, x0, x1, y0, y1, z0, z1, o = {}) {
    this.boxes.push({ mat, x0, x1, y0, y1, z0, z1, ...o });
    if (o.walk) this.walk.push({ x0, x1, z0, z1, y: y1, deep: o.deep }); // `deep` is for a floor below another floor: how high the space above it is
    if (o.solid || o.over) this.solid.push({ x0, x1, z0, z1, y0, y1, over: o.over, walk: o.walk }); // `over` marks a roof: it stops the camera, not the map
  }
  guard(r) { this.solid.push({ y0: -9, y1: 999, ...r }); }
  // A wall running along `axis`, a0..a1 thick, b0..b1 long, with gates cut at c.
  wall(axis, a0, a1, b0, b1, y0, y1, gates = [], o = {}) {
    const mat = o.mat || 'stone';
    const put = (m, a, b, c, d, e, f, k) => axis === 'z' ? this.box(m, a, b, c, d, e, f, k) : this.box(m, e, f, c, d, a, b, k);
    let at = b0;
    for (const g of [...gates].sort((p, q) => p.c - q.c)) {
      const l = g.c - g.w / 2, r = g.c + g.w / 2, base = g.y ?? y0, head = base + g.h;
      put(mat, a0, a1, y0, y1, at, l, { solid: 1 }); at = r;
      if (base > y0) put(mat, a0, a1, y0, base, l, r, { walk: 1, solid: 1 });
      if (head < y1) put(mat, a0, a1, head, y1, l, r, { solid: 1 });
      if (!g.door) continue;
      const m = g.mat || 'gold', out = .35;
      if (a1 - a0 > 3) { // stone doorposts and lintel
        for (const s of [-1, 1]) { const e = s < 0 ? l : r, jamb = (f, t, o) => put('marble', a0 - o, a1 + o, base, head, Math.min(e + s * f, e + s * t), Math.max(e + s * f, e + s * t)); jamb(0, .5, out); jamb(.5, 1.1, out + .14); jamb(1.1, 1.6, out + .32); put('marble', a0 - out - .5, a1 + out + .5, base, base + .8, Math.min(e, e + s * 1.75), Math.max(e, e + s * 1.75)); } // stepped mouldings
        for (const [y, t, o, w] of [[0, .55, out, 1.6], [.55, 1.15, out + .14, 1.6], [1.15, 1.6, out + .32, 1.6], [1.6, 1.95, out + .7, 2], [1.95, 2.25, out + 1, 2.3]]) put('marble', a0 - o, a1 + o, head + y, head + t, l - w, r + w);
        if (g.gable) this.extras.push({ k: 'gable', x: g.c, y: head + 2, z: (a0 + a1) / 2, w: g.w + 6, d: a1 - a0 + 2 });
      }
      if (g.door === 'open') { put(m, a0 + .1, a1 - .1, base, head, l, l + .25); put(m, a0 + .1, a1 - .1, base, head, r - .25, r); }
      else { // two leaves that the player can push open. `bar` is what stops him until then
        const c = (a0 + a1) / 2, bar = axis === 'z' ? { x0: c - .3, x1: c + .3, z0: l, z1: r, y0: base, y1: head } : { x0: l, x1: r, z0: c - .3, z1: c + .3, y0: base, y1: head }; this.solid.push(bar);
        this.doors.push({ axis, x: axis === 'z' ? c : g.c, z: axis === 'z' ? g.c : c, y: base, w: g.w, h: g.h, mat: m, bar, say: g.say, src: g.src, shut: g.shut }); }
    }
    put(mat, a0, a1, y0, y1, at, b1, { solid: 1 });
    if (!o.plain) { // cornice and pilasters
      for (const [d, u, out] of [[-1.1, -.75, .3], [0, .4, .75], [.4, .75, .95], [.75, 1, 1.15]]) put('lime', a0 - out, a1 + out, y1 + d, y1 + u, b0, b1);
      for (let b = b0 + .8; b < b1 - .5; b += 1.5) for (const a of [a0 - .35, a1 + .35]) this.extras.push({ k: 'tooth', x: axis === 'z' ? a : b, z: axis === 'z' ? b : a, y: y1 - .3, w: axis === 'z' ? .7 : .75, d: axis === 'z' ? .75 : .7 });
      if (y1 - y0 > 24) for (let b = b0 + 6; b < b1 - 4; b += 12) if (!gates.some(g => Math.abs(g.c - b - 1) < g.w / 2 + 4)) put(mat, a0 - .5, a1 + .5, y0 + (y1 - y0) * .5, y1, b, b + 2);
    }
  }
  column(mat, x, z, y, h, r) { this.columns.push({ mat, x, z, y, h, r }); this.solid.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0: y, y1: y + h, round: { x, z, r } }); }
  half(mat, x, z, r, y0, y1) { this.halves.push({ mat, x, z, r, y0, y1 }); this.walk.push({ x0: x, x1: x + r, z0: z - r, z1: z + r, y: y1, disc: { x, z, r } }); }
  ramp(mat, x0, x1, zLow, zHigh, y0, y1, o) { this.ramps.push({ mat, x0, x1, zLow, zHigh, y0, y1, ...o }); const r = { x0, x1, z0: Math.min(zLow, zHigh), z1: Math.max(zLow, zHigh), slope: { zLow, zHigh, y0, y1 } }; this.solid.push({ ...r, y0, y1 }); this.walk.push({ ...r, y: y1 }); }
  stairs(mat, x0, x1, zTop, zLow, y0, y1) { // from zLow up to zTop
    const n = Math.round((y1 - y0) / .5), d = (zTop - zLow) / n;
    for (let i = 0; i < n; i++) { const a = zLow + d * i; this.box(mat, x0, x1, y0, y0 + (i + 1) * (y1 - y0) / n, Math.min(a, zTop), Math.max(a, zTop), { walk: 1 }); }
  }
  stairsX(mat, z0, z1, xTop, xLow, y0, y1) { const n = Math.round((y1 - y0) / .5), d = (xTop - xLow) / n; for (let i = 0; i < n; i++) { const a = xLow + d * i; this.box(mat, Math.min(a, xTop), Math.max(a, xTop), y0, y0 + (i + 1) * (y1 - y0) / n, z0, z1, { walk: 1 }); } }
  label(t, x, y, z, side) { this.labels.push({ t, x, y, z, side }); }
  lattice(r, h, gaps, repaired) { // fence with openings; repaired breaches are drawn in newer wood
    const runs = { e: ['z', r.x1, r.z0, r.z1], w: ['z', r.x0, r.z0, r.z1], n: ['x', r.z0, r.x0, r.x1], s: ['x', r.z1, r.x0, r.x1] };
    for (const [side, [axis, at, a, b]] of Object.entries(runs)) {
      const cuts = [...gaps.filter(g => g.side === side).map(g => [g.c - g.w / 2, g.c + g.w / 2, 'gap']), ...(repaired[side] || []).map(c => [c - 4, c + 4, 'new'])].sort((p, q) => p[0] - q[0]);
      let s = a; const add = (p, q, kind) => { if (q - p < .1) return; this.lattices.push({ axis, at, a: p, b: q, h, kind });
        this.solid.push(axis === 'z' ? { x0: at - .3, x1: at + .3, z0: p, z1: q, y0: 0, y1: 5 } : { x0: p, x1: q, z0: at - .3, z1: at + .3, y0: 0, y1: 5 }); };
      for (const [p, q, k] of cuts) { add(s, p, 'old'); if (k === 'new') add(p, q, 'new'); s = q; }
      add(s, b, 'old');
    }
  }
  extra(k, x, y, z, o) { this.extras.push({ k, x, y, z, ...o }); }
  dome(mat, x, y, z, r) { this.extra('dome', x, y, z, { mat, r }); }
  ring(x, y, z) { this.extra('ring', x, y, z); }
  spike(x, y, z) { this.extra('spike', x, y, z); }
  logs(x, y, z) { this.extra('logs', x, y, z); this.solid.push({ x0: x - 3, x1: x + 3, z0: z - 2, z1: z + 2, y0: y, y1: y + 3 }); }
  jar(x, y, z) { this.extra('jar', x, y, z); this.solid.push({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1, y0: y, y1: y + 3 }); }
  fire(x, y, z) { this.extra('fire', x, y, z); }
  laver(x, y, z) { this.extra('laver', x, y, z); this.solid.push({ x0: x - 2, x1: x + 2, z0: z - 2, z1: z + 2, y0: y, y1: y + 5 }); }
  vine(x, y, z) { this.extra('vine', x, y, z); }
}
