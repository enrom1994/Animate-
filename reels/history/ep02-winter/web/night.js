// ---------- shared by every part: word times, the cold, logs, hearth, doorway, ice ----------
const w = (n, word, k = 0) => WT[n].w.filter(x => x[0] === word)[k][1];
const HUG = { hands: { L: [0, .82], R: [-.46, 0] } };
const coldBix = (x, y, s, o = {}) => person('bix', x, y, s, { shadow: false, autoTurn: false, elbow: { R: -1, L: 1 }, ...o });
const add = (start, end, draw, meta = {}, tr = 'cut', dir) => SHOTS.push({ start, end, tr, dir, meta, draw });
// a figure out in the cold: recoloured by the pool, with his scarf and the frost laid back on top. k = how frozen (0..1), r = reach of his warmth
function outside(ctx, t, c, a, { r = 0, k = 1, vx = 1250, bg, rim = 4, marks = true, extra = {} }) {
  const ex = { vx, frost: k, smear: false, ...extra }, h = drawFigure(ctx, Object.assign({}, a.state(t), { dry: true })).head;
  warmth(ctx, t, { keep: .22, dim: 1.12, mul: '#8fb2ea', pools: [{ x: h[0], y: h[1] + h[2] * .8, r, seed: 3 }], bands: [[1, .3], [.86, .5], [.72, 1]], draw(g) { nightField(g, t, c.x - 960); bg && bg(g); rimmed(g, q => a.draw(q, t, ex), '#8FB3D9', rim); } });
  a.draw(ctx, t, { ...ex, only: 'scarf' });
  if (marks) { const n = Math.floor(t * 15), q = clamp(a.shiverAt(t)), [hx, hy, R] = h; ctx.save(); ctx.strokeStyle = '#E8F4FF'; ctx.lineCap = 'round'; ctx.lineWidth = R * .035 + 1; ctx.globalAlpha = .85 * q; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const x0 = hx + sd * R * (1.24 + .16 * (i % 2)) + ((n + i) % 2 ? 1 : -1) * R * .03, y0 = hy - R * .55 + i * R * .42; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + sd * R * .09, y0 + R * .07); ctx.lineTo(x0 - sd * R * .02, y0 + R * .15); ctx.lineTo(x0 + sd * R * .08, y0 + R * .23); ctx.stroke(); } ctx.restore(); }
  return h;
}
function wind(ctx, t, cx, n = 46, sp = 1, sd = 6) { const r = rng(sd); ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const y = -40 + r() * 1160, v = (2300 + r() * 1700) * sp, L = 90 + r() * 260, x = cx + 1300 - ((t * v + r() * 3000) % 3000); ctx.globalAlpha = .16 + .4 * r(); line(ctx, x, y, x + L, y - L * .05, 1.5 + r() * 3, '#dcecff'); } ctx.restore(); }
// a log lying with its cut end to us
function logEnd(ctx, x, y, r, o = {}) { ellipse(ctx, x, y, r, r * .97); fillStroke(ctx, o.bark || '#5b3a26', Math.max(4, r * .07)); ellipse(ctx, x, y, r * .78, r * .75); ctx.fillStyle = o.wood || '#c08a55'; ctx.fill(); ctx.lineWidth = Math.max(2, r * .035); ctx.strokeStyle = o.ring || '#8a5a34'; for (const q of [.55, .32, .12]) { ellipse(ctx, x + r * .03, y, r * q, r * q * .95); ctx.stroke(); } if (o.frost !== false) { ctx.lineWidth = r * .13; ctx.lineCap = 'round'; ctx.strokeStyle = '#f2f8ff'; ctx.beginPath(); ctx.arc(x, y, r * .93, -2.6, -.5); ctx.stroke(); } }
const PILE = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) PILE.push([(i - (5 - j) / 2) * 2, -1 - j * 1.72]);
function pile(ctx, x, y, r, gone = -1, jolt = 0) { PILE.forEach(([a, b], i) => { if (i === gone) { ellipse(ctx, x + a * r, y + b * r, r * .96, r * .94); ctx.fillStyle = '#05070f'; ctx.fill(); return; } logEnd(ctx, x + a * r + Math.sin(i * 9) * jolt, y + b * r + Math.cos(i * 7) * jolt, r); }); ctx.save(); ctx.strokeStyle = '#dcecff'; ctx.lineCap = 'round'; const q = rng(4); for (const [a, b] of PILE) { ctx.lineWidth = r * .1; const L = r * (.2 + q() * .5); ctx.beginPath(); ctx.moveTo(x + a * r + r * .9, y + b * r + r * .3); ctx.lineTo(x + a * r + r * .9, y + b * r + r * .3 + L); ctx.stroke(); } ctx.restore(); }
// the last log, large: heat 0..1, split 0..1
function bigLog(ctx, t, x, y, s, split, heat) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 108, 420, 62); fillStroke(ctx, '#3c3743', 6); for (const [q, k] of [[-300, 88], [-120, 76], [90, 92], [290, 80]]) { ellipse(ctx, q, 92, k, 44); fillStroke(ctx, '#77707a', 6); }
  if (heat > .02) hearthFlame(ctx, t, -20, 40, 230 * (.5 + .5 * heat), 250 * heat);
  const half = sd => { ctx.save(); ctx.translate(sd * split * 34, split * 16); ctx.rotate(sd * split * .24); ctx.beginPath(); if (sd < 0) { ctx.moveTo(4, -6); ctx.lineTo(-270, -10); ctx.quadraticCurveTo(-306, 28, -270, 66); ctx.lineTo(-6, 70); for (const [a, b] of [[-22, 52], [6, 40], [-18, 24], [10, 10]]) ctx.lineTo(a, b); } else { ctx.moveTo(4, -6); for (const [a, b] of [[10, 10], [-18, 24], [6, 40], [-22, 52]]) ctx.lineTo(a, b); ctx.lineTo(-6, 70); ctx.lineTo(270, 66); ctx.lineTo(270, -10); } ctx.closePath(); fillStroke(ctx, '#5f3a22', 8); ctx.restore(); if (sd > 0) { ctx.save(); ctx.translate(split * 34, split * 16); ctx.rotate(split * .24); ellipse(ctx, 270, 28, 24, 38); fillStroke(ctx, '#d6a468', 7); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(96, 60); ctx.lineTo(118, 34); ctx.lineTo(92, 10); ctx.moveTo(118, 34); ctx.lineTo(146, 12); ctx.stroke(); ctx.restore(); } };
  half(-1); half(1);
  if (split > .3) { ctx.fillStyle = '#ff8a2a'; ellipse(ctx, 0, 44, 26 * split, 30 * split); ctx.fill(); ctx.fillStyle = '#ffe08a'; ellipse(ctx, 0, 48, 13 * split, 16 * split); ctx.fill(); }
  if (heat > .02) hearthFlame(ctx, t + 3, 70, 66, 120 * heat, 100 * heat, 2); ctx.restore();
}
function ash(ctx, t, x, y, s, dot) {   // the dead hearth with one red dot. dot = 0..1
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(ctx, 0, 108, 420, 62); fillStroke(ctx, '#3c3743', 6); for (const [q, k] of [[-300, 88], [-120, 76], [90, 92], [290, 80]]) { ellipse(ctx, q, 92, k, 44); fillStroke(ctx, '#77707a', 6); }
  ctx.beginPath(); ctx.moveTo(-250, 74); ctx.bezierCurveTo(-190, 10, -80, 14, -20, -6); ctx.bezierCurveTo(60, 0, 150, 16, 240, 74); ctx.closePath(); fillStroke(ctx, '#4b4753', 7); for (const [a, b, q] of [[-120, 40, .3], [80, 34, -.2], [140, 52, .1]]) { ctx.save(); ctx.translate(a, b); ctx.rotate(q); rrect(ctx, -52, -14, 104, 28, 10); fillStroke(ctx, '#241d24', 5); ctx.restore(); } ctx.restore();
}
function redDot(ctx, t, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 7); g.addColorStop(0, `rgba(255,70,20,${.6 * a})`); g.addColorStop(1, 'rgba(255,40,10,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 7, y - r * 7, r * 14, r * 14); ctx.restore(); circle(ctx, x, y, r * (.75 + .25 * a)); ctx.fillStyle = `rgb(${Math.round(90 + 165 * a)},${Math.round(20 + 40 * a)},20)`; ctx.fill(); circle(ctx, x - r * .1, y - r * .1, r * .45 * a); ctx.fillStyle = '#ffb060'; ctx.fill(); }
function sparks(ctx, x, y, u, n, R, sd = 3) { if (u <= 0 || u >= 1) return; const r = rng(sd); for (let i = 0; i < n; i++) { const a = -Math.PI * r(), d = easeOut(u) * R * (.3 + r()); ctx.globalAlpha = 1 - u; ctx.fillStyle = i % 2 ? '#ffd27a' : '#ff8a2a'; circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * R * .5, 3 + r() * 7 * (1 - u)); ctx.fill(); } ctx.globalAlpha = 1; }
// the doorway in the room's right wall. open 0..1
function doorway(ctx, t, x, y, wd, h, open) {
  ctx.fillStyle = '#0d1730'; ctx.fillRect(x, y - h, wd, h); ctx.save(); ctx.beginPath(); ctx.rect(x, y - h, wd, h); ctx.clip(); ctx.fillStyle = '#2b4676'; ctx.fillRect(x, y - h * .34, wd, h * .4); ctx.fillStyle = '#16233f'; ctx.fillRect(x, y - h * .26, wd, h * .3); wind(ctx, t, x, 60, .7, 9); ctx.restore();
  const dw = wd * (1 - open); if (dw > 2) { ctx.fillStyle = '#6a452d'; ctx.fillRect(x, y - h, dw, h); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(x, y - h, dw, h); for (let i = 1; i < 4; i++) line(ctx, x + dw * i / 4, y - h, x + dw * i / 4, y, 5, '#4e3120'); }
  else { ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - 74, y - h + 30); ctx.lineTo(x - 74, y + 34); ctx.lineTo(x, y); ctx.closePath(); fillStroke(ctx, '#5b3a26', 8); }
  ctx.lineWidth = 22; ctx.strokeStyle = '#4e3120'; ctx.strokeRect(x - 6, y - h - 6, wd + 12, h + 30); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x - 18, y - h - 18, wd + 36, h + 60);
}

function ice(ctx, x, y, u, n, R, sd = 2, spin = 1) { if (u <= 0 || u >= 1) return; const r = rng(sd); for (let i = 0; i < n; i++) { const a = r() * TAU, d = R * (.25 + r() * .75) * u, s = 10 + r() * 30, q = r() * 6 + u * 4 * spin; ctx.save(); ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * .8 + u * u * R * .22); ctx.rotate(q); ctx.globalAlpha = Math.min(1, (1 - u) * 2.2); ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .4, 0); ctx.lineTo(0, s * .8); ctx.lineTo(-s * .35, s * .1); ctx.closePath(); ctx.fillStyle = i % 3 ? '#cfe4fb' : '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#7fa3d0'; ctx.stroke(); ctx.restore(); } }
