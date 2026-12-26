// ---------- sets of the winter film ----------
const FLOOR = 940;
// dry-brush strokes on wood and plaster
function brush(ctx, x, y, w, h, n, seed, col, a = .25, lw = 5) { const r = rng(seed); ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const X = x + r() * w, Y = y + r() * h, L = 40 + r() * 130; ctx.lineWidth = lw * (.4 + r()); ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + L / 2, Y + (r() - .5) * 8, Math.min(X + L, x + w), Y + (r() - .5) * 8); ctx.stroke(); } ctx.restore(); }
function wallNight(ctx) {
  ctx.fillStyle = '#a98a66'; ctx.fillRect(-300, -300, 2600, 1700); brush(ctx, -200, -100, 2300, 700, 70, 5, '#8d6f4e', .5, 7); brush(ctx, -200, -100, 2300, 700, 40, 9, '#c9a980', .5, 5);
  for (const x of [-60, 470, 1010, 1560, 2050]) { ctx.fillStyle = '#6a472f'; ctx.fillRect(x, -300, 62, 1300); ctx.fillStyle = '#573823'; ctx.fillRect(x + 44, -300, 18, 1300); brush(ctx, x + 4, -100, 50, 600, 9, x + 99, '#8a6243', .5, 4); }
  ctx.fillStyle = '#6a472f'; ctx.fillRect(-300, 34, 2600, 66); ctx.fillStyle = '#4e3120'; ctx.fillRect(-300, 88, 2600, 14); brush(ctx, -200, 40, 2300, 40, 30, 21, '#8a6243', .5, 4);
}
// the shared bed, seen from its foot. P = [{ who, x, y, d, ... }] wall to edge; returns nothing, draws bed, heads, blanket
const PATCH = ['#a5483a', '#b9853e', '#5f7350', '#7d3d3f', '#c49a5a', '#4f6272', '#96603c'];
function bedNight(ctx, t, P, x0 = 70, x1 = 1372) {
  ctx.fillStyle = '#7b5237'; rrect(ctx, x0 - 34, 372, x1 - x0 + 68, 420, 26); fillStroke(ctx, '#7b5237', 8); for (let y = 470; y < 760; y += 96) line(ctx, x0 - 24, y, x1 + 24, y, 5, '#4e3120'); brush(ctx, x0, 385, x1 - x0, 300, 40, 31, '#a4754f', .55, 5);
  for (const x of [x0 - 34]) { rrect(ctx, x - 12, 322, 52, 700, 16); fillStroke(ctx, '#6a452d', 8); circle(ctx, x + 14, 312, 32); fillStroke(ctx, '#7b5237', 8); }
  rrect(ctx, x0 + 14, 508, x1 - x0 - 34, 190, 84); fillStroke(ctx, '#e9dcc0', 8); brush(ctx, x0 + 60, 530, x1 - x0 - 160, 70, 18, 41, '#c5b390', .7, 4);
  for (const p of P) bust(ctx, p.who, p.x, p.y, p.d, p);
  // one blanket, six lumps: its edge follows each chin
  const edge = () => { ctx.beginPath(); ctx.moveTo(x0 - 6, 1200); ctx.lineTo(x0 - 6, 720); let px = x0 - 6, py = 700; ctx.lineTo(px, py); for (const p of P) { const y = p.y + p.d * .36 + Math.sin(t * 1.5 + p.x) * 2.5, w = p.d * .62; const dip = Math.max(py, y) + 26, a = p.x - w * .92; ctx.quadraticCurveTo((px + a) / 2 - 8, dip, a, lerp(dip, y, .45)); ctx.quadraticCurveTo(p.x - w * .62, y, p.x, y); ctx.quadraticCurveTo(p.x + w * .62, y, p.x + w * .92, y + 20); px = p.x + w * .92; py = y + 20; } ctx.lineTo(x1 + 2, py + 60); ctx.lineTo(x1 + 2, 1200); ctx.closePath(); };
  edge(); ctx.fillStyle = '#96603c'; ctx.fill(); ctx.save(); edge(); ctx.clip();
  const r = rng(12); for (let j = 0; j < 5; j++) for (let i = 0; i < 11; i++) { const X = x0 - 30 + i * 128 + (j % 2) * 40 - 40, Y = 560 + j * 118; ctx.fillStyle = PATCH[Math.floor(r() * 997) % 7]; ctx.fillRect(X, Y, 128, 118); ctx.setLineDash([13, 11]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(245,225,185,.65)'; ctx.strokeRect(X + 9, Y + 9, 110, 100); ctx.setLineDash([]); }
  // folds: each sleeper's body runs down under the cloth
  P.forEach((p, i) => { const y = p.y + p.d * .5; ctx.fillStyle = 'rgba(45,18,40,.3)'; ctx.beginPath(); ctx.moveTo(p.x - p.d * .5, y + 20); ctx.quadraticCurveTo(p.x - p.d * .95, 900, p.x - p.d * .7, 1200); ctx.lineTo(p.x - p.d * .25, 1200); ctx.quadraticCurveTo(p.x - p.d * .55, 850, p.x - p.d * .5, y + 20); ctx.fill(); ctx.fillStyle = 'rgba(255,214,140,.16)'; ellipse(ctx, p.x + p.d * .16, y + 170, p.d * .3, 190); ctx.fill(); });
  { const q = ctx.createLinearGradient(0, 700, 0, 1080); q.addColorStop(0, 'rgba(35,12,34,0)'); q.addColorStop(1, 'rgba(35,12,34,.72)'); ctx.fillStyle = q; ctx.fillRect(x0 - 40, 600, x1, 600); }
  brush(ctx, x0, 660, x1 - x0, 480, 60, 77, '#2d1626', .22, 4); ctx.restore(); edge(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  // the turned-down hem
  ctx.save(); edge(); ctx.clip(); edge(); ctx.lineWidth = 40; ctx.strokeStyle = 'rgba(238,222,190,.95)'; ctx.stroke(); ctx.restore(); edge(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
}
function lastLog(ctx, t, x, y, s = 1) {   // the log with the forked knot, on two stones
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 62, 210, 30); fillStroke(ctx, '#4d4650', 7); for (const [q, w] of [[-120, 60], [110, 66]]) { ellipse(ctx, q, 46, w, 26); fillStroke(ctx, '#77707a', 7); }
  hearthFlame(ctx, t, -10, 8, 150, 190); rrect(ctx, -150, 0, 300, 46, 22); fillStroke(ctx, '#6b4227', 8); ellipse(ctx, 146, 23, 15, 22); fillStroke(ctx, '#d6a468', 7);
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-34, 38); ctx.lineTo(-20, 22); ctx.lineTo(-36, 7); ctx.moveTo(-20, 22); ctx.lineTo(-4, 8); ctx.stroke();
  hearthFlame(ctx, t + 3, 40, 22, 78, 78, 2); ctx.restore();
}
function puff(ctx, x, y, s, a, col) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; for (const [dx, dy, r] of [[-.7, .1, .5], [0, -.15, .7], [.65, .08, .45], [.1, .3, .5]]) { circle(ctx, x + dx * s, y + dy * s, r * s); ctx.fill(); } ctx.restore(); }

// ---- outside at night
function nightField(ctx, t, camX) {
  const g = ctx.createLinearGradient(0, -100, 0, 720); g.addColorStop(0, '#0d1730'); g.addColorStop(1, '#2b4676'); ctx.fillStyle = g; ctx.fillRect(-3000, -600, 9000, 1400);
  const r = rng(8); for (let i = 0; i < 130; i++) { const X = -400 + r() * 3600 + camX * .9, Y = -80 + r() * 620, q = 2 + r() * 4; ctx.save(); ctx.translate(X, Y); ctx.globalAlpha = .45 + .5 * r(); ctx.fillStyle = '#E8F4FF'; ctx.beginPath(); ctx.moveTo(0, -q * 2); ctx.lineTo(q * .5, 0); ctx.lineTo(0, q * 2); ctx.lineTo(-q * .5, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(camX * .6, 0); ctx.fillStyle = '#1b2d52'; ctx.beginPath(); ctx.moveTo(-1200, 800); ctx.lineTo(-1200, 640); for (let x = -1200; x <= 4200; x += 150) ctx.lineTo(x, 632 + Math.sin(x * .004) * 26 + Math.sin(x * .013) * 9); ctx.lineTo(4200, 800); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#16233f'; ctx.fillRect(-3000, 700, 9000, 1200);
  for (let i = 0; i < 9; i++) { const y = 716 + i * i * 6.4 + i * 10; ctx.lineWidth = 2 + i * .9; ctx.strokeStyle = '#3f5f93'; ctx.globalAlpha = .75; ctx.beginPath(); for (let x = -800; x < 4200; x += 40) { const Y = y + Math.sin(x * .02 + i) * 3; x === -800 ? ctx.moveTo(x, Y) : ctx.lineTo(x, Y); } ctx.stroke(); } ctx.globalAlpha = 1;
}
function farDoor(ctx, t, x, y, s, a = 1) {   // the farm, small, one gold doorway
  ctx.fillStyle = '#0f1a33'; ctx.beginPath(); ctx.moveTo(x - 120 * s, y); ctx.lineTo(x - 120 * s, y - 70 * s); ctx.lineTo(x - 150 * s, y - 66 * s); ctx.lineTo(x - 60 * s, y - 150 * s); ctx.lineTo(x + 80 * s, y - 150 * s); ctx.lineTo(x + 160 * s, y - 66 * s); ctx.lineTo(x + 130 * s, y - 70 * s); ctx.lineTo(x + 130 * s, y); ctx.closePath(); ctx.fill();
  if (a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 40; ctx.fillStyle = '#ffd27a'; ctx.fillRect(x - 16 * s, y - 56 * s, 34 * s, 56 * s); ctx.restore(); ctx.save(); ctx.globalAlpha *= a * .5; ctx.fillStyle = '#f08a33'; ctx.beginPath(); ctx.moveTo(x - 16 * s, y); ctx.lineTo(x + 18 * s, y); ctx.lineTo(x + 70 * s, y + 34 * s); ctx.lineTo(x - 40 * s, y + 34 * s); ctx.fill(); ctx.restore(); }
}
function post(ctx, x, y, h, w = 44) { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w * .42, y - h); ctx.lineTo(x + w * .1, y - h - w * .5); ctx.lineTo(x + w * .45, y - h + 4); ctx.lineTo(x + w / 2, y); ctx.closePath(); fillStroke(ctx, '#3a3f55', 7, '#0c1220'); line(ctx, x - w * .36, y - h + 6, x + w * .1, y - h - w * .42, 6, '#cfe4fb'); line(ctx, x - w * .3, y - h + 20, x - w * .32, y - h * .5, 4, '#7fa3d0'); }

// ---- the ember word (MG)
const EMW = { size: 236, font: '700 236px Lora' };
function emberLetters(L, t) {   // L = [{ ch, x, y, heat, sc }] on its own buffer: hot letters with dark cracks that move
  const g = wbuf('ember'); g.font = EMW.font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (const l of L) { if (l.heat <= .02) continue; g.save(); g.translate(l.x, l.y); g.rotate(l.rot || 0); g.scale(l.sc || 1, l.sc || 1); const h = l.heat, q = g.createLinearGradient(0, -170, 0, 10); const mixc = (a, b) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], h))).join(',')})`; }; q.addColorStop(0, mixc('#4a1a14', '#fff1b8')); q.addColorStop(.5, mixc('#3a1512', '#ffb040')); q.addColorStop(1, mixc('#2a1010', '#e2481a')); g.globalAlpha = clamp(l.a ?? 1); g.fillStyle = q; g.fillText(l.ch, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'source-atop'; const r = rng(4); g.lineCap = 'round'; for (let i = 0; i < 130; i++) { let x = r() * W, y = 300 + r() * 420; g.globalAlpha = .16 + .3 * (.5 + .5 * Math.sin(t * (1.2 + r() * 2) + i)); g.strokeStyle = '#5a140c'; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - .5) * 60; y += (r() - .4) * 46; g.lineTo(x, y); } g.stroke(); } g.restore();
  return g.canvas;
}
function chalk(ctx, str, x, y, size, a = 1, col = '#f1ead9') { if (a <= 0) return; const g = wbuf('chalk'); g.font = `700 ${size}px Lora`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, x, y); const w = g.measureText(str).width; g.globalCompositeOperation = 'destination-out'; const r = rng(str.length * 7 + 3); for (let i = 0; i < 260; i++) { g.globalAlpha = .5 * r(); g.fillRect(x - w / 2 + r() * w, y - size * .6 + r() * size * 1.2, 2 + r() * 16, 1.5 + r() * 2.5); } ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(g.canvas, 0, 0); ctx.restore(); if (window.markBox) markBox(ctx, x - w / 2, y - size / 2, x + w / 2, y + size / 2, str); }
