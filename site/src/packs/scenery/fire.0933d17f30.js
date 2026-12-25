// Altar wood fire module (Round 2): rugged charred & glowing split logs, mounded
// ember & ash bed, richly saturated layered licking & detaching flames with internal
// dark structure, buoyant sparks, delicate heat shimmer (q2), and one reused warm
// flickering point light balanced for day, sunset, and night.

export function install(w, options = {}) {
  const { THREE, scene } = w;
  const qRaw = options?.quality;
  const quality = qRaw == null ? 2 : Math.max(0, Math.min(2, Number(qRaw) | 0));

  const spot = w.plan?.spots?.altarFire || { x: -38, y: 24.833, z: 76.5 };
  const extraSpots = Array.isArray(w.plan?.fires) ? w.plan.fires : [];

  // Deterministic PRNG (Park-Miller LCG)
  let seed = 41897;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Hide old built-in non-smoke altar fire meshes and reuse the single PointLight
  const hiddenOriginals = [];
  let reusedLight = null;
  let ownsLight = false;
  let savedLight = null;

  scene.traverse(obj => {
    if (
      !reusedLight &&
      obj.isPointLight &&
      Math.abs(obj.position.x - spot.x) < 1.5 &&
      Math.abs(obj.position.z - spot.z) < 1.5 &&
      obj.position.y > spot.y - 1 &&
      obj.position.y < spot.y + 14
    ) {
      reusedLight = obj;
    }
  });

  if (reusedLight && reusedLight.parent && reusedLight.parent !== scene) {
    const oldGroup = reusedLight.parent;
    for (const child of oldGroup.children) {
      if (child === reusedLight || child.isSprite) continue;
      if (child.visible) {
        hiddenOriginals.push(child);
        child.visible = false;
      }
    }
  }

  if (reusedLight) {
    savedLight = {
      pos: reusedLight.position.clone(),
      color: reusedLight.color.clone(),
      intensity: reusedLight.intensity,
      distance: reusedLight.distance,
      decay: reusedLight.decay,
      visible: reusedLight.visible,
    };
  } else {
    reusedLight = new THREE.PointLight('#ff8c34', 42, 55, 1.65);
    reusedLight.position.set(spot.x, spot.y + 5.0, spot.z);
    scene.add(reusedLight);
    ownsLight = true;
  }

  let skyUniforms = null;
  for (const child of scene.children) {
    if (child.material?.uniforms?.sunD && child.material?.uniforms?.dark) {
      skyUniforms = child.material.uniforms;
      break;
    }
  }

  const root = new THREE.Group();
  root.name = 'a3-altar-fire';
  scene.add(root);

  const geometries = [];
  const materials = [];
  const shaderUniforms = [];
  const trackGeo = g => { geometries.push(g); return g; };
  const trackMat = m => { materials.push(m); return m; };

  const GLSL_NOISE = /* glsl */ `
    float hash21(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.53);
      return fract(p.x * p.y);
    }
    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm4(vec2 p) {
      float s = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        s += amp * vnoise(p);
        p = rot * p * 2.04 + vec2(7.3, 11.1);
        amp *= 0.5;
      }
      return s;
    }
    float fbm3(vec2 p) {
      float s = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 3; i++) {
        s += amp * vnoise(p);
        p = rot * p * 2.02 + vec2(5.1, 9.7);
        amp *= 0.5;
      }
      return s;
    }
  `;

  // ---------------------------------------------------------------------------
  // 1. RUGGED SPLIT & CHARRED TIMBER LOGS (InstancedMesh, 1 draw call)
  // ---------------------------------------------------------------------------
  const logSegR = quality === 2 ? 12 : quality === 1 ? 9 : 7;
  const logSegH = quality === 2 ? 12 : quality === 1 ? 7 : 4;
  const logGeo = trackGeo(new THREE.CylinderGeometry(0.41, 0.49, 1.0, logSegR, logSegH, false));
  {
    // Sculpt rough hewn/split firewood shape with bark ridges and jagged split ends
    const pos = logGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const ang = Math.atan2(z, x);
      const endFrac = Math.abs(y) * 2.0; // 0 middle -> 1 end caps
      if (r > 0.01) {
        // Rough organic bark furrows & subtle flattened split-log facet
        const splitFlat = 1.0 - 0.16 * Math.max(0.0, Math.cos(ang + 0.6));
        const bark =
          1.0 +
          0.11 * Math.sin(ang * 5.0 + y * 3.1) +
          0.07 * Math.cos(ang * 8.0 - y * 5.3) +
          0.045 * Math.sin(ang * 13.0 + y * 2.7);
        const bow = (0.25 - y * y) * 0.16;
        // Burned-in waist near center of log
        const charWaist = 1.0 - 0.12 * Math.exp(-y * y * 7.5);
        // Gently bevel chopped ends without pinching smooth cylinder normals
        const endTaper = 1.0 - 0.06 * Math.pow(Math.max(0, (endFrac - 0.86) / 0.14), 1.4);
        x = x * bark * splitFlat * charWaist * endTaper + bow;
        z = z * bark * splitFlat * charWaist * endTaper;
        if (endFrac > 0.94) {
          y += Math.sign(y) * (0.016 * Math.sin(ang * 3.0) + 0.01 * Math.cos(ang * 7.0));
        }
        pos.setXYZ(i, x, y, z);
      } else {
        pos.setY(i, y + Math.sign(y) * 0.014);
      }
    }
    logGeo.computeVertexNormals();
  }

  const logTransforms = [];
  const logCenters = [];

  function buildWoodpile(cx, cy, cz, scale) {
    const layers = quality === 0 ? 3 : 4;
    for (let row = 0; row < layers; row++) {
      const turn = row % 2;
      const count = row === 0 ? 5 : row === 1 ? 5 : row === 2 ? 4 : 3;
      const span = (7.2 - row * 0.85) * scale;
      const len = (7.8 - row * 0.72) * scale;
      for (let i = 0; i < count; i++) {
        const frac = count > 1 ? i / (count - 1) - 0.5 : 0;
        const offset = frac * span + (rnd() - 0.5) * 0.4 * scale;
        const jitterAlong = (rnd() - 0.5) * 0.52 * scale;
        const rad = (0.74 + rnd() * 0.34) * scale * (1.0 - row * 0.07);
        const yPos = cy + (0.31 + row * 0.48 + (rnd() - 0.5) * 0.08) * scale;
        const px = cx + (turn ? jitterAlong : offset);
        const pz = cz + (turn ? offset : jitterAlong);
        const rx = Math.PI * 0.5 + (rnd() - 0.5) * 0.11;
        const ry = (rnd() - 0.5) * 0.1;
        const rz = (turn ? Math.PI * 0.5 : 0) + (rnd() - 0.5) * 0.16;
        const tiltIn = row >= 2 ? -Math.sign(frac || 1) * 0.14 : 0;
        logTransforms.push({
          px, py: yPos, pz,
          rx: rx + (turn ? tiltIn : 0),
          ry,
          rz: rz + (turn ? 0 : tiltIn),
          sx: rad, sy: len * (0.86 + rnd() * 0.18), sz: rad * (0.85 + rnd() * 0.22),
        });
        logCenters.push(cx, cy, cz, 4.35 * scale);
      }
    }
    const angledCount = quality === 0 ? 3 : 7;
    for (let i = 0; i < angledCount; i++) {
      const ang = (i / angledCount) * Math.PI * 2 + rnd() * 0.55;
      const rDist = (1.55 + rnd() * 1.45) * scale;
      const px = cx + Math.cos(ang) * rDist;
      const pz = cz + Math.sin(ang) * rDist;
      const py = cy + (1.35 + rnd() * 0.55) * scale;
      const rad = (0.48 + rnd() * 0.22) * scale;
      const len = (3.3 + rnd() * 1.4) * scale;
      logTransforms.push({
        px, py, pz,
        rx: Math.PI * 0.5 - 0.32 + (rnd() - 0.5) * 0.14,
        ry: 0,
        rz: ang + Math.PI * 0.5,
        sx: rad, sy: len, sz: rad * 0.88,
      });
      logCenters.push(cx, cy, cz, 4.35 * scale);
    }
  }

  buildWoodpile(spot.x, spot.y, spot.z, 1.0);
  for (const e of extraSpots) {
    buildWoodpile(e.x, e.y, e.z, 0.34);
  }

  logGeo.setAttribute(
    'aFireHeart',
    new THREE.InstancedBufferAttribute(new Float32Array(logCenters), 4)
  );

  const logUniforms = {
    uTime: { value: 0 },
    uBurn: { value: 0 },
  };
  shaderUniforms.push(logUniforms);

  const logMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#221711',
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  logMat.onBeforeCompile = shader => {
    shader.uniforms.uTime = logUniforms.uTime;
    shader.uniforms.uBurn = logUniforms.uBurn;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec4 aFireHeart;
        varying vec3 vLogWorld;
        varying vec3 vLogLocal;
        varying vec3 vLogNormal;
        varying vec4 vFireHeart;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        {
          vec4 lp = vec4(transformed, 1.0);
          vec3 ln = objectNormal;
          #ifdef USE_INSTANCING
            lp = instanceMatrix * lp;
            ln = mat3(instanceMatrix) * ln;
          #endif
          vLogWorld = (modelMatrix * lp).xyz;
          vLogNormal = normalize(mat3(modelMatrix) * ln);
          vLogLocal = position;
          vFireHeart = aFireHeart;
        }`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uBurn;
        varying vec3 vLogWorld;
        varying vec3 vLogLocal;
        varying vec3 vLogNormal;
        varying vec4 vFireHeart;
        ${GLSL_NOISE}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec3 dHeart = vLogWorld - vFireHeart.xyz;
          float rHeart = length(dHeart.xz) / max(0.5, vFireHeart.w);
          float hHeart = clamp(dHeart.y / (vFireHeart.w * 0.65), 0.0, 1.4);
          float ang = atan(vLogLocal.z, vLogLocal.x);
          // Deep fissured bark + alligator-charred charcoal texture
          float barkRidge = fbm4(vec2(vLogLocal.y * 12.0, ang * 4.5));
          float charCrack = vnoise(vec2(vLogLocal.y * 30.0, ang * 11.0));
          float fineGrain = vnoise(vec2(vLogLocal.y * 62.0, ang * 18.0));

          // End-grain rings on chopped ends (|vLogLocal.y| near 0.5)
          float isEnd = smoothstep(0.44, 0.49, abs(vLogLocal.y));
          float rings = 0.5 + 0.5 * sin(length(vLogLocal.xz) * 52.0 + barkRidge * 4.0);

          // Char wraps generously over inner AND middle of outer logs so nothing looks like clean toy wood
          float charAmt = smoothstep(1.22, 0.42, rHeart + (barkRidge - 0.5) * 0.25) * smoothstep(1.3, 0.1, hHeart);
          charAmt = clamp(charAmt * 1.15 + 0.28, 0.0, 1.0);

          vec3 darkBark = mix(vec3(0.10, 0.062, 0.038), vec3(0.20, 0.125, 0.075), barkRidge * 0.75 + fineGrain * 0.25);
          vec3 endWood = mix(vec3(0.14, 0.09, 0.055), vec3(0.26, 0.175, 0.105), rings * 0.65 + barkRidge * 0.35);
          vec3 rawWood = mix(darkBark, endWood, isEnd);

          vec3 charcoal = vec3(0.018, 0.014, 0.012) * (0.55 + 0.9 * charCrack);
          vec3 paleAsh = vec3(0.26, 0.235, 0.21);
          float ashMask = smoothstep(0.58, 0.86, barkRidge) * charAmt * smoothstep(0.22, 0.82, vLogNormal.y);

          diffuseColor.rgb = mix(rawWood, charcoal, charAmt);
          diffuseColor.rgb = mix(diffuseColor.rgb, paleAsh, ashMask * 0.48);
        }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 dHeart = vLogWorld - vFireHeart.xyz;
          float rHeart = length(dHeart.xz) / max(0.5, vFireHeart.w);
          float hHeart = clamp(dHeart.y / (vFireHeart.w * 0.62), 0.0, 1.5);
          vec3 toCore = normalize(-vec3(dHeart.x, dHeart.y + 0.45, dHeart.z) + 1e-4);
          float faceHeat = clamp(dot(normalize(vLogNormal), toCore) * 0.7 + 0.42, 0.0, 1.0);
          float underHeat = smoothstep(0.45, -0.65, normalize(vLogNormal).y);

          float ang = atan(vLogLocal.z, vLogLocal.x);
          // Alligator charcoal glowing cracks creeping along logs near the fire
          float crackA = 1.0 - abs(vnoise(vec2(vLogLocal.y * 26.0, ang * 9.5)) * 2.0 - 1.0);
          float crackB = vnoise(vec2(vLogLocal.y * 44.0, ang * 16.0));
          float fissure = smoothstep(0.52, 0.88, crackA * 0.75 + crackB * 0.35);

          float breath = 0.65 + 0.35 * fbm3(vLogWorld.xz * 0.9 + vec2(uTime * 0.32, -uTime * 0.21));
          float heat = smoothstep(1.06, 0.20, rHeart) * smoothstep(1.18, 0.05, hHeart);
          heat *= (0.42 + 0.58 * max(faceHeat, underHeat));
          float emberGlow = heat * (0.22 + 1.15 * fissure) * breath * (1.0 + uBurn * 0.95);

          vec3 emberCol = mix(vec3(0.95, 0.07, 0.004), vec3(2.9, 0.58, 0.04), smoothstep(0.18, 0.82, emberGlow));
          emberCol = mix(emberCol, vec3(3.9, 1.75, 0.36), smoothstep(0.88, 1.55, emberGlow));
          totalEmissiveRadiance += emberCol * smoothstep(0.08, 0.52, emberGlow) * 1.35;
        }`
      );
  };
  logMat.customProgramCacheKey = () => 'a3-charred-log-v2';

  const logMesh = new THREE.InstancedMesh(logGeo, logMat, logTransforms.length);
  {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < logTransforms.length; i++) {
      const L = logTransforms[i];
      dummy.position.set(L.px, L.py, L.pz);
      dummy.rotation.set(L.rx, L.ry, L.rz);
      dummy.scale.set(L.sx, L.sy, L.sz);
      dummy.updateMatrix();
      logMesh.setMatrixAt(i, dummy.matrix);
    }
    logMesh.instanceMatrix.needsUpdate = true;
  }
  logMesh.castShadow = true;
  logMesh.receiveShadow = true;
  root.add(logMesh);

  // ---------------------------------------------------------------------------
  // 2. MOUNDED GLOWING EMBER, CHARCOAL & SCORCHED ASH BED (1 merged draw call)
  // ---------------------------------------------------------------------------
  function buildMoundGeometry(beds) {
    const radialSegs = quality === 2 ? 36 : quality === 1 ? 24 : 16;
    const rings = quality === 2 ? 12 : quality === 1 ? 8 : 5;
    const positions = [];
    const uvs = [];
    const indices = [];
    let vOff = 0;

    for (const b of beds) {
      positions.push(b.x, b.y + b.h, b.z);
      uvs.push(0.5, 0.5);
      const centerIdx = vOff++;

      for (let ri = 1; ri <= rings; ri++) {
        const rf = ri / rings;
        const r = rf * b.r;
        // Core ember mound within inner 72% radius, flat scorched ash apron out to 100%
        const mound = Math.pow(Math.max(0, 1.0 - (rf / 0.78) * (rf / 0.78)), 1.5) * b.h;
        for (let si = 0; si < radialSegs; si++) {
          const ang = (si / radialSegs) * Math.PI * 2;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const lump =
            (Math.sin(ang * 5 + ri * 1.7 + b.x) * 0.08 +
              Math.cos(ang * 9 - ri * 2.3 + b.z) * 0.05) *
            b.h *
            Math.max(0, 1.0 - rf * 1.25);
          positions.push(b.x + ca * r, b.y + 0.025 + mound + lump, b.z + sa * r);
          uvs.push(0.5 + ca * rf * 0.5, 0.5 + sa * rf * 0.5);
        }
      }

      for (let si = 0; si < radialSegs; si++) {
        const a = centerIdx + 1 + si;
        const bIdx = centerIdx + 1 + ((si + 1) % radialSegs);
        indices.push(centerIdx, bIdx, a);
      }
      for (let ri = 1; ri < rings; ri++) {
        const r0 = centerIdx + 1 + (ri - 1) * radialSegs;
        const r1 = centerIdx + 1 + ri * radialSegs;
        for (let si = 0; si < radialSegs; si++) {
          const sn = (si + 1) % radialSegs;
          indices.push(r0 + si, r0 + sn, r1 + sn);
          indices.push(r0 + si, r1 + sn, r1 + si);
        }
      }
      vOff = positions.length / 3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return trackGeo(geo);
  }

  // Wide scorched-ash apron (r = 5.9 on main) softens the meeting of logs and white Mizbeach plaster
  const bedSpecs = [{ x: spot.x, y: spot.y, z: spot.z, r: 5.8, h: 0.78 }];
  for (const e of extraSpots) {
    bedSpecs.push({ x: e.x, y: e.y, z: e.z, r: 2.0, h: 0.28 });
  }
  const bedGeo = buildMoundGeometry(bedSpecs);

  const bedUniforms = {
    uTime: { value: 0 },
    uBurn: { value: 0 },
    uDark: { value: 0 },
  };
  shaderUniforms.push(bedUniforms);

  const bedMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      uniforms: bedUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uBurn;
        uniform float uDark;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        ${GLSL_NOISE}
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          float edgeNoise = (fbm3(vWorldPos.xz * 0.95) - 0.5) * 0.18;
          // Dense coal heart out to r=0.72, softly feathered soot/ash stain out to r=0.98
          float coreAlpha = smoothstep(0.84, 0.56, r + edgeNoise);
          float scorchAlpha = smoothstep(0.98, 0.55, r + edgeNoise) * 0.48;
          float alpha = max(coreAlpha, scorchAlpha);
          if (alpha < 0.008) discard;

          float chunks = vnoise(vWorldPos.xz * 5.6) * 0.65 + vnoise(vWorldPos.xz * 14.2) * 0.35;
          float cracks = smoothstep(0.28, 0.72, 1.0 - abs(vnoise(vWorldPos.xz * 4.8) * 2.0 - 1.0));
          float draft = fbm4(vWorldPos.xz * 0.58 + vec2(uTime * 0.25, -uTime * 0.18));
          float pulse = 0.62 + 0.42 * sin(uTime * 2.0 + draft * 7.2) * 0.5 + draft * 0.58;

          float coreMask = smoothstep(0.76, 0.10, r);
          float hot = coreMask * (0.34 + 0.78 * cracks) * pulse * (1.0 + uBurn * 0.95);
          hot *= smoothstep(0.20, 0.78, chunks + 0.22);

          // Dark charcoal + pale wood ash + subtle soot scorch on plaster rim
          float ambientLight = mix(1.0, 0.28, uDark);
          vec3 charDark = vec3(0.028, 0.021, 0.018) * (0.65 + 0.7 * chunks) * ambientLight;
          vec3 ashRing = vec3(0.20, 0.175, 0.15) * (0.72 + 0.55 * chunks) * ambientLight;
          vec3 baseCol = mix(charDark, ashRing, smoothstep(0.45, 0.88, r) * 0.72);

          // Rich ember heat gradient
          vec3 glow = mix(vec3(0.95, 0.055, 0.003), vec3(2.85, 0.54, 0.03), smoothstep(0.15, 0.62, hot));
          glow = mix(glow, vec3(4.1, 1.9, 0.45), smoothstep(0.68, 1.18, hot));

          vec3 col = mix(baseCol, glow, clamp(hot * 1.25, 0.0, 1.0));
          gl_FragColor = vec4(col * alpha, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const bedMesh = new THREE.Mesh(bedGeo, bedMat);
  bedMesh.renderOrder = 1;
  root.add(bedMesh);

  // ---------------------------------------------------------------------------
  // 3. LAYERED LICKING & DETACHING FLAMES (InstancedMesh, 1 draw call)
  // Tuned in Round 2 for deep fiery orange-gold internal contrast (NO white washout!)
  // ---------------------------------------------------------------------------
  const flameSegX = quality === 2 ? 6 : 4;
  const flameSegY = quality === 2 ? 14 : quality === 1 ? 10 : 7;
  const baseFlamePlane = new THREE.PlaneGeometry(2.0, 1.0, flameSegX, flameSegY);
  baseFlamePlane.translate(0, 0.5, 0);
  {
    const pos = baseFlamePlane.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = (1.0 - x * x) * 0.24 * Math.sin(y * Math.PI);
      pos.setZ(i, z);
    }
    baseFlamePlane.computeVertexNormals();
  }

  const flameGeo = trackGeo(new THREE.InstancedBufferGeometry());
  flameGeo.index = baseFlamePlane.index;
  flameGeo.setAttribute('position', baseFlamePlane.attributes.position);
  flameGeo.setAttribute('uv', baseFlamePlane.attributes.uv);
  baseFlamePlane.dispose();

  const flamePositions = [];
  const flameParams = []; // x: width, y: height, z: seed, w: layer (0=core, 1=tongue, 2=detach)

  function addFlameEnsemble(cx, cy, cz, scale, isMain) {
    // Leaner, sharper sheet counts prevent additive overexposure while showing rich flame silhouettes
    const coreCount = isMain ? (quality === 2 ? 13 : quality === 1 ? 9 : 6) : (quality === 0 ? 3 : 4);
    const tongueCount = isMain ? (quality === 2 ? 18 : quality === 1 ? 12 : 6) : (quality === 0 ? 2 : 3);
    // Keep detached licks strictly on main fire so small fires never show stray floating specks
    const detachCount = isMain ? (quality === 2 ? 10 : quality === 1 ? 6 : 2) : 0;

    for (let i = 0; i < coreCount; i++) {
      const ang = i * 2.39996 + rnd() * 0.45;
      const rf = Math.sqrt((i + 0.25) / coreCount);
      const rad = rf * 2.45 * scale;
      const w = (2.15 - rf * 0.52 + rnd() * 0.35) * scale;
      const h = (6.8 - rf * 1.9 + rnd() * 1.4) * scale;
      const yOff = (0.32 + (1.0 - rf) * 0.35 + rnd() * 0.22) * scale;
      flamePositions.push(cx + Math.cos(ang) * rad, cy + yOff, cz + Math.sin(ang) * rad);
      flameParams.push(w, h, rnd() * 100.0, 0.0);
    }

    for (let i = 0; i < tongueCount; i++) {
      const ang = (i / tongueCount) * Math.PI * 2 + rnd() * 0.55;
      const rad = (0.95 + rnd() * 2.35) * scale;
      const w = (1.05 + rnd() * 0.72) * scale;
      const h = (3.9 + rnd() * 2.9) * scale * (1.14 - rad / (5.0 * scale));
      const yOff = (0.48 + rnd() * 0.92) * scale;
      flamePositions.push(cx + Math.cos(ang) * rad, cy + yOff, cz + Math.sin(ang) * rad);
      flameParams.push(w, h, rnd() * 100.0, 1.0);
    }

    for (let i = 0; i < detachCount; i++) {
      const ang = i * 2.39996 + 1.1 + rnd() * 0.5;
      const rad = Math.sqrt(rnd()) * 1.65 * scale;
      const w = (0.85 + rnd() * 0.62) * scale;
      const h = (2.7 + rnd() * 2.1) * scale;
      // Start closer to upper flame tips so detached licks clearly tear off the fire body
      const yOff = (2.8 + rnd() * 1.9) * scale;
      flamePositions.push(cx + Math.cos(ang) * rad, cy + yOff, cz + Math.sin(ang) * rad);
      flameParams.push(w, h, rnd() * 100.0, 2.0);
    }
  }

  addFlameEnsemble(spot.x, spot.y, spot.z, 1.0, true);
  for (const e of extraSpots) {
    addFlameEnsemble(e.x, e.y, e.z, 0.34, false);
  }

  const flameCount = flamePositions.length / 3;
  flameGeo.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(flamePositions), 3));
  flameGeo.setAttribute('aParam', new THREE.InstancedBufferAttribute(new Float32Array(flameParams), 4));
  flameGeo.instanceCount = flameCount;

  const flameUniforms = {
    uTime: { value: 0 },
    uBurn: { value: 0 },
    uDark: { value: 0 },
  };
  shaderUniforms.push(flameUniforms);

  const flameMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      side: THREE.DoubleSide,
      uniforms: flameUniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aAt;
        attribute vec4 aParam;
        uniform float uTime;
        uniform float uBurn;
        varying vec2 vUv;
        varying float vSeed;
        varying float vLayer;
        varying float vDetachPhase;
        void main() {
          vUv = uv;
          vSeed = aParam.z;
          vLayer = aParam.w;

          float detachCycle = fract(uTime * (0.55 + 0.25 * fract(vSeed * 0.13)) + fract(vSeed * 0.71));
          vDetachPhase = detachCycle;

          vec3 baseWorld = aAt;
          float width = aParam.x * (1.0 + uBurn * 0.20);
          float height = aParam.y * (1.0 + uBurn * 0.62);

          if (vLayer > 1.5) {
            baseWorld.y += detachCycle * (2.8 + uBurn * 2.5);
            width *= mix(1.05, 0.48, detachCycle);
            height *= mix(0.75, 1.22, sin(detachCycle * 3.14159));
          } else {
            float breathe = 1.0 + 0.14 * sin(uTime * (2.7 + fract(vSeed) * 1.4) + vSeed)
                                + 0.08 * sin(uTime * 6.2 + vSeed * 2.3);
            height *= breathe;
          }

          vec3 toCam = cameraPosition - baseWorld;
          float dist = max(0.001, length(toCam));
          vec3 toCamDir = toCam / dist;
          vec3 upWorld = vec3(0.0, 1.0, 0.0);
          vec3 horiz = vec3(toCam.x, 0.0, toCam.z);
          float hLen = length(horiz);
          vec3 fwd = hLen > 0.001 ? horiz / hLen : vec3(0.0, 0.0, 1.0);
          vec3 right = normalize(cross(upWorld, fwd));
          float pitchAmt = clamp(abs(toCamDir.y) * 0.42, 0.0, 0.34);
          vec3 upAligned = normalize(mix(upWorld, normalize(cross(right, toCamDir)), pitchAmt));

          float yPow = pow(uv.y, 1.55);
          float sway = (sin(uTime * (3.1 + fract(vSeed * 0.37) * 1.7) + vSeed - uv.y * 3.9) * 0.30
                      + sin(uTime * 6.8 + vSeed * 1.7 - uv.y * 6.8) * 0.12) * yPow * width;
          float depthWave = cos(uTime * 3.6 + vSeed * 2.1 - uv.y * 4.5) * 0.17 * yPow * width;

          float xTaper = position.x * width * mix(1.0, 0.64, uv.y * uv.y);
          vec3 worldPos = baseWorld
            + right * (xTaper + sway)
            + upAligned * (position.y * height)
            + fwd * (position.z * width * 0.65 + depthWave);

          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uBurn;
        uniform float uDark;
        varying vec2 vUv;
        varying float vSeed;
        varying float vLayer;
        varying float vDetachPhase;
        ${GLSL_NOISE}

        void main() {
          vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);
          float y = p.y;

          float quadSafe = smoothstep(1.0, 0.78, abs(p.x)) * smoothstep(1.0, 0.84, y) * smoothstep(0.0, 0.05, y);
          if (quadSafe < 0.004) discard;

          float speed = (vLayer < 0.5 ? 1.65 : vLayer < 1.5 ? 2.25 : 2.75) + 0.45 * fract(vSeed * 0.29) + uBurn * 0.6;
          vec2 q = vec2(p.x * (1.55 + 0.45 * y) + vSeed * 3.17, y * 2.45 - uTime * speed);

          // Domain-warped convective turbulence + sharp filament streaks
          float w1 = fbm4(q * 0.95 + vec2(0.0, -uTime * 0.45));
          float w2 = fbm3(q * 2.3 + vec2((w1 - 0.5) * 1.6, (w1 - 0.5) * 1.25 - uTime * 0.78));
          float curl = (w1 - 0.5) * 1.05 + (w2 - 0.5) * 0.72;

          float lateralWarp = p.x + curl * (0.48 + 0.98 * y);
          float envWidth = mix(0.82, 0.12, pow(y, 0.85));
          float body = 1.0 - smoothstep(0.0, envWidth, abs(lateralWarp));

          // Carve internal convective pockets so layered tongues show sculpted orange-red depth!
          float lickNoise = fbm4(vec2(lateralWarp * 2.4 + vSeed, y * 3.6 - uTime * (speed * 1.32)));
          float ridgeHole = smoothstep(0.28, 0.72, lickNoise);
          float v = body * (1.18 - y * 0.84) * (0.58 + 0.62 * ridgeHole) + (lickNoise - 0.48) * (0.72 + 0.92 * y);

          // Soft irregular height-based root fade (zero flat cut where flame meets logs)
          float rootHeight = 0.17 + 0.15 * w1;
          float rootFade = smoothstep(0.0, rootHeight, y);
          float tipFade = smoothstep(1.0, 0.62, y);

          if (vLayer > 1.5) {
            float lifeFade = sin(vDetachPhase * 3.14159);
            float pocket = 1.0 - smoothstep(0.10, 0.62, length(vec2(lateralWarp * 1.3, (y - 0.48) * 1.5)));
            v = pocket * 1.05 + (lickNoise - 0.48) * 0.88;
            v *= lifeFade * (0.85 + uBurn * 0.42);
          }

          v *= rootFade * tipFade * quadSafe;

          float alpha = smoothstep(0.22, 0.58, v);
          if (alpha < 0.008) discard;

          // Rich filmic blackbody wood-fire palette (avoid blown-out white blob!)
          // Deep cherry-amber outer tongues -> rich vivid fire-orange -> bright gold -> narrow cream heart
          float temp = clamp((v - 0.22) / 0.88, 0.0, 1.35);
          vec3 deepRed = vec3(0.75, 0.045, 0.002);
          vec3 vividOrange = vec3(1.65, 0.24, 0.008);
          vec3 radiantGold = vec3(2.45, 0.88, 0.08);
          vec3 hotCore = vec3(3.15, 2.05, 0.78);

          vec3 col = mix(deepRed, vividOrange, smoothstep(0.0, 0.40, temp));
          col = mix(col, radiantGold, smoothstep(0.38, 0.78, temp));
          // Keep cream-white heart strictly inside the deepest lower-center core so flames stay richly orange!
          float coreSpot = smoothstep(0.76, 1.18, temp) * smoothstep(0.75, 0.12, y);
          col = mix(col, hotCore, coreSpot * (0.72 + 0.25 * uBurn));

          // Faint blue-violet oxygenation crescent right at the lowest wood-gas base
          float blueHint = (1.0 - smoothstep(0.05, 0.24, y)) * smoothstep(0.30, 0.68, body) * (1.0 - step(1.5, vLayer));
          col = mix(col, vec3(0.32, 0.54, 1.65), blueHint * 0.20);

          // Prevent over-bright additive washout across multiple overlapping sheets
          float layerWeight = vLayer < 0.5 ? 0.86 : vLayer < 1.5 ? 0.96 : 0.82;
          float intensityScale = layerWeight * (1.0 + uBurn * 0.28) * mix(1.0, 0.82, uDark);
          col *= intensityScale;

          // Higher occlusion on outer/cooler flame tongues preserves rich orange-red contrast when layered!
          float occAlpha = alpha * mix(0.88, 0.56, smoothstep(0.35, 1.05, temp));
          if (vLayer > 1.5) occAlpha *= 0.68;
          gl_FragColor = vec4(col * alpha, occAlpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const flameMesh = new THREE.Mesh(flameGeo, flameMat);
  flameMesh.frustumCulled = false;
  flameMesh.renderOrder = 4;
  root.add(flameMesh);

  // ---------------------------------------------------------------------------
  // 4. RISING BUOYANT SPARKS & GLOWING EMBERS (Instanced velocity-stretched quads, 1 draw call)
  // ---------------------------------------------------------------------------
  const sparkCount = quality === 2 ? 160 : quality === 1 ? 90 : 40;
  const sparkPlane = new THREE.PlaneGeometry(1, 1);
  const sparkGeo = trackGeo(new THREE.InstancedBufferGeometry());
  sparkGeo.index = sparkPlane.index;
  sparkGeo.setAttribute('position', sparkPlane.attributes.position);
  sparkGeo.setAttribute('uv', sparkPlane.attributes.uv);
  sparkPlane.dispose();

  const sparkOrigin = new Float32Array(sparkCount * 3);
  const sparkAttr = new Float32Array(sparkCount * 4);
  for (let i = 0; i < sparkCount; i++) {
    const useExtra = extraSpots.length > 0 && i >= Math.floor(sparkCount * 0.88);
    const src = useExtra ? extraSpots[i % extraSpots.length] : spot;
    const sc = useExtra ? 0.34 : 1.0;
    sparkOrigin[i * 3] = src.x;
    sparkOrigin[i * 3 + 1] = src.y + 1.2 * sc;
    sparkOrigin[i * 3 + 2] = src.z;
    sparkAttr[i * 4] = rnd();
    sparkAttr[i * 4 + 1] = rnd();
    sparkAttr[i * 4 + 2] = rnd() * Math.PI * 2;
    sparkAttr[i * 4 + 3] = (0.45 + rnd() * 2.6) * sc;
  }
  sparkGeo.setAttribute('aOrigin', new THREE.InstancedBufferAttribute(sparkOrigin, 3));
  sparkGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(sparkAttr, 4));
  sparkGeo.instanceCount = sparkCount;

  const sparkUniforms = {
    uTime: { value: 0 },
    uBurn: { value: 0 },
  };
  shaderUniforms.push(sparkUniforms);

  const sparkMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      side: THREE.DoubleSide,
      uniforms: sparkUniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aOrigin;
        attribute vec4 aSeed;
        uniform float uTime;
        uniform float uBurn;
        varying vec2 vUv;
        varying float vLife;
        varying float vBright;
        void main() {
          vUv = uv;
          float speed = 0.14 + 0.19 * aSeed.y + uBurn * 0.11;
          float f = fract(aSeed.x + uTime * speed);
          vLife = f;

          float sparkGate = smoothstep(0.68 + uBurn * 0.45, 0.48 + uBurn * 0.45, aSeed.y);

          float ang = aSeed.z + f * (4.4 + aSeed.y * 3.1) + sin(uTime * 1.4 + aSeed.z) * 0.35;
          float swirlR = aSeed.w * (0.85 + f * 1.5) + sin(f * 11.0 + aSeed.z) * 0.25;
          float climb = f * (12.0 + 9.0 * aSeed.y + 8.0 * uBurn);

          vec3 center = aOrigin + vec3(cos(ang) * swirlR, climb, sin(ang) * swirlR);
          float dAng = (4.4 + aSeed.y * 3.1);
          vec3 vel = vec3(-sin(ang) * swirlR * dAng, 12.0 + 9.0 * aSeed.y + 8.0 * uBurn, cos(ang) * swirlR * dAng);
          vec3 dir = normalize(vel);

          vec3 toCam = normalize(cameraPosition - center);
          vec3 side = normalize(cross(toCam, dir));
          vec3 along = normalize(cross(side, toCam));

          float size = (0.052 + 0.052 * (1.0 - f * 0.55)) * (0.75 + 0.5 * fract(aSeed.z * 3.7));
          float stretch = 2.6 + 2.4 * aSeed.y + uBurn * 1.6;

          vec3 worldPos = center
            + side * (position.x * size)
            + along * (position.y * size * stretch);

          float twinkle = 0.58 + 0.42 * sin(uTime * (19.0 + aSeed.y * 14.0) + aSeed.x * 57.0);
          vBright = sparkGate * sin(f * 3.14159) * smoothstep(0.0, 0.08, f) * twinkle;

          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying float vLife;
        varying float vBright;
        void main() {
          vec2 d = (vUv - 0.5) * 2.0;
          float r2 = dot(d, d);
          if (r2 > 1.0 || vBright < 0.01) discard;
          float core = exp(-r2 * 4.8) * (1.0 - r2);
          vec3 hotCol = mix(vec3(4.6, 1.9, 0.25), vec3(2.6, 0.36, 0.02), smoothstep(0.15, 0.85, vLife));
          float a = core * vBright;
          gl_FragColor = vec4(hotCol * a, a * 0.28);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
  sparkMesh.frustumCulled = false;
  sparkMesh.renderOrder = 5;
  root.add(sparkMesh);

  // ---------------------------------------------------------------------------
  // 5. SUBTLE THERMAL HEAT SHIMMER (quality 2 ONLY, 1 draw call)
  // ---------------------------------------------------------------------------
  let shimmerMesh = null;
  if (quality === 2) {
    const cyl1 = new THREE.CylinderGeometry(2.5, 3.2, 8.2, 24, 16, true);
    cyl1.translate(0, 4.1, 0);
    const cyl2 = new THREE.CylinderGeometry(1.4, 2.0, 7.2, 20, 14, true);
    cyl2.translate(0, 3.6, 0);

    const posArr = [];
    const uvArr = [];
    const idxArr = [];
    let off = 0;
    for (const g of [cyl1, cyl2]) {
      const p = g.attributes.position.array;
      const u = g.attributes.uv.array;
      const idx = g.index.array;
      for (let i = 0; i < p.length; i++) posArr.push(p[i]);
      for (let i = 0; i < u.length; i++) uvArr.push(u[i]);
      for (let i = 0; i < idx.length; i++) idxArr.push(idx[i] + off);
      off += g.attributes.position.count;
      g.dispose();
    }
    const shimmerGeo = trackGeo(new THREE.BufferGeometry());
    shimmerGeo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
    shimmerGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
    shimmerGeo.setIndex(idxArr);
    shimmerGeo.computeVertexNormals();

    const shimmerUniforms = {
      uTime: { value: 0 },
      uBurn: { value: 0 },
      uDark: { value: 0 },
    };
    shaderUniforms.push(shimmerUniforms);

    const shimmerMat = trackMat(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        side: THREE.DoubleSide,
        uniforms: shimmerUniforms,
        vertexShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec3 p = position;
            float wave = sin(p.y * 2.1 - uTime * 7.5 + atan(p.z, p.x) * 3.0) * 0.14 * uv.y;
            p.x += wave;
            p.z += cos(p.y * 1.9 - uTime * 6.8 + atan(p.z, p.x) * 2.0) * 0.14 * uv.y;
            vec4 wp = modelMatrix * vec4(p, 1.0);
            vNormalW = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uBurn;
          uniform float uDark;
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          ${GLSL_NOISE}
          void main() {
            float ndotv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
            float edgeSoft = smoothstep(0.06, 0.56, ndotv);
            float vFade = smoothstep(0.0, 0.26, vUv.y) * smoothstep(1.0, 0.34, vUv.y);

            vec2 q = vec2(vUv.x * 16.0, vUv.y * 6.5 - uTime * 3.8);
            float r1 = fbm3(q);
            float r2 = fbm3(q * 1.9 + vec2(r1 * 1.4, -uTime * 1.8));
            float ridge = pow(max(0.0, 1.0 - abs(r2 * 2.0 - 1.0)), 4.2);

            float a = ridge * edgeSoft * vFade * (0.036 + uBurn * 0.028) * mix(1.0, 0.65, uDark);
            if (a < 0.002) discard;
            vec3 tint = mix(vec3(1.12, 0.68, 0.32), vec3(1.45, 0.55, 0.16), uDark);
            gl_FragColor = vec4(tint * a, a * 0.14);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );

    shimmerMesh = new THREE.Mesh(shimmerGeo, shimmerMat);
    shimmerMesh.position.set(spot.x, spot.y + 4.3, spot.z);
    shimmerMesh.renderOrder = 6;
    root.add(shimmerMesh);
  }

  // ---------------------------------------------------------------------------
  // STATE, 6-SECOND BURN() CURVE, AND BALANCED WARM FLICKERING LIGHT
  // ---------------------------------------------------------------------------
  let elapsed = 0;
  let burnLevel = 0;
  let burnPeak = 0;
  let burnTimer = -1;
  const BURN_RISE = 0.42;
  const BURN_SETTLE = 6.0;

  const tmpLightCol = new THREE.Color();
  const baseLightCol = new THREE.Color('#ff9a50');
  const flareLightCol = new THREE.Color('#ffae52');

  function computeDarkness() {
    if (skyUniforms?.dark) return skyUniforms.dark.value;
    const h = w.hour ?? 3;
    if (h >= 12.6 || h <= -0.8) return 1.0;
    if (h > 11.4) return (h - 11.4) / 1.2;
    if (h < 0.2) return (0.2 - h) / 1.0;
    return 0.0;
  }

  function burn(amount = 1.0) {
    const clamped = Math.max(0.1, Math.min(2.0, Number(amount) || 1.0));
    burnPeak = Math.min(2.0, Math.max(burnLevel, clamped));
    burnTimer = 0;
  }

  if (options?.burn && Number(options.burn) > 0) {
    burn(Number(options.burn));
  }

  let removed = false;

  function tick(dt) {
    if (removed) return;
    const safeDt = Math.min(0.1, Math.max(0, dt || 0));
    elapsed += safeDt;

    if (burnTimer >= 0) {
      burnTimer += safeDt;
      if (burnTimer < BURN_RISE) {
        const u = burnTimer / BURN_RISE;
        burnLevel = burnPeak * (1.0 - (1.0 - u) * (1.0 - u));
      } else {
        const u = (burnTimer - BURN_RISE) / BURN_SETTLE;
        if (u >= 1.0) {
          burnLevel = 0;
          burnPeak = 0;
          burnTimer = -1;
        } else {
          const k = 1.0 - u;
          burnLevel = burnPeak * k * k * (1.0 + 0.35 * u);
        }
      }
    }

    const dark = computeDarkness();

    for (let i = 0; i < shaderUniforms.length; i++) {
      const u = shaderUniforms[i];
      u.uTime.value = elapsed;
      u.uBurn.value = burnLevel;
      if (u.uDark) u.uDark.value = dark;
    }

    const flicker =
      Math.sin(elapsed * 8.7) * 0.11 +
      Math.sin(elapsed * 14.3 + 1.2) * 0.08 +
      Math.sin(elapsed * 23.1 + 2.7) * 0.045 +
      Math.sin(elapsed * 4.1 + 0.5) * 0.06;

    const jitterX = Math.sin(elapsed * 7.3) * 0.22 + Math.cos(elapsed * 13.1) * 0.09;
    const jitterZ = Math.cos(elapsed * 6.9 + 0.8) * 0.22 + Math.sin(elapsed * 11.7) * 0.09;
    const jitterY = Math.sin(elapsed * 9.5) * 0.18 + burnLevel * 0.85;

    reusedLight.visible = true;
    reusedLight.position.set(spot.x + jitterX, spot.y + 5.6 + jitterY, spot.z + jitterZ);

    // Balanced night firelight: richly warms Mizbeach plaster & surrounding walls without clipping plaster white!
    const nightBoost = 1.0 + 4.6 * dark;
    const flareScale = 1.0 + burnLevel * 0.72;
    tmpLightCol.copy(baseLightCol).lerp(flareLightCol, Math.min(1, burnLevel * 0.55));
    reusedLight.color.copy(tmpLightCol).multiplyScalar(nightBoost);
    reusedLight.intensity = 42.0 * (1.0 + flicker) * flareScale;
    reusedLight.distance = 56.0 + 95.0 * dark + burnLevel * 14.0;
    reusedLight.decay = 1.48;
  }

  function remove() {
    if (removed) return;
    removed = true;
    scene.remove(root);
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    geometries.length = 0;
    materials.length = 0;

    for (const obj of hiddenOriginals) {
      obj.visible = true;
    }
    hiddenOriginals.length = 0;

    if (ownsLight && reusedLight) {
      scene.remove(reusedLight);
    } else if (reusedLight && savedLight) {
      reusedLight.position.copy(savedLight.pos);
      reusedLight.color.copy(savedLight.color);
      reusedLight.intensity = savedLight.intensity;
      reusedLight.distance = savedLight.distance;
      reusedLight.decay = savedLight.decay;
      reusedLight.visible = savedLight.visible;
    }
  }

  return { tick, remove, burn };
}
