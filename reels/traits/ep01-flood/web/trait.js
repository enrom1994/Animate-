// ---------- trait stick figures: one colour per trait, white head, simple face ----------
// A figure is placed by its hip; hands and feet are absolute targets solved with two-bone IK,
// so a pose can grip a rung or a wheel exactly.
const TRAITS = {
  OBSESSION: { col: '#e8413a', dark: '#8f1f1b' },
  MOTIVATION: { col: '#3fbf5a', dark: '#1f6e31' },
  TALENT: { col: '#f2b52a', dark: '#9a6c0c' },
  DISCIPLINE: { col: '#3d7be8', dark: '#1d438f' },
};
const HEADC = '#f6f2ea';
function ik2(ax, ay, tx, ty, l1, l2, bend) {
  let dx = tx - ax, dy = ty - ay; let d = Math.hypot(dx, dy);
  const max = (l1 + l2) * .999; if (d > max) { tx = ax + dx / d * max; ty = ay + dy / d * max; dx = tx - ax; dy = ty - ay; d = max; }
  d = Math.max(d, 1e-3);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const base = Math.atan2(dy, dx) + bend * a;
  return [ax + Math.cos(base) * l1, ay + Math.sin(base) * l1, tx, ty];
}
// o: { x, y: hip, s: height px, trait, flip: 1 faces right, lean (rad, + leans forward),
//      hands: {L:[x,y], R:[x,y]}, feet: {L:[x,y], R:[x,y]}, face: {mood, look, blink}, alpha, rot (whole body, rad) }
function drawTrait(ctx, o) {
  const s = o.s, f = o.flip || 1, C = TRAITS[o.trait];
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.rot) { ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.translate(-o.x, -o.y); }
  const lean = o.lean || 0;
  const nx = o.x + Math.sin(lean) * f * .33 * s, ny = o.y - Math.cos(lean) * .33 * s;     // neck
  const hx = nx + Math.sin(lean + (o.headTilt || 0)) * f * .14 * s, hy = ny - Math.cos(lean + (o.headTilt || 0)) * .14 * s;
  const lw = .065 * s;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = (ax, ay, t, l, bend, col) => { const p = ik2(ax, ay, t[0], t[1], l, l, bend); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); return p; };
  const feet = o.feet || { L: [o.x - .07 * s, o.y + .44 * s], R: [o.x + .07 * s, o.y + .44 * s] };
  const hands = o.hands || { L: [nx - .08 * s, ny + .3 * s], R: [nx + .08 * s, ny + .3 * s] };
  // far limbs darker, near limbs bright
  limb(o.x, o.y, feet.L, .23 * s, -f, C.dark);
  limb(nx, ny + .02 * s, hands.L, .17 * s, f, C.dark);
  ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(nx, ny); ctx.strokeStyle = C.col; ctx.lineWidth = lw * 1.25; ctx.stroke();
  limb(o.x, o.y, feet.R, .23 * s, -f, C.col);
  // head
  const hr = .125 * s;
  circle(ctx, hx, hy, hr); ctx.fillStyle = HEADC; ctx.fill(); ctx.lineWidth = .035 * s; ctx.strokeStyle = C.col; ctx.stroke();
  drawTraitFace(ctx, hx, hy, hr, f, o.face || {}, C);
  limb(nx, ny + .02 * s, hands.R, .17 * s, f, C.col);
  ctx.restore();
  if (window.markFace && (o.alpha == null || o.alpha > .05)) window.markFace(ctx, hx, hy, hr, o.trait);
  return { head: [hx, hy, hr], neck: [nx, ny] };
}
function drawTraitFace(ctx, x, y, r, f, fc, C) {
  const m = fc.mood || 'calm', lk = fc.look || [f * .25, 0];
  const ex = x + lk[0] * r * .35, ey = y - r * .08 + lk[1] * r * .25;
  const sp = r * .34, er = r * .13;
  ctx.save(); ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = r * .14;
  const closed = fc.blink || m === 'sleep' || m === 'out';
  for (const sd of [-1, 1]) {
    const cx = ex + sd * sp;
    if (closed) { ctx.beginPath(); ctx.moveTo(cx - er * 1.1, ey + er * .2); ctx.quadraticCurveTo(cx, ey + er * (m === 'out' ? -.6 : .9), cx + er * 1.1, ey + er * .2); ctx.stroke(); }
    else if (m === 'crazy') { circle(ctx, cx, ey, er * 1.5); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = r * .07; ctx.stroke(); circle(ctx, cx + Math.sin(sd * 3 + (window.__T || 0) * 13) * er * .5, ey, er * .7); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = r * .14; }
    else { ellipse(ctx, cx, ey, er, er * (m === 'tired' ? .55 : 1.25)); ctx.fill(); }
    // brows
    const by = ey - er * 2.3;
    const tilt = { angry: .55, crazy: .5, determined: .35, sad: -.45, tired: -.3, smirk: sd > 0 ? -.35 : .15, happy: -.15, shock: -.1 }[m] || 0;
    ctx.beginPath(); ctx.moveTo(cx - sd * er * 1.4, by - tilt * er * 1.6 * -1 * 1); ctx.lineTo(cx + sd * er * 1.4, by + tilt * er * 1.6); ctx.lineWidth = r * .11; ctx.stroke(); ctx.lineWidth = r * .14;
  }
  // mouth
  const mx = ex, my = y + r * .42;
  ctx.lineWidth = r * .12;
  ctx.beginPath();
  if (m === 'happy') { ctx.arc(mx, my - r * .1, r * .32, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
  else if (m === 'shout' || m === 'shock' || m === 'crazy') { ellipse(ctx, mx, my, r * (m === 'crazy' ? .3 : .2), r * (m === 'shock' ? .22 : .17)); ctx.fill(); }
  else if (m === 'smirk') { ctx.moveTo(mx - r * .25, my); ctx.quadraticCurveTo(mx + r * .05, my + r * .1, mx + r * .3, my - r * .15); ctx.stroke(); }
  else if (m === 'sad' || m === 'out' || m === 'tired') { ctx.arc(mx, my + r * .28, r * .26, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  else if (m === 'angry') { ctx.moveTo(mx - r * .3, my + r * .05); ctx.lineTo(mx + r * .3, my + r * .05); ctx.lineWidth = r * .16; ctx.stroke(); }
  else if (m === 'sleep') { ctx.arc(mx, my, r * .08, 0, TAU); ctx.stroke(); }
  else { ctx.moveTo(mx - r * .22, my); ctx.lineTo(mx + r * .22, my); ctx.stroke(); }
  ctx.restore();
  if (fc.sweat) sweat(ctx, x + f * r * 1.1, y - r * .6, r * 1.4, fc.sweat);
}
