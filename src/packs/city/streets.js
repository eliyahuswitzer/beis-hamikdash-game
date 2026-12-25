// What the city looks like: houses, shops, the pool, the gate and the high stone. This file is only fetched when the player is on his way out.
import { Plan } from '../../engine/plan.js';
import { buildMeshes } from '../../engine/build.js';
import { weathered } from '../../engine/materials.js';
import { AREA, POOL, GATE, SOUTH, MID, high, wallAt } from './layout.js';
let T; const S = Math.sin, C = Math.cos, PI = Math.PI;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, between = (a, b) => a + (b - a) * rnd(), pick = l => l[Math.floor(rnd() * l.length)];

// ---- materials: the stone of the game in a few shades, so that no two houses next to each other are the same
let mats = null;
function materials(M) {
  if (mats) return mats; const own = (from, color, o = {}) => { const m = M[from].clone(); m.onBeforeCompile = M[from].onBeforeCompile; m.customProgramCacheKey = M[from].customProgramCacheKey; m.color.set(color); Object.assign(m, o); m.userData = { ...M[from].userData }; return m; }, ashlar = color => { const m = own('stone', color); m.userData.size = 9; return m; }, wall = color => weathered(new T.MeshStandardMaterial({ color, map: M.lime.map, normalMap: M.lime.normalMap, normalScale: M.lime.normalScale, roughness: .95 }), { streak: .34, vary: .3 });
  mats = { stone: M.stone, pave: M.pave, lime: M.lime, cedar: M.cedar, dark: M.dark, plaster: M.plaster, marble: M.marble, redstone: M.redstone, water: M.water, bronze: M.bronze, latticeNew: M.latticeNew, lattice: M.lattice, gold: M.gold, house0: wall('#f1ebe0'), house1: ashlar('#efe6d8'), house2: wall('#fbf7ef'), house3: ashlar('#d8cfc2'), roof: own('plaster', '#e2d5bb'), lane: own('pave', '#d9ccb2'), earth: weathered(new T.MeshStandardMaterial({ color: '#b39a75', roughness: 1 }), { vary: .5, wear: .3 }), door: own('cedar', '#a9805a'), blue: own('cedar', '#7f97a6'), shade: new T.MeshStandardMaterial({ color: '#2b231c', roughness: 1 }), win: new T.MeshStandardMaterial({ color: '#2a221b', roughness: .9, emissive: '#ff9d3b', emissiveIntensity: 0 }) };
  mats.win.userData.lit = 1; for (const m of Object.values(mats)) m.userData.size ||= 11; return mats;
}

// ---- small things, drawn as copies of a few shapes
class Goods {
  constructor() { this.l = {}; }
  put(k, x, y, z, s = 1, color = '#ffffff', turn = 0, tip = 0) { (this.l[k] ||= []).push([x, y, z, s, color, turn, tip]); }
  shapes() {
    const lat = (p, n = 14) => new T.LatheGeometry(p.map(a => new T.Vector2(...a)), n);
    return { ball: new T.IcosahedronGeometry(.16, 1), loaf: new T.SphereGeometry(.34, 12, 8).scale(1, .5, .8), jar: lat([[0, 0], [.26, 0], [.52, .42], [.54, .8], [.3, 1.25], [.22, 1.45], [.3, 1.62], [.2, 1.6]]), jug: lat([[0, 0], [.2, 0], [.33, .28], [.3, .6], [.13, .85], [.17, 1], [.1, .98]]), bowl: lat([[0, 0], [.24, 0], [.42, .24], [.46, .3], [.36, .24], [0, .1]]), basket: lat([[0, 0], [.46, 0], [.66, .5], [.7, .56], [.6, .5], [.42, .08], [0, .06]]), heap: new T.SphereGeometry(.56, 14, 7, 0, 7, 0, PI / 2).scale(1, .62, 1), roll: new T.CylinderGeometry(.2, .2, 1.7, 12).rotateZ(PI / 2), coin: new T.CylinderGeometry(.09, .09, .03, 10), sandal: new T.BoxGeometry(.62, .1, .24), scroll: new T.CylinderGeometry(.09, .09, .8, 8).rotateZ(PI / 2), sack: new T.SphereGeometry(.55, 10, 8).scale(1, 1.15, .85), rose: new T.IcosahedronGeometry(.19, 1), bush: new T.IcosahedronGeometry(.95, 4) };
  }
  build(root) {
    const G = this.shapes(), o = new T.Object3D(), c = new T.Color(), mat = new T.MeshStandardMaterial({ roughness: .85 }); { const b = G.bush.attributes.position; for (let i = 0; i < b.count; i++) { const k = 1 + .2 * S(b.getX(i) * 9 + b.getY(i) * 7) * C(b.getZ(i) * 8); b.setXYZ(i, b.getX(i) * k, b.getY(i) * k, b.getZ(i) * k); } G.bush.computeVertexNormals(); }
    for (const [k, l] of Object.entries(this.l)) { const m = new T.InstancedMesh(G[k], mat, l.length); l.forEach(([x, y, z, s, color, turn, tip], i) => { o.position.set(x, y, z); o.rotation.set(tip, turn, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(color)); }); m.castShadow = l.length < 700; m.receiveShadow = true; m.computeBoundingSphere(); root.add(m); }
  }
}

// ---- houses. `lot` places boxes along one side of a block: u runs along the street, d goes in from it (and below zero, out into it)
const WALLS = ['house0', 'house1', 'house2', 'house3', 'house0', 'house2'];
function lot(p, b, side) {
  const s = b.side[side], z = side === 'w' || side === 'e', edge = { w: b.x0, e: b.x1, n: b.z0, s: b.z1 }[side], sign = side === 'w' || side === 'n' ? 1 : -1;
  const rect = (u0, u1, d0, d1) => { const a = edge + sign * d0, c = edge + sign * d1, l = Math.min(a, c), h = Math.max(a, c); return z ? [l, h, u0, u1] : [u0, u1, l, h]; };
  return { s, z, sign, level: u => high(s, u), at: (u, d) => z ? [edge + sign * d, u] : [u, edge + sign * d], face: z ? (sign > 0 ? PI : 0) : sign > 0 ? PI / 2 : -PI / 2, box(mat, u0, u1, d0, d1, y0, y1, o) { const [x0, x1, z0, z1] = rect(u0, u1, d0, d1); if (x1 - x0 > .01 && y1 - y0 > .01 && z1 - z0 > .01) p.box(mat, x0, x1, y0, y1, z0, z1, o); }, rect };
}
const FLOOR = 8.2;
function parapet(p, [x0, x1, z0, z1], y, m) { const h = 1.8, t = .7; p.box('roof', x0 + .1, x1 - .1, y - .3, y, z0 + .1, z1 - .1); for (const r of [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) p.box(m, r[0], r[1], y - .3, y + h, r[2], r[3]); } // every roof has a maakeh of ten tefachim
function upstairs(p, r, y, m) { // a small room on the roof, set back from the street so that nothing hangs over it
  const [x0, x1, z0, z1] = r, w = x1 - x0, d = z1 - z0; if (w < 11 || d < 11) return; const along = w > d, a = between(.42, .6), end = rnd() < .5; const q = along ? (end ? [x0, x0 + w * a, z0, z1] : [x1 - w * a, x1, z0, z1]) : end ? [x0, x1, z0, z0 + d * a] : [x0, x1, z1 - d * a, z1]; p.box(m, q[0], q[1], y, y + 6.6, q[2], q[3], { noTop: 1 }); parapet(p, q, y + 6.6, m);
  const cx = along ? (end ? q[1] : q[0]) : (q[0] + q[1]) / 2, cz = along ? (q[2] + q[3]) / 2 : end ? q[3] : q[2]; along ? p.box('door', cx - .08, cx + .08, y, y + 4.4, cz - 1, cz + 1) : p.box('door', cx - 1, cx + 1, y, y + 4.4, cz - .08, cz + .08);
}
function house(p, L, u0, u1, depth, base, o = {}) {
  const ys = [L.level(u0 + .1), L.level((u0 + u1) / 2), L.level(u1 - .1)], hi = Math.max(...ys), lo = Math.min(...ys), m = o.m || pick(WALLS), floors = o.low ? 1 : rnd() < .55 ? 2 : 1, top = hi + FLOOR * floors + between(-.4, 1.2) - (floors - 1) * .8, r = L.rect(u0, u1, 0, depth);
  p.box(m, r[0], r[1], Math.min(base, lo - 2), top, r[2], r[3], { noTop: 1, noBottom: 1 }); parapet(p, r, top, m); if (!o.low && rnd() < .34) upstairs(p, r, top, m);
  L.box('lime', u0, u1, -.1, 0, top - .35, top); front(p, L, u0, u1, floors, m, o);
}
// The doorway with its posts, the mezuzah on the right of whoever goes in, and small windows high above the street.
function door(p, L, u, y, o = {}) {
  const w = o.w || 1.15, h = 4.7; L.box('lime', u - w - .55, u - w, -.16, .3, y - 1, y + h + .6); L.box('lime', u + w, u + w + .55, -.16, .3, y - 1, y + h + .6); L.box('lime', u - w - .8, u + w + .8, -.2, .3, y + h, y + h + .8); L.box('lime', u - w - .1, u + w + .1, -.2, .2, y - 1.5, y + .16);
  L.box(o.m || pick(['door', 'door', 'blue', 'cedar']), u - w, u + w, -.05, .1, y + .16, y + h); for (const k of [-.5, .5]) L.box('dark', u + k * w - .05, u + k * w + .05, -.08, 0, y + .5, y + h - .3); L.box('bronze', u + w * .7 - .1, u + w * .7 + .1, -.14, 0, y + 2.2, y + 2.5);
  const right = L.z ? L.sign : -L.sign, q = u + right * (w + .28); L.box('cedar', q - .06, q + .06, -.24, -.1, y + 3.15, y + 3.7);
}
const window_ = (L, u, y, w = .5, h = 1.3) => { L.box('lime', u - w - .22, u + w + .22, -.1, .2, y - .3, y); L.box('lime', u - w - .22, u + w + .22, -.1, .2, y + h, y + h + .3); L.box('win', u - w, u + w, -.04, .2, y, y + h); for (const k of [-.33, .33]) L.box('cedar', u + k * w - .04, u + k * w + .04, -.07, 0, y, y + h); };
function front(p, L, u0, u1, floors, m, o) {
  const w = u1 - u0, side = rnd() < .5 ? .3 : .68, u = u0 + w * side; let y = Math.max(L.level(u - 1.1), L.level(u + 1.1)); if (!o.blind) door(p, L, u, y);
  for (let f = 0; f < floors; f++) for (let v = u0 + 2.6; v < u1 - 2; v += between(3.8, 6)) { const base = L.level(v) + (f ? FLOOR + 1.6 : 5.6); if (f || Math.abs(v - u) > 2.6 || base > y + 5.8) window_(L, v, base, f ? .6 : .4, f ? 1.7 : 1); }
}

// ---- shops. The wares lie inside, behind the line of the houses, because nothing may stand out into the street
const WARES = ['bread', 'fruit', 'spice', 'cloth', 'jars', 'oil', 'coins', 'sandals', 'baskets', 'olives', 'wool', 'spice'];
function shop(p, G, L, u0, u1, depth, base, kind, open, list) {
  const w = u1 - u0, m = pick(WALLS), c = (u0 + u1) / 2, half = w / 2 - 1.3, ys = [L.level(c - half), L.level(c), L.level(c + half)], y = Math.max(...ys), h = 6.2, D = 6, r = L.rect(u0, u1, 0, depth), two = rnd() < .6, top = Math.max(L.level(u0 + .1), L.level(u1 - .1)) + (two ? 15.4 : 9.4) + rnd();
  L.box(m, u0, u1, D, depth, base, top, { noTop: 1, noBottom: 1 }); for (const s of [-1, 1]) L.box(m, s < 0 ? u0 : c + half, s < 0 ? c - half : u1, 0, D, base, y + h, { noBottom: 1 }); L.box(m, u0, u1, 0, D, y + h, top, { noTop: 1 }); parapet(p, r, top, m); L.box('lime', c - half - .5, c + half + .5, -.12, .4, y + h - .2, y + h + .8); L.box('lane', c - half, c + half, 0, D, base, y + .02); L.box('lime', u0, u1, -.1, 0, top - .35, top);
  if (two) for (const k of [-.55, 0, .55]) window_(L, c + k * half * 1.3, y + h + 3, .55, 1.6);
  if (!open) { const n = Math.round(half * 2 / .75); for (let i = 0; i < n; i++) { const a = c - half + half * 2 * i / n; L.box(i % 2 ? 'door' : 'cedar', a + .02, a + half * 2 / n - .02, .15, .4, y, y + h - .2); } L.box('dark', c - half, c + half, .02, .15, y + 2.6, y + 2.9); return; }
  const put = (k, u, d, h2, s, col, turn = 0, tip = 0) => { const [x, z] = L.at(u, d); G.put(k, x, y + h2, z, s, col, L.face + turn, tip); }, F = half - .3;
  L.box('cedar', c - half, c + half, .5, 1.7, y + 1.9, y + 2.1); L.box(m, c - half, c + half, .6, 1.6, y, y + 1.9); for (const v of [2.4, 4.1]) L.box('cedar', c - half, c + half, D - 1.1, D, y + v, y + v + .14);
  const row = (n, f) => { for (let i = 0; i < n; i++) f(c - F + 2 * F * (i + .5) / n, i); }, pile = (u, d, h0, col, n = 16) => { put('basket', u, d, h0, .85, '#b08a52'); for (let i = 0; i < n; i++) { const a = i * 2.4, q = .42 * Math.sqrt((i % 9) / 9); put('ball', u + C(a) * q, d + S(a) * q, h0 + .42 + (i > 8 ? .2 : 0), .95 + rnd() * .3, typeof col === 'function' ? col(i) : col); } };
  if (kind === 'bread') { row(6, u => { for (let i = 0; i < 3; i++) put('loaf', u + between(-.1, .1), 1.05 + (i % 2) * .15, 2.25 + i * .28, 1.1, pick(['#c08a4a', '#b57a3a', '#cf9c5e']), rnd()); }); for (const v of [2.55, 4.25]) row(6, u => put('loaf', u, D - .55, v + .18, 1, '#c89450', rnd())); }
  else if (kind === 'fruit') row(4, (u, i) => pile(u, 1.1, 2.1, [['#7b2f4a', '#5c2340'], ['#c7452c', '#b4381f'], ['#d9a93f', '#c9942c'], ['#7d9440', '#93a84c']][i][0], 18));
  else if (kind === 'olives') { row(4, (u, i) => pile(u, 1.1, 2.1, i % 2 ? '#3d3a2c' : '#77803a', 22)); row(5, u => put('jug', u, D - .5, 2.55, 1.1, '#b06a42')); }
  else if (kind === 'spice') { const l = ['#b5622b', '#d6a13a', '#7a4326', '#8f9a58', '#a83a2a', '#d8c79c']; row(5, (u, i) => { put('basket', u, 1.1, 2.1, .8, '#a27c48'); put('heap', u, 1.1, 2.5, .82, l[i % 6]); }); for (const v of [2.55, 4.25]) row(8, (u, i) => put(i % 3 ? 'jug' : 'bowl', u, D - .55, v, .8, pick(['#b06a42', '#c98a5a', '#8f5a3c']))); }
  else if (kind === 'cloth' || kind === 'wool') { const l = kind === 'wool' ? ['#f2ead8', '#e6d9bd', '#d8c6a4', '#efe6d2'] : ['#8a2f3a', '#2f5479', '#d9c7a0', '#6d7a3f', '#a5673a', '#efe6d2', '#5a3f6b']; row(4, u => { for (let i = 0; i < 4; i++) put('roll', u, 1.1 + (i % 2) * .2 - .1, 2.3 + Math.floor(i / 2) * .36, .95, pick(l)); }); for (const v of [2.55, 4.25]) for (const e of [0, .4]) row(3, u => put('roll', u, D - .55, v + .22 + e, 1, pick(l))); }
  else if (kind === 'jars' || kind === 'oil') { row(5, u => put('jar', u, 2.6, 0, between(.9, 1.2), pick(['#b5714a', '#a8623c', '#c58a60']))); row(6, (u, i) => put(i % 2 ? 'jug' : 'bowl', u, 1.1, 2.1, 1, pick(['#b5714a', '#c58a60', '#9c5a38']), 0)); for (const v of [2.55, 4.25]) row(6, u => put('jug', u, D - .55, v, 1.05, pick(['#b5714a', '#c58a60', '#a8623c']))); }
  else if (kind === 'coins') { row(5, (u, i) => { for (let k = 0; k < 4 + i % 3; k++) put('coin', u, 1.1, 2.12 + k * .035, 1.7, i % 2 ? '#c9c9c4' : '#b07a44'); }); put('bowl', c - F * .7, 1.15, 2.1, 1, '#9a7a4a'); }
  else if (kind === 'sandals') { row(6, u => { for (const e of [-.16, .16]) put('sandal', u + e, 1.1, 2.2, .85, pick(['#7a5234', '#5f3e28', '#94683f']), PI / 2); }); for (const v of [2.55, 4.25]) row(6, u => put('sandal', u, D - .55, v + .1, 1, pick(['#7a5234', '#94683f']))); }
  else { row(5, u => put('basket', u, 1.1, 2.1, between(.7, 1), pick(['#b08a52', '#c39c62', '#9a7644']))); for (const v of [2.55, 4.25]) row(4, u => put('basket', u, D - .6, v, .8, pick(['#b08a52', '#c39c62']))); row(3, u => put('basket', u, 2.7, 0, 1.4, '#a8834e')); }
  const [x, z] = L.at(c + between(-1, 1), 3.4); list.push({ kind, x, z, y: y + .02, face: L.face, stand: L.at(c, -1.6), u: c, main: L.s.id });
}

// ---- one block: a row of houses along every street, and houses and yards behind them
function fill(p, G, b, base, o) {
  const has = s => b.side?.[s], W = b.x1 - b.x0, D = b.z1 - b.z0, dx = Math.min(16, W / ((has('w') ? 1 : 0) + (has('e') ? 1 : 0) || 1)), dz = Math.min(16, D / ((has('n') ? 1 : 0) + (has('s') ? 1 : 0) || 1)), y = Object.values(o.C.rooms).find(r => r.b === b);
  const inside = (x, z) => z < wallAt(x) - 13, cut = (r, k) => k && r[0] < k[1] && r[1] > k[0] && r[2] < k[3] && r[3] > k[2], keep = y && (() => { const q = y.box(0, y.far || y.thick + y.deep + 1.6, -y.wide / 2 - 1.6, y.wide / 2 + 1.6); return [q.x0, q.x1, q.z0, q.z1]; })();
  const iz0 = b.z0 + (has('n') ? dz : 0), iz1 = b.z1 - (has('s') ? dz : 0);
  for (const side of ['w', 'e', 'n', 's']) { const s = has(side); if (!s) continue; const L = lot(p, b, side), z = side === 'w' || side === 'e', depth = z ? dx : dz; let a = z ? b.z0 : b.x0 + (has('w') ? dx : 0), e = z ? b.z1 : b.x1 - (has('e') ? dx : 0); if (e - a < 4) continue;
    const parts = y && y.side === side ? [[a, y.t - y.wide / 2 - 1.6], [y.t + y.wide / 2 + 1.6, e]] : [[a, e]];
    for (const [f, t] of parts) { let n = Math.max(1, Math.round((t - f) / (s.market ? 11.4 : between(14, 19)))), cuts = Array.from({ length: n + 1 }, (_, i) => f + (t - f) * i / n); for (let i = 1; i < n; i++) cuts[i] += between(-1.2, 1.2);
      for (let i = 0; i < n; i++) { const u0 = cuts[i], u1 = cuts[i + 1], r = L.rect(u0, u1, 0, depth); if (u1 - u0 < 3 || cut(r, keep) || !inside(r[0], r[3]) || !inside(r[1], r[3])) continue; if (s.market && !(i === 0 && f === a) && (i + (side === 'e' ? 1 : 0)) % 7 !== 3 && u1 - u0 > 8) shop(p, G, L, u0, u1, depth, base, WARES[o.n.shop++ % WARES.length], o.open, o.shops); else house(p, L, u0, u1, depth, base, { low: b.low, blind: u1 - u0 < 7 }); } } }
  // behind the row of houses
  const x0 = b.x0 + (has('w') ? dx : 0), x1 = b.x1 - (has('e') ? dx : 0); if (x1 - x0 < 4 || iz1 - iz0 < 4) return; const nx = Math.max(1, Math.round((x1 - x0) / 19)), nz = Math.max(1, Math.round((iz1 - iz0) / 18)), mean = (x, z) => { let y = 0, n = 0; for (const [k, s] of Object.entries(b.side || {})) if (s) { const w = 1 / (1 + Math.abs({ w: x - b.x0, e: x - b.x1, n: z - b.z0, s: z - b.z1 }[k])); y += w * (s.flat ?? high(s, k === 'w' || k === 'e' ? z : x)); n += w; } return n ? y / n : 0; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const r = [x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, iz0 + (iz1 - iz0) * j / nz, iz0 + (iz1 - iz0) * (j + 1) / nz], g = mean((r[0] + r[1]) / 2, (r[2] + r[3]) / 2); if (cut(r, keep) || !inside(r[0], r[3]) || !inside(r[1], r[3])) continue;
    if (rnd() < .22) { p.box('lane', r[0], r[1], base, g, r[2], r[3], { noBottom: 1 }); continue; } const m = pick(WALLS), top = g + (b.low ? 7 : pick([8.4, 9.4, 15.6, 16.4])); p.box(m, r[0], r[1], base, top, r[2], r[3], { noTop: 1, noBottom: 1 }); parapet(p, r, top, m); if (rnd() < .3) upstairs(p, r, top, m); }
}
// The yard of a place: walls around it, a doorway, and what is inside.
function yard(p, r, base, o = {}) {
  const { box, y, thick: k, deep, wide, gap } = r, H = o.h || 8, m = o.m || 'house2', put = (mat, d0, d1, u0, u1, y0, y1, q) => { const b = box(d0, d1, u0, u1); p.box(mat, b.x0, b.x1, y0, y1, b.z0, b.z1, q); }, w = wide / 2, e = r.far || k + deep;
  put(o.floor || 'lane', 0, k + deep, -w, w, base, y); for (const s of [-1, 1]) { put(m, 0, k, s < 0 ? -w - 1.6 : gap / 2, s < 0 ? -gap / 2 : w + 1.6, base, y + H + 2); put(m, k, e + 1.6, s < 0 ? -w - 1.6 : w, s < 0 ? -w : w + 1.6, base, y + H); } if (!o.back) put(m, k + deep, k + deep + 1.6, -w, w, base, y + H);
  put(m, 0, k, -gap / 2, gap / 2, y + 6, y + H + 2); put('lime', -.15, .4, -gap / 2 - .7, -gap / 2, y, y + 6.8); put('lime', -.15, .4, gap / 2, gap / 2 + .7, y, y + 6.8); put('lime', -.2, .4, -gap / 2 - .9, gap / 2 + .9, y + 6, y + 7); put('lime', -.12, k + .12, -w - 1.6, w + 1.6, y + H + 2, y + H + 2.4);
  return put;
}

export async function build(w, open) {
  T = w.THREE; seed = 20260; const M = materials(w.mats), city = w.plan.city, root = new T.Group(), shops = [], rest = () => new Promise(ok => setTimeout(ok)); root.name = 'city';
  const part = async f => { const p = new Plan(), G = new Goods(); f(p, G); const g = buildMeshes(p, M); G.build(g); g.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { o.geometry.computeBoundingSphere(); if (o.material.userData?.lit) root.userData.win = [...(root.userData.win || []), o.material]; } }); root.add(g); await rest(); };
  const o = { C: city, shops, open, n: { shop: 0 } }, low = b => { let y = 0; for (const s of Object.values(b.side)) if (s) y = Math.min(y, s.flat ?? Math.min(s.treads[0].y, s.treads.at(-1).y)); return y - 6; };
  const paved = (p, s) => { for (const t of s.treads) { const m = s.market || s.id === 'steps' ? 'pave' : 'lane'; s.axis === 'z' ? p.box(m, s.x0, s.x1, t.y - 2.4, t.y, t.a, t.b, { noBottom: 1 }) : p.box(m, t.a, t.b, t.y - 2.4, t.y, s.z0, s.z1, { noBottom: 1 }); } };
  // along the walls of Har Habayis
  await part((p, G) => { for (const [x0, x1, z0, z1, y] of city.flats) p.box('pave', x0, x1, y - 1.5, y, z0, z1); for (const b of city.edge) fill(p, G, b, -8, o);
    p.box('pave', -122, -110, -1.5, 0, 432, 455); });
  // three rows of blocks, from the upper streets down
  for (const [z0, z1] of [[470, 646], [646, 816], [816, 906]]) await part((p, G) => { for (const s of city.streets) if (s.z0 >= z0 - 1 && s.z0 < z1 - 1) paved(p, s); for (const b of city.blocks) if (b.z0 >= z0 && b.z0 < z1) { fill(p, G, b, low(b), o); place(p, G, b, city.rooms, low(b)); } });
  await part((p, G) => pool(p, G, city)); await part((p, G) => gate(p, G, city));
  const water = new T.Mesh(new T.PlaneGeometry(POOL.hw * 2, POOL.hd * 2).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#3b7f86', transparent: true, opacity: .74, roughness: .06, metalness: .1 })); water.position.set(POOL.x, city.water, POOL.z); water.receiveShadow = true; root.add(water);
  { const r = city.rooms.mikveh, h = r.hall, q = new T.Mesh(new T.PlaneGeometry(h.x1 - h.x0, h.z1 - h.z0).rotateX(-PI / 2), water.material); q.position.set((h.x0 + h.x1) / 2, r.low + 2.6, (h.z0 + h.z1) / 2); root.add(q); }
  root.userData.shops = shops; root.traverse(o => { if (o.isMesh) o.matrixAutoUpdate = false; o.updateMatrix(); }); return root;
}
function place(p, G, b, R, base) {
  if (b === R.rose.b) { const r = R.rose, put = yard(p, r, base, { floor: 'earth', h: 7 }), at = r.at; put('lane', 3, 33, -2, 2, base, r.y + .04);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const q = at(6 + k * 4.6, s * (4.2 + i * 3.5) + between(-.4, .4)), z = between(.8, 1.15); G.put('bush', q.x, r.y + .8 * z, q.z, z, pick(['#4c6a34', '#587a3c', '#446030']), rnd() * 6); const col = pick(['#c23a52', '#e8b9c0', '#f3e7e2', '#a92a40', '#dc6f86']); for (let n = 0; n < 9; n++) { const a = n * 2.4 + i, h = .25 + .75 * ((n * 7) % 9) / 9, v = Math.sqrt(1 - (h - .1) ** 2) * z; G.put('rose', q.x + C(a) * v, r.y + .8 * z + h * z * .95, q.z + S(a) * v, between(.8, 1.2), col, a); } }
    for (const q of r.solids || []) void q; }
  if (b === R.host.b) { const r = R.host, put = yard(p, r, base, { h: 9 }), w = r.wide / 2, y = r.y; for (const [d0, d1, u0, u1] of [[8, 10, -9, -4], [8, 10, 4, 9]]) { put('cedar', d0, d1, u0, u1, y + 1.5, y + 1.7); for (const a of [d0 + .2, d1 - .4]) for (const c of [u0 + .2, u1 - .4]) put('cedar', a, a + .2, c, c + .2, y, y + 1.5); put('cedar', d0 - 1.6, d0 - .7, u0, u1, y + .7, y + .9); put('cedar', d1 + .7, d1 + 1.6, u0, u1, y + .7, y + .9); for (let i = 0; i < 4; i++) { const q = r.at((d0 + d1) / 2, u0 + .8 + i * 1.1); G.put(i % 2 ? 'bowl' : 'loaf', q.x, y + (i % 2 ? 1.7 : 1.9), q.z, .9, i % 2 ? '#b5714a' : '#c89450'); } }
    put('lime', 21, 24.5, -9, -4, y, y + 3); put('shade', 20.9, 21.1, -7.6, -5.4, y + .6, y + 2.2); /* the oven */ for (let i = 0; i < 5; i++) { const q = r.at(25.4, 3 + i * 1.5); G.put('jar', q.x, y, q.z, between(.9, 1.2), '#b5714a'); } for (const s of [-1, 1]) put('lime', 5, 20, s < 0 ? -w : w - 1.2, s < 0 ? -w + 1.2 : w, y, y + 1.1);
    const v = r.at(-.28, 0); G.cloth = v; put('plaster', -.34, -.22, -2.2, 2.2, y + 5.1, y + 6.4); put('blue', -.36, -.2, -2.2, 2.2, y + 5.35, y + 5.5); } // the cloth over the doorway: guests may come in
  if (b === R.cheder.b) { const r = R.cheder, put = yard(p, r, base, { h: 8 }), y = r.y; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) put('cedar', 10 + i * 2.6, 10.8 + i * 2.6, s < 0 ? -7 : 1.6, s < 0 ? -1.6 : 7, y + .75, y + .95); put('cedar', 6.4, 7.4, -7, -4.6, y + 1.5, y + 1.7); for (const a of [-6.8, -4.9]) put('cedar', 6.5, 7.3, a, a + .2, y, y + 1.5); for (let i = 0; i < 3; i++) { const q = r.at(6.9, -6.4 + i * .7); G.put('scroll', q.x, y + 1.82, q.z, .9, '#e8d9b4', i); } for (let i = 0; i < 6; i++) put('plaster', 20.7, 21.05, -6 + i * 2, -4.6 + i * 2, y + 3, y + 5); }
  if (b === R.mikveh.b) { const r = R.mikveh, put = yard(p, r, base, { h: 8, back: 1 }), y = r.y, W = 5;
    for (const s of [-1, 1]) { put('house2', 15, 32.6, s < 0 ? -12.6 : W, s < 0 ? -W : 12.6, base, y + 8); } put('house2', 31, 32.6, -W, W, base, y + 8); put('house2', 15, 15.6, -W, W, y + 5.2, y + 8); put('house2', 15, 15.6, -.4, .4, y - 1, y + 5.2); put('house2', 15, 32.6, -12.6, 12.6, y + 8, y + 8.8); parapet(p, (q => [q.x0, q.x1, q.z0, q.z1])(r.box(15, 32.6, -12.6, 12.6)), y + 8.8, 'house2');
    for (let i = 0; i < 8; i++) put('plaster', 15 + i * 1.4, i === 7 ? 31 : 16.4 + i * 1.4, -W, W, base, y - .75 * (i + 1)); put('plaster', 15.6, 26.2, -.22, .22, r.low - 1, y + 1.4); for (const u of [-9, 7.4]) put('lime', 5, 13.6, u, u + 1.6, y, y + 1.1); for (const s of [-1, 1]) put('lime', 14.86, 15, s * 2.6 - 1.4, s * 2.6 + 1.4, y + 5.3, y + 6.3); }
}
function pool(p, G, city) {
  const { x, y, z, hw, hd } = POOL, { X0, X1, Z0, Z1 } = city.plaza, B = -96; for (const r of [[X0, X1, Z0, z - hd], [X0, X1, z + hd, Z1], [X0, x - hw, z - hd, z + hd], [x + hw, X1, z - hd, z + hd]]) p.box('pave', r[0], r[1], B, y, r[2], r[3]);
  for (let i = 0; i < city.poolSteps; i++) { const a = i * 1.5, b = i === city.poolSteps - 1 ? 60 : a + 1.5, t = y - i - 1, u = Math.min(hw, b), v = Math.min(hd, b); p.box('lime', x - hw + a, x + hw - a, B, t, z - hd + a, z - hd + v); p.box('lime', x - hw + a, x + hw - a, B, t, z + hd - v, z + hd - a); if (v < hd) { p.box('lime', x - hw + a, x - hw + u, B, t, z - hd + v, z + hd - v); p.box('lime', x + hw - u, x + hw - a, B, t, z - hd + v, z + hd - v); } }
  // houses and a high wall around the open place
  const b = [{ x0: X0 - 52, x1: X0, z0: Z0, z1: Z1, side: { e: { flat: y } } }, { x0: X1, x1: X1 + 52, z0: Z0, z1: Z1 - 14, side: { w: { flat: y } } }]; for (const q of b) fill(p, G, q, B, { C: city, open: false, shops: [], n: { shop: 0 } }); p.box('stone', X1, X1 + 3, B, y + 12, Z1 - 14, Z1 + 4); p.box('stone', X0 - 3, X0, B, y + 12, Z1 - 2, Z1 + 4);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = x + s * (hw + 7), v = z - hd + 3 + i * 6.4; p.column('lime', u, v, y, 9, .95); } for (const s of [-1, 1]) { const u = x + s * (hw + 7); p.box('lime', u - 1.1, u + 1.1, y + 9, y + 10.2, z - hd + 1, z + hd - 1); }
  for (let i = 0; i < 7; i++) G.put('jar', x + hw + 2.2 + (i % 2) * 1.2, y, z - 6 + i * 1.7, between(.9, 1.25), '#b5714a');
}
function gate(p, G, city) {
  const g = GATE, w = g.w / 2, { Z1 } = city.plaza, B = -100, out = g.z + 8, top = POOL.y + 17; for (const d of city.down) p.box('pave', g.x - w, g.x + w, B, d.y, d.z0, d.z1); p.box('pave', g.x - w, g.x + w, B, g.y, Z1 + 12, out);
  // the wall of the city, with the gate in it and a tower on each side
  for (const s of [-1, 1]) { const e = (a, b) => [Math.min(g.x + s * a, g.x + s * b), Math.max(g.x + s * a, g.x + s * b)], bx = (m, a, b, y0, y1, z0, z1) => { const [l, h] = e(a, b); p.box(m, l, h, y0, y1, z0, z1); }; bx('stone', w, 62, B, POOL.y + 12, Z1, Z1 + 4); bx('stone', w, w + 14, B, top, Z1 + 4, out); bx('stone', w + 14, 62, B, POOL.y + 12, out - 8, out); bx('lime', w - .5, w + .1, g.y, g.y + 13.4, out - 1.2, out + .3); bx('lime', w - .5, w + .1, POOL.y - 1, POOL.y + 9, Z1 - .3, Z1 + 1); bx('cedar', w - .55, w - .1, g.y, g.y + 13, out - 9, out - 2); for (const y of [2, 6, 10]) bx('bronze', w - .62, w - .5, g.y + y, g.y + y + .5, out - 9, out - 2); for (let i = 0; i < 6; i++) bx('stone', w + 14 + i * 7, w + 18 + i * 7, POOL.y + 12, POOL.y + 14, out - 1.6, out); for (let i = 0; i < 3; i++) bx('stone', w + i * 5, w + 3 + i * 5, top, top + 2, out - 1.6, out); }
  p.box('stone', g.x - w, g.x + w, g.y + 14.5, top, Z1 + 12, out); p.box('stone', g.x - w, g.x + w, POOL.y + 10, top, Z1, Z1 + 12); p.box('lime', g.x - w - 1.4, g.x + w + 1.4, g.y + 13.4, g.y + 14.8, out - 1, out + .3); p.box('lime', g.x - w - 1.4, g.x + w + 1.4, POOL.y + 9, POOL.y + 10.2, Z1 - .3, Z1 + 1); p.box('stone', g.x - 2, g.x + 2, top, top + 2, out - 1.6, out);
  // outside: trodden ground, low walls of field stones, and the high stone
  const o = city.out; p.box('earth', o.x0 - 2, o.x1 + 2, B, g.y, o.z0, o.z1 + 2); for (const [x0, x1, z0, z1] of [[o.x0 - 2, o.x0, o.z0, o.z1 + 2], [o.x1, o.x1 + 2, o.z0, o.z1 + 2], [o.x0, o.x1, o.z1, o.z1 + 2]]) p.box('house3', x0, x1, g.y, g.y + 2.6, z0, z1);
  const s = city.stone; for (const [i, r] of [5.2, 4.2, 3.2, 2.3].entries()) p.box(i % 2 ? 'house1' : 'house3', s.x - r, s.x + r, s.y + i - .5, s.y + i + 1, s.z - r, s.z + r);
}
export function night(root, hour) { const k = Math.max(0, Math.min(1, hour < 6 ? (.6 - hour) / 1.2 : (hour - 10.6) / 1.4)); for (const m of root?.userData.win || []) m.emissiveIntensity = k * 2.4; }
void AREA; void SOUTH; void MID;
