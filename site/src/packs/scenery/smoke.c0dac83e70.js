// Altar smoke column module (Round 2): ONE straight, calm, vertical volumetric smoke pillar
// rising to great height above the Mizbeach (Avos 5:5 — wind never bends or scatters it).
// Round 2 upgrades: stronger directional sun-lit vs shaded flank contrast, silky vertical
// convective turbulence (zero cotton-ball beading), natural dim moonlit night upper column
// with warm firelit lower billows, smoother high-altitude thinning, and neutral daylight tint.

export function install(w, options = {}) {
  const { THREE, scene } = w;
  const qRaw = options?.quality;
  const quality = qRaw == null ? 2 : Math.max(0, Math.min(2, Number(qRaw) | 0));

  const spot = w.plan?.spots?.altarFire || { x: -38, y: 24.833, z: 76.5 };

  // Hide built-in sprite smoke while installed; restore on remove()
  const hiddenSprites = [];
  scene.traverse(obj => {
    if (
      obj.isSprite &&
      obj.renderOrder === 2 &&
      Math.abs(obj.position.x - spot.x) < 18 &&
      Math.abs(obj.position.z - spot.z) < 18 &&
      obj.visible
    ) {
      hiddenSprites.push(obj);
      obj.visible = false;
    }
  });

  let skyUniforms = null;
  for (const child of scene.children) {
    if (child.material?.uniforms?.sunD && child.material?.uniforms?.day) {
      skyUniforms = child.material.uniforms;
      break;
    }
  }

  const root = new THREE.Group();
  root.name = 'a3-altar-smoke';
  scene.add(root);

  const geometries = [];
  const materials = [];
  const trackGeo = g => { geometries.push(g); return g; };
  const trackMat = m => { materials.push(m); return m; };

  // Strictly vertical column bounds from flame crown up ~200 amos high
  const baseY = spot.y + 4.2;
  const colHeight = 198.0;
  const boundRadiusBottom = 5.6;
  const boundRadiusTop = 12.2;

  const radSegs = quality === 2 ? 28 : quality === 1 ? 20 : 14;
  const colGeo = trackGeo(
    new THREE.CylinderGeometry(boundRadiusTop, boundRadiusBottom, colHeight, radSegs, 1, false)
  );
  colGeo.translate(0, colHeight * 0.5, 0);

  const marchSteps = quality === 2 ? 24 : quality === 1 ? 15 : 9;

  const colUniforms = {
    uTime: { value: 0 },
    uCenter: { value: new THREE.Vector3(spot.x, baseY, spot.z) },
    uHeight: { value: colHeight },
    uRadBottom: { value: boundRadiusBottom },
    uRadTop: { value: boundRadiusTop },
    uSunDir: { value: new THREE.Vector3(0.7, 0.6, 0.37).normalize() },
    uSunColor: { value: new THREE.Color('#fff5e4') },
    uShadowColor: { value: new THREE.Color('#5a6b80') },
    uFireGlow: { value: new THREE.Color('#ffb070') },
    uDay: { value: 1.0 },
    uDusk: { value: 0.0 },
    uDark: { value: 0.0 },
    uDensityScale: { value: 1.0 },
  };

  const colMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      premultipliedAlpha: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      side: THREE.BackSide,
      uniforms: colUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        #define MARCH_STEPS ${marchSteps}

        uniform float uTime;
        uniform vec3 uCenter;
        uniform float uHeight;
        uniform float uRadBottom;
        uniform float uRadTop;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uShadowColor;
        uniform vec3 uFireGlow;
        uniform float uDay;
        uniform float uDusk;
        uniform float uDark;
        uniform float uDensityScale;

        varying vec3 vWorldPos;

        float hash31(vec3 p) {
          p = fract(p * vec3(0.1031, 0.1030, 0.0973));
          p += dot(p, p.yxz + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        float noise3(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float n000 = hash31(i);
          float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
          float nx00 = mix(n000, n100, f.x);
          float nx10 = mix(n010, n110, f.x);
          float nx01 = mix(n001, n101, f.x);
          float nx11 = mix(n011, n111, f.x);
          float nxy0 = mix(nx00, nx10, f.y);
          float nxy1 = mix(nx01, nx11, f.y);
          return mix(nxy0, nxy1, f.z);
        }

        float fbm3(vec3 p) {
          float s = 0.0;
          float a = 0.55;
          for (int i = 0; i < 3; i++) {
            s += a * noise3(p);
            p = p * 2.02 + vec3(13.1, 7.7, 19.3);
            a *= 0.47;
          }
          return s;
        }

        // Strict upright calm column (zero horizontal wind bend or drift — Avos 5:5).
        // Silky vertically-sheared internal convection avoids round cotton-ball beading.
        float smokeDensity(vec3 q) {
          float h = q.y / uHeight;
          if (h <= 0.0 || h >= 1.0) return 0.0;

          float r = length(q.xz);

          // Graceful palm-trunk pillar: slight thermal neck near base, gently broadens aloft
          float neck = 1.0 - 0.12 * exp(-pow((h - 0.05) / 0.045, 2.0));
          float colR = mix(2.85, 8.2, pow(h, 0.72)) * neck;
          float rNorm = r / max(0.2, colR);
          if (rNorm > 1.28) return 0.0;

          // Internal slow toroidal rolling & rising convection (core rises faster than skin)
          float riseSpeed = 5.6;
          float coreLift = mix(1.22, 0.76, clamp(rNorm, 0.0, 1.0));
          float swirlAng = uTime * 0.14 - q.y * 0.016;
          float cs = cos(swirlAng);
          float sn = sin(swirlAng);
          vec2 rotXZ = vec2(q.x * cs - q.z * sn, q.x * sn + q.z * cs);

          // Silky vertically-sheared internal plumes (smooth outer pillar silhouette, zero cotton-ball beading!)
          vec3 sampleP = vec3(rotXZ.x * 0.21, (q.y - uTime * riseSpeed * coreLift) * 0.058, rotXZ.y * 0.21);
          float billow = fbm3(sampleP);
          vec3 curlP = vec3(rotXZ.x * 0.44 + (billow - 0.5) * 1.15, (q.y - uTime * riseSpeed * 1.12) * 0.145, rotXZ.y * 0.44);
          float detail = noise3(curlP);

          // Tight calm edge keeps the upright silhouette serene and continuous while churning internally
          float perturbedR = rNorm + (billow - 0.5) * 0.19 + (detail - 0.5) * 0.10;
          float radialMask = 1.0 - smoothstep(0.24, 1.02, perturbedR);

          // Organic turbulent transition out of flame tips at base, gossamer thinning aloft
          float baseFade = smoothstep(0.0, 0.055 + billow * 0.032, h);
          float highThin = smoothstep(1.0, 0.16, h);
          float topSoft = pow(highThin, 1.65);

          float d = radialMask * (0.44 + 0.72 * billow + 0.30 * detail) * baseFade * topSoft;
          return max(0.0, d * uDensityScale);
        }

        vec2 intersectColumn(vec3 ro, vec3 rd) {
          float tMin = 0.0;
          float tMax = 1e6;

          if (abs(rd.y) < 1e-6) {
            if (ro.y < 0.0 || ro.y > uHeight) return vec2(1.0, 0.0);
          } else {
            float ty0 = (0.0 - ro.y) / rd.y;
            float ty1 = (uHeight - ro.y) / rd.y;
            tMin = max(tMin, min(ty0, ty1));
            tMax = min(tMax, max(ty0, ty1));
          }

          float R = uRadTop;
          float a = dot(rd.xz, rd.xz);
          float b = dot(ro.xz, rd.xz);
          float c = dot(ro.xz, ro.xz) - R * R;
          if (a < 1e-7) {
            if (c > 0.0) return vec2(1.0, 0.0);
          } else {
            float disc = b * b - a * c;
            if (disc < 0.0) return vec2(1.0, 0.0);
            float sq = sqrt(disc);
            tMin = max(tMin, (-b - sq) / a);
            tMax = min(tMax, (-b + sq) / a);
          }
          return vec2(max(0.0, tMin), tMax);
        }

        void main() {
          vec3 ro = cameraPosition - uCenter;
          vec3 exitP = vWorldPos - uCenter;
          vec3 rayVec = exitP - ro;
          float distToBack = length(rayVec);
          vec3 rd = rayVec / max(1e-5, distToBack);

          vec2 hit = intersectColumn(ro, rd);
          float t0 = hit.x;
          float t1 = min(hit.y, distToBack);
          if (t1 <= t0 + 0.001) discard;

          float span = t1 - t0;
          float dt = span / float(MARCH_STEPS);
          float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));

          // Forward Henyey-Greenstein scattering for subtle golden rim at sunrise/sunset
          float cosTheta = dot(rd, uSunDir);
          float g = 0.45;
          float hg = (1.0 - g * g) / (4.0 * 3.14159 * pow(max(0.14, 1.0 + g * g - 2.0 * g * cosTheta), 1.5));
          float forwardScatter = clamp(hg * 2.1, 0.0, 1.5);

          vec3 accum = vec3(0.0);
          float trans = 1.0;

          for (int i = 0; i < MARCH_STEPS; i++) {
            float t = t0 + (float(i) + dither) * dt;
            vec3 q = ro + rd * t;
            float d = smokeDensity(q);
            if (d > 0.003) {
              float h = clamp(q.y / uHeight, 0.0, 1.0);

              // Volumetric self-shadowing along sun vector + clear sunlit-flank vs shadowed-flank modeling
              float sunStep = mix(1.9, 3.6, h);
              float dSun = smokeDensity(q + uSunDir * sunStep);
              float selfLit = exp(-dSun * 2.65);

              vec3 approxN = normalize(vec3(q.x, 0.25, q.z) + 1e-4);
              float sideDot = smoothstep(-0.35, 0.72, dot(approxN, uSunDir));
              float litFactor = clamp(selfLit * (0.22 + 0.78 * sideDot), 0.0, 1.0);

              // Neutral natural wood-smoke albedo (charcoal-tinted low near fire, clean silver-grey aloft)
              float soot = exp(-h * 10.5);
              vec3 smokeAlbedo = mix(vec3(0.88, 0.89, 0.90), vec3(0.46, 0.45, 0.44), soot * 0.55);

              // Strong crisp directional sun side vs cool shadowed side
              vec3 direct = uSunColor * (litFactor * 1.05 + forwardScatter * selfLit * (0.14 + 0.34 * uDusk));
              vec3 ambient = uShadowColor * mix(0.88, 0.36, litFactor);
              vec3 litCol = (ambient + direct) * smokeAlbedo;

              // Warm firelight under-glow illuminating the lower ~38 amos of the rising smoke
              float fireReach = exp(-h * 22.0) * (1.0 - smoothstep(0.0, 6.0, length(q.xz)));
              float fireFlicker = 0.92 + 0.08 * sin(uTime * 7.3 + q.y * 0.35);
              litCol += uFireGlow * fireReach * fireFlicker * mix(0.12, 0.30, uDark);

              // Whisper-faint moonlit upper column at night (never chalky bright against the starry sky!)
              float nightThin = mix(1.0, mix(0.86, 0.34, smoothstep(0.10, 0.52, h)), uDark);
              float sigma = d * mix(0.22, 0.08, h) * nightThin;
              float stepAlpha = 1.0 - exp(-sigma * dt);

              accum += trans * litCol * stepAlpha;
              trans *= (1.0 - stepAlpha);
              if (trans < 0.025) break;
            }
          }

          float alpha = 1.0 - trans;
          if (alpha < 0.005) discard;

          float camDist = length(ro);
          float distAtten = mix(1.0, 0.88, smoothstep(160.0, 480.0, camDist));
          accum *= distAtten;
          alpha *= distAtten;

          gl_FragColor = vec4(accum, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const colMesh = new THREE.Mesh(colGeo, colMat);
  colMesh.position.set(spot.x, baseY, spot.z);
  colMesh.frustumCulled = false;
  colMesh.renderOrder = 3;
  root.add(colMesh);

  // ---------------------------------------------------------------------------
  // 2. SOFT BASE SMOKE WISPS BRIDGING FLAMES INTO COLUMN (q2 & q1 only, 1 draw call)
  // ---------------------------------------------------------------------------
  let baseWispMesh = null;
  let baseWispUniforms = null;
  if (quality >= 1) {
    let seed = 9143;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const wispCount = quality === 2 ? 14 : 9;
    const plane = new THREE.PlaneGeometry(2, 2);
    const wGeo = trackGeo(new THREE.InstancedBufferGeometry());
    wGeo.index = plane.index;
    wGeo.setAttribute('position', plane.attributes.position);
    wGeo.setAttribute('uv', plane.attributes.uv);
    plane.dispose();

    const wAttr = new Float32Array(wispCount * 4);
    for (let i = 0; i < wispCount; i++) {
      wAttr[i * 4] = i / wispCount + rnd() * 0.04;
      wAttr[i * 4 + 1] = 0.35 + rnd() * 1.45;
      wAttr[i * 4 + 2] = i * 2.39996 + rnd() * 0.5;
      wAttr[i * 4 + 3] = 2.2 + rnd() * 1.25;
    }
    wGeo.setAttribute('aWisp', new THREE.InstancedBufferAttribute(wAttr, 4));
    wGeo.instanceCount = wispCount;

    baseWispUniforms = {
      uTime: { value: 0 },
      uBase: { value: new THREE.Vector3(spot.x, spot.y + 4.4, spot.z) },
      uSunDir: colUniforms.uSunDir,
      uSunColor: colUniforms.uSunColor,
      uShadowColor: colUniforms.uShadowColor,
      uFireGlow: colUniforms.uFireGlow,
      uDark: colUniforms.uDark,
    };

    const wMat = trackMat(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: baseWispUniforms,
        vertexShader: /* glsl */ `
          attribute vec4 aWisp;
          uniform float uTime;
          uniform vec3 uBase;
          varying vec2 vUv;
          varying float vPhase;
          varying float vAngle;
          varying vec3 vOffsetXZ;
          void main() {
            vUv = uv;
            float f = fract(aWisp.x + uTime * 0.16);
            vPhase = f;
            vAngle = aWisp.z;

            float r = aWisp.y * mix(1.05, 0.70, f);
            float a = aWisp.z + f * 0.95;
            vec3 center = uBase + vec3(cos(a) * r, f * 15.0, sin(a) * r);
            vOffsetXZ = vec3(cos(a), 0.0, sin(a));

            vec3 toCam = normalize(cameraPosition - center);
            vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toCam));
            vec3 up = cross(toCam, right);

            float rot = aWisp.z + f * 0.7;
            float c = cos(rot), s = sin(rot);
            vec2 rp = vec2(position.x * c - position.y * s, position.x * s + position.y * c);
            float sc = aWisp.w * mix(0.72, 1.4, f);

            vec3 wp = center + right * (rp.x * sc) + up * (rp.y * sc);
            gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uSunDir;
          uniform vec3 uSunColor;
          uniform vec3 uShadowColor;
          uniform vec3 uFireGlow;
          uniform float uDark;
          varying vec2 vUv;
          varying float vPhase;
          varying float vAngle;
          varying vec3 vOffsetXZ;

          float h2(vec2 p) {
            p = fract(p * vec2(127.1, 311.7));
            p += dot(p, p + 34.5);
            return fract(p.x * p.y);
          }
          float n2(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
          }
          float fbm(vec2 p) {
            return 0.55 * n2(p) + 0.30 * n2(p * 2.07 + 4.3) + 0.15 * n2(p * 4.13 + 8.9);
          }

          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            if (r > 0.98) discard;
            float billow = fbm(p * 1.85 + vec2(vAngle, -uTime * 0.45));
            float mask = smoothstep(0.96, 0.24, r + (billow - 0.5) * 0.42);
            float life = smoothstep(0.0, 0.28, vPhase) * smoothstep(1.0, 0.45, vPhase);
            float a = mask * life * (0.14 + 0.10 * billow);
            if (a < 0.004) discard;

            float side = dot(normalize(vOffsetXZ), normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + 1e-4)) * 0.5 + 0.5;
            vec3 col = mix(uShadowColor, uSunColor, side * 0.65) * 0.64;
            col += uFireGlow * (1.0 - vPhase) * mix(0.12, 0.30, uDark);

            gl_FragColor = vec4(col * a, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );

    baseWispMesh = new THREE.Mesh(wGeo, wMat);
    baseWispMesh.frustumCulled = false;
    baseWispMesh.renderOrder = 2;
    root.add(baseWispMesh);
  }

  const LAT = (31.78 * Math.PI) / 180;
  const sinLat = Math.sin(LAT);
  const cosLat = Math.cos(LAT);
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  // Carefully balanced directional sun-side vs shadow-side smoke palettes
  // Night colors set directly in linear RGB matching sky.js dark zenith (0.008, 0.015, 0.045)
  const sunNoon = new THREE.Color('#fff9ee');
  const sunDusk = new THREE.Color('#ffe0c4');
  const sunNight = new THREE.Color().setRGB(0.13, 0.14, 0.17);

  const shdNoon = new THREE.Color('#5a6a7d');
  const shdDusk = new THREE.Color('#473f56');
  const shdNight = new THREE.Color().setRGB(0.045, 0.05, 0.065);

  let elapsed = 0;
  let boostVal = 0;
  let removed = false;

  function updateAtmosphere() {
    let sx, sy, sz, day, dusk, dark;
    if (skyUniforms) {
      sx = skyUniforms.sunD.value.x;
      sy = skyUniforms.sunD.value.y;
      sz = skyUniforms.sunD.value.z;
      day = skyUniforms.day.value;
      dusk = skyUniforms.dusk.value;
      dark = skyUniforms.dark.value;
    } else {
      const hour = w.hour ?? 3;
      const h = (((hour + 6) % 24) + 24) % 24 - 6;
      const half = Math.PI * 0.5;
      const a =
        h >= 0 && h <= 12
          ? ((h - 6) / 6) * half
          : h < 0
          ? -half + (h / 6) * (Math.PI - half)
          : half + ((h - 12) / 6) * (Math.PI - half);
      sx = -Math.sin(a);
      sy = cosLat * Math.cos(a);
      sz = sinLat * Math.cos(a);
      day = smoothstep(-0.03, 0.24, sy);
      dusk = Math.exp(-Math.pow((sy - 0.015) / 0.13, 2)) * (1 - day * 0.45);
      dark = 1 - smoothstep(-0.26, -0.07, sy);
    }

    if (sy > -0.02) {
      colUniforms.uSunDir.value.set(sx, Math.max(sy, 0.06), sz).normalize();
    } else if (skyUniforms?.moonD) {
      colUniforms.uSunDir.value.copy(skyUniforms.moonD.value).normalize();
    } else {
      colUniforms.uSunDir.value.set(-sx, Math.max(-sy, 0.35), -sz).normalize();
    }

    colUniforms.uDay.value = day;
    colUniforms.uDusk.value = dusk;
    colUniforms.uDark.value = dark;

    colUniforms.uSunColor.value
      .copy(sunNight)
      .lerp(sunNoon, day)
      .lerp(sunDusk, dusk * 0.94);
    colUniforms.uSunColor.value.multiplyScalar(0.85 + 0.42 * day + 0.36 * dusk);

    colUniforms.uShadowColor.value
      .copy(shdNight)
      .lerp(shdNoon, day)
      .lerp(shdDusk, dusk * 0.88);
  }

  function boost(amount = 0.6) {
    boostVal = Math.min(1.2, Math.max(boostVal, Number(amount) || 0.6));
  }

  function tick(dt) {
    if (removed) return;
    const safeDt = Math.min(0.1, Math.max(0, dt || 0));
    elapsed += safeDt;
    if (boostVal > 0.001) {
      boostVal = Math.max(0, boostVal - safeDt * 0.18);
    }

    updateAtmosphere();
    colUniforms.uTime.value = elapsed;
    colUniforms.uDensityScale.value = 1.0 + boostVal * 0.42;
    if (baseWispUniforms) baseWispUniforms.uTime.value = elapsed;
  }

  function remove() {
    if (removed) return;
    removed = true;
    scene.remove(root);
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    geometries.length = 0;
    materials.length = 0;
    for (const sp of hiddenSprites) {
      sp.visible = true;
    }
    hiddenSprites.length = 0;
  }

  return { tick, remove, boost };
}
