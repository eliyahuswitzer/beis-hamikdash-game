// A4: Second Temple Yerushalayim — topography, terraced hills, street-aligned shared-wall city,
// defensive walls with square towers, olive/cypress/fig/vine vegetation, and warm oil-lamp night windows.
// Coordinates in amos (1 amah = 0.48 m): +x east, +y up, +z south. Har HaBayis center: (-37, 0, 135).
// Strictly excludes placed structures from |x + 37| < 296, |z - 135| < 296 and joins the platform edge cleanly.

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Deterministic 2D value noise & fBM for authentic Judean limestone karst topography.
function h2(ix, iz) {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function n2(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = h2(ix, iz), b = h2(ix + 1, iz), c = h2(ix, iz + 1), d = h2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
function fbm2(x, z, oct = 4) {
  let sum = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < oct; i++) {
    sum += amp * (n2(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.5;
  }
  return sum;
}

const CX = -37, CZ = 135; // Center of Har HaBayis 500x500 platform
const EXCL = 296;         // Mandatory exclusion square |x+37| < 296, |z-135| < 296

// Exact Second Temple Yerushalayim elevation function (in amos).
// Platform seam glued at y=-0.98..-1.12 (zero gap / zero Z-fighting). Only Har HaZeisim rises above Heichal (y=116).
export function terrainHeight(x, z) {
  const dx = x - CX, dz = z - CZ;
  const adx = Math.abs(dx), adz = Math.abs(dz);
  const q = Math.max(adx, adz);

  if (q <= 253) return -1.12;

  const baseOut = smoothstep(q, 260, 350);
  // Keep south Chuldah landing (x in [-110,60], z in [390,455]) & E/W landings clear of ground poke-through.
  const chuldahMask = (1 - smoothstep(74, 118, Math.abs(x + 25))) * smoothstep(370, 395, z) * (1 - smoothstep(456, 515, z));
  const ewLanding = (1 - smoothstep(18, 36, Math.abs(z - 67.5))) *
    ((smoothstep(212, 220, x) * (1 - smoothstep(245, 275, x))) + (smoothstep(-322, -314, x) * (1 - smoothstep(-288, -262, x))));
  const out = baseOut * (1 - Math.max(chuldahMask, ewLanding));

  // 1. Kidron Valley (deep trench immediately east of Mount, curving SW toward Shiloach).
  const kidronX = 430 + 38 * Math.sin(dz * 0.0024) - 85 * smoothstep(250, 950, dz);
  const kidronW = 160 + 42 * smoothstep(200, 900, dz);
  const kidronDepth = 64 + 34 * smoothstep(-100, 900, dz);
  const kidron = -kidronDepth * Math.exp(-(((dx - kidronX) / kidronW) ** 2));

  // 2. Har HaZeisim (Mount of Olives, east beyond Kidron — the ONLY landform higher than the Heichal).
  // At View 3 camera (900, 230, 75) -> dx=937, dz=-60, terrain is ~186 (camera sits cleanly 44 amos above the ridge).
  const oliveRidgeX = 965 + 72 * Math.sin(dz * 0.0018 + 0.4);
  const oliveMain = 198 * Math.exp(-(((dx - oliveRidgeX) / 315) ** 2) - (((dz + 40) / 760) ** 2));
  const oliveNorth = 160 * Math.exp(-(((dx - 1020) / 360) ** 2) - (((dz + 820) / 560) ** 2));
  const oliveSouth = 132 * Math.exp(-(((dx - 860) / 330) ** 2) - (((dz - 780) / 520) ** 2));
  const oliveBack = 114 * smoothstep(1150, 1700, dx) * (0.65 + 0.35 * fbm2(dx * 0.0014 + 3, dz * 0.0014 - 2, 3));
  const harHaZeisim = Math.max(oliveMain, oliveNorth, oliveSouth) + oliveBack * (1 - smoothstep(850, 1300, oliveMain * 6));

  // 3. Tyropoeon / Central Valley (just west of Mount, deepening south to Shiloach).
  const tyroX = -355 + 135 * smoothstep(260, 920, dz);
  const tyroW = 128 + 34 * smoothstep(200, 800, dz);
  const tyroDepth = 27 + 33 * smoothstep(120, 880, dz);
  const tyropoeon = -tyroDepth * Math.exp(-(((dx - tyroX) / tyroW) ** 2)) * (1 - smoothstep(1020, 1280, dz));

  // 4. City of David narrow southern spur sloping down to Shiloach Pool.
  const codCenterX = -18 - 70 * smoothstep(300, 920, dz);
  const codBand = Math.exp(-(((dx - codCenterX) / 150) ** 2)) * smoothstep(255, 380, dz) * (1 - smoothstep(820, 1020, dz));
  const codSlope = (-5 - 48 * smoothstep(320, 920, dz)) * codBand;

  // 5. Hinnom Valley wrapping South and West of the Upper City.
  const hinnomS = -70 * Math.exp(-(((dz - 1095 + 115 * Math.sin(dx * 0.0022)) / 185) ** 2)) * (1 - smoothstep(550, 1050, dx));
  const hinnomW = -36 * Math.exp(-(((dx + 1145) / 190) ** 2)) * smoothstep(-600, 100, dz) * (1 - smoothstep(900, 1300, dz));

  // 6. Upper City (Western Hill / Mt. Zion plateau, capped strictly well below Heichal y=116).
  const upperPlateau = 55 * Math.exp(-(((dx + 735) / 340) ** 2) - (((dz - 185) / 630) ** 2));
  const upperNW = 47 * Math.exp(-(((dx + 755) / 380) ** 2) - (((dz + 455) / 480) ** 2));
  const upperCity = Math.max(upperPlateau, upperNW);

  // 7. Northern open plateau (Bezetha / higher open ground, sparse villas & orchards).
  const northSlope = 44 * smoothstep(-320, -820, dz) * Math.exp(-(((dx + 120) / 920) ** 2));
  const farNorth = 72 * smoothstep(-920, -1820, dz) * (0.64 + 0.36 * Math.sin(dx * 0.0022 + 0.8) * 0.5 + 0.36 * fbm2(dx * 0.0014 + 7, dz * 0.0014, 3));

  // 8. Sculpted Far Western & Far Southern Judean Hill Ridges (layered saddles & crests, capped < 86).
  const farWestWave = 0.62 + 0.24 * Math.sin(dz * 0.0028 - 0.5) + 0.32 * fbm2(dx * 0.0016 - 4, dz * 0.0016 + 5, 3);
  const farWest = 78 * smoothstep(-1160, -1920, dx) * clamp(farWestWave, 0.35, 1.08);
  const farSouthWave = 0.64 + 0.22 * Math.cos(dx * 0.0026 + 0.9) + 0.30 * fbm2(dx * 0.0015 + 2, dz * 0.0015 + 9, 3);
  const farSouth = 72 * smoothstep(1240, 1920, dz) * clamp(farSouthWave, 0.38, 1.08);

  // Limestone karst ridges & natural gullies.
  const detail = (10.5 * fbm2(dx * 0.0033 + 1.3, dz * 0.0033 - 0.7, 4) +
                  3.0 * fbm2(dx * 0.0115 + 5.1, dz * 0.0115 + 2.4, 3)) * smoothstep(285, 500, q);

  let h = -0.98 + out * (kidron + harHaZeisim + tyropoeon + codSlope + hinnomS + hinnomW + upperCity + northSlope + farNorth + farWest + farSouth + detail);

  // Soft agricultural terrace benches sculpted into Har HaZeisim, Kidron flanks, N & S hillsides.
  const terraceZone = out * smoothstep(320, 480, q) * (
    smoothstep(350, 560, dx) * (1 - smoothstep(1240, 1560, dx)) +
    0.55 * smoothstep(-480, -820, dz) * (1 - smoothstep(-1450, -1800, dz)) +
    0.55 * smoothstep(1180, 1520, dz)
  );
  if (terraceZone > 0.01 && h > -42) {
    const stepH = 9.0;
    const warp = h + 2.1 * n2(x * 0.0065, z * 0.0065);
    const f = ((warp / stepH) % 1 + 1) % 1;
    const bench = Math.floor(warp / stepH) * stepH + smoothstep(0.68, 0.98, f) * stepH;
    h += (bench - warp) * clamp(terraceZone * 0.46, 0, 0.46);
  }

  // Enforce Azarah skyline rule: everything outside Har HaZeisim capped strictly below y=86 (Heichal = 116).
  const isEast = smoothstep(340, 560, dx);
  const nonEastCap = 86;
  if (isEast < 0.999 && h > nonEastCap) {
    h = nonEastCap + (h - nonEastCap) * isEast;
  }

  const rim = smoothstep(2150, 2600, q);
  if (rim > 0) h = h * (1 - rim * 0.35) + 18 * rim * 0.35;

  if (q < 260) {
    const t = smoothstep(253, 260, q);
    h = -1.12 * (1 - t) + Math.min(h, -0.96) * t;
  }
  return h;
}

function terrainSlope(x, z) {
  const e = 4;
  const hx = (terrainHeight(x + e, z) - terrainHeight(x - e, z)) / (2 * e);
  const hz = (terrainHeight(x, z + e) - terrainHeight(x, z - e)) / (2 * e);
  return Math.hypot(hx, hz);
}

// Strict exclusion check: outside |x+37| < 296, |z-135| < 296 AND clear of south Chuldah landing.
function isClearForStructure(x, z, pad = 10) {
  const dx = Math.abs(x - CX), dz = Math.abs(z - CZ);
  if (dx < EXCL + pad && dz < EXCL + pad) return false;
  if (x > -125 - pad && x < 75 + pad && z > 375 - pad && z < 472 + pad) return false;
  return true;
}

// The line of the city walls. Inside it there are no trees: in Yerushalayim nobody planted, apart from the old rose gardens (Rambam, Beis Habechirah 7:14).
const CITY_WALLS = [
  [[238, 445], [212, 560], [160, 710], [85, 860], [10, 965], [-95, 1005], [-210, 985], [-340, 935], [-520, 865], [-740, 770], [-925, 650]],
  [[-935, 645], [-965, 440], [-980, 210], [-975, -25], [-945, -255], [-850, -445]],
  [[-845, -450], [-650, -560], [-420, -625], [-175, -620], [55, -565], [225, -430], [268, -265]],
];
function insideCity(x, z) {
  const P = CITY_WALLS.flat(); let is = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) is = !is;
  return is;
}
// The quarter between Har Habayis and the Shiloach. The pack `city` has streets for it that one can walk in, and hides this one while they are shown.
const inQuarter = (x, z) => x > -365 && x < 168 && z > 452 && z < 1012;
const atCityGate = (x, z) => Math.abs(x + 112) < 56 && z > 900;

function createBucket(hasUV = false, hasColor = true) {
  return { p: [], n: [], u: [], c: [], i: [], hasUV, hasColor };
}

function addBoxToBucket(B, x0, x1, y0, y1, z0, z1, col, opts = {}) {
  if (x1 - x0 < 0.01 || y1 - y0 < 0.01 || z1 - z0 < 0.01) return;
  const lo = [x0, y0, z0], hi = [x1, y1, z1];
  const r0 = col[0], g0 = col[1], b0 = col[2];
  const botDark = opts.botDark ?? 0.76;
  const topLight = opts.topLight ?? 1.05;
  const uvScale = opts.uvScale ?? 16;
  const skipBot = opts.skipBot !== false;
  const faces = [
    [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 2, 1],
    [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 2, 1],
    [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 0, 2],
    [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0, 2],
    [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0, 1],
    [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0, 1],
  ];
  const sin = opts.sin || 0, cos = opts.cos ?? 1;
  const ox = opts.ox || 0, oy = opts.oy || 0, oz = opts.oz || 0;

  for (let f = 0; f < 6; f++) {
    if (f === 3 && skipBot) continue;
    const [norm, cs, ua, va] = faces[f];
    const nx = norm[0] * cos + norm[2] * sin;
    const ny = norm[1];
    const nz = -norm[0] * sin + norm[2] * cos;
    const base = B.p.length / 3;
    for (let k = 0; k < 4; k++) {
      const c = cs[k];
      const lx = c[0] ? hi[0] : lo[0];
      const ly = c[1] ? hi[1] : lo[1];
      const lz = c[2] ? hi[2] : lo[2];
      B.p.push(ox + lx * cos + lz * sin, oy + ly, oz - lx * sin + lz * cos);
      B.n.push(nx, ny, nz);
      if (B.hasUV) {
        const q = [lx, ly, lz];
        B.u.push(q[ua] / uvScale, q[va] / uvScale);
      }
      if (B.hasColor) {
        const shade = f === 2 ? topLight : (c[1] ? 1.0 : botDark);
        B.c.push(r0 * shade, g0 * shade, b0 * shade);
      }
    }
    B.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}

// Fast 2-triangle oriented quad emitter.
function addLocalQuad(B, p0, p1, p2, p3, ln, col, tf) {
  const sin = tf.sin || 0, cos = tf.cos ?? 1;
  const ox = tf.ox || 0, oy = tf.oy || 0, oz = tf.oz || 0;
  const nx = ln[0] * cos + ln[2] * sin;
  const ny = ln[1];
  const nz = -ln[0] * sin + ln[2] * cos;
  const pts = [p0, p1, p2, p3];
  const base = B.p.length / 3;
  for (let k = 0; k < 4; k++) {
    const q = pts[k];
    B.p.push(ox + q[0] * cos + q[2] * sin, oy + q[1], oz - q[0] * sin + q[2] * cos);
    B.n.push(nx, ny, nz);
    if (B.hasUV) B.u.push(k === 1 || k === 2 ? 1 : 0, k >= 2 ? 1 : 0);
    if (B.hasColor) B.c.push(col[0], col[1], col[2]);
  }
  B.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

// Ultra-lean 4-triangle tapered clay jar / amphora (only 4 tris vs 10 for a box!).
function addClayJar(B, jx, jy, jz, col, tf) {
  const r = 0.44, h = 1.55;
  const top = [jx, jy + h, jz];
  const p = [
    [jx - r, jy, jz - r],
    [jx + r, jy, jz - r],
    [jx + r, jy, jz + r],
    [jx - r, jy, jz + r],
  ];
  const norms = [[0, 0.4, -0.9], [0.9, 0.4, 0], [0, 0.4, 0.9], [-0.9, 0.4, 0]];
  const sin = tf.sin || 0, cos = tf.cos ?? 1;
  const ox = tf.ox || 0, oy = tf.oy || 0, oz = tf.oz || 0;
  for (let f = 0; f < 4; f++) {
    const a = p[f], b = p[(f + 1) & 3], ln = norms[f];
    const nx = ln[0] * cos + ln[2] * sin, ny = ln[1], nz = -ln[0] * sin + ln[2] * cos;
    const base = B.p.length / 3;
    for (const q of [b, a, top]) {
      B.p.push(ox + q[0] * cos + q[2] * sin, oy + q[1], oz - q[0] * sin + q[2] * cos);
      B.n.push(nx, ny, nz);
      if (B.hasColor) B.c.push(col[0], col[1], col[2]);
    }
    B.i.push(base, base + 1, base + 2);
  }
}

// Ultra-lean 4-triangle crossed wooden post (4 tris vs 10 for a box!).
function addWoodPost(B, px, y0, y1, pz, hw, col, tf) {
  addLocalQuad(B, [px - hw, y0, pz], [px + hw, y0, pz], [px + hw, y1, pz], [px - hw, y1, pz], [0, 0, 1], col, tf);
  addLocalQuad(B, [px, y0, pz - hw], [px, y0, pz + hw], [px, y1, pz + hw], [px, y1, pz - hw], [1, 0, 0], col, tf);
}

// Clean 16-triangle roof parapet rim (outer faces + top stone coping ledge).
function addParapetRim(B, x0, x1, yTop, z0, z1, hP, tP, col, tf) {
  const y0 = yTop, y1 = yTop + hP;
  const topC = [col[0] * 1.07, col[1] * 1.06, col[2] * 1.04];
  // 4 outer faces (8 tris)
  addLocalQuad(B, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col, tf);
  addLocalQuad(B, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], col, tf);
  addLocalQuad(B, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col, tf);
  addLocalQuad(B, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col, tf);
  // 4 top stone coping strips (8 tris)
  addLocalQuad(B, [x0, y1, z1], [x1, y1, z1], [x1, y1, z1 - tP], [x0, y1, z1 - tP], [0, 1, 0], topC, tf);
  addLocalQuad(B, [x0, y1, z0 + tP], [x1, y1, z0 + tP], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], topC, tf);
  addLocalQuad(B, [x1 - tP, y1, z1 - tP], [x1, y1, z1 - tP], [x1, y1, z0 + tP], [x1 - tP, y1, z0 + tP], [0, 1, 0], topC, tf);
  addLocalQuad(B, [x0, y1, z1 - tP], [x0 + tP, y1, z1 - tP], [x0 + tP, y1, z0 + tP], [x0, y1, z0 + tP], [0, 1, 0], topC, tf);
}

function buildBucketGeometry(THREE, B) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
  if (B.hasUV && B.u.length) geo.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2));
  if (B.hasColor && B.c.length) geo.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3));
  geo.setIndex(B.i);
  geo.computeBoundingSphere();
  return geo;
}

// Procedural foliage alpha textures (silvery olive sprays, cypress feathery tufts, broad fig/vine leaves). Zero letters.
function makeFoliageTexture(THREE, rng, kind) {
  const sz = 128;
  const cv = document.createElement('canvas');
  cv.width = cv.height = sz;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, sz, sz);

  if (kind === 'olive') {
    for (let i = 0; i < 125; i++) {
      const a = rng() * 6.283;
      const dist = Math.sqrt(rng()) * 52;
      ctx.save();
      ctx.translate(64 + Math.cos(a) * dist, 64 + Math.sin(a) * dist);
      ctx.rotate(a + (rng() - 0.5) * 1.1);
      const bright = rng() > 0.52;
      const v = bright ? (198 + rng() * 54) | 0 : (120 + rng() * 65) | 0;
      ctx.fillStyle = `rgb(${v},${(v * 1.04) | 0},${(v * 0.88) | 0})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.5 + rng() * 3, 3.0 + rng() * 0.9, 0, 0, 6.283);
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'cypress') {
    for (let i = 0; i < 130; i++) {
      const x = 64 + (rng() - 0.5) * 78;
      const y = 64 + (rng() - 0.5) * 104;
      if (Math.hypot((x - 64) / 42, (y - 64) / 55) > 1.0) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-Math.PI / 2 + (rng() - 0.5) * 0.45);
      const v = (128 + rng() * 102) | 0;
      ctx.fillStyle = `rgb(${(v * 0.84) | 0},${v},${(v * 0.77) | 0})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 3.8, 0, 0, 6.283);
      ctx.fill();
      ctx.restore();
    }
  } else {
    for (let i = 0; i < 68; i++) {
      const a = rng() * 6.283;
      const dist = Math.sqrt(rng()) * 48;
      ctx.save();
      ctx.translate(64 + Math.cos(a) * dist, 64 + Math.sin(a) * dist);
      ctx.rotate(rng() * 6.283);
      const v = (138 + rng() * 96) | 0;
      ctx.fillStyle = `rgb(${(v * 0.86) | 0},${v},${(v * 0.65) | 0})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 + rng() * 4, 8.5 + rng() * 3, 0, 0, 6.283);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Thick gnarled twisted olive trunk + 2 spreading knotted primary boughs (~50 tris, outward CCW winding).
function makeGnarledTrunkGeo(THREE, segR = 5) {
  const B = createBucket(false, true);
  const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), side = new THREE.Vector3(), perp = new THREE.Vector3();
  const addTube = (pts, radii, col) => {
    const rings = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const prev = pts[Math.max(0, i - 1)];
      tmp.set(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]).normalize();
      if (Math.abs(tmp.y) > 0.95) side.set(1, 0, 0); else side.crossVectors(tmp, up).normalize();
      perp.crossVectors(side, tmp).normalize();
      const ring = [];
      const r = radii[i];
      for (let j = 0; j < segR; j++) {
        const ang = (j / segR) * 6.283;
        const twist = 1 + 0.18 * Math.sin(ang * 3 + i * 1.5);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = side.x * ca + perp.x * sa;
        const ny = side.y * ca + perp.y * sa;
        const nz = side.z * ca + perp.z * sa;
        const idx = B.p.length / 3;
        B.p.push(p[0] + nx * r * twist, p[1] + ny * r * twist, p[2] + nz * r * twist);
        B.n.push(nx, ny, nz);
        const sh = 0.72 + 0.28 * (i / (pts.length - 1));
        B.c.push(col[0] * sh, col[1] * sh, col[2] * sh);
        ring.push(idx);
      }
      rings.push(ring);
    }
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < segR; j++) {
        const jn = (j + 1) % segR;
        const a = rings[i][j], b = rings[i][jn], c = rings[i + 1][jn], d = rings[i + 1][j];
        B.i.push(a, d, c, a, c, b);
      }
    }
  };
  const barkCol = [0.44, 0.38, 0.31];
  addTube([[0, -0.25, 0], [0.07, 0.22, -0.05], [-0.07, 0.65, 0.06]], [0.27, 0.18, 0.13], barkCol);
  addTube([[-0.03, 0.58, 0.04], [0.48, 1.05, 0.26]], [0.105, 0.048], barkCol);
  addTube([[-0.03, 0.60, 0.02], [-0.46, 1.06, -0.24]], [0.10, 0.046], barkCol);
  addTube([[0.0, 0.58, 0.0], [0.06, 1.04, -0.52]], [0.09, 0.042], barkCol);
  return buildBucketGeometry(THREE, B);
}

function makeLeafCrownGeo(THREE, rng, count, sampleFn, cardSize) {
  const P = [], N = [], U = [], C = [], I = [];
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), wn = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const [x, y, z, nx, ny, nz, shade] = sampleFn(i, count);
    q.setFromEuler(e.set(rng() * 6.28, rng() * 6.28, rng() * 6.28));
    const h = cardSize * (0.76 + rng() * 0.52);
    const k = P.length / 3;
    wn.set(nx, ny, nz).normalize();
    const s = shade ?? (0.74 + 0.30 * clamp(ny * 0.5 + 0.5, 0, 1));
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let j = 0; j < 4; j++) {
      const [u, vv] = corners[j];
      v.set(u * h, vv * h, 0).applyQuaternion(q);
      P.push(x + v.x, y + v.y, z + v.z);
      N.push(wn.x, wn.y, wn.z);
      U.push((u + 1) * 0.5, (vv + 1) * 0.5);
      C.push(s, s, s);
    }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  return g;
}

// Emit 14 distinct procedural Second Temple house archetypes (strictly flat roofs, parapets, lintels, lean tris!).
function emitHouse(rng, spec, buckets, lodLevel) {
  const { x, y, z, yaw, w, d, h, type, tone } = spec;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const tf = { ox: x, oy: y, oz: z, sin, cos };
  const deep = -18;
  const stoneB = buckets.stone;
  const darkB = buckets.dark;
  const litB = buckets.lit;
  const propB = buckets.prop;
  const clothB = buckets.cloth;

  const addBlock = (x0, x1, y0, y1, z0, z1, col, addParapet = true, addWins = true) => {
    addBoxToBucket(stoneB, x0, x1, y0, y1, z0, z1, col, tf);
    if (addParapet && lodLevel === 0) {
      addParapetRim(stoneB, x0 - 0.12, x1 + 0.12, y1, z0 - 0.12, z1 + 0.12, 1.5, 0.58, col, tf);
    } else if (addParapet && lodLevel === 1) {
      const p1 = y1 + 1.4;
      addLocalQuad(stoneB, [x0, y1, z1], [x1, y1, z1], [x1, p1, z1], [x0, p1, z1], [0, 0, 1], col, tf);
      addLocalQuad(stoneB, [x1, y1, z0], [x0, y1, z0], [x0, p1, z0], [x1, p1, z0], [0, 0, -1], col, tf);
      addLocalQuad(stoneB, [x1, y1, z1], [x1, y1, z0], [x1, p1, z0], [x1, p1, z1], [1, 0, 0], col, tf);
      addLocalQuad(stoneB, [x0, y1, z0], [x0, y1, z1], [x0, p1, z1], [x0, p1, z0], [-1, 0, 0], col, tf);
    }
    if (!addWins || lodLevel >= 2) return;

    const startY = Math.max(y0, 0.5) + 4.4;
    for (let wy = startY; wy < y1 - 2.1; wy += 6.4) {
      for (const side of [-1, 1]) {
        const fz = side > 0 ? z1 + 0.11 : z0 - 0.11;
        for (let wx = x0 + 2.5; wx < x1 - 2.5; wx += 4.6 + rng() * 2.8) {
          if (rng() > 0.62) continue;
          const ww = 0.55 + rng() * 0.28, wh = 1.75 + rng() * 0.45;
          const isLit = rng() < 0.29;
          const target = isLit ? litB : darkB;
          const wCol = isLit ? [1.0, 0.62 + rng() * 0.24, 0.20 + rng() * 0.18] : [0.15, 0.11, 0.08];
          if (side > 0) {
            addLocalQuad(target, [wx - ww, wy, fz], [wx + ww, wy, fz], [wx + ww, wy + wh, fz], [wx - ww, wy + wh, fz], [0, 0, 1], wCol, tf);
          } else {
            addLocalQuad(target, [wx + ww, wy, fz], [wx - ww, wy, fz], [wx - ww, wy + wh, fz], [wx + ww, wy + wh, fz], [0, 0, -1], wCol, tf);
          }
        }
      }
      for (const side of [-1, 1]) {
        const fx = side > 0 ? x1 + 0.11 : x0 - 0.11;
        for (let wz = z0 + 2.5; wz < z1 - 2.5; wz += 4.8 + rng() * 2.9) {
          if (rng() > 0.50) continue;
          const ww = 0.52 + rng() * 0.26, wh = 1.7 + rng() * 0.4;
          const isLit = rng() < 0.26;
          const target = isLit ? litB : darkB;
          const wCol = isLit ? [1.0, 0.60 + rng() * 0.26, 0.18 + rng() * 0.18] : [0.15, 0.11, 0.08];
          if (side > 0) {
            addLocalQuad(target, [fx, wy, wz + ww], [fx, wy, wz - ww], [fx, wy + wh, wz - ww], [fx, wy + wh, wz + ww], [1, 0, 0], wCol, tf);
          } else {
            addLocalQuad(target, [fx, wy, wz - ww], [fx, wy, wz + ww], [fx, wy + wh, wz + ww], [fx, wy + wh, wz - ww], [-1, 0, 0], wCol, tf);
          }
        }
      }
    }
  };

  const addDoor = (dx0, dy0, dz0, dw = 2.4, dh = 4.4) => {
    if (lodLevel >= 2) return;
    const fz = dz0 + 0.12;
    addLocalQuad(darkB, [dx0 - dw * 0.5, dy0, fz], [dx0 + dw * 0.5, dy0, fz], [dx0 + dw * 0.5, dy0 + dh, fz], [dx0 - dw * 0.5, dy0 + dh, fz], [0, 0, 1], [0.12, 0.09, 0.07], tf);
  };

  const addAwning = (ax0, ax1, ay, az0, az1, cTint) => {
    if (lodLevel >= 2) return;
    const hPosts = 3.2;
    if (lodLevel === 0) {
      const wood = [0.46, 0.32, 0.19];
      addWoodPost(propB, ax0 + 0.2, ay, ay + hPosts, az1 - 0.2, 0.14, wood, tf);
      addWoodPost(propB, ax1 - 0.2, ay, ay + hPosts, az1 - 0.2, 0.14, wood, tf);
    }
    const yBack = ay + hPosts + 0.25, yFront = ay + hPosts - 0.35;
    addLocalQuad(clothB, [ax0, yFront, az1], [ax1, yFront, az1], [ax1, yBack, az0], [ax0, yBack, az0], [0, 0.98, 0.18], cTint, tf);
  };

  const addJars = (jx, jy, jz, count = 2) => {
    if (lodLevel !== 0) return;
    const clay = [0.68, 0.41, 0.25];
    for (let i = 0; i < count; i++) {
      addClayJar(propB, jx + (i % 2) * 1.15, jy, jz + Math.floor(i / 2) * 1.15, clay, tf);
    }
  };

  const addLadder = (lx, ly0, ly1, lz) => {
    if (lodLevel !== 0) return;
    const wood = [0.50, 0.35, 0.21];
    addWoodPost(propB, lx - 0.44, ly0, ly1 + 0.5, lz, 0.09, wood, tf);
    addWoodPost(propB, lx + 0.44, ly0, ly1 + 0.5, lz, 0.09, wood, tf);
    for (let r = 1; r <= 3; r++) {
      const ry = ly0 + r * ((ly1 - ly0) / 4);
      addLocalQuad(propB, [lx - 0.42, ry - 0.08, lz + 0.09], [lx + 0.42, ry - 0.08, lz + 0.09], [lx + 0.42, ry + 0.08, lz + 0.09], [lx - 0.42, ry + 0.08, lz + 0.09], [0, 0, 1], wood, tf);
    }
  };

  const addDryingCloth = (cx0, cy, cz0) => {
    if (lodLevel !== 0) return;
    const wood = [0.46, 0.32, 0.19];
    addWoodPost(propB, cx0 - 2.2, cy, cy + 2.5, cz0, 0.09, wood, tf);
    addWoodPost(propB, cx0 + 2.2, cy, cy + 2.5, cz0, 0.09, wood, tf);
    const palette = [
      [0.88, 0.83, 0.72], // unbleached linen
      [0.68, 0.29, 0.21], // madder terracotta
      [0.24, 0.34, 0.52], // muted indigo
      [0.78, 0.62, 0.36], // warm saffron ochre
    ];
    for (let k = 0; k < 2; k++) {
      const col = palette[(rng() * palette.length) | 0];
      const dx = cx0 - 1.65 + k * 2.0;
      addLocalQuad(clothB, [dx, cy + 0.7, cz0], [dx + 1.45, cy + 0.7, cz0], [dx + 1.45, cy + 2.4, cz0], [dx, cy + 2.4, cz0], [0, 0, 1], col, tf);
    }
  };

  const addCistern = (cx0, cy, cz0) => {
    if (lodLevel >= 2) return;
    addBoxToBucket(stoneB, cx0 - 1.5, cx0 + 1.5, cy, cy + 1.15, cz0 - 1.5, cz0 + 1.5, [tone[0] * 0.94, tone[1] * 0.92, tone[2] * 0.88], tf);
    addLocalQuad(darkB, [cx0 - 0.9, cy + 1.18, cz0 + 0.9], [cx0 + 0.9, cy + 1.18, cz0 + 0.9], [cx0 + 0.9, cy + 1.18, cz0 - 0.9], [cx0 - 0.9, cy + 1.18, cz0 - 0.9], [0, 1, 0], [0.09, 0.14, 0.17], tf);
  };

  const addExtStairs = (sx0, sx1, sy0, sy1, sz0, sz1) => {
    if (lodLevel >= 2) return;
    const steps = lodLevel === 0 ? 3 : 2;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps, t1 = (i + 1) / steps;
      addBoxToBucket(stoneB, sx0, sx1, deep, sy0 + (sy1 - sy0) * t1, sz0 + (sz1 - sz0) * t0, sz0 + (sz1 - sz0) * t1, tone, tf);
    }
  };

  const hw = w * 0.5, hd = d * 0.5;
  const upperTone = [Math.min(1, tone[0] * 1.04), Math.min(1, tone[1] * 1.03), Math.min(1, tone[2] * 1.02)];
  const awningPalette = [
    [0.84, 0.76, 0.58],
    [0.72, 0.44, 0.28],
    [0.78, 0.65, 0.42],
    [0.62, 0.47, 0.34],
  ];
  const awnCol = awningPalette[(rng() * awningPalette.length) | 0];

  switch (type % 14) {
    case 0: { // Large 4-wing Upper City courtyard house with cistern & roof terrace
      const wt = Math.max(3.6, w * 0.27);
      addBlock(-hw, hw, deep, h, -hd, -hd + wt, tone, true, true);
      addBlock(-hw, -hw + wt, deep, h * 0.88, -hd + wt, hd - wt * 0.7, tone, false, true);
      addBlock(hw - wt, hw, deep, h * 0.92, -hd + wt, hd - wt * 0.7, tone, false, true);
      addBlock(-hw, hw, deep, h * 0.56, hd - wt * 0.7, hd, tone, true, true);
      addBoxToBucket(stoneB, -hw + wt, hw - wt, deep, 0.15, -hd + wt, hd - wt * 0.7, [tone[0] * 0.9, tone[1] * 0.88, tone[2] * 0.84], tf);
      addCistern(0, 0.15, 0.5);
      addDoor(0, 0.15, hd, 3.0, 5.0);
      addAwning(-hw + 1.0, 1.0, h, -hd + 0.6, -hd + wt - 0.5, awnCol);
      break;
    }
    case 1: { // U-shaped courtyard house with stone entrance wall
      const wt = Math.max(3.4, w * 0.28);
      addBlock(-hw, hw, deep, h, -hd, -hd + wt * 1.2, tone, true, true);
      addBlock(-hw, -hw + wt, deep, h * 0.76, -hd + wt * 1.2, hd, tone, false, true);
      addBlock(hw - wt, hw, deep, h * 0.82, -hd + wt * 1.2, hd, tone, false, true);
      addBoxToBucket(stoneB, -hw + wt, hw - wt, deep, 4.2, hd - 1.1, hd, tone, tf);
      addBoxToBucket(stoneB, -hw + wt, hw - wt, deep, 0.15, -hd + wt * 1.2, hd - 1.1, [tone[0] * 0.89, tone[1] * 0.87, tone[2] * 0.83], tf);
      addDoor(0, 0.15, hd, 2.6, 3.8);
      addJars(-hw + wt + 1.1, 0.15, -hd + wt * 1.2 + 1.1, 2);
      break;
    }
    case 2: { // L-shaped hillside house with exterior stone staircase
      addBlock(-hw, hw, deep, h, -hd, 0.6, tone, true, true);
      addBlock(-hw, 0.6, deep, h * 0.72, 0.6, hd, tone, false, true);
      addBlock(-hw + 0.4, hw * 0.35, h, h + 5.8, -hd + 0.2, -0.4, upperTone, true, true);
      addExtStairs(0.6, 2.5, 0, h * 0.72, hd - 0.4, 0.8);
      addDoor(hw * 0.45, 0, 0.6);
      addJars(-hw + 1.4, h * 0.72, hd - 1.9, 2);
      break;
    }
    case 3: { // Twin shared-wall narrow townhouses with staggered roof levels
      const split = (rng() - 0.5) * 1.2;
      addBlock(-hw, split, deep, h, -hd, hd, tone, true, true);
      addBlock(split, hw, deep, h * 0.82 + 2.6, -hd, hd * 0.92, upperTone, true, true);
      addDoor(-hw * 0.5, 0, hd);
      addDoor(hw * 0.5, 0, hd * 0.92);
      addDryingCloth(-hw * 0.45, h, 0);
      break;
    }
    case 4: { // 3-storey stepped townhouse with recessed upper balcony & awning
      addBlock(-hw, hw, deep, h, -hd, hd, tone, true, true);
      addBlock(-hw, hw * 0.85, h, h + 6.4, -hd, hd * 0.15, upperTone, true, true);
      addDoor(0, 0, hd);
      addAwning(-hw + 0.8, hw * 0.75, h, hd * 0.18, hd - 0.8, awnCol);
      addJars(hw - 1.9, h, hd - 1.9, 2);
      break;
    }
    case 5: { // Workshop set back from the lane, with an awning over its own ground only: nothing sticks out over a street (Rambam, Beis HaBechirah 7:14)
      addBlock(-hw, hw, deep, h, -hd, hd - 1.8, tone, true, true);
      addDoor(-hw * 0.25, 0, hd - 1.8, 2.8, 4.4);
      addDoor(hw * 0.35, 0, hd - 1.8, 2.2, 4.2);
      addAwning(-hw + 0.3, hw - 0.3, 2.2, hd - 1.8, hd - 0.1, awnCol);
      addJars(-hw + 1.4, h, -hd + 1.5, 2);
      break;
    }
    case 6: { // Rooftop cedar pergola & drying cloth dwelling
      addBlock(-hw, hw, deep, h, -hd, hd, tone, true, true);
      addDoor(hw * 0.2, 0, hd);
      addAwning(-hw + 1.0, hw * 0.35, h, -hd + 1.0, hd * 0.35, awnCol);
      addDryingCloth(hw * 0.42, h, hd * 0.25);
      addJars(-hw + 1.6, h, hd - 1.8, 2);
      break;
    }
    case 7: { // Drying-cloth family house with stepped side wing & ladder
      addBlock(-hw, hw * 0.55, deep, h + 2.6, -hd, hd, tone, true, true);
      addBlock(hw * 0.55, hw, deep, h * 0.65, -hd * 0.7, hd * 0.8, upperTone, false, true);
      addDoor(-hw * 0.15, 0, hd);
      addDryingCloth(-hw * 0.2, h + 2.6, 0);
      addLadder(hw * 0.58, h * 0.65, h + 2.6, 0.5);
      break;
    }
    case 8: { // Ladder house with offset upper aliyah chamber
      addBlock(-hw, hw, deep, h, -hd, hd, tone, true, true);
      addBlock(-hw, 0.2, h, h + 5.6, -hd, 0.2, upperTone, true, true);
      addLadder(0.35, h, h + 5.6, -0.5);
      addDoor(hw * 0.3, 0, hd);
      addJars(hw - 1.8, h, hd - 1.8, 2);
      break;
    }
    case 9: { // Walled courtyard & cistern compound
      addBlock(-hw, hw, deep, h, -hd, 0.0, tone, true, true);
      addBoxToBucket(stoneB, -hw, hw, deep, 4.6, hd - 1.0, hd, tone, tf);
      addBoxToBucket(stoneB, -hw, -hw + 1.0, deep, 4.6, 0, hd, tone, tf);
      addBoxToBucket(stoneB, hw - 1.0, hw, deep, 4.6, 0, hd, tone, tf);
      addBoxToBucket(stoneB, -hw + 1.0, hw - 1.0, deep, 0.15, 0, hd - 1.0, [tone[0] * 0.9, tone[1] * 0.88, tone[2] * 0.85], tf);
      addCistern(-hw * 0.2, 0.15, hd * 0.45);
      addDoor(hw * 0.3, 0.15, hd, 2.6, 4.0);
      addJars(hw * 0.35, 0.15, 1.5, 2);
      break;
    }
    case 10: { // Buttressed steep-slope terraced dwelling
      addBlock(-hw, hw, deep, h, -hd, hd, tone, true, true);
      addBoxToBucket(stoneB, -hw - 0.5, hw + 0.5, deep, 3.0, -hd - 0.4, hd + 0.4, [tone[0] * 0.86, tone[1] * 0.84, tone[2] * 0.80], tf);
      addBlock(-hw * 0.3, hw, h, h + 5.5, -hd, 0.2, upperTone, true, true);
      addDoor(-hw * 0.35, 3.0, hd + 0.4);
      addAwning(-hw + 0.9, -hw * 0.35, h, -hd + 0.9, hd - 1.1, awnCol);
      break;
    }
    case 11: { // Classic 2-storey house with stepped rear aliyah & side stairs
      addBlock(-hw, hw, deep, h, -hd, hd, tone, true, true);
      addBlock(-hw * 0.85, hw * 0.4, h, h + 5.8, -hd, -hd + d * 0.48, upperTone, true, true);
      addExtStairs(hw, hw + 1.8, 0, h, hd - 1.0, -hd + 1.5);
      addDoor(0, 0, hd);
      addJars(hw - 1.9, h, hd - 2.0, 2);
      break;
    }
    case 12: { // Northern Bezetha walled farmstead compound
      addBlock(-hw, hw * 0.5, deep, h, -hd, hd * 0.2, tone, true, true);
      addBlock(hw * 0.5, hw, deep, h * 0.62, -hd, -hd + d * 0.45, upperTone, false, false);
      addBoxToBucket(stoneB, -hw, hw, deep, 3.8, hd - 1.0, hd, tone, tf);
      addBoxToBucket(stoneB, -hw, -hw + 1.0, deep, 3.8, hd * 0.2, hd, tone, tf);
      addBoxToBucket(stoneB, hw - 1.0, hw, deep, 3.8, -hd + d * 0.45, hd, tone, tf);
      addCistern(hw * 0.3, 0.15, hd * 0.4);
      addDoor(-hw * 0.2, 0.15, hd, 2.8, 3.4);
      addDryingCloth(-hw * 0.25, h, -hd * 0.3);
      break;
    }
    default: { // Corner 3-storey stepped townhouse (flat roof, awning, ladder)
      addBlock(-hw, hw, deep, h + 3.0, -hd, hd, tone, true, true);
      addBlock(-hw, 0.4, h + 3.0, h + 8.4, -hd, 0.4, upperTone, true, true);
      addDoor(hw * 0.35, 0, hd);
      addAwning(0.6, hw - 0.9, h + 3.0, -hd + 0.9, hd - 0.9, awnCol);
      addLadder(0.55, h + 3.0, h + 8.4, -0.4);
      break;
    }
  }
}

// Generate tightly packed, shared-wall street-aligned houses across all 4 quarters + stepped lanes.
function generateCityPlacements(rng, quality) {
  const houses = [];
  const streetSteps = [];
  const occupied = [];
  const densityScale = quality === 2 ? 0.92 : quality === 1 ? 0.62 : 0.36;
  let streetSeq = 0;

  const canPlace = (x, z, rad, stId) => {
    if (!isClearForStructure(x, z, rad + 3)) return false;
    if (terrainSlope(x, z) > 0.72) return false;
    for (let i = 0; i < occupied.length; i++) {
      const o = occupied[i];
      const dx = x - o[0], dz = z - o[1];
      const factor = o[3] === stId ? 0.64 : 0.78;
      const minD = (rad + o[2]) * factor;
      if (dx * dx + dz * dz < minD * minD) return false;
    }
    return true;
  };

  const addStreet = (pts, opts) => {
    const stId = ++streetSeq;
    const { sector, streetW, minW, maxW, minD, maxD, minH, maxH, types, skipProb = 0.05, alleyEvery = 4 } = opts;
    for (let seg = 0; seg < pts.length - 1; seg++) {
      const [x0, z0] = pts[seg], [x1, z1] = pts[seg + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 12) continue;
      const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
      const nx = -uz, nz = ux;
      const baseYaw = Math.atan2(-ux, uz);

      const stCount = Math.max(2, Math.floor(len / 24));
      for (let s = 0; s < stCount; s++) {
        const t = (s + 0.5) / stCount;
        const sx = x0 + ux * len * t, sz = z0 + uz * len * t;
        if (isClearForStructure(sx, sz, 4)) {
          streetSteps.push({ x: sx, y: terrainHeight(sx, sz), z: sz, yaw: Math.atan2(ux, uz), len: len / stCount + 0.8, w: streetW * 0.92 });
        }
      }

      for (const side of [-1, 1]) {
        let dist = 3 + rng() * 4;
        let runCount = 0;
        while (dist < len - 6) {
          const w = minW + rng() * (maxW - minW);
          const d = minD + rng() * (maxD - minD);
          if (rng() > densityScale + 0.12 || rng() < skipProb) {
            dist += w + 3.5;
            runCount = 0;
            continue;
          }
          const centerDist = dist + w * 0.5;
          if (centerDist > len - 4) break;
          const offset = streetW * 0.5 + d * 0.5 + (rng() - 0.5) * 0.4;
          const hx = x0 + ux * centerDist + nx * side * offset;
          const hz = z0 + uz * centerDist + nz * side * offset;
          const rad = Math.hypot(w, d) * 0.44;
          const gy = terrainHeight(hx, hz);

          let h = minH + rng() * (maxH - minH);
          if (hx - CX < 350 && gy + h + 9 > 90) h = Math.max(8.5, 90 - 9 - gy);

          if (gy > -68 && gy < 80 && canPlace(hx, hz, rad, stId)) {
            const type = types[(rng() * types.length) | 0];
            const lum = 0.77 + rng() * 0.19;
            const warm = 0.95 + rng() * 0.08;
            const tone = [lum * warm, lum * (0.91 + rng() * 0.04), lum * (0.77 + rng() * 0.06)];
            const yaw = side > 0 ? baseYaw + Math.PI : baseYaw;
            houses.push({ x: hx, y: gy, z: hz, yaw: yaw + (rng() - 0.5) * 0.03, w, d, h, type, tone, sector: inQuarter(hx, hz) ? 3 : sector });
            occupied.push([hx, hz, rad, stId]);
            runCount++;
            if (runCount >= alleyEvery + ((rng() * 3) | 0)) {
              dist = centerDist + w * 0.5 + 5.5 + rng() * 3.0;
              runCount = 0;
            } else {
              dist = centerDist + w * 0.5 - 0.35;
            }
          } else {
            dist += Math.max(8, w * 0.65);
            runCount = 0;
          }
        }
      }
    }
  };

  // --- QUARTER 1: UPPER CITY (West & Southwest — closely spaced parallel courtyard streets filling right to SW wall!) ---
  const upperTypes = [0, 1, 2, 4, 6, 8, 9, 11, 13];
  const upperXLines = [-372, -432, -494, -558, -624, -692, -762, -834, -902];
  for (let i = 0; i < upperXLines.length; i++) {
    const bx = upperXLines[i];
    const zStart = i < 2 ? -190 : -260;
    const zEnd = i < 5 ? 855 - i * 25 : 740 - (i - 5) * 32; // Extends cleanly down to the SW city wall!
    const pts = [];
    for (let z = zStart; z <= zEnd; z += 155) {
      pts.push([bx + Math.sin(z * 0.0038 + i * 0.7) * 13, z]);
    }
    addStreet(pts, {
      sector: 0, streetW: 8.6, minW: 17, maxW: 25, minD: 15, maxD: 21,
      minH: 11, maxH: 18, types: upperTypes, skipProb: 0.04, alleyEvery: 4,
    });
  }
  for (const bz of [-130, 80, 290, 500, 710]) {
    addStreet([[-355, bz], [-620, bz + 12], [-880, bz - 12]], {
      sector: 0, streetW: 8.0, minW: 16, maxW: 23, minD: 14, maxD: 19,
      minH: 10.5, maxH: 16.5, types: upperTypes, skipProb: 0.14, alleyEvery: 3,
    });
  }

  // --- QUARTER 2: CITY OF DAVID / LOWER CITY & SW TYROPOEON SLOPE ---
  const codTypes = [2, 3, 5, 6, 7, 8, 9, 10, 11];
  const codXStarts = [-312, -262, -212, -162, -112, -62, -12, 38, 88, 138, 188];
  for (let i = 0; i < codXStarts.length; i++) {
    const sx = codXStarts[i];
    const z0 = (sx > -130 && sx < 80) ? 492 : 458;
    const zEnd = sx < -230 ? 895 : sx > 130 ? 730 : 925;
    const drift = sx > -60 ? -50 : -24;
    const pts = [
      [sx, z0],
      [sx + drift * 0.35, z0 + (zEnd - z0) * 0.35],
      [sx + drift * 0.7, z0 + (zEnd - z0) * 0.7],
      [sx + drift, zEnd],
    ];
    addStreet(pts, {
      sector: 1, streetW: 6.4, minW: 13.5, maxW: 19, minD: 12, maxD: 16.5,
      minH: 9, maxH: 15, types: codTypes, skipProb: 0.03, alleyEvery: 5,
    });
  }
  for (const bz of [565, 715, 845]) {
    addStreet([[-350, bz + 18], [-90, bz], [140, bz - 20]], {
      sector: 1, streetW: 6.5, minW: 13, maxW: 18, minD: 11.5, maxD: 15,
      minH: 9.5, maxH: 14.5, types: codTypes, skipProb: 0.12, alleyEvery: 4,
    });
  }

  // --- QUARTER 3: NORTHERN SUBURB / BEZETHA (Higher open ground, courtyard farmsteads & garden compounds) ---
  const northTypes = [1, 3, 6, 7, 8, 9, 11, 12];
  const northRoads = [
    [[-320, -215], [-355, -390], [-395, -565]],
    [[-175, -215], [-195, -390], [-220, -560]],
    [[-30, -215], [-45, -385], [-60, -540]],
    [[115, -215], [105, -365], [85, -485]],
    [[-620, -245], [-300, -255], [190, -240]],
    [[-660, -405], [-320, -420], [160, -395]],
  ];
  for (const pts of northRoads) {
    addStreet(pts, {
      sector: 2, streetW: 10.0, minW: 15, maxW: 22, minD: 13, maxD: 19,
      minH: 8.5, maxH: 14, types: northTypes, skipProb: 0.22, alleyEvery: 2,
    });
  }

  return { houses, streetSteps };
}

// Build Second Temple City Walls with square stone defensive towers (NO domes, NO arches, NO palace towers).
function buildCityWalls(THREE, quality) {
  const main = createBucket(true, true), near = createBucket(true, true);
  const wallCol = [0.83, 0.77, 0.66];
  const towerCol = [0.86, 0.80, 0.69];

  const emitWallChain = (pts, wallH = 18, wallT = 4.6, towerEvery = 148) => {
    let acc = 52;
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, z0] = pts[s], [x1, z1] = pts[s + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
      const yaw = Math.atan2(ux, uz);
      const segs = Math.max(2, Math.ceil(len / (quality === 0 ? 40 : 26)));
      const segLen = len / segs;

      for (let i = 0; i < segs; i++) {
        const mx = x0 + ux * (i + 0.5) * segLen;
        const mz = z0 + uz * (i + 0.5) * segLen;
        if (!isClearForStructure(mx, mz, 8)) continue;
        const B = atCityGate(mx, mz) ? near : main, my = terrainHeight(mx, mz);
        const h = Math.min(wallH, Math.max(10, 86 - my));
        const tf = { ox: mx, oy: my, oz: mz, sin: Math.sin(yaw), cos: Math.cos(yaw) };
        addBoxToBucket(B, -wallT * 0.5, wallT * 0.5, -18, h, -segLen * 0.52, segLen * 0.52, wallCol, tf);
        addBoxToBucket(B, -wallT * 0.54, -wallT * 0.22, h, h + 2.1, -segLen * 0.52, segLen * 0.52, towerCol, tf);

        acc += segLen;
        if (acc >= towerEvery) {
          acc = 0;
          const tw = 11.5, td = 11.5;
          const th = Math.min(h + 9.2, Math.max(16, 89 - my));
          addBoxToBucket(B, -tw * 0.5, tw * 0.5, -20, th, -td * 0.5, td * 0.5, towerCol, tf);
          if (quality >= 1) {
            addParapetRim(B, -tw * 0.5 - 0.1, tw * 0.5 + 0.1, th, -td * 0.5 - 0.1, td * 0.5 + 0.1, 2.0, 0.9, towerCol, tf);
          }
        }
      }
    }
  };

  emitWallChain(CITY_WALLS[0], 18, 4.6, 150);
  emitWallChain(CITY_WALLS[1], 19, 4.8, 155);
  emitWallChain(CITY_WALLS[2], 17, 4.5, 165);

  return [buildBucketGeometry(THREE, main), buildBucketGeometry(THREE, near)];
}

// Continuous curved dry-stone terrace walls + smooth terrain-hugging Kidron pilgrim footpath + stepped city lanes.
function buildTerracesAndStreets(THREE, streetSteps, quality) {
  const B = createBucket(true, true), near = createBucket(true, true);
  const dryStone = [0.68, 0.62, 0.51];
  const stepStone = [0.76, 0.71, 0.61];
  const tf0 = { ox: 0, oy: 0, oz: 0, sin: 0, cos: 1 };

  const emitRibbonWall = (pts, hAbove = 1.6, thick = 1.3, col = dryStone) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      if (!isClearForStructure(x0, z0, 10) || !isClearForStructure(x1, z1, 10)) continue;
      const y0 = terrainHeight(x0, z0), y1 = terrainHeight(x1, z1);
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
      if (len < 1) continue;
      const nx = -dz / len, nz = dx / len;
      const hw = thick * 0.5;
      const bot0 = y0 - 2.6, top0 = y0 + hAbove;
      const bot1 = y1 - 2.6, top1 = y1 + hAbove;
      const topC = [col[0] * 1.07, col[1] * 1.06, col[2] * 1.04];
      const shC = [col[0] * 0.85, col[1] * 0.84, col[2] * 0.82];
      addLocalQuad(B, [x0 + nx * hw, bot0, z0 + nz * hw], [x1 + nx * hw, bot1, z1 + nz * hw], [x1 + nx * hw * 0.72, top1, z1 + nz * hw * 0.72], [x0 + nx * hw * 0.72, top0, z0 + nz * hw * 0.72], [nx, 0.15, nz], col, tf0);
      addLocalQuad(B, [x1 - nx * hw, bot1, z1 - nz * hw], [x0 - nx * hw, bot0, z0 - nz * hw], [x0 - nx * hw * 0.72, top0, z0 - nz * hw * 0.72], [x1 - nx * hw * 0.72, top1, z1 - nz * hw * 0.72], [-nx, 0.15, -nz], shC, tf0);
      addLocalQuad(B, [x0 + nx * hw * 0.72, top0, z0 + nz * hw * 0.72], [x1 + nx * hw * 0.72, top1, z1 + nz * hw * 0.72], [x1 - nx * hw * 0.72, top1, z1 - nz * hw * 0.72], [x0 - nx * hw * 0.72, top0, z0 - nz * hw * 0.72], [0, 1, 0], topC, tf0);
    }
  };

  // Smooth terrain-hugging limestone road ribbon (NO boxy overhanging steps!)
  const emitRibbonRoad = (pts, halfW = 3.0) => {
    const roadCol = [0.79, 0.74, 0.63];
    const curbCol = [0.68, 0.62, 0.51];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      if (!isClearForStructure(x0, z0, 4) || !isClearForStructure(x1, z1, 4)) continue;
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
      if (len < 1) continue;
      const nx = -dz / len, nz = dx / len;
      // Sample exact terrain at all 4 road corners so road lies flush on slopes with zero overhang!
      const lx0 = x0 - nx * halfW, lz0 = z0 - nz * halfW, ly0 = terrainHeight(lx0, lz0) + 0.25;
      const rx0 = x0 + nx * halfW, rz0 = z0 + nz * halfW, ry0 = terrainHeight(rx0, rz0) + 0.25;
      const lx1 = x1 - nx * halfW, lz1 = z1 - nz * halfW, ly1 = terrainHeight(lx1, lz1) + 0.25;
      const rx1 = x1 + nx * halfW, rz1 = z1 + nz * halfW, ry1 = terrainHeight(rx1, rz1) + 0.25;
      addLocalQuad(B, [lx0, ly0, lz0], [rx0, ry0, rz0], [rx1, ry1, rz1], [lx1, ly1, lz1], [0, 1, 0], roadCol, tf0);
      // Low flush stone edge borders hugging the hillside
      addLocalQuad(B, [lx0, ly0 - 0.9, lz0], [lx1, ly1 - 0.9, lz1], [lx1, ly1 + 0.45, lz1], [lx0, ly0 + 0.45, lz0], [-nx, 0.2, -nz], curbCol, tf0);
      addLocalQuad(B, [rx1, ry1 - 0.9, rz1], [rx0, ry0 - 0.9, rz0], [rx0, ry0 + 0.45, rz0], [rx1, ry1 + 0.45, rz1], [nx, 0.2, nz], curbCol, tf0);
    }
  };

  // 1. Stepped limestone city lanes
  const stride = quality === 0 ? 2 : 1;
  for (let i = 0; i < streetSteps.length; i += stride) {
    const s = streetSteps[i];
    const tf = { ox: s.x, oy: s.y, oz: s.z, sin: Math.sin(s.yaw), cos: Math.cos(s.yaw) };
    addBoxToBucket(inQuarter(s.x, s.z) ? near : B, -s.w * 0.5, s.w * 0.5, -2.0, 0.32, -s.len * 0.5, s.len * 0.5, stepStone, tf);
  }

  // 2. Smooth terrain-hugging Eastern Pilgrim Path from outside Eastern Gate across Kidron up Har HaZeisim!
  {
    const roadPts = [];
    for (let t = 0; t <= 42; t++) {
      const f = t / 42;
      const rx = 266 + f * 645;
      // Curves gently south then sweeps north around the Har HaZeisim camera viewpoint so it winds naturally!
      const rz = 67.5 + Math.sin(f * Math.PI * 1.55) * 82 + f * 48;
      roadPts.push([rx, rz]);
    }
    emitRibbonRoad(roadPts, 3.1);
  }

  // 3. Continuous organic contour dry-stone terrace walls across Har HaZeisim & Kidron eastern slope
  const eastRows = quality === 2 ? 11 : quality === 1 ? 8 : 5;
  const segLenZ = quality === 0 ? 52 : 30;
  for (let r = 0; r < eastRows; r++) {
    const baseDx = 520 + r * (435 / eastRows);
    const pts = [];
    for (let dz = -560; dz <= 620; dz += segLenZ) {
      const wx = CX + baseDx + 32 * Math.sin(dz * 0.0038 + r * 0.9) + 12 * Math.cos(dz * 0.011 + r);
      const wz = CZ + dz;
      const fRoad = clamp((wx - 266) / 645, 0, 1);
      const roadZ = 67.5 + Math.sin(fRoad * Math.PI * 1.55) * 82 + fRoad * 48;
      if (Math.abs(wz - roadZ) < 16) {
        if (pts.length >= 2) emitRibbonWall(pts, 1.5, 1.25, dryStone);
        pts.length = 0;
        continue;
      }
      pts.push([wx, wz]);
    }
    if (pts.length >= 2) emitRibbonWall(pts, 1.5, 1.25, dryStone);
  }

  // 4. Dry-stone field terraces on Northern, Southern, and Far Western hills
  const extraBands = quality === 2 ? 4 : 2;
  for (let r = 0; r < extraBands; r++) {
    const nPts = [];
    const nDz = -700 - r * 115;
    for (let dx = -720; dx <= 480; dx += 52) nPts.push([CX + dx, CZ + nDz + 26 * Math.sin(dx * 0.0032 + r)]);
    emitRibbonWall(nPts, 1.5, 1.2, dryStone);

    const sPts = [];
    const sDz = 1280 + r * 125;
    for (let dx = -780; dx <= 520; dx += 56) sPts.push([CX + dx, CZ + sDz + 30 * Math.cos(dx * 0.003 + r * 1.4)]);
    emitRibbonWall(sPts, 1.6, 1.3, dryStone);
  }

  return [buildBucketGeometry(THREE, B), buildBucketGeometry(THREE, near)];
}

// Warped high-res Jerusalem karst terrain with rich 5-biome coloring & multi-scale limestone strata shader.
function buildTerrain(THREE, quality) {
  const seg = quality === 2 ? 150 : quality === 1 ? 112 : 76;
  const size = 5200;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cLime = new THREE.Color('#d2c7ac');
  const cDryGrass = new THREE.Color('#a39460');
  const cTerra = new THREE.Color('#8e603e');
  const cOliveSoil = new THREE.Color('#6f6f41');
  const cUrban = new THREE.Color('#b6a584');
  const cValley = new THREE.Color('#6e6145');
  const tmp = new THREE.Color();

  const warpCoord = u => {
    const s = Math.sign(u), a = Math.abs(u) / (size * 0.5);
    return s * (a * 0.54 + a * a * 0.46) * (size * 0.5);
  };

  for (let i = 0; i < pos.count; i++) {
    const x = CX + warpCoord(pos.getX(i));
    const z = CZ + warpCoord(pos.getZ(i));
    pos.setXYZ(i, x, terrainHeight(x, z), z);
  }
  geo.computeVertexNormals();

  const norm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const slope = clamp(1 - norm.getY(i), 0, 1);
    const dx = x - CX, dz = z - CZ;
    const m1 = n2(x * 0.0042 + 3.1, z * 0.0042 - 1.7);
    const m2 = n2(x * 0.015 - 2.3, z * 0.015 + 4.9);
    const m3 = n2(x * 0.032 + 1.1, z * 0.032 - 5.4);

    tmp.copy(cDryGrass).lerp(cTerra, smoothstep(0.28, 0.72, m1) * 0.72);
    tmp.lerp(cOliveSoil, smoothstep(0.42, 0.78, m2) * 0.34);

    const eastGrove = smoothstep(320, 680, dx) * (1 - smoothstep(1280, 1700, dx));
    tmp.lerp(cOliveSoil, eastGrove * (0.38 + 0.35 * m2));

    const urbanW = smoothstep(-300, -420, dx) * (1 - smoothstep(-940, -1080, dx)) * smoothstep(-320, -180, dz) * (1 - smoothstep(730, 880, dz));
    const urbanS = (1 - smoothstep(180, 340, Math.abs(dx + 75))) * smoothstep(310, 430, dz) * (1 - smoothstep(890, 1030, dz));
    tmp.lerp(cUrban, clamp(urbanW + urbanS, 0, 1) * 0.72);

    const rockAmt = clamp(smoothstep(0.07, 0.25, slope) * 0.88 + smoothstep(130, 198, y) * 0.25 * m3, 0, 0.92);
    tmp.lerp(cLime, rockAmt);

    tmp.lerp(cValley, smoothstep(-18, -72, y) * 0.45);

    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.0 });
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAW; varying vec3 vAN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ vAW = (modelMatrix * vec4(transformed, 1.)).xyz; vAN = normalize(mat3(modelMatrix) * objectNormal); }');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vAW; varying vec3 vAN;
        float ah3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
        float an3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
          return mix(mix(mix(ah3(i),ah3(i+vec3(1,0,0)),f.x),mix(ah3(i+vec3(0,1,0)),ah3(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(ah3(i+vec3(0,0,1)),ah3(i+vec3(1,0,1)),f.x),mix(ah3(i+vec3(0,1,1)),ah3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          float slope = 1. - clamp(vAN.y, 0., 1.);
          float nBig = an3(vAW * .009);
          float nMid = an3(vAW * .055);
          float nCobble = an3(vAW * .42) * .55 + an3(vAW * 1.85) * .45;
          float strata = sin(vAW.y * .92 + nMid * 4.2 + nBig * 5.5) * .5 + .5;
          vec3 rockCol = mix(vec3(.82, .77, .65), vec3(.60, .54, .43), strata);
          float rockMask = smoothstep(.09, .30, slope + (nMid - .5) * .14);
          diffuseColor.rgb = mix(diffuseColor.rgb, rockCol, rockMask * .76);
          float tf = fract(vAW.y / 9.0 + nBig * .7);
          float wallBand = smoothstep(0., .05, tf) * (1. - smoothstep(.13, .20, tf)) * smoothstep(14., 48., vAW.y) * smoothstep(.04, .18, slope);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66, .60, .48) * (.82 + .32 * nCobble), wallBand * .62);
          float scrub = smoothstep(.42, .74, nMid * .52 + an3(vAW * .19) * .48) * smoothstep(.32, .04, slope);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .37, .20), scrub * .44);
          diffuseColor.rgb *= .83 + .34 * nCobble;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (an3(vAW * .45) - .5) * .18, .66, 1.);');
  };
  mat.customProgramCacheKey = () => 'a4-yerushalayim-terrain-v3';

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'a4-yerushalayim-terrain';
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return { mesh, geo, mat };
}

// Build twisted olives, tall cypresses, broad figs, terraced vines, and clustered karst limestone boulders.
function buildVegetationAndRocks(THREE, rng, quality, disposables) {
  const group = new THREE.Group();
  group.name = 'a4-vegetation';

  const oliveTex = makeFoliageTexture(THREE, rng, 'olive');
  const cypressTex = makeFoliageTexture(THREE, rng, 'cypress');
  const broadTex = makeFoliageTexture(THREE, rng, 'broad');
  disposables.textures.push(oliveTex, cypressTex, broadTex);

  const oliveMat = new THREE.MeshStandardMaterial({ map: oliveTex, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85 });
  const cypressMat = new THREE.MeshStandardMaterial({ map: cypressTex, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82 });
  const broadMat = new THREE.MeshStandardMaterial({ map: broadTex, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.84 });
  const barkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 });
  const rockMat = new THREE.MeshStandardMaterial({ color: '#c4b89c', roughness: 0.94, flatShading: true });
  disposables.materials.push(oliveMat, cypressMat, broadMat, barkMat, rockMat);

  const scaleFactor = quality === 2 ? 1.0 : quality === 1 ? 0.62 : 0.34;
  const nearZeisimCam = (x, z) => (x - 900) ** 2 + (z - 75) ** 2 < 48 * 48;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const makeInst = (geo, mat, list, setFn, colFn, castShadow = false) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    for (let i = 0; i < list.length; i++) {
      dummy.position.set(0, 0, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      setFn(dummy, list[i], i);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, colFn(col, list[i], i));
    }
    m.castShadow = castShadow;
    m.receiveShadow = true;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    group.add(m);
    return m;
  };

  // 1. OLIVE TREES (thick twisted trunks + silvery-green crowns across Har HaZeisim, Kidron, N & S hills)
  const oliveCount = Math.round(350 * scaleFactor);
  const olives = [];
  for (let i = 0; i < oliveCount * 8 && olives.length < oliveCount; i++) {
    let x, z;
    if (i < oliveCount * 4.5) {
      x = CX + 315 + rng() * 1080;
      z = CZ + (rng() - 0.5) * 1850;
    } else if (i < oliveCount * 6.3) {
      x = CX + (rng() - 0.5) * 1650;
      z = CZ - 340 - rng() * 980;
    } else {
      x = CX + (rng() - 0.5) * 1550;
      z = CZ + 880 + rng() * 900;
    }
    if (!isClearForStructure(x, z, 14) || insideCity(x, z) || nearZeisimCam(x, z)) continue;
    if (terrainSlope(x, z) > 0.78) continue;
    if (x < -330 && x > -920 && z > -180 && z < 740) continue;
    olives.push([x, terrainHeight(x, z), z, 7.2 + rng() * 5.4, rng() * 6.283]);
  }

  const oliveTrunkGeo = makeGnarledTrunkGeo(THREE, quality === 0 ? 4 : 5);
  const oliveCards = quality === 2 ? 26 : quality === 1 ? 20 : 14;
  const oliveCrownGeo = makeLeafCrownGeo(THREE, rng, oliveCards, () => {
    const a = rng() * 6.283;
    const u = rng() * 1.55 - 0.65;
    const r = Math.sqrt(Math.max(0, 1 - u * u * 0.85)) * (0.65 + 0.35 * rng());
    const lump = 1 + 0.24 * Math.sin(a * 3 + 0.5) + 0.14 * Math.cos(a * 5);
    return [Math.cos(a) * r * lump * 1.18, 1.12 + u * 0.52, Math.sin(a) * r * lump * 1.18, Math.cos(a) * r, u + 0.45, Math.sin(a) * r];
  }, 0.48);
  disposables.geometries.push(oliveTrunkGeo, oliveCrownGeo);

  makeInst(oliveTrunkGeo, barkMat, olives, (d, e) => {
    d.position.set(e[0], e[1] - 0.3, e[2]);
    d.rotation.y = e[4];
    d.scale.set(e[3], e[3] * 0.92, e[3]);
  }, c => c.set('#ffffff'), false);

  makeInst(oliveCrownGeo, oliveMat, olives, (d, e) => {
    d.position.set(e[0], e[1] - 0.3, e[2]);
    d.rotation.y = e[4];
    d.scale.set(e[3], e[3] * 0.92, e[3]);
  }, c => c.setHSL(0.20 + rng() * 0.045, 0.17 + rng() * 0.09, 0.36 + rng() * 0.11), quality >= 1);

  // 2. CYPRESSES
  const cypressCount = Math.round(160 * scaleFactor);
  const cypresses = [];
  for (let i = 0; i < cypressCount * 8 && cypresses.length < cypressCount; i++) {
    let x, z;
    if (i % 4 === 0) {
      x = CX + 320 + rng() * 960;
      z = CZ + (rng() - 0.5) * 1650;
    } else if (i % 4 === 1) {
      x = CX - 340 - rng() * 720;
      z = CZ + (rng() - 0.5) * 1450;
    } else if (i % 4 === 2) {
      x = CX + (rng() - 0.5) * 1400;
      z = CZ - 330 - rng() * 760;
    } else {
      x = CX + (rng() - 0.5) * 1250;
      z = CZ + 750 + rng() * 880;
    }
    if (!isClearForStructure(x, z, 12) || insideCity(x, z) || nearZeisimCam(x, z)) continue;
    const y = terrainHeight(x, z);
    const sc = 13 + rng() * 8.5;
    if (x - CX < 350 && y + sc * 2.1 > 94) continue;
    cypresses.push([x, y, z, sc, rng() * 6.283]);
  }
  const cypCards = quality === 2 ? 22 : quality === 1 ? 16 : 12;
  const cypressGeo = makeLeafCrownGeo(THREE, rng, cypCards, (i, n) => {
    const t = i / n;
    const a = rng() * 6.283;
    const r = (0.24 * Math.sin(Math.min(1, t * 1.45 + 0.12) * 2.6) * (1 - t * 0.68) + 0.025);
    return [Math.cos(a) * r, 0.12 + t * 1.95, Math.sin(a) * r, Math.cos(a), 0.28, Math.sin(a)];
  }, 0.26);
  disposables.geometries.push(cypressGeo);

  makeInst(cypressGeo, cypressMat, cypresses, (d, e) => {
    d.position.set(e[0], e[1] - 1.2, e[2]);
    d.rotation.y = e[4];
    d.scale.set(e[3], e[3], e[3]);
  }, c => c.setHSL(0.29 + rng() * 0.035, 0.24 + rng() * 0.08, 0.18 + rng() * 0.06), false);

  // 3. FIG TREES & TERRACED VINES
  const figCount = Math.round(115 * scaleFactor);
  const figs = [];
  for (let i = 0; i < figCount * 8 && figs.length < figCount; i++) {
    let x, z;
    if (i % 5 === 0) {
      // Northern Bezetha orchards & courtyard figs visible from Mount!
      x = CX + (rng() - 0.5) * 650;
      z = CZ - 340 - rng() * 320;
    } else {
      const a = rng() * 6.283;
      const dist = 330 + rng() * 1120;
      x = CX + Math.cos(a) * dist;
      z = CZ + Math.sin(a) * dist;
    }
    if (!isClearForStructure(x, z, 13) || insideCity(x, z) || nearZeisimCam(x, z)) continue;
    const y = terrainHeight(x, z);
    if (x - CX < 350 && y + 14 > 92) continue;
    figs.push([x, y, z, 6.2 + rng() * 3.8, rng() * 6.283]);
  }
  const figCards = quality === 2 ? 20 : quality === 1 ? 15 : 11;
  const figGeo = makeLeafCrownGeo(THREE, rng, figCards, () => {
    const a = rng() * 6.283;
    const u = rng() * 1.2 - 0.35;
    const r = Math.sqrt(Math.max(0, 1 - u * u * 0.7)) * (0.5 + 0.5 * rng());
    return [Math.cos(a) * r * 1.38, 0.78 + u * 0.42, Math.sin(a) * r * 1.38, Math.cos(a) * r, u + 0.55, Math.sin(a) * r];
  }, 0.50);
  disposables.geometries.push(figGeo);

  makeInst(figGeo, broadMat, figs, (d, e) => {
    d.position.set(e[0], e[1] - 0.2, e[2]);
    d.rotation.y = e[4];
    d.scale.set(e[3], e[3] * 0.85, e[3]);
  }, c => c.setHSL(0.24 + rng() * 0.04, 0.30 + rng() * 0.1, 0.27 + rng() * 0.08), false);

  const vineCount = Math.round(260 * scaleFactor);
  const vines = [];
  for (let r = 0; r < 16 && vines.length < vineCount; r++) {
    const isEast = r < 9;
    const isSouth = r >= 13;
    const baseDx = isEast ? 470 + r * 48 : isSouth ? -520 + (r - 13) * 310 : -520 + (r - 9) * 210;
    const baseDz = isEast ? -440 + (r % 3) * 90 : isSouth ? 1240 + (r - 13) * 110 : -680 - (r - 9) * 90;
    const rowLen = Math.round((isEast ? 19 : 13) * scaleFactor);
    for (let k = 0; k < rowLen && vines.length < vineCount; k++) {
      const vx = CX + (isEast ? baseDx + 18 * Math.sin(k * 0.25) : baseDx + k * 18);
      const vz = CZ + (isEast ? baseDz + k * 25 : baseDz + 14 * Math.sin(k * 0.3));
      if (!isClearForStructure(vx, vz, 12) || insideCity(vx, vz) || nearZeisimCam(vx, vz)) continue;
      vines.push([vx, terrainHeight(vx, vz), vz, 3.2 + rng() * 1.5, rng() * 6.283]);
    }
  }
  const vineGeo = makeLeafCrownGeo(THREE, rng, quality === 0 ? 6 : 8, () => {
    const a = rng() * 6.283;
    const r = 0.2 + rng() * 0.9;
    return [Math.cos(a) * r * 1.25, 0.32 + rng() * 0.45, Math.sin(a) * r * 0.72, Math.cos(a), 0.7, Math.sin(a)];
  }, 0.46);
  disposables.geometries.push(vineGeo);

  makeInst(vineGeo, broadMat, vines, (d, e) => {
    d.position.set(e[0], e[1] - 0.1, e[2]);
    d.rotation.y = e[4];
    d.scale.set(e[3], e[3] * 0.72, e[3]);
  }, c => c.setHSL(0.22 + rng() * 0.05, 0.34 + rng() * 0.1, 0.30 + rng() * 0.09), false);

  // 4. CLUSTERED LIMESTONE KARST OUTCROPS & BOULDERS
  const rockClusters = Math.round(78 * scaleFactor);
  const rocks = [];
  for (let i = 0; i < rockClusters * 6 && rocks.length < rockClusters * 3; i++) {
    let x, z;
    if (i % 3 === 0) {
      x = CX + 295 + rng() * 440;
      z = CZ + (rng() - 0.5) * 1450;
    } else {
      const a = rng() * 6.283;
      const dist = 340 + rng() * 1350;
      x = CX + Math.cos(a) * dist;
      z = CZ + Math.sin(a) * dist;
    }
    if (!isClearForStructure(x, z, 12) || insideCity(x, z) || nearZeisimCam(x, z)) continue;
    if (x < -330 && x > -920 && z > -180 && z < 740) continue;
    const count = 2 + ((rng() * 2) | 0);
    for (let k = 0; k < count; k++) {
      const rx = x + (rng() - 0.5) * 14, rz = z + (rng() - 0.5) * 14;
      if (!isClearForStructure(rx, rz, 8)) continue;
      const sc = k === 0 ? 4.2 + rng() * 6.0 : 1.8 + rng() * 3.4;
      rocks.push([rx, terrainHeight(rx, rz), rz, sc * (0.9 + rng() * 0.5), sc * (0.36 + rng() * 0.25), sc * (0.8 + rng() * 0.4), rng() * 6.283]);
    }
  }
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rp = rockGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const vx = rp.getX(i), vy = rp.getY(i), vz = rp.getZ(i);
    const f = 0.8 + 0.32 * n2(vx * 3.1 + vy * 2.3, vz * 3.7 - vy * 1.9);
    rp.setXYZ(i, vx * f, vy * (vy < 0 ? 0.5 : 0.78) * f, vz * f);
  }
  rockGeo.computeVertexNormals();
  disposables.geometries.push(rockGeo);

  makeInst(rockGeo, rockMat, rocks, (d, e) => {
    d.position.set(e[0], e[1] - 0.3, e[2]);
    d.rotation.set((rng() - 0.5) * 0.2, e[6], (rng() - 0.5) * 0.2);
    d.scale.set(e[3], e[4], e[5]);
  }, c => c.setHSL(0.10 + rng() * 0.02, 0.14 + rng() * 0.08, 0.66 + rng() * 0.16), false);

  return group;
}

// Shiloach Pool landmark nestled at the southern foot of the City of David.
function buildShiloachPool(THREE, disposables) {
  const g = new THREE.Group();
  const px = -112, pz = 955;
  const py = terrainHeight(px, pz);

  const B = createBucket(true, true);
  const stoneCol = [0.80, 0.75, 0.64];
  addBoxToBucket(B, -20, 20, -10, 1.8, -14, -10.5, stoneCol, { ox: px, oy: py, oz: pz });
  addBoxToBucket(B, -20, 20, -10, 1.8, 10.5, 14, stoneCol, { ox: px, oy: py, oz: pz });
  addBoxToBucket(B, -20, -16.5, -10, 1.8, -10.5, 10.5, stoneCol, { ox: px, oy: py, oz: pz });
  addBoxToBucket(B, 16.5, 20, -10, 1.8, -10.5, 10.5, stoneCol, { ox: px, oy: py, oz: pz });
  for (let i = 0; i < 3; i++) {
    addBoxToBucket(B, -16.5, 16.5, -2, 0.8 - i * 0.5, -10.5 + i * 1.4, -9.1 + i * 1.4, stoneCol, { ox: px, oy: py, oz: pz });
  }
  const basinGeo = buildBucketGeometry(THREE, B);
  const waterGeo = new THREE.PlaneGeometry(33, 21);
  waterGeo.rotateX(-Math.PI / 2);
  waterGeo.translate(px, py + 0.5, pz);

  const waterMat = new THREE.MeshStandardMaterial({ color: '#366b78', roughness: 0.08, metalness: 0.12 });
  const basinMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  disposables.geometries.push(basinGeo, waterGeo);
  disposables.materials.push(waterMat, basinMat);

  const bMesh = new THREE.Mesh(basinGeo, basinMat);
  bMesh.receiveShadow = true;
  const wMesh = new THREE.Mesh(waterGeo, waterMat);
  wMesh.receiveShadow = true;
  g.add(bMesh, wMesh);
  return g;
}

export function land(THREE, mats, plan, options = {}) {
  const qRaw = options && options.quality !== undefined ? Number(options.quality) : 2;
  const quality = Number.isFinite(qRaw) ? clamp(Math.round(qRaw), 0, 2) : 2;

  const rng = makeRng(20260401);
  const root = new THREE.Group();
  root.name = 'a4-yerushalayim';
  root.userData.isA4Land = true;

  const disposables = { geometries: [], materials: [], textures: [] };

  // 1. Topography terrain mesh
  const terrain = buildTerrain(THREE, quality);
  disposables.geometries.push(terrain.geo);
  disposables.materials.push(terrain.mat);
  root.add(terrain.mesh);

  // 2. Shared city materials (clone weathered house stone; never mutate or dispose game mats)
  const stoneMat = (mats && mats.house ? mats.house.clone() : new THREE.MeshStandardMaterial({ roughness: 0.94 }));
  if (mats && mats.house) {
    stoneMat.onBeforeCompile = mats.house.onBeforeCompile;
    stoneMat.customProgramCacheKey = mats.house.customProgramCacheKey;
  }
  stoneMat.vertexColors = true;
  stoneMat.color.set('#ffffff');

  const darkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98 });
  const litWinMat = new THREE.MeshStandardMaterial({
    color: '#281f17',
    vertexColors: true,
    roughness: 0.9,
    emissive: new THREE.Color('#ff9d3b'),
    emissiveIntensity: 0,
  });
  const propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide });
  const clothMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, side: THREE.DoubleSide });
  disposables.materials.push(stoneMat, darkMat, litWinMat, propMat, clothMat);

  // 3. Street-aligned shared-wall city with 3 LOD levels per sector
  const { houses, streetSteps } = generateCityPlacements(rng, quality);

  const sectorCenters = [
    new THREE.Vector3(-640, 35, 220),
    new THREE.Vector3(-85, -22, 680),
    new THREE.Vector3(-190, 20, -340),
    new THREE.Vector3(-85, -22, 680),
  ];
  const lodControllers = [];

  const small = () => ({ dark: createBucket(false, true), lit: createBucket(false, true), prop: createBucket(false, true), cloth: createBucket(false, true) });
  const far = small(), near = small(), quarter = new THREE.Group();
  quarter.name = 'a4-quarter';
  root.add(quarter);

  for (let sec = 0; sec < 4; sec++) {
    const g = sec === 3 ? near : far, holder = sec === 3 ? quarter : root;
    const secHouses = houses.filter(h => h.sector === sec);
    const lodMeshes = [];
    for (let lod = 0; lod < 3; lod++) {
      const subRng = makeRng(88101 + sec * 997);
      const stoneB = createBucket(true, true);
      const dummyB = createBucket(false, false);
      const emitProps = quality === 0 ? lod === 1 : lod === 0;
      const buckets = {
        stone: stoneB,
        dark: emitProps ? g.dark : dummyB,
        lit: emitProps ? g.lit : dummyB,
        prop: lod === 0 && quality > 0 ? g.prop : dummyB,
        cloth: lod === 0 && quality > 0 ? g.cloth : dummyB,
      };
      for (let i = 0; i < secHouses.length; i++) {
        emitHouse(subRng, secHouses[i], buckets, lod);
      }
      const geo = buildBucketGeometry(THREE, stoneB);
      disposables.geometries.push(geo);
      const m = new THREE.Mesh(geo, stoneMat);
      m.name = `a4-city-s${sec}-lod${lod}`;
      m.castShadow = lod === 0 && quality >= 1;
      m.receiveShadow = true;
      m.visible = lod === (quality === 0 ? 1 : 0);
      holder.add(m);
      lodMeshes.push(m);
    }
    lodControllers.push({ center: sectorCenters[sec], meshes: lodMeshes, active: -1 });
  }

  const detailMeshes = [];
  for (const [name, bucket, mat, maxDist, holder] of [[far, root], [near, quarter]].flatMap(([g, h]) => [
    ['a4-city-dark', g.dark, darkMat, 2400, h],
    ['a4-city-lit-windows', g.lit, litWinMat, 2600, h],
    ['a4-city-props', g.prop, propMat, 1250, h],
    ['a4-city-cloth', g.cloth, clothMat, 1450, h],
  ])) {
    if (!bucket.p.length) continue;
    const geo = buildBucketGeometry(THREE, bucket);
    disposables.geometries.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.name = name;
    m.castShadow = false;
    m.receiveShadow = name !== 'a4-city-lit-windows';
    holder.add(m);
    detailMeshes.push({ mesh: m, maxDist });
  }

  // 4. Defensive City Walls & square stone towers + continuous fieldstone terraces & smooth pilgrim road
  const [wallsGeo, gateGeo] = buildCityWalls(THREE, quality);
  const [terraceGeo, laneGeo] = buildTerracesAndStreets(THREE, streetSteps, quality);
  disposables.geometries.push(wallsGeo, terraceGeo, gateGeo, laneGeo);
  for (const g of [gateGeo, laneGeo]) {
    const m = new THREE.Mesh(g, stoneMat);
    m.receiveShadow = true;
    quarter.add(m);
  }

  const wallsMesh = new THREE.Mesh(wallsGeo, stoneMat);
  wallsMesh.name = 'a4-city-walls';
  wallsMesh.castShadow = quality >= 1;
  wallsMesh.receiveShadow = true;
  root.add(wallsMesh);

  const terraceMesh = new THREE.Mesh(terraceGeo, stoneMat);
  terraceMesh.name = 'a4-terraces-streets';
  terraceMesh.castShadow = false;
  terraceMesh.receiveShadow = true;
  root.add(terraceMesh);

  // 5. Shiloach Pool landmark
  quarter.add(buildShiloachPool(THREE, disposables));

  // 6. Vegetation & karst boulders
  root.add(buildVegetationAndRocks(THREE, rng, quality, disposables));

  // Warm oil-lamp night windows driven by hour (0 sunrise, 6 noon, 12 sunset, 14 night)
  const dayCol = new THREE.Color('#281f17');
  const duskCol = new THREE.Color('#5a3918');
  const setHour = h => {
    const hour = Number.isFinite(h) ? h : 3;
    const nh = ((hour + 6) % 24 + 24) % 24 - 6;
    const duskRamp = smoothstep(10.3, 12.1, nh);
    const dawnRamp = 1 - smoothstep(-0.7, 0.85, nh);
    const nightAmt = Math.max(duskRamp, dawnRamp);
    litWinMat.emissiveIntensity = nightAmt * 3.1;
    litWinMat.color.copy(dayCol).lerp(duskCol, nightAmt);
  };

  // Zero-allocation LOD switcher
  const updateLOD = camPos => {
    if (!camPos) return;
    for (let i = 0; i < lodControllers.length; i++) {
      const c = lodControllers[i];
      const dist = Math.hypot(camPos.x - c.center.x, camPos.z - c.center.z);
      let want = dist < 760 ? 0 : dist < 1380 ? 1 : 2;
      if (quality === 0) want = Math.max(1, want);
      if (want !== c.active) {
        c.active = want;
        for (let l = 0; l < 3; l++) c.meshes[l].visible = l === want;
      }
    }
    const camToCity = Math.hypot(camPos.x - CX, camPos.z - CZ);
    for (let i = 0; i < detailMeshes.length; i++) {
      const dm = detailMeshes[i];
      dm.mesh.visible = camToCity < dm.maxDist + 800;
    }
  };

  const dispose = () => {
    for (let i = 0; i < disposables.geometries.length; i++) disposables.geometries[i].dispose();
    for (let i = 0; i < disposables.materials.length; i++) disposables.materials[i].dispose();
    for (let i = 0; i < disposables.textures.length; i++) disposables.textures[i].dispose();
  };

  root.setHour = setHour;
  root.updateLOD = updateLOD;
  root.dispose = dispose;
  root.userData.setHour = setHour;
  root.userData.updateLOD = updateLOD;
  root.userData.dispose = dispose;
  root.userData.heightAt = terrainHeight;
  root.userData.quarter = quarter;

  setHour(3);
  return root;
}

export function findOriginalLand(scene) {
  for (let i = 0; i < scene.children.length; i++) {
    const c = scene.children[i];
    if (c.userData && c.userData.isA4Land) continue;
    const first = c.children && c.children[0];
    if (first && first.isMesh && first.geometry && first.geometry.type === 'PlaneGeometry') {
      const w = first.geometry.parameters && first.geometry.parameters.width;
      if (w >= 4000 && w <= 4400) return c;
    }
  }
  return null;
}

export function install(w, options = {}) {
  const origLand = findOriginalLand(w.scene);
  const origVis = origLand ? origLand.visible : true;
  if (origLand) origLand.visible = false;

  const group = land(w.THREE, w.mats, w.plan, options);
  w.scene.add(group);

  let lastHour = NaN;
  let lastCamX = 1e9, lastCamY = 1e9, lastCamZ = 1e9;

  const syncHour = h => {
    if (h !== lastHour) {
      lastHour = h;
      group.setHour(h);
    }
  };
  const syncCam = cam => {
    if (!cam || !cam.position) return;
    const p = cam.position;
    const dx = p.x - lastCamX, dy = p.y - lastCamY, dz = p.z - lastCamZ;
    if (dx * dx + dy * dy + dz * dz > 64) {
      lastCamX = p.x; lastCamY = p.y; lastCamZ = p.z;
      group.updateLOD(p);
    }
  };

  syncHour(w.hour ?? 3);
  syncCam(w.cam);

  const offHour = typeof w.on === 'function' ? w.on('hour', e => syncHour(e?.hour ?? w.hour)) : null;

  return {
    group,
    setHour: syncHour,
    camera(cam) {
      syncCam(cam);
    },
    tick() {
      syncHour(w.hour ?? 3);
      syncCam(w.cam);
    },
    remove() {
      if (typeof offHour === 'function') offHour();
      w.scene.remove(group);
      group.dispose();
      if (origLand) origLand.visible = origVis;
    },
  };
}
