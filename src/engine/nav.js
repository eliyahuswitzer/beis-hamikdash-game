// Finds a way on foot from anywhere to anywhere, so the arrows work wherever the player has wandered. The ground is a grid of 2-amah cells.
const C = 2, GAP = .9;
export class Nav {
  constructor(phys, plan, barred) {
    this.phys = phys; const w = plan.walk.filter(q => !q.at); // over open land he goes straight
    this.x0 = Math.min(...w.map(q => q.x0)); this.z0 = Math.min(...w.map(q => q.z0)); this.nx = Math.ceil((Math.max(...w.map(q => q.x1)) - this.x0) / C); this.nz = Math.ceil((Math.max(...w.map(q => q.z1)) - this.z0) / C);
    const n = this.nx * this.nz, h = this.h = new Float32Array(n).fill(-1e9), bad = this.bad = new Uint8Array(n), span = (a, b, o, m) => [Math.max(0, Math.ceil((a - o) / C - .5)), Math.min(m - 1, Math.floor((b - o) / C - .5))];
    const each = (q, r, fn) => { const [a, b] = span(q.x0 - r, q.x1 + r, this.x0, this.nx), [c, d] = span(q.z0 - r, q.z1 + r, this.z0, this.nz); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) fn(i * this.nz + j, this.x0 + (i + .5) * C, this.z0 + (j + .5) * C); };
    for (const q of w) each(q, 0, (k, x, z) => { if (q.disc && Math.hypot(x - q.disc.x, z - q.disc.z) > q.disc.r) return; h[k] = Math.max(h[k], phys.top(q, z)); });
    for (const q of plan.solid) if (!q.over) each(q, GAP, (k, x, z) => { if (q.round && Math.hypot(x - q.round.x, z - q.round.z) > q.round.r + GAP) return; if (phys.top(q, z) > h[k] + 1.15 && q.y0 < h[k] + 3) bad[k] = 1; });
    this.cost = new Uint8Array(n).fill(1); for (let k = 0; k < n; k++) if (bad[k]) for (const d of [1, -1, this.nz, -this.nz]) if (k + d >= 0 && k + d < n) this.cost[k + d] = 3; // keep a little away from walls
    for (const q of barred) each(q, 0, k => { this.cost[k] = 40; });
    this.key = ''; this.from = new Float64Array(n); this.next = new Int32Array(n);
  }
  cell(x, z) { const i = Math.floor((x - this.x0) / C), j = Math.floor((z - this.z0) / C); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : i * this.nz + j; }
  at(k) { return { x: this.x0 + (Math.floor(k / this.nz) + .5) * C, z: this.z0 + (k % this.nz + .5) * C }; }
  open(x, z) { let k = this.cell(x, z); if (k >= 0 && !this.bad[k] && this.h[k] > -1e8) return k; for (let r = 1; r < 5; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { k = this.cell(x + a * C, z + b * C); if (k >= 0 && !this.bad[k] && this.h[k] > -1e8) return k; } return -1; }
  joined(a, b) { const d = Math.abs(this.h[a] - this.h[b]); if (d < 1.2) return true; if (d > 3.2) return false; const p = this.at(a), q = this.at(b); let y = this.h[a]; for (let i = 1; i <= 8; i++) { const f = this.phys.floor(p.x + (q.x - p.x) * i / 8, p.z + (q.z - p.z) * i / 8, 1e5); if (f == null || Math.abs(f - y) > 1.2) return false; y = f; } return true; }
  spread(x, z) { // distance from every cell to the goal
    const key = `${x},${z}`; if (key === this.key) return; this.key = key; const { from, next, nz, bad, h } = this, goal = this.open(x, z); from.fill(1e9); next.fill(-1); if (goal < 0) return; from[goal] = 0;
    const heap = [[0, goal]], push = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (heap[c + 1]?.[0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; };
    while (heap.length) { const [d, k] = pop(); if (d > from[k]) continue; const j = k % nz; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b || j + b < 0 || j + b >= nz) continue; const q = k + a * nz + b; if (q < 0 || q >= h.length || bad[q] || h[q] < -1e8 || (a && b && (bad[k + a * nz] || bad[k + b]))) continue; const e = d + (a && b ? 1.414 : 1) * this.cost[q]; if (e < from[q] && this.joined(q, k)) { from[q] = e; next[q] = k; push([e, q]); } } }
  }
  sees(a, b, last3 = 0) { // walks the straight line in half-amah steps, the way the player would. The end may be close to a wall when it is the goal itself
    const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(l * 2)), end = last3 ? n - 3 : n + 1; let last = this.cell(a.x, a.z), y = this.phys.floor(a.x, a.z, 1e5) ?? 0;
    for (let i = 1; i <= n; i++) {
      const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n, k = this.cell(x, z); if (k < 0 || (this.bad[k] && i < end)) return false; if (k !== last) { if (last >= 0 && i < end && !this.joined(last, k)) return false; last = k; }
      const f = this.phys.floor(x, z, 1e5); if (f != null && y - f > 1.3) return false; if (i < end && (f == null || f > y + 1.2 || (i > 2 && this.phys.hit(x, z, y)))) return false; y = f ?? y;
    }
    return true;
  }
  path(p, goal) { // turning points from p up to, but not including, the goal
    if (this.sees(p, goal, 1)) return []; this.spread(goal.x, goal.z); let k = this.open(p.x, p.z); if (k < 0 || this.next[k] < 0) return []; const all = []; for (let i = 0; i < 2000 && k >= 0; i++) { all.push(this.at(k)); k = this.next[k]; }
    const out = []; let a = p, i = 0; while (i < all.length - 1) { let j = Math.min(all.length - 1, i + 60); while (j > i + 1 && !this.sees(a, all[j])) j -= j - i > 12 ? 4 : 1; if (j >= all.length - 1) break; j = Math.max(j, i + 1); a = all[j]; i = j; out.push(a); } return out;
  }
}
