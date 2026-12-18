// ---------- tooth test props (2D) ----------
const KID = { cols: ['#3a8fd9', '#3a8fd9'], hat: 'none', belt: false };
const FAIRY = { cols: ['#b45cd6', '#b45cd6'], hat: 'none', belt: false };
function drawTooth(ctx, x, y, s, rot = 0, shine = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.5, -.35); ctx.bezierCurveTo(-.55, -.75, -.15, -.8, 0, -.6); ctx.bezierCurveTo(.15, -.8, .55, -.75, .5, -.35);
  ctx.bezierCurveTo(.48, 0, .38, .2, .32, .55); ctx.quadraticCurveTo(.25, .75, .14, .5); ctx.quadraticCurveTo(.05, .15, 0, .15);
  ctx.quadraticCurveTo(-.05, .15, -.14, .5); ctx.quadraticCurveTo(-.25, .75, -.32, .55); ctx.bezierCurveTo(-.38, .2, -.48, 0, -.5, -.35); ctx.closePath();
  fillStroke(ctx, '#fffdf4', .07);
  ellipse(ctx, -.22, -.42, .09, .16, -.3); ctx.fillStyle = `rgba(255,255,255,${.9 * shine})`; ctx.fill();
  ctx.restore();
}
function drawHen(ctx, x, y, s, t, o = {}) {
  const flip = o.flip || 1, flap = o.flap || 0, peck = o.peck || 0, tilt = o.tilt || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ellipse(ctx, 0, .02, .55, .08); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  // legs
  for (const lx of [-.1, .1]) { line(ctx, lx, -.25, lx, 0, .05, '#e8a020'); line(ctx, lx, 0, lx + .1, .01, .04, '#e8a020'); line(ctx, lx, 0, lx - .07, .01, .04, '#e8a020'); }
  // tail
  ctx.beginPath(); ctx.moveTo(-.35, -.5); ctx.quadraticCurveTo(-.7, -.95, -.55, -.45); ctx.quadraticCurveTo(-.75, -.75, -.45, -.3); ctx.closePath(); fillStroke(ctx, '#f3ece0', .05);
  // body
  ellipse(ctx, 0, -.45, .45, .3); fillStroke(ctx, '#fbf6ec', .055);
  // wing
  ctx.save(); ctx.translate(-.05, -.48); ctx.rotate(-flap * 1.1);
  ellipse(ctx, 0, 0, .25, .15, -.15); fillStroke(ctx, '#ece1cf', .045); ctx.restore();
  // head
  ctx.save(); ctx.translate(.32, -.75); ctx.rotate(tilt + peck * .9);
  ctx.beginPath(); ctx.moveTo(-.05, -.2); ctx.quadraticCurveTo(.0, -.34, .07, -.22); ctx.quadraticCurveTo(.12, -.34, .17, -.2); ctx.quadraticCurveTo(.12, -.12, 0, -.13); ctx.closePath(); fillStroke(ctx, '#e0392f', .04);
  circle(ctx, .05, 0, .18); fillStroke(ctx, '#fbf6ec', .05);
  path(ctx, [[.2, -.04], [.36, .02], [.2, .07]]); fillStroke(ctx, '#f2b52a', .035);
  ellipse(ctx, .2, .14, .045, .07); fillStroke(ctx, '#e0392f', .03);
  circle(ctx, .09, -.04, .035); ctx.fillStyle = INK; ctx.fill(); circle(ctx, .08, -.055, .012); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  ctx.restore();
}
function drawCoop(ctx, x, y, s, doorOpen = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -.5, -.8, 1, .8, .02); fillStroke(ctx, '#c9773f', .025);
  ctx.save(); rrect(ctx, -.5, -.8, 1, .8, .02); ctx.clip(); for (let i = 0; i < 6; i++) line(ctx, -.5, -.8 + i * .14, .5, -.8 + i * .14, .01, 'rgba(60,25,10,.35)'); ctx.restore();
  path(ctx, [[-.62, -.78], [0, -1.18], [.62, -.78]]); fillStroke(ctx, '#a23a2a', .03);
  rrect(ctx, -.17, -.5, .34, .5, [.17, .17, 0, 0]); fillStroke(ctx, '#3a2016', .02);
  ctx.save(); ctx.translate(.17, -.5); ctx.scale(1 - doorOpen * .85, 1); rrect(ctx, -.34, 0, .34, .5, [.17, .17, 0, 0]); fillStroke(ctx, '#e3a35a', .02); ctx.restore();
  path(ctx, [[-.25, 0], [.25, 0], [.55, .22], [-.55, .22]]); fillStroke(ctx, '#d99052', .02);
  ctx.restore();
}
function drawFlag(ctx, x, y, w, code, t = 0) {
  const h = w * .66; const wave = i => Math.sin(t * 6 + i) * w * .03;
  ctx.save(); ctx.translate(x, y);
  const body = () => { ctx.beginPath(); ctx.moveTo(0, wave(0)); ctx.quadraticCurveTo(w / 2, wave(1) - w * .05, w, wave(2)); ctx.lineTo(w, h + wave(2)); ctx.quadraticCurveTo(w / 2, h + wave(1) - w * .05, 0, h + wave(0)); ctx.closePath(); };
  ctx.save(); body(); ctx.clip();
  const V = cs => cs.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * w / cs.length, -w, w / cs.length + 1, h + 2 * w); });
  const Hz = (cs, r) => { let yy = -w * .1; cs.forEach((c, i) => { ctx.fillStyle = c; const hh = h * r[i] + (i === 0 ? w * .1 : 0) + (i === cs.length - 1 ? w * .2 : 0); ctx.fillRect(-2, yy, w + 4, hh + 1); yy += hh; }); };
  if (code === 'ML') V(['#14b53a', '#fcd116', '#ce1126']);
  else if (code === 'FR') V(['#2a4bb3', '#ffffff', '#e0392f']);
  else if (code === 'ES') Hz(['#c60b1e', '#ffc400', '#c60b1e'], [.25, .5, .25]);
  else if (code === 'US') { for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#c8202f'; ctx.fillRect(-2, -w * .1 + i * (h + w * .2) / 7, w + 4, (h + w * .2) / 7 + 1); } ctx.fillStyle = '#2b3f8f'; ctx.fillRect(-2, -w * .1, w * .45, h * .55); }
  else if (code === 'JP') { ctx.fillStyle = '#fff'; ctx.fillRect(-2, -w, w + 4, h + 2 * w); circle(ctx, w / 2, h / 2, h * .3); ctx.fillStyle = '#c8202f'; ctx.fill(); }
  else if (code === 'ZA') { ctx.fillStyle = '#e03c31'; ctx.fillRect(-2, -w, w + 4, h / 2 + w); ctx.fillStyle = '#001489'; ctx.fillRect(-2, h / 2, w + 4, h + w); ctx.fillStyle = '#fff'; path(ctx, [[0, -h * .05], [w * .45, h * .38], [w + 4, h * .38], [w + 4, h * .62], [w * .45, h * .62], [0, h * 1.05]]); ctx.fill(); ctx.fillStyle = '#007749'; path(ctx, [[0, h * .08], [w * .42, h * .44], [w + 4, h * .44], [w + 4, h * .56], [w * .42, h * .56], [0, h * .92]]); ctx.fill(); ctx.fillStyle = '#ffb81c'; path(ctx, [[0, h * .16], [w * .3, h * .5], [0, h * .84]]); ctx.fill(); ctx.fillStyle = '#000'; path(ctx, [[0, h * .24], [w * .24, h * .5], [0, h * .76]]); ctx.fill(); }
  else if (code === 'IQ' || code === 'EG' || code === 'SD') { Hz(['#ce1126', '#ffffff', '#000000'], [1 / 3, 1 / 3, 1 / 3]); if (code === 'SD') { ctx.fillStyle = '#007229'; path(ctx, [[0, -w * .1], [w * .38, h / 2], [0, h + w * .2]]); ctx.fill(); } if (code === 'EG') { circle(ctx, w / 2, h / 2, h * .11); ctx.fillStyle = '#c09300'; ctx.fill(); } if (code === 'IQ') { ctx.fillStyle = '#007a3d'; ctx.font = `700 ${h * .18}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✱ ✱', w / 2, h / 2); } }
  else if (code === 'JO') { Hz(['#000000', '#ffffff', '#007a3d'], [1 / 3, 1 / 3, 1 / 3]); ctx.fillStyle = '#ce1126'; path(ctx, [[0, -w * .1], [w * .45, h / 2], [0, h + w * .2]]); ctx.fill(); star5(ctx, w * .15, h / 2, h * .07, 0, '#fff'); }
  else if (code === 'MN') { V(['#c4272f', '#015197', '#c4272f']); circle(ctx, w / 6, h * .3, h * .07); ctx.fillStyle = '#f9cf02'; ctx.fill(); ctx.fillRect(w / 6 - h * .07, h * .42, h * .14, h * .35); }
  else if (code === 'FI') { ctx.fillStyle = '#ffffff'; ctx.fillRect(-2, -w, w + 4, h + 2 * w); ctx.fillStyle = '#002f6c'; ctx.fillRect(w * .28, -w, h * .26, h + 2 * w); ctx.fillRect(-2, h * .37, w + 4, h * .26); }
  else if (code === 'KR') { ctx.fillStyle = '#fff'; ctx.fillRect(-2, -w, w + 4, h + 2 * w); ctx.beginPath(); ctx.arc(w / 2, h / 2, h * .25, Math.PI, 0); ctx.fillStyle = '#cd2e3a'; ctx.fill(); ctx.beginPath(); ctx.arc(w / 2, h / 2, h * .25, 0, Math.PI); ctx.fillStyle = '#0047a0'; ctx.fill(); }
  ctx.restore();
  body(); fillStroke(ctx, null, w * .035);
  line(ctx, 0, -w * .05, 0, h * 1.9, w * .045, '#5a3a24');
  ctx.restore();
}
function badge(ctx, code, name, x, y, k, t) {
  if (k <= 0) return; const sc = backOut(clamp(k));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = '700 64px Poppins'; const tw = ctx.measureText(name).width;
  const bw = tw + 190; rrect(ctx, -bw / 2, -62, bw, 124, 62); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6; fillStroke(ctx, '#fff', 8); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(ctx, -bw / 2 + 22, -40, 110, 80, 14); ctx.clip(); drawFlag(ctx, -bw / 2 + 22, -36, 110, code, 0); ctx.restore(); rrect(ctx, -bw / 2 + 22, -40, 110, 80, 14); fillStroke(ctx, null, 5);
  text(ctx, name, -bw / 2 + 150 + tw / 2, 4, 64, INK, INK, 0, 'Poppins', 700);
  ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name, x0: x - bw / 2 * sc, x1: x + bw / 2 * sc, y0: y - 62 * sc, y1: y + 62 * sc, k });
}
function tag(ctx, str, x, y, k, col = '#ffd23a', size = 70) {
  if (k <= 0) return; const sc = backOut(clamp(k));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(-.04);
  ctx.font = `700 ${size}px Poppins`; const tw = ctx.measureText(str).width;
  rrect(ctx, -tw / 2 - 40, -size * .85, tw + 80, size * 1.7, 22); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; fillStroke(ctx, col, 9); ctx.shadowColor = 'transparent';
  text(ctx, str, 0, 4, size, INK, INK, 0, 'Poppins', 700); ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name: str, x0: x - (tw / 2 + 40) * sc, x1: x + (tw / 2 + 40) * sc, y0: y - size * .85 * sc, y1: y + size * .85 * sc, k });
}
function drawBill(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -.5, -.24, 1, .48, .05); fillStroke(ctx, '#8fd08a', .03);
  rrect(ctx, -.43, -.17, .86, .34, .04); fillStroke(ctx, null, .015, '#2f7a3a');
  circle(ctx, 0, 0, .13); fillStroke(ctx, '#bfe6b8', .015, '#2f7a3a');
  ctx.restore(); text(ctx, '$5', x + Math.cos(rot) * 0, y + 2, s * .18, '#1f5a2a', '#fff', 0, 'Poppins', 700);
}
function drawCoin(ctx, x, y, r, spin = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(.6 + .4 * Math.abs(Math.cos(spin)), 1);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#f2b52a', r * .14); circle(ctx, 0, 0, r * .68); fillStroke(ctx, '#ffd65a', r * .07, '#b07a10');
  ctx.restore();
}
function drawMouse(ctx, x, y, s, t, o = {}) {
  const flip = o.flip || 1, run = o.run || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ellipse(ctx, 0, .02, .5, .07); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  // tail
  ctx.beginPath(); ctx.moveTo(-.4, -.2); ctx.bezierCurveTo(-.8, -.1 + Math.sin(t * 8) * .1, -.85, -.5, -1.05, -.45 + Math.sin(t * 8 + 1) * .08); ctx.lineWidth = .05; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-.4, -.2); ctx.bezierCurveTo(-.8, -.1 + Math.sin(t * 8) * .1, -.85, -.5, -1.05, -.45 + Math.sin(t * 8 + 1) * .08); ctx.lineWidth = .025; ctx.strokeStyle = '#f2a0a8'; ctx.stroke();
  // feet
  for (const fx of [-.2, .2]) { const ph = Math.sin(t * 22 + fx * 10) * run * .08; ellipse(ctx, fx + ph, -.02, .09, .04); fillStroke(ctx, '#f2a0a8', .025); }
  // body
  ctx.beginPath(); ctx.ellipse(0, -.25, .45, .27, -.08, 0, TAU); fillStroke(ctx, '#a9a6b4', .045);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -.25, .45, .27, -.08, 0, TAU); ctx.clip(); ellipse(ctx, .05, -.1, .35, .12); ctx.fillStyle = '#d7d3df'; ctx.fill(); ctx.restore();
  // head
  const hx = .45, hy = -.42 + Math.sin(t * 22) * run * .02;
  circle(ctx, hx - .12, hy - .2, .15); fillStroke(ctx, '#a9a6b4', .04); circle(ctx, hx - .12, hy - .2, .09); ctx.fillStyle = '#f2a0a8'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - .2, hy - .08); ctx.quadraticCurveTo(hx + .05, hy - .2, hx + .28, hy + .04); ctx.quadraticCurveTo(hx + .05, hy + .14, hx - .2, hy + .1); ctx.closePath(); fillStroke(ctx, '#a9a6b4', .04);
  circle(ctx, hx + .28, hy + .04, .04); ctx.fillStyle = '#e0607a'; ctx.fill();
  circle(ctx, hx + .02, hy - .03, .04); ctx.fillStyle = INK; ctx.fill(); circle(ctx, hx + .01, hy - .045, .013); ctx.fillStyle = '#fff'; ctx.fill();
  for (const wy of [-.02, .04]) line(ctx, hx + .22, hy + .04, hx + .42, hy + wy * 2, .012);
  if (o.tooth) drawTooth(ctx, hx + .1, hy - .45, .2, .2);
  if (o.coin) drawCoin(ctx, hx + .12, hy - .4, .13, t * 3);
  ctx.restore();
}
function drawBedroom(ctx, cam, t, o = {}) {
  const wall = o.wall || ['#2d3a78', '#46559c'];
  applyCam(ctx, cam, .6); const g = ctx.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, wall[0]); g.addColorStop(1, wall[1]); ctx.fillStyle = g; ctx.fillRect(-1200, -1200, 3480, 3000);
  // window with moon
  rrect(ctx, 600, 260, 360, 420, 20); fillStroke(ctx, '#0f1640', 14, '#e8d9b6');
  ctx.save(); rrect(ctx, 600, 260, 360, 420, 20); ctx.clip(); circle(ctx, 830, 380, 60); ctx.fillStyle = '#fff6c4'; ctx.fill();
  for (let i = 0; i < 9; i++) { const R = rng(i + 3); star5(ctx, 620 + R() * 320, 290 + R() * 360, (8 + R() * 6) * (.6 + .5 * Math.abs(Math.sin(t * 2.5 + i * 1.7))), t * .3 + i, '#fff6c4'); } ctx.restore();
  line(ctx, 780, 260, 780, 680, 12, '#e8d9b6'); line(ctx, 600, 470, 960, 470, 12, '#e8d9b6');
  applyCam(ctx, cam, 1);
  ctx.fillStyle = o.floor || '#8a5a3a'; ctx.fillRect(-1200, 1350, 3480, 1500);
  for (let i = 0; i < 9; i++) line(ctx, -1200, 1420 + i * 110, 2280, 1420 + i * 110, 5, 'rgba(50,25,10,.25)');
  ellipse(ctx, 520, 1640, 430, 95); fillStroke(ctx, o.rug || '#e0b04a', 8); ellipse(ctx, 520, 1640, 330, 65); fillStroke(ctx, null, 5, 'rgba(120,60,20,.5)');

  // bed
  rrect(ctx, -60, 980, 900, 420, 30); fillStroke(ctx, '#7a4a2c', 10);
  rrect(ctx, -40, 1040, 860, 200, 40); fillStroke(ctx, '#f6f1e8', 9);
  if (o.under) o.under();
  const br = Math.sin(t * 1.3) * 12; const bl = () => { ctx.beginPath(); ctx.moveTo(300, 1060); ctx.quadraticCurveTo(320, 990 - br, 420, 985 - br); ctx.quadraticCurveTo(560, 975 - br * 1.4, 640, 1010 - br * .6); ctx.quadraticCurveTo(760, 1040, 860, 1030); ctx.lineTo(875, 1330); ctx.quadraticCurveTo(580, 1360, 290, 1330); ctx.closePath(); };
  bl(); fillStroke(ctx, o.blanket || '#e0392f', 9);
  ctx.save(); bl(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 7; i++) ctx.fillRect(300 + i * 90, 900, 40, 500);
  ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(280, 1230, 620, 140); ctx.restore();
  ctx.beginPath(); ctx.moveTo(298, 1065); ctx.quadraticCurveTo(310, 1010, 360, 995); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke();
}
function drawPillow(ctx, x, y, s, lift = 0) {
  ctx.save(); ctx.translate(x, y - lift * 60); ctx.rotate(-lift * .12); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.5, -.12); ctx.quadraticCurveTo(0, -.22, .5, -.12); ctx.quadraticCurveTo(.56, 0, .5, .12); ctx.quadraticCurveTo(0, .2, -.5, .12); ctx.quadraticCurveTo(-.56, 0, -.5, -.12); ctx.closePath();
  fillStroke(ctx, '#ffffff', .02); ctx.restore();
}
function drawGlobe(ctx, x, y, r, rot) {
  ctx.save(); circle(ctx, x, y, r); ctx.fillStyle = '#3e9ee8'; ctx.fill(); circle(ctx, x, y, r); ctx.clip();
  const blobs = [[0, -.3, .35, .22], [.9, .1, .3, .4], [1.7, -.15, .4, .3], [2.6, .35, .25, .2], [3.4, -.05, .35, .35], [4.3, .3, .3, .2], [5.2, -.35, .3, .2]];
  blobs.forEach(([lon, lat, w, h], bi) => { const a = lon + rot; const px = Math.sin(a); if (Math.cos(a) < -.1) return; const cx = x + px * r * .9, cy = y + lat * r, sx = w * r * Math.max(.2, Math.cos(a)), sy = h * r; const R = rng(bi * 7 + 3);
    const n = 14, pts = []; for (let i = 0; i < n; i++) { const an = i / n * TAU, k = .65 + R() * .5; pts.push([cx + Math.cos(an) * sx * k, cy + Math.sin(an) * sy * k]); }
    ctx.beginPath(); ctx.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } ctx.closePath(); fillStroke(ctx, bi % 3 === 2 ? '#c9b46a' : '#57b85a', r * .02); });
  ctx.restore(); circle(ctx, x, y, r); fillStroke(ctx, null, r * .03);
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); circle(ctx, x + r * .35, y + r * .3, r * 1.0); ctx.fillStyle = 'rgba(10,20,60,.18)'; ctx.fill(); ctx.restore();
}
function drawYard(ctx, cam, t) {
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#cdeefc', -300, 1100);
  applyCam(ctx, cam, .12); drawSun(ctx, 860, 260, 70, t, .8);
  applyCam(ctx, cam, .2); drawCloud(ctx, 200 + t * 8, 330, 110, 1); drawCloud(ctx, 900 + t * 5, 520, 80, 2);
  applyCam(ctx, cam, .45); ctx.fillStyle = '#7cc46a'; ctx.beginPath(); ctx.moveTo(-1200, 1080); ctx.quadraticCurveTo(540, 960, 2280, 1080); ctx.lineTo(2280, 3000); ctx.lineTo(-1200, 3000); ctx.closePath(); ctx.fill();
  applyCam(ctx, cam, 1); ctx.fillStyle = '#d9b36a'; ctx.fillRect(-1200, 1300, 3480, 1800);
  ctx.beginPath(); ctx.moveTo(-1200, 1300); ctx.lineTo(2280, 1300); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(60,40,20,.3)'; ctx.stroke();
  // fence
  for (let i = -6; i < 16; i++) { rrect(ctx, i * 110, 1110, 34, 190, 8); fillStroke(ctx, '#f6f1e8', 6); } rrect(ctx, -700, 1160, 2400, 26, 6); fillStroke(ctx, '#f6f1e8', 6);
}
function qmark(ctx, x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(backOut(clamp(k)) * s, backOut(clamp(k)) * s); text(ctx, '?', 0, 0, 160, '#ffd23a', INK, 14, 'Poppins', 700); ctx.restore(); }
