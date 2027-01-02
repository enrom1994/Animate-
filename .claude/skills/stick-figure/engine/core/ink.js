// ---------- core/ink.js: one light in a dark room, and ink where the light runs out ----------
// lit(ctx, t, { draw, lights, dark, hatch }) draws a scene once, multiplies it by a light map, and lays world-fixed pen hatching where the map is dark.
//   tint darkens the whole figure (people close to the lens).
//   lights: [{ x, y, r, ry, col: 'r,g,b', k }] in world units, or { poly: [[x, y], ...], col, k, soft } for a window, a door or a shaft.  over(ctx) draws on top of the light.
//  k = strength (1 = full).  dark = the colour of the unlit room.
// inked(ctx, draw, { from: [x, y], w }) draws one figure with a pen-shaded side away from the light and a warm edge on the side facing it.
// beam(ctx, x, y, o) is the cone of dusty light under a lamp.
const _ib = {};
function ibuf(k, w = W, h = H) { let c = _ib[k]; if (!c) { c = _ib[k] = document.createElement('canvas'); c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, w, h); return g; }
function hatchTile(cross, seed) {   // a tile of short pen strokes; the same slope everywhere, broken and uneven like a hand drew them
  const N = 480, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = rng(seed); g.lineCap = 'round'; g.strokeStyle = '#000';
  const run = (sx, step) => { for (let o = 0; o < N; o += step) { let y = -R() * 60; while (y < N) { const len = 60 + R() * 150, wob = (R() - .5) * 3, w = 1.5 + R() * 1.7; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { const X = o + sx * y + dx, Y = y + dy; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + sx * len / 2 + wob, Y + len / 2, X + sx * len, Y + len); g.stroke(); } y += len + 8 + R() * 22; } } };
  run(1, 21); if (cross) run(-1, 25); return c;
}
let _h1 = null, _h2 = null;
function hatchFill(g, T, cross, alpha, w = W, h = H) {
  _h1 = _h1 || hatchTile(false, 5); _h2 = _h2 || hatchTile(true, 9); const p = g.createPattern(cross ? _h2 : _h1, 'repeat'), z = Math.hypot(T.a, T.b); p.setTransform(new DOMMatrix([T.a, T.b, T.c, T.d, T.e, T.f]).scale(1 / Math.pow(z, .55)));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore();
}
function lightSpot(g, l, col, k) {
  if (l.poly) { g.save(); const z = Math.hypot(g.getTransform().a, g.getTransform().b); g.filter = `blur(${(l.soft ?? 14) * z}px)`; g.beginPath(); l.poly.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = `rgba(${col},${k})`; g.fill(); g.restore(); return; }
  g.save(); g.translate(l.x, l.y); g.scale(1, (l.ry || l.r) / l.r); const q = g.createRadialGradient(0, 0, 0, 0, 0, l.r);
  q.addColorStop(0, `rgba(${col},${k})`); q.addColorStop(.35, `rgba(${col},${k * .82})`); q.addColorStop(.7, `rgba(${col},${k * .3})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(-l.r, -l.r, l.r * 2, l.r * 2); g.restore();
}
function lit(ctx, t, o) {
  const T = ctx.getTransform(), a = ibuf('scene'); a.setTransform(T); a.save(); o.draw(a); a.restore();
  const flick = l => (l.k ?? 1) * (1 + (l.flick || 0) * (.6 * Math.sin(t * 9 + (l.x || 0)) + .4 * Math.sin(t * 17 + (l.y || 0))));
  const m = ibuf('map'); m.fillStyle = o.dark || '#3a2f58'; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'lighter'; m.setTransform(T); for (const l of o.lights) lightSpot(m, l, l.col || '255,214,150', flick(l));
  // ink first, so the light map darkens it with the rest
  const h = ibuf('hatch'); hatchFill(h, T, false, .9); h.globalCompositeOperation = 'destination-out'; h.setTransform(T); for (const l of o.lights) lightSpot(h, Object.assign({}, l, { r: l.r * 1.05, ry: (l.ry || l.r) * 1.05 }), '0,0,0', Math.min(1, flick(l) * 1.5));
  const c = ibuf('cross'); hatchFill(c, T, true, .9); c.globalCompositeOperation = 'destination-out'; c.setTransform(T); for (const l of o.lights) lightSpot(c, Object.assign({}, l, { r: l.r * 1.7, ry: (l.ry || l.r) * 1.7 }), '0,0,0', Math.min(1, flick(l) * 1.8));
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = o.hatch ?? .25; a.drawImage(h.canvas, 0, 0); a.globalAlpha = (o.hatch ?? .25) * .8; a.drawImage(c.canvas, 0, 0); a.globalAlpha = 1;
  a.globalCompositeOperation = 'multiply'; a.drawImage(m.canvas, 0, 0); a.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(a.canvas, 0, 0); ctx.restore();
  if (o.over) o.over(ctx);   // things the light must not dull: the hero's scarf, printed ink
}
const PADI = 220;   // figures are shaded on a bigger canvas, so one that leaves the frame has no seam at the frame's edge
function inked(ctx, draw, o) {   // o.box = [half width, up, down] in world units round `at`: only that patch of the canvas is touched (12 figures would be slow otherwise)
  const T = ctx.getTransform(), z = Math.hypot(T.a, T.b), PW = W + PADI * 2, PH = H + PADI * 2, at = o.at, bx = o.box || [400, 700, 700], c = T.transformPoint(new DOMPoint(at[0], at[1]));
  const x0 = Math.max(0, Math.floor(c.x + PADI - bx[0] * z)), y0 = Math.max(0, Math.floor(c.y + PADI - bx[1] * z)), x1 = Math.min(PW, Math.ceil(c.x + PADI + bx[0] * z)), y1 = Math.min(PH, Math.ceil(c.y + PADI + bx[2] * z)), rw = x1 - x0, rh = y1 - y0; if (rw < 2 || rh < 2) return;
  const B = k => { const key = 'p' + k; let cv = _ib[key]; if (!cv) { cv = _ib[key] = document.createElement('canvas'); cv.width = PW; cv.height = PH; cv.getContext('2d').save(); } const g = cv.getContext('2d'); g.restore(); g.save(); g.clearRect(0, 0, PW, PH); g.beginPath(); g.rect(x0, y0, rw, rh); g.clip(); return g; };
  const put = (g, cv, dx, dy) => g.drawImage(cv, x0, y0, rw, rh, x0 + dx, y0 + dy, rw, rh), full = (g, col) => { g.fillStyle = col; g.fillRect(x0, y0, rw, rh); };
  const T2 = new DOMMatrix([T.a, T.b, T.c, T.d, T.e + PADI, T.f + PADI]), f = B('fig'), mk = window.markFace; if (mk) window.markFace = (g, x, y, r, n) => mk({ getTransform: () => { const q = g.getTransform(); q.e -= PADI; q.f -= PADI; return q; } }, x, y, r, n);   // the bigger canvas must not shift where the checks think a face is
  f.save(); f.setTransform(T2); draw(f); f.restore(); window.markFace = mk;
  if (o.tint) { f.globalCompositeOperation = 'source-atop'; full(f, o.tint); f.globalCompositeOperation = 'source-over'; }
  const dx = o.from[0] - at[0], dy = o.from[1] - at[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, w = (o.w || 26) * z, ew = (o.edge ?? 5) * z;
  const far = (k, d) => { const s = B(k); put(s, f.canvas, 0, 0); s.globalCompositeOperation = 'destination-out'; put(s, f.canvas, ux * d, uy * d); return s; };
  const s = far('side', w); s.globalCompositeOperation = 'source-in'; full(s, 'rgba(38,16,40,.42)');                       // the far side falls into shade
  const s2 = far('side2', w * 1.7), hk = B('sideh'); hatchFill(hk, T2, false, .85, PW, PH); hk.globalCompositeOperation = 'destination-in'; put(hk, s2.canvas, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(-PADI, -PADI);
  if (ew) { const e = B('edge'); put(e, f.canvas, ux * ew, uy * ew); e.globalCompositeOperation = 'source-in'; full(e, o.edgeCol || '#ffd58a'); put(ctx, e.canvas, 0, 0); }   // the near side catches the lamp
  put(ctx, f.canvas, 0, 0); put(ctx, s.canvas, 0, 0); ctx.globalAlpha = .5; put(ctx, hk.canvas, 0, 0); ctx.restore();
}
function beam(ctx, t, x, y, o = {}) {
  const w0 = o.w0 || 40, w1 = o.w1 || 420, h = o.h || 620; ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = ctx.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, `rgba(255,214,140,${o.a ?? .2})`); q.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = q;
  for (const k of [1, .72]) { ctx.beginPath(); ctx.moveTo(x - w0, y); ctx.lineTo(x + w0, y); ctx.lineTo(x + w1 * k, y + h); ctx.lineTo(x - w1 * k, y + h); ctx.closePath(); ctx.fill(); }
  const R = rng(o.seed || 8); for (let i = 0; i < 34; i++) { const u = (R() + t * (.02 + R() * .03)) % 1, s = (R() - .5) * 1.7; circle(ctx, x + s * lerp(w0, w1 * .8, u) + Math.sin(t * .8 + i) * 8, y + u * h, 1.6 + R() * 2.4); ctx.fillStyle = `rgba(255,232,180,${.5 * Math.sin(u * Math.PI)})`; ctx.fill(); }
  ctx.restore();
}
