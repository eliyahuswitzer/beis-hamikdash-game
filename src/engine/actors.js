import * as THREE from '../../vendor/three.module.min.js';
import manFig from '../figures/man.js';
import elderFig from '../figures/elder.js';
import kohenFig from '../figures/kohen.js';
import womanFig from '../figures/woman.js';
import lambFig from '../figures/lamb.js';
// Sculpted people and the lamb, moved by bones. One unit is one amah; `s` scales people to the chosen amah. Everyone faces +x.
const CM = 1 / 51.3; // the figures are sculpted 172 cm tall, which is 3.35 units
const C = (...l) => l.map(h => new THREE.Color(h));
function unpack(str, unit = CM) { // the inverse of pack() in tools/sculpt/sdf.mjs
  const b = Uint8Array.from(atob(str), c => c.charCodeAt(0)), d = new DataView(b.buffer), n = d.getUint32(0, true), t = d.getUint32(4, true), g = new THREE.BufferGeometry(); let q = 8;
  const pos = new Float32Array(n * 3), src = new Int16Array(b.buffer, q, n * 3); for (let i = 0; i < pos.length; i++) pos[i] = src[i] * .01 * unit; q += n * 6;
  const nor = new Int8Array(n * 4); nor.set(new Int8Array(b.buffer, q, n * 4)); q += n * 4; const look = b.slice(q, q + n * 2); q += n * 2; const bone = b.slice(q, q + n * 4); q += n * 4; const w = b.slice(q, q + n * 4); q += n * 4; q += (4 - q % 4) % 4;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true)); g.setAttribute('look', new THREE.BufferAttribute(look, 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(bone, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true));
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(b.buffer.slice(q, q + t * 4)) : new Uint16Array(b.buffer.slice(q, q + t * 2)), 1)); g.userData.keep = true; return g;
}
export const carving = f => ({ hi: unpack(f.hi, .02), lo: unpack(f.lo, .02) }); // stonework sculpted with one column radius as 50 units
const cache = new Map(), figure = f => { if (!cache.has(f)) cache.set(f, { hi: unpack(f.hi), lo: unpack(f.lo), shoes: f.shoes && unpack(f.shoes) }); return cache.get(f); };
// One shader for skin, hair, wool and cloth. `look` holds baked shade and a material number; `pal` holds that person's colours.
function dressed(pal, kinds) { // kinds: 0 skin, 1 cloth, 2 hair, 3 wet or hard, 4 wool
  const m = new THREE.MeshStandardMaterial({ roughness: .85 }), u = { pal: { value: pal }, kinds: { value: kinds } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 look; uniform vec3 pal[14]; uniform float kinds[14]; varying vec3 vPal; varying vec3 vCm; varying float vShade; varying float vKind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n int id = int(look.y + .5); vPal = pal[id]; vKind = kinds[id]; vShade = look.x / 255.; vCm = position * ${(1 / CM).toFixed(2)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vPal; varying vec3 vCm; varying float vShade; varying float vKind;
      float hs(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float ns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `float cl = 1. - step(.5, abs(vKind - 1.)), sk = 1. - step(.5, vKind), hr = 1. - step(.5, abs(vKind - 2.)), wt = 1. - step(.5, abs(vKind - 3.)), wo = step(3.5, vKind);
        float blot = ns(vCm * .16) * .6 + ns(vCm * .5) * .4, px = length(fwidth(vCm)), close = 1. - smoothstep(.12, .5, px);
        vec3 base = vPal * mix(1., .84 + .3 * blot, cl + hr) * mix(1., .9 + .2 * ns(vCm * 1.7), sk);
        base = mix(base, base * vec3(1.06, .92, .89), sk * smoothstep(.45, .75, ns(vCm * .35 + 3.)) * .6);
        float yarn = (sin(vCm.y * 21.) * .5 + sin((abs(vCm.x) + vCm.z * 1.3) * 19.) * .5) * close; base *= 1. + cl * yarn * .07; { vec2 bx = abs(fract(vec2(atan(vCm.z, vCm.x + 60.) * 26., vCm.y * .42)) - .5); base *= 1. - .1 * step(1.2, vKind) * cl * smoothstep(.36, .48, max(bx.x, bx.y)) * (1. - smoothstep(.3, 1., px)); } // the kesones is woven in boxes
        base *= mix(1., .55 + .9 * ns(vec3(vCm.x * 3., vCm.y * .5, vCm.z * 5.)), hr); base *= mix(vec3(1.), mix(vec3(.78, .7, .58), vec3(1.06), ns(vCm * .55) * .6 + ns(vCm * 1.6) * .4), wo);
        diffuseColor.rgb *= base * mix(1., mix(.62, 1.04, vShade), 1. - wt);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.93, .5 + .12 * blot, sk), .1, wt); roughnessFactor = mix(roughnessFactor, .6, hr);')
      .replace('#include <normal_fragment_maps>', `{ vec3 q = vCm; float e = .05, k = cl * .1 + hr * .7 + wo * .9 + sk * .035; float fq = cl > .5 ? 1.6 : hr > .5 ? 2.4 : wo > .5 ? 1.7 : 6.; vec3 sc = hr > .5 ? vec3(1., .22, 1.6) * fq : vec3(fq); float a0 = ns(q * sc); vec3 gr = vec3(ns((q + vec3(e,0,0)) * sc) - a0, ns((q + vec3(0,e,0)) * sc) - a0, ns((q + vec3(0,0,e)) * sc) - a0) / e;
        vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float hx = dot(gr, dFdx(vCm)), hy = dot(gr, dFdy(vCm)); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 g2 = sign(det) * (hx * r1 + hy * r2); normal = normalize(abs(det) * normal - ${CM.toFixed(5)} * k * .35 * (1. - smoothstep(.25, .9, px)) * g2); }`)
      .replace('#include <aomap_fragment>', `float occ = mix(1., vShade, .92); reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occ * mix(.35, 1., wt); reflectedLight.directDiffuse *= mix(1., smoothstep(0., .55, vShade), .6);
        float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); reflectedLight.indirectDiffuse *= 1. + rim * (cl * .7 + wo * .9);
        #if NUM_DIR_LIGHTS > 0
          float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse += sk * diffuseColor.rgb * directionalLights[0].color * vec3(.05, .017, .008) * smoothstep(-.45, .1, nl) * (1. - smoothstep(.1, .55, nl)) * vShade;
        #endif`); };
  m.customProgramCacheKey = () => 'dressed'; return m;
}
function rig(fig) { const j = fig.joints, b = j.map(() => new THREE.Bone()); j.forEach((p, i) => { const q = fig.parents[i], o = q < 0 ? [0, 0, 0] : j[q]; b[i].position.set((p[0] - o[0]) * CM, (p[1] - o[1]) * CM, (p[2] - o[2]) * CM); if (q >= 0) b[q].add(b[i]); }); return b; }
function skinned(geo, mat, bones, skeleton, r) { const m = new THREE.SkinnedMesh(geo, mat); if (!skeleton) { m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); } else m.bind(skeleton, new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, r * .6, 0), r * 1.25); m.castShadow = m.receiveShadow = true; return m; }

const SKIN = C('#c99a78', '#b98767', '#d3a683', '#a97a5b', '#c39274'), HAIR = C('#2a1c13', '#3b2718', '#1d1510', '#54392a', '#8c8278', '#d9d4ca');
const CLOTH = [['#e4d8c0', '#8c4a34', '#d9b98a'], ['#d8c7a4', '#46607e', '#e8dcc0'], ['#efe5d0', '#7a7a4c', '#b98a4a'], ['#cdb68c', '#6b3a40', '#e6d2a6'], ['#e9dcc3', '#a77b3f', '#5b3a2a'], ['#d9cbb0', '#4f5a4a', '#c79a56'], ['#efe6d4', '#5c4a6e', '#d9c28a']];
const KINDS = [0, 0, 2, 3, 3, 3, 1, 1, 1, 1, 1, 0, 1, 3], KOHEN = KINDS.with(6, 1.3);
const hash = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
export function person(kind, i, s, live) {
  const kohen = kind === 'kohen' || kind === 'levi', h = hash(i + 1), old = !live && !kohen && kind !== 'woman' && h > .5, src = kind === 'woman' ? womanFig : kohen ? kohenFig : old ? elderFig : manFig, fig = figure(src);
  const c = CLOTH[live ? 1 : i % CLOTH.length], skin = SKIN[live ? 0 : Math.floor(hash(i + 9) * 5)], hair = HAIR[live ? 1 : old ? 4 + (i % 2) : Math.floor(hash(i + 5) * 4)], lip = skin.clone().lerp(new THREE.Color('#9c4a3e'), .45);
  const pal = [skin, lip, hair, ...C('#cfc5b8', '#3a2415', '#050302')]; // white linen for kohanim; the avnet is linen worked in colour
  if (kohen) pal.push(...C('#f7f3ea', '#f7f3ea', kind === 'levi' ? '#efe8d8' : '#8f2440', kind === 'levi' ? '#e2d8c2' : '#33498f', '#fbf8f0')); else if (kind === 'woman') pal.push(...C(['#c9b28c', '#a9785c', '#8a93a6'][i % 3], ['#7f5a4a', '#586a86', '#8d7f58'][i % 3], '#d8c8a8', '#d8c8a8', ['#e6d9c1', '#b9a07a', '#c4b8a8'][i % 3])); else pal.push(...C(c[0], c[1], live ? '#c89a4c' : c[2], c[2], ['#efe7d6', '#e2d3b4', '#f4eee0', '#d6c29a'][i % 4]));
  pal.push(skin, new THREE.Color(kohen ? '#f7f3ea' : c[2]), new THREE.Color('#4d2f1b'));
  const mat = dressed(pal, kohen ? KOHEN : KINDS), bones = rig(src), mesh = skinned(live ? fig.hi : fig.lo, mat, bones, null, 3.4), g = new THREE.Group(), tilt = new THREE.Group(); tilt.add(mesh); g.add(tilt); g.scale.setScalar(s * (live ? 1 : .955 + .075 * hash(i + 3))); const [hips, spine, head, aL, fL, aR, fR, lL, sL, lR, sR, hL, hR] = bones;
  if (!live) { const w = .95 + .12 * hash(i + 7); spine.scale.set(w, 1, w); head.scale.set(1 / w, 1, 1 / w); }
  const u = g.userData = { phase: i * 1.7, tilt, mesh, fig, bones: { hips, spine, head, aL, fL, aR, fR, lL, sL, lR, sR, hL, hR }, walk: i, near(d) { const k = live || d < (mesh.geometry === fig.hi ? 26 : 22) ? fig.hi : fig.lo; if (mesh.geometry !== k) mesh.geometry = k; } };
  if (live && kohen) { // the mizrak for the blood
    const b = u.bowl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.1, .01], [.2, .09], [.25, .2], [.27, .21], [.23, .2], [.17, .1], [0, .04]].map(a => new THREE.Vector2(...a)), 24), new THREE.MeshStandardMaterial({ color: '#e8d9a8', metalness: 1, roughness: .25, side: THREE.DoubleSide })); b.castShadow = true; b.visible = false; b.position.set(.02, -.3, 0); hR.add(b);
  }
  if (live && !kohen) { // things to be left behind at the bench
    const std = (col, r = .8) => new THREE.MeshStandardMaterial({ color: col, roughness: r }), put = (geo, m, to, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; to.add(q); return q; };
    const pts = []; for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(Math.sin(k * 1.9) * .025, k / 12 * 3.3, Math.cos(k * 1.3) * .025)); const staff = new THREE.Group(); put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .042, 8), std('#6d4728'), staff, 0, -1.72, 0); put(new THREE.SphereGeometry(.075, 12, 10), std('#5a3820'), staff, 0, 1.58, 0); staff.position.set(.02, -.17, 0); hR.add(staff); u.staff = staff;
    const pouch = new THREE.Group(); put(new THREE.LatheGeometry([[0, 0], [.13, .02], [.17, .12], [.14, .24], [.05, .31], [.08, .37], [0, .37]].map(a => new THREE.Vector2(...a)), 18), std('#8a5a30'), pouch, 0, 0, 0).scale.z = .75; put(new THREE.TorusGeometry(.055, .014, 6, 16).rotateX(Math.PI / 2), std('#d8b56a'), pouch, 0, .31, 0); pouch.position.set(.26, -.12, .3); hips.add(pouch);
    const shoes = [skinned(fig.shoes, mat, bones, mesh.skeleton, 3.4)]; tilt.add(...shoes); u.kit = { staff, pouch, shoes };
  }
  move(g, 0, 0); return g;
}
// Sets every joint. k is how strong the stride is, amt how far into the pose, t the clock.
const BEND = { bow: [0, 0, 2.75, .1], lean: [.72, .28, .98, .02], stoop: [.95, .42, 1.15, .5], reach: [.12, .02, 1.25, .35], wash: [.62, .3, 1.02, .02], point: [.03, 0, 1.38, .12] };
export function move(g, k, t, pose, amt = 0) {
  const u = g.userData, b = u.bones, w = Math.sin(u.walk), c = Math.cos(u.walk), p = pose ? BEND[pose] : null, a = p ? amt : 0, idle = 1 - k, br = Math.sin(t * 1.3 + u.phase), look = Math.sin(t * .31 + u.phase * 2.3) * Math.sin(t * .13 + u.phase);
  const sw = .52 * k, kneeL = Math.max(0, -c) * .95 * k + .1 * k, kneeR = Math.max(0, c) * .95 * k + .1 * k; // the knee bends while that foot swings forward
  const hip = p ? -p[1] * a : 0; b.hips.rotation.z = hip - .03 * k; b.hips.rotation.y = w * .1 * k; b.hips.rotation.x = br * .008 * idle + c * .025 * k; b.hips.position.y = 92 * CM - Math.abs(w) * .055 * k + .02 * k;
  b.lL.rotation.z = -w * sw - hip + .08 * k + kneeL * .25; b.lR.rotation.z = w * sw - hip + .08 * k + kneeR * .25; b.sL.rotation.z = -kneeL; b.sR.rotation.z = -kneeR;
  if (pose === 'wash') { b.hips.position.y -= 45 * CM * a; b.hips.position.x = -14 * CM * a; for (const [l, s] of [[b.lL, b.sL], [b.lR, b.sR]]) { l.rotation.z += 1.42 * a; s.rotation.z -= 2.08 * a; } } else b.hips.position.x = 0; // down on his heels
  b.spine.rotation.z = -(p ? p[0] * a : 0) - .05 * k + br * .008; b.spine.rotation.y = -w * .16 * k; b.spine.rotation.x = -c * .02 * k;
  b.head.rotation.z = (p ? (p[0] + p[1]) * a * .35 : 0) + .04 * k + br * .01; if (pose === 'bow') b.head.rotation.z = .25 * a; b.head.rotation.y = w * .07 * k + look * .45 * idle * (1 - a);
  if (u.low > .01) { const q = u.low, h = .95 * q; b.hips.position.y -= 34 * CM * q; for (const [l, s] of [[b.lL, b.sL], [b.lR, b.sR]]) { l.rotation.z += h; s.rotation.z -= 1.9 * q; } b.spine.rotation.z -= .5 * q; b.head.rotation.z += .4 * q; } // crouching
  if (u.sit > .01) { const q = u.sit; b.hips.position.y -= 78 * CM * q; b.hips.rotation.z += .25 * q; b.lL.rotation.z += 1.35 * q; b.lR.rotation.z += 1.15 * q; b.sR.rotation.z -= .5 * q; b.head.rotation.z += .15 * q; } // on the floor, holding his leg
  if (u.air > .01) { const q = u.air; b.lL.rotation.z += .75 * q; b.sL.rotation.z -= 1.1 * q; b.lR.rotation.z += .2 * q; b.sR.rotation.z -= .8 * q; } // off the ground
  const reach = p ? p[2] * a : 0, el = p ? p[3] * a : 0, hold = u.staff?.visible || u.bowl?.visible ? 1 - a : 0;
  b.aL.rotation.set(-.33 * (1 - a * .4), a * (pose === 'bow' ? .12 : pose === 'wash' ? -.12 : -.5), .02 + w * .5 * k + reach + br * .01); b.aR.rotation.set(.33 * (1 - a * .4) - hold * .12, a * (pose === 'bow' ? -.12 : pose === 'wash' ? .12 : .5), .02 - w * .5 * k * (1 - hold * .6) + reach + hold * .18); b.fL.rotation.z = .18 + (.25 + w * .2) * k + el; b.fR.rotation.z = .18 + (.25 - w * .2) * k * (1 - hold) + el + hold * .75; b.hL.rotation.z = b.hR.rotation.z = p && pose !== 'bow' ? .75 * a : 0;
  if (u.air > .01) { b.aL.rotation.x -= .5 * u.air; b.aL.rotation.z += .5 * u.air; b.aR.rotation.x += .3 * u.air; }
  if (pose === 'point') { b.aL.rotation.set(-.33, 0, .02 + br * .01); b.fL.rotation.z = .18; b.hL.rotation.z = 0; b.aR.rotation.y = .12 * a; b.hR.rotation.z = 0; } // one hand held out
  if (u.bowl) u.bowl.rotation.z = -(b.hips.rotation.z + b.spine.rotation.z + b.aR.rotation.z + b.fR.rotation.z + b.hR.rotation.z) + (pose === 'reach' ? 1.1 * a : 0);
  if (u.staff) u.staff.rotation.z = -(b.hips.rotation.z + b.spine.rotation.z + b.aR.rotation.z + b.fR.rotation.z + b.hR.rotation.z) * .97;
}
// Puts a hand on a point in the world: the elbow bends down and outward, and the arm turns from the pose it is in by `amt`.
const T3 = () => new THREE.Vector3(), tS = T3(), tE = T3(), tD = T3(), tP = T3(), tA = T3(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
export function reachTo(g, side, to, amt = 1) {
  if (!to || amt < .01) return; const b = g.userData.bones, l = side === 'L', up = l ? b.aL : b.aR, lo = l ? b.fL : b.fR, hand = l ? b.hL : b.hR; g.updateWorldMatrix(true, true);
  const size = g.scale.x, u = lo.position.length() * size, f = hand.position.length() * size * 1.22; up.getWorldPosition(tS); tD.subVectors(to, tS); const d = Math.min(tD.length(), (u + f) * .985); tD.normalize(); const cos = Math.max(-1, Math.min(1, (u * u + d * d - f * f) / (2 * u * d)));
  tP.set(-.35, -1, l ? -.55 : .55).transformDirection(b.spine.matrixWorld); tP.addScaledVector(tD, -tP.dot(tD)).normalize(); tE.copy(tS).addScaledVector(tD, u * cos).addScaledVector(tP, u * Math.sqrt(1 - cos * cos)); tA.copy(tS).addScaledVector(tD, d);
  const turn = (bone, child, dir) => { bone.parent.getWorldQuaternion(qA).invert(); dir.applyQuaternion(qA).normalize(); qB.setFromUnitVectors(tP.copy(child.position).normalize(), dir); bone.quaternion.slerp(qB, amt); bone.updateMatrixWorld(true); };
  turn(up, lo, tD.subVectors(tE, tS)); lo.getWorldPosition(tE); turn(lo, hand, tD.subVectors(tA, tE)); hand.rotation.z *= 1 - amt;
}
export function lamb(s) {
  const f = figure(lambFig), pal = C('#f1e8d6', '#e2cdb0', '#5c4a3a', '#140d08', '#c79a88'); while (pal.length < 14) pal.push(pal[0]); const bones = rig(lambFig), mesh = skinned(f.hi, dressed(pal, [4, 0, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), bones, null, 2), g = new THREE.Group(); g.add(mesh); g.scale.setScalar(s);
  const skin = new THREE.MeshStandardMaterial({ color: '#d9c3a6', roughness: .9 }), pink = new THREE.MeshStandardMaterial({ color: '#d9808a', roughness: .35 }), at = (x, y, z) => [(x - 35) * CM, (y - 72) * CM, z * CM], lids = [-1, 1].map(d => { const q = new THREE.Mesh(new THREE.SphereGeometry(1.75 * CM, 12, 10), skin); q.position.set(...at(42.6, 75.9, d * 3.95)); q.visible = false; bones[2].add(q); return q; }), tongue = new THREE.Mesh(new THREE.CapsuleGeometry(1.05 * CM, 5 * CM, 4, 10).rotateZ(Math.PI / 2).scale(1, .45, 1), pink); tongue.position.set(...at(53, 65, 0)); tongue.visible = false; bones[2].add(tongue);
  g.userData = { walk: 0, k: 0, mesh, bones, face(blink, lick) { for (const q of lids) q.visible = blink > .4; tongue.visible = lick > .05; tongue.position.x = (17 + 4 * lick) * CM; tongue.rotation.z = -.5 + 1.1 * lick; } }; return g;
}
// Lying down after the shechitah: eyes closed, and the legs together.
export function still(g) { const b = g.userData.bones; for (const q of b.slice(1)) q.rotation.set(0, 0, 0); b[0].rotation.set(0, 0, 0); b[0].position.y = 48 * CM; [[3, .35], [5, .25], [7, -.35], [9, -.25]].forEach(([n, r]) => { b[n].rotation.z = -r; b[n + 1].rotation.z = n < 6 ? -.5 : .5; }); b[1].rotation.y = -.35; b[1].rotation.z = .15; b[2].rotation.y = -.1; g.userData.face(1, 0); }
export function trot(g, k, t) { // legs move in diagonal pairs; standing still it looks about, chews and flicks its tail
  const u = g.userData, b = u.bones, w = Math.sin(u.walk), i = 1 - k; [[3, 1], [5, -1], [7, -1], [9, 1]].forEach(([n, d]) => { const q = Math.sin(u.walk) * d, c = Math.cos(u.walk) * d; b[n].rotation.z = q * .5 * k; b[n + 1].rotation.z = (n < 6 ? -1 : 1) * Math.max(0, c) * .7 * k; });
  b[0].position.y = 48 * CM + Math.abs(w) * .03 * k; b[1].rotation.z = Math.sin(t * .5) * .06 * i + w * .04 * k; b[1].rotation.y = Math.sin(t * .37) * .25 * i; b[2].rotation.y = Math.sin(t * .61 + 1) * .3 * i; b[2].rotation.z = Math.sin(t * .8) * .06 - .05; b[2].rotation.x = 0; b[0].rotation.x = 0; b[11].rotation.z = 0; b[12].rotation.x = Math.sin(t * 23) * .3 * (Math.sin(t * .9) > .93 ? 1 : 0); b[13].rotation.x = Math.sin(t * 21) * .3 * (Math.sin(t * .7 + 2) > .93 ? 1 : 0); u.face(Math.sin(t * 1.1) > .985 ? 1 : 0, 0); b[11].rotation.x = Math.sin(t * 5) * .12 * (Math.sin(t * .7) > .2 ? 1 : .2);
}
