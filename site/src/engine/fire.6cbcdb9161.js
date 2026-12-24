import * as THREE from '../../vendor/three.module.min.js';
// The fire on the Mizbeach: flames drawn by a small shader, glowing coals, sparks, and a column of smoke that sways like a palm but never scatters (Yoma 21b, Avos 5:5).
// `burn(kind)` lays something on the pile, where the flames take hold of it and it slowly shrinks.
const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const flameMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, b: { value: 0 } },
  vertexShader: `attribute vec3 at;attribute vec4 k;varying vec2 u;varying float s;uniform float t,b;void main(){u=uv;s=k.z;vec4 c=modelViewMatrix*vec4(at,1.);vec3 up=normalize((modelViewMatrix*vec4(0,1,0,0)).xyz);vec3 side=normalize(cross(up,vec3(0,0,1)));float hh=k.y*(1.+b*.75+.12*sin(t*3.1+k.z*9.));vec3 p=c.xyz+side*(position.x*k.x*(1.+b*.2)+sin(t*1.7+k.z*5.)*uv.y*uv.y*.35)+up*(uv.y*hh);gl_Position=projectionMatrix*vec4(p,1.);}`,
  fragmentShader: `varying vec2 u;varying float s;uniform float t,b;${NOISE}
void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float y=p.y;vec2 q=vec2(p.x*1.6+s*17.,y*2.1-t*(1.5+.35*fract(s*3.7)));float w=fbm(q+vec2(fbm(q*1.4+t*.3)*.9,0.));
float x=abs(p.x+(w-.47)*1.25*y);float body=1.-smoothstep(.0,.95-.78*y,x);float v=body*(1.25-y*1.05)+(w-.5)*1.5*(.35+y);v*=smoothstep(0.,.1,y)*smoothstep(1.,.72,y);float a=smoothstep(.18,.62,v);if(a<.01)discard;
vec3 c=mix(vec3(.75,.06,.005),vec3(1.7,.36,.02),smoothstep(.2,.6,v));c=mix(c,vec3(2.9,1.35,.2),smoothstep(.62,1.15,v));gl_FragColor=vec4(c*a,a*.8);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
const coalMat = () => new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, b: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', transparent: true,
  fragmentShader: `varying vec2 u;uniform float t,b;${NOISE}void main(){vec2 p=(u-.5)*2.;float r=length(p),w=n(p*11.),g=fbm(p*5.+vec2(t*.12,-t*.08));float hot=smoothstep(.42,.75,g)*(1.-r*.7);vec3 c=mix(vec3(.05,.035,.03)*(.6+w),vec3(3.4,.55,.05)*(1.+b),hot*(.6+.6*w));gl_FragColor=vec4(c,smoothstep(1.,.86,r+.1*(w-.5)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
const sparkMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: { value: 0 }, b: { value: 0 } },
  vertexShader: `attribute vec4 k;uniform float t,b;varying float a;void main(){float f=fract(k.x+t*(.16+.2*k.y));vec3 p=position;float r=(1.+f*2.4)*k.w;p.x+=cos(k.z*6.28+f*5.)*r;p.z+=sin(k.z*6.28+f*4.)*r;p.y+=2.+f*(11.+7.*k.y+8.*b);a=sin(f*3.14)*step(k.y,.35+b)*(.6+.4*sin(t*24.+k.x*40.));vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(105./-q.z,1.5,6.);gl_Position=projectionMatrix*q;}`,
  fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5||a<.02)discard;gl_FragColor=vec4(vec3(3.2,.75,.06)*a*(1.-d*1.6),a*.8);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
const KINDS = { flour: ['#efe2c2', '#d9c498'], breads: ['#c79a5a', '#b07c3c'], logs: ['#6b4a2c', '#7a5733'], portion: ['#a86a52', '#c9a184', '#8f4f3f'] };

export function makeFire(spot, extra = []) {
  const g = new THREE.Group(), mats = [], bark = new THREE.MeshStandardMaterial({ color: '#33241a', roughness: 1 }), ends = [], C = []; let seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pile = (x, y, z, n, L, w) => { for (let i = 0; i < n * 3; i++) { const row = Math.floor(i / n), turn = row % 2, o = (i % n - (n - 1) / 2) * w, l = new THREE.Mesh(new THREE.CylinderGeometry(w * .17 * (.8 + r() * .4), w * .19, L * (.88 + r() * .16), 9), bark); l.rotation.set(Math.PI / 2, 0, turn ? Math.PI / 2 : 0); l.rotation.y += 0; l.position.set(x + (turn ? 0 : o), y + w * .2 + row * w * .33, z + (turn ? o : 0)); l.castShadow = l.receiveShadow = true; g.add(l); } };
  const flames = [], add = (x, y, z, wide, tall) => flames.push([x, y, z, wide, tall, r()]);
  const coal = coalMat(); mats.push(coal); const bed = (x, y, z, R) => { const m = new THREE.Mesh(new THREE.CircleGeometry(R, 40).rotateX(-Math.PI / 2), coal); m.position.set(x, y, z); m.renderOrder = 1; g.add(m); };
  bed(spot.x, spot.y + .06, spot.z, 5.6); pile(spot.x, spot.y, spot.z, 4, 8.6, 2.1); bed(spot.x, spot.y + 1.05, spot.z, 3.6);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 3.1 * Math.sqrt(i / 13); add(spot.x + Math.cos(a) * q, spot.y + .7, spot.z + Math.sin(a) * q, 3.1 - q * .25, 8.4 - q * 1.35); }
  for (const e of extra) { bed(e.x, e.y + .05, e.z, 1.7); pile(e.x, e.y, e.z, 3, 2.7, .9); for (let i = 0; i < 4; i++) add(e.x + Math.cos(i * 1.6) * .6, e.y + .3, e.z + Math.sin(i * 1.6) * .6, 1.15, 2.7); }
  { const n = flames.length, q = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(2, 1); q.index = p.index; q.setAttribute('position', p.attributes.position); q.setAttribute('uv', p.attributes.uv); q.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(flames.flatMap(f => f.slice(0, 3))), 3)); q.setAttribute('k', new THREE.InstancedBufferAttribute(new Float32Array(flames.flatMap(f => [f[3], f[4], f[5], 0])), 4)); q.instanceCount = n; const m = new THREE.Mesh(q, flameMat()); m.frustumCulled = false; m.renderOrder = 4; mats.push(m.material); g.add(m); }
  { const n = 130, q = new THREE.BufferGeometry(), at = [], k = []; for (let i = 0; i < n; i++) { at.push(spot.x, spot.y, spot.z); k.push(r(), r(), r(), .5 + r()); } q.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); q.setAttribute('k', new THREE.Float32BufferAttribute(k, 4)); const m = new THREE.Points(q, sparkMat()); m.frustumCulled = false; m.renderOrder = 5; mats.push(m.material); g.add(m); }
  const blob = document.createElement('canvas'); blob.width = blob.height = 64; { const q = blob.getContext('2d'), k = q.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.4, 'rgba(255,255,255,.45)'); k.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = k; q.fillRect(0, 0, 64, 64); }
  const tex = new THREE.CanvasTexture(blob), smoke = Array.from({ length: 52 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); m.userData = { p: i / 52, a: i * 2.4 }; m.renderOrder = 2; g.add(m); return m; });
  const light = new THREE.PointLight('#ff9a50', 50, 50, 1.6); light.position.set(spot.x, spot.y + 6, spot.z); g.add(light); const laid = []; let now = 0;
  return { group: g, boost: 0, laid,
    burn(kind = 'portion') { const c = KINDS[kind] || KINDS.portion, q = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = .5 + r() * .45, m = new THREE.Mesh(kind === 'logs' ? new THREE.CylinderGeometry(.28, .3, 4, 9).rotateZ(Math.PI / 2) : new THREE.IcosahedronGeometry(s, 1).scale(1.35, .62, .9), new THREE.MeshStandardMaterial({ color: c[i % c.length], roughness: .75, emissive: '#ff4a0a', emissiveIntensity: 0 })); m.position.set((r() - .5) * 2.6, r() * .4, (r() - .5) * 2.2); m.rotation.y = r() * 6; m.castShadow = true; q.add(m); } q.position.set(spot.x, spot.y + 2.2, spot.z + 1.2); q.userData.at = now; q.userData.of = q.children.map(m => m.material.color.clone()); g.add(q); laid.push(q); if (laid.length > 4) g.remove(laid.shift()); },
    update(t) { now = t; for (const m of mats) { m.uniforms.t.value = t % 1000; m.uniforms.b.value = Math.min(1.4, this.boost); }
      for (const q of [...laid]) { const k = (t - q.userData.at) / 45; if (k > 1 || k < 0) { g.remove(q); laid.splice(laid.indexOf(q), 1); continue; } q.children.forEach((m, i) => { const c = Math.min(1, k * 2.6); m.material.color.copy(q.userData.of[i]).lerp(new THREE.Color('#17100c'), c); m.material.emissiveIntensity = Math.sin(Math.min(1, k * 1.4) * Math.PI) * (1.1 + .5 * Math.sin(t * 6 + i * 2)); }); q.scale.set(1 - k * .35, 1 - k * .8, 1 - k * .35); }
      for (const m of smoke) { const u = m.userData, f = (u.p + t * .035) % 1, sway = Math.sin(t * .35 - f * 2.2) * f * f * 7; m.position.set(spot.x + Math.cos(u.a) * (.8 + f * 1.4) + sway, spot.y + 9 + f * 175, spot.z + Math.sin(u.a) * (.8 + f * 1.4)); m.scale.setScalar(5.5 + f * 8); m.material.color.setScalar(.5 + f * .32); m.material.opacity = (1 - f * f) * (.55 + .25 * Math.min(1, this.boost)) * Math.min(1, f * 30); }
      light.intensity = (45 + Math.sin(t * 11) * 9 + Math.sin(t * 17.3) * 7) * (1 + this.boost * .8); } };
}
