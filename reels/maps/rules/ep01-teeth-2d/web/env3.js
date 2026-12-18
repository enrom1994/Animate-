// ---------- more tooth-film props (2D) ----------
function drawShoe(ctx, x, y, s, col = '#e0392f') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, .02, .62, .08); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-.55, 0); ctx.lineTo(-.55, -.42); ctx.quadraticCurveTo(-.5, -.5, -.3, -.5); ctx.lineTo(-.1, -.5); ctx.quadraticCurveTo(.05, -.3, .3, -.28); ctx.quadraticCurveTo(.6, -.25, .62, -.08); ctx.lineTo(.62, 0); ctx.closePath(); fillStroke(ctx, col, .04);
  rrect(ctx, -.6, -.08, 1.26, .1, .05); fillStroke(ctx, '#f6f1e8', .035);
  ellipse(ctx, -.32, -.47, .2, .06); ctx.fillStyle = '#3a1e18'; ctx.fill();
  for (let i = 0; i < 3; i++) line(ctx, -.12 + i * .1, -.42 + i * .04, .0 + i * .1, -.38 + i * .04, .025, '#fff');
  ctx.restore();
}
function drawHouse(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.5, -.62, 1, .62, .01); fillStroke(ctx, '#f2d6a2', .02);
  path(ctx, [[-.62, -.6], [0, -1.02], [.62, -.6]]); fillStroke(ctx, '#c7503a', .022);
  for (let i = 1; i < 5; i++) { const k = i / 5; line(ctx, -.62 * (1 - k), -.6 - .42 * k, .62 * (1 - k), -.6 - .42 * k, .008, 'rgba(80,20,10,.35)'); }
  rrect(ctx, -.36, -.42, .2, .18, .01); fillStroke(ctx, '#9fd6f2', .015); rrect(ctx, .16, -.42, .2, .18, .01); fillStroke(ctx, '#9fd6f2', .015);
  rrect(ctx, -.08, -.3, .16, .3, [.06, .06, 0, 0]); fillStroke(ctx, '#7a4a2c', .015);
  rrect(ctx, .28, -.98, .1, .2, .005); fillStroke(ctx, '#a33a2a', .015);
  ctx.restore();
}
// a point on the house's right roof slope, k = 0 at the ridge .. 1 at the eave
const roofPt = (x, y, s, k) => [x + .62 * s * k, y - (1.02 - .42 * k) * s];
function drawMagpie(ctx, x, y, s, t, o = {}) {
  const flip = o.flip || 1, flap = o.flap || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  // tail
  ctx.beginPath(); ctx.moveTo(-.25, -.25); ctx.lineTo(-.95, -.05); ctx.lineTo(-.9, .05); ctx.lineTo(-.2, -.12); ctx.closePath(); fillStroke(ctx, '#1d2a5c', .035);
  for (const lx of [-.05, .08]) line(ctx, lx, -.12, lx + .02, 0, .03, INK);
  ellipse(ctx, 0, -.3, .32, .2, -.15); fillStroke(ctx, '#151320', .04);
  ellipse(ctx, .06, -.22, .2, .1, -.15); ctx.fillStyle = '#fff'; ctx.fill();
  // wing
  ctx.save(); ctx.translate(-.05, -.36); ctx.rotate(-flap * 1.3); ellipse(ctx, -.05, 0, .26, .1, -.2); fillStroke(ctx, '#151320', .03); ellipse(ctx, -.02, .02, .14, .05, -.2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  circle(ctx, .3, -.45, .13); fillStroke(ctx, '#151320', .035);
  path(ctx, [[.4, -.47], [.58, -.43], [.4, -.39]]); fillStroke(ctx, '#2a2630', .02);
  circle(ctx, .33, -.48, .03); ctx.fillStyle = '#fff'; ctx.fill();
  if (o.tooth) drawTooth(ctx, .6, -.42, .12, .4);
  ctx.restore();
}
function drawSunFace(ctx, x, y, r, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .2);
  for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); path(ctx, [[-r * .14, r * 1.08], [r * .14, r * 1.08], [0, r * (1.45 + (i % 2) * .2)]]); fillStroke(ctx, '#ffc93a', r * .05); }
  ctx.restore();
  circle(ctx, x, y, r); fillStroke(ctx, '#ffd84d', r * .06);
  const wink = o.wink || 0;
  ctx.lineWidth = r * .07; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  circle(ctx, x - r * .32, y - r * .12, r * .1); ctx.fillStyle = INK; ctx.fill();
  if (wink > .5) { ctx.beginPath(); ctx.arc(x + r * .32, y - r * .1, r * .12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } else { circle(ctx, x + r * .32, y - r * .12, r * .1); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y + r * .12, r * .38, .3, Math.PI - .3); ctx.stroke();
  ellipse(ctx, x - r * .55, y + r * .2, r * .13, r * .08); ellipse(ctx, x + r * .55, y + r * .2, r * .13, r * .08); ctx.fillStyle = 'rgba(240,110,80,.45)'; ctx.fill();
}
function drawDog(ctx, x, y, s, t, o = {}) {
  const flip = o.flip || 1, jump = o.jump || 0, mouth = o.mouth || 0, wag = Math.sin(t * 18) * .35;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ellipse(ctx, 0, .02, .55, .07); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  ctx.translate(0, -jump * .45); ctx.rotate(-jump * .35);
  ctx.save(); ctx.translate(-.42, -.45); ctx.rotate(-.8 + wag); rrect(ctx, -.03, -.3, .07, .3, .035); fillStroke(ctx, '#c98a4a', .03); ctx.restore();
  for (const [lx, a] of [[-.3, .3 * jump], [-.15, -.2 * jump], [.2, -.5 * jump], [.33, .4 * jump]]) { ctx.save(); ctx.translate(lx, -.25); ctx.rotate(a); rrect(ctx, -.045, 0, .09, .26, .04); fillStroke(ctx, '#c98a4a', .03); ctx.restore(); }
  rrect(ctx, -.48, -.6, .92, .4, .2); fillStroke(ctx, '#e0a35e', .04);
  ellipse(ctx, -.05, -.32, .3, .1); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  // head
  ctx.save(); ctx.translate(.45, -.72);
  ellipse(ctx, -.12, -.02, .1, .2, .3); fillStroke(ctx, '#8a5a32', .03);
  circle(ctx, 0, 0, .22); fillStroke(ctx, '#e0a35e', .04);
  ctx.save(); ctx.translate(.2, .06); ctx.rotate(mouth * .35);
  rrect(ctx, -.05, -.1, .22, .12, .05); fillStroke(ctx, '#f1c48a', .03); circle(ctx, .17, -.07, .045); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
  if (mouth > .2) { ctx.save(); ctx.translate(.2, .08); ctx.rotate(-mouth * .25); rrect(ctx, -.05, 0, .2, .08, .04); fillStroke(ctx, '#f1c48a', .03); ctx.restore(); }
  circle(ctx, .06, -.07, .04); ctx.fillStyle = INK; ctx.fill(); circle(ctx, .05, -.085, .014); ctx.fillStyle = '#fff'; ctx.fill();
  if (o.tooth) drawTooth(ctx, .38, .02, .09, .3);
  ctx.restore();
  ctx.restore();
}
function drawBook(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.55, -.05, 1.1, .12, .03); fillStroke(ctx, '#7a2e2a', .02);
  ctx.beginPath(); ctx.moveTo(-.52, -.02); ctx.quadraticCurveTo(-.25, -.12, 0, -.04); ctx.quadraticCurveTo(.25, -.12, .52, -.02); ctx.lineTo(.52, -.36); ctx.quadraticCurveTo(.25, -.46, 0, -.38); ctx.quadraticCurveTo(-.25, -.46, -.52, -.36); ctx.closePath(); fillStroke(ctx, '#fbf3df', .02);
  line(ctx, 0, -.38, 0, -.04, .012);
  ctx.restore();
}
function writtenLines(ctx, x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 5; i++) { const kk = clamp(k * 5 - i); if (kk <= 0) break; ctx.beginPath(); for (let j = 0; j <= 20 * kk; j++) { const px = -.46 + j * .019, py = -.3 + i * .05 + Math.sin(j * 1.7 + i) * .006; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.lineWidth = .009; ctx.strokeStyle = '#3a3050'; ctx.stroke(); }
  ctx.restore();
}
function drawQuill(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(.12, -.45, .05, -.95); ctx.quadraticCurveTo(-.12, -.5, 0, 0); fillStroke(ctx, '#f6f1e8', .025);
  line(ctx, 0, 0, .05, -.9, .012, '#b8b0a0'); line(ctx, 0, .02, 0, .1, .02, INK);
  ctx.restore();
}
function drawPaper(ctx, x, y, s, rot, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -.5, -.66, 1, 1.32, .02); fillStroke(ctx, '#efe6cf', .018);
  text(ctx, 'THE DAILY NEWS', 0, -.55, .1, INK, INK, 0, 'Lora', 700);
  line(ctx, -.44, -.47, .44, -.47, .01); line(ctx, -.44, -.44, .44, -.44, .005);
  for (let i = 0; i < 9; i++) { line(ctx, -.44, -.36 + i * .05, -.06, -.36 + i * .05, .012, 'rgba(60,50,40,.5)'); }
  for (let i = 0; i < 4; i++) line(ctx, .02, .12 + i * .05, .44, .12 + i * .05, .012, 'rgba(60,50,40,.5)');
  for (let i = 0; i < 9; i++) line(ctx, -.44, .12 + i * .05, -.06, .12 + i * .05, .012, 'rgba(60,50,40,.5)');
  rrect(ctx, .02, -.36, .42, .42, .01); fillStroke(ctx, '#d9cfb4', .01);
  ctx.restore();
}
function stamp(ctx, str, x, y, k, col = '#d8312b') {
  if (k <= 0) return; const sc = 1 + (1 - easeOut(clamp(k))) * 1.6;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(-.12); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 2);
  ctx.font = '700 150px Poppins'; const tw = ctx.measureText(str).width;
  rrect(ctx, -tw / 2 - 40, -105, tw + 80, 210, 26); ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.stroke();
  text(ctx, str, 0, 8, 150, col, col, 0, 'Poppins', 700); ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name: str, x0: x - (tw / 2 + 40) * sc, x1: x + (tw / 2 + 40) * sc, y0: y - 105 * sc - 40, y1: y + 105 * sc + 40, k });
}
function iconCard(ctx, x, y, k, draw) {
  if (k <= 0) return; const sc = backOut(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); circle(ctx, 0, 0, 120); ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; fillStroke(ctx, '#fff', 9); ctx.shadowColor = 'transparent'; draw(); ctx.restore();
}
