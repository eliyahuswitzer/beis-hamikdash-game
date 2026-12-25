import * as THREE from '../../vendor/three.module.min.js';
// Everything between the scene and the screen: contact shadows from depth, glow, film tone curve, colour grade and a little grain.
// Quality 2 has all of it, 1 leaves out the contact shadows, 0 draws straight to the screen.
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Post {
  constructor(gl, scene, cam) {
    this.gl = gl; this.scene = scene; this.cam = cam; this.quality = 2; this.exposure = 1; this.time = 0;
    const half = o => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o }), mat = (fs, un) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false });
    this.main = half({ depthBuffer: true, samples: 4 }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.ao = half({ type: THREE.UnsignedByteType }); this.ao2 = half({ type: THREE.UnsignedByteType }); this.mips = Array.from({ length: 5 }, () => half()); this.ups = Array.from({ length: 4 }, () => half());
    this.aoMat = mat(`varying vec2 u; uniform sampler2D depth; uniform mat4 proj, inv; uniform vec2 px; uniform float near, far;
      float lin(vec2 p){ float z = texture2D(depth, p).x * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
      vec3 pos(vec2 p){ float z = lin(p); return vec3((p * 2. - 1.) * vec2(inv[0][0], inv[1][1]) * z + vec2(inv[3][0], inv[3][1]) * z * 0., -z); }
      void main(){ vec3 P = pos(u); if (-P.z > 260.) { gl_FragColor = vec4(1.); return; }
        vec3 r = pos(u + vec2(px.x, 0.)) - P, l = P - pos(u - vec2(px.x, 0.)), t = pos(u + vec2(0., px.y)) - P, b = P - pos(u - vec2(0., px.y)); vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
        float a = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) * 6.2832, s = 0.; float R = clamp(-P.z * .09, 1.1, 5.), k = R * proj[1][1] * .5 / -P.z; k = min(k, .22);
        for (int i = 0; i < 14; i++) { float f = (float(i) + .5) / 14., g = a + float(i) * 2.39996; vec2 o = vec2(cos(g) * px.x / px.y, sin(g)) * k * f * f; o = vec2(cos(g) * (px.x / px.y), sin(g)) * k * mix(f, f * f, .6); vec3 d = pos(u + o) - P; float L = length(d); s += max(0., dot(N, d) / (L + 1e-4) - .06 - .0012 * -P.z) * smoothstep(R * 1.6, R * .2, L); }
        gl_FragColor = vec4(vec3(clamp(1. - s / 14. * 2.5, 0., 1.)), 1.); }`, { depth: this.main.depthTexture, proj: cam.projectionMatrix, inv: cam.projectionMatrixInverse, px: new THREE.Vector2(), near: .1, far: 1 });
    this.blur = mat(`varying vec2 u; uniform sampler2D map, depth; uniform vec2 dir; uniform float near, far; float lin(vec2 p){ float z = texture2D(depth, p).x * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
      void main(){ float z = lin(u), s = 0., w = 0.; for (int i = -3; i <= 3; i++) { vec2 p = u + dir * float(i); float k = exp(-abs(lin(p) - z) * 14. / z * 2.) * (4. - abs(float(i))); s += texture2D(map, p).x * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }`, { map: null, depth: this.main.depthTexture, dir: new THREE.Vector2(), near: .1, far: 1 });
    this.down = mat(`varying vec2 u; uniform sampler2D map; uniform vec2 px; uniform float cut; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec3 s = min(texture2D(map, u + px * (vec2(i & 1, i >> 1) * 2. - 1.)).rgb, vec3(24.)); c += cut > 0. ? s * smoothstep(cut, cut * 2.4, max(s.r, max(s.g, s.b))) : s; } gl_FragColor = vec4(c / 4., 1.); }`, { map: null, px: new THREE.Vector2(), cut: 0 });
    this.up = mat(`varying vec2 u; uniform sampler2D map, add; uniform vec2 px; void main(){ vec3 c = texture2D(map, u).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 d = vec2(i & 1, i >> 1) * 2. - 1.; c += texture2D(map, u + px * d).rgb + texture2D(map, u + px * (i < 2 ? vec2(d.x, 0.) : vec2(0., d.x))).rgb * 2.; } gl_FragColor = vec4(c / 16. + texture2D(add, u).rgb, 1.); }`, { map: null, add: null, px: new THREE.Vector2() });
    this.final = mat(`varying vec2 u; uniform sampler2D map, ao, glow; uniform float exposure, time, useAO; uniform vec2 size;
      vec3 fit(vec3 v){ vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; return a / b; }
      void main(){ vec3 c = texture2D(map, u).rgb; float o = mix(1., texture2D(ao, u).x, useAO); float lum = dot(c, vec3(.3, .6, .1)); c *= mix(vec3(o), vec3(1.), smoothstep(1.2, 4., lum)) * mix(vec3(1.05, 1., .96), vec3(1.), o); c += texture2D(glow, u).rgb * .05; vec2 v = (u - .5) * vec2(min(1.2, size.x / size.y), 1.); c *= 1. - dot(v, v) * .38;
        c *= exposure / .6; c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c; c = fit(c); c = clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.);
        float g = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(g), c, .98); c = mix(c * vec3(.965, .99, 1.05), c * vec3(1.025, 1., .965), smoothstep(.05, .6, g)); // cool shade, warm sun
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (fract(sin(dot(gl_FragCoord.xy + fract(time) * 61., vec2(12.9898, 78.233))) * 43758.5) - .5) * .014; gl_FragColor = vec4(c, 1.); }`, { map: null, ao: null, glow: null, exposure: 1, time: 0, useAO: 1, size: new THREE.Vector2() });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.final); this.quad.frustumCulled = false; this.stage = new THREE.Scene(); this.stage.add(this.quad); this.eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  size(w, h, ratio) { const W = Math.max(2, Math.round(w * ratio)), H = Math.max(2, Math.round(h * ratio)); this.w = W; this.h = H; if (this.quality) { this.main.samples = this.quality > 1 ? 4 : 2; this.main.setSize(W, H); } const s = d => [Math.max(2, W >> d), Math.max(2, H >> d)]; this.ao.setSize(...s(1)); this.ao2.setSize(...s(1)); this.mips.forEach((m, i) => m.setSize(...s(i + 1))); this.ups.forEach((m, i) => m.setSize(...s(i + 1))); }
  pass(mat, to) { this.quad.material = mat; this.gl.setRenderTarget(to); this.gl.render(this.stage, this.eye); }
  // Builds the programs of the graphics card for everything in the scene, side by side and without holding up the page. Without this the first picture builds them one after another, and the page stands still.
  // They have to be made for the same target and tone curve as in render(), or they would be made again there.
  warm(most = 20000) {
    const { gl, scene, cam, quad } = this, was = gl.getRenderTarget(), tone = gl.toneMapping, jobs = new Set(), make = (what, eye) => { for (const m of gl.compile(what, eye)) jobs.add(m); }; try {
      gl.toneMapping = this.quality ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; gl.setRenderTarget(this.quality ? this.main : null); make(scene, cam);
      if (this.quality) { gl.setRenderTarget(this.ao); for (const m of [this.down, this.up, ...(this.quality > 1 ? [this.aoMat, this.blur] : [])]) { quad.material = m; make(this.stage, this.eye); } gl.setRenderTarget(null); quad.material = this.final; make(this.stage, this.eye); }
    } catch (e) { console.error(e); } finally { gl.setRenderTarget(was); gl.toneMapping = tone; }
    // A material that was thrown away in the meantime has no program any more, and nobody waits for it.
    const until = performance.now() + most; return new Promise(ok => { const look = () => { for (const m of jobs) { const p = gl.properties.get(m).currentProgram; if (!p || p.isReady()) jobs.delete(m); } if (jobs.size && performance.now() < until) setTimeout(look, 10); else ok(this.upload(until)); }; setTimeout(look, 10); });
  }
  // Sends the pictures on the walls and floors to the graphics card one at a time, with a pause after each, because all of them in the first picture hold up the page.
  async upload(until) {
    const all = new Set(); this.scene.traverse(o => { if (o.material) for (const m of [o.material].flat()) for (const k in m) if (m[k]?.isTexture) all.add(m[k]); });
    for (const t of all) { const i = t.image; if (performance.now() > until) return; if (t.isRenderTargetTexture || !t.version || !i || i.complete === false || this.gl.properties.get(t).__version === t.version) continue; this.gl.initTexture(t); await new Promise(ok => setTimeout(ok, 0)); }
  }
  render() {
    const { gl, cam } = this, set = (m, o) => { for (const k in o) { const u = m.uniforms[k]; Array.isArray(o[k]) ? u.value.set(...o[k]) : u.value = o[k]; } return m; }, auto = gl.info.autoReset;
    if (!this.quality) { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = this.exposure; gl.setRenderTarget(null); return gl.render(this.scene, cam); }
    gl.toneMapping = THREE.NoToneMapping; gl.setRenderTarget(this.main); gl.render(this.scene, cam); gl.info.autoReset = false; const shadows = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false;
    if (this.quality > 1) { const nf = { near: cam.near, far: cam.far }; this.pass(set(this.aoMat, { ...nf, px: [1 / this.ao.width, 1 / this.ao.height] }), this.ao); this.pass(set(this.blur, { ...nf, map: this.ao.texture, dir: [1 / this.ao.width, 0] }), this.ao2); this.pass(set(this.blur, { map: this.ao2.texture, dir: [0, 1 / this.ao.height] }), this.ao); }
    let src = this.main; this.mips.forEach((m, i) => { this.pass(set(this.down, { map: src.texture, px: [.5 / m.width, .5 / m.height], cut: i ? 0 : 2.2 }), m); src = m; }); for (let i = 3; i >= 0; i--) { this.pass(set(this.up, { map: src.texture, add: this.mips[i].texture, px: [1 / src.width, 1 / src.height] }), this.ups[i]); src = this.ups[i]; }
    this.pass(set(this.final, { map: this.main.texture, ao: this.ao.texture, glow: src.texture, exposure: this.exposure, time: this.time, useAO: this.quality > 1 ? 1 : 0, size: [this.w, this.h] }), null); gl.info.autoReset = auto; gl.shadowMap.autoUpdate = shadows;
  }
}
