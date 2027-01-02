// ---------- rig.js: the shared stick-figure rig ----------
// A figure is a skeleton (hip, neck, head, two arms, two legs) posed by TARGETS, not angles:
// hands are placed relative to the shoulder in arm-lengths, feet relative to the hip in leg-lengths,
// so one pose fits every body style, and two poses blend by simple interpolation.
// Two-bone IK finds the elbows and knees. A hand that would pass through the head is pushed out.
// Styles: 'classic' (big white head, bean torso, ink limbs) and 'trait' (coloured limbs, small head).
// L is the far limb (drawn behind the body), R the near one. Facing right is flip 1.

const RIG_HEAD = '#f6f2ea', RIG_HEAD_SH = '#dcd5ca';
const STYLES = {
  classic: { hip: .31, torso: .225, headOff: .23, headR: .19, arm: [.19, .175], leg: [.155, .155], limbW: .028, outline: .017, curve: .85, legCurve: .5, sh: [.105, -.07], limbLine: 0 },
  trait: { hip: .46, torso: .33, headOff: .14, headR: .125, arm: [.17, .17], leg: [.23, .23], limbW: .065, outline: .035, curve: .45, legCurve: .3, sh: [0, 0], limbLine: .018 },
};
// shoulder k ('L' far, 'R' near) in world space: on the body's edge, not its middle, so a hanging arm does not cross the body
function shoulderAt(st, s, fl, hipX, hipY, neckX, neckY, k) {
  const len = Math.hypot(neckX - hipX, neckY - hipY) || 1, dx = (neckX - hipX) / len, dy = (neckY - hipY) / len;
  const off = (k === 'R' ? st.sh[0] : st.sh[1]) * s * fl, down = (st.sh[0] ? .045 : .02) * s;
  return [neckX - dy * off - dx * down, neckY + dx * off - dy * down];
}

// ---- the recurring cast: presets to spread into actor({ ...CAST_PRESETS.bix, name: 'bix', s, x, y })
const CAST_PRESETS = {
  bix: { style: 'classic', cols: ['#1fa3a0', '#1fa3a0'], scarf: '#ffc21a', scarfStripe: '#ff5a3c', curl: '#3a2618', pants: '#2e3a4f', shoes: '#ff5a3c' },
};
// ---- poses: hands {L,R} from the shoulder (arm units), feet {L,R} from the hip (leg units),
// root [dx, dy] hip offset (leg units, +dy = hip drops), lean (rad, + forward), head (rad), rot (whole body, rad)
const P = (o) => Object.assign({ root: [0, 0], lean: 0, head: 0, rot: 0 }, o);
const STAND_FEET = { L: [-.2, .98], R: [.2, .98] };
const POSES = {
  stand: P({ hands: { L: [-.28, .93], R: [.28, .93] }, feet: STAND_FEET, root: [0, .02] }),
  relaxed: P({ hands: { L: [-.18, .95], R: [.38, .86] }, feet: { L: [-.24, .97], R: [.14, .98] }, lean: .02, head: .04 }),
  handsHips: P({ hands: { L: [-.62, .5], R: [.62, .5] }, feet: { L: [-.28, .97], R: [.28, .97] }, root: [0, .03] }),
  armsCrossed: P({ hands: { L: [.42, .5], R: [.3, .55] }, feet: STAND_FEET, lean: -.03 }),
  cheer: P({ hands: { L: [-.45, -.88], R: [.45, -.88] }, feet: { L: [-.25, .97], R: [.25, .97] }, head: -.12 }),
  point: P({ hands: { L: [-.22, .93], R: [.99, .02] }, feet: STAND_FEET, lean: .05 }),
  pointUp: P({ hands: { L: [-.22, .93], R: [.25, -.96] }, feet: STAND_FEET, head: -.15 }),
  think: P({ hands: { L: [.42, .48], R: [.32, -.2] }, feet: STAND_FEET, head: .14 }),
  shrug: P({ hands: { L: [-.68, .38], R: [.68, .38] }, feet: STAND_FEET, head: .16, root: [0, .03] }),
  facepalm: P({ hands: { L: [-.25, .92], R: [.25, -.5] }, feet: STAND_FEET, lean: .12, head: .3 }),
  scared: P({ hands: { L: [.32, -.3], R: [.48, -.36] }, feet: { L: [-.36, .95], R: [.1, .98] }, lean: -.18, head: -.06, root: [-.05, .06] }),
  flex: P({ hands: { L: [-.6, -.4], R: [.6, -.4] }, feet: { L: [-.3, .96], R: [.3, .96] }, root: [0, .05] }),
  yawn: P({ hands: { L: [-.35, -.95], R: [.18, -.42] }, feet: STAND_FEET, head: -.2, lean: -.06 }),
  reachUp: P({ hands: { L: [.05, -.98], R: [.2, -.97] }, feet: STAND_FEET, head: -.2 }),
  push: P({ hands: { L: [.95, .12], R: [.97, .04] }, feet: { L: [-.55, .88], R: [.32, .95] }, lean: .3, root: [.05, .05] }),
  pull: P({ hands: { L: [.9, .1], R: [.95, .02] }, feet: { L: [-.1, .97], R: [.55, .86] }, lean: -.28, root: [-.08, .05] }),
  carry: P({ hands: { L: [.72, .28], R: [.78, .2] }, feet: STAND_FEET, lean: -.06 }),
  punch: P({ hands: { L: [.38, .32], R: [1, .0] }, feet: { L: [-.42, .93], R: [.3, .95] }, lean: .18, root: [.04, .05] }),
  crouch: P({ hands: { L: [.48, .66], R: [.56, .6] }, feet: { L: [-.25, .6], R: [.28, .62] }, lean: .28, root: [0, .37] }),
  jumpCrouch: P({ hands: { L: [-.6, .62], R: [-.5, .66] }, feet: { L: [-.22, .66], R: [.24, .66] }, lean: .3, root: [0, .32] }),
  jumpAir: P({ hands: { L: [-.42, -.84], R: [.45, -.86] }, feet: { L: [-.14, .72], R: [.16, .64] }, lean: -.05, head: -.1 }),
  kneel: P({ hands: { L: [.3, .8], R: [.5, .6] }, feet: { L: [-.55, .5], R: [.4, .52] }, root: [0, .46] }),
  sit: P({ hands: { L: [-.35, .9], R: [.45, .85] }, feet: { L: [.82, .28], R: [.9, .22] }, root: [0, .8], lean: -.05 }),
  sitChair: P({ hands: { L: [.5, .66], R: [.6, .62] }, feet: { L: [.5, .5], R: [.58, .52] }, root: [0, .46] }),
  slump: P({ hands: { L: [.4, .95], R: [.55, .9] }, feet: { L: [.75, .3], R: [.8, .26] }, root: [0, .8], lean: .45, head: .45 }),
  tired: P({ hands: { L: [.42, .72], R: [.58, .62] }, feet: { L: [-.24, .9], R: [.26, .9] }, lean: .42, head: .2, root: [0, .1] }),
  lieBack: P({ hands: { L: [-.3, .95], R: [.3, .9] }, feet: { L: [-.08, .98], R: [.08, .98] }, rot: -Math.PI / 2, root: [0, .88] }),
  thumbsUp: P({ hands: { L: [-.2, .92], R: [.62, -.12] }, feet: STAND_FEET, head: .06 }),
  lieFront: P({ hands: { L: [.4, -.9], R: [.5, -.88] }, feet: { L: [-.05, .98], R: [.05, .98] }, rot: Math.PI / 2, root: [0, .88] }),
};
// hand shapes: fist (a ball), open (a mitten with a thumb), point (one finger), thumb (thumbs up)
const HANDS = { point: { R: 'point' }, pointUp: { R: 'point' }, cheer: { L: 'open', R: 'open' }, shrug: { L: 'open', R: 'open' },
  push: { L: 'open', R: 'open' }, reachUp: { L: 'open', R: 'open' }, scared: { L: 'open', R: 'open' }, jumpAir: { L: 'open', R: 'open' },
  thumbsUp: { R: 'thumb' }, facepalm: { R: 'open' }, yawn: { R: 'open' } };
for (const n in HANDS) POSES[n].hs = HANDS[n];
// ---- cycles: functions of phase p (cycles) and time t -> pose. Walk and run are phased by distance (no foot slide).
const S = p => Math.sin(p * TAU), Cs = p => Math.cos(p * TAU);
// one foot over a cycle: planted for the first `stance` of it and sliding back from +a to -a at ground speed (so it stays put
// on the ground while the body passes), then lifted and swung forward again. Returns [x, lift] in leg lengths.
const gait = (p, stance, a, h) => {
  const q = ((p % 1) + 1) % 1;
  if (q < stance) return [a - 2 * a * q / stance, 0];
  const u = (q - stance) / (1 - stance), e = u * u * (3 - 2 * u);
  return [-a + 2 * a * e, h * Math.sin(Math.PI * u)];
};
const CYCLES = {
  walk: (p) => { const L = gait(p, .5, .4, .14), R = gait(p + .5, .5, .4, .14);
    return P({ hands: { L: [.8 * R[0], .9], R: [.8 * L[0], .9] }, feet: { L: [L[0], .98 - L[1]], R: [R[0], .98 - R[1]] }, root: [0, .045 - .045 * Math.abs(Cs(p))], lean: .05, head: .035 * Cs(p * 2) }); },
  run: (p) => { const L = gait(p, .4, .6, .38), R = gait(p + .5, .4, .6, .38);
    return P({ hands: { L: [.92 * R[0] + .15, .42], R: [.92 * L[0] + .15, .42] }, feet: { L: [L[0], .9 - L[1]], R: [R[0], .9 - R[1]] }, root: [0, .1 - .08 * Math.abs(S(p))], lean: .22 }); },
  climb: (p) => P({ hands: { L: [.42, -.55 - .3 * S(p)], R: [.48, -.55 + .3 * S(p)] }, feet: { L: [.3, .62 + .22 * S(p)], R: [.36, .62 - .22 * S(p)] }, root: [0, .04], lean: -.04, head: -.12 }),
  tread: (p) => P({ hands: { L: [-.6 - .25 * S(p), .2 + .12 * Cs(p)], R: [.6 + .25 * S(p), .2 + .12 * Cs(p)] }, feet: { L: [-.2 + .15 * S(p * 2), .9], R: [.2 - .15 * S(p * 2), .9] }, head: -.08 }),
  swim: (p) => P({ hands: { L: [.9 * Cs(p), -.8 * S(p) + .1], R: [-.9 * Cs(p), .8 * S(p) + .1] }, feet: { L: [-.1, .98 + .0 * S(p)], R: [.1 + .12 * S(p * 2), .96] }, rot: 1.35, head: -.6 }),
  cheerJump: (p) => P({ hands: { L: [-.42, -.88 + .25 * Math.abs(S(p))], R: [.42, -.88 + .25 * Math.abs(S(p))] }, feet: { L: [-.22, .97 - .2 * Math.max(0, S(p))], R: [.22, .97 - .2 * Math.max(0, S(p))] }, root: [0, -.12 * Math.max(0, S(p))], head: -.12 }),
  wave: (p) => P({ hands: { L: [-.25, .92], R: [.55 + .22 * S(p), -.72] }, feet: STAND_FEET, head: .05, hs: { R: 'open' } }),
  explain: (p) => P({ hs: { L: 'open', R: 'open' },  hands: { L: [.35 + .08 * S(p), .4 + .06 * Cs(p * 2)], R: [.62 + .12 * S(p + .3), .3 + .1 * Cs(p)] }, feet: STAND_FEET, lean: .03 + .02 * S(p) }),
  pound: (p) => P({ hands: { L: [.3, -.85 + .35 * Math.max(0, S(p))], R: [.4, -.85 + .35 * Math.max(0, -S(p))] }, feet: STAND_FEET, head: -.25 }),
  shiver: (p) => P({ hands: { L: [.42 + .04 * S(p * 6), .72], R: [.58 + .04 * S(p * 6 + .5), .62] }, feet: { L: [-.24, .9], R: [.26, .9] }, lean: .42, head: .2, root: [0, .1] }),
};
const CYCLE_RATE = { walk: 'dist', run: 'dist', climb: 'climb', tread: 1.1, swim: .8, cheerJump: 1.9, wave: 1.6, explain: .55, pound: 2.4, shiver: 1 };
const STRIDE = { climb: .55 };   // body heights per cycle
// walk and run: the body covers 2a leg lengths while a foot is planted, so a cycle is 2a / stance leg lengths (no foot slide)
const STRIDE_LEGS = { walk: 2 * .4 / .5, run: 2 * .6 / .4 };
const strideOf = (name, style) => { const st = STYLES[style || 'classic']; return STRIDE_LEGS[name] ? STRIDE_LEGS[name] * (st.leg[0] + st.leg[1]) : STRIDE[name]; };

// ---- faces: numeric so moods blend
const MOODS = {
  calm: { eye: 1, brow: 0, browUp: 0, curve: .1, open: 0 },
  happy: { eye: 1, brow: -.1, browUp: .15, curve: .8, open: .2 },
  laugh: { eye: 0, brow: -.1, browUp: .2, curve: 1, open: .75 },
  grin: { eye: .85, brow: .05, browUp: .1, curve: 1, open: .1 },
  smirk: { eye: .7, brow: .2, browUp: .3, curve: .55, open: 0, asym: 1 },
  proud: { eye: .55, brow: -.05, browUp: .25, curve: .6, open: 0 },
  sad: { eye: .9, brow: -.65, browUp: .2, curve: -.65, open: 0 },
  cry: { eye: .4, brow: -.8, browUp: .25, curve: -.8, open: .35, tear: 1 },
  angry: { eye: .85, brow: .85, browUp: -.1, curve: -.35, open: .15 },
  shout: { eye: .9, brow: .7, browUp: 0, curve: -.45, open: 1 },
  shock: { eye: 1.35, brow: -.1, browUp: .85, curve: 0, open: .8, round: 1 },
  scared: { eye: 1.25, brow: -.6, browUp: .6, curve: -.45, open: .45 },
  tired: { eye: .42, brow: -.35, browUp: 0, curve: -.3, open: .1 },
  sleep: { eye: 0, brow: 0, browUp: -.1, curve: .1, open: .15, round: 1 },
  out: { eye: 0, brow: -.4, browUp: 0, curve: -.5, open: 0, dizzy: 1 },
  determined: { eye: .75, brow: .5, browUp: -.05, curve: -.05, open: 0 },
  crazy: { eye: 1.45, brow: .7, browUp: .4, curve: .7, open: .55, crazy: 1 },
  disgust: { eye: .6, brow: .4, browUp: .1, curve: -.5, open: .05, asym: 1 },
  bored: { eye: .5, brow: 0, browUp: -.05, curve: -.1, open: 0 },
  worried: { eye: 1.05, brow: -.6, browUp: .35, curve: -.4, open: 0 },
  suspicious: { eye: .5, brow: .5, browUp: .05, curve: -.2, open: 0, asym: 1 },
  confused: { eye: 1.05, brow: -.15, browUp: .5, curve: -.25, open: .06, asym: 1 },
};

function ik2(ax, ay, tx, ty, l1, l2, bend) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy);
  const max = (l1 + l2) * .999; if (d > max) { tx = ax + dx / d * max; ty = ay + dy / d * max; dx = tx - ax; dy = ty - ay; d = max; }
  d = Math.max(d, 1e-4);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const b = Math.atan2(dy, dx) + bend * a;
  return [ax + Math.cos(b) * l1, ay + Math.sin(b) * l1, tx, ty];
}
const lerp2 = (a, b, w) => [lerp(a[0], b[0], w), lerp(a[1], b[1], w)];
function blendPose(a, b, w, wh = w) {
  if (w <= 0) return a; if (w >= 1 && wh >= 1) return b;
  return { hands: { L: lerp2(a.hands.L, b.hands.L, wh), R: lerp2(a.hands.R, b.hands.R, wh) }, feet: { L: lerp2(a.feet.L, b.feet.L, w), R: lerp2(a.feet.R, b.feet.R, w) },
    root: lerp2(a.root, b.root, w), lean: lerp(a.lean, b.lean, w), head: lerp(a.head, b.head, w), rot: lerp(a.rot, b.rot, w), hs: wh > .5 ? b.hs : a.hs };
}
function blendFace(a, b, w) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerp(a[k] || 0, b[k] || 0, w); return o; }

// ---- draw one figure. f = { x, y (ground point under the hip), s (px per body unit), style, flip, pose, face, cols, col, hat, hatCol, alpha, squash, look, turn, blink, talk, grip:{L:[wx,wy],R:..}, name }
function drawFigure(ctx, f) {
  const st = f.build ? Object.assign({}, STYLES[f.style || 'classic'], f.build) : STYLES[f.style || 'classic'], s = f.s, fl = f.flip || 1, p = f.pose;
  const legL = st.leg[0] + st.leg[1], armL = st.arm[0] + st.arm[1];
  ctx.save();
  if (f.alpha != null) ctx.globalAlpha *= f.alpha;
  // contact shadow on the ground under the figure; it shrinks and fades as the figure leaves the ground
  if (f.shadow !== false && !f.dry && f.name !== '_ghost') {
    const gy = f.ground != null ? f.ground : f.y, air = Math.max(0, gy - f.y), k = 1 / (1 + air / (.35 * s));
    const lying = p.root[1] > .5, rx = (f.style === 'trait' ? .2 : .19) * s * k * (lying ? 2.2 : 1);
    ctx.save(); ellipse(ctx, f.x + (lying ? p.root[0] * s * fl * .3 : 0), gy + .004 * s, rx, rx * .2); ctx.fillStyle = `rgba(20,14,30,${(.2 * k).toFixed(3)})`; ctx.fill(); ctx.restore();
  }
  // the hip in world space; squash scales about the feet
  const sq = f.squash || 1;
  ctx.translate(f.x, f.y); ctx.scale(1 / Math.sqrt(sq), sq); ctx.translate(-f.x, -f.y);
  const hipX = f.x + p.root[0] * legL * s * fl, hipY = f.y - (st.hip - p.root[1] * legL) * s;
  if (p.rot) { ctx.translate(hipX, hipY); ctx.rotate(p.rot * fl); ctx.translate(-hipX, -hipY); }
  const breath = Math.sin((window.__T || 0) * 2.4 + (f.seed || 0)) * .006 * s;
  const neckX = hipX + Math.sin(p.lean) * fl * st.torso * s, neckY = hipY - Math.cos(p.lean) * st.torso * s - breath;
  const ha = p.lean + p.head;
  const headX = neckX + Math.sin(ha) * fl * st.headOff * s, headY = neckY - Math.cos(ha) * st.headOff * s;
  const hr = st.headR * s;
  const sh = { L: shoulderAt(st, s, fl, hipX, hipY, neckX, neckY, 'L'), R: shoulderAt(st, s, fl, hipX, hipY, neckX, neckY, 'R') };
  // targets in world space (body frame follows lean for hands)
  const tgt = (anchorX, anchorY, v, len, k) => {
    const w = f.grip && f.grip[k];
    if (w) return w;
    return [anchorX + v[0] * len * s * fl, anchorY + v[1] * len * s];
  };
  const hands = {}, feet = {};
  for (const k of ['L', 'R']) {
    let h = tgt(sh[k][0], sh[k][1], p.hands[k], armL, k);
    // never through the head: push the hand out to the head's edge
    const dx = h[0] - headX, dy = h[1] - headY, d = Math.hypot(dx, dy), m = hr * 1.12;
    if (d < m && !(f.grip && f.grip[k])) { const u = d > 1e-3 ? [dx / d, dy / d] : [fl, 0]; h = [headX + u[0] * m, headY + u[1] * m]; }
    hands[k] = h;
    feet[k] = (f.feetW && f.feetW[k]) || tgt(hipX, hipY, p.feet[k], legL, 'F' + k);
  }
  // arms never cross the head: flip the elbow, or swing the hand round the shoulder away from the head
  const segDist = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy || 1, u = clamp(((px - x1) * dx + (py - y1) * dy) / l, 0, 1); return Math.hypot(px - x1 - u * dx, py - y1 - u * dy); };
  const armQ = {};
  for (const k of ['L', 'R']) {
    const l1 = st.arm[0] * s, l2 = st.arm[1] * s, need = hr * 1.04, gripped = !!(f.grip && f.grip[k]);
    const [shX, shY] = sh[k];
    const clear = (q) => Math.min(segDist(headX, headY, q[0], q[1], q[2], q[3]), segDist(headX, headY, shX, shY, q[0], q[1]) + hr * .25);
    let best = null;
    const tryIt = (hh, b) => { const q = ik2(shX, shY, hh[0], hh[1], l1, l2, b); const c = clear(q); if (!best || c > best.c + 1e-6) best = { q, c, h: hh }; return c >= need; };
    const fixed = f.elbow && f.elbow[k];   // elbow: { L: 1 | -1, R } holds the bend, so a shaking arm never flips
    let ok = fixed ? (tryIt(hands[k], fixed * fl), true) : tryIt(hands[k], fl) || tryIt(hands[k], -fl);
    if (!ok && !gripped) {
      const h = hands[k], a0 = Math.atan2(h[1] - shY, h[0] - shX), r = Math.hypot(h[0] - shX, h[1] - shY);
      const side = Math.sign(h[0] - headX) || (k === 'L' ? -fl : fl);
      for (let i = 1; i <= 26 && !ok; i++) { const a = a0 + side * .06 * i, hh = [shX + Math.cos(a) * r, shY + Math.sin(a) * r]; ok = tryIt(hh, fl) || tryIt(hh, -fl); }
    }
    if (gripped && !f.dry && f.name !== '_ghost' && f.alpha !== 0 && window.markReach) { const g = f.grip[k], miss = Math.hypot(g[0] - best.q[2], g[1] - best.q[3]) / s; if (miss > .05) window.markReach(ctx, f.name || 'person', k, best.q[2], best.q[3], miss); }
    armQ[k] = best.q; hands[k] = [best.q[2], best.q[3]];
  }
  if (f.dry) { ctx.restore(); return { hands, feet, head: [headX, headY, hr], hip: [hipX, hipY] }; }
  const limbsOnly = !!f.limbsOnly;   // a smear copy: arms and legs only
  const ink = f.style === 'trait' ? TRAIT_COL(f) : INK;
  const far = f.style === 'trait' ? TRAIT_DARK(f) : INK;
  const only = f.only === 'scarf';   // draw nothing but the scarf (to lay it over a recoloured figure)
  if (only) ctx.globalAlpha = 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const lw = st.limbW * s, ol = st.limbLine * s;
  const path = (ax, ay, q, k) => { ctx.beginPath(); ctx.moveTo(ax, ay); if (k > 0) { const mx = (ax + q[2]) / 2, my = (ay + q[3]) / 2; ctx.quadraticCurveTo(q[0] + k * (q[0] - mx), q[1] + k * (q[1] - my), q[2], q[3]); } else { ctx.lineTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); } };
  const strokeLimb = (ax, ay, q, k, col, w, edge) => {
    if (edge) { path(ax, ay, q, k); ctx.strokeStyle = INK; ctx.lineWidth = w + edge * 2; ctx.stroke(); }
    path(ax, ay, q, k); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  };
  const pants = f.pants && f.style === 'classic' ? f.pants : null;
  const limb = (ax, ay, t, l, bend, col, w) => {
    const q = ik2(ax, ay, t[0], t[1], l[0] * s, l[1] * s, bend);
    if (pants) strokeLimb(ax, ay, q, st.legCurve, pants, w * 2.4, st.outline * s * .8);
    else strokeLimb(ax, ay, q, st.legCurve, col, w, ol);
    return q;
  };
  const arm = (k, col) => { const q = armQ[k]; strokeLimb(sh[k][0], sh[k][1], q, st.curve, col, lw, ol); return q; };
  const foot = (q, col) => {
    const sx = q[2] + fl * .022 * s, sy = q[3] + .004 * s;
    if (f.style === 'classic') { ellipse(ctx, sx, sy, .045 * s, .024 * s); ctx.fillStyle = f.shoes || col; ctx.fill(); if (f.shoes) { ctx.lineWidth = st.outline * s * .7; ctx.strokeStyle = INK; ctx.stroke(); } }
    else if (f.shoes) { ellipse(ctx, q[2] + fl * .03 * s, q[3], .05 * s, .03 * s); ctx.fillStyle = f.shoes; ctx.fill(); ctx.lineWidth = ol; ctx.strokeStyle = INK; ctx.stroke(); }
  };
  const hand = (q, col, k) => drawHand(ctx, (p.hs && p.hs[k]) || 'fist', q, col, f.style === 'classic' ? .036 * s : lw * .55, f.style === 'classic' ? 0 : ol, fl, f.style === 'classic');
  // a long robe or cape hanging behind the figure (f.robe = colour), with a fur hem; it swings back when the figure moves
  if (f.robe && !limbsOnly) {
    const sw = clamp(-(f.vx || 0) / s * .12, -.16, .16) * s + Math.sin((window.__T || 0) * 2 + (f.seed || 0)) * .008 * s, top = neckY + .0 * s, bot = Math.min(hipY + legL * s * .86, f.y - .03 * s);
    const cape = (k0) => { const y0 = lerp(top, bot, k0), w0 = lerp(.1, .25, k0) * s; ctx.beginPath(); ctx.moveTo(lerp(neckX, hipX + sw, k0) - w0, y0); ctx.quadraticCurveTo(hipX - .2 * s + sw * .5, lerp(y0, bot, .5), hipX - .26 * s + sw, bot); ctx.quadraticCurveTo(hipX + sw, bot + .035 * s, hipX + .26 * s + sw, bot); ctx.quadraticCurveTo(hipX + .2 * s + sw * .5, lerp(y0, bot, .5), lerp(neckX, hipX + sw, k0) + w0, y0); ctx.closePath(); };
    ctx.lineWidth = st.outline * s; ctx.strokeStyle = INK; cape(0); ctx.fillStyle = f.robe; ctx.fill(); ctx.stroke();
    if (f.fur !== false) { ctx.save(); cape(0); ctx.clip(); ctx.beginPath(); ctx.moveTo(hipX - .4 * s, bot - .055 * s); ctx.quadraticCurveTo(hipX, bot - .02 * s, hipX + .4 * s, bot - .055 * s); ctx.lineTo(hipX + .4 * s, bot + .1 * s); ctx.lineTo(hipX - .4 * s, bot + .1 * s); ctx.closePath(); ctx.fillStyle = '#f7f1e4'; ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  // far side
  if (!f.noLegs) foot(limb(hipX - fl * .03 * s, hipY, feet.L, st.leg, -fl, far, lw), far);
  const qa = arm('L', far); hand(qa, far, 'L');
  if (f.propBehind) f.propBehind(ctx, hands, fl);
  // a dress or skirt hides the top of both legs: the near leg goes under it
  const dressed = f.outfit === 'dress' || f.outfit === 'skirt';
  const nearLeg = () => f.noLegs || foot(limb(hipX + fl * .03 * s, hipY, feet.R, st.leg, -fl, ink, lw), ink);
  if (dressed) nearLeg();
  // a scarf: the tail streams behind when the figure moves, hangs when it stands (f.scarf = colour)
  const T = window.__T || 0, vx = f.vx || 0, vy = f.vy || 0, spd = Math.hypot(vx, vy) / s;
  // standing, the tail hangs down the front of the chest (drawn over the body, so it never reads as a sleeve); moving, it streams out behind
  const scarfFront = f.scarf && !limbsOnly && clamp(spd / 1.6) < .35;
  const scarfTail = () => {
    const back = vx > 3 ? -1 : vx < -3 ? 1 : -fl, flow = clamp(spd / 1.6), n = 8, L = (scarfFront ? .3 : .4) * s, SW = .072 * s;
    const wk = clamp((hr + .012 * s) / (st.headOff * s), 0, 1), wX = lerp(headX, neckX, wk), wY = lerp(headY, neckY, wk);   // just under the chin
    const pts = [scarfFront ? [wX - back * .035 * s, wY + .03 * s] : [wX + back * .07 * s, wY + .02 * s]];
    for (let i = 1; i <= n; i++) {
      const u = i / n, a = lerp(Math.PI / 2 - back * (.42 - .22 * u), back > 0 ? -.12 : Math.PI + .12, flow * (.55 + .45 * u));
      const wv = Math.sin(T * (4 + 12 * flow) - i * .9) * (.03 + .06 * flow) * s * u;
      const p0 = pts[i - 1]; pts.push([p0[0] + Math.cos(a) * L / n - Math.sin(a) * wv * .35, p0[1] + Math.sin(a) * L / n + Math.cos(a) * wv * .35]);
    }
    const sc = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); ctx.lineTo(...pts[n]); };
    ctx.lineCap = 'round'; sc(); ctx.strokeStyle = INK; ctx.lineWidth = SW + st.outline * s * 1.6; ctx.stroke(); sc(); ctx.strokeStyle = f.scarf; ctx.lineWidth = SW; ctx.stroke();
    // a stripe near the end
    const e = pts[n], d = pts[n - 1];
    // the fringe at the end: four short strands carrying on in the tail's direction
    { const ang = Math.atan2(e[1] - d[1], e[0] - d[0]), px = -Math.sin(ang), py = Math.cos(ang);
      for (const [lw, col] of [[.026 * s, INK], [.012 * s, f.scarf]]) for (let k = 0; k < 6; k++) { ctx.lineWidth = lw; ctx.strokeStyle = col; const o = (k - 2.5) / 2.5 * SW * .46, ln = .042 * s * (1 + .15 * Math.sin(T * 9 + k)); ctx.beginPath(); ctx.moveTo(e[0] + px * o, e[1] + py * o); ctx.lineTo(e[0] + px * o + Math.cos(ang) * ln, e[1] + py * o + Math.sin(ang) * ln); ctx.stroke(); } }
    ctx.beginPath(); ctx.moveTo(lerp(d[0], e[0], .3), lerp(d[1], e[1], .3)); ctx.lineTo(lerp(d[0], e[0], .55), lerp(d[1], e[1], .55)); ctx.strokeStyle = f.scarfStripe || '#ffffff'; ctx.lineWidth = SW; ctx.lineCap = 'butt'; ctx.stroke(); ctx.lineCap = 'round';
  };
  if (only) { ctx.globalAlpha = f.alpha == null ? 1 : f.alpha; scarfTail(); ctx.globalAlpha = 0; }
  else if (f.scarf && !limbsOnly && !scarfFront) scarfTail();
  // body
  if (limbsOnly) { /* no body */ }
  else if (f.style === 'classic') drawBean(ctx, hipX, hipY, neckX, neckY, s, f, fl);
  else {
    if (ol) { ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(neckX, neckY); ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.25 + ol * 2; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(neckX, neckY); ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.25; ctx.stroke();
    if (dressed) {
      // a fitted dress (shoulders to below the hip) or a skirt (waist to below the hip), along the body's axis
      const len = Math.hypot(neckX - hipX, neckY - hipY) || 1, ux = (neckX - hipX) / len, uy = (neckY - hipY) / len;
      const P = (u, v) => [hipX + ux * u * len - uy * v * fl, hipY + uy * u * len + ux * v * fl];
      const hem = -.17 * s / len, sw = lw * 1.0, ww = lw * .7, hw = .21 * s;
      const pts = f.outfit === 'dress' ? [P(.98, -sw), P(.98, sw), P(.55, ww), P(.12, ww * 1.4), P(hem, hw), P(hem, -hw * .92), P(.12, -ww * 1.4), P(.55, -ww)]
                                       : [P(.32, -ww * 1.2), P(.32, ww * 1.2), P(hem, hw), P(hem, -hw * .92)];
      ctx.beginPath(); ctx.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      ctx.closePath(); ctx.fillStyle = f.dressCol || far; ctx.fill(); ctx.lineWidth = ol || st.outline * s; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  if (!dressed) nearLeg();
  // the scarf's wrap round the neck sits over the body, under the head
  if (only) ctx.globalAlpha = f.alpha == null ? 1 : f.alpha;
  else if (scarfFront) scarfTail();
  if (f.scarf && !limbsOnly) { const wk = clamp((hr + .012 * s) / (st.headOff * s), 0, 1); ctx.save(); ctx.translate(lerp(headX, neckX, wk), lerp(headY, neckY, wk)); ctx.rotate(p.lean * fl); rrect(ctx, -.115 * s, -.035 * s, .23 * s, .07 * s, .035 * s); ctx.fillStyle = f.scarf; ctx.fill(); ctx.lineWidth = st.outline * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  if (only) { if (f.frost) { ctx.translate(headX, headY); ctx.rotate(ha * fl * .6); ctx.translate(-headX, -headY); drawFrost(ctx, headX, headY, hr, f.face, fl, f); } ctx.restore(); return null; }
  if (f.robe && !limbsOnly) {
    const wk = clamp((hr + .02 * s) / (st.headOff * s), 0, 1), cxx = lerp(headX, neckX, wk), cyy = lerp(headY, neckY, wk);
    if (f.chain) { ctx.beginPath(); ctx.moveTo(cxx - .1 * s, cyy); ctx.quadraticCurveTo(cxx, cyy + .26 * s, cxx + .1 * s, cyy); ctx.lineWidth = .03 * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = .016 * s; ctx.strokeStyle = '#f2c230'; ctx.stroke(); circle(ctx, cxx, cyy + .14 * s, .028 * s); ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.lineWidth = st.outline * s * .7; ctx.strokeStyle = INK; ctx.stroke(); }
    rrect(ctx, cxx - .15 * s, cyy - .035 * s, .3 * s, .085 * s, .042 * s); ctx.fillStyle = f.fur === false ? f.robe : '#f7f1e4'; ctx.fill(); ctx.lineWidth = st.outline * s; ctx.strokeStyle = INK; ctx.stroke();
    if (f.fur !== false) { ctx.lineWidth = .009 * s; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cxx + i * .052 * s, cyy - .004 * s); ctx.lineTo(cxx + i * .052 * s, cyy + .02 * s); ctx.stroke(); } }
  }
  // head
  if (!limbsOnly) {
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(ha * fl * .6); ctx.translate(-headX, -headY);
  if (f.wearBack) f.wearBack(ctx, headX, headY, hr, fl);   // a film's own headwear: the part behind the head
  if (f.hat) drawHairBack(ctx, f.hat, headX, headY, hr, f.hatCol || '#3a2a20', fl, st.outline * s, f.seed || 0);
  circle(ctx, headX, headY, hr); ctx.fillStyle = RIG_HEAD; ctx.fill();
  if (f.style === 'classic') { ctx.save(); circle(ctx, headX, headY, hr); ctx.clip(); ctx.beginPath(); ctx.arc(headX, headY, hr + 1, 0, TAU); ctx.arc(headX - fl * hr * .24, headY - hr * .22, hr, 0, TAU, true); ctx.fillStyle = RIG_HEAD_SH; ctx.fill(); ctx.restore(); }
  circle(ctx, headX, headY, hr); ctx.lineWidth = st.outline * s; ctx.strokeStyle = f.style === 'trait' ? ink : INK; ctx.stroke();
  if (f.beard) {   // a full beard along the jaw to a soft point; the mouth is drawn on top of it
    ctx.beginPath(); ctx.moveTo(headX - hr * .98, headY - hr * .22); ctx.quadraticCurveTo(headX - hr * 1.06, headY + hr * 1.0, headX + fl * hr * .12, headY + hr * 1.42); ctx.quadraticCurveTo(headX + hr * 1.06, headY + hr * 1.0, headX + hr * .98, headY - hr * .22);
    ctx.quadraticCurveTo(headX + hr * .74, headY + hr * .36, headX + fl * hr * .16, headY + hr * .3); ctx.quadraticCurveTo(headX - hr * .74, headY + hr * .36, headX - hr * .98, headY - hr * .22); ctx.closePath();
    ctx.fillStyle = f.beard; ctx.fill(); ctx.lineWidth = st.outline * s * .8; ctx.strokeStyle = INK; ctx.stroke();
  }
  if (f.whiskers) whiskers(ctx, headX, headY, hr, f.whiskers);
  // a single curl of hair on top that lags behind the head's movement and springs back (f.curl = colour)
  const curl = () => { if (f.curl) {
    const sway = clamp(-vx / s * .35, -.7, .7) + Math.sin(T * 11) * .12 * clamp(spd) + clamp(vy / s * .2, -.3, .3) * fl, bx = headX - fl * hr * .1, by = headY - hr * .96;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(sway);
    const cv = () => { ctx.beginPath(); ctx.moveTo(0, hr * .12); ctx.bezierCurveTo(-fl * hr * .1, -hr * .8, fl * hr * .8, -hr * 1.0, fl * hr * .62, -hr * .48); ctx.quadraticCurveTo(fl * hr * .45, -hr * .22, fl * hr * .22, -hr * .42); };
    ctx.lineCap = 'round'; cv(); ctx.strokeStyle = INK; ctx.lineWidth = hr * .17 + st.outline * s * 1.6; ctx.stroke(); cv(); ctx.strokeStyle = f.curl; ctx.lineWidth = hr * .17; ctx.stroke();
    ctx.restore();
  } };
  if (f.hat === 'crown') curl();   // it comes up out of an open crown, behind the points
  if (f.hat) drawHat(ctx, f.hat, headX, headY, hr, f.hatCol || '#d8312b', fl, st.outline * s);   // over the outline: a hat hides the head's edge
  if (f.wear) f.wear(ctx, headX, headY, hr, fl);   // and the part in front (beards, caps), under the face
  if (f.hat !== 'crown') curl();
  drawFace(ctx, headX, headY, hr, f.face, fl, f, st.outline * s, f.style === 'trait' ? ink : INK);
  if (f.mask) f.mask(ctx, headX, headY, hr, fl);   // worn over the face (a scarf pulled up)
  ctx.restore();
  }
  const qb = arm('R', ink); hand(qb, ink, 'R');
  if (f.prop) f.prop(ctx, hands, fl);
  // register the head and limbs for the 2D check (inside the body transform, so lying and squashed figures report true positions)
  if ((f.alpha == null || f.alpha > .05) && f.name !== '_ghost') {
    if (window.markFace) window.markFace(ctx, headX, headY, hr, f.name || 'figure');
    if (window.markLimbs) window.markLimbs(ctx, f.name || 'figure', { head: [headX, headY, hr], torso: [hipX, hipY, neckX, neckY], arms: [[sh.L[0], sh.L[1], qa[0], qa[1], qa[2], qa[3]], [sh.R[0], sh.R[1], qb[0], qb[1], qb[2], qb[3]]], w: lw });
  }
  ctx.restore();
  return { head: [headX, headY, hr], hands, feet, hip: [hipX, hipY], neck: [neckX, neckY] };
}
const TRAIT_COL = f => f.col || '#3d7be8';
const TRAIT_DARK = f => f.dark || shadeHex(f.col || '#3d7be8', -.38);
function shadeHex(h, k) { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const m = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
// a hand at the end of the forearm q = [elbowX, elbowY, handX, handY], oriented along it; u is the fist radius
function drawHand(ctx, shape, q, col, u, edge, fl, classic) {
  if (!classic && shape === 'fist') return;   // trait limbs end in a round cap already
  const a = Math.atan2(q[3] - q[1], q[2] - q[0]);
  ctx.save(); ctx.translate(q[2], q[3]); ctx.rotate(a); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  const fin = () => { if (edge) { ctx.lineWidth = edge * 2 + ctx.lineWidth; ctx.strokeStyle = INK; } };
  if (shape === 'open') {
    ellipse(ctx, u * .9, 0, u * 1.55, u * 1.05); ctx.fill(); if (edge) { ctx.lineWidth = edge; ctx.stroke(); }
    ellipse(ctx, u * .35, -u * 1.0 * fl, u * .75, u * .42); ctx.fill(); if (edge) { ctx.lineWidth = edge; ctx.stroke(); }
  } else if (shape === 'point') {
    ctx.beginPath(); ctx.moveTo(u * .4, 0); ctx.lineTo(u * 2.6, 0); if (edge) { ctx.lineWidth = u * .9 + edge * 2; ctx.strokeStyle = INK; ctx.stroke(); } ctx.lineWidth = u * .9; ctx.strokeStyle = col; ctx.stroke();
    circle(ctx, u * .5, 0, u * 1.1); ctx.fill(); if (edge) { ctx.lineWidth = edge; ctx.strokeStyle = INK; ctx.stroke(); }
  } else if (shape === 'thumb') {
    ctx.rotate(-a);   // the thumb points up on screen whatever the arm does
    ctx.beginPath(); ctx.moveTo(0, -u * .4); ctx.lineTo(0, -u * 2.3); if (edge) { ctx.lineWidth = u * .9 + edge * 2; ctx.strokeStyle = INK; ctx.stroke(); } ctx.lineWidth = u * .9; ctx.strokeStyle = col; ctx.stroke();
    rrect(ctx, -u * 1.1, -u * .7, u * 2.2, u * 1.6, u * .5); ctx.fill(); if (edge) { ctx.lineWidth = edge; ctx.strokeStyle = INK; ctx.stroke(); }
  } else { circle(ctx, u * .15, 0, u * 1.12); ctx.fill(); if (edge) { ctx.lineWidth = edge; ctx.stroke(); } }
  ctx.restore();
}
// reaction symbols beside the head: '!', '?', 'anger', 'sweat', 'love', 'idea', 'zzz', 'stars', 'sparkle', 'music', 'shock'
// age = seconds since it started, dur = how long it stays; (x, y, r) = the head; side = which side of the head (+1 right)
function drawEmote(ctx, kind, x, y, r, age, dur, side, lift = 0) {
  if (age < 0 || age > dur) return;
  if (lift && ['!', '?', 'idea', 'zzz', 'stars', 'love', 'music'].includes(kind)) y -= lift * r;   // clear a hair curl or a tall hat
  if (lift && kind === 'anger') x += side * r * .45;
  if (kind !== 'sweat' && kind !== 'shock') r *= 1.35;
  const pop = age < .22 ? EASES_BACK(age / .22) : 1, fade = clamp((dur - age) / .25), T = age;
  ctx.save(); ctx.globalAlpha *= fade; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const ink = (w) => { ctx.lineWidth = w; ctx.strokeStyle = INK; };
  const at = (dx, dy, sc) => { ctx.translate(x + dx, y + dy); ctx.scale(sc, sc); };
  if (kind === '!' || kind === '?') {
    at(side * r * 1.15, -r * 1.35, pop * (1 + .06 * Math.sin(T * 14)));
    ctx.font = `900 ${r * 1.3}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = r * .16; ctx.strokeStyle = INK; ctx.strokeText(kind, 0, 0);
    ctx.fillStyle = kind === '!' ? '#ff4a3d' : '#3d8bff'; ctx.fillText(kind, 0, 0);
  } else if (kind === 'anger') {
    at(side * r * .95, -r * .85, pop * (1 + .12 * Math.max(0, Math.sin(T * 9))));
    ctx.strokeStyle = '#e0302a'; ctx.lineWidth = r * .14;
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(r * .1, -r * .32); ctx.quadraticCurveTo(r * .1, -r * .1, r * .32, -r * .1); ctx.stroke(); ctx.restore(); }
  } else if (kind === 'sweat') {
    at(side * r * 1.02, -r * .45 + Math.min(T, 1) * r * .35, pop);
    ctx.beginPath(); ctx.moveTo(0, -r * .32); ctx.quadraticCurveTo(r * .22, 0, 0, r * .14); ctx.quadraticCurveTo(-r * .22, 0, 0, -r * .32); ctx.fillStyle = '#7cc8ff'; ctx.fill(); ink(r * .07); ctx.stroke();
  } else if (kind === 'love') {
    for (let i = 0; i < 3; i++) { const u = ((T * .7 + i / 3) % 1); ctx.save(); at(side * r * (.9 + .25 * Math.sin(u * 6 + i)), -r * (.6 + u * 1.3), pop * (1 - u * .5));
      ctx.beginPath(); const h = r * .28; ctx.moveTo(0, h * .9); ctx.bezierCurveTo(-h * 1.6, -h * .2, -h * .5, -h * 1.3, 0, -h * .35); ctx.bezierCurveTo(h * .5, -h * 1.3, h * 1.6, -h * .2, 0, h * .9);
      ctx.fillStyle = '#ff5c8a'; ctx.fill(); ink(r * .06); ctx.stroke(); ctx.restore(); }
  } else if (kind === 'idea') {
    at(0, -r * 1.75, pop);
    for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .55, Math.sin(a) * r * .55); ctx.lineTo(Math.cos(a) * r * (.75 + .06 * Math.sin(T * 10 + i)), Math.sin(a) * r * (.75 + .06 * Math.sin(T * 10 + i))); ctx.strokeStyle = '#ffc928'; ctx.lineWidth = r * .09; ctx.stroke(); }
    circle(ctx, 0, -r * .05, r * .36); ctx.fillStyle = '#ffe25c'; ctx.fill(); ink(r * .07); ctx.stroke();
    ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-r * .17, r * .3, r * .34, r * .2); ctx.strokeRect(-r * .17, r * .3, r * .34, r * .2);
  } else if (kind === 'zzz') {
    ctx.font = `900 ${r * .7}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) { const u = ((T * .5 + i / 3) % 1); ctx.save(); at(side * r * (.9 + u * .7), -r * (.7 + u * 1.2), pop * (.6 + u * .6)); ctx.globalAlpha *= Math.min(1, (1 - u) * 3); ctx.lineWidth = r * .1; ctx.strokeStyle = INK; ctx.strokeText('Z', 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText('Z', 0, 0); ctx.restore(); }
  } else if (kind === 'stars') {
    for (let i = 0; i < 3; i++) { const a = T * 4 + i * TAU / 3; ctx.save(); at(Math.cos(a) * r * .95, -r * 1.05 + Math.sin(a) * r * .25, pop); ctx.rotate(T * 3);
      ctx.beginPath(); for (let k = 0; k < 10; k++) { const rr = (k % 2 ? .12 : .28) * r, b = k * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); } ctx.closePath(); ctx.fillStyle = '#ffd23a'; ctx.fill(); ink(r * .05); ctx.stroke(); ctx.restore(); }
  } else if (kind === 'sparkle') {
    for (let i = 0; i < 4; i++) { const ph = (T * 1.6 + i * .27) % 1, sc = Math.sin(ph * Math.PI) * pop; ctx.save(); at(Math.cos(i * 1.9 + 1) * r * 1.3, -r * .3 + Math.sin(i * 2.3) * r * .9, sc);
      ctx.beginPath(); ctx.moveTo(0, -r * .3); ctx.quadraticCurveTo(0, 0, r * .3, 0); ctx.quadraticCurveTo(0, 0, 0, r * .3); ctx.quadraticCurveTo(0, 0, -r * .3, 0); ctx.quadraticCurveTo(0, 0, 0, -r * .3); ctx.fillStyle = '#fff6b0'; ctx.fill(); ink(r * .04); ctx.stroke(); ctx.restore(); }
  } else if (kind === 'music') {
    for (let i = 0; i < 2; i++) { const u = ((T * .6 + i / 2) % 1); ctx.save(); at(side * r * (1.0 + u * .5), -r * (.5 + u * 1.2), pop); ctx.globalAlpha *= Math.min(1, (1 - u) * 3); ctx.rotate(.2 * Math.sin(T * 6 + i));
      ellipse(ctx, 0, 0, r * .16, r * .12); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.moveTo(r * .14, 0); ctx.lineTo(r * .14, -r * .5); ctx.lineTo(r * .34, -r * .38); ink(r * .07); ctx.stroke(); ctx.restore(); }
  } else if (kind === 'shock') {
    at(0, 0, 1); ink(r * .09);
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + sd * (.55 + i * .32), r0 = r * (1.18 + .05 * Math.sin(T * 20)), r1 = r0 + r * .32 * pop; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  }
  ctx.restore();
}
const EASES_BACK = u => { const c = 1.9; u = clamp(u); return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
function drawBean(ctx, hx, hy, nx, ny, s, f, fl) {
  const ang = Math.atan2(nx - hx, -(ny - hy)), len = Math.hypot(nx - hx, ny - hy);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
  const w = ((f.build && f.build.w) || .25) * s, top = -len - .08 * s, bot = .04 * s;
  const dress = f.outfit === 'dress', skirt = f.outfit === 'skirt';
  const shape = () => { ctx.beginPath(); if (dress) { const r0 = .1 * s, b2 = bot + (f.gown || .1) * s; ctx.moveTo(-w / 2, top + r0); ctx.quadraticCurveTo(-w / 2, top, -w / 2 + r0, top); ctx.lineTo(w / 2 - r0, top); ctx.quadraticCurveTo(w / 2, top, w / 2, top + r0); ctx.lineTo(w / 2, top + (bot - top) * .45); ctx.lineTo(w * .95, b2); ctx.quadraticCurveTo(0, b2 + .03 * s, -w * .95, b2); ctx.lineTo(-w / 2, top + (bot - top) * .45); ctx.closePath(); } else ctx.roundRect(-w / 2, top, w, bot - top, [.1 * s, .1 * s, .12 * s, .12 * s]); };
  const cols = f.cols || ['#e0392f', '#e0392f'];
  shape(); ctx.fillStyle = cols[0]; ctx.fill();
  if (cols[1] && cols[1] !== cols[0]) { ctx.save(); shape(); ctx.clip(); ctx.fillStyle = cols[1]; for (let i = 0; i < 6; i++) ctx.fillRect(-w, top + .035 * s + i * .07 * s, w * 2, .035 * s); ctx.restore(); }
  if (f.pattern) { ctx.save(); shape(); ctx.clip(); f.pattern(ctx, s, w, top, bot); ctx.restore(); }   // printed cloth: draw it over the box -w..w, top..hem
  ctx.save(); shape(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(fl > 0 ? w * .12 : -w, top, w, bot - top + 1); ctx.restore();
  shape(); ctx.lineWidth = .017 * s; ctx.strokeStyle = INK; ctx.stroke();
  if (skirt) { const b2 = bot + .08 * s; ctx.beginPath(); ctx.moveTo(-w * .5, bot - .07 * s); ctx.lineTo(w * .5, bot - .07 * s); ctx.lineTo(w * .85, b2); ctx.quadraticCurveTo(0, b2 + .03 * s, -w * .85, b2); ctx.closePath(); ctx.fillStyle = f.dressCol || '#2f3a5a'; ctx.fill(); ctx.lineWidth = .017 * s; ctx.stroke(); }
  ctx.restore();
}
// hair that falls behind the head (drawn before the head): long hair, a ponytail that swings
function drawHairBack(ctx, kind, x, y, r, col, fl, lw, seed) {
  if (kind !== 'long' && kind !== 'ponytail' && kind !== 'hood') return;
  ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.fillStyle = col;
  if (kind === 'hood') { circle(ctx, x, y + r * .05, r * 1.24); ctx.fill(); ctx.stroke(); }
  else if (kind === 'long') { ctx.beginPath(); ctx.moveTo(x - r * 1.05, y - r * .2); ctx.quadraticCurveTo(x - r * 1.25, y + r * .9, x - r * .95 - fl * r * .1, y + r * 1.35); ctx.lineTo(x + r * .95 - fl * r * .1, y + r * 1.35); ctx.quadraticCurveTo(x + r * 1.25, y + r * .9, x + r * 1.05, y - r * .2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else { const sw = Math.sin((window.__T || 0) * 5 + seed) * .25, bx = x - fl * r * 1.0, by = y - r * .35;
    ctx.beginPath(); ctx.moveTo(bx, by - r * .2); ctx.quadraticCurveTo(bx - fl * r * (.75 + sw * .3), by + r * .2, bx - fl * r * (.45 + sw), by + r * 1.05); ctx.quadraticCurveTo(bx - fl * r * .2, by + r * .4, bx + fl * r * .1, by + r * .1); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function drawHat(ctx, kind, x, y, r, col, fl, lw) {
  ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = INK;
  const fringe = () => { ctx.beginPath(); ctx.arc(x, y, r * 1.02, Math.PI * 1.05, -Math.PI * .05); ctx.quadraticCurveTo(x + fl * r * .3, y - r * .55, x - fl * r * .2, y - r * .45); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  if (kind === 'long' || kind === 'ponytail') fringe();
  else if (kind === 'bun') { fringe(); circle(ctx, x - fl * r * .15, y - r * 1.12, r * .34); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); }
  else if (kind === 'spiky') { ctx.beginPath(); const n = 10; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.04 + .92 * i / n), rr = r * (i % 2 ? 1.4 : 1.0); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.quadraticCurveTo(x + fl * r * .2, y - r * .5, x - r * .99, y - r * .12); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); }
  else if (kind === 'tophat') { rrect(ctx, x - r * 1.15, y - r * .82, r * 2.3, r * .2, r * .08); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); rrect(ctx, x - r * .7, y - r * 1.85, r * 1.4, r * 1.08, r * .08); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c23a3a'; ctx.fillRect(x - r * .7, y - r * 1.0, r * 1.4, r * .16); }
  else if (kind === 'helmet') { ctx.beginPath(); ctx.arc(x, y - r * .05, r * 1.1, Math.PI * 1.13, -Math.PI * .13); ctx.lineTo(x + fl * r * 1.3, y - r * .44); ctx.lineTo(x - fl * r * 1.1, y - r * .44); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x, y - r * .48); ctx.stroke(); }
  else if (kind === 'beanie') { ctx.beginPath(); ctx.arc(x, y - r * .42, r * .98, Math.PI * 1.0, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); rrect(ctx, x - r * 1.04, y - r * .6, r * 2.08, r * .26, r * .12); ctx.fillStyle = shadeHex(col, -.15); ctx.fill(); ctx.stroke(); circle(ctx, x, y - r * 1.42, r * .17); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); }
  else if (kind === 'cap') { ctx.beginPath(); ctx.ellipse(x, y - r * .4, r * 1.0, r * .66, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + fl * r * .85, y - r * .42, r * .6, r * .12, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  else if (kind === 'hair') { ctx.beginPath(); ctx.arc(x, y, r * 1.02, Math.PI * 1.05, -Math.PI * .05); ctx.quadraticCurveTo(x + fl * r * .3, y - r * .55, x - fl * r * .2, y - r * .45); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); }

  else if (kind === 'crown') {   // a gold crown: a band, five points with balls, red and blue stones
    const w = r * .92, y0 = y - r * .5, y1 = y - r * .82, pk = y - r * 1.5;
    ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x - w * 1.12, pk + r * .12); ctx.lineTo(x - w * .56, y1); ctx.lineTo(x - w * .02, pk - r * .12); ctx.lineTo(x + w * .56, y1); ctx.lineTo(x + w * 1.12, pk + r * .12); ctx.lineTo(x + w, y0); ctx.quadraticCurveTo(x, y0 + r * .16, x - w, y0); ctx.closePath();
    ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.stroke();
    for (const [dx, dy] of [[-1.12, pk + r * .12], [-.02, pk - r * .12], [1.12, pk + r * .12]]) { circle(ctx, x + w * dx, dy, r * .11); ctx.fillStyle = '#fff2b0'; ctx.fill(); ctx.stroke(); }
    [-.55, 0, .55].forEach((dx, i) => { circle(ctx, x + w * dx, y0 - r * .1 + (i === 1 ? r * .05 : 0), r * .1); ctx.fillStyle = i === 1 ? '#2f6fd8' : '#d6342c'; ctx.fill(); ctx.lineWidth = lw * .6; ctx.stroke(); ctx.lineWidth = lw; });
  }
  else if (kind === 'turban') {   // a large wrapped turban with a jewel and a plume
    ctx.beginPath(); ctx.ellipse(x + fl * r * .1, y - r * 1.62, r * .34, r * .3, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * .98, y - r * .42); ctx.bezierCurveTo(x - r * 1.62, y - r * .8, x - r * 1.05, y - r * 1.68, x, y - r * 1.62); ctx.bezierCurveTo(x + r * 1.05, y - r * 1.68, x + r * 1.62, y - r * .8, x + r * .98, y - r * .42); ctx.quadraticCurveTo(x, y - r * .26, x - r * .98, y - r * .42); ctx.closePath(); ctx.fillStyle = '#fffdf2'; ctx.fill(); ctx.stroke();
    ctx.lineWidth = lw * .55; ctx.beginPath(); ctx.moveTo(x - r * 1.2, y - r * .86); ctx.quadraticCurveTo(x - r * .1, y - r * .62, x + r * .82, y - r * 1.46); ctx.moveTo(x - r * .98, y - r * 1.24); ctx.quadraticCurveTo(x - r * .1, y - r * 1.0, x + r * .34, y - r * 1.58); ctx.moveTo(x + r * 1.22, y - r * .84); ctx.quadraticCurveTo(x + r * .6, y - r * .62, x + r * .1, y - r * .72); ctx.stroke();
    ctx.lineWidth = lw * .8; ctx.beginPath(); ctx.moveTo(x + fl * r * .3, y - r * .9); ctx.quadraticCurveTo(x + fl * r * .1, y - r * 1.7, x + fl * r * .5, y - r * 2.15); ctx.quadraticCurveTo(x + fl * r * .75, y - r * 1.6, x + fl * r * .3, y - r * .9); ctx.fillStyle = '#e8b04a'; ctx.fill(); ctx.stroke();
    circle(ctx, x + fl * r * .3, y - r * .84, r * .15); ctx.fillStyle = '#2f9a6a'; ctx.fill(); ctx.stroke();
  }
  else if (kind === 'beret') {   // a soft medieval cap that flops to the back, with a feather
    ctx.beginPath(); ctx.moveTo(x + fl * r * .95, y - r * .5); ctx.quadraticCurveTo(x + fl * r * .85, y - r * 1.25, x - fl * r * .2, y - r * 1.2); ctx.quadraticCurveTo(x - fl * r * 1.5, y - r * 1.1, x - fl * r * 1.35, y - r * .42); ctx.quadraticCurveTo(x - fl * r * .2, y - r * .28, x + fl * r * .95, y - r * .5); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - fl * r * .7, y - r * .7); ctx.quadraticCurveTo(x - fl * r * 1.2, y - r * 1.7, x - fl * r * 1.9, y - r * 1.55); ctx.quadraticCurveTo(x - fl * r * 1.5, y - r * 1.05, x - fl * r * .7, y - r * .7); ctx.closePath(); ctx.fillStyle = '#fffdf2'; ctx.fill(); ctx.lineWidth = lw * .7; ctx.stroke();
  }
  else if (kind === 'headband') { rrect(ctx, x - r * 1.02, y - r * .62, r * 2.04, r * .26, r * .1); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - fl * r, y - r * .5); ctx.quadraticCurveTo(x - fl * r * 1.5, y - r * .3, x - fl * r * 1.7, y + r * .1); ctx.lineWidth = r * .14; ctx.strokeStyle = col; ctx.stroke(); }
  ctx.restore();
}
// turn: 0 faces the camera, .35 three-quarter (default), 1 full side view (one eye, a nose on the edge, the mouth at the front)
// frost on the lashes, brows and curl (f.frost = 0..1); drawn with only: 'scarf', over a recoloured figure, so it stays white
function drawFrost(ctx, x, y, r, fc, fl, f) {
  const turn = f.turn != null ? f.turn : .35, lk = f.look || [0, 0], prof = clamp((Math.abs(turn) - .55) / .35), dirF = fl * (turn < 0 ? -1 : 1), k = f.frost;
  const cx = x + lerp(fl * turn * r * .32, dirF * r * .3, prof) + lk[0] * r * .12, cy = y - r * .06 + lk[1] * r * .1, sp = r * .33 * (1 - Math.abs(turn) * .18), er = r * .13, eye = Math.max(.3, Math.min((fc.eye || 1) * (1 - (f.blink || 0)), 1.4));
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff';
  for (const sd of [-1, 1]) {
    const back = sd !== dirF; if (back && prof > .6) continue;
    const ex = cx + sd * sp * (1 - prof * (back ? .55 : .35)), top = cy - er * 1.25 * eye, by = cy - er * 2.2 - (fc.browUp || 0) * er * 1.4, tilt = (fc.brow || 0) * er * 1.1;
    ctx.lineWidth = r * .06; ctx.globalAlpha = Math.min(1, k * 1.4); ctx.beginPath(); ctx.moveTo(ex - er * 1.05, top + er * .75); ctx.quadraticCurveTo(ex, top - er * .75, ex + er * 1.05, top + er * .75); ctx.stroke(); for (const [i, l] of [[-.7, .5], [.1, .3], [.75, .62]]) { ctx.lineWidth = r * .03; ctx.beginPath(); ctx.moveTo(ex + i * er, top + er * .3); ctx.lineTo(ex + i * er, top + er * (.3 + l * 1.3 * k)); ctx.stroke(); }   // a rim of ice on the lid with three small icicles
    ctx.globalAlpha = k; ctx.lineWidth = r * .06; ctx.beginPath(); ctx.moveTo(ex - sd * er * 1.3, by + tilt - r * .035); ctx.lineTo(ex + sd * er * 1.25, by - tilt * .55 - r * .035); ctx.stroke(); ctx.globalAlpha = 1;
  }
  const q = rng(3); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const a = -1.2 + q() * 2.3, d = r * (.72 + q() * .22); ctx.globalAlpha = k * (.35 + .5 * q()); circle(ctx, x + dirF * Math.cos(a) * d, y + Math.sin(a) * d, r * (.012 + q() * .026)); ctx.fill(); }
  ctx.restore();
}
// a moustache (f.stache = its colour): part of the face, always centred between the eyes and the mouth, so it turns and looks with them
// bushy side whiskers: from the ear down the cheek, the chin left bare (f.whiskers = colour)
function whiskers(ctx, x, y, r, col) {
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + q * r * .96, y - r * .3); ctx.quadraticCurveTo(x + q * r * 1.3, y - r * .1, x + q * r * 1.18, y + r * .22); ctx.quadraticCurveTo(x + q * r * 1.28, y + r * .52, x + q * r * 1.0, y + r * .72); ctx.quadraticCurveTo(x + q * r * .9, y + r * 1.0, x + q * r * .58, y + r * .9); ctx.quadraticCurveTo(x + q * r * .66, y + r * .62, x + q * r * .8, y + r * .42); ctx.quadraticCurveTo(x + q * r * .8, y + r * .05, x + q * r * .96, y - r * .3); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = r * .08; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke(); }
}
function stache(ctx, x, y, r, col) {
  ctx.beginPath(); ctx.moveTo(x, y - r * .07); ctx.quadraticCurveTo(x - r * .3, y - r * .19, x - r * .5, y + r * .1); ctx.quadraticCurveTo(x - r * .24, y + r * .16, x, y + r * .05);
  ctx.quadraticCurveTo(x + r * .24, y + r * .16, x + r * .5, y + r * .1); ctx.quadraticCurveTo(x + r * .3, y - r * .19, x, y - r * .07); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = r * .05; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke(); window.__stache = 1;
}
function drawFace(ctx, x, y, r, fc, fl, f, olw = r * .09, olc = INK) {
  if (!fc) fc = MOODS.calm;
  const turn = f.turn != null ? f.turn : .35, lk = f.look || [0, 0];
  const prof = clamp((Math.abs(turn) - .55) / .35), dirF = fl * (turn < 0 ? -1 : 1);
  const cx = x + lerp(fl * turn * r * .32, dirF * r * .3, prof) + lk[0] * r * .12, cy = y - r * .06 + lk[1] * r * .1 + (f.faceDy || 0) * r;   // faceDy: the face sits lower under a hat's brim
  const sp = r * .33 * (1 - Math.abs(turn) * .18), er = r * .13;
  // the nose shows once the head is turned past three-quarter: a bump on the head's front edge
  if (prof > .05) {
    const nx = x + dirF * r * .93, ny = y + r * .06, nr = r * .17 * prof;
    ctx.save(); circle(ctx, nx, ny, nr); ctx.fillStyle = RIG_HEAD; ctx.fill();
    ctx.beginPath(); const a0 = dirF > 0 ? 0 : Math.PI; ctx.arc(nx, ny, nr, a0 - 1.35, a0 + 1.35); ctx.lineWidth = olw; ctx.strokeStyle = olc; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  }
  const t = window.__T || 0;
  const blink = f.blink || 0;
  const eye = (fc.eye || 0) * (1 - blink);
  ctx.save(); ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const back = sd !== dirF, esc = 1 - (back ? prof : 0);
    if (esc < .12) continue;
    ctx.save(); if (back && prof > 0) { ctx.translate(cx + sd * sp * (1 - prof * .55), cy); ctx.scale(esc, 1); ctx.translate(-(cx + sd * sp * (1 - prof * .55)), -cy); }
    const ex = back ? cx + sd * sp * (1 - prof * .55) : cx + sd * sp * (1 - prof * .35), asym = fc.asym ? (sd === fl ? 1 : -1) * fc.asym : 0;
    if (fc.dizzy) { ctx.lineWidth = r * .07; ctx.beginPath(); for (let a = 0; a < 4.5 * Math.PI; a += .3) { const rr = er * .25 + a * er * .09; const px = ex + Math.cos(a + t * 6) * rr, py = cy + Math.sin(a + t * 6) * rr; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    else if (eye < .12) { ctx.lineWidth = r * .12; ctx.beginPath(); const up = (fc.curve || 0) > .5 ? -1 : 1; ctx.moveTo(ex - er * 1.2, cy); ctx.quadraticCurveTo(ex, cy + up * er * 1.1, ex + er * 1.2, cy); ctx.stroke(); }
    else if (fc.crazy) { circle(ctx, ex, cy, er * 1.55 * eye); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = r * .07; ctx.stroke(); circle(ctx, ex + Math.sin(sd * 3 + t * 13) * er * .4, cy + Math.cos(t * 11) * er * .3, er * .6); ctx.fillStyle = INK; ctx.fill(); }
    else { ellipse(ctx, ex, cy, er * (.9 + .1 * eye), er * 1.3 * Math.min(eye, 1.4)); ctx.fill(); circle(ctx, ex - er * .3, cy - er * .45 * Math.min(eye, 1), er * .28); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = INK; }
    // brow: + brow = inner end down (angry), - = inner end up (sad)
    const by = cy - er * 2.2 - (fc.browUp || 0) * er * 1.4 - asym * er * .5;
    const tilt = (fc.brow || 0) * er * 1.1;
    ctx.lineWidth = r * .1; ctx.beginPath(); ctx.moveTo(ex - sd * er * 1.4, by + tilt); ctx.lineTo(ex + sd * er * 1.35, by - tilt * .55); ctx.stroke();   // inner end, outer end
    ctx.restore();
  }
  if (f.patch) {   // an eye patch on the far eye, its strap round the head (f.patch = colour)
    const sd = -fl, ex = cx + sd * sp * (1 - prof * .55); ctx.strokeStyle = f.patch; ctx.lineWidth = r * .08; ctx.beginPath(); ctx.moveTo(x + sd * r * .96, y - r * .1); ctx.lineTo(ex, cy - er * .6); ctx.lineTo(x - sd * r * .7, y - r * .72); ctx.stroke(); ellipse(ctx, ex, cy, er * 1.75, er * 1.95); ctx.fillStyle = f.patch; ctx.fill(); ctx.fillStyle = INK; ctx.strokeStyle = INK;
  }
  if (fc.tear) { ctx.fillStyle = '#6ec3ff'; for (const sd of [-1, 1]) { const ty = cy + er * 1.5 + ((t * 1.6 + (sd + 1) * .3) % 1) * r * .5; ellipse(ctx, cx + sd * sp, ty, er * .45, er * .65); ctx.fill(); } ctx.fillStyle = INK; }
  // blush on warm faces
  if ((fc.curve || 0) > .45 && (fc.brow || 0) < .3 && !fc.crazy) { ctx.fillStyle = `rgba(240,110,120,${Math.min(.35, (fc.curve - .45) * .9).toFixed(3)})`; for (const sd of [-1, 1]) { if (prof > .5 && sd !== dirF) continue; ellipse(ctx, cx + sd * sp * 1.25 * (1 - prof * .3), cy + er * 1.9, er * 1.1, er * .6); ctx.fill(); } ctx.fillStyle = INK; }
  // mouth
  const mx = lerp(cx, x + dirF * r * .58, prof) + (fc.asym ? fl * r * .06 : 0), my = y + r * (f.stache ? .56 : .4) + (f.stache ? lk[1] * r * .1 : 0), mw = r * (f.stache ? .24 : .3) * (1 - prof * .45), open = clamp((fc.open || 0) + (f.talk || 0) * .55, 0, 1.2), cv = fc.curve || 0;
  ctx.lineWidth = r * .11;
  if (f.chatter > .15) {   // teeth knocking together: a wide mouth, two rows that open and shut
    const cw = mw * 1.12, gap = r * .1 * f.chatter * (.5 + .5 * Math.sin(t * TAU * 8.7)), ch = r * .13 + gap / 2, wob = i => Math.sin(i * 2.4 + t * 40) * r * .016;
    const box = () => { ctx.beginPath(); ctx.moveTo(mx - cw, my - ch + wob(0)); for (let i = 1; i <= 4; i++) ctx.lineTo(mx - cw + i * cw / 2, my - ch + wob(i)); for (let i = 4; i >= 0; i--) ctx.lineTo(mx - cw + i * cw / 2, my + ch + wob(i + 5)); ctx.closePath(); };
    box(); ctx.fillStyle = '#5a1e24'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fffdf6'; ctx.fillRect(mx - cw, my - ch - r * .03, cw * 2, ch + r * .03 - gap / 2); ctx.fillRect(mx - cw, my + gap / 2, cw * 2, ch + r * .03);
    ctx.lineWidth = r * .035; ctx.beginPath(); for (let i = 1; i < 6; i++) { const X = mx - cw + i * cw / 3; ctx.moveTo(X, my - ch - r * .03); ctx.lineTo(X, my - gap / 2); ctx.moveTo(X, my + gap / 2); ctx.lineTo(X, my + ch + r * .03); } ctx.moveTo(mx - cw, my - gap / 2); ctx.lineTo(mx + cw, my - gap / 2); if (gap > r * .02) { ctx.moveTo(mx - cw, my + gap / 2); ctx.lineTo(mx + cw, my + gap / 2); } ctx.stroke(); ctx.restore();
    ctx.lineWidth = r * .075; ctx.lineJoin = 'round'; box(); ctx.stroke();
  } else if (open > .12) {
    const mouth = () => {
      ctx.beginPath();
      if (fc.round) ellipse(ctx, mx, my + r * .02, mw * .55 * open, r * .2 * open);
      else { ctx.moveTo(mx - mw, my - cv * r * .08); ctx.quadraticCurveTo(mx, my + r * (.05 + .38 * open) + cv * r * .1, mx + mw, my - cv * r * .08 - (fc.asym ? r * .06 : 0)); ctx.quadraticCurveTo(mx, my + r * .02 * open - cv * r * .05, mx - mw, my - cv * r * .08); }
    };
    mouth(); ctx.fillStyle = '#5a1e24'; ctx.fill();
    // the tongue sits inside the mouth's lowest point; the mouth is traced again after it, or its outline lands on the chin
    if (open > .55 && !fc.round) { ctx.save(); ctx.clip(); ellipse(ctx, mx + fl * mw * .1, my + r * (.04 + .2 * open), mw * .5, r * .09 * open); ctx.fillStyle = '#e8616e'; ctx.fill(); ctx.restore(); mouth(); }
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(mx - mw * .85, my - cv * r * .12); ctx.quadraticCurveTo(mx, my + cv * r * .26, mx + mw * .85, my - cv * r * .12 - (fc.asym ? r * .1 : 0)); ctx.stroke();
  }
  if (f.stache) stache(ctx, lerp(cx, x + dirF * r * .58, prof), y + r * .36 + lk[1] * r * .1, r * (1 - prof * .3), f.stache);
  ctx.restore();
  if (f.sweat) sweat(ctx, x + fl * r * 1.05, y - r * .55, r * 1.3, f.sweat);
}
