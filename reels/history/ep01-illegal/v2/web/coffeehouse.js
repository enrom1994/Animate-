// The Ottoman coffee house, rebuilt 27 December 2026: a place you can recognise without the word "coffee".
// Inside: a hearth with copper pots, shelves of cups, sacks of beans, a counter, a cushioned bench, hanging lamps.
// Outside: an open lit front with an awning, a big copper pot as the sign, a cup board, a smoking chimney.
const COP = '#c9713a', COPL = '#e79a5e';
function brassPot(ctx, x, y, k = 1) {   // a copper coffee pot: round belly, narrow neck, curved spout, handle, domed lid. (x, y) = the middle of its foot
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(30, -30); ctx.quadraticCurveTo(62, -34, 66, -88); ctx.lineTo(80, -92); ctx.lineTo(74, -76); ctx.quadraticCurveTo(70, -14, 30, -12); ctx.closePath(); fillStroke(ctx, COP, 5);
  ctx.beginPath(); ctx.moveTo(-20, -82); ctx.bezierCurveTo(-76, -92, -76, -22, -32, -20); ctx.lineWidth = 15; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#7a4524'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.quadraticCurveTo(54, -22, 34, -50); ctx.quadraticCurveTo(20, -66, 22, -92); ctx.lineTo(-22, -92); ctx.quadraticCurveTo(-20, -66, -34, -50); ctx.quadraticCurveTo(-54, -22, -26, 0); ctx.closePath(); fillStroke(ctx, COP, 6);
  ellipse(ctx, -14, -30, 9, 16, .2); ctx.fillStyle = COPL; ctx.fill(); line(ctx, -24, -72, 24, -72, 5, '#8f4a22');
  ctx.beginPath(); ctx.moveTo(-26, -92); ctx.quadraticCurveTo(0, -128, 26, -92); ctx.closePath(); fillStroke(ctx, COPL, 5); circle(ctx, 0, -116, 7); fillStroke(ctx, COPL, 4);
  ctx.restore();
}
function smallCup(ctx, x, y, r = 15) { path(ctx, [[x - r, y - r * 1.5], [x + r, y - r * 1.5], [x + r * .6, y], [x - r * .6, y]], true); fillStroke(ctx, '#f7f3ea', 4); line(ctx, x - r * .78, y - r * .85, x + r * .78, y - r * .85, 5, '#2f7fa8'); }
function beanSack(ctx, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-66, 0); ctx.quadraticCurveTo(-88, -70, -58, -128); ctx.lineTo(58, -128); ctx.quadraticCurveTo(88, -70, 66, 0); ctx.closePath(); fillStroke(ctx, '#c9a878', 6);
  ellipse(ctx, 0, -128, 60, 20); fillStroke(ctx, '#3a1f12', 6); const R = rng(3); for (let i = 0; i < 26; i++) { const bx = (R() - .5) * 92, by = -132 - R() * 20 * (1 - Math.abs(bx) / 60); ellipse(ctx, bx, by, 8, 5.5, R() * 3); fillStroke(ctx, '#6b3a1e', 2.5); }
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, -128 + 14, 66 + i * .1, .35, Math.PI - .35); } ctx.lineWidth = 9; ctx.strokeStyle = '#e4cba0'; ctx.stroke();
  ctx.restore();
}
function hangLamp(ctx, t, x, y, k = 1) { const s = Math.sin(t * 1.1 + x) * .03; ctx.save(); ctx.translate(x, -900); ctx.rotate(s * .3); ctx.translate(0, y + 900); line(ctx, 0, -1400, 0, -58 * k, 5, '#3a2214'); glow(ctx, 0, 0, 230 * k, '255,196,110', .55); path(ctx, [[-22 * k, -48 * k], [22 * k, -48 * k], [42 * k, -8 * k], [20 * k, 34 * k], [-20 * k, 34 * k], [-42 * k, -8 * k]], true); fillStroke(ctx, '#ffd98a', 6); for (const d of [-14, 14]) line(ctx, d * k, -46 * k, d * 1.1 * k, 32 * k, 4, '#a3652c'); path(ctx, [[-26 * k, -48 * k], [0, -74 * k], [26 * k, -48 * k]], true); fillStroke(ctx, COP, 5); ctx.restore(); }
function hearth(ctx, t, x) {   // a wide brick fire with a copper hood: one pot hangs, two stand in the embers
  ctx.fillStyle = '#7b4a33'; rrect(ctx, x - 200, FLOOR - 330, 400, 330, 10); fillStroke(ctx, '#9a5f40', 8); for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const bx = x - 196 + i * 72 - (j % 2) * 34; if (bx < x - 200 || bx > x + 140) continue; ctx.strokeStyle = 'rgba(60,26,14,.4)'; ctx.lineWidth = 3; ctx.strokeRect(bx, FLOOR - 326 + j * 47, 72, 47); }
  archPath(ctx, x, FLOOR - 26, 270, 270); fillStroke(ctx, '#24110a', 9); ctx.save(); archPath(ctx, x, FLOOR - 26, 270, 270); ctx.clip(); glow(ctx, x, FLOOR - 50, 210 + 14 * Math.sin(t * 9), '255,130,40', .95);
  for (let i = 0; i < 7; i++) { const fx = x - 96 + i * 32, h = 58 + 26 * Math.sin(t * 11 + i * 2.1) + (i % 2) * 22; path(ctx, [[fx - 22, FLOOR - 26], [fx - 6 + 5 * Math.sin(t * 13 + i), FLOOR - 30 - h], [fx + 22, FLOOR - 26]], true); ctx.fillStyle = i % 2 ? '#ffb33a' : '#ff7a2a'; ctx.fill(); } line(ctx, x, FLOOR - 300, x, FLOOR - 196, 6, '#111'); ctx.restore();
  brassPot(ctx, x, FLOOR - 92, .92); for (const d of [-96, 98]) brassPot(ctx, x + d, FLOOR - 30, .58);
  path(ctx, [[x - 225, FLOOR - 330], [x + 225, FLOOR - 330], [x + 120, FLOOR - 540], [x - 120, FLOOR - 540]], true); fillStroke(ctx, COP, 8); line(ctx, x - 190, FLOOR - 366, x + 190, FLOOR - 366, 7, '#8f4a22'); path(ctx, [[x - 120, FLOOR - 540], [x + 120, FLOOR - 540], [x + 120, -900], [x - 120, -900]], true); fillStroke(ctx, '#8a5438', 8);
  glow(ctx, x, FLOOR - 120, 520, '255,150,70', .34); steam(ctx, t, x + 70, FLOOR - 190, 1.1, 3);
}
function shelf(ctx, x0, x1, y, seed = 1) { rrect(ctx, x0, y, x1 - x0, 18, 4); fillStroke(ctx, '#7a4a2a', 6); const n = Math.floor((x1 - x0) / 52); for (let i = 0; i < n; i++) { const x = x0 + 32 + i * 52; if ((i + seed) % 5 === 3) brassPot(ctx, x, y - 1, .5); else smallCup(ctx, x, y - 1, 15); } }
function bench(ctx, x0, x1) {   // the raised, cushioned seat that ran along a coffee house's walls
  rrect(ctx, x0, FLOOR - 78, x1 - x0, 78, 6); fillStroke(ctx, '#7a4a2a', 7); for (let x = x0 + 60; x < x1; x += 120) { archPath(ctx, x, FLOOR - 6, 64, 54); fillStroke(ctx, '#4f2d1a', 4); }
  rrect(ctx, x0 - 6, FLOOR - 98, x1 - x0 + 12, 30, 13); fillStroke(ctx, '#b0382f', 6); for (let x = x0 + 12, i = 0; x + 150 < x1; x += 164, i++) { rrect(ctx, x, FLOOR - 190, 150, 96, 24); fillStroke(ctx, ['#2f6f8f', '#d9a441', '#3f7a5a'][i % 3], 6); path(ctx, [[x + 75, FLOOR - 172], [x + 97, FLOOR - 142], [x + 75, FLOOR - 112], [x + 53, FLOOR - 142]], true); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,240,210,.75)'; ctx.stroke(); }
}
function setCoffeeHouse(ctx, t, o = {}) {
  ctx.fillStyle = grad(ctx, 0, -200, 0, FLOOR, [[0, '#8a5632'], [.5, '#c98d55'], [1, '#d9a068']]); ctx.fillRect(-1200, -900, 4400, FLOOR + 900);
  for (let x = -1200; x < 3200; x += 60) { ctx.fillStyle = (x / 60) % 2 ? '#2f7fa8' : '#f0e6cf'; ctx.fillRect(x, FLOOR - 150, 60, 30); } ctx.fillStyle = '#8a5230'; ctx.fillRect(-1200, FLOOR - 120, 4400, 120); line(ctx, -1200, FLOOR - 120, 3200, FLOOR - 120, 5); line(ctx, -1200, FLOOR - 150, 3200, FLOOR - 150, 5);
  for (let x = -1100; x < 3200; x += 420) { ctx.fillStyle = '#5a3420'; ctx.fillRect(x, -900, 34, 1010); } ctx.fillStyle = '#5a3420'; ctx.fillRect(-1200, 60, 4400, 40); line(ctx, -1200, 100, 3200, 100, 6);
  // the latticed window, night outside
  const wx = 1560, wy = FLOOR - 230; archPath(ctx, wx, wy, 360, 440); ctx.save(); ctx.clip(); ctx.fillStyle = grad(ctx, 0, wy - 440, 0, wy, [[0, '#0c1a38'], [1, '#2a4070']]); ctx.fillRect(wx - 200, wy - 460, 400, 470); const R = rng(4); for (let i = 0; i < 22; i++) { circle(ctx, wx - 170 + R() * 340, wy - 430 + R() * 250, 2 + R() * 2); ctx.fillStyle = '#ffffffb0'; ctx.fill(); }
  ctx.fillStyle = '#0a1226'; ellipse(ctx, wx + 40, wy - 40, 130, 100); ctx.fill(); ctx.fillRect(wx - 120, wy - 270, 24, 280); path(ctx, [[wx - 126, wy - 270], [wx - 108, wy - 336], [wx - 90, wy - 270]]); ctx.fill(); ctx.restore(); archPath(ctx, wx, wy, 360, 440); ctx.lineWidth = 16; ctx.strokeStyle = '#4a2a18'; ctx.stroke(); for (let i = 1; i < 4; i++) line(ctx, wx - 180 + i * 90, wy - (i === 2 ? 420 : 350), wx - 180 + i * 90, wy, 6, '#4a2a18');
  // the door on the left
  const dx = -220, dw = 300, dh = 560, op = o.door || 0; rrect(ctx, dx - dw / 2 - 16, FLOOR - dh - 16, dw + 32, dh + 16, 6); fillStroke(ctx, '#4a2a18', 7); ctx.fillStyle = op ? '#1a2850' : '#6b3f26'; ctx.fillRect(dx - dw / 2, FLOOR - dh, dw, dh); if (!op) for (let i = 1; i < 4; i++) line(ctx, dx - dw / 2 + i * dw / 4, FLOOR - dh, dx - dw / 2 + i * dw / 4, FLOOR, 4, '#4a2a18');
  shelf(ctx, 560, 1330, FLOOR - 580, 1); hearth(ctx, t, 330); if (!o.plain) bench(ctx, 1210, 2200);
  for (const [x, y, k] of [[560, 215, 1], [1240, 190, 1.05], [1840, 220, 1]]) if (!o.oneLamp || x < 600) hangLamp(ctx, t, x, y, k);
  ctx.fillStyle = '#6b4128'; ctx.fillRect(-1200, FLOOR, 4400, 600); for (let i = 0; i < 5; i++) line(ctx, -1200, FLOOR + 26 + i * 48, 3200, FLOOR + 26 + i * 48, 4, 'rgba(40,18,8,.35)'); line(ctx, -1200, FLOOR, 3200, FLOOR, 6);
  path(ctx, [[520, FLOOR + 24], [1400, FLOOR + 24], [1480, FLOOR + 150], [440, FLOOR + 150]], true); fillStroke(ctx, '#9c2f2a', 6); path(ctx, [[560, FLOOR + 42], [1366, FLOOR + 42], [1424, FLOOR + 130], [500, FLOOR + 130]], true); ctx.strokeStyle = '#e8b04a'; ctx.lineWidth = 5; ctx.stroke();
  beanSack(ctx, 500, FLOOR + 30, 1.05);
}
// the counter Bix drinks at (he ducks behind it): planks, three carved arches, a tray, cups upside down, a bowl of beans
function counter(ctx, x, half, top) {
  path(ctx, [[x - half, top], [x + half, top], [x + half, FLOOR + 40], [x - half, FLOOR + 40]], true); fillStroke(ctx, '#8a5230', 7);
  for (let i = 0; i < 4; i++) { const ax = x - half + (i + .5) * half / 2; archPath(ctx, ax, FLOOR + 18, half * .36, 136); fillStroke(ctx, '#6b3a20', 5); ellipse(ctx, ax - 7, FLOOR - 40, 13, 19, .5); fillStroke(ctx, '#d9a068', 4); line(ctx, ax - 13, FLOOR - 54, ax - 1, FLOOR - 26, 4, '#6b3a20'); }
  rrect(ctx, x - half - 20, top - 16, half * 2 + 40, 32, 8); fillStroke(ctx, '#c98a50', 7);
}
// one coffee house front on the night street. k 0 = open, 1 = shuttered
function shopFront(ctx, t, x, h, col, k, i, noSign = 0) {
  const lit = 1 - k, W = 540, fy = FLOOR - 440, ow = 400;
  if (lit > .2) for (let j = 0; j < 5; j++) { const u = (t * .3 + j / 5) % 1; circle(ctx, x - 150 + Math.sin(u * 5 + j) * 14 + u * 30, FLOOR - h - 90 - u * 190, 18 + u * 34); ctx.fillStyle = `rgba(236,222,205,${.42 * (1 - u) * lit})`; ctx.fill(); }
  rrect(ctx, x - 180, FLOOR - h - 90, 60, 110, 4); fillStroke(ctx, '#8a5438', 6);
  ctx.fillStyle = col; ctx.fillRect(x - W / 2, FLOOR - h, W, h); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(x - W / 2, FLOOR - h, W, h); path(ctx, [[x - W / 2 - 14, FLOOR - h], [x + W / 2 + 14, FLOOR - h], [x + W / 2 - 24, FLOOR - h - 44], [x - W / 2 + 24, FLOOR - h - 44]], true); fillStroke(ctx, '#9c4a32', 7);
  // the lit room: a shelf of cups, a pot over the fire
  ctx.save(); ctx.beginPath(); ctx.rect(x - ow / 2, fy, ow, 440); ctx.clip(); ctx.fillStyle = grad(ctx, 0, fy, 0, FLOOR, [[0, '#e59a4c'], [1, '#ffd592']]); ctx.fillRect(x - ow / 2, fy, ow, 440); shelf(ctx, x - 190, x + 60, FLOOR - 268, i); rrect(ctx, x + 72, FLOOR - 160, 124, 160, 6); fillStroke(ctx, '#9a5f40', 6); archPath(ctx, x + 134, FLOOR, 84, 110); fillStroke(ctx, '#3a160a', 5); glow(ctx, x + 134, FLOOR - 30, 90, '255,120,30', .95); brassPot(ctx, x + 128, FLOOR - 160, 1.05); steam(ctx, t, x + 196, FLOOR - 262, .9, i);
  rrect(ctx, x - 176, FLOOR - 62, 190, 20, 6); fillStroke(ctx, '#7a4a2a', 5); for (const d of [-160, 0]) line(ctx, x + d, FLOOR - 42, x + d, FLOOR, 9); smallCup(ctx, x - 130, FLOOR - 62, 17); smallCup(ctx, x - 60, FLOOR - 62, 17);
  const q = ow / 2 * k; if (k > 0) for (const [a, d] of [[x - ow / 2, 1], [x + ow / 2 - q, -1]]) { ctx.fillStyle = '#6b3f26'; ctx.fillRect(a, fy, q, 440); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(a, fy, q, 440); for (let j = 1; j < 4; j++) line(ctx, a + q * j / 4, fy, a + q * j / 4, FLOOR, 4, '#3f2212'); for (const yy of [fy + 90, FLOOR - 110]) line(ctx, a + 6, yy, a + q - 6, yy, 12, '#8a5a38'); }
  ctx.restore(); ctx.lineWidth = 13; ctx.strokeStyle = '#4a2a18'; ctx.strokeRect(x - ow / 2, fy, ow, 440); if (lit > 0) glow(ctx, x, FLOOR - 190, 430, '255,190,100', .42 * lit);
  // striped awning
  for (let j = 0; j < 10; j++) { const a = x - 250 + j * 50; path(ctx, [[a + (x - a) * .1, fy - 62], [a + 50 + (x - a - 50) * .1, fy - 62], [a + 50, fy + 16], [a + 25, fy + 40], [a, fy + 16]], true); ctx.fillStyle = j % 2 ? '#f0e2c4' : '#b8382f'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  // the sign: a giant copper coffee pot on a bracket and a cup pouring steam
  if (noSign) return;
  const sw = Math.sin(t * 1.6 + i) * .03 + (k > 0 && k < 1 ? .1 : 0); ctx.save(); ctx.translate(x, fy - 74); rrect(ctx, -132, -128, 264, 122, 14); fillStroke(ctx, lit > .5 ? '#3f2416' : '#2a1a18', 8); rrect(ctx, -120, -116, 240, 98, 9); ctx.lineWidth = 4; ctx.strokeStyle = '#e8b04a'; ctx.stroke(); ctx.save(); ctx.translate(-52, -24); ctx.rotate(sw); brassPot(ctx, 0, 0, .72); ctx.restore(); cup(ctx, 62, -48, 28); if (lit > .5) steam(ctx, t, 62, -84, .55, i + 2); ctx.restore();
}
