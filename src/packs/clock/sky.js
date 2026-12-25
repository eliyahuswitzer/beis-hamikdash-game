// The light of every hour: where the sun and the moon stand, the colors of the sky, and how bright everything is.
import { SEASON } from './data.js';
const LAT = 31.78 * Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// The direction of the sun as [east, up, south]. Every season has twelve hours of day, so a longer day only makes them longer.
export function sunAt(hour, day) {
  const d = (SEASON[day] || 0) * Math.PI / 180, half = Math.acos(clamp(-Math.tan(LAT) * Math.tan(d), -1, 1)), h = ((hour + 6) % 24 + 24) % 24 - 6; // -6 to 18
  const a = h <= 12 && h >= 0 ? (h - 6) / 6 * half : h < 0 ? -half + h / 6 * (Math.PI - half) : half + (h - 12) / 6 * (Math.PI - half);
  return [-Math.cos(d) * Math.sin(a), Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(a), Math.sin(LAT) * Math.cos(d) * Math.cos(a) - Math.cos(LAT) * Math.sin(d)];
}
const FRAGMENT = `varying vec3 d; uniform vec3 sunD, moonD; uniform float t, day, dusk, dark;
  float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
  void main(){ vec3 v = normalize(d); float y = max(v.y, 0.), s = max(dot(v, sunD), 0.), side = clamp(dot(normalize(v.xz + 1e-5), normalize(sunD.xz + 1e-5)) * .5 + .5, 0., 1.); // rounding can bring it a hair below 0, and then pow() draws a black line opposite the sun
    vec3 noon = mix(mix(vec3(.86,.80,.68), vec3(.10,.31,.66), pow(y, .38)), vec3(.07,.21,.52), smoothstep(.3, 1., y));
    vec3 rose = mix(mix(vec3(.42,.34,.42), vec3(1.25,.55,.22), pow(side, 2.5)), vec3(.13,.2,.42), pow(y, mix(.4, .62, side)));
    vec3 night = mix(vec3(.040,.058,.115), vec3(.008,.015,.045), pow(y, .5));
    vec3 c = mix(mix(night, noon, day), rose * mix(.25, 1., smoothstep(-.3, -.02, sunD.y)), dusk);
    float up = smoothstep(-.12, .02, sunD.y); c += mix(vec3(1.,.42,.14), vec3(1.,.78,.48), day) * (pow(s, 6.)*.16 + pow(s, 60.)*.3) * up;
    float cover = 0.;
    if (v.y > .02) { vec2 q = v.xz / (v.y + .16) * 1.5 + t * .004; float den = fb(q + fb(q * 2.3) * .35), k = smoothstep(.5, .82, den) * smoothstep(.02, .24, v.y), lit = clamp((den - fb(q + sunD.xz * .22 + fb(q * 2.3) * .35)) * 3.2 + .55, 0., 1.);
      vec3 cloud = mix(mix(vec3(.030,.040,.075), mix(vec3(.56,.60,.68), vec3(1.12,1.05,.95), lit), day), mix(vec3(.26,.22,.32), vec3(1.3,.58,.34), lit * (.35 + .65 * side)) * mix(.2, 1., up), dusk); c = mix(c, cloud * (.95 + .5 * pow(s, 8.) * up), k * .85); cover = k;
      float ci = smoothstep(.55, .95, fb(q * vec2(.6, 3.) + 20.)) * smoothstep(.1, .5, v.y); c = mix(c, vec3(1.) * mix(.06, 1., max(day, dusk * .7)), ci * .22); }
    if (dark > .02 && v.y > 0.) { vec3 q = v * 130., i = floor(q); float r = h(i.xy + i.z * 17.31), m = smoothstep(.42, .08, length(fract(q) - .5)); c += vec3(.85,.92,1.1) * step(.985, r) * m * (.35 + 1.6 * fract(r * 911.)) * dark * (1. - cover) * smoothstep(0., .2, v.y); }
    { float m = dot(v, moonD), g = max(m, 0.); c += (vec3(.95,.95,.86) * smoothstep(.99985, .99991, m) * 1.7 * (1. - cover * .7) + vec3(.16,.2,.32) * pow(g, 90.) * .5) * dark; }
    c += mix(vec3(1.,.5,.2), vec3(1.,.9,.7), day) * smoothstep(.9994, .9998, s) * 9. * up; gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
export function makeLight(w) {
  const { THREE, scene } = w, find = f => scene.children.find(f), sun = find(o => o.isDirectionalLight), hemi = find(o => o.isHemisphereLight), sky = find(o => o.material?.uniforms?.sun && o.material.side === THREE.BackSide);
  if (!sun || !hemi || !sky) { console.error('The clock did not find the sun or the sky.'); return { set() {}, built() {} }; }
  const un = sky.material.uniforms, dir = un.sun.value; // the engine puts the shadows by this same direction
  Object.assign(un, { sunD: { value: dir.clone() }, moonD: { value: dir.clone() }, day: { value: 1 }, dusk: { value: 0 }, dark: { value: 0 } }); sky.material.fragmentShader = FRAGMENT; sky.material.needsUpdate = true;
  const C = s => new THREE.Color(s), mix = (out, night, dusk, noon, d, r) => out.copy(night).lerp(noon, d).lerp(dusk, r);
  const SUN = [C('#ff8a3c'), C('#ffdcaa')], MOON = C('#8fa6e6'), TOP = [C('#5f78bd'), C('#c3a9bd'), C('#e8e0d4')], LOW = [C('#2b2f45'), C('#a47660'), C('#d0ab78')], FOG = [C('#0d1429'), C('#b08a80'), C('#d6ccb4')];
  let last = null, lamp = null, now = 3;
  // The fire on the Mizbeach lights the Azarah at night. It is one light at any hour, since another one would mean new shaders.
  const built = () => { const f = w.plan?.spots.altarFire; lamp = null; if (f) scene.traverse(o => { if (o.isPointLight && Math.abs(o.position.x - f.x) < .1 && Math.abs(o.position.z - f.z) < .1 && o.position.y > f.y) lamp = o; }); if (lamp) lamp.userData.c = lamp.color.clone(); last = null; set(now); };
  function set(hour, force) {
    now = hour; if (!force && last != null && Math.abs(hour - last) < .012) return; last = hour;
    const id = w.choice.day.id, [x, y, z] = sunAt(hour, id), [mx, my, mz] = sunAt(hour + 12, id), day = smooth(-.03, .24, y), dusk = Math.exp(-(((y - .015) / .13) ** 2)) * (1 - day * .45), dark = 1 - smooth(-.26, -.07, y);
    un.sunD.value.set(x, y, z); un.moonD.value.set(mx, my, mz); un.day.value = day; un.dusk.value = dusk; un.dark.value = dark;
    const up = y > -.012; if (up) { dir.set(x, Math.max(y, .05), z).normalize(); sun.intensity = 4.1 * smooth(-.012, .3, y) ** .7; sun.color.copy(SUN[0]).lerp(SUN[1], smooth(0, .42, y)); } else { dir.set(mx, Math.max(my, .42), mz).normalize(); sun.intensity = 1.05 * smooth(.03, .3, -y); sun.color.copy(MOON); }
    mix(hemi.color, TOP[0], TOP[1], TOP[2], day, dusk); mix(hemi.groundColor, LOW[0], LOW[1], LOW[2], day, dusk); hemi.intensity = .62 + .23 * day + .24 * dusk; scene.environmentIntensity = .05 + .27 * day + .12 * dusk;
    if (scene.fog) mix(scene.fog.color, FOG[0], FOG[1], FOG[2], day, dusk);
    if (lamp) { lamp.color.copy(lamp.userData.c).multiplyScalar(1 + 15 * dark); lamp.distance = 50 + 80 * dark; }
  }
  return { set, built };
}
