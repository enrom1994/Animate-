// ---------- core/warmth.js: colour lives only where there is warmth ----------
// warmth(ctx, t, { draw, pools, keep, warm }) draws a scene once in colour and once in cold blue; the pools ({ x, y, r, ry } in world units) decide which shows.
// Three hard-edged bands (full, half, faint) with a wobbling edge. Anything drawn after the call keeps its own colours (frost, breath, a scarf).
const _wb = {};
function wbuf(k) { if (!_wb[k]) { const c = document.createElement('canvas'); c.width = W; c.height = H; _wb[k] = c; } const g = _wb[k].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); return g; }
function flat(g, op, col, a = 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = op; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
function poolPath(ctx, t, p, k) {
  const n = 72, seed = p.seed || 0;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, w = 1 + .016 * Math.sin(a * 5 + t * 2.3 + seed) + .012 * Math.sin(a * 9 - t * 3.1 + seed * 2) + .012 * Math.sin(t * 7 + seed);
    const x = p.x + Math.cos(a) * p.r * k * w, y = p.y + Math.sin(a) * (p.ry || p.r) * k * w;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function warmth(ctx, t, o) {
  const T = ctx.getTransform(), a = wbuf('warm'), b = wbuf('cold'), keep = o.keep ?? .4;
  const faces = [], mark = window.markFace;   // remember where the faces are, so no pen stroke crosses one
  if (o.ink) window.markFace = (g, x, y, r, n) => { if (mark) mark(g, x, y, r, n); const q = g.getTransform(), p = q.transformPoint(new DOMPoint(x, y)); faces.push([p.x, p.y, r * Math.hypot(q.a, q.b)]); };
  a.setTransform(T); a.save(); o.draw(a); a.restore(); a.setTransform(1, 0, 0, 1, 0, 0); window.markFace = mark;
  b.filter = `saturate(${keep}) brightness(${o.dim ?? .82})`; b.drawImage(a.canvas, 0, 0); b.filter = 'none';
  flat(b, 'multiply', o.mul || '#6f93d2'); flat(b, 'lighten', o.floor || '#101B33');
  if (o.warm !== false) { flat(a, 'multiply', '#ffe6bf'); flat(a, 'soft-light', '#ff9a3c', o.warmAmt ?? .4); }
  if (o.ink) return inkWarmth(ctx, t, o, T, a, b, faces);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(b.canvas, 0, 0); ctx.restore();
  for (const [k, al] of o.bands || [[1, .3], [.8, .5], [.6, 1]]) {
    const P = (o.pools || []).filter(p => p.r > 1); if (!P.length) break;
    ctx.save(); ctx.beginPath(); for (const p of P) poolPath(ctx, t, p, k); ctx.clip();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al; ctx.drawImage(a.canvas, 0, 0); ctx.restore();
  }
}
// ink: .1-.35 = the second look (2 January 2027): soft firelight with a flicker, pen hatching where the cold is, darker corners. Needs core/ink.js for the hatching.
function inkWarmth(ctx, t, o, T, a, b, faces) {
  const P = (o.pools || []).filter(p => p.r > 1), fl = 1 + .025 * Math.sin(t * 8.3) + .02 * Math.sin(t * 13.7 + 1), spot = (g, grow, stops) => { g.setTransform(T); for (const p of P) { g.save(); g.translate(p.x, p.y); g.scale(1, (p.ry || p.r) / p.r); const r = p.r * grow * fl, q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [u, al] of stops) q.addColorStop(u, `rgba(0,0,0,${al})`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); } g.setTransform(1, 0, 0, 1, 0, 0); };
  for (const [cross, grow, al] of [[false, 1.05, o.ink], [true, 1.75, o.ink * .8]]) { const h = wbuf('pen'); hatchFill(h, T, cross, 1); h.globalCompositeOperation = 'destination-out'; spot(h, grow, [[0, 1], [.7, .9], [1, 0]]); h.fillStyle = '#000'; for (const [x, y, r] of faces) { h.beginPath(); h.arc(x, y, r * .97, 0, TAU); h.fill(); } b.globalAlpha = al; b.drawImage(h.canvas, 0, 0); b.globalAlpha = 1; }
  // the corners furthest from the fire sink
  const m = wbuf('far'); m.fillStyle = o.corner || 'rgba(8,14,34,.5)'; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-out'; spot(m, 2.1, [[0, 1], [.55, .9], [1, 0]]); b.drawImage(m.canvas, 0, 0);
  const c = wbuf('glow'); spot(c, 1.12, [[0, 1], [.5, 1], [.74, .8], [.9, .32], [1, 0]]); c.globalCompositeOperation = 'source-in'; c.drawImage(a.canvas, 0, 0);
  // light pools on things: the middle of the fire's reach glows
  const q = wbuf('core'); spot(q, .7, [[0, .55], [1, 0]]); q.globalCompositeOperation = 'source-in'; flat(q, 'source-in', o.key || '#ffb45e'); 
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(b.canvas, 0, 0); ctx.drawImage(c.canvas, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = o.glow ?? .5; ctx.drawImage(q.canvas, 0, 0); ctx.restore();
}
// a thin light edge round something dark, so black limbs never vanish outside the pool
function rimmed(ctx, draw, col = '#8FB3D9', w = 3) {
  const T = ctx.getTransform(), a = wbuf('rim'); a.setTransform(T); draw(a); a.setTransform(1, 0, 0, 1, 0, 0);
  const m = wbuf('rim2'); m.drawImage(a.canvas, 0, 0); flat(m, 'source-in', col);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 12; i++) ctx.drawImage(m.canvas, Math.cos(i / 12 * TAU) * w, Math.sin(i / 12 * TAU) * w); ctx.drawImage(a.canvas, 0, 0); ctx.restore();
}
function silhouette(ctx, draw, col = '#0b0f1c') { const T = ctx.getTransform(), a = wbuf('rim'); a.setTransform(T); draw(a); flat(a, 'source-in', col); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(a.canvas, 0, 0); ctx.restore(); }
// a frost fern that grows from (x, y): straight stem, straight barbs. g = 0..1 grown
function frostFern(ctx, x, y, len, ang, g, o = {}) {
  if (g <= 0) return; const n = o.n || 11, L = len * easeOut(clamp(g)), dx = Math.cos(ang), dy = Math.sin(ang);
  ctx.save(); ctx.strokeStyle = o.col || '#E8F4FF'; ctx.globalAlpha *= o.a ?? .9; ctx.lineCap = 'round';
  ctx.lineWidth = o.w || 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * L, y + dy * L); ctx.stroke();
  for (let i = 1; i < n; i++) {
    const u = i / n; if (u * len > L) break; const bl = len * .34 * (1 - u * .85) * clamp((L - u * len) / (len * .25));
    for (const s of [-1, 1]) {
      const a = ang + s * .95, bx = x + dx * u * len, by = y + dy * u * len; ctx.lineWidth = (o.w || 4) * .62;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * bl, by + Math.sin(a) * bl); ctx.stroke();
      if (bl > 26) for (const q of [.4, .7]) { const c = a - s * .8, l2 = bl * .3 * (1.2 - q); ctx.lineWidth = (o.w || 4) * .42; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * bl * q, by + Math.sin(a) * bl * q); ctx.lineTo(bx + Math.cos(a) * bl * q + Math.cos(c) * l2, by + Math.sin(a) * bl * q + Math.sin(c) * l2); ctx.stroke(); }
    }
  }
  ctx.restore();
}
// a round, slow flame: tongues inside tongues
function hearthFlame(ctx, t, x, y, w, h, seed = 0) {
  for (const [col, k] of [['#e2571c', 1], ['#f7992b', .74], ['#ffd65e', .5], ['#fff4c4', .26]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w * .5 * k, y);
    const tongues = [[-.3, .62], [0, 1], [.3, .54]]; let px = -.5;
    for (let i = 0; i < 3; i++) {
      const [tx, th] = tongues[i], f = .86 + .14 * Math.sin(t * (6 + i * 1.7) + seed + i * 2), sx = .05 * Math.sin(t * 3.3 + i + seed), X = x + (tx + sx) * w * k, Y = y - h * th * k * f, nx = i < 2 ? (tongues[i][0] + tongues[i + 1][0]) / 2 : .5;
      ctx.bezierCurveTo(x + (px - .08) * w * k, y - h * th * k * .35, X - w * .02, Y + h * .22 * k, X, Y);
      const vy = i < 2 ? y - h * .3 * k : y; ctx.bezierCurveTo(X + w * .03, Y + h * .22 * k, x + (nx + .07) * w * k, y - h * th * k * .4, x + nx * w * k, vy); px = nx;
    }
    ctx.closePath(); ctx.fill();
  }
}
