// The linen hangings around the courtyard of the Mishkan, held at every pillar and moving a little in the wind (Shemos 27:9-18). By day the sun shines through them.
// They take the place of the still ones that src/packs/mishkan draws.
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

// Natural unbleached woven white linen texture + normal map (tileable)
function buildLinenTextures(THREE, size, seed = 73) {
  const rng = makeRng(seed);
  const diffCanvas = document.createElement('canvas');
  const normCanvas = document.createElement('canvas');
  diffCanvas.width = diffCanvas.height = size;
  normCanvas.width = normCanvas.height = size;

  const dCtx = diffCanvas.getContext('2d');
  const nCtx = normCanvas.getContext('2d');
  const dImg = dCtx.createImageData(size, size);
  const nImg = nCtx.createImageData(size, size);
  const dData = dImg.data;
  const nData = nImg.data;

  const step = Math.max(2, Math.round(size / 256));
  const threads = Math.ceil(size / step);
  const warpTone = new Float32Array(threads);
  const weftTone = new Float32Array(threads);
  const warpThick = new Float32Array(threads);
  const weftThick = new Float32Array(threads);
  for (let i = 0; i < threads; i++) {
    // Natural raw linen slubs: subtle warm cream/oatmeal variations
    warpTone[i] = 0.94 + rng() * 0.11;
    weftTone[i] = 0.93 + rng() * 0.12;
    warpThick[i] = 0.8 + rng() * 0.4;
    weftThick[i] = 0.8 + rng() * 0.4;
  }

  const hBuf = new Float32Array(size * size);
  const inv = 1 / size;

  for (let y = 0; y < size; y++) {
    const v = y * inv;
    const wi = Math.floor(y / step) % threads;
    const fy = (y % step) / step;
    const wArc = Math.sin(fy * Math.PI);
    for (let x = 0; x < size; x++) {
      const u = x * inv;
      const ui = Math.floor(x / step) % threads;
      const fx = (x % step) / step;
      const uArc = Math.sin(fx * Math.PI);

      // Plain tabby weave (1/1) for crisp twisted white linen (shesh)
      const over = ((ui + wi) & 1) === 0;
      const yarnH = over
        ? (0.55 + 0.45 * uArc * warpThick[ui]) * (0.88 + 0.12 * wArc)
        : (0.45 + 0.42 * wArc * weftThick[wi]) * (0.88 + 0.12 * uArc);

      // Subtle broad linen tone wave (bleached ivory to warm cream)
      const broad = 1.0 + 0.03 * Math.sin(u * Math.PI * 2 + Math.cos(v * Math.PI * 2))
        + 0.02 * Math.cos(v * Math.PI * 4 - u * Math.PI * 2);

      // Faint stitched vertical panel seam near u = 0 / 1 (repeats every bay)
      const seam = Math.exp(-Math.pow(Math.min(u, 1 - u) * 32, 2));
      const shade = (over ? warpTone[ui] : weftTone[wi]) * broad * (0.86 + 0.18 * yarnH) * (1 - 0.08 * seam);

      const idx = (y * size + x) * 4;
      dData[idx]     = clamp(Math.round(244 * shade), 0, 255);
      dData[idx + 1] = clamp(Math.round(237 * shade), 0, 255);
      dData[idx + 2] = clamp(Math.round(221 * shade), 0, 255);
      dData[idx + 3] = 255;

      hBuf[y * size + x] = yarnH + seam * 0.35;
    }
  }

  const strength = 2.0;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * strength;
      const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * strength;
      const dz = 1.0;
      const il = 1 / Math.hypot(dx, dy, dz);
      const idx = (y * size + x) * 4;
      nData[idx]     = Math.round((-dx * il * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round(( dy * il * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round(( dz * il * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;
    }
  }

  dCtx.putImageData(dImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const mk = (c, isColor) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  return {
    map: mk(diffCanvas, true),
    normalMap: mk(normCanvas, false),
  };
}

// Builds ONE merged geometry for all 5 courtyard linen walls (1 draw call total!),
// with per-vertex bay coordinates (aBay: bayU 0..1 between pillars, bayV 0..1 bottom..top, wallPhase)
// and outward normal (aOutDir) so the vertex shader billows every 5-amah bay cleanly between its pillars.
function buildCourtyardGeometry(THREE, m, quality) {
  const { X0, X1, Z0, Z1, MID, hang, gate } = m;
  const o = 0.34;
  const top = hang - 0.08;
  const g0 = MID - gate / 2;
  const g1 = MID + gate / 2;

  // The 5 runs of courtyard linen hangings, matching mishkan/decorate.js exactly:
  // [ax, az, bx, bz, outX, outZ, phaseBase]
  const runs = [
    [X0 - o, Z0 - o, X1 + o, Z0 - o,  0, -1, 0.0], // North wall (20 bays)
    [X0 - o, Z1 + o, X1 + o, Z1 + o,  0,  1, 1.7], // South wall (20 bays)
    [X0 - o, Z0 - o, X0 - o, Z1 + o, -1,  0, 3.1], // West wall (10 bays)
    [X1 + o, Z0 - o, X1 + o, g0,      1,  0, 4.4], // East-North wall (3 bays)
    [X1 + o, g1,     X1 + o, Z1 + o,  1,  0, 5.2], // East-South wall (3 bays)
  ];

  const subX = quality >= 2 ? 6 : quality === 1 ? 4 : 2;
  const subY = quality >= 2 ? 10 : quality === 1 ? 6 : 4;

  const pos = [];
  const nor = [];
  const uv = [];
  const bayAttr = []; // vec3(bayU, bayV, bayIndexPhase)
  const outAttr = []; // vec3(outX, 0, outZ)
  const indices = [];

  let baseVert = 0;

  for (let r = 0; r < runs.length; r++) {
    const [ax, az, bx, bz, ox, oz, pBase] = runs[r];
    const len = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / len;
    const dz = (bz - az) / len;
    const bays = Math.max(1, Math.round(len / 5));
    const nx = bays * subX;
    const ny = subY;

    for (let j = 0; j <= ny; j++) {
      const fv = j / ny;
      const y = fv * top;
      for (let i = 0; i <= nx; i++) {
        const fu = i / nx;
        const along = fu * len;
        const x = ax + dx * along;
        const z = az + dz * along;

        const bayPos = fu * bays;
        const bayIdx = Math.min(bays - 1, Math.floor(bayPos));
        const bayU = bayPos - Math.floor(bayPos);
        // Handle exact end vertex of run -> bayU = 1
        const bu = (i === nx) ? 1.0 : bayU;

        // Static gentle vertical drape folds baked subtly into base shape (deepest near middle/bottom)
        const pinU = Math.sin(bu * Math.PI);
        const fold = Math.sin(bu * Math.PI * 4.0 + pBase + bayIdx * 0.9) * 0.065 * pinU * (1.1 - 0.55 * fv);

        pos.push(x + ox * fold, y, z + oz * fold);
        nor.push(ox, 0, oz);
        // 1 UV tile = 5 amos (1 bay width) so seams line up cleanly at pillars!
        uv.push(bayPos, y / 5.0);
        bayAttr.push(bu, fv, pBase + bayIdx * 0.73);
        outAttr.push(ox, 0, oz);
      }
    }

    const rowStride = nx + 1;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = baseVert + j * rowStride + i;
        const b = a + 1;
        const c = a + rowStride;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }
    baseVert += (nx + 1) * (ny + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aBay', new THREE.Float32BufferAttribute(bayAttr, 3));
  geo.setAttribute('aOut', new THREE.Float32BufferAttribute(outAttr, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3((X0 + X1) * 0.5, top * 0.5, MID), 80);
  return geo;
}

function buildHangingMaterial(THREE, quality, tex) {
  const uniforms = {
    uTime: { value: 0 },
    uWind: { value: 0.75 },
    uWindDir: { value: new THREE.Vector2(0.75, 0.66) },
    uDayK: { value: 1.0 },
    uSunColor: { value: new THREE.Color('#ffeed0') },
    uSunDir: { value: new THREE.Vector3(0.7, 0.6, 0.4).normalize() },
    uSunPower: { value: 3.2 },
  };

  const mat = new THREE.MeshStandardMaterial({
    map: tex.map,
    normalMap: tex.normalMap,
    normalScale: new THREE.Vector2(quality >= 1 ? 0.85 : 0.45, quality >= 1 ? 0.85 : 0.45),
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide,
    shadowSide: THREE.DoubleSide,
  });

  mat.userData.hangUniforms = uniforms;
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec3 aBay;
        attribute vec3 aOut;
        uniform float uTime;
        uniform float uWind;
        uniform vec2 uWindDir;
        varying vec3 vBay;
        varying vec3 vOutW;
        varying float vBillow;
        varying float vDust;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        // Compute billow slope to tilt vertex normals so curved linen catches warm sunlight realistically
        float buN = aBay.x;
        float bvN = aBay.y;
        float phN = aBay.z;
        float pinUN = pow(sin(buN * 3.14159265), 0.85);
        float pinVN = pow(sin(bvN * 3.14159265), 0.62) * (0.65 + 0.35 * (1.0 - bvN));
        float wProjN = dot(aOut.xz, uWindDir);
        float gustN = 0.52 + 0.48 * sin(uTime * 1.15 + phN * 0.85) + 0.24 * sin(uTime * 2.3 + phN * 1.9);
        float ampN = uWind * (0.44 + 0.34 * abs(wProjN)) * gustN;
        float pushSignN = wProjN >= -0.05 ? 1.0 : -1.0;
        // Analytical horizontal derivative of sin(pi*bu) -> pi*cos(pi*bu)
        float dBillowDu = ampN * pushSignN * pinVN * 3.14159 * cos(buN * 3.14159265) * 0.42;
        float dBillowDv = ampN * pushSignN * pinUN * 3.14159 * cos(bvN * 3.14159265) * 0.16;
        vec3 tangU = vec3(-aOut.z, 0.0, aOut.x);
        objectNormal = normalize(objectNormal - tangU * dBillowDu - vec3(0.0, 1.0, 0.0) * dBillowDv);`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBay = aBay;
        vOutW = normalize(mat3(modelMatrix) * aOut);
        float bu = aBay.x;
        float bv = aBay.y;
        float ph = aBay.z;
        // Pinned firmly at every pillar (bu=0,1) and top rod (bv=1), pegged with tiny slack at bottom (bv=0)
        float pinU = pow(sin(bu * 3.14159265), 0.85);
        float pinV = pow(sin(bv * 3.14159265), 0.62) * (0.65 + 0.35 * (1.0 - bv));
        float wProj = dot(aOut.xz, uWindDir);
        float pushSign = wProj >= -0.05 ? 1.0 : -1.0;
        float gust = 0.52 + 0.48 * sin(uTime * 1.15 + ph * 0.85) + 0.24 * sin(uTime * 2.3 + ph * 1.9);
        float ripple = sin(bu * 9.4247 - uTime * 2.6 + ph) * 0.085 * uWind * pinU * pinV;
        float billow = (uWind * (0.44 + 0.34 * abs(wProj)) * gust * pushSign * pinU * pinV) + ripple;
        transformed += aOut * billow;
        // Subtle natural catenary sag at the top edge between pillars
        transformed.y -= 0.12 * pinU * pow(bv, 2.0);
        vBillow = billow;
        vDust = 1.0 - smoothstep(0.0, 0.14, bv);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uDayK;
        uniform float uSunPower;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        varying vec3 vBay;
        varying vec3 vOutW;
        varying float vBillow;
        varying float vDust;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Subtle warm Sinai desert sand dust near the pegged bottom hem and soft pillar/seam shading
        float pillarEdge = exp(-pow(min(vBay.x, 1.0 - vBay.x) * 14.0, 2.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.72, 0.54), vDust * 0.26);
        diffuseColor.rgb *= 1.0 - pillarEdge * 0.14;
        // Gentle billowing light/shade modulation across curved cloth
        diffuseColor.rgb *= 1.0 + clamp(vBillow, -0.6, 0.6) * 0.09;`
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
        // Natural sunlit linen translucency (backlit subsurface scatter — warm golden-ivory daylight, off at night!)
        if (uDayK > 0.01) {
          vec3 vDir = normalize(vViewPosition);
          vec3 faceN = normalize(vOutW) * (gl_FrontFacing ? 1.0 : -1.0);
          // How strongly the sun shines onto the BACK side of this hanging relative to the viewer
          float backSun = max(0.0, dot(-faceN, uSunDir));
          // Forward scatter lobe when looking toward the sun through the woven white linen
          vec3 viewWorld = normalize((vec4(vDir, 0.0) * viewMatrix).xyz);
          float fwdScatter = pow(max(0.0, dot(-viewWorld, uSunDir)), 2.0);
          // Thicker linen at seams/pillars and dusty bottom hem transmits less light (shows pillar shadows naturally!)
          float edgeThick = exp(-pow(min(vBay.x, 1.0 - vBay.x) * 10.5, 2.0));
          float hemThick = exp(-pow(min(vBay.y, 1.0 - vBay.y) * 14.0, 2.0));
          float transmitMask = (1.0 - 0.58 * edgeThick) * (1.0 - 0.28 * hemThick) * (1.0 - 0.22 * vDust);
          // Warm golden-ivory sunlight transmitted through raw linen (scaled to scene sun power, never HDR-clipped)
          vec3 sssTint = vec3(1.0, 0.94, 0.82) * uSunColor;
          float sssStrength = (backSun * 0.36 + backSun * fwdScatter * 0.30) * transmitMask * uDayK * uSunPower;
          reflectedLight.directDiffuse += diffuseColor.rgb * sssTint * min(sssStrength, 1.45);
        }`
      );
  };
  mat.customProgramCacheKey = () => `hangings-q${quality}`;
  return mat;
}

export function hangings(w, quality) {
  const { THREE, scene, plan, mats } = w; if (!plan.measures?.hang || !mats['mishkan-linen']) return null;
  // The still ones are the flat linen pieces that stand on the edge of the courtyard.
  const still = []; scene.traverse(o => { if (o.userData.hanging) still.push(o); }); if (!still.length) return null;
  const tex = buildLinenTextures(THREE, quality > 1 ? 512 : 256), mat = buildHangingMaterial(THREE, quality, tex), geo = buildCourtyardGeometry(THREE, plan.measures, quality), mesh = new THREE.Mesh(geo, mat), u = mat.userData.hangUniforms;
  mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); for (const o of still) o.visible = false;
  const sun = scene.children.find(o => o.isDirectionalLight);
  return {
    tick(dt) {
      const day = clamp(Math.sin(clamp(w.hour / 12, 0, 1) * Math.PI) * 2.2, 0, 1); u.uTime.value += Math.min(.1, dt); u.uWind.value = clamp(.45 + .4 * Math.sin(w.hour * .55 + .3), .2, 1.1); u.uDayK.value = day;
      if (sun) { u.uSunDir.value.copy(sun.position).sub(sun.target.position).normalize(); u.uSunColor.value.copy(sun.color); u.uSunPower.value = day ? Math.min(3.6, sun.intensity * .85) : 0; }
    },
    remove() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); tex.map.dispose(); tex.normalMap.dispose(); },
  };
}
