// Movements of the whole body, in the format of GESTURES in motion.js, which takes them in. `stand` marks those that end when he starts to walk.
// Coordinates in armTo() are upright-spine cm: [forward (+x), up (+y), out to that hand's side].
// Bones in b: hips, spine, head, aL fL hL, aR fR hR, lL sL ftL, lR sR ftR.
// Rotation conventions (he faces +x, +y up, +z right):
//   rotation.z: minus bends spine/head forward, plus swings thigh forward & lifts toes up
//   rotation.y: plus turns left (-z), minus turns right (+z)
//   rotation.x: plus tilts right (+z), minus tilts left (-z)

const { sin, cos, max, min, PI } = Math;
const CM = 1 / 51.3;
const TAU = PI * 2;

const clamp01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const sm = x => { x = clamp01(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t;
const seg = (k, a, b) => sm((k - a) / (b - a));
const win = (k, a, b, ri = .15, ro = ri) => sm((k - a) / ri) * (1 - sm((k - (b - ro)) / ro));
const pulse = (k, a, b) => {
  if (k <= a || k >= b) return 0;
  return 0.5 - 0.5 * cos(TAU * (k - a) / (b - a));
};
const absSin = x => { const v = sin(x); return v < 0 ? -v : v; };

// Natural hanging hand position at rest in spine-local cm (clears tunic/mantle hips cleanly).
const REST_X = 10, REST_Y = 86, REST_Z = 18.5;

// Pre-allocated scratch buffers so motion functions allocate zero objects per frame.
const _L = [0, 0, 0], _R = [0, 0, 0];
const _P = { hx: 0, hy: 91.4, hz: 0, hrx: 0, hry: 0, hrz: 0, srx: 0, sry: 0, srz: 0 };

function setVec(out, x, y, z) { out[0] = x; out[1] = y; out[2] = z; return out; }

function handBlend(out, x, y, z, w) {
  out[0] = mix(REST_X, x, w);
  out[1] = mix(REST_Y, y, w);
  out[2] = mix(REST_Z, z, w);
  return out;
}

// Exact vertical reach in cm from hips pivot to lowest point of a foot (heel or ball).
// Matches sculpted bone lengths in heads.js: hip-to-thigh 4, thigh [1,-41], shin [-4,-39], foot sole 8.
function dyLeg(th, kn, ft) {
  const sh = th - kn;
  const p = sh + ft;
  const ankle = 41 * cos(th) - sin(th) + 39 * cos(sh) + 4 * sin(sh);
  const foot = max(8 * cos(p) + 5 * sin(p), 8 * cos(p) - 11 * sin(p));
  return 4 + ankle + foot;
}

function dyKneeFloor(th) {
  return 4 + 41 * cos(th) - sin(th) + 6.5;
}

function dyAnkleFloor(th, kn) {
  const sh = th - kn;
  return 4 + 41 * cos(th) - sin(th) + 39 * cos(sh) + 4 * sin(sh) + 7.0;
}

function dxAnkle(th, kn) {
  const sh = th - kn;
  return 41 * sin(th) + cos(th) + 39 * sin(sh) - 4 * cos(sh);
}

// Inverse-transforms a world target [wx, wy, wz] (cm) into armTo() spine-local coords
// given hips/spine state in _P (Three.js XYZ Euler order). Zero allocations.
function worldToSpine(out, left, wx, wy, wz, P) {
  let vx = wx - P.hx, vy = wy - P.hy, vz = wz - P.hz;
  let c, s, t;
  if (P.hrx) { c = cos(-P.hrx); s = sin(-P.hrx); t = vy * c - vz * s; vz = vy * s + vz * c; vy = t; }
  if (P.hry) { c = cos(-P.hry); s = sin(-P.hry); t = vx * c + vz * s; vz = -vx * s + vz * c; vx = t; }
  if (P.hrz) { c = cos(-P.hrz); s = sin(-P.hrz); t = vx * c - vy * s; vy = vx * s + vy * c; vx = t; }
  vx += 1; vy -= 10;
  if (P.srx) { c = cos(-P.srx); s = sin(-P.srx); t = vy * c - vz * s; vz = vy * s + vz * c; vy = t; }
  if (P.sry) { c = cos(-P.sry); s = sin(-P.sry); t = vx * c + vz * s; vz = -vx * s + vz * c; vx = t; }
  if (P.srz) { c = cos(-P.srz); s = sin(-P.srz); t = vx * c - vy * s; vy = vx * s + vy * c; vx = t; }
  out[0] = vx - 1;
  out[1] = vy + 102;
  out[2] = left ? -vz : vz;
  return out;
}

function toVal(cur, target, wq) { return cur + (target - cur) * wq; }

function applyLegs(b, wq, thL, knL, ftL, thR, knR, ftR, hxCm, hzCm, hrx, hry, hrz, srx, sry, srz, hyOverride) {
  const hy = hyOverride !== undefined ? hyOverride : max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5;
  b.hips.position.x = toVal(b.hips.position.x, hxCm * CM, wq);
  b.hips.position.y = toVal(b.hips.position.y, hy * CM, wq);
  b.hips.position.z = toVal(b.hips.position.z, hzCm * CM, wq);
  b.hips.rotation.x = toVal(b.hips.rotation.x, hrx, wq);
  b.hips.rotation.y = toVal(b.hips.rotation.y, hry, wq);
  b.hips.rotation.z = toVal(b.hips.rotation.z, hrz, wq);
  b.lL.rotation.x = toVal(b.lL.rotation.x, -hrx, wq);
  b.lR.rotation.x = toVal(b.lR.rotation.x, -hrx, wq);
  b.lL.rotation.z = toVal(b.lL.rotation.z, thL - hrz, wq);
  b.lR.rotation.z = toVal(b.lR.rotation.z, thR - hrz, wq);
  b.sL.rotation.z = toVal(b.sL.rotation.z, -knL, wq);
  b.sR.rotation.z = toVal(b.sR.rotation.z, -knR, wq);
  b.ftL.rotation.z = toVal(b.ftL.rotation.z, ftL, wq);
  b.ftR.rotation.z = toVal(b.ftR.rotation.z, ftR, wq);
  b.spine.rotation.x = toVal(b.spine.rotation.x, srx, wq);
  b.spine.rotation.y = toVal(b.spine.rotation.y, sry, wq);
  b.spine.rotation.z = toVal(b.spine.rotation.z, srz, wq);
}

// ============================================================================
// Shared world-space pose evaluators (shared between L, R, and body; zero alloc)
// ============================================================================

// 1. liftbowl
function poseLiftBowl(k) {
  const act = win(k, 0, 1, .10, .14);
  const dn = seg(k, .06, .32) * (1 - seg(k, .44, .82));
  const take = pulse(k, .30, .50);
  const spDn = seg(k, .08, .33) * (1 - seg(k, .48, .85));
  const thL = .015 + .92 * dn + .05 * take;
  const knL = .03 + 1.38 * dn + .08 * take;
  const ftL = knL - thL;
  const thR = .015 + .98 * dn + .05 * take;
  const knR = .03 + 1.44 * dn + .08 * take;
  const ftR = knR - thR;
  const hy = max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5;
  const hx = -(dxAnkle(thL, knL) + 3) * .88;
  _P.hx = hx; _P.hy = hy; _P.hz = 1.4 * sin(k * PI) * act;
  _P.hrx = .02 * dn; _P.hry = .03 * dn; _P.hrz = -.34 * dn;
  _P.srx = -.02 * dn; _P.sry = -.03 * dn;
  _P.srz = -.50 * spDn + .035 * pulse(k, .78, .94) + .02 * pulse(k, .02, .12);
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.dn = dn; _P.spDn = spDn; _P.take = take; _P.act = act;
  return _P;
}

// 3. pourlow
function posePourLow(k) {
  const act = win(k, 0, 1, .12, .15);
  const lean = seg(k, .10, .34) * (1 - seg(k, .74, .92));
  const dip = seg(k, .24, .48) * (1 - seg(k, .73, .90));
  const thL = .015 + .38 * lean;
  const knL = .03 + .58 * lean;
  const ftL = knL - thL;
  const thR = .015 + .52 * lean;
  const knR = .03 + .72 * lean;
  const ftR = knR - thR;
  const hy = max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5;
  const hx = -(dxAnkle(thL, knL) + 3) * .68 + 4 * dip;
  _P.hx = hx; _P.hy = hy; _P.hz = -1.6 * lean;
  _P.hrx = .03 * lean; _P.hry = -.08 * lean; _P.hrz = -.20 * lean;
  _P.srx = -.06 * dip; _P.sry = -.09 * lean; _P.srz = -.36 * lean - .18 * dip;
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.lean = lean; _P.dip = dip; _P.act = act;
  return _P;
}

// 5. shovel (world-space so long coal-pan shaft push -> lever-down -> lift reads dramatically!)
function poseShovelCoals(k) {
  const act = win(k, 0, 1, .08, .12);
  const stance = seg(k, .04, .18) * (1 - seg(k, .84, .98));
  const push = seg(k, .15, .36) * (1 - seg(k, .41, .58));
  const lever = seg(k, .40, .58) * (1 - seg(k, .60, .77));
  const lift = seg(k, .58, .80) * (1 - seg(k, .84, .98));
  const impact = pulse(k, .34, .42);
  const thL = .015 + .36 * stance + .26 * push - .12 * lever - .12 * lift;
  const knL = .03 + .52 * stance + .36 * push - .18 * lever - .18 * lift;
  const ftL = knL - thL;
  const thR = .015 - .18 * stance - .14 * push + .26 * lever + .08 * lift;
  const knR = .03 + .24 * stance + .06 * push + .40 * lever - .10 * lift;
  const ftR = knR - thR;
  const hy = max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5;
  const hx = -2 * stance + 9 * push - 9 * lever + 1 * lift;
  _P.hx = hx; _P.hy = hy; _P.hz = -1.5 * push + 2.8 * lever;
  _P.hrx = .03 * lever; _P.hry = -.24 * stance - .06 * push + .09 * lever;
  _P.hrz = -.08 * stance - .12 * push + .08 * lever;
  _P.srx = -.04 * lever; _P.sry = -.18 * stance - .08 * push + .10 * lever;
  _P.srz = -.12 * stance - .30 * push + .24 * lever + .06 * lift - .04 * impact;
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.stance = stance; _P.push = push; _P.lever = lever; _P.lift = lift; _P.act = act;
  return _P;
}

// 7. rinse
function poseWash(k) {
  const act = win(k, 0, 1, .16, .16);
  const dn = seg(k, .05, .28) * (1 - seg(k, .72, .95));
  const rubPhase = seg(k, .25, .75);
  const rubActive = win(k, .22, .78, .08, .08);
  const sway = sin(rubPhase * TAU * 3.5) * rubActive;
  const thL = .015 + 1.22 * dn + .04 * sway;
  const knL = .03 + 1.90 * dn + .05 * sway;
  const ftL = knL - thL;
  const thR = .015 + 1.22 * dn - .04 * sway;
  const knR = .03 + 1.90 * dn - .05 * sway;
  const ftR = knR - thR;
  const hy = max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.4;
  const hx = -(dxAnkle(thL, knL) + 3) * .95;
  _P.hx = hx; _P.hy = hy; _P.hz = 1.4 * sway;
  _P.hrx = .025 * sway; _P.hry = .04 * sway; _P.hrz = -.70 * dn;
  _P.srx = -.04 * sway; _P.sry = -.05 * sway;
  _P.srz = -1.06 * dn + .07 * cos(rubPhase * TAU * 3.5) * rubActive;
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.dn = dn; _P.rubPhase = rubPhase; _P.rubActive = rubActive; _P.act = act;
  return _P;
}

// 10. push
function posePushDoor(k) {
  const act = win(k, 0, 1, .10, .14);
  const brace = seg(k, .04, .22) * (1 - seg(k, .82, .98));
  const strain = seg(k, .18, .38) * (1 - seg(k, .78, .94));
  const give = seg(k, .36, .78) * (1 - seg(k, .84, .98));
  const thL = .015 + .50 * brace + .18 * give;
  const knL = .03 + .68 * brace + .16 * give;
  const ftL = knL - thL;
  const thR = .015 - .32 * brace - .16 * give;
  const knR = .03 + .24 * brace - .08 * give;
  const ftR = .015 - .14 * brace - .14 * give;
  const hy = max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5;
  const hx = -6 * brace + 12 * give;
  const quiver = sin(k * 92) * .006 * strain * (1 - give * .6);
  _P.hx = hx; _P.hy = hy; _P.hz = -.8 * brace;
  _P.hrx = .03 * brace; _P.hry = .07 * brace; _P.hrz = -.14 * brace - .08 * give;
  _P.srx = -.03 * brace; _P.sry = -.07 * brace;
  _P.srz = -.20 * brace - .10 * strain - .09 * give + quiver;
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.brace = brace; _P.strain = strain; _P.give = give; _P.act = act;
  return _P;
}

// 15. bowdown
function poseBowDown(k) {
  const act = win(k, 0, 1, .06, .08);
  const kneel = seg(k, .04, .23) * (1 - seg(k, .75, .96));
  const hands = seg(k, .20, .35) * (1 - seg(k, .60, .75));
  const prone = seg(k, .33, .48) * (1 - seg(k, .56, .69));
  const stepUp = pulse(k, .72, .95);
  const midDesc = pulse(k, .03, .23);
  const midRise = pulse(k, .75, .96);

  let hx = -6 * kneel - 10 * hands * (1 - prone) - 10 * prone + 4 * stepUp;
  let hrz = -.08 * kneel - .84 * hands * (1 - prone) - 1.48 * prone - .22 * midRise;
  let srz = -.14 * kneel - .36 * hands * (1 - prone) + .04 * prone - .22 * midRise;
  srz += sin((k - .46) * 26) * .012 * prone;

  let thL = mix(.015, .06, kneel) + .52 * midDesc + .14 * hands * (1 - prone);
  thL = mix(thL, -1.50, prone);
  let knL = mix(.03, 1.56, kneel) + .34 * midDesc + .12 * hands * (1 - prone);
  knL = mix(knL, .05, prone);
  let ftL = mix(.015, -.75, kneel);
  ftL = mix(ftL, -1.36, prone);

  let thR = mix(.015, .04, kneel) + .42 * midDesc + .14 * hands * (1 - prone);
  thR = mix(thR, -1.50, prone);
  let knR = mix(.03, 1.54, kneel) + .28 * midDesc + .12 * hands * (1 - prone);
  knR = mix(knR, .05, prone);
  let ftR = mix(.015, -.75, kneel);
  ftR = mix(ftR, -1.36, prone);

  if (stepUp > .001) {
    thR = mix(thR, 1.05, stepUp * .85);
    knR = mix(knR, 1.48, stepUp * .85);
    ftR = mix(ftR, 0.43, stepUp * .85);
    thL = mix(thL, .20, stepUp * .5);
    knL = mix(knL, 1.25, stepUp * .5);
    ftL = mix(ftL, -.45, stepUp * .5);
  }

  let hy = mix(91.4, 52.5, kneel);
  hy = mix(hy, 47.0, hands * (1 - prone));
  hy = mix(hy, 16.5, prone);
  const minKnee = max(dyKneeFloor(thL), dyKneeFloor(thR));
  const minAnkle = max(dyAnkleFloor(thL, knL), dyAnkleFloor(thR, knR));
  hy = max(hy, minKnee, minAnkle);
  if (kneel < .55 || stepUp > .2) {
    hy = max(hy, max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5);
  }

  _P.hx = hx; _P.hy = hy; _P.hz = 0;
  _P.hrx = .03 * stepUp; _P.hry = -.04 * stepUp; _P.hrz = hrz;
  _P.srx = -.03 * stepUp; _P.sry = .03 * stepUp; _P.srz = srz;
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.kneel = kneel; _P.hands = hands; _P.prone = prone; _P.stepUp = stepUp; _P.act = act;
  return _P;
}

// 16. leanon
function poseHandsOnHead(k) {
  const act = win(k, 0, 1, .10, .14);
  const place = seg(k, .04, .22) * (1 - seg(k, .80, .96));
  const press = seg(k, .18, .36) * (1 - seg(k, .74, .90));
  const breathe = sin((k - .36) * TAU * 2) * press;
  const thL = .015 + .26 * place + .12 * press;
  const knL = .03 + .38 * place + .14 * press;
  const ftL = knL - thL;
  const thR = .015 - .16 * place - .12 * press;
  const knR = .03 + .22 * place + .06 * press;
  const ftR = .015 - .08 * press;
  const hy = max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5;
  const hx = 1 * place + 5 * press;
  _P.hx = hx; _P.hy = hy; _P.hz = 0;
  _P.hrx = 0; _P.hry = .03 * place; _P.hrz = -.12 * place - .10 * press;
  _P.srx = 0; _P.sry = -.02 * place;
  _P.srz = -.24 * place - .20 * press - .022 * breathe;
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.place = place; _P.press = press; _P.breathe = breathe; _P.act = act;
  return _P;
}

// 19. liftchild
function poseLiftChild(k) {
  const act = win(k, 0, 1, .10, .12);
  const stoop = seg(k, .04, .21) * (1 - seg(k, .24, .44));
  const hold = seg(k, .36, .50) * (1 - seg(k, .78, .90));
  const putDn = pulse(k, .77, .96);
  const squat = max(stoop, putDn * .68);
  const thL = .015 + .84 * squat + .04 * hold;
  const knL = .03 + 1.24 * squat + .07 * hold;
  const ftL = knL - thL;
  const thR = .015 + .76 * squat + .02 * hold;
  const knR = .03 + 1.14 * squat + .04 * hold;
  const ftR = knR - thR;
  const hy = max(dyLeg(thL, knL, ftL), dyLeg(thR, knR, ftR)) - 0.5;
  const hx = -(dxAnkle(thL, knL) + 3) * .85 - 3.5 * hold;
  const bounce = sin(k * TAU * 4) * .012 * hold;
  _P.hx = hx; _P.hy = hy; _P.hz = -2.2 * hold;
  _P.hrx = -.05 * hold; _P.hry = .05 * hold; _P.hrz = -.28 * squat + .05 * hold;
  _P.srx = .09 * hold; _P.sry = -.14 * seg(k, .48, .62) * (1 - seg(k, .74, .86));
  _P.srz = -.46 * squat + .11 * hold + bounce;
  _P.thL = thL; _P.knL = knL; _P.ftL = ftL;
  _P.thR = thR; _P.knR = knR; _P.ftR = ftR;
  _P.stoop = stoop; _P.hold = hold; _P.putDn = putDn; _P.squat = squat; _P.act = act;
  return _P;
}

// Helper for true clockwise antiphase hand-to-hand wrapping (belt & turban).
// Returns angle (rad) around vertical center: 0=front(+x), +PI/2=hand's own side, PI=back(-x).
// L and R alternate smoothly: R carries across front -> hands to L at front-left -> L carries around left to back -> hands to R behind back -> R carries around right to front!
function wrapAngleL(ph) {
  if (ph < .34) return mix(.52, .38, sm(ph / .34));              // waits/receives at front-left
  if (ph < .72) return mix(.38, PI * .94, sm((ph - .34) / .38)); // sweeps cloth around left to back
  return mix(PI * .94, .52, sm((ph - .72) / .28));               // glides cleanly back to front-left
}
function wrapAngleR(ph) {
  if (ph < .36) return mix(1.25, -.42, sm(ph / .36));            // carries cloth firmly across front!
  if (ph < .72) return mix(-.42, PI * .92, sm((ph - .36) / .36));// circles wide around right to behind back
  return mix(PI * .92, 1.25, sm((ph - .72) / .28));              // receives behind back & pulls around right
}

// ============================================================================
// THE 20 NATURAL MOVEMENTS (Round 3: polished palms, antiphase wraps, world-space shovel)
// ============================================================================
export const MOTIONS = {
  // 1. Bends at hips & knees, takes a full bowl from a low table, steadies it, rises slowly.
  liftbowl: { stand: 1,
    len: 4.8,
    out: 0.78,
    grip: k => .24 + .14 * seg(k, .26, .36) * (1 - seg(k, .86, .96)),
    L(k) {
      const P = poseLiftBowl(k);
      const lift = seg(k, .44, .82);
      const steady = pulse(k, .31, .47);
      const wx = mix(40, 31, lift) + .5 * sin(k * 24) * steady;
      const wy = mix(66, 113, lift) - 1.2 * steady;
      const wz = -16.5 - .6 * (1 - lift);
      worldToSpine(_L, true, wx, wy, wz, P);
      return handBlend(_L, _L[0], _L[1], _L[2], win(k, 0, 1, .12, .14));
    },
    R(k) {
      const P = poseLiftBowl(k);
      const liftR = seg(k, .43, .81);
      const steady = pulse(k, .31, .47);
      const wx = mix(40.5, 31.5, liftR) - .5 * sin(k * 24) * steady;
      const wy = mix(66, 113.5, liftR) - 1.1 * steady;
      const wz = 16.5 + .6 * (1 - liftR);
      worldToSpine(_R, false, wx, wy, wz, P);
      return handBlend(_R, _R[0], _R[1], _R[2], win(k, 0, 1, .12, .14));
    },
    body(b, k, t, q) {
      const P = poseLiftBowl(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz);
      const watchBowl = win(k, .06, .88, .10, .12);
      b.head.rotation.z += (.28 * P.dn - .22 * watchBowl) * q;
      b.head.rotation.x += .04 * pulse(k, .32, .52) * q;
      b.aL.position.y -= 1.4 * CM * P.take * q;
      b.aR.position.y -= 1.4 * CM * P.take * q;
      const cup = win(k, .22, .88, .12, .12) * q;
      b.hL.rotation.z += (.16 + .16 * P.dn) * cup;
      b.hR.rotation.z += (.16 + .16 * P.dn) * cup;
      b.hL.rotation.x -= .16 * cup;
      b.hR.rotation.x += .16 * cup;
      const br = sin(k * TAU * 1.5) * .014 * P.act * q;
      b.spine.scale.x += br; b.spine.scale.z += br;
    }
  },

  // 2. Keeps a full bowl level while breathing, eyes going to the rim now and then (loops, 6 s).
  carryfull: { stand: 1,
    len: 6.0,
    out: 0.80,
    grip: .26,
    L(k) {
      const a = k * TAU;
      const br = sin(a * 2) * .72 + sin(a * 2 + .65) * .28;
      const sw = sin(a);
      return setVec(_L, 31.0 - .50 * br, 112.5 - .75 * br + .25 * sin(a * 3), 16.5 - 1.8 * sw);
    },
    R(k) {
      const a = k * TAU;
      const br = sin(a * 2) * .72 + sin(a * 2 + .65) * .28;
      const sw = sin(a);
      return setVec(_R, 31.5 - .50 * br, 112.8 - .75 * br - .20 * sin(a * 3), 16.5 + 1.8 * sw);
    },
    body(b, k, t, q) {
      const a = k * TAU;
      const br = sin(a * 2) * .72 + sin(a * 2 + .65) * .28;
      const sw = sin(a);
      const kL = max(0, sw) * .18, kR = max(0, -sw) * .18;
      applyLegs(b, q, .02 + kL * .55, .04 + kL, .02 + kL * .45, .02 + kR * .55, .04 + kR, .02 + kR * .45,
        0, -2.8 * sw, .042 * sw, .05 * sw, 0, -.045 * sw, -.045 * sw, .035 * br);
      b.spine.scale.x += .026 * br * q;
      b.spine.scale.z += .026 * br * q;
      b.aL.position.y += 1.25 * CM * br * q;
      b.aR.position.y += 1.25 * CM * br * q;
      const g1 = pulse(k, .14, .40);
      const g2 = pulse(k, .64, .88);
      const glance = g1 + .90 * g2;
      b.head.rotation.z += (-.38 * glance - .022 * br) * q;
      b.head.rotation.y += (.10 * g1 - .11 * g2) * q;
      b.head.rotation.x += (.06 * g1 - .05 * g2) * q;
      b.hL.rotation.z += .16 * q;
      b.hR.rotation.z += .16 * q;
      b.hL.rotation.x -= .16 * q;
      b.hR.rotation.x += .16 * q;
    }
  },

  // 3. Tips a bowl or jug forward and down, wrists last, then a small shake.
  pourlow: { stand: 1,
    len: 3.8,
    out: 0.82,
    grip: k => .28 + .22 * win(k, .08, .88, .08, .12),
    L(k) {
      const P = posePourLow(k);
      const pour = seg(k, .20, .46) * (1 - seg(k, .74, .88));
      const sh1 = pulse(k, .55, .64), sh2 = pulse(k, .64, .74) * .72;
      const shake = sh1 + sh2;
      const wx = mix(33, 48, pour) + 3.8 * shake;
      const wy = mix(108, 76, pour) - 4.8 * shake;
      const wz = -14.5 - 1.5 * pour;
      worldToSpine(_L, true, wx, wy, wz, P);
      return handBlend(_L, _L[0], _L[1], _L[2], win(k, 0, 1, .12, .14));
    },
    R(k) {
      const P = posePourLow(k);
      const pour = seg(k, .20, .46) * (1 - seg(k, .74, .88));
      const sh1 = pulse(k, .55, .64), sh2 = pulse(k, .64, .74) * .72;
      const shake = sh1 + sh2;
      const wx = mix(32, 43, pour) + 4.0 * shake;
      const wy = mix(109, 89, pour) - 4.2 * shake;
      const wz = 14.5 + 1.8 * pour;
      worldToSpine(_R, false, wx, wy, wz, P);
      return handBlend(_R, _R[0], _R[1], _R[2], win(k, 0, 1, .12, .14));
    },
    body(b, k, t, q) {
      const P = posePourLow(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz);
      const wristTip = seg(k, .34, .52) * (1 - seg(k, .73, .84));
      const shake = pulse(k, .55, .64) * .62 + pulse(k, .64, .74) * .42;
      b.hL.rotation.z += (.22 * P.lean * (1 - wristTip) - .85 * wristTip - shake) * q;
      b.hR.rotation.z += (.22 * P.lean * (1 - wristTip) - .95 * wristTip - shake * 1.1) * q;
      b.hL.rotation.x += (.26 * wristTip) * q;
      b.hR.rotation.x += (-.34 * wristTip) * q;
      b.head.rotation.z += (.12 * P.lean - .32 * P.dip) * q;
      b.head.rotation.x += .11 * P.dip * q;
      b.head.rotation.y += -.09 * P.dip * q;
    }
  },

  // 4. Short swing of a bowl from the hip upward, body turning with it, and recovery.
  throwup: { stand: 1,
    len: 2.8,
    out: 0.85,
    grip: k => .28 + .32 * win(k, .06, .74, .08, .14),
    L(k) {
      const coil = pulse(k, .04, .34);
      const swing = seg(k, .24, .50) * (1 - seg(k, .68, .96));
      return handBlend(_L, 10 + 13 * coil + 4 * swing, 86 + 18 * coil + 12 * swing, 18.5 - 3 * coil + 6 * swing, win(k, 0, 1, .10, .14));
    },
    R(k) {
      const coil = seg(k, .04, .24) * (1 - seg(k, .23, .38));
      const whip = seg(k, .22, .48);
      const rec = 1 - seg(k, .64, .96);
      const lowArc = sin(clamp01((k - .22) / .26) * PI);
      const x = mix(10, 2, coil) + (40 * whip + 5 * lowArc) * rec;
      const y = mix(86, 88, coil) + (58 * whip - 10 * lowArc) * rec;
      const z = mix(18.5, 29, coil) - (13 * whip - 4 * lowArc) * rec;
      return handBlend(_R, x, y, z, win(k, 0, 1, .08, .16));
    },
    body(b, k, t, q) {
      const act = win(k, 0, 1, .08, .14);
      const hipCoil = seg(k, .03, .22) * (1 - seg(k, .21, .35));
      const hipTurn = seg(k, .20, .44) * (1 - seg(k, .68, .96));
      const spCoil = seg(k, .05, .25) * (1 - seg(k, .24, .39));
      const spTurn = seg(k, .23, .50) * (1 - seg(k, .66, .96));
      const push = pulse(k, .22, .48);
      const thL = .015 + .18 * hipCoil + .28 * hipTurn;
      const knL = .03 + .26 * hipCoil + .38 * hipTurn - .14 * push;
      const ftL = knL - thL;
      const thR = .015 + .34 * hipCoil - .10 * hipTurn;
      const knR = .03 + .48 * hipCoil + .14 * hipTurn - .16 * push;
      const ftR = knR - thR;
      const hry = -.18 * hipCoil + .12 * hipTurn;
      const sry = -.26 * spCoil + .16 * spTurn;
      const srz = -.10 * spCoil + .10 * spTurn;
      const hz = 2.4 * hipCoil - 2.4 * hipTurn;
      applyLegs(b, act * q, thL, knL, ftL, thR, knR, ftR, -2 * hipCoil + 3 * hipTurn, hz, -.03 * hipCoil + .03 * hipTurn, hry, -.06 * hipCoil + .03 * hipTurn, .04 * spCoil - .04 * spTurn, sry, srz);
      b.head.rotation.y += (.32 * spCoil - .18 * spTurn) * q;
      b.head.rotation.z += (.20 * spTurn - .04 * spCoil) * q;
      const snap = seg(k, .35, .52) * (1 - seg(k, .64, .92));
      b.hR.rotation.z += (-.25 * spCoil + .42 * snap) * q;
    }
  },

  // 5. Both hands on a long handle in world space: pushes far forward-low, levers rear hand DOWN hard, lifts heavy pan!
  shovel: { stand: 1,
    len: 4.4,
    out: 0.78,
    face: 'strain',
    grip: k => .30 + .58 * win(k, .06, .88, .08, .12),
    L(k) {
      const P = poseShovelCoals(k);
      // Front fulcrum hand: reaches FAR forward-low on push (x=56, y=74) -> pivots UP on lever (y=106) -> lifts high (y=122)!
      const wx = 38 + 18 * P.push + 8 * P.lever + 8 * P.lift;
      const wy = 96 - 22 * P.push + 12 * P.lever + 26 * P.lift;
      const wz = -4 - 2 * P.push + 2 * P.lift;
      worldToSpine(_L, true, wx, wy, wz, P);
      return handBlend(_L, _L[0], _L[1], _L[2], win(k, 0, 1, .08, .14));
    },
    R(k) {
      const P = poseShovelCoals(k);
      // Rear lever hand: drives forward on push -> PLUNGES DOWN to thigh (y=74) to lever pan up -> lifts level (y=118)!
      const wx = 18 + 16 * P.push - 4 * P.lever + 6 * P.lift;
      const wy = 104 - 8 * P.push - 30 * P.lever + 16 * P.lift;
      const wz = 18 - 3 * P.push + 4 * P.lever;
      worldToSpine(_R, false, wx, wy, wz, P);
      return handBlend(_R, _R[0], _R[1], _R[2], win(k, 0, 1, .08, .14));
    },
    body(b, k, t, q) {
      const P = poseShovelCoals(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz);
      b.head.rotation.z += (-.16 * P.stance - .16 * P.push + .20 * P.lift) * q;
      b.head.rotation.y += (.26 * P.stance) * q;
      const wg = win(k, .08, .88, .10, .12) * q;
      b.hL.rotation.z += (-.25 * P.push + .32 * P.lift) * wg;
      b.hR.rotation.z += (-.40 * P.lever + .25 * P.lift) * wg;
      b.aL.position.y -= 1.4 * CM * P.lift * q;
      b.aR.position.y -= 1.4 * CM * P.lift * q;
    }
  },

  // 6. Forearm held horizontally before the face, head turned aside, leaning back from a fire.
  shield: { stand: 1,
    len: 3.2,
    out: 1.55,
    face: 'strain',
    grip: k => .28 - .22 * win(k, .06, .80, .08, .16),
    L(k) {
      const sh = win(k, .04, .88, .12, .22);
      return handBlend(_L, 19, 108, 25, sh);
    },
    R(k) {
      // Forearm cleanly across eyes/brow without fingertips poking out past left shoulder!
      const up = seg(k, .03, .19) * (1 - seg(k, .70, .95));
      const flinch = pulse(k, .38, .54);
      const x = 26.5 + 1.8 * flinch;
      const y = 153.5 + 2.2 * flinch;
      const z = -11.5 - 1.5 * flinch;
      return handBlend(_R, x, y, z, up);
    },
    body(b, k, t, q) {
      const act = win(k, 0, 1, .08, .16);
      const sh = seg(k, .04, .21) * (1 - seg(k, .68, .94));
      const flinch = pulse(k, .38, .54);
      const thL = .015 + .14 * sh;
      const knL = .03 + .30 * sh + .07 * flinch;
      const ftL = knL - thL;
      const thR = .015 + .34 * sh;
      const knR = .03 + .22 * sh;
      const ftR = knR - thR;
      const hx = -11 * sh - 2.5 * flinch;
      applyLegs(b, act * q, thL, knL, ftL, thR, knR, ftR, hx, -2.5 * sh, -.05 * sh, .22 * sh, .12 * sh, -.07 * sh, .24 * sh, .26 * sh + .06 * flinch);
      b.head.rotation.y += (.66 * sh + .08 * flinch) * q;
      b.head.rotation.z += (-.08 * sh - .05 * flinch) * q;
      b.head.rotation.x += (-.14 * sh) * q;
      b.aR.position.y += (2.4 + .6 * flinch) * CM * sh * q;
      b.aL.position.y += 1.2 * CM * sh * q;
      b.hR.rotation.z += -.12 * sh * q;
      b.hR.rotation.y -= .32 * sh * q;
    }
  },

  // 7. Kohen's washing: right hand on right foot and left on left foot together, bent over, rubbing, staying on feet.
  rinse: { stand: 1,
    len: 4.6,
    out: 0.72,
    grip: k => .28 - .18 * win(k, .14, .86, .10, .10),
    L(k) {
      const P = poseWash(k);
      const stroke = sin(P.rubPhase * TAU * 3.5) * P.rubActive;
      const sideRub = cos(P.rubPhase * TAU * 3.5) * P.rubActive;
      const wx = 5.0 + 7.2 * stroke;
      const wy = 9.0 + 2.4 * absSin(P.rubPhase * TAU * 3.5) * P.rubActive;
      const wz = -10.5 - 2.4 * sideRub;
      worldToSpine(_L, true, wx, wy, wz, P);
      return handBlend(_L, _L[0], _L[1], _L[2], seg(k, .05, .26) * (1 - seg(k, .74, .95)));
    },
    R(k) {
      const P = poseWash(k);
      const stroke = sin(P.rubPhase * TAU * 3.5 + .45) * P.rubActive;
      const sideRub = cos(P.rubPhase * TAU * 3.5 + .45) * P.rubActive;
      const wx = 5.0 + 7.2 * stroke;
      const wy = 9.0 + 2.4 * absSin(P.rubPhase * TAU * 3.5 + .45) * P.rubActive;
      const wz = 10.5 + 2.4 * sideRub;
      worldToSpine(_R, false, wx, wy, wz, P);
      return handBlend(_R, _R[0], _R[1], _R[2], seg(k, .05, .26) * (1 - seg(k, .74, .95)));
    },
    body(b, k, t, q) {
      const P = poseWash(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz);
      b.lL.rotation.x += (-.10 * P.dn) * q;
      b.lR.rotation.x += (.10 * P.dn) * q;
      b.head.rotation.z += (.58 * P.dn) * q;
      const flat = P.dn * q;
      b.hL.rotation.z += .30 * flat;
      b.hR.rotation.z += .30 * flat;
    }
  },

  // 8. Winds a long belt around himself at elbow height, 3 true hand-to-hand turns, and tucks it.
  windbelt: { stand: 1,
    len: 6.4,
    out: 0.85,
    grip: k => .28 + .44 * win(k, .06, .92, .08, .08),
    L(k) {
      const wind = win(k, .04, .82, .08, .06);
      const tuck = win(k, .76, .94, .06, .08);
      if (k < .78) {
        const u = clamp01((k - .08) / .70) * 3;
        const ph = u % 1;
        const h = 110.5 + u * 2.1;
        const ang = wrapAngleL(ph);
        // Active hand holds slightly higher while passing; idle waiting hand stays relaxed slightly lower!
        const lift = ph >= .34 && ph < .72 ? 2.5 : -1.5;
        return handBlend(_L, cos(ang) * 21.5, h + lift, sin(ang) * 24.5, wind);
      }
      return handBlend(_L, 21.5, 117, 7, max(wind, tuck));
    },
    R(k) {
      const wind = win(k, .04, .82, .08, .06);
      const tuck = win(k, .76, .94, .06, .08);
      if (k < .78) {
        const u = clamp01((k - .08) / .70) * 3;
        const ph = u % 1;
        const h = 110.5 + u * 2.1;
        const ang = wrapAngleR(ph);
        const lift = ph < .36 || ph >= .72 ? 2.5 : -2.0;
        return handBlend(_R, cos(ang) * 21.5, h + lift, sin(ang) * 24.5, wind);
      }
      const pushIn = pulse(k, .78, .88);
      const pat = pulse(k, .86, .94);
      return handBlend(_R, 22.0 - 1.5 * pushIn, 121 - 7.5 * pushIn - 1.5 * pat, -2 + 7 * pat, max(wind, tuck));
    },
    body(b, k, t, q) {
      const act = win(k, 0, 1, .08, .10);
      const u = clamp01((k - .08) / .70) * 3;
      const windW = win(k, .06, .80, .06, .06);
      const tuck = win(k, .76, .94, .05, .08);
      const tw = sin(u * TAU) * windW;
      b.hips.rotation.y += .11 * tw * q;
      b.spine.rotation.y += .22 * tw * q;
      b.spine.rotation.z += (-.05 * windW - .10 * tuck + .025 * cos(u * TAU) * windW) * q;
      b.head.rotation.z += (-.25 * act - .12 * tuck) * q;
      b.head.rotation.y += (-.14 * tw) * q;
      b.hips.position.z += 1.6 * CM * tw * q;
      b.hR.rotation.z -= .55 * pulse(k, .78, .88) * q;
    }
  },

  // 9. Winds cloth around the head: true asymmetric hand-to-hand clockwise wrapping + temple tuck!
  windturban: { stand: 1,
    len: 5.8,
    out: 1.05,
    grip: k => .28 + .40 * win(k, .08, .90, .08, .08),
    L(k) {
      const wind = win(k, .04, .82, .10, .08);
      const smooth = win(k, .78, .93, .05, .07);
      if (k < .78) {
        const u = clamp01((k - .09) / .69) * 2.5;
        const ph = u % 1;
        const y = 166.5 + u * 4.2;
        const ang = wrapAngleL(ph);
        // Active wrap stays high on crown; waiting anchor hand drops slightly near left ear/cheek!
        const dy = ph >= .34 && ph < .72 ? 3.5 : -5.5;
        return handBlend(_L, 2 + cos(ang) * 17.5, y + dy, sin(ang) * 19.0, wind);
      }
      return handBlend(_L, 8, 174, 17.5, max(wind, smooth));
    },
    R(k) {
      const wind = win(k, .04, .82, .10, .08);
      const smooth = win(k, .78, .93, .05, .07);
      if (k < .78) {
        const u = clamp01((k - .09) / .69) * 2.5;
        const ph = u % 1;
        const y = 166.5 + u * 4.2;
        const ang = wrapAngleR(ph);
        const dy = ph < .36 || ph >= .72 ? 3.5 : -6.0;
        return handBlend(_R, 2 + cos(ang) * 17.5, y + dy, sin(ang) * 19.0, wind);
      }
      const tk = pulse(k, .78, .88);
      return handBlend(_R, 14 - 5 * (1 - tk), 173 - 2.5 * tk, 13 + 4.5 * (1 - tk), max(wind, smooth));
    },
    body(b, k, t, q) {
      const act = win(k, 0, 1, .10, .12);
      const u = clamp01((k - .09) / .69) * 2.5;
      const windW = win(k, .08, .79, .08, .06);
      const tw = sin(u * TAU) * windW;
      const backPass = max(0, -cos(u * TAU)) * windW;
      b.head.rotation.z += (.06 * act - .18 * backPass) * q;
      b.head.rotation.x += (.13 * tw) * q;
      b.head.rotation.y += (-.16 * tw) * q;
      b.spine.rotation.z += (.05 * act - .04 * backPass) * q;
      b.spine.rotation.y += (.11 * tw) * q;
      b.aL.position.y += 1.5 * CM * act * q;
      b.aR.position.y += 1.5 * CM * act * q;
    }
  },

  // 10. Both palms on a huge door leaf, legs driving, it gives slowly.
  push: { stand: 1,
    len: 4.8,
    out: 0.58,
    face: 'strain',
    grip: k => .28 - .25 * win(k, .05, .88, .08, .12),
    L(k) {
      const P = posePushDoor(k);
      const doorX = 57 + 2 * P.strain + 17 * P.give;
      worldToSpine(_L, true, doorX, 118 - 4 * P.give, -17.5, P);
      return handBlend(_L, _L[0], _L[1], _L[2], win(k, 0, 1, .10, .14));
    },
    R(k) {
      const P = posePushDoor(k);
      const doorX = 57 + 2 * P.strain + 17 * P.give;
      worldToSpine(_R, false, doorX, 120 - 4 * P.give, 17.5, P);
      return handBlend(_R, _R[0], _R[1], _R[2], win(k, 0, 1, .10, .14));
    },
    body(b, k, t, q) {
      const P = posePushDoor(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz);
      b.head.rotation.z += (-.12 * P.brace - .12 * P.strain + .08 * P.give) * q;
      b.aL.position.y += (1.6 * P.strain + .8 * P.give) * CM * q;
      b.aR.position.y += (1.6 * P.strain + .8 * P.give) * CM * q;
      const flat = win(k, .08, .86, .08, .12) * q;
      b.hL.rotation.z += .92 * flat;
      b.hR.rotation.z += .92 * flat;
    }
  },

  // 11. Levi plucking a tall Temple harp held calmly ahead-left.
  harp: { stand: 1,
    len: 3.6,
    out: 0.85,
    face: 'devout',
    grip: k => .22 + .18 * win(k, .10, .86, .08, .12) + .22 * (pulse(k, .22, .34) + pulse(k, .48, .60) + pulse(k, .70, .82)),
    L(k) {
      const play = win(k, .02, .98, .14, .16);
      const p1 = pulse(k, .26, .44), p2 = pulse(k, .56, .74);
      return handBlend(_L, 33 + 3.5 * p1 + 2.5 * p2, 138 + 5.5 * p1 - 4.5 * p2 + 1.8 * sin(k * TAU * 2), 8 + 5.5 * p1 + 3.5 * p2, play);
    },
    R(k) {
      const play = win(k, .02, .98, .14, .16);
      const s1 = pulse(k, .14, .38), s2 = pulse(k, .40, .64), s3 = pulse(k, .64, .88);
      const sweep = s1 + .85 * s2 + 1.15 * s3;
      return handBlend(_R, 35 + 4.5 * sin(k * TAU * 3) * play, 104 + 28 * s1 + 22 * s2 + 34 * s3, 16 - 13 * clamp01(sweep * .85) + 5 * pulse(k, .34, .44), play);
    },
    body(b, k, t, q) {
      const play = win(k, 0, 1, .14, .16);
      const sway = sin(k * TAU * 1.5) * play;
      const swell = (pulse(k, .16, .42) + pulse(k, .62, .86)) * play;
      b.spine.rotation.y += (.15 * play + .05 * sway) * q;
      b.spine.rotation.z += (.05 * swell - .03 * play) * q;
      b.spine.rotation.x += (-.045 * sway) * q;
      b.head.rotation.x += (-.12 * play + .05 * sway) * q;
      b.head.rotation.z += (-.08 * play + .07 * swell) * q;
      b.head.rotation.y += (.10 * play) * q;
      const wr = (pulse(k, .22, .36) + pulse(k, .48, .62) + pulse(k, .70, .84)) * q;
      b.hR.rotation.z += (.40 * wr - .14 * play * q);
      b.hL.rotation.z += (.26 * pulse(k, .28, .44) * q);
    }
  },

  // 12. Silver trumpet: raises it, visible breath, holds sustained tekiah, lowers.
  trumpet: { stand: 1,
    len: 5.2,
    out: 0.90,
    grip: k => .28 + .46 * win(k, .06, .92, .10, .12),
    L(k) {
      const up = seg(k, .04, .21) * (1 - seg(k, .80, .97));
      const dip = pulse(k, .20, .34);
      const blast = seg(k, .32, .42) * (1 - seg(k, .72, .82));
      const climax = pulse(k, .46, .68);
      return handBlend(_L, 40.5 + 1.5 * blast, 154 - 4.0 * dip + 10.0 * blast + 3.2 * climax, 1.5 - 1.0 * blast, up);
    },
    R(k) {
      const up = seg(k, .04, .21) * (1 - seg(k, .80, .97));
      const dip = pulse(k, .20, .34);
      const blast = seg(k, .32, .42) * (1 - seg(k, .72, .82));
      const climax = pulse(k, .46, .68);
      return handBlend(_R, 22.0 + .8 * blast, 150.5 - 2.2 * dip + 3.5 * blast + 1.2 * climax, 4.2 - 1.0 * blast, up);
    },
    body(b, k, t, q) {
      const up = seg(k, .04, .21) * (1 - seg(k, .80, .97));
      const breath = pulse(k, .19, .34);
      const blast = seg(k, .32, .42) * (1 - seg(k, .72, .84));
      const climax = pulse(k, .46, .68);
      const chest = .040 * breath + .024 * blast * (1 - .45 * seg(k, .36, .74));
      b.spine.scale.x += chest * q;
      b.spine.scale.z += chest * q;
      b.aL.position.y += (2.1 * breath + .6 * blast) * CM * q;
      b.aR.position.y += (2.1 * breath + .6 * blast) * CM * q;
      const vib = sin(k * 78) * .004 * blast;
      b.spine.rotation.z += (.05 * breath + .10 * blast + .04 * climax + vib) * q;
      b.head.rotation.z += (.05 * breath + .18 * blast + .06 * climax) * q;
      b.hips.position.x -= 2.2 * CM * blast * q;
      b.hL.rotation.z += .18 * up * q;
      b.hR.rotation.z += .15 * up * q;
    }
  },

  // 13. Cymbals: wide draw, one crisp clash, majestic open ring, and stillness after it.
  cymbals: { stand: 1,
    len: 4.0,
    out: 0.95,
    face: 'devout',
    grip: k => .30 + .46 * win(k, .05, .92, .08, .10),
    L(k) {
      const prep = seg(k, .03, .23);
      const clash = seg(k, .24, .34);
      const ring = seg(k, .35, .50);
      const end = 1 - seg(k, .84, .98);
      return handBlend(_L, 10 + (17 * prep + 9 * clash - 2 * ring) * end, 86 + (44 * prep - 1 * clash - 13 * ring) * end, 18.5 + (28 * prep - 43.5 * clash + 22 * ring) * end, win(k, 0, 1, .06, .12));
    },
    R(k) {
      const prep = seg(k, .03, .23);
      const clash = seg(k, .24, .34);
      const ring = seg(k, .35, .50);
      const end = 1 - seg(k, .84, .98);
      return handBlend(_R, 10 + (17 * prep + 9 * clash - 2 * ring) * end, 86 + (44 * prep + 5 * clash + 15 * ring) * end, 18.5 + (28 * prep - 43.5 * clash + 24 * ring) * end, win(k, 0, 1, .06, .12));
    },
    body(b, k, t, q) {
      const prep = seg(k, .04, .23) * (1 - seg(k, .24, .35));
      const impact = pulse(k, .31, .41);
      const still = seg(k, .48, .58) * (1 - seg(k, .83, .96));
      b.spine.rotation.z += (.11 * prep - .08 * impact + .03 * still) * q;
      b.head.rotation.z += (.07 * prep - .09 * impact - .04 * still) * q;
      b.spine.scale.x += (.028 * prep + .007 * sin(k * TAU) * still) * q;
      b.spine.scale.z += (.028 * prep + .007 * sin(k * TAU) * still) * q;
      b.hips.position.y -= (2.4 * prep + 1.5 * impact) * CM * q;
      const kDip = (.18 * prep + .11 * impact) * q;
      b.lL.rotation.z += kDip * .55; b.sL.rotation.z -= kDip; b.ftL.rotation.z += kDip * .45;
      b.lR.rotation.z += kDip * .55; b.sR.rotation.z -= kDip; b.ftR.rotation.z += kDip * .45;
      b.hL.rotation.y += (.32 * impact) * q;
      b.hR.rotation.y -= (.32 * impact) * q;
      b.aL.position.y += (1.1 * prep + .7 * impact) * CM * q;
      b.aR.position.y += (1.1 * prep + .7 * impact) * CM * q;
    }
  },

  // 14. Standing with others in choir, chest and head moving with long phrases (loops, 8 s).
  sing: { stand: 1,
    len: 8.0,
    out: 0.78,
    face: 'devout',
    grip: k => .18 - .10 * (pulse(k, .08, .44) + pulse(k, .56, .92)),
    L(k) {
      const p1 = pulse(k, .08, .44), p2 = pulse(k, .54, .92);
      return setVec(_L, 19.0 + 3.0 * p1 + 4.5 * p2, 102 + 6 * p1 + 9 * p2, 13.0 + 2.5 * p2);
    },
    R(k) {
      const p1 = pulse(k, .08, .44), p2 = pulse(k, .54, .92);
      return setVec(_R, 19.5 + 3.5 * p1 + 6.5 * p2, 103 + 7 * p1 + 14 * p2, 13.0 + 4.5 * p2);
    },
    body(b, k, t, q) {
      const a = k * TAU;
      const br1 = pulse(k, .00, .12), br2 = pulse(k, .46, .58);
      const p1 = pulse(k, .09, .45), p2 = pulse(k, .55, .94);
      const swell = p1 * .82 + p2 * 1.18;
      const sway = sin(a);
      const kL = max(0, sway) * .09, kR = max(0, -sway) * .09;
      applyLegs(b, q, .015 + kL * .55, .03 + kL, .015 + kL * .45, .015 + kR * .55, .03 + kR, .015 + kR * .45,
        0, -1.8 * sway, .024 * sway, .03 * sway, 0, -.028 * sway, .04 * sin(a * 2), .085 * swell + .025 * (br1 + br2));
      const ch = .034 * (br1 + br2) + .022 * swell;
      b.spine.scale.x += ch * q;
      b.spine.scale.z += ch * q;
      b.aL.position.y += (1.3 * (br1 + br2) + .5 * swell) * CM * q;
      b.aR.position.y += (1.3 * (br1 + br2) + .5 * swell) * CM * q;
      b.head.rotation.z += (.18 * p1 + .25 * p2 - .06 * (br1 + br2)) * q;
      b.head.rotation.y += (.11 * sin(a) + .05 * sin(a * 2)) * q;
      b.head.rotation.x += (.05 * p1 - .07 * p2) * q;
      b.hL.rotation.z += .18 * swell * q;
      b.hR.rotation.z += .25 * swell * q;
    }
  },

  // 15. Full hishtachavayah: kneels, hands, then face to ground, arms & legs stretched out, rises. 7 s.
  bowdown: { stand: 1,
    len: 7.0,
    out: 0.65,
    face: 'devout',
    grip: k => .28 - .24 * win(k, .18, .80, .10, .10),
    L(k) {
      const P = poseBowDown(k);
      if (P.prone > .01 || P.hands > .01) {
        const wx = mix(40, 88, P.prone);
        const wy = mix(8.0, 6.5, P.prone);
        const wz = mix(-16.5, -14.5, P.prone);
        worldToSpine(_L, true, wx, wy, wz, P);
        return handBlend(_L, _L[0], _L[1], _L[2], max(P.hands, P.prone));
      }
      return handBlend(_L, 18, 92, 19, P.kneel);
    },
    R(k) {
      const P = poseBowDown(k);
      if (P.prone > .01 || P.hands > .01) {
        const wx = mix(40, 88, P.prone);
        const wy = mix(8.0, 6.5, P.prone);
        const wz = mix(16.5, 14.5, P.prone);
        worldToSpine(_R, false, wx, wy, wz, P);
        return handBlend(_R, _R[0], _R[1], _R[2], max(P.hands, P.prone));
      }
      return handBlend(_R, 18 + 8 * P.stepUp, 92 - 6 * P.stepUp, 19 - 3 * P.stepUp, P.kneel);
    },
    body(b, k, t, q) {
      const P = poseBowDown(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz, P.hy);
      b.head.rotation.z += (-.16 * P.kneel * (1 - P.prone) + .12 * P.prone) * q;
      const fl = max(P.hands, P.prone) * q;
      b.hL.rotation.z += (.75 * P.hands * (1 - P.prone) + .12 * P.prone) * q;
      b.hR.rotation.z += (.75 * P.hands * (1 - P.prone) + .12 * P.prone) * q;
      if (fl > .01) {
        b.aL.position.y += 1.0 * CM * P.hands * (1 - P.prone) * q;
        b.aR.position.y += 1.0 * CM * P.hands * (1 - P.prone) * q;
      }
    }
  },

  // 16. Semichah: both FLAT palms press straight DOWN with full bodyweight at hip height, head bowed!
  leanon: { stand: 1,
    len: 4.4,
    out: 0.62,
    face: 'devout',
    grip: k => .26 - .24 * win(k, .08, .86, .08, .10),
    L(k) {
      const P = poseHandsOnHead(k);
      worldToSpine(_L, true, 54, 83, -10.0, P);
      return handBlend(_L, _L[0], _L[1], _L[2], win(k, 0, 1, .12, .14));
    },
    R(k) {
      const P = poseHandsOnHead(k);
      worldToSpine(_R, false, 54, 83, 10.0, P);
      return handBlend(_R, _R[0], _R[1], _R[2], win(k, 0, 1, .12, .14));
    },
    body(b, k, t, q) {
      const P = poseHandsOnHead(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz);
      b.aL.position.y += (2.5 * P.press + .3 * P.breathe) * CM * q;
      b.aR.position.y += (2.5 * P.press + .3 * P.breathe) * CM * q;
      b.head.rotation.z += (-.24 * P.place - .32 * P.press) * q;
      // Dorsiflex wrists (+0.65) on downward-angled straight arms so FLAT PALMS press horizontally DOWN!
      const flat = win(k, .10, .86, .08, .10) * q;
      b.hL.rotation.z += .65 * flat;
      b.hR.rotation.z += .65 * flat;
      b.hL.rotation.x -= .16 * flat;
      b.hR.rotation.x += .16 * flat;
    }
  },

  // 17. Waiting: shifts weight, looks around, folds hands (loops, 12 s, never looks like a loop).
  wait: { stand: 1,
    len: 12.0,
    out: 0.78,
    grip: k => .28 + .18 * win(k, .16, .84, .08, .10),
    L(k) {
      const clasp = win(k, .14, .82, .10, .10);
      const high = win(k, .52, .80, .09, .09);
      return setVec(_L, mix(11.5, 17.5, clasp) + .5 * high, mix(87, 107, clasp) + 10 * high, mix(18.5, 2.5, clasp) - 10 * high);
    },
    R(k) {
      const clasp = win(k, .17, .78, .10, .10);
      const high = win(k, .54, .77, .09, .09);
      return setVec(_R, mix(11.5, 18.8, clasp) + .4 * high, mix(87, 108, clasp) + 7.5 * high, mix(18.5, 0.5, clasp) - 8 * high);
    },
    body(b, k, t, q) {
      const onLeft = seg(k, .34, .48) * (1 - seg(k, .76, .92));
      const sw = mix(-0.85, 0.95, onLeft);
      const kL = max(0, -sw) * .25, kR = max(0, sw) * .25;
      const br = sin(k * TAU * 3) * .6 + sin(k * TAU * 2 + 1.1) * .4;
      applyLegs(b, q, .015 + kL * .55, .03 + kL, .015 + kL * .45, .015 + kR * .55, .03 + kR, .015 + kR * .45,
        0, -3.6 * sw, -.045 * sw, -.05 * sw, 0, .055 * sw, .055 * sw, .018 * br);
      const lookR = win(k, .18, .40, .07, .08);
      const lookLU = win(k, .46, .66, .08, .08);
      const lookDown = pulse(k, .68, .82);
      const lookSlightR = pulse(k, .84, .96);
      b.head.rotation.y += (-.52 * lookR + .46 * lookLU - .20 * lookSlightR) * q;
      b.head.rotation.z += (.04 * lookR + .12 * lookLU - .14 * lookDown - .012 * br) * q;
      b.head.rotation.x += (.07 * lookR - .06 * lookLU) * q;
      b.spine.rotation.y += (-.13 * lookR + .11 * lookLU) * q;
      b.spine.scale.x += .016 * br * q;
      b.spine.scale.z += .016 * br * q;
    }
  },

  // 18. An old man stops, a hand on his back, breathes, nods.
  backrest: { stand: 1,
    len: 5.4,
    out: 1.22,
    face: 'kind',
    grip: k => .28 + .15 * win(k, .16, .84, .10, .12),
    L(k) {
      const rest = win(k, .06, .92, .12, .14);
      return handBlend(_L, 15.5, 95, 20.5, rest);
    },
    R(k) {
      const goBack = seg(k, .12, .32) * (1 - seg(k, .80, .96));
      const arcOut = pulse(k, .10, .34) + pulse(k, .78, .97);
      const ang = mix(.35, 2.84, goBack);
      const rx = 21.5 + 3.0 * arcOut;
      const rz = 25.0 + 3.5 * arcOut;
      return handBlend(_R, cos(ang) * rx, mix(86, 103, goBack) - 2 * arcOut, sin(ang) * rz, win(k, 0, 1, .10, .12));
    },
    body(b, k, t, q) {
      const act = win(k, 0, 1, .08, .12);
      const stopStep = pulse(k, .00, .19);
      const stoop = seg(k, .04, .20) * (1 - seg(k, .84, .98));
      const handOnBack = seg(k, .22, .36) * (1 - seg(k, .78, .92));
      const br1 = pulse(k, .32, .52), br2 = pulse(k, .50, .70);
      const br = br1 + .88 * br2;
      const thL = .015 + .18 * stoop + .24 * stopStep;
      const knL = .03 + .28 * stoop + .24 * stopStep;
      const ftL = knL - thL;
      const thR = .015 + .14 * stoop - .12 * stopStep;
      const knR = .03 + .24 * stoop + .12 * stopStep;
      const ftR = knR - thR;
      const srz = -.24 * stoop + .13 * handOnBack + .05 * br;
      applyLegs(b, act * q, thL, knL, ftL, thR, knR, ftR, -1.5 * stoop, 1.5 * handOnBack, .02 * handOnBack, -.06 * handOnBack, -.08 * stoop + .04 * handOnBack, -.03 * handOnBack, -.07 * handOnBack, srz);
      b.spine.scale.x += .032 * br * q;
      b.spine.scale.z += .032 * br * q;
      b.aL.position.y += 1.6 * CM * br * q;
      b.aR.position.y += (1.6 * br - .6 * handOnBack) * CM * q;
      const nod1 = pulse(k, .65, .79), nod2 = pulse(k, .77, .90) * .72;
      b.head.rotation.z += (.12 * stoop + .06 * br - .30 * nod1 - .22 * nod2) * q;
      b.head.rotation.x += .06 * handOnBack * q;
      b.hR.rotation.z += .35 * handOnBack * q;
    }
  },

  // 19. A father lifts a small child to see, and points.
  liftchild: { stand: 1,
    len: 5.8,
    out: 0.85,
    face: 'kind',
    point: 1,
    grip: k => .28 + .24 * seg(k, .16, .30) * (1 - seg(k, .84, .96)) + .34 * win(k, .48, .76, .08, .08),
    L(k) {
      const P = poseLiftChild(k);
      const lift = seg(k, .22, .44) * (1 - seg(k, .76, .89));
      const put = pulse(k, .78, .94);
      const wx = mix(35, 27, lift) + 8 * put;
      const wy = mix(69, 128, lift) - 26 * put * (1 - lift);
      const wz = mix(-14, -17, lift);
      worldToSpine(_L, true, wx, wy, wz, P);
      return handBlend(_L, _L[0], _L[1], _L[2], win(k, 0, 1, .10, .12));
    },
    R(k) {
      const P = poseLiftChild(k);
      const lift = seg(k, .22, .44) * (1 - seg(k, .76, .89));
      const pt = win(k, .46, .78, .09, .09);
      const put = pulse(k, .78, .94);
      const ptLift = pulse(k, .54, .72);
      const wx = mix(mix(35, 27, lift), 46, pt) + 8 * put;
      const wy = mix(mix(69, 132, lift), 154 + 4.5 * ptLift, pt) - 26 * put * (1 - lift);
      const wz = mix(mix(14, 4, lift), 19, pt);
      worldToSpine(_R, false, wx, wy, wz, P);
      return handBlend(_R, _R[0], _R[1], _R[2], win(k, 0, 1, .10, .12));
    },
    body(b, k, t, q) {
      const P = poseLiftChild(k);
      applyLegs(b, P.act * q, P.thL, P.knL, P.ftL, P.thR, P.knR, P.ftR, P.hx, P.hz, P.hrx, P.hry, P.hrz, P.srx, P.sry, P.srz);
      const lookChild = pulse(k, .38, .55);
      const lookView = win(k, .50, .78, .08, .08);
      b.head.rotation.y += (.34 * lookChild - .18 * lookView) * q;
      b.head.rotation.z += (.12 * P.stoop - .10 * lookChild + .16 * lookView) * q;
      b.head.rotation.x += (-.09 * lookChild + .04 * lookView) * q;
      b.hL.rotation.z += .40 * P.hold * q;
      b.hR.rotation.z += .05 * lookView * q;
    }
  },

  // 20. Sees the building for the first time: stops, head rises slowly, mouth opens a little, hand to chest.
  wonder: { stand: 1,
    len: 5.2,
    out: 0.72,
    face: 'awe',
    grip: k => .28 - .22 * win(k, .14, .86, .14, .14),
    L(k) {
      const w = win(k, .06, .92, .14, .14);
      return handBlend(_L, 12.5, 88, 20.5, w);
    },
    R(k) {
      const rise = seg(k, .22, .52) * (1 - seg(k, .76, .96));
      const arcOut = pulse(k, .20, .50) + pulse(k, .75, .96);
      const x = mix(10, 17.8, rise) + 4.5 * arcOut;
      const y = mix(86, 130.5, rise);
      const z = mix(18.5, -1.5, rise) + 3.0 * arcOut;
      return handBlend(_R, x, y, z, win(k, .16, .98, .10, .12));
    },
    body(b, k, t, q) {
      const act = win(k, 0, 1, .08, .12);
      const stop = pulse(k, .00, .18);
      const gaze = seg(k, .10, .54) * (1 - seg(k, .78, .98));
      const aweHold = win(k, .40, .82, .12, .12);
      const deepBreath = pulse(k, .30, .68);
      const thL = .015 + .04 * stop;
      const knL = .03 + .12 * stop;
      const ftL = knL - thL;
      const thR = .015 + .14 * stop;
      const knR = .03 + .18 * stop;
      const ftR = knR - thR;
      applyLegs(b, act * q, thL, knL, ftL, thR, knR, ftR, 1.2 * stop - 1.5 * gaze, 0, 0, 0, 0, 0, 0, .12 * gaze + .02 * deepBreath);
      const sweep = sin((k - .28) * PI * 1.4) * aweHold;
      b.head.rotation.z += (-.06 * stop + .44 * gaze - .03 * pulse(k, .58, .72)) * q;
      b.head.rotation.y += (.12 * sweep) * q;
      b.head.rotation.x += (.04 * sweep) * q;
      b.spine.scale.x += .026 * deepBreath * q;
      b.spine.scale.z += .026 * deepBreath * q;
      b.aL.position.y += .8 * CM * deepBreath * q;
      b.aR.position.y += .8 * CM * deepBreath * q;
      b.hR.rotation.x += .22 * seg(k, .28, .52) * (1 - seg(k, .76, .94)) * q;
    }
  },
};
