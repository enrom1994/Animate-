// ---------- v2: seeing through your own eyes ----------
// eyelids: shut = 0 open .. 1 closed; frost = 0..1 ice on the lashes. Drawn in screen space, last.
function eyelids(ctx, t, shut, frost = 0) {
  ctx.save(); ctx.setTransform(W / 1920, 0, 0, W / 1920, 0, 0); const top = lerp(-150, 560, shut), bot = lerp(1210, 540, shut), r = rng(4);
  const lid = s => { const y = s > 0 ? top : bot, sag = s * lerp(150, 40, shut); ctx.beginPath(); ctx.moveTo(-80, s > 0 ? -200 : 1300); ctx.lineTo(-80, y - sag * .4); ctx.quadraticCurveTo(960, y + sag, 2000, y - sag * .4); ctx.lineTo(2000, s > 0 ? -200 : 1300); ctx.closePath(); ctx.fillStyle = '#0b1020'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#1d2746'; ctx.stroke(); return x => y - sag * .4 + sag * 1.4 * (1 - ((x - 960) / 1040) ** 2) * .5; };
  lid(-1); const f = lid(1); ctx.lineCap = 'round';
  for (let i = 0; i < 25; i++) { const x = 40 + i * 77 + (r() - .5) * 26, y = f(x) - 8, L = (80 + r() * 46) * (1 - .25 * Math.abs(x - 960) / 960), a = Math.PI / 2 - (x - 960) / 960 * .7, X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L;
    ctx.strokeStyle = '#0b1020'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * L * .6, y + Math.sin(a) * L * .4, X, Y); ctx.stroke();
    if (frost > r() * .8) { ctx.strokeStyle = '#E8F4FF'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + (X - x) * .45, y + (Y - y) * .45); ctx.lineTo(X, Y); ctx.stroke(); for (const k of [.6, .82, 1]) for (const q of [-1, 1]) { const bx = x + (X - x) * k, by = y + (Y - y) * k; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + q * 1.1) * 15, by + Math.sin(a + q * 1.1) * 15); ctx.stroke(); } } }
  ctx.restore();
}
// your scarf along the bottom of the view
function povScarf(ctx, t) { ctx.save(); ctx.setTransform(W / 1920, 0, 0, W / 1920, 0, 0); const y = 1010 + Math.sin(t * 1.7) * 6; ctx.beginPath(); ctx.moveTo(-60, 1160); ctx.lineTo(-60, y + 30); ctx.bezierCurveTo(360, y - 30, 700, y + 62, 1000, y + 30); ctx.bezierCurveTo(1340, y - 6, 1640, y + 62, 1990, y); ctx.lineTo(1990, 1160); ctx.closePath(); ctx.fillStyle = '#ffc21a'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#d98f0c'; for (const x of [150, 420, 760, 1180, 1500, 1790]) { ctx.beginPath(); ctx.moveTo(x, y + 52); ctx.quadraticCurveTo(x + 24, y + 70, x + 16, 1110); ctx.stroke(); } ctx.restore(); }
