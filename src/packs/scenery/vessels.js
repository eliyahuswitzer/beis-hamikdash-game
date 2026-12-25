// The Shulchan with its twelve loaves and the golden Mizbeach, in fine detail. They take the place of the plain ones the builder makes.
// Measures: Rambam, Beis HaBechirah 3:12-17; Menachos 94b-97a. The shape of the loaves follows Rabbi Chanina (an open box), as in the rest of the game.
// All sizes in amos. +x is east and +z is south. Each vessel stands on y = 0 around its own middle.
const T = 1 / 6, PI = Math.PI, TAU = PI * 2; // T is one tefach

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2i(ix, iy, seed) {
  let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function periodicNoise2D(x, y, periodX, periodY, seed) {
  const gx = ((x % periodX) + periodX) % periodX;
  const gy = ((y % periodY) + periodY) % periodY;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const x1 = (x0 + 1) % periodX;
  const y1 = (y0 + 1) % periodY;
  const fx = gx - x0;
  const fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const v00 = hash2i(x0, y0, seed);
  const v10 = hash2i(x1, y0, seed);
  const v01 = hash2i(x0, y1, seed);
  const v11 = hash2i(x1, y1, seed);
  const a = v00 + (v10 - v00) * sx;
  const b = v01 + (v11 - v01) * sx;
  return a + (b - a) * sy;
}

function fbmPeriodic2D(u, v, baseX, baseY, octaves, seed) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let px = baseX;
  let py = baseY;
  for (let o = 0; o < octaves; o++) {
    sum += amp * periodicNoise2D(u * px, v * py, px, py, seed + o * 97);
    norm += amp;
    amp *= 0.5;
    px *= 2;
    py *= 2;
  }
  return sum / norm;
}

function hammerNoise(x, y, z, f) {
  const a = Math.sin(x * f * 1.13 + y * f * 0.71 + 0.4) * Math.cos(z * f * 1.27 - y * f * 0.53 + 1.1);
  const b = Math.sin(y * f * 1.79 - z * f * 0.91 + 2.3) * Math.cos(x * f * 1.43 + z * f * 0.67 + 0.7);
  const c = Math.sin((x + z) * f * 2.31 - y * f * 1.17 + 4.1);
  return a * 0.45 + b * 0.35 + c * 0.2;
}

function normQuality(options) {
  const raw = options && options.quality !== undefined ? Number(options.quality) : 2;
  if (Number.isNaN(raw)) return 2;
  return raw <= 0 ? 0 : raw === 1 ? 1 : 2;
}

function heightToNormalCanvas(height, size, strength) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const idx = (x, y) => ((y + size) % size) * size + ((x + size) % size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = height[idx(x - 1, y)];
      const hR = height[idx(x + 1, y)];
      const hD = height[idx(x, y - 1)];
      const hU = height[idx(x, y + 1)];
      let nx = (hL - hR) * strength;
      let ny = (hD - hU) * strength;
      let nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nx *= inv;
      ny *= inv;
      nz *= inv;
      const o = (y * size + x) * 4;
      d[o] = Math.round((nx * 0.5 + 0.5) * 255);
      d[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[o + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function makeHammeredTextures(THREE, size, seed) {
  const rnd = mulberry32(seed);
  const h = new Float32Array(size * size);
  // Subtle organic base sheet undulation + fine directional burnishing grain
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const sheet = fbmPeriodic2D(u, v, 6, 6, 3, seed + 13) * 0.22;
      const polish = fbmPeriodic2D(u, v, 24, 6, 2, seed + 51) * 0.06;
      h[y * size + x] = 0.5 + sheet + polish;
    }
  }
  // Dense, tight, shallow hand-planishing facets (authentic goldsmith hammer work, never deep bubbles)
  const count = Math.round(size * 1.85);
  for (let i = 0; i < count; i++) {
    const cx = rnd() * size;
    const cy = rnd() * size;
    const r = size * (0.015 + rnd() * 0.018);
    const depth = 0.065 + rnd() * 0.055;
    const ex = 0.82 + rnd() * 0.36;
    const ang = rnd() * PI;
    const rad = Math.ceil(r * 1.25);
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let dy = -rad; dy <= rad; dy++) {
      const py = (((Math.floor(cy) + dy) % size) + size) % size;
      for (let dx = -rad; dx <= rad; dx++) {
        const px = (((Math.floor(cx) + dx) % size) + size) % size;
        const rx = (dx * ca + dy * sa) / r;
        const ry = (-dx * sa + dy * ca) / (r * ex);
        const r2 = rx * rx + ry * ry;
        if (r2 < 1.0) {
          const w = 1 - r2;
          h[py * size + px] -= w * w * depth;
        }
      }
    }
  }

  const normalCanvas = heightToNormalCanvas(h, size, 1.15);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');
  const rimg = rctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    // Valleys slightly matte (~0.34), burnished ridges smoother (~0.19)
    const v = Math.max(0.14, Math.min(0.46, 0.34 - (h[i] - 0.48) * 0.34));
    const byte = Math.round(v * 255);
    rimg.data[i * 4] = byte;
    rimg.data[i * 4 + 1] = byte;
    rimg.data[i * 4 + 2] = byte;
    rimg.data[i * 4 + 3] = 255;
  }
  rctx.putImageData(rimg, 0, 0);

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  for (const t of [normalMap, roughnessMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    t.anisotropy = 4;
  }
  return { normalMap, roughnessMap };
}



function makeOrganicNormal(THREE, size, seed, strength, baseFreq) {
  // Genuine multi-octave periodic value noise (completely organic, zero polka-dot grids!)
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      h[y * size + x] = fbmPeriodic2D(u, v, baseFreq, baseFreq, 4, seed);
    }
  }
  const t = new THREE.CanvasTexture(heightToNormalCanvas(h, size, strength));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  t.anisotropy = 4;
  return t;
}


function makePalette(THREE, mats, quality) {
  const n = quality === 0 ? 64 : quality === 1 ? 128 : 256, ham = makeHammeredTextures(THREE, n, 107), std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  return {
    gold: std({ color: '#ffc250', metalness: .8, roughness: 1.25, roughnessMap: ham.roughnessMap, normalMap: ham.normalMap, normalScale: new THREE.Vector2(.34, .34) }),
    bread: std({ color: '#d4a358', roughness: .85, normalMap: makeOrganicNormal(THREE, 128, 521, 1.8, 8), normalScale: new THREE.Vector2(.35, .35) }),
    matte: std({ roughness: .88 }),
  };
}

function prepGeo(THREE, geo, tint = [1, 1, 1], shadeFn = null, hammerAmp = 0, hammerFreq = 24) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const count = pos.count;

  if (hammerAmp > 0) {
    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const n = hammerNoise(x, y, z, hammerFreq) * hammerAmp;
      pos.setXYZ(i, x + nor.getX(i) * n, y + nor.getY(i) * n, z + nor.getZ(i) * n);
    }
    g.computeVertexNormals();
  }

  if (!g.attributes.uv) {
    const uvs = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      uvs[i * 2] = pos.getX(i) + pos.getZ(i);
      uvs[i * 2 + 1] = pos.getY(i);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }

  const col = g.attributes.color;
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r0 = col ? col.getX(i) : 1;
    const g0 = col ? col.getY(i) : 1;
    const b0 = col ? col.getZ(i) : 1;
    const s = shadeFn ? shadeFn(pos.getX(i), pos.getY(i), pos.getZ(i), nor.getX(i), nor.getY(i), nor.getZ(i)) : 1;
    out[i * 3] = Math.max(0, Math.min(2, r0 * tint[0] * s));
    out[i * 3 + 1] = Math.max(0, Math.min(2, g0 * tint[1] * s));
    out[i * 3 + 2] = Math.max(0, Math.min(2, b0 * tint[2] * s));
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return g;
}

function mergeGeos(THREE, list, disposeInputs = true) {
  let total = 0;
  for (let i = 0; i < list.length; i++) {
    total += list[i].attributes.position.count;
  }
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const col = new Float32Array(total * 3);
  let off = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, off * 3);
    nor.set(g.attributes.normal.array, off * 3);
    uv.set(g.attributes.uv.array, off * 2);
    col.set(g.attributes.color.array, off * 3);
    off += n;
    if (disposeInputs) g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return merged;
}

function simplifyProfile(profile, q) {
  if (q !== 0 || profile.length <= 5) return profile;
  const out = [profile[0]];
  for (let i = 2; i < profile.length - 1; i += 2) out.push(profile[i]);
  out.push(profile[profile.length - 1]);
  return out;
}

function makeLathe(THREE, rawProfile, segs, opts = {}) {
  const profile = opts.q === 0 ? simplifyProfile(rawProfile, 0) : rawProfile;
  const rings = profile.length;
  const relief = opts.relief || null;
  const hammer = opts.hammer || 0;
  const hFreq = opts.hammerFreq || 26;
  const tint = opts.tint || [1, 1, 1];
  const uvScale = opts.uvScale || 1;
  const phiStart = opts.phiStart || 0;
  const phiLength = opts.phiLength || TAU;
  const openLoop = phiLength < TAU - 1e-4;
  const smoothRim = opts.smoothRim || false;

  const arc = [0];
  for (let j = 1; j < rings; j++) {
    arc.push(arc[j - 1] + Math.hypot(profile[j][0] - profile[j - 1][0], profile[j][1] - profile[j - 1][1]));
  }
  const totalArc = arc[rings - 1] || 1;

  const cols = segs + 1;
  const pos = [];
  const uvs = [];
  const colsArr = [];
  const indices = [];

  for (let j = 0; j < rings; j++) {
    const rBase = profile[j][0];
    const yBase = profile[j][1];
    const sBase = profile[j][2] !== undefined ? profile[j][2] : 1.0;
    const u = j / (rings - 1);
    const vCoord = (arc[j] / totalArc) * uvScale;
    const rimDamp = smoothRim && u > 0.45 && u < 0.75 ? 0.15 : 1.0;

    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const th = phiStart + f * phiLength;
      const thWrap = !openLoop && i === segs ? phiStart : th;
      let r = rBase;
      let s = sBase;
      if (relief && rBase > 1e-4) {
        const rf = relief(u, thWrap, rBase, yBase);
        if (rf) {
          r += rf.dr || 0;
          s *= rf.shade !== undefined ? rf.shade : 1;
        }
      }
      let x = Math.cos(thWrap) * r;
      let z = Math.sin(thWrap) * r;
      let y = yBase;
      if (hammer > 0 && rBase > 1e-4) {
        const hn = hammerNoise(x, y, z, hFreq) * hammer * rimDamp;
        x += Math.cos(thWrap) * hn;
        z += Math.sin(thWrap) * hn;
      }
      pos.push(x, y, z);
      uvs.push(f * uvScale, vCoord);
      colsArr.push(s * tint[0], s * tint[1], s * tint[2]);
    }
  }

  for (let j = 0; j < rings - 1; j++) {
    for (let i = 0; i < segs; i++) {
      const a = j * cols + i;
      const b = a + 1;
      const c = (j + 1) * cols + i;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colsArr, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  // Weld seam normals across i=0 and i=segs on closed lathes so 360-degree silhouettes have ZERO shading crease!
  if (!openLoop) {
    const nor = g.attributes.normal;
    for (let j = 0; j < rings; j++) {
      const i0 = j * cols;
      const i1 = j * cols + segs;
      let nx = nor.getX(i0) + nor.getX(i1);
      let ny = nor.getY(i0) + nor.getY(i1);
      let nz = nor.getZ(i0) + nor.getZ(i1);
      const inv = 1 / (Math.hypot(nx, ny, nz) || 1);
      nx *= inv;
      ny *= inv;
      nz *= inv;
      nor.setXYZ(i0, nx, ny, nz);
      nor.setXYZ(i1, nx, ny, nz);
    }
  }
  const out = g.toNonIndexed();
  g.dispose();
  return out;
}

function makeBeveledBox(THREE, w, h, d, bevel = 0.015, opts = {}) {
  const tint = opts.tint || [1, 1, 1];
  const hammer = opts.hammer || 0;
  const shadeFn = opts.shadeFn || null;

  if (opts.q === 0) {
    const box = new THREE.BoxGeometry(w, h, d);
    const out = prepGeo(THREE, box, tint, shadeFn, 0);
    box.dispose();
    return out;
  }

  const b = Math.min(bevel, w * 0.24, h * 0.24, d * 0.24);
  const shape = new THREE.Shape();
  const hw = w * 0.5 - b;
  const hd = d * 0.5 - b;
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, h - 2 * b),
    bevelEnabled: b > 1e-4,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: opts.q === 1 ? 1 : opts.bevelSegments || 2,
    curveSegments: 1,
  });
  extrude.rotateX(-PI * 0.5);
  extrude.translate(0, -(h - 2 * b) * 0.5, 0);
  // Normalize UVs cleanly into gentle proportional space so normal maps never tile too densely
  const uv = extrude.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * 0.45, uv.getY(i) * 0.45);
  }
  const out = prepGeo(THREE, extrude, tint, shadeFn, hammer, opts.hammerFreq || 22);
  extrude.dispose();
  return out;
}

function makeTube(THREE, pts, rFn, tSegs, rSegs, opts = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const tint = opts.tint || [1, 1, 1];
  const ovalX = opts.ovalX || 1;
  const ovalY = opts.ovalY || 1;
  const hammer = opts.hammer || 0;
  const shadeFn = opts.shadeFn || null;
  const capStart = opts.capStart !== false;
  const capEnd = opts.capEnd !== false;

  const centers = [];
  const tangents = [];
  const normals = [];
  const binormals = [];

  for (let i = 0; i <= tSegs; i++) {
    const u = i / tSegs;
    centers.push(curve.getPoint(u));
    tangents.push(curve.getTangent(u).normalize());
  }

  const t0 = tangents[0];
  const ref = Math.abs(t0.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  let n = new THREE.Vector3().crossVectors(t0, ref).normalize();
  let b = new THREE.Vector3().crossVectors(t0, n).normalize();
  normals.push(n.clone());
  binormals.push(b.clone());

  const axis = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  for (let i = 1; i <= tSegs; i++) {
    axis.crossVectors(tangents[i - 1], tangents[i]);
    if (axis.lengthSq() > 1e-10) {
      axis.normalize();
      const ang = Math.acos(Math.max(-1, Math.min(1, tangents[i - 1].dot(tangents[i]))));
      quat.setFromAxisAngle(axis, ang);
      n = n.clone().applyQuaternion(quat).normalize();
    } else {
      n = n.clone();
    }
    b = new THREE.Vector3().crossVectors(tangents[i], n).normalize();
    normals.push(n);
    binormals.push(b);
  }

  const pos = [];
  const uvs = [];
  const cols = [];
  const idx = [];
  const colsPerRing = rSegs + 1;

  for (let i = 0; i <= tSegs; i++) {
    const u = i / tSegs;
    const rad = typeof rFn === 'function' ? rFn(u) : rFn;
    const c = centers[i];
    const nv = normals[i];
    const bv = binormals[i];
    for (let j = 0; j <= rSegs; j++) {
      const f = j / rSegs;
      const th = f * TAU;
      const cx = Math.cos(th) * rad * ovalX;
      const cy = Math.sin(th) * rad * ovalY;
      let px = c.x + nv.x * cx + bv.x * cy;
      let py = c.y + nv.y * cx + bv.y * cy;
      let pz = c.z + nv.z * cx + bv.z * cy;
      if (hammer > 0) {
        const hn = hammerNoise(px, py, pz, 28) * hammer;
        px += (nv.x * Math.cos(th) + bv.x * Math.sin(th)) * hn;
        py += (nv.y * Math.cos(th) + bv.y * Math.sin(th)) * hn;
        pz += (nv.z * Math.cos(th) + bv.z * Math.sin(th)) * hn;
      }
      pos.push(px, py, pz);
      uvs.push(f, u * 3);
      const s = shadeFn ? shadeFn(u, th, px, py, pz) : 1.0;
      cols.push(s * tint[0], s * tint[1], s * tint[2]);
    }
  }

  for (let i = 0; i < tSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * colsPerRing + j;
      const b0 = a + 1;
      const c0 = (i + 1) * colsPerRing + j;
      const d = c0 + 1;
      idx.push(a, c0, b0);
      idx.push(b0, c0, d);
    }
  }

  if (capStart) {
    const ci = pos.length / 3;
    const c = centers[0];
    const s = shadeFn ? shadeFn(0, 0, c.x, c.y, c.z) : 0.9;
    pos.push(c.x, c.y, c.z);
    uvs.push(0.5, 0);
    cols.push(s * tint[0], s * tint[1], s * tint[2]);
    for (let j = 0; j < rSegs; j++) idx.push(ci, j, j + 1);
  }
  if (capEnd) {
    const ci = pos.length / 3;
    const c = centers[tSegs];
    const base = tSegs * colsPerRing;
    const s = shadeFn ? shadeFn(1, 0, c.x, c.y, c.z) : 0.9;
    pos.push(c.x, c.y, c.z);
    uvs.push(0.5, 1);
    cols.push(s * tint[0], s * tint[1], s * tint[2]);
    for (let j = 0; j < rSegs; j++) idx.push(ci, base + j + 1, base + j);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const out = g.toNonIndexed();
  g.dispose();
  return out;
}

function xform(geo, tx = 0, ty = 0, tz = 0, rx = 0, ry = 0, rz = 0) {
  if (rx) geo.rotateX(rx);
  if (ry) geo.rotateY(ry);
  if (rz) geo.rotateZ(rz);
  if (tx || ty || tz) geo.translate(tx, ty, tz);
  return geo;
}

function placeOrbitY(geo, tx, ty, tz, ry) {
  if (tx || ty || tz) geo.translate(tx, ty, tz);
  if (ry) geo.rotateY(ry);
  return geo;
}

function makeSyncedInstanced(THREE, geo, mat, handles, name) {
  const mesh = new THREE.InstancedMesh(geo, mat, handles.length);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
  const sync = () => {
    const arr = mesh.instanceMatrix.array;
    for (let i = 0; i < handles.length; i++) {
      const h = handles[i];
      if (!h.visible) {
        zeroMat.toArray(arr, i * 16);
      } else {
        h.updateMatrix();
        h.matrix.toArray(arr, i * 16);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  sync();
  mesh.onBeforeRender = sync;
  mesh.userData.sync = sync;
  mesh.userData.handles = handles;
  mesh.userData.keepDynamic = true;
  return mesh;
}

function shulchan(THREE, mats, options = {}) {
  const q = normQuality(options);
  const pal = options._palette || makePalette(THREE, mats, q);
  const group = new THREE.Group();
  group.name = 'shulchan';

  const L = 12 * T; // 2.0 amos E-W
  const W = 6 * T;  // 1.0 amah N-S
  const H = 9 * T;  // 1.5 amos high
  const hAmp = q === 0 ? 0 : 0.0018;
  const goldParts = [];
  const counts = { supports: 0, rods: 0, loaves: 0, bowls: 0 };

  const topThick = 0.12;
  goldParts.push(
    xform(
      makeBeveledBox(THREE, L, topThick, W, 0.018, {
        q,
        hammer: hAmp,
        shadeFn: (x, y, z, nx, ny) => (ny > 0.5 ? 1.04 : ny < -0.5 ? 0.72 : 0.96),
      }),
      0,
      H - topThick * 0.5,
      0
    )
  );

  // Raised golden crown / rim molding (zer)
  const rimH = 0.085;
  const rimT = 0.045;
  for (const s of [-1, 1]) {
    goldParts.push(
      xform(
        makeBeveledBox(THREE, L + rimT * 1.4, rimH, rimT, 0.012, { q, hammer: hAmp, tint: [1.05, 1.02, 0.98] }),
        0,
        H + rimH * 0.35,
        s * (W * 0.5 + rimT * 0.25)
      )
    );
    goldParts.push(
      xform(
        makeBeveledBox(THREE, rimT, rimH, W + rimT * 1.4, 0.012, { q, hammer: hAmp, tint: [1.05, 1.02, 0.98] }),
        s * (L * 0.5 + rimT * 0.25),
        H + rimH * 0.35,
        0
      )
    );
  }

  // Apron frame (1 tefach = 0.167 high)
  const apronH = 1 * T;
  const apronY = H - topThick - apronH * 0.5 - 0.03;
  for (const s of [-1, 1]) {
    goldParts.push(
      xform(
        makeBeveledBox(THREE, L - 0.22, apronH, 0.055, 0.01, {
          q,
          hammer: hAmp,
          shadeFn: (x, y) => 0.86 + (y / apronH + 0.5) * 0.14,
        }),
        0,
        apronY,
        s * (W * 0.5 - 0.08)
      )
    );
    goldParts.push(
      xform(
        makeBeveledBox(THREE, 0.055, apronH, W - 0.22, 0.01, {
          q,
          hammer: hAmp,
          shadeFn: (x, y) => 0.86 + (y / apronH + 0.5) * 0.14,
        }),
        s * (L * 0.5 - 0.08),
        apronY,
        0
      )
    );
  }

  // Four legs with foot ferrules + gold carrying rings
  const legH = H - topThick;
  const ringSegT = q === 2 ? 12 : q === 1 ? 8 : 5;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = sx * (L * 0.5 - 0.12);
      const lz = sz * (W * 0.5 - 0.12);
      goldParts.push(
        xform(
          makeBeveledBox(THREE, 0.115, legH - 0.09, 0.115, 0.016, {
            q,
            hammer: hAmp,
            shadeFn: (x, y) => 0.84 + (y / legH + 0.5) * 0.2,
          }),
          lx,
          (legH + 0.09) * 0.5,
          lz
        )
      );
      goldParts.push(
        xform(makeBeveledBox(THREE, 0.155, 0.09, 0.155, 0.018, { q, hammer: hAmp, tint: [0.96, 0.94, 0.92] }), lx, 0.045, lz)
      );
      const ring = prepGeo(THREE, new THREE.TorusGeometry(0.068, 0.015, q === 2 ? 7 : 4, ringSegT), [1.04, 1.02, 0.98], null, hAmp * 0.4);
      goldParts.push(xform(ring, lx, apronY, lz + sz * 0.075, 0, PI * 0.5, 0));
    }
  }

  // Four branching gold supports (snifin) — 2 per stack
  const stackXs = [-0.48, 0.48];
  const loafStepY = 0.305;
  const loafBaseY = H + 0.018;
  const supportTopY = loafBaseY + 5.72 * loafStepY;

  for (let st = 0; st < 2; st++) {
    const sx = stackXs[st];
    for (const sz of [-1, 1]) {
      counts.supports++;
      const pz = sz * (W * 0.5 + 0.11);
      const forkY = supportTopY - 0.32;
      goldParts.push(
        xform(
          makeBeveledBox(THREE, 0.075, forkY - 0.07, 0.075, 0.012, {
            q,
            hammer: hAmp,
            shadeFn: (x, y) => 0.86 + (y / forkY + 0.5) * 0.16,
          }),
          sx,
          (forkY + 0.07) * 0.5,
          pz
        )
      );
      goldParts.push(xform(makeBeveledBox(THREE, 0.14, 0.07, 0.14, 0.015, { q, hammer: hAmp }), sx, 0.035, pz));

      for (const bx of [-1, 1]) {
        const branchPts = [
          [sx, forkY - 0.04, pz],
          [sx + bx * 0.15, forkY + 0.12, pz],
          [sx + bx * 0.26, supportTopY, pz - sz * 0.04],
        ];
        goldParts.push(
          makeTube(THREE, branchPts, u => 0.034 * (1 - u * 0.22), q === 2 ? 7 : q === 1 ? 5 : 3, q === 2 ? 7 : 4, {
            hammer: hAmp,
            shadeFn: u => 0.94 + u * 0.12,
          })
        );
      }

      for (let level = 1; level <= 5; level++) {
        const ny = loafBaseY + level * loafStepY - 0.038;
        goldParts.push(
          xform(makeBeveledBox(THREE, 0.56, 0.024, 0.045, 0.005, { q, tint: [0.92, 0.9, 0.88] }), sx, ny, pz - sz * 0.045)
        );
      }
    }
  }

  // 28 gold half-reed rods (14 per stack: 3, 3, 3, 3, 2)
  function buildHalfReed(len, rad, thick) {
    const seg = q === 2 ? 8 : q === 1 ? 5 : 3;
    const pos = [];
    const uvs = [];
    const cols = [];
    const idx = [];
    const halfL = len * 0.5;
    const rin = rad - thick;

    const ringPts = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * PI;
      ringPts.push([Math.cos(a) * rad, Math.sin(a) * rad, 1.04]);
    }
    for (let i = seg; i >= 0; i--) {
      const a = (i / seg) * PI;
      ringPts.push([Math.cos(a) * rin, Math.sin(a) * rin, 0.68]);
    }
    const nPts = ringPts.length;

    for (let end = 0; end < 2; end++) {
      const z = end === 0 ? -halfL : halfL;
      for (let i = 0; i < nPts; i++) {
        const [x, y, s] = ringPts[i];
        pos.push(x, y, z);
        uvs.push(i / nPts, end);
        cols.push(s, s, s);
      }
    }
    for (let i = 0; i < nPts; i++) {
      const j = (i + 1) % nPts;
      const a = i;
      const b = j;
      const c = nPts + i;
      const d = nPts + j;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const out = g.toNonIndexed();
    g.dispose();
    return out;
  }

  const rodLen = W + 0.16;
  const rodsPerGap = [3, 3, 3, 3, 2];
  for (let st = 0; st < 2; st++) {
    const sx = stackXs[st];
    for (let gap = 0; gap < 5; gap++) {
      const nRods = rodsPerGap[gap];
      const ry = loafBaseY + (gap + 1) * loafStepY - 0.036;
      for (let r = 0; r < nRods; r++) {
        counts.rods++;
        const rx = sx + (nRods === 3 ? (r - 1) * 0.24 : (r - 0.5) * 0.34);
        const reed = buildHalfReed(rodLen, 0.025, 0.007);
        goldParts.push(xform(reed, rx, ry + 0.014, 0, 0, 0, PI));
      }
    }
  }

  // Two golden frankincense bowls (bazichin) seated FIRMLY ON TOP of the 6th loaf's flat center (zero floating!)
  const frankParts = [];
  const topLoafFloorY = loafBaseY + 5 * loafStepY + 0.068;
  for (let st = 0; st < 2; st++) {
    counts.bowls++;
    const sx = stackXs[st];
    const bowlGeo = makeLathe(
      THREE,
      [
        [0, 0, 0.72],
        [0.095, 0, 0.85],
        [0.108, 0.022, 1.03],
        [0.072, 0.065, 0.92],
        [0.145, 0.145, 1.04],
        [0.168, 0.225, 1.08],
        [0.174, 0.242, 1.09],
        [0.156, 0.244, 0.9],
        [0.132, 0.15, 0.62],
        [0.065, 0.09, 0.54],
        [0, 0.084, 0.5],
      ],
      q === 2 ? 18 : q === 1 ? 10 : 6,
      { q, hammer: hAmp * 0.6, smoothRim: true }
    );
    goldParts.push(xform(bowlGeo, sx, topLoafFloorY, 0));

    const rnd = mulberry32(900 + st * 37);
    const mound = prepGeo(
      THREE,
      new THREE.SphereGeometry(0.125, q === 2 ? 10 : 6, q === 2 ? 7 : 4, 0, TAU, 0, PI * 0.55).scale(1, 0.68, 1),
      [0.92, 0.86, 0.68],
      (x, y) => 0.88 + y * 1.4,
      q === 0 ? 0 : 0.007,
      32
    );
    frankParts.push(xform(mound, sx, topLoafFloorY + 0.16, 0));
    const nTears = q === 2 ? 8 : q === 1 ? 4 : 0;
    for (let k = 0; k < nTears; k++) {
      const a = rnd() * TAU;
      const rr = rnd() * 0.09;
      const tear = prepGeo(THREE, new THREE.DodecahedronGeometry(0.022 + rnd() * 0.011, 0), [0.96, 0.9, 0.72], null, 0);
      frankParts.push(xform(tear, sx + Math.cos(a) * rr, topLoafFloorY + 0.21 + rnd() * 0.03, Math.sin(a) * rr, rnd() * 3, rnd() * 3, 0));
    }
  }

  const goldMesh = new THREE.Mesh(mergeGeos(THREE, goldParts), pal.gold);
  goldMesh.name = 'shulchan-frame';
  goldMesh.castShadow = true;
  goldMesh.receiveShadow = true;
  group.add(goldMesh);

  const frankMesh = new THREE.Mesh(mergeGeos(THREE, frankParts), pal.matte);
  frankMesh.name = 'shulchan-frankincense';
  frankMesh.castShadow = true;
  frankMesh.receiveShadow = true;
  group.add(frankMesh);

  // ---- Twelve wide upturned-end loaves (loaf-1..loaf-12) sculpted with smooth organic U-boat silhouette ----
  function buildLoafGeo() {
    const lw = 0.78;
    const ld = 0.92;
    const baseH = 0.068;
    const wallH = 0.195;
    const wallT = 0.066;

    if (q === 0) {
      // Lean 3-box U-channel at quality 0 (36 tris per loaf!)
      const parts = [
        xform(makeBeveledBox(THREE, lw, baseH, ld, 0, { q: 0 }), 0, baseH * 0.5, 0),
        xform(makeBeveledBox(THREE, lw, wallH, wallT, 0, { q: 0 }), 0, wallH * 0.5, -(ld * 0.5 - wallT * 0.5)),
        xform(makeBeveledBox(THREE, lw, wallH, wallT, 0, { q: 0 }), 0, wallH * 0.5, ld * 0.5 - wallT * 0.5),
      ];
      return mergeGeos(THREE, parts);
    }

    // Smooth curved U-section profile extruded along E-W (lw) with soft beveled organic bread edges!
    const shape = new THREE.Shape();
    const hd = ld * 0.5;
    const hIn = hd - wallT;
    shape.moveTo(-hd + 0.04, 0.0);
    shape.lineTo(hd - 0.04, 0.0);
    shape.quadraticCurveTo(hd, 0.0, hd, 0.055);
    shape.lineTo(hd, wallH - 0.025);
    shape.quadraticCurveTo(hd, wallH, hd - wallT * 0.5, wallH);
    shape.quadraticCurveTo(hIn, wallH, hIn, wallH - 0.025);
    shape.lineTo(hIn, baseH + 0.032);
    shape.quadraticCurveTo(hIn, baseH, hIn - 0.04, baseH);
    shape.lineTo(-hIn + 0.04, baseH);
    shape.quadraticCurveTo(-hIn, baseH, -hIn, baseH + 0.032);
    shape.lineTo(-hIn, wallH - 0.025);
    shape.quadraticCurveTo(-hIn, wallH, -(hd - wallT * 0.5), wallH);
    shape.quadraticCurveTo(-hd, wallH, -hd, wallH - 0.025);
    shape.lineTo(-hd, 0.055);
    shape.quadraticCurveTo(-hd, 0.0, -hd + 0.04, 0.0);

    const ext = new THREE.ExtrudeGeometry(shape, {
      depth: lw - 0.036,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: q === 2 ? 2 : 1,
      curveSegments: q === 2 ? 6 : 3,
    });
    // Extrude runs along +Z; rotate so U-channel faces N-S (Z) and loaf width runs E-W (X)
    ext.translate(0, 0, -(lw - 0.036) * 0.5);
    ext.rotateY(PI * 0.5);
    const uv = ext.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 0.9);
    const out = prepGeo(
      THREE,
      ext,
      [1, 1, 1],
      (x, y, z, nx, ny) => {
        // Warm golden toasted crust on outer rims & upper crests, slightly lighter baked crumb inside
        const toast = y > 0.13 ? 0.9 : 1.03;
        const top = ny > 0.3 ? 1.04 : 0.92;
        return toast * top;
      },
      0.004,
      18
    );
    ext.dispose();
    return out;
  }

  const loafGeo = buildLoafGeo();
  const loafHandles = [];
  for (let st = 0; st < 2; st++) {
    const sx = stackXs[st];
    for (let i = 0; i < 6; i++) {
      counts.loaves++;
      const h = new THREE.Object3D();
      h.name = `loaf-${counts.loaves}`;
      h.position.set(sx, loafBaseY + i * loafStepY, 0);
      group.add(h);
      loafHandles.push(h);
    }
  }
  const loavesInst = makeSyncedInstanced(THREE, loafGeo, pal.bread, loafHandles, 'shulchan-loaves');
  group.add(loavesInst);

  group.userData.counts = counts;
  group.userData.loaves = loafHandles;
  if (!options._palette) group.userData.palette = pal;
  return group;
}

function goldenMizbeach(THREE, mats, options = {}) {
  const q = normQuality(options);
  const pal = options._palette || makePalette(THREE, mats, q);
  const group = new THREE.Group();
  group.name = 'goldenMizbeach';

  const hAmp = q === 0 ? 0 : 0.0018;
  const goldParts = [];

  // Stepped molded base plinth (y = 0..0.14)
  goldParts.push(
    xform(
      makeBeveledBox(THREE, 1.14, 0.08, 1.14, 0.018, {
        q,
        hammer: hAmp,
        shadeFn: (x, y) => 0.82 + (y + 0.04) * 2.4,
      }),
      0,
      0.04,
      0
    )
  );
  goldParts.push(xform(makeBeveledBox(THREE, 1.06, 0.07, 1.06, 0.016, { q, hammer: hAmp }), 0, 0.11, 0));

  // Main 1.0 × 1.0 gold-clad altar body (y = 0.14 .. 1.72)
  const bodyH = 1.58;
  goldParts.push(
    xform(
      makeBeveledBox(THREE, 0.98, bodyH, 0.98, 0.018, {
        q,
        hammer: hAmp,
        shadeFn: (x, y) => 0.88 + (y / bodyH + 0.5) * 0.16,
      }),
      0,
      0.14 + bodyH * 0.5,
      0
    )
  );

  // Clean architectural recessed geometric panel frames on ALL 4 sides (translate BEFORE rotateY!)
  const panelT = 0.03;
  for (let side = 0; side < 4; side++) {
    const ry = side * PI * 0.5;
    if (q >= 1) {
      for (const [py, ph] of [
        [0.54, 0.54],
        [1.26, 0.54],
      ]) {
        const pw = 0.72;
        const bar = 0.052;
        goldParts.push(placeOrbitY(makeBeveledBox(THREE, pw, bar, panelT, 0.008, { q, hammer: hAmp * 0.6 }), 0, py + ph * 0.5, 0.492, ry));
        goldParts.push(placeOrbitY(makeBeveledBox(THREE, pw, bar, panelT, 0.008, { q, hammer: hAmp * 0.6 }), 0, py - ph * 0.5, 0.492, ry));
        goldParts.push(placeOrbitY(makeBeveledBox(THREE, bar, ph, panelT, 0.008, { q, hammer: hAmp * 0.6 }), -pw * 0.5 + bar * 0.5, py, 0.492, ry));
        goldParts.push(placeOrbitY(makeBeveledBox(THREE, bar, ph, panelT, 0.008, { q, hammer: hAmp * 0.6 }), pw * 0.5 - bar * 0.5, py, 0.492, ry));
      }
    }
    // Mid-height horizontal waist molding band seated cleanly flush on all 4 sides
    goldParts.push(
      placeOrbitY(makeBeveledBox(THREE, 1.03, 0.05, 0.044, 0.012, { q, hammer: hAmp, tint: [1.05, 1.02, 0.98] }), 0, 0.9, 0.492, ry)
    );
  }

  // Golden crown / rim (zer) encircling the top edge (y = 1.68 .. 1.82)
  goldParts.push(
    xform(makeBeveledBox(THREE, 1.12, 0.075, 1.12, 0.02, { q, hammer: hAmp, tint: [1.06, 1.03, 0.98] }), 0, 1.72, 0)
  );
  // Raised perimeter crown lip properly orbited on all 4 sides (zero protruding bars!)
  for (let side = 0; side < 4; side++) {
    const lip = makeBeveledBox(THREE, 1.08, 0.068, 0.048, 0.012, { q, hammer: hAmp, tint: [1.07, 1.04, 0.99] });
    goldParts.push(placeOrbitY(lip, 0, 1.785, 0.515, side * PI * 0.5));
  }

  // Two gold carrying rings on opposite sides (east & west) beneath the rim
  for (const sx of [-1, 1]) {
    const ring = prepGeo(THREE, new THREE.TorusGeometry(0.072, 0.016, q === 2 ? 7 : 4, q === 2 ? 14 : 6), [1.04, 1.02, 0.98], null, hAmp * 0.4);
    goldParts.push(xform(ring, sx * 0.555, 1.6, 0, 0, PI * 0.5, 0));
  }

  // Four corner horns (karnos) rising to exact y = 2.00 amos
  const hornBase = 1.75;
  const hornH = 0.25;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      goldParts.push(
        xform(
          makeBeveledBox(THREE, 0.165, hornH, 0.165, 0.022, {
            q,
            hammer: hAmp,
            tint: [1.05, 1.03, 0.98],
            shadeFn: (x, y) => 0.92 + (y / hornH + 0.5) * 0.14,
          }),
          sx * 0.43,
          hornBase + hornH * 0.5,
          sz * 0.43
        )
      );
    }
  }

  const goldMesh = new THREE.Mesh(mergeGeos(THREE, goldParts), pal.gold);
  goldMesh.name = 'goldenMizbeach-body';
  goldMesh.castShadow = true;
  goldMesh.receiveShadow = true;
  group.add(goldMesh);

  // Recessed matte dark incense-ash bed on the top hearth (deep natural warm charcoal, non-glowing)
  const ash = makeBeveledBox(THREE, 0.74, 0.022, 0.74, 0.006, {
    q,
    tint: [0.09, 0.08, 0.072],
    hammer: q === 0 ? 0 : 0.005,
    hammerFreq: 18,
  });
  const ashMesh = new THREE.Mesh(xform(ash, 0, 1.752, 0), pal.matte);
  ashMesh.name = 'goldenMizbeach-hearth';
  ashMesh.receiveShadow = true;
  group.add(ashMesh);

  if (!options._palette) group.userData.palette = pal;
  return group;
}

let palette = null, made = null;
// Puts them where the plan has a plain one. `plain` are the builder's own pieces, marked by what they belong to.
export function vessels(w, quality) {
  const { THREE, plan, scene } = w, of = k => plan.extras.filter(e => e.k === k); if (made) { made.traverse(o => o.geometry?.dispose()); made.removeFromParent(); made = null; }
  if (!of('shulchan').length && !of('goldaltar').length) return;
  const g = new THREE.Group(), kinds = { shulchan, goldaltar: goldenMizbeach }, options = { quality, _palette: palette ||= makePalette(THREE, w.mats, quality) };
  for (const k in kinds) { const all = of(k), one = all.length && kinds[k](THREE, w.mats, options); all.forEach((e, i) => { const v = i ? copy(one) : one; v.position.set(e.x, e.y, e.z); g.add(v); }); }
  scene.traverse(o => { if (o.userData.vessel in kinds) o.visible = false; }); scene.add(made = g);
}
// The other tables of the Bayis Rishon share the shapes of the first.
const copy = v => { const q = v.clone(); q.traverse(o => { if (o.isInstancedMesh) o.onBeforeRender = () => {}; }); return q; };
