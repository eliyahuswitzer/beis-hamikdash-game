// The Heichal's outer walls as cut marble: rows of white blocks standing out and rows of blue-green blocks standing back (Bava Basra 4a, Sukkah 51b).
// The pattern follows the real rows of the Bayis Sheini, which are four amos high, so it is only switched on there. Until the pictures are loaded, and in other buildings, the plain stone stays.
const HEAD = 'uniform sampler2D uWhite, uSea; uniform float uCut;\n';
// h runs along the wall. Every block takes its own piece of the picture, so the veins stop at the joints.
const BLOCK = `vec4 cutBlock(sampler2D pic, float h, float row, float y, float high, float wide) {
    float at = (h + row * 2.83) / wide, id = floor(at), side = min(fract(at), 1. - fract(at)) * wide, edge = min(y, high - y);
    vec4 c = texture2D(pic, vec2(h, vW.y) * .068 + vec2(h3(vec3(id, row, 1.7)), h3(vec3(id, row, 5.3))));
    float joint = max(1. - smoothstep(.025, .075, side), 1. - smoothstep(.025, .075, edge));
    c.rgb *= (.95 + .1 * h3(vec3(id, row, 9.1))) * mix(vec3(.98, .99, 1.005), vec3(1.02, 1., .98), h3(vec3(id, row, 13.7))) * (1. - .24 * joint); return c; }\n`;
const WHITE = `if (uCut > .5) { float y = vW.y - 23. + 400., row = floor(y / 4.), in4 = mod(y, 4.), h = abs(vWN.x) > .5 ? vW.z : vW.x;
    bool sea = vW.x < -76.2 && in4 > 3.; // on the front the white rows are separate stones, and the wall behind them shows between
    diffuseColor *= sea ? cutBlock(uSea, h, row + .5, in4 - 3., 1., 4.8) : cutBlock(uWhite, h, row, min(in4, 3.), 3., 6.4);
  } else {
    #include <map_fragment>
  }`;
const SEA = `if (uCut > .5) { float y = vW.y - 23. + 400., row = floor(y / 4.), in4 = mod(y, 4.), h = abs(vWN.x) > .5 ? vW.z : vW.x;
    diffuseColor.rgb = in4 > 3. ? cutBlock(uSea, h, row * 3. + 2., in4 - 3., 1., 4.8).rgb : cutBlock(uSea, h, row * 3. + step(1.5, in4), mod(in4, 1.5), 1.5, 4.8).rgb;
  } else {
    #include <map_fragment>
  }`;

export function marble(w) {
  const { THREE, mats } = w, loader = new THREE.TextureLoader(), u = { uWhite: { value: null }, uSea: { value: null }, uCut: { value: 0 } }; let ready = false, here = false, used = [];
  const load = n => loader.loadAsync(`textures-ea95154e81/${n}.webp`).then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = mats.heichal.map.anisotropy; return t; });
  const kinds = [[mats.heichal, WHITE], [mats.blue, SEA]].map(([m, code]) => {
    const before = m.onBeforeCompile, key = m.customProgramCacheKey() + '/marble-' + (code === SEA);
    const after = s => { before(s); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n' + HEAD + BLOCK).replace('#include <map_fragment>', code); };
    return { m, before, after, key: () => key };
  });
  // The builder makes its own copies of a material, which carry its shader along, so they are found by that.
  const find = () => {
    const all = new Set(kinds.map(k => k.m)); w.scene.traverse(o => { for (const m of [o.material].flat()) if (m) all.add(m); }); used = [];
    for (const m of all) for (const k of kinds) if (m.onBeforeCompile === k.before || m.onBeforeCompile === k.after) {
      used.push(m); if (m.onBeforeCompile === k.before) { m.onBeforeCompile = k.after; m.customProgramCacheKey = k.key; m.needsUpdate = true; }
    }
  };
  const set = () => { const on = ready && here; u.uCut.value = on ? 1 : 0; for (const m of used) { m.roughness = on ? .6 : .3; if (m.normalMap) m.normalScale.setScalar(on ? 0 : .8); } };
  return { show(on) {
    here = on; find(); set();
    if (on && !ready) Promise.all([load('marble-white'), load('marble-sea')]).then(([a, b]) => { u.uWhite.value = a; u.uSea.value = b; ready = true; set(); }, e => console.warn('scenery:', e));
  } };
}
