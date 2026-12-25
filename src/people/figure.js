import * as THREE from '../../vendor/three.module.min.js';
import heads from '../figures/heads.js';
import manFig from '../figures/man.js';
import plainFig from '../figures/plain.js';
import kohenFig from '../figures/kohen.js';
import womanFig from '../figures/woman.js';
import gadolFig from '../figures/gadol.js';
// The people: which sculpted parts each wears, how the parts are put together, and the shader that colors them and moves their faces and clothes.
// One unit is one amah when the scale is 1. The figures are sculpted 172 cm tall, which is 3.35 units. Everyone faces +x.
export const CM = 1 / 51.3, C = (...l) => l.map(h => new THREE.Color(h));
export function unpack(str) { // the inverse of pack() in tools/sculpt/sdf.mjs
  const b = Uint8Array.from(atob(str), c => c.charCodeAt(0)), d = new DataView(b.buffer), n = d.getUint32(0, true), t = [4, 8, 12].map(o => d.getUint32(o, true)); let q = 16; const cut = l => b.slice(q, q += l);
  const o = { n, pos: new Int16Array(cut(n * 6).buffer), nor: new Int8Array(cut(n * 4).buffer), look: cut(n * 2), bone: cut(n * 4), weight: cut(n * 4) }; q += q % 2; o.index = t.map(l => new Uint16Array(cut(l * 2).buffer)); return o;
}
const parts = new Map(), part = (src, k) => { const id = SRC.indexOf(src) + k; if (!parts.has(id)) parts.set(id, unpack(src.parts[k])); return parts.get(id); }, SRC = [heads, manFig, plainFig, kohenFig, womanFig, gadolFig];
// Joins parts into three meshes (near, middle, far) that share one set of vertices.
export function join(list, unit = CM) {
  const n = list.reduce((a, p) => a + p.n, 0), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), look = new Uint8Array(n * 2), bone = new Uint8Array(n * 4), weight = new Uint8Array(n * 4), start = []; let v = 0;
  for (const p of list) { start.push(v); for (let i = 0; i < p.n * 3; i++) pos[v * 3 + i] = p.pos[i] * .01 * unit; nor.set(p.nor, v * 4); look.set(p.look, v * 2); bone.set(p.bone, v * 4); weight.set(p.weight, v * 4); v += p.n; }
  const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true), look: new THREE.BufferAttribute(look, 2), skinIndex: new THREE.BufferAttribute(bone, 4), skinWeight: new THREE.BufferAttribute(weight, 4, true) };
  return [0, 1, 2].map(l => { const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); const ix = new (n > 65535 ? Uint32Array : Uint16Array)(list.reduce((a, p) => a + p.index[l].length, 0)); let q = 0; list.forEach((p, i) => { for (const e of p.index[l]) ix[q++] = e + start[i]; }); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.userData.keep = true; return g; });
}
const LIMBS = ['handL', 'handR', 'footL', 'footR'], WEARS = { // part: the file it is in
  heads: ['face', 'faceB', 'faceY', 'beard', 'stache', 'hair', 'crop', 'brows', 'browsY', 'eyes', 'lids', 'turban', 'drape', 'migbaas', 'mitznefes', 'cap'], gadol: Object.keys(gadolFig.parts) };
const FILE = { man: manFig, plain: plainFig, kohen: kohenFig, woman: womanFig }, made = new Map();
// `body` is the file of the clothes, `worn` the list of parts.
export function outfit(body, worn) { const key = body + ':' + worn.join(); if (!made.has(key)) made.set(key, join(worn.map(k => WEARS.heads.includes(k) ? part(heads, k) : WEARS.gadol.includes(k) ? part(gadolFig, k) : part(LIMBS.includes(k) || k.startsWith('shoe') ? manFig : FILE[body], k)))); return made.get(key); }
const FACE = ['face', 'brows', 'eyes', 'lids'], YOUNG = ['faceY', 'browsY', 'eyes', 'lids'], BEARD = ['beard', 'stache', 'hair'];
export const DRESS = {
  man: ['man', [...FACE, ...BEARD, 'turban', 'drape', 'tunic', 'mantle', 'belt', ...LIMBS]], worker: ['plain', [...FACE, ...BEARD, 'turban', 'tunic', 'belt', ...LIMBS]],
  levi: ['plain', [...FACE, ...BEARD, 'cap', 'tunic', 'belt', ...LIMBS]], kohen: ['kohen', [...FACE, ...BEARD, 'migbaas', 'tunic', 'belt', ...LIMBS]],
  woman: ['woman', [...YOUNG, 'veil', 'tunic', 'mantle', ...LIMBS]], girl: ['woman', [...YOUNG, 'veil', 'tunic', 'mantle', ...LIMBS]], boy: ['plain', [...YOUNG, 'crop', 'cap', 'tunic', 'belt', ...LIMBS]], youth: ['man', ['faceB', ...FACE.slice(1), 'hair', 'turban', 'drape', 'tunic', 'mantle', 'belt', ...LIMBS]] };
const GARMENTS = { avnet: ['belt'], mitznefes: ['mitznefes'], meil: ['meil', 'bells', 'rimonim'], ephod: ['ephod', 'shohamSet', 'shoham'], choshen: ['choshen', 'settings', 'stones'], tzitz: ['tzitz', 'cord'] };
// What a Kohen Gadol has on. Under the me'il the avnet can't be seen, so it is left out.
export const vestments = on => { const l = [...FACE, ...BEARD, 'tunic', ...LIMBS]; for (const k in GARMENTS) if (on.includes(k) && !(k === 'avnet' && on.includes('meil'))) l.push(...GARMENTS[k]); if (!on.includes('mitznefes')) l.push(on.includes('migbaas') ? 'migbaas' : 'cap'); return ['kohen', l]; };

const HEAD = [2.5, 160.8], EYE = [5.98, .1, 3.25];
const GLSL_FACE = `
 vec3 q = position * ${(1 / CM).toFixed(2)}, h = q - vec3(${HEAD[0].toFixed(1)}, ${HEAD[1].toFixed(1)}, 0.); float az = abs(h.z), sz = h.z < 0. ? -1. : 1.; int id = int(look.y + .5);
 bool cloth = (id >= 6 && id <= 9) || id == 12 || id >= 17 && id < 32;
 if (q.y > 128. && !cloth) {
  float hd = smoothstep(144., 152., q.y), front = smoothstep(2., 6., h.x); vec3 e = h - vec3(${EYE[0]}, ${EYE[1]}, sz * ${EYE[2]});
  if (id == 14) { float a = -(exA.x * .98 + exB.w * .22 + clamp(-exB.z, -.3, .5) * .6), c = cos(a), s = sin(a); e.xy = mat2(c, s, -s, c) * e.xy; h.xy = e.xy + vec2(${EYE[0]}, ${EYE[1]}); }
  else if (id >= 3 && id <= 5) { float c = cos(exB.y), s = sin(exB.y); e.xz = mat2(c, s, -s, c) * e.xz; c = cos(exB.z); s = sin(exB.z); e.xy = mat2(c, s, -s, c) * e.xy; h = e + vec3(${EYE[0]}, ${EYE[1]}, sz * ${EYE[2]}); }
  else if (id != 32 && id != 10) {
   float line = -7.02 + .035 * az * az, lips = front * (1. - smoothstep(2.1, 3.1, az)), w = mix(smoothstep(-4.5, -9.5, h.y) * smoothstep(-3., 3.5, h.x), step(h.y, line), id == 15 || id == 2 ? 0. : lips); if (id == 15) w *= .15; if (id == 2) w = smoothstep(-6., -8.5, h.y) * smoothstep(-2., 3., h.x);
   float a = -exA.y * .21 * w * smoothstep(-22., -13., h.y), c = cos(a), s = sin(a); h.xy = mat2(c, s, -s, c) * (h.xy - vec2(-.5, -2.8)) + vec2(-.5, -2.8);
   vec3 k = h - vec3(7.3, -6.9, sz * 2.6); float g = exp(-dot(k, k) / 3.6); h += exA.z * g * vec3(-.35, .75, sz * .55); k = h - vec3(6.4, -3.1, sz * 4.); g = exp(-dot(k, k) / 6.); h += max(exA.z, 0.) * g * vec3(.3, .5, 0.); // the smile, and the cheeks with it
   float b = front * exp(-pow((h.y - 2.5) / 1.5, 2.)); h.y += b * (exA.w * .85 + exB.x * mix(.75, -.5, smoothstep(1., 4.8, az))); h.x += b * abs(exB.x) * .15; // brows: up, and sad or stern
   h.y += exB.w * .28 * exp(-pow((h.y + 1.5) / .8, 2.)) * front; // the lower lid, when he squints
  }
  if (id == 2 && h.y < -9.5) { float d = -9.5 - h.y; h.y -= d * shB.x; h.x += d * shB.x * .28; h.z *= 1. + shB.y * smoothstep(0., 4., d); h.x += shB.y * 1.2 * smoothstep(0., 4., d); }
  vec3 k = h - vec3(9.9, -2.6, 0.); h.x += shA.z * exp(-dot(k * vec3(.6, 1., 1.), k) / 5.) ; h.z *= 1. + hd * (shA.x + shA.y * smoothstep(-2.5, -9., h.y) * smoothstep(-20., -12., h.y)); h.y *= 1. + hd * shA.w * .5; q = mix(q, h + vec3(${HEAD[0].toFixed(1)}, ${HEAD[1].toFixed(1)}, 0.), 1.);
 } else if (cloth) {
  float belly = exp(-pow((q.y - 112.) / 15., 2.)) * smoothstep(0., 12., q.x) * (1. - smoothstep(15., 24., abs(q.z))); q.x += shB.z * belly; q.z *= 1. + shB.z * .012 * exp(-pow((q.y - 110.) / 22., 2.)) * step(abs(q.z), 24.);
  float dn = clamp((97. - q.y) / 90., 0., 1.); dn *= dn; float th = atan(q.z, q.x); if (abs(q.z) < 38.) { if (q.y < 62.) { q.y = 62. - (62. - q.y) * (1. - hitch * .4); q.xz *= (1. + hitch * .06 * sin(q.y * .32 + th)) * (id == 18 ? 1. + .1 * hitch * smoothstep(62., 50., q.y) : 1. - .8 * hitch * (1. - smoothstep(60., 110., look.x))); } q.xz += sway.xy * dn; q.xz *= 1. + dn * (sway.z + .02 * sin(sway.w * 2.3 + th * 3. + q.y * .06)); }
 }
 vec3 transformed = q * ${CM.toFixed(7)};`;
// `look` holds the baked shade and a color number. `pal` holds that person's colors, and in its fourth number what the thing is made of:
// 0 skin, 1 cloth, 1.3 the kesones, woven in boxes, 2 hair, 3 wet or hard, 4 wool, 5 metal, 6 the five-colored weave of the ephod
export function dressed(pal, o = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0 }), u = m.userData.u = { pal: { value: pal }, exA: { value: new THREE.Vector4() }, exB: { value: new THREE.Vector4() }, shA: { value: new THREE.Vector4() }, shB: { value: new THREE.Vector4() }, sway: { value: new THREE.Vector4() }, hitch: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 look; uniform vec4 pal[34]; uniform vec4 exA, exB, shA, shB, sway; uniform float hitch; varying vec3 vPal; varying vec3 vCm; varying float vShade; varying float vKind; varying float vAge;')
      .replace('#include <begin_vertex>', (o.beast ? `int id = int(look.y + .5); vec3 q = position * ${(1 / CM).toFixed(2)}; vec3 transformed = position;` : GLSL_FACE) + `\n vPal = pal[id].rgb; vKind = pal[id].a; vShade = look.x / 255.; ${o.beast ? '' : 'if (id == 0 && q.y < 26.) vShade = mix(vShade, max(vShade, .85), hitch);'} vCm = position * ${(1 / CM).toFixed(2)}; vAge = shB.w; if (id == 14 && look.x < 60.) { vPal = vec3(.012, .007, .005); vKind = 3.; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vPal; varying vec3 vCm; varying float vShade; varying float vKind; varying float vAge;
      float hs(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float ns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
      vec3 woven(vec3 p){ float r = floor(p.y * 1.2), c = floor(atan(p.z, p.x + 1.) * 21.); float v = mod(r + c * 2., 5.); return v < 1. ? vec3(.62, .38, .08) : v < 2. ? vec3(.02, .06, .24) : v < 3. ? vec3(.16, .02, .13) : v < 4. ? vec3(.34, .02, .025) : vec3(.62, .56, .44); }`)
      .replace('#include <color_fragment>', `float cl = 1. - step(.5, abs(vKind - 1.)), sk = 1. - step(.5, vKind), hr = 1. - step(.5, abs(vKind - 2.)), wt = 1. - step(.5, abs(vKind - 3.)), wo = 1. - step(.5, abs(vKind - 4.)), go = 1. - step(.5, abs(vKind - 5.)), ep = step(5.5, vKind);
        float px = length(fwidth(vCm)), close = 1. - smoothstep(.12, .5, px), blot = .5, wide = 1. - smoothstep(.8, 2.5, px); vec3 H = vCm - vec3(2.5, 160.8, 0.); float Z = abs(H.z);
        vec3 base = vPal; if (px < 2.5) { blot = mix(.5, ns(vCm * .16) * .6 + ns(vCm * .5) * .4, wide);
        base *= mix(1., .84 + .3 * blot, cl + hr); base *= mix(1., .93 + .14 * ns(vCm * 1.7), sk); }
        if (sk > .5 && H.y > -14.) { // a warmer nose and cheeks, a cooler jaw, shade round the eyes, and lines with age
          base = mix(base, base * vec3(1.1, .84, .78), .75 * exp(-dot(vec3(H.x - 7., H.y + 3., Z - 4.), vec3(H.x - 7., H.y + 3., Z - 4.)) / 7.)); base = mix(base, base * vec3(1.08, .86, .8), .6 * exp(-dot(H - vec3(10.4, -3.4, 0.), H - vec3(10.4, -3.4, 0.)) / 3.)); base = mix(base, base * vec3(.74, .64, .62), .55 * exp(-dot(vec3(H.x - 7.6, H.y - .2, Z - 3.3) * vec3(.5, 1., .62), vec3(H.x - 7.6, H.y - .2, Z - 3.3)) / 1.7));
          float fore = smoothstep(3.6, 4.6, H.y) * smoothstep(3., 6., H.x), crow = exp(-dot(vec3(H.x - 5.4, H.y, Z - 6.1), vec3(H.x - 5.4, H.y, Z - 6.1)) / 1.6); base *= 1. - vAge * .3 * close * (fore * smoothstep(.75, 1., sin(H.y * 4.6 + sin(H.z * .6) * .8)) + crow * smoothstep(.6, 1., sin(atan(H.y, Z - 4.4) * 14.))); }
        float yarn = (sin(vCm.y * 21.) * .5 + sin((abs(vCm.x) + vCm.z * 1.3) * 19.) * .5) * close; base *= 1. + cl * yarn * .07; { vec2 bx = abs(fract(vec2(atan(vCm.z, vCm.x + 60.) * 26., vCm.y * .42)) - .5); base *= 1. - .1 * step(1.2, vKind) * cl * smoothstep(.36, .48, max(bx.x, bx.y)) * (1. - smoothstep(.3, 1., px)); } // the kesones is woven in boxes
        if (hr > .5) base *= .55 + .9 * ns(vec3(vCm.x * 3., vCm.y * .5, vCm.z * 5.)); if (wo > .5) base *= mix(vec3(.78, .7, .58), vec3(1.06), ns(vCm * .55) * .6 + ns(vCm * 1.6) * .4); if (ep > .5) base = mix(vec3(.3, .17, .12), woven(vCm), 1. - smoothstep(.5, 1.6, px)); 
        diffuseColor.rgb *= base * mix(1., mix(.62, 1.04, vShade), 1. - wt);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.93, .52 + .1 * blot, sk), .08, wt); roughnessFactor = mix(roughnessFactor, .6, hr); roughnessFactor = mix(roughnessFactor, .3, go); roughnessFactor = mix(roughnessFactor, .62, ep);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = go * .9;')
      .replace('#include <normal_fragment_maps>', `{ vec3 fx = dFdx(vCm), fy = dFdy(vCm), dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); if (px < .9 && wt + go < .5) { vec3 q = vCm; float e = .05, k = cl * .1 + ep * .1 + hr * .7 + wo * .9 + sk * .03; float fq = cl > .5 ? 1.6 : hr > .5 ? 2.4 : wo > .5 ? 1.7 : 6.; vec3 sc = hr > .5 ? vec3(1., .22, 1.6) * fq : vec3(fq); float a0 = ns(q * sc); vec3 gr = vec3(ns((q + vec3(e,0,0)) * sc) - a0, ns((q + vec3(0,e,0)) * sc) - a0, ns((q + vec3(0,0,e)) * sc) - a0) / e;
        float hx = dot(gr, fx), hy = dot(gr, fy); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 g2 = sign(det) * (hx * r1 + hy * r2); normal = normalize(abs(det) * normal - ${CM.toFixed(5)} * k * .35 * (1. - smoothstep(.25, .9, px)) * g2); } }`)
      .replace('#include <aomap_fragment>', `float occ = mix(1., vShade, .92); reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occ * mix(.35, 1., wt + go); reflectedLight.directDiffuse *= mix(1., smoothstep(0., .55, vShade), .6);
        float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); reflectedLight.indirectDiffuse *= 1. + rim * (cl * .7 + wo * .9);
        #if NUM_DIR_LIGHTS > 0
          float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse += sk * diffuseColor.rgb * directionalLights[0].color * vec3(.05, .017, .008) * smoothstep(-.45, .1, nl) * (1. - smoothstep(.1, .55, nl)) * vShade;
        #endif`); };
  m.customProgramCacheKey = () => o.beast ? 'beast' : 'dressed'; return m;
}
export function rig(fig) { const j = fig.joints, b = j.map(() => new THREE.Bone()); j.forEach((p, i) => { const q = fig.parents[i], o = q < 0 ? [0, 0, 0] : j[q]; b[i].position.set((p[0] - o[0]) * CM, (p[1] - o[1]) * CM, (p[2] - o[2]) * CM); if (q >= 0) b[q].add(b[i]); }); return b; }
export function skinned(geo, mat, bones, skeleton, r) { const m = new THREE.SkinnedMesh(geo, mat); if (!skeleton) { m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); } else m.bind(skeleton, new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, r * .6, 0), r * 1.25); m.castShadow = m.receiveShadow = true; return m; }

const SKIN = C('#c99a78', '#b98767', '#d3a683', '#a5775a', '#c39274', '#8f6448', '#d9b08f'), HAIR = C('#2a1c13', '#3b2718', '#1d1510', '#5e3f2a', '#7a4326', '#8c8278', '#d9d4ca');
const CLOTH = [['#e4d8c0', '#8c4a34', '#d9b98a'], ['#d8c7a4', '#46607e', '#e8dcc0'], ['#efe5d0', '#7a7a4c', '#b98a4a'], ['#cdb68c', '#6b3a40', '#e6d2a6'], ['#e9dcc3', '#a77b3f', '#5b3a2a'], ['#d9cbb0', '#4f5a4a', '#c79a56'], ['#efe6d4', '#5c4a6e', '#d9c28a'], ['#dfd0b6', '#2f6a68', '#e2c48c'], ['#e8dfd0', '#9c5f56', '#7a4a34'], ['#cbb594', '#7b8894', '#ece0c6']];
const IRIS = C('#3a2415', '#3a2415', '#4d3218', '#6a4a22', '#4a5a4c', '#50687c'), SET = C('#9d1f1f', '#4f8f3a', '#e8e0d8', '#6db4e0', '#16204f', '#f4f4f2', '#3f62b8', '#8a8a90', '#b8606c', '#5fb8a4', '#17131a', '#c8783c'), KIND = [0, 0, 2, 3, 3, 3, 1, 1, 1, 1, 1, 0, 1, 3, 0, 2, 3, 5, 1, 6, ...Array(12).fill(3), 3, 3];
export const hash = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
export { heads, SKIN, HAIR, CLOTH };
// Who somebody is, from his number: his age, build, face and colors. The same number is always the same person. `look` changes any of it.
export function character(kind, i, live, look = {}) {
  const h = n => hash(i * 7.3 + n * 31.7 + 1), child = kind === 'boy' || kind === 'girl', woman = kind === 'woman' || kind === 'girl', white = ['kohen', 'gadol', 'levi'].includes(kind), age = look.age ?? (live ? .3 : child ? 0 : woman ? h(1) * .6 : white ? .1 + h(1) * .7 : h(1)), old = age > .62;
  return { kind, age, own: !!look.cloth, child, woman, lines: look.lines ?? (live ? .15 : null), height: look.height ?? (child ? (.56 + .2 * h(3)) : woman ? .9 + .05 * h(3) : live ? 1 : .955 + .075 * h(3)) * (old ? .98 : 1), width: look.width ?? (live ? 0 : (h(4) - .5) * .13 + (child ? .05 : 0)), jaw: look.jaw ?? (live ? 0 : (h(5) - .5) * .16), nose: look.nose ?? (live ? 0 : child ? -1.1 : (h(6) - .4) * 1.1 - (woman ? .2 : 0)), long: child ? .05 : live ? 0 : (h(7) - .5) * .06,
    beard: look.beard ?? (live ? .1 : old ? .5 + h(8) * 1.1 : h(8) * .6 - .25), full: look.full ?? (live ? 0 : (h(9) - .45) * .3), belly: look.belly ?? (live || child ? 0 : woman ? 0 : Math.max(0, h(10) - .55) * 13),
    skin: look.skin ?? (live ? SKIN[0] : SKIN[Math.floor(h(11) * SKIN.length)]), hair: look.hair ?? (live ? HAIR[1] : old ? HAIR[5 + (h(12) > .45 ? 1 : 0)] : HAIR[Math.floor(h(12) * 5)]), iris: live ? IRIS[2] : IRIS[Math.floor(h(13) * IRIS.length)],
    cloth: look.cloth ?? CLOTH[live ? 1 : i % CLOTH.length], stoop: old && !white && !live ? (age - .62) * .5 : 0, mood: live ? .1 : h(14) * .35, pace: .88 + h(15) * .28 - (old ? .15 : 0) };
}
export function palette(c, kind, i, live) {
  const skin = new THREE.Color(c.skin), lip = skin.clone().lerp(new THREE.Color('#9c4a3e'), c.woman ? .5 : .42), pal = [skin, lip, new THREE.Color(c.hair), new THREE.Color('#b9aca0'), c.iris, new THREE.Color('#050302')];
  if (kind === 'kohen' || kind === 'gadol') pal.push(...C('#f7f3ea', '#f7f3ea', '#8f2440', '#33498f', '#fbf8f0')); else if (kind === 'levi') pal.push(...C('#efe9da', '#efe9da', '#b9a26a', '#d2c08c', '#f3eee0'));
  else if (c.woman) pal.push(...C(['#c9b28c', '#a9785c', '#8a93a6', '#c6a4a0'][i % 4], ['#7f5a4a', '#586a86', '#8d7f58', '#7a4a5e', '#4c6e66'][i % 5], '#d8c8a8', '#d8c8a8', ['#e6d9c1', '#b9a07a', '#c4b8a8', '#d9c6b8'][i % 4])); else pal.push(...C(c.cloth[0], c.cloth[1], live && !c.own ? '#c89a4c' : c.cloth[2], c.cloth[2], ['#efe7d6', '#e2d3b4', '#f4eee0', '#d6c29a', '#cfd3cf'][i % 5]));
  const white = kind === 'kohen' || kind === 'gadol'; pal.push(skin, new THREE.Color(white ? '#f7f3ea' : kind === 'levi' ? '#e4dcc6' : c.cloth[2]), new THREE.Color('#4d2f1b'), skin.clone().multiplyScalar(.97), new THREE.Color(c.hair), new THREE.Color('#2a0c0a'), new THREE.Color('#e8b24a'), new THREE.Color('#1c3f8f'), new THREE.Color('#ffffff'), ...SET, new THREE.Color('#ffffff'), new THREE.Color('#ffffff'));
  return pal.map((p, n) => new THREE.Vector4(p.r, p.g, p.b, n === 6 && white ? 1.3 : KIND[n]));
}
