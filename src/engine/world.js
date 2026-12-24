import * as THREE from '../../vendor/three.module.min.js';
import { weathered } from './materials.js';
// Sky, sun, hills, olive trees and the city around Har Habayis. The surroundings are scenery, not a reconstruction.
export function makeSky(day) {
  const az = day.sun.az * Math.PI / 180, el = day.sun.el * Math.PI / 180, dir = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: dir }, t: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 d; uniform vec3 sun; uniform float t;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.); float s = max(dot(v, sun), 0.);
        vec3 c = mix(vec3(.86,.80,.68), vec3(.10,.31,.66), pow(y, .38)); c = mix(c, vec3(.07,.21,.52), smoothstep(.3, 1., y));
        c += vec3(1.,.78,.48) * (pow(s, 6.)*.16 + pow(s, 60.)*.3); 
        if (v.y > .02) { vec2 q = v.xz / (v.y + .16) * 1.5 + t * .004; float den = fb(q + fb(q * 2.3) * .35), k = smoothstep(.5, .82, den) * smoothstep(.02, .24, v.y), lit = clamp((den - fb(q + sun.xz * .22 + fb(q * 2.3) * .35)) * 3.2 + .55, 0., 1.); c = mix(c, mix(vec3(.56,.60,.68), vec3(1.12,1.05,.95), lit) * (.95 + .5 * pow(s, 8.)), k * .85); float ci = smoothstep(.55, .95, fb(q * vec2(.6, 3.) + 20.)) * smoothstep(.1, .5, v.y); c = mix(c, vec3(1.), ci * .22); }
        c += vec3(1.,.9,.7) * smoothstep(.9994, .9998, s) * 9.; gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 20), mat); mesh.frustumCulled = false; mesh.renderOrder = -1;
  return { mesh, dir, mat };
}
export function makeLand(plan, mats) {
  const g = new THREE.Group(); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cx = -37, cz = 135; // middle of Har Habayis
  const height = (x, z) => { const dx = x - cx, dz = z - cz, q = Math.max(Math.abs(dx), Math.abs(dz)), out = THREE.MathUtils.smoothstep(q, 262, 420);
    const olives = 190 * Math.exp(-(((dx - 900) / 300) ** 2) - ((dz + 60) / 760) ** 2), west = 90 * Math.exp(-(((dx + 950) / 330) ** 2) - ((dz - 100) / 700) ** 2), north = 80 * Math.exp(-(((dz + 1000) / 380) ** 2));
    return -1.6 - out * 42 * Math.exp(-(((q - 460) / 170) ** 2)) + out * (olives + west + north + 10 * Math.sin(dx * .011 + 1) * Math.cos(dz * .009) + 4 * Math.sin(dx * .031) * Math.sin(dz * .027)); };
  const geo = new THREE.PlaneGeometry(4200, 4200, 150, 150).rotateX(-Math.PI / 2), p = geo.attributes.position, col = [], c = new THREE.Color(), a = new THREE.Color('#b8a273'), b = new THREE.Color('#80854f');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, height(x, z), z); c.copy(a).lerp(b, .25 + .55 * (.5 + .5 * Math.sin(x * .013) * Math.cos(z * .017)) * r()); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const soil = weathered(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), { vary: .5 }), base = soil.onBeforeCompile;
  soil.onBeforeCompile = s => { base(s); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    { float t = vW.y / 5.5 + n3(vW * .03) * 1.4, wall = smoothstep(.0, .06, fract(t)) * (1. - smoothstep(.13, .2, fract(t))) * smoothstep(12., 30., vW.y); // farming terraces held by low stone walls
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .52, .38) * (.7 + .5 * n3(vW * 1.4)), wall * .75); float grass = smoothstep(.45, .7, n3(vW * .22) * .6 + n3(vW * .9) * .4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30, .28, .15), grass * .4); diffuseColor.rgb *= .82 + .36 * n3(vW * 2.3); }`); }; soil.customProgramCacheKey = () => 'soil';
  const landMesh = new THREE.Mesh(geo, soil); landMesh.receiveShadow = true; g.add(landMesh);
  const far = (x, z) => Math.max(Math.abs(x - cx), Math.abs(z - cz)), spots = (n, f, gap = 0) => { const l = []; for (let i = 0; i < n * 10 && l.length < n; i++) { const x = cx + (r() - .5) * 2300, z = cz + (r() - .5) * 2300; if (far(x, z) > 296 && f(x, z) && (!gap || l.every(e => (e[0] - x) ** 2 + (e[2] - z) ** 2 > gap * gap))) l.push([x, height(x, z), z]); } return l; };
  const add = (geom, mat, list, fn, tone) => { const m = new THREE.InstancedMesh(geom, mat, list.length), d = new THREE.Object3D(); list.forEach((e, i) => { d.rotation.set(0, 0, 0); fn(d, e, i); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, tone(i)); }); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // olive trees and cypresses: a trunk and a cloud of small leafy sprays
  const spray = document.createElement('canvas'); spray.width = spray.height = 128; { const q = spray.getContext('2d'); for (let i = 0; i < 95; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 50; q.save(); q.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); q.rotate(r() * 6.28); const v = 150 + r() * 105 | 0; q.fillStyle = `rgb(${v},${v},${v * .92 | 0})`; q.beginPath(); q.ellipse(0, 0, 10, 3.1, 0, 0, 7); q.fill(); q.restore(); } } const leafTex = new THREE.CanvasTexture(spray); leafTex.colorSpace = THREE.SRGBColorSpace;
  const cards = (n, at, size) => { const P = [], N = [], U = [], I = [], a = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), w = new THREE.Vector3(); for (let i = 0; i < n; i++) { const [x, y, z, nx, ny, nz] = at(i); q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)); const k = P.length / 3, h = size * (.75 + r() * .5); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { a.set(u * h, v * h, 0).applyQuaternion(q); w.set(nx, ny, nz).normalize(); P.push(x + a.x, y + a.y, z + a.z); N.push(w.x, w.y, w.z); U.push((u + 1) / 2, (v + 1) / 2); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); b.setIndex(I); return b; };
  const ball = () => { const y = r() * 1.7 - .7, a = r() * 6.28, m = Math.sqrt(Math.max(0, 1 - y * y)) * (.72 + .28 * r()), lump = 1 + .22 * Math.sin(a * 3) + .12 * Math.sin(a * 5 + 1); return [Math.cos(a) * m * lump, .95 + y * .55, Math.sin(a) * m * lump, Math.cos(a) * m, y + .35, Math.sin(a) * m]; }, cone = i => { const y = r(), a = r() * 6.28, m = .24 * Math.sin(Math.min(1, y * 1.5 + .12) * 2.6) * (1 - y * .7) + .02; return [Math.cos(a) * m, .15 + y * 1.9, Math.sin(a) * m, Math.cos(a), .25, Math.sin(a)]; };
  const leaf = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: .45, side: THREE.DoubleSide, roughness: .8 }), bark = new THREE.MeshStandardMaterial({ color: '#6b5a48', roughness: 1 }), trunk = new THREE.CylinderGeometry(.07, .15, .85, 7, 4).translate(0, .4, 0); { const p = trunk.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 5) * .06); p.setZ(i, p.getZ(i) + Math.cos(y * 4) * .05); } trunk.computeVertexNormals(); }
  const trees = spots(620, x => x > 300), sizes = trees.map(() => [7 + r() * 5, r() * 6]), grow = (d, e, i) => { const [k, a] = sizes[i]; d.position.set(e[0], e[1] - .3, e[2]); d.rotation.y = a; d.scale.set(k, k * .95, k); }, green = () => c.setHSL(.19 + r() * .05, .2 + r() * .08, .33 + r() * .1);
  add(cards(74, ball, .4), leaf, trees, grow, green); add(trunk, bark, trees, grow, () => c.set('#ffffff'));
  const tall = spots(130, (x, z) => x > 260 || z < -160); add(cards(80, cone, .17), leaf, tall, (d, e) => { const k = 13 + r() * 9; d.position.set(e[0], e[1] - 2, e[2]); d.rotation.y = r() * 6; d.scale.setScalar(k); }, () => c.setHSL(.27 + r() * .03, .28, .2 + r() * .05));
  // the city: flat-roofed stone houses with parapets, upper rooms, steps, doors and small windows
  const wall = mats ? mats.house : new THREE.MeshStandardMaterial(), hole = new THREE.MeshStandardMaterial({ color: '#2c231b', roughness: 1 }), join = l => { const P = [], N = [], I = []; for (const b of l) { const o = P.length / 3; P.push(...b.attributes.position.array); N.push(...b.attributes.normal.array); I.push(...[...b.index.array].map(v => v + o)); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setIndex(I); return b; };
  const bx = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const block = (S, D, x0, x1, y0, y1, z0, z1) => { S.push(bx(x0, x1, y0, y1, z0, z1)); for (const [a, b, e, f] of [[x0 - .2, x1 + .2, z0 - .2, z0 + .7], [x0 - .2, x1 + .2, z1 - .7, z1 + .2], [x0 - .2, x0 + .7, z0 - .2, z1 + .2], [x1 - .7, x1 + .2, z0 - .2, z1 + .2]]) S.push(bx(a, b, y1 - .5, y1 + 1.6, e, f)); for (let y = Math.max(y0, 0) + 4; y < y1 - 2.5; y += 6.5) for (const s of [0, 1]) { for (let x = x0 + 2.5; x < x1 - 2; x += 4 + r() * 3) if (r() < .75) D.push(new THREE.PlaneGeometry(1.1 + r(), 2).translate(x, y + 1, 0).rotateY(s ? 0 : Math.PI).translate(s ? 0 : x * 2, 0, s ? z1 + .06 : z0 - .06)); for (let z = z0 + 2.5; z < z1 - 2; z += 4 + r() * 3) if (r() < .75) D.push(new THREE.PlaneGeometry(1.1 + r(), 2).rotateY(s ? Math.PI / 2 : -Math.PI / 2).translate(s ? x1 + .06 : x0 - .06, y + 1, z)); } };
  const homes = spots(760, (x, z) => x < 215 && !(z > 385 && z < 480 && x > -150 && x < 100), 19), groups = 7; for (let k = 0; k < groups; k++) { const S = [], D = [], w = 7 + r() * 4, d = 7 + r() * 4, h = 8 + r() * 7; block(S, D, -w, w, -14, h, -d, d); if (r() < .75) { const a = -w + r() * w; block(S, D, a, a + w * .95, h, h + 6 + r() * 3, -d, d * (r() * .8 - .1)); } if (r() < .6) block(S, D, w - .5, w + 6, -14, h * .55, -d * .7, d * .5); D.push(bx(-1.2 + w * .3, 1.2 + w * .3, 0, 4.2, d - .06, d + .08)); for (let i = 0; i < 6; i++) S.push(bx(-w - 2.2, -w, -14, i * h / 6 + .5, -d + i * 1.6, -d + 1.6 + i * 1.6));
    const l = homes.filter((_, i) => i % groups === k), pose = l.map(() => [Math.round(r() * 3) * Math.PI / 2 + (r() - .5) * .3, .85 + r() * .35]), fn = (q, e, i) => { q.position.set(e[0], e[1] + .5, e[2]); q.rotation.y = pose[i][0]; q.scale.setScalar(pose[i][1]); }; add(join(S), wall, l, fn, () => c.setHSL(.095 + r() * .02, .2 + r() * .12, .74 + r() * .16)); add(join(D), hole, l, fn, () => c.set('#ffffff')).castShadow = false; }
  return g;
}
// Wood fire, embers and the straight column of smoke.
export function makeFire(spot) {
  const g = new THREE.Group(), blob = document.createElement('canvas'); blob.width = blob.height = 64; const q = blob.getContext('2d'), k = q.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.4, 'rgba(255,255,255,.45)'); k.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = k; q.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(blob), parts = [];
  const logs = new THREE.MeshStandardMaterial({ color: '#2b2019', roughness: 1, emissive: '#ff5a10', emissiveIntensity: .03 });
  for (let i = 0; i < 18; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.4, .45, 9, 7), logs); l.rotation.set(Math.PI / 2, 0, i % 6 < 3 ? 0 : Math.PI / 2); l.position.set(spot.x + (i % 6 < 3 ? (i % 3 - 1) * 3 : 0), spot.y + .5 + Math.floor(i / 3) * .7, spot.z + (i % 6 < 3 ? 0 : (i % 3 - 1) * 3)); l.castShadow = true; g.add(l); }
  const add = (n, kind) => { for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: kind === 'smoke', blending: kind === 'fire' ? THREE.AdditiveBlending : THREE.NormalBlending })); m.userData = { kind, p: i / n, a: i * 2.4 }; parts.push(m); g.add(m); } };
  add(34, 'fire'); add(46, 'smoke');
  const light = new THREE.PointLight('#ff9a50', 50, 50, 1.6); light.position.set(spot.x, spot.y + 6, spot.z); g.add(light);
  const o = { group: g, boost: 0, update(t) { for (const m of parts) { const u = m.userData;
    if (u.kind === 'fire') { const f = (u.p + t * .75) % 1, w = 3.6 * (1 - f * .7); m.position.set(spot.x + Math.cos(u.a) * w * .8, spot.y + 3 + f * (7 + 6 * o.boost), spot.z + Math.sin(u.a) * w * .8); m.scale.setScalar((3.6 - f * 2.4) * (1 + o.boost * .5)); m.material.color.setRGB(5.5, 2.3 - f * 1.7, .34 - f * .3); m.material.opacity = Math.sin(f * Math.PI) * .55; }
    else { const f = (u.p + t * .035) % 1; m.position.set(spot.x + Math.cos(u.a) * (1 + f * 3), spot.y + 9 + f * 190, spot.z + Math.sin(u.a) * (1 + f * 3)); m.scale.setScalar(6 + f * 15); m.material.color.setScalar(.8 + f * .15); m.material.opacity = (1 - f) * (.2 + .2 * o.boost) * Math.min(1, f * 12); } }
    light.intensity = 45 + Math.sin(t * 11) * 9 + Math.sin(t * 17.3) * 7; } };
  return o;
}
