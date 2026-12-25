import * as THREE from '../../vendor/three.module.min.js';
// Stone, marble and wood come from ../textures, painted by tools/textures.py. Metal, lattice and curtain are drawn here. `size` is how many amos one tile covers.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const canvas = (n, fn) => { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n); return c; };
const panels = n => canvas(n, g => { g.fillStyle = '#888'; g.fillRect(0, 0, n, n); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const s = n / 2, x = i * s, y = j * s; g.strokeStyle = '#eee'; g.lineWidth = 12; g.strokeRect(x + 14, y + 14, s - 28, s - 28); g.strokeStyle = '#444'; g.lineWidth = 5; g.strokeRect(x + 28, y + 28, s - 56, s - 56); g.fillStyle = '#fff'; for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(x + s / 2 + Math.cos(k * Math.PI / 4) * s * .15, y + s / 2 + Math.sin(k * Math.PI / 4) * s * .15, s * .1, s * .045, k * Math.PI / 4, 0, 7); g.fill(); } } });
const lattice = n => canvas(n, g => { g.clearRect(0, 0, n, n); g.lineWidth = n * .1; g.strokeStyle = '#fff'; for (let i = -1; i <= 2; i++) { g.beginPath(); g.moveTo(i * n, 0); g.lineTo((i + 1) * n, n); g.moveTo((i + 1) * n, 0); g.lineTo(i * n, n); g.stroke(); } });
const weave = n => canvas(n, g => { const c = ['#1c3880', '#4e2462', '#8c1a2c']; g.fillStyle = '#3a2f7c'; g.fillRect(0, 0, n, n);
  // Threads twisted from blue, purple and crimson wool and white linen (Shemos 26:31, Yoma 71b), so the colors are fine and run into each other.
  const row = n / 72; for (let r = 0; r < 72; r++) { g.globalAlpha = .5; g.fillStyle = c[r % 3]; g.fillRect(0, r * row, n, row); }
  g.globalAlpha = .13; g.fillStyle = '#d6cab4'; for (let i = 0; i < 2600; i++) g.fillRect(rnd() * n, rnd() * n, n / 90, n / 340);
  g.globalAlpha = 1; for (let i = 0; i < n; i += 4) { g.fillStyle = 'rgba(0,0,10,.12)'; g.fillRect(i, 0, 2, n); }
  for (let i = 0; i < 14; i++) { const q = g.createLinearGradient(i * n / 14, 0, (i + 1) * n / 14, 0); q.addColorStop(0, 'rgba(0,0,20,.5)'); q.addColorStop(.5, 'rgba(255,240,220,.16)'); q.addColorStop(1, 'rgba(0,0,20,.5)'); g.fillStyle = q; g.fillRect(i * n / 14, 0, n / 14 + 1, n); } });

const folds = n => canvas(n, g => { for (let i = 0; i < 14; i++) { const q = g.createLinearGradient(i * n / 14, 0, (i + 1) * n / 14, 0); q.addColorStop(0, '#000'); q.addColorStop(.5, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(i * n / 14, 0, n / 14 + 1, n); } });
// Slow changes of tone across the whole building, rain streaks on upright faces and wear on the ground, so tiles never look repeated.
// `all` ignores the shape's own texture coordinates and projects the stone from three sides instead, for round and carved pieces.
const NOISE = `varying vec3 vW; varying vec3 vWN; float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
export function weathered(m, { all = 0, streak = 0, wear = 0, vary = .22 } = {}) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.); vec3 nn = objectNormal;
      #ifdef USE_INSTANCING
        q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
      #endif
      vW = (modelMatrix * q).xyz; vWN = mat3(modelMatrix) * nn; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE);
    if (all) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `{ vec3 k = pow(abs(normalize(vWN)), vec3(6.)); k /= k.x + k.y + k.z; vec3 q = vW / ${all.toFixed(2)}; diffuseColor *= texture2D(map, q.zy) * k.x + texture2D(map, q.xz) * k.y + texture2D(map, q.xy) * k.z; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float up = abs(normalize(vWN).y), big = n3(vW * .035) * .6 + n3(vW * .11) * .4, small = n3(vW * .9) * .5 + n3(vW * 3.1) * .5; diffuseColor.rgb *= 1. + (big - .5) * ${(vary * 2).toFixed(2)} + (small - .5) * .08; diffuseColor.rgb *= mix(vec3(1.), vec3(1.05, 1., .92), smoothstep(.35, .75, n3(vW * .05 + 9.)));
      float run = n3(vec3(vW.x * .9, vW.y * .05, vW.z * .9)) * n3(vec3(vW.x * .16, vW.y * .03 + 4., vW.z * .16)); diffuseColor.rgb *= 1. - ${streak.toFixed(2)} * (1. - up) * smoothstep(.22, .6, run); float walked = ${wear.toFixed(2)} * up * smoothstep(.4, .7, n3(vW * .07 + 3.));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + (small - .5) * .22 - walked * .35, .06, 1.);');
  };
  m.customProgramCacheKey = () => `weathered${all}/${streak}/${wear}/${vary}`; return m;
}
export const tinted = m => { const q = m.clone(); q.vertexColors = true; q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; return q; }; // clone() forgets the shader changes
export function makeMaterials(aniso) {
  const jobs = [], later = [], loader = new THREE.TextureLoader(), wrap = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; return t; };
  const tex = (c, color) => { const t = wrap(new THREE.CanvasTexture(c)); if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const file = (n, color) => { const t = new THREE.Texture(), get = () => new Promise(ok => loader.load(`textures-ea95154e81/${n}.jpg`, q => { t.image = q.image; t.needsUpdate = true; ok(); }, undefined, ok)); if (color) jobs.push(get()); else later.push(get); /* the colors come first, and the fine relief after them */ wrap(t); if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const pic = {}, map = n => pic[n] ||= file(n, 1), nor = n => pic[n + '-n'] ||= file(n + '-n'), std = o => new THREE.MeshStandardMaterial(o), k = v => new THREE.Vector2(v, v), metal = tex(panels(1024)), net = tex(lattice(256));
  const m = {
    stone: weathered(std({ map: map('stone'), normalMap: nor('stone'), normalScale: k(1.1), roughness: .94 }), { streak: .3 }), pave: weathered(std({ map: map('pave'), normalMap: nor('pave'), normalScale: k(.9), roughness: .7 }), { wear: .7, vary: .26 }),
    court: weathered(std({ color: '#efe4d2', map: map('pave'), normalMap: nor('pave'), normalScale: k(.8), roughness: .52 }), { wear: .8 }),
    ceiling: std({ color: '#f0dcc0', map: map('cedar'), bumpMap: metal, bumpScale: 7, roughness: .8, emissive: '#96805f', emissiveMap: map('cedar'), emissiveIntensity: .5 }), water: std({ color: '#3f727c', roughness: .04, metalness: .1 }),
    lime: weathered(std({ map: map('lime'), normalMap: nor('lime'), normalScale: k(.8), roughness: .85 }), { streak: .28, vary: .12 }), marble: weathered(std({ map: map('marble'), normalMap: nor('marble'), normalScale: k(.4), roughness: .34 }), { vary: .08, streak: .12 }), carved: weathered(std({ map: map('marble'), roughness: .42 }), { all: 13, vary: .1, streak: .1 }),
    heichal: weathered(std({ map: map('heichal'), normalMap: nor('heichal'), normalScale: k(.8), roughness: .3 }), { vary: .07, streak: .1 }), plaster: weathered(std({ color: '#f4eee2', map: map('lime'), normalMap: nor('lime'), normalScale: k(.6), roughness: .95 }), { vary: .08, streak: .18 }), blue: weathered(std({ color: '#8ea9c0', map: map('marble'), roughness: .3 }), { vary: .12 }),
    house: weathered(std({ map: map('stone'), roughness: .95 }), { all: 18, streak: .3, vary: .3 }),
    cedar: std({ map: map('cedar'), normalMap: nor('cedar'), normalScale: k(.9), roughness: .66 }), gold: std({ color: '#ffc04a', metalness: 1, roughness: .26, bumpMap: metal, bumpScale: 5 }),
    bronze: std({ color: '#d98d42', metalness: 1, roughness: .28, bumpMap: metal, bumpScale: 5 }), red: weathered(std({ color: '#a02018', roughness: .85 })), redstone: std({ color: '#8c4a3a', roughness: .8 }),
    dark: std({ color: '#4a4038', roughness: .9 }), paroches: std({ map: tex(weave(1024), 1), bumpMap: tex(folds(512)), bumpScale: 14, roughness: .85 }),
    silver: std({ color: '#eceae6', metalness: .75, roughness: .5, bumpMap: metal, bumpScale: 4 }), goldwall: std({ color: '#f0b142', metalness: .82, roughness: .42, bumpMap: metal, bumpScale: 9 }),
    lattice: std({ color: '#93603a', map: net, alphaTest: .4, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .8 }), latticeNew: std({ color: '#e3bd86', map: net, alphaTest: .4, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .8 }),
  };
  const size = { stone: 16, pave: 20, court: 20, lime: 10, marble: 14, carved: 14, heichal: 16, blue: 14, plaster: 12, cedar: 6, ceiling: 21, gold: 5, bronze: 5, paroches: 10 };
  for (const q in m) m[q].userData.size = size[q] || 8;
  const ready = Promise.all(jobs); ready.then(() => { for (const get of later) get(); });
  Object.defineProperty(m, 'ready', { value: ready }); // not a material, so it stays out of loops
  return m;
}
