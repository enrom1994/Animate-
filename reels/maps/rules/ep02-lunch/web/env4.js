// ---------- ep. 2 props and sets: school lunch ----------
// Every prop is drawn in its own unit space: translate to (x, y), scale by s, then draw at about -0.5..0.5.

// a pizza slice, tip pointing up; bite 0..1 takes a bite out of the tip
function drawPizza(ctx, x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const tri = () => { ctx.beginPath(); ctx.moveTo(-.42, .3); ctx.quadraticCurveTo(0, .4, .42, .3); ctx.lineTo(0, -.55); ctx.closePath(); };
  tri(); fillStroke(ctx, '#f2c04a', .035);
  ctx.save(); tri(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-.38, .24); ctx.quadraticCurveTo(0, .32, .38, .24); ctx.lineTo(0, -.5); ctx.closePath(); ctx.fillStyle = o.sauce || '#e0472f'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-.33, .18); ctx.quadraticCurveTo(0, .26, .33, .18); ctx.lineTo(0, -.42); ctx.closePath(); ctx.fillStyle = '#ffd86a'; ctx.fill();
  for (const [px, py] of [[-.12, .08], [.14, .12], [.02, -.12], [-.02, .2]]) { circle(ctx, px, py, .065); fillStroke(ctx, '#c8302a', .02); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-.44, .3); ctx.quadraticCurveTo(0, .44, .44, .3); ctx.lineWidth = .1; ctx.strokeStyle = '#d8962e'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-.44, .3); ctx.quadraticCurveTo(0, .44, .44, .3); ctx.lineWidth = .025; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
// a lunch tray with compartments; o.pizza draws the slice in the big well
function drawTray(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.5, -.3, 1, .6, .07); fillStroke(ctx, o.col || '#f08a3a', .025);
  rrect(ctx, -.44, -.24, .5, .48, .05); fillStroke(ctx, 'rgba(0,0,0,.12)', .015);
  rrect(ctx, .1, -.24, .34, .2, .05); fillStroke(ctx, 'rgba(0,0,0,.12)', .015);
  rrect(ctx, .1, .03, .34, .21, .05); fillStroke(ctx, 'rgba(0,0,0,.12)', .015);
  if (o.peas !== false) for (let i = 0; i < 6; i++) { circle(ctx, .17 + (i % 3) * .09, -.17 + Math.floor(i / 3) * .08, .035); fillStroke(ctx, '#6cc04a', .012); }
  if (o.milk !== false) { rrect(ctx, .2, -.02, .15, .22, .02); fillStroke(ctx, '#ffffff', .015); ctx.beginPath(); ctx.moveTo(.2, -.02); ctx.lineTo(.275, -.09); ctx.lineTo(.35, -.02); ctx.closePath(); fillStroke(ctx, '#3a8fd9', .015); }
  ctx.restore();
  if (o.pizza) drawPizza(ctx, x - .19 * s, y + .01 * s, .44 * s, -.15 + (o.rot || 0));
}
function drawTick(ctx, x, y, r, k = 1, col = '#3cbf5a') {
  if (k <= 0) return; const sc = backOut(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(ctx, 0, 0, r); fillStroke(ctx, col, r * .12);
  ctx.beginPath(); ctx.moveTo(-r * .45, 0); ctx.lineTo(-r * .1, r * .38); ctx.lineTo(r * .5, -r * .38); ctx.lineWidth = r * .22; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
function drawCross(ctx, x, y, r, k = 1) {
  if (k <= 0) return; const sc = backOut(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#e0392f', r * .12);
  for (const d of [1, -1]) { ctx.beginPath(); ctx.moveTo(-r * .38, -r * .38 * d); ctx.lineTo(r * .38, r * .38 * d); ctx.lineWidth = r * .22; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
function drawCarrot(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const a of [-.4, 0, .4]) { ctx.save(); ctx.translate(0, -.42); ctx.rotate(a); ellipse(ctx, 0, -.12, .06, .14); fillStroke(ctx, '#4caf50', .02); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-.13, -.4); ctx.quadraticCurveTo(0, -.46, .13, -.4); ctx.lineTo(0, .5); ctx.closePath(); fillStroke(ctx, '#f08a2a', .03);
  for (const yy of [-.2, 0, .2]) line(ctx, -.07 + yy * .1, yy, .02, yy + .02, .02, 'rgba(120,50,10,.6)');
  ctx.restore();
}
function drawBroccoli(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.1, .5); ctx.lineTo(-.07, 0); ctx.lineTo(.07, 0); ctx.lineTo(.1, .5); ctx.closePath(); fillStroke(ctx, '#8ccf5a', .03);
  for (const [cx, cy, r] of [[-.2, -.08, .17], [.2, -.08, .17], [0, -.25, .2], [-.08, -.05, .15], [.1, -.04, .15]]) { circle(ctx, cx, cy, r); fillStroke(ctx, '#2e8b3a', .03); }
  ctx.restore();
}
function drawTomato(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ellipse(ctx, 0, 0, .5, .44); fillStroke(ctx, '#e8382c', .04);
  ellipse(ctx, -.18, -.14, .12, .07, -.5); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, -.4); ctx.lineTo(Math.cos(a) * .2, -.4 + Math.sin(a) * .1); ctx.lineWidth = .07; ctx.strokeStyle = '#3c9a3c'; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
// the paste tube; squeeze 0 (full) .. 1 (flat), cap off when open
function drawTube(ctx, x, y, s, rot = 0, squeeze = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const wv = .28 - squeeze * .14;
  ctx.beginPath(); ctx.moveTo(-.5, -.3); ctx.lineTo(-.5, .3); ctx.quadraticCurveTo(0, wv + .02, .32, .13); ctx.lineTo(.32, -.13); ctx.quadraticCurveTo(0, -wv - .02, -.5, -.3); ctx.closePath(); fillStroke(ctx, '#e8382c', .03);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-.3, -.4, .36, .8); ctx.restore();
  drawTomato(ctx, -.12, 0, .26 * (1 - squeeze * .4));
  rrect(ctx, -.55, -.32, .07, .64, .02); fillStroke(ctx, '#c8c8d0', .02);
  rrect(ctx, .32, -.08, .1, .16, .02); fillStroke(ctx, '#f6f1e8', .02);
  ctx.restore();
}
// a spoon; full puts a heap of paste in the bowl
function drawSpoon(ctx, x, y, s, rot = 0, full = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -.05, -.05, .1, .62, .05); fillStroke(ctx, '#cfd3dc', .025);
  ellipse(ctx, 0, -.22, .2, .26); fillStroke(ctx, '#e4e7ee', .03);
  if (full > 0) { ellipse(ctx, 0, -.24, .15 * full, .18 * full); fillStroke(ctx, '#c0281f', .02); ellipse(ctx, -.05, -.3, .04, .03); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); }
  ctx.restore();
}
// a bowl of mixed vegetables
function drawVegBowl(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const R = rng(8);
  for (let i = 0; i < 9; i++) { const px = -.32 + R() * .64, py = -.12 - R() * .14; const k = i % 3; circle(ctx, px, py, .07 + R() * .03); fillStroke(ctx, ['#6cc04a', '#f08a2a', '#2e8b3a'][k], .018); }
  ctx.beginPath(); ctx.moveTo(-.5, -.12); ctx.quadraticCurveTo(-.48, .32, 0, .34); ctx.quadraticCurveTo(.48, .32, .5, -.12); ctx.closePath(); fillStroke(ctx, '#3a8fd9', .03);
  ctx.beginPath(); ctx.moveTo(-.4, .05); ctx.quadraticCurveTo(0, .14, .4, .05); ctx.lineWidth = .03; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke();
  ctx.restore();
}
// a pickle relish jar
function drawJar(ctx, x, y, s, fill = '#6aa84a', lid = '#d8312b', o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  rrect(ctx, -.3, -.34, .6, .74, .1); fillStroke(ctx, 'rgba(220,240,255,.55)', .03);
  ctx.save(); rrect(ctx, -.3, -.34, .6, .74, .1); ctx.clip(); ctx.fillStyle = fill; ctx.fillRect(-.3, -.2, .6, .7);
  if (o.bits) for (let i = 0; i < 10; i++) { const R = rng(i + 4); circle(ctx, -.24 + R() * .48, -.12 + R() * .46, .03 + R() * .02); ctx.fillStyle = o.bits; ctx.fill(); }
  ctx.restore();
  rrect(ctx, -.3, -.34, .6, .74, .1); fillStroke(ctx, null, .03);
  rrect(ctx, -.33, -.46, .66, .14, .04); fillStroke(ctx, lid, .03);
  rrect(ctx, -.23, -.02, .46, .22, .03); fillStroke(ctx, '#fff8e8', .02);
  ctx.restore();
  if (o.label) text(ctx, o.label, x, y + .09 * s, s * .1, INK, INK, 0, 'Poppins', 700);
}
function drawCheese(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.5, .25); ctx.lineTo(.5, .25); ctx.lineTo(.5, -.05); ctx.lineTo(-.5, -.3); ctx.closePath(); fillStroke(ctx, '#ffd23a', .035);
  ctx.beginPath(); ctx.moveTo(-.5, -.3); ctx.lineTo(.5, -.05); ctx.lineWidth = .02; ctx.strokeStyle = 'rgba(160,110,10,.6)'; ctx.stroke();
  for (const [hx, hy, r] of [[-.2, .08, .07], [.15, .12, .06], [.32, .02, .04], [-.02, -.04, .045]]) { circle(ctx, hx, hy, r); ctx.fillStyle = '#e8a91a'; ctx.fill(); }
  ctx.restore();
}
// a plate with food: kind is 'salad', 'main', 'side', 'cheese', 'fruit'
function drawPlate(ctx, x, y, s, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, .05, .5, .2); ctx.fillStyle = 'rgba(40,20,30,.18)'; ctx.fill();
  ellipse(ctx, 0, 0, .5, .2); fillStroke(ctx, '#ffffff', .025); ellipse(ctx, 0, 0, .36, .13); fillStroke(ctx, null, .012, 'rgba(0,0,0,.15)');
  ctx.restore();
  if (kind === 'salad') { const R = rng(2); for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(x + (R() - .5) * .5 * s, y - .06 * s); ctx.scale(s, s); ellipse(ctx, 0, 0, .1, .055, R() * 3); fillStroke(ctx, i % 3 ? '#6cc04a' : '#e8382c', .015); ctx.restore(); } }
  if (kind === 'main') { ctx.save(); ctx.translate(x, y - .06 * s); ctx.scale(s, s); ellipse(ctx, -.08, 0, .22, .09); fillStroke(ctx, '#9a5a32', .02); ellipse(ctx, .18, -.01, .12, .07); fillStroke(ctx, '#f2e2b0', .02); ctx.restore(); }
  if (kind === 'side') { ctx.save(); ctx.translate(x, y - .06 * s); ctx.scale(s, s); for (let i = 0; i < 6; i++) { rrect(ctx, -.25 + i * .085, -.05, .06, .1, .02); fillStroke(ctx, '#3c9a3c', .012); } ctx.restore(); }
  if (kind === 'cheese') drawCheese(ctx, x, y - .08 * s, .38 * s, -.05);
  if (kind === 'fruit') { ctx.save(); ctx.translate(x, y - .1 * s); ctx.scale(s, s); circle(ctx, -.08, 0, .13); fillStroke(ctx, '#e8382c', .02); circle(ctx, .14, .01, .11); fillStroke(ctx, '#ffb03a', .02); line(ctx, -.08, -.13, -.05, -.2, .02, '#6a3a1a'); ctx.restore(); }
}
// the "VEGETABLES" box on a food chart poster; o.fade turns it to old paper (1981)
function drawChart(ctx, x, y, s, o = {}) {
  const old = o.fade || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.5, -.62, 1, 1.24, .05); ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = .04 * 1; fillStroke(ctx, old ? mix('#ffffff', '#ead8a8', old) : '#ffffff', .02); ctx.shadowColor = 'transparent';
  rrect(ctx, -.44, -.56, .88, .2, .04); fillStroke(ctx, old ? mix('#3cbf5a', '#a99a6a', old) : '#3cbf5a', .015);
  rrect(ctx, -.44, -.3, .88, .8, .04); fillStroke(ctx, old ? mix('#e9f7e4', '#e6d6a6', old) : '#e9f7e4', .015);
  ctx.restore();
  text(ctx, 'VEGETABLES', x, y - .46 * s + 2, s * .09, '#fff', INK, 0, 'Poppins', 700);
  if (o.veg !== false) {
    drawCarrot(ctx, x - .3 * s, y - .02 * s, .3 * s, -.2); drawBroccoli(ctx, x - .05 * s, y - .02 * s, .32 * s);
    for (let i = 0; i < 5; i++) { circle(ctx, x + (.18 + (i % 3) * .08) * s, y + (-.08 + Math.floor(i / 3) * .08) * s, .04 * s); fillStroke(ctx, '#6cc04a', .012 * s); }
  }
  if (old) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -.5, -.62, 1, 1.24, .05); ctx.fillStyle = `rgba(160,120,60,${old * .22})`; ctx.fill(); ctx.restore(); }
}
// cafeteria wall, counter and floor; o.wall, o.tile and o.trim change the colours per country
function drawCafe(ctx, cam, t, o = {}) {
  const wall = o.wall || '#f6e7c4', tile = o.tile || '#e9d3a2', trim = o.trim || '#e0392f';
  applyCam(ctx, cam, .55);
  ctx.fillStyle = wall; ctx.fillRect(-1400, -1400, 3880, 4600);
  for (let i = -10; i < 22; i++) for (let j = -8; j < 9; j++) if ((i + j) % 2 === 0) { ctx.fillStyle = tile; ctx.fillRect(i * 120, 300 + j * 120, 120, 120); }
  ctx.fillStyle = trim; ctx.fillRect(-1400, 1180, 3880, 40);
  if (o.window !== false) {
    rrect(ctx, 640, 230, 420, 380, 18); fillStroke(ctx, o.sky || '#9fdcf8', 12, '#ffffff');
    ctx.save(); rrect(ctx, 640, 230, 420, 380, 18); ctx.clip();
    if (o.snow) { ctx.fillStyle = '#f2f6fa'; ctx.fillRect(640, 500, 420, 120); for (const tx of [700, 820, 960]) { path(ctx, [[tx, 420], [tx - 50, 520], [tx + 50, 520]]); fillStroke(ctx, '#2e6b4a', 6); } for (let i = 0; i < 14; i++) { const R = rng(i + 9); circle(ctx, 650 + R() * 400, 240 + ((R() * 380 + t * 40) % 380), 5); ctx.fillStyle = '#fff'; ctx.fill(); } }
    else { drawCloud(ctx, 760 + (t * 10) % 200, 360, 50, 3); ctx.fillStyle = '#7cc46a'; ctx.fillRect(640, 520, 420, 100); }
    ctx.restore(); line(ctx, 850, 230, 850, 610, 10, '#ffffff'); line(ctx, 640, 420, 1060, 420, 10, '#ffffff');
  }
  if (o.board !== false) {
    rrect(ctx, 60, 260, 440, 300, 16); fillStroke(ctx, '#2f4a3a', 12, '#a8743e');
    text(ctx, o.boardTitle || 'MENU', 280, 330, 54, '#fff8e0', INK, 0, 'Poppins', 700);
    for (let i = 0; i < 3; i++) line(ctx, 120, 400 + i * 50, 440 - i * 60, 400 + i * 50, 10, 'rgba(255,248,224,.7)');
  }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = o.floor || '#c9d6dc'; ctx.fillRect(-1400, 1500, 3880, 1600);
  for (let i = -12; i < 24; i++) line(ctx, i * 140, 1500, i * 140 - 600 + i * 30, 3100, 4, 'rgba(60,80,90,.18)');
  for (let j = 0; j < 8; j++) line(ctx, -1400, 1560 + j * j * 22, 2480, 1560 + j * j * 22, 4, 'rgba(60,80,90,.18)');
  if (o.counter !== false) {
    rrect(ctx, -900, 1220, 2900, 300, 20); fillStroke(ctx, '#b8c4cc', 10);
    rrect(ctx, -920, 1190, 2940, 60, 16); fillStroke(ctx, '#e4ebef', 9);
    for (let i = 0; i < 5; i++) { rrect(ctx, -620 + i * 520, 1150, 300, 70, 12); fillStroke(ctx, '#9aa6ae', 8); ctx.save(); rrect(ctx, -610 + i * 520, 1158, 280, 50, 8); ctx.clip(); ctx.fillStyle = ['#f2c04a', '#6cc04a', '#e8382c', '#f6f1e8', '#f08a2a'][i]; ctx.fillRect(-620 + i * 520, 1150, 300, 70); ctx.restore(); }
    for (let i = 0; i < 3; i++) { const R = rng(i + 2); puff(ctx, -400 + i * 700, 1080 - ((t * 60 + i * 70) % 160), 40 + R() * 20, t, 'rgba(255,255,255,.5)', i + 1, .5 * (1 - ((t * 60 + i * 70) % 160) / 160)); }
  }
}
// an office: wall, window with a city, desk with papers
function drawOffice(ctx, cam, t, behind) {
  applyCam(ctx, cam, .55); ctx.fillStyle = '#d7e3ea'; ctx.fillRect(-1400, -1400, 3880, 4600);
  ctx.fillStyle = '#b9cad4'; ctx.fillRect(-1400, 1080, 3880, 2000);
  rrect(ctx, 140, 220, 800, 560, 18); fillStroke(ctx, '#9fdcf8', 14, '#ffffff');
  ctx.save(); rrect(ctx, 140, 220, 800, 560, 18); ctx.clip();
  for (let i = 0; i < 9; i++) { const R = rng(i + 31); const bw = 70 + R() * 60, bh = 160 + R() * 280, bx = 150 + i * 92; rrect(ctx, bx, 780 - bh, bw, bh + 40, 6); fillStroke(ctx, ['#7a8fa8', '#93a6bd', '#6b7f99'][i % 3], 5); for (let r = 0; r < bh / 50 - 1; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = 'rgba(255,240,180,.6)'; ctx.fillRect(bx + 12 + c * bw / 2, 790 - bh + 20 + r * 50, bw / 4, 18); } }
  drawCloud(ctx, 330 + (t * 12) % 300, 320, 60, 2); ctx.restore();
  line(ctx, 540, 220, 540, 780, 10, '#ffffff');
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8a6a50'; ctx.fillRect(-1400, 1420, 3880, 1700);
  if (behind) behind();
  rrect(ctx, -300, 1300, 1700, 90, 14); fillStroke(ctx, '#7a4a2c', 10);
  rrect(ctx, -260, 1380, 80, 500, 10); fillStroke(ctx, '#6a3e24', 9); rrect(ctx, 1260, 1380, 80, 500, 10); fillStroke(ctx, '#6a3e24', 9);
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(1050 + i * 6, 1290 - i * 14); ctx.rotate(.05 * (i % 2 ? 1 : -1)); rrect(ctx, -110, -10, 220, 18, 3); fillStroke(ctx, '#ffffff', 5); ctx.restore(); }
  rrect(ctx, -40, 1180, 160, 120, 14); fillStroke(ctx, '#3a3f4a', 8); rrect(ctx, -20, 1195, 120, 80, 8); fillStroke(ctx, '#7fd3e0', 5);
}
// a sheet of paper with a heading; crumple 0..1 folds it into a ball
function drawRulePaper(ctx, x, y, s, rot, heading, crumple = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 - crumple * .7), s * (1 - crumple * .6));
  if (crumple < .6) {
    path(ctx, [[-.35, -.46], [.35 - crumple * .1, -.5], [.38, .46], [-.38 + crumple * .1, .5]]); fillStroke(ctx, '#ffffff', .025);
    ctx.globalAlpha = 1 - crumple; for (let i = 0; i < 6; i++) line(ctx, -.26, -.12 + i * .1, .26 - (i % 3) * .08, -.12 + i * .1, .025, 'rgba(60,60,80,.45)');
    ctx.globalAlpha = 1;
  } else { const R = rng(4); const pts = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; pts.push([Math.cos(a) * (.4 + R() * .12), Math.sin(a) * (.4 + R() * .12)]); } path(ctx, pts); fillStroke(ctx, '#f2f2f2', .03); for (let i = 0; i < 4; i++) line(ctx, (R() - .5) * .5, (R() - .5) * .5, (R() - .5) * .5, (R() - .5) * .5, .02, 'rgba(0,0,0,.25)'); }
  ctx.restore();
  if (heading && crumple < .3) { ctx.save(); ctx.globalAlpha = 1 - crumple / .3; text(ctx, heading, x + Math.sin(rot) * .32 * s, y - .32 * s, s * .085, INK, INK, 0, 'Poppins', 700); ctx.restore(); }
}
// a generic domed hall (no real building): steps, columns, dome
function drawDome(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) { rrect(ctx, -.62 + i * .03, -.04 - i * .04, 1.24 - i * .06, .05, .01); fillStroke(ctx, '#e7e2d6', .012); }
  rrect(ctx, -.5, -.5, 1, .34, .01); fillStroke(ctx, '#f4f0e6', .015);
  for (let i = 0; i < 8; i++) { rrect(ctx, -.44 + i * .125, -.46, .05, .3, .01); fillStroke(ctx, '#ffffff', .01); }
  path(ctx, [[-.56, -.5], [0, -.66], [.56, -.5]]); fillStroke(ctx, '#f4f0e6', .015);
  rrect(ctx, -.22, -.8, .44, .16, .01); fillStroke(ctx, '#f4f0e6', .015);
  ctx.beginPath(); ctx.moveTo(-.2, -.8); ctx.bezierCurveTo(-.2, -1.08, .2, -1.08, .2, -.8); ctx.closePath(); fillStroke(ctx, '#f4f0e6', .015);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-.2, -.8); ctx.bezierCurveTo(-.2, -1.08, .2, -1.08, .2, -.8); ctx.clip(); ellipse(ctx, .08, -.88, .14, .2); ctx.fillStyle = 'rgba(120,110,90,.18)'; ctx.fill(); ctx.restore();
  rrect(ctx, -.02, -1.12, .04, .1, .01); fillStroke(ctx, '#f4f0e6', .01);
  ctx.restore();
}
// a giant cartoon "stop" hand (palm out)
function drawStopHand(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const F = [[-.27, -.62, .11], [-.1, -.72, .11], [.07, -.7, .11], [.23, -.6, .1]];
  for (const [fx, fy, r] of F) { rrect(ctx, fx - r, fy, r * 2, .62, r); fillStroke(ctx, '#f6c9a0', .03); }
  ctx.save(); ctx.translate(-.36, .02); ctx.rotate(-.7); rrect(ctx, -.1, -.34, .2, .4, .1); fillStroke(ctx, '#f6c9a0', .03); ctx.restore();
  rrect(ctx, -.36, -.18, .7, .62, .22); fillStroke(ctx, '#f6c9a0', .03);
  rrect(ctx, -.3, .36, .58, .3, .06); fillStroke(ctx, '#3a5a8a', .03);
  ctx.restore();
}
// a 20-school-day calendar; cheese 0..8 cheese wedges placed on days in order
function drawCalendar(ctx, x, y, s, cheese = 0, t = 0) {
  const days = [1, 3, 5, 8, 10, 13, 16, 18];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.5, -.42, 1, .9, .04); ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = .03; fillStroke(ctx, '#ffffff', .015); ctx.shadowColor = 'transparent';
  rrect(ctx, -.5, -.42, 1, .14, .04); fillStroke(ctx, '#2a4bb3', .015);
  ctx.restore();
  text(ctx, '20 SCHOOL DAYS', x, y - .35 * s + 2, s * .06, '#fff', INK, 0, 'Poppins', 700);
  for (let i = 0; i < 20; i++) {
    const c = i % 5, r = Math.floor(i / 5); const cx = x + (-.4 + c * .2) * s, cy = y + (-.17 + r * .17) * s;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); rrect(ctx, -.085, -.07, .17, .14, .015); fillStroke(ctx, '#f4f6fb', .008); ctx.restore();
    text(ctx, String(i + 1), cx - .055 * s, cy - .042 * s, s * .03, '#8090a8', INK, 0, 'Poppins', 700);
    const j = days.indexOf(i); if (j >= 0 && cheese > j) { const k = clamp(cheese - j); drawCheese(ctx, cx + .01 * s, cy + .01 * s, .13 * s * backOut(k), -.1 + Math.sin(t * 3 + i) * .05); }
  }
}
// a shelf board with brackets
function drawShelf(ctx, x0, x1, y, col = '#a8743e') {
  rrect(ctx, x0, y, x1 - x0, 34, 8); fillStroke(ctx, col, 8);
  for (const bx of [x0 + 60, x1 - 90]) { path(ctx, [[bx, y + 34], [bx + 30, y + 34], [bx + 30, y + 110]]); fillStroke(ctx, '#7a5030', 7); }
}
// a classroom wall: blackboard, windows, desks
function drawClassroom(ctx, cam, t) {
  applyCam(ctx, cam, .55); ctx.fillStyle = '#efe6d0'; ctx.fillRect(-1400, -1400, 3880, 4600);
  ctx.fillStyle = '#c99a62'; ctx.fillRect(-1400, 1060, 3880, 2000);
  rrect(ctx, -120, 260, 900, 460, 14); fillStroke(ctx, '#2f5a46', 14, '#a8743e');
  for (let i = 0; i < 3; i++) line(ctx, -40, 360 + i * 90, 600 - i * 110, 360 + i * 90, 10, 'rgba(255,255,255,.55)');
  for (const wx of [900, 1240]) { rrect(ctx, wx, 220, 280, 520, 14); fillStroke(ctx, '#9fdcf8', 12, '#ffffff'); ctx.save(); rrect(ctx, wx, 220, 280, 520, 14); ctx.clip(); drawCloud(ctx, wx + 60 + (t * 8) % 160, 340, 44, 4); ctx.fillStyle = '#8fd07a'; ctx.fillRect(wx, 640, 280, 100); ctx.restore(); line(ctx, wx + 140, 220, wx + 140, 740, 9, '#ffffff'); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#b98a56'; ctx.fillRect(-1400, 1500, 3880, 1600);
  for (let i = -12; i < 24; i++) line(ctx, i * 160, 1500, i * 160, 3100, 4, 'rgba(90,50,20,.18)');
}
// a school desk seen from the side
function drawDesk(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.5, -.62, 1, .08, .02); fillStroke(ctx, '#d8a868', .02);
  for (const lx of [-.42, .38]) { rrect(ctx, lx, -.55, .05, .55, .01); fillStroke(ctx, '#7f8a96', .015); }
  ctx.restore();
}
// a soup pot and a ladle
function drawPot(ctx, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.5, -.42, 1, .46, .1); fillStroke(ctx, '#b8c0ca', .03);
  rrect(ctx, -.54, -.47, 1.08, .1, .04); fillStroke(ctx, '#d6dce4', .025);
  for (const hx of [-.62, .5]) { rrect(ctx, hx, -.36, .12, .07, .03); fillStroke(ctx, '#8e98a4', .02); }
  ctx.restore();
  for (let i = 0; i < 3; i++) { const p = (t * .6 + i / 3) % 1; puff(ctx, x + (i - 1) * .22 * s, y - .5 * s - p * .3 * s, (.06 + p * .05) * s, t, 'rgba(255,255,255,.7)', i + 2, (1 - p) * .6); }
}
function drawBowl(ctx, x, y, s, full = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (full > 0) { ellipse(ctx, 0, -.12, .44, .1 * full); ctx.fillStyle = '#e8a03a'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-.5, -.12); ctx.quadraticCurveTo(-.46, .3, 0, .32); ctx.quadraticCurveTo(.46, .3, .5, -.12); ctx.closePath(); fillStroke(ctx, '#ffffff', .03);
  ctx.restore();
}
function drawLadle(ctx, x, y, s, rot = 0, full = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -.03, -.9, .06, .9, .03); fillStroke(ctx, '#9aa6b2', .02);
  ctx.beginPath(); ctx.arc(0, .06, .16, 0, Math.PI); ctx.closePath(); fillStroke(ctx, '#c4ccd6', .025);
  if (full) { ellipse(ctx, 0, .06, .14, .04); ctx.fillStyle = '#e8a03a'; ctx.fill(); }
  ctx.restore();
}
// a white serving cap drawn over a stick figure's head (x, y = feet, s = size, flip = facing)
function servingCap(ctx, x, y, s, flip = 1, tilt = 0) {
  const hx = x, hy = y - .765 * s, r = .19 * s;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
  ctx.beginPath(); ctx.moveTo(-r * 1.02, -r * .25); ctx.quadraticCurveTo(-r * 1.1, -r * 1.25, 0, -r * 1.25); ctx.quadraticCurveTo(r * 1.1, -r * 1.25, r * 1.02, -r * .25); ctx.quadraticCurveTo(0, -r * .5, -r * 1.02, -r * .25); ctx.closePath();
  fillStroke(ctx, '#ffffff', r * .09);
  ctx.restore();
}
// a price sign on a stand: str is the price, k 0..1 flips it over to str2
function drawPriceSign(ctx, x, y, s, str, str2, k = 0) {
  const fl = Math.abs(Math.cos(k * Math.PI)); const show = k < .5 ? str : str2; const col = k < .5 ? '#ffffff' : '#ffd23a';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.03, 0, .06, .7, .02); fillStroke(ctx, '#7f8a96', .02);
  ctx.save(); ctx.scale(1, Math.max(.04, fl)); rrect(ctx, -.5, -.36, 1, .5, .06); fillStroke(ctx, col, .03); ctx.restore();
  ctx.restore();
  if (fl > .3) { ctx.save(); ctx.translate(x, y - .11 * s); ctx.scale(1, fl); text(ctx, show, 0, 0, s * .26, INK, INK, 0, 'Poppins', 700); ctx.restore(); }
}
// a "!!" shout bubble
function shout(ctx, x, y, s, k, str = '!!') {
  if (k <= 0) return; const sc = backOut(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * s, sc * s);
  burst(ctx, 0, 0, .5, 10, '#ffffff', 3, .7);
  ctx.restore(); text(ctx, str, x, y + .04 * s * sc, s * .42 * sc, '#e0392f', INK, 0, 'Poppins', 700);
}
