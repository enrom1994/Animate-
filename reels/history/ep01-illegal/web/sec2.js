// Section 3: pinball (lines 28-40). Section 3b: Greece's game ban (lines 41-47).

// ---------- sets and props for this section ----------
// a pinball table seen from the side: legs, a sloped playfield under glass, the backbox with lights
function pinTable(ctx, t, x, y, k = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k * .65, k * .65);   // .65: playfield at a grown-up's hips, backbox just above the head
  line(ctx, -170, 0, -160, -250, 14); line(ctx, 190, 0, 180, -290, 14);
  path(ctx, [[-200, -250], [210, -300], [210, -350], [-200, -300]], true); fillStroke(ctx, '#c23b3b', 6);
  if (!o.broken) {
    path(ctx, [[-196, -304], [206, -352], [206, -372], [-196, -322]], true); ctx.fillStyle = 'rgba(190,230,255,.55)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 4; i++) { const on = Math.sin(t * 11 + i * 2.1 + (o.seed || 0)) > 0; circle(ctx, -120 + i * 90, -316 - i * 11, 11); fillStroke(ctx, on ? '#ffe066' : '#7a6a3a', 4); }
  }
  path(ctx, [[150, -340], [250, -350], [250, -620], [150, -600]], true); fillStroke(ctx, '#2b3d8f', 6);
  for (let i = 0; i < 4; i++) { const on = !o.dark && Math.sin(t * 9 + i * 1.7 + (o.seed || 0)) > 0; circle(ctx, 200, -560 + i * 50, 13); fillStroke(ctx, on ? '#ffe066' : '#5a5030', 4); }
  ctx.restore();
}
// the playfield from above: bumpers, flippers, a lane at the top; ball and arrow are drawn by the shots
const PF = { x: 960, y: 560, w: 640, h: 900 };
function playfield(ctx, t, o = {}) {
  const { x, y, w, h } = PF;
  ctx.fillStyle = '#1b1030'; ctx.fillRect(-400, -400, 2800, 1900);
  rrect(ctx, x - w / 2 - 40, y - h / 2 - 40, w + 80, h + 80, 40); fillStroke(ctx, '#c23b3b', 8);
  rrect(ctx, x - w / 2, y - h / 2, w, h, 30); fillStroke(ctx, '#2b3d8f', 6);
  // three bumpers
  [[-150, -150], [150, -150], [0, -10]].forEach(([dx, dy], i) => { const lit = o.lit && Math.sin(t * 14 + i) > -.2; circle(ctx, x + dx, y + dy, 62); fillStroke(ctx, lit ? '#ffe066' : '#e8413a', 7); circle(ctx, x + dx, y + dy, 28); fillStroke(ctx, '#fff', 5); });
  // the top lanes; the middle one is the target
  for (let i = -1; i <= 1; i++) { rrect(ctx, x + i * 150 - 34, y - h / 2 + 30, 68, 130, 20); fillStroke(ctx, i === 0 && o.hitLane ? '#ffe066' : '#16224f', 5); }
  // flippers
  const fa = o.flip || 0;
  ctx.save(); ctx.translate(x - 150, y + h / 2 - 120); ctx.rotate(.45 - fa * .9); rrect(ctx, 0, -18, 150, 36, 18); fillStroke(ctx, '#fff', 6); ctx.restore();
  ctx.save(); ctx.translate(x + 150, y + h / 2 - 120); ctx.rotate(Math.PI - .45); rrect(ctx, 0, -18, 150, 36, 18); fillStroke(ctx, '#fff', 6); ctx.restore();
}
function pinBall(ctx, x, y) { circle(ctx, x, y, 26); fillStroke(ctx, '#d8dde2', 6); circle(ctx, x - 8, y - 8, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
// the called shot: from the left flipper's tip, up between the bumpers, into the middle lane
const SHOT_PATH = [[PF.x - 30, PF.y + 320], [PF.x - 10, PF.y + 120], [PF.x + 70, PF.y - 80], [PF.x, PF.y - 260], [PF.x, PF.y - 360]];
function along(pts, k) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let r = k * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i]) { const u = r / L[i]; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; } r -= L[i]; }
  return pts[pts.length - 1];
}
function dashedPath(ctx, pts, k, col = '#ffe066') {
  ctx.save(); ctx.setLineDash([26, 18]); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath();
  const n = 40; for (let i = 0; i <= n * k; i++) { const p = along(pts, i / n); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.restore();
  if (k >= 1) { const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(ang); path(ctx, [[10, 0], [-34, -26], [-34, 26]], true); fillStroke(ctx, col, 5); ctx.restore(); }
}
function coin(ctx, x, y, r, label, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(.15, Math.abs(Math.cos(rot))), 1); circle(ctx, 0, 0, r); fillStroke(ctx, '#c8ccd2', 6); circle(ctx, 0, 0, r * .72); ctx.lineWidth = 3; ctx.strokeStyle = '#8a8e96'; ctx.stroke(); ctx.restore(); text(ctx, label, x, y + r * .3, r * .8, '#555a62', INK, 0); }
// the arcade door with its glass and frame
function arcadeDoor(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 1080, [[0, '#2a1838'], [1, '#4a2a48']]); ctx.fillRect(-400, -400, 2800, 1900);
  for (let x = -400; x < 2400; x += 60) { ctx.fillStyle = (x / 60) % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.05)'; ctx.fillRect(x, -400, 60, 1900); }
  rrect(ctx, 620, 120, 680, 900, 10); fillStroke(ctx, '#6b4024', 10);
  rrect(ctx, 680, 180, 560, 520, 8); fillStroke(ctx, '#ffd88a', 6);
  glow(ctx, 960, 440, 420, '255,200,90', .35 + .08 * Math.sin(t * 9));
  // the lit machines seen through the glass
  ctx.save(); ctx.beginPath(); ctx.rect(680, 180, 560, 520); ctx.clip(); for (let i = 0; i < 3; i++) pinballMachine(ctx, t, 760 + i * 200, 720, .55, i); ctx.restore();
  circle(ctx, 1250, 760, 18); fillStroke(ctx, '#d8b04a', 5);
  ctx.fillStyle = '#2a1a1a'; ctx.fillRect(-400, 1020, 2800, 200);
}
// the river at night: skyline, a bridge, the water line at RIVER_Y
const RIVER_Y = 700;
function setRiver(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, RIVER_Y, [[0, '#0d1230'], [1, '#2c3360']]); ctx.fillRect(-400, -400, 2800, RIVER_Y + 400);
  const R = rng(7); for (let i = 0; i < 60; i++) { circle(ctx, R() * 1920, R() * 300, 2 + R() * 2); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); }
  for (let i = 0; i < 16; i++) { const w = 70 + R() * 90, h = 120 + R() * 280, x = -100 + i * 140; ctx.fillStyle = '#151a3a'; ctx.fillRect(x, RIVER_Y - h, w, h); for (let j = 0; j < 8; j++) { if (R() > .55) { ctx.fillStyle = '#ffd88a'; ctx.fillRect(x + 10 + (j % 2) * (w / 2), RIVER_Y - h + 20 + Math.floor(j / 2) * 40, 14, 18); } } }
  // bridge
  ctx.lineWidth = 10; ctx.strokeStyle = '#3a3a58'; ctx.beginPath(); ctx.moveTo(-200, RIVER_Y - 160); ctx.quadraticCurveTo(960, RIVER_Y - 360, 2200, RIVER_Y - 160); ctx.stroke();
  ctx.fillStyle = '#2a2a48'; ctx.fillRect(-200, RIVER_Y - 170, 2400, 22);
  ctx.fillStyle = grad(ctx, 0, RIVER_Y, 0, 1080, [[0, '#1a2a50'], [1, '#0a1228']]); ctx.fillRect(-400, RIVER_Y, 2800, 800);
  for (let i = 0; i < 14; i++) { const y = RIVER_Y + 30 + i * 28, x = ((i * 233 + t * 40) % 2200) - 200; line(ctx, x, y, x + 120 + (i % 3) * 40, y, 4, 'rgba(255,216,138,.35)'); }
  // the pier the pieces are thrown from
  ctx.fillStyle = '#4a3424'; ctx.fillRect(-200, RIVER_Y - 30, 560, 60); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-200, RIVER_Y - 30, 560, 60);
  for (let x = -160; x < 360; x += 110) { ctx.fillStyle = '#3a2818'; ctx.fillRect(x, RIVER_Y + 30, 26, 300); }
}
// the 1976 courtroom: panelled walls, a raised bench; committee members are dark silhouettes seen from behind
function setCourtroom(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, [[0, '#5a3a26'], [1, '#7a5034']]); ctx.fillRect(-400, -400, 2800, FLOOR + 400);
  for (let x = -400; x < 2400; x += 240) { rrect(ctx, x + 20, 140, 200, 420, 10); ctx.lineWidth = 6; ctx.strokeStyle = '#4a2c1a'; ctx.stroke(); }
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,240,200,.08)'; ctx.fillRect(300 + i * 560, 60, 260, 60); }
  rrect(ctx, 380, FLOOR - 330, 1160, 330, 12); fillStroke(ctx, '#6b3e22', 8);
  for (let x = 420; x < 1520; x += 140) { rrect(ctx, x, FLOOR - 290, 110, 250, 8); ctx.lineWidth = 5; ctx.strokeStyle = '#4a2c1a'; ctx.stroke(); }
  ctx.fillStyle = '#4a2a1a'; ctx.fillRect(-400, FLOOR, 2800, 400);
}
// committee silhouettes (backs of heads and shoulders) along the front edge; hands can rise for the vote
function committee(ctx, t, vote = 0, watch = null) {   // watch: the x their heads turn towards
  for (let i = 0; i < 5; i++) {
    const x = 220 + i * 370, y = 1080, rise = clamp(vote * 2.2 - i * .25);
    if (rise > 0) { const hy = y - 330 - 160 * easeOut(rise); line(ctx, x + 70, y - 250, x + 90, hy, 30, '#1a1414'); circle(ctx, x + 90, hy, 28); ctx.fillStyle = '#1a1414'; ctx.fill(); }
    ellipse(ctx, x, y - 60, 170, 170); ctx.fillStyle = '#1a1414'; ctx.fill();
    const lean = (watch == null ? 0 : clamp((watch - x) / 600, -1, 1) * 34) + Math.sin(t * 1.7 + i * 2.3) * 9, nod = Math.max(0, Math.sin(t * 2.6 + i * 1.9)) * 12;
    circle(ctx, x + lean, y - 260 + nod, 92); ctx.fillStyle = '#1a1414'; ctx.fill();
  }
}
// a 2002 internet café: a row of desks and CRT monitors; screens can be off (dark) one by one
function crt(ctx, t, x, y, on = 1, seed = 0, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, -110, -200, 220, 190, 16); fillStroke(ctx, '#d8d2c0', 6);
  rrect(ctx, -90, -182, 180, 140, 10); fillStroke(ctx, on ? '#2a6ab8' : '#101418', 5);
  if (on) { glow(ctx, 0, -112, 140, '120,180,255', .25); for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-70, -164 + i * 36 + ((t * 40 + seed * 13) % 36), 140, 6); } }
  rrect(ctx, -30, -10, 60, 26, 6); fillStroke(ctx, '#bfb8a6', 5);
  ctx.restore();
}
function setCafe(ctx, t, offN = 0, police = 0) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, [[0, '#24303a'], [1, '#3a4a54']]); ctx.fillRect(-400, -400, 2800, FLOOR + 400);
  // the street window at the back, with the police light when it comes
  rrect(ctx, 1240, 120, 560, 420, 10); fillStroke(ctx, '#18222a', 8);
  if (police) { const blink = Math.sin(t * 16) > 0; glow(ctx, 1520, 330, 520, blink ? '60,120,255' : '255,60,60', .55 * police); ctx.fillStyle = blink ? 'rgba(60,120,255,.25)' : 'rgba(255,60,60,.18)'; ctx.fillRect(-400, -400, 2800, 1900); }
  line(ctx, 1520, 120, 1520, 540, 6); line(ctx, 1240, 330, 1800, 330, 6);
  // desks and monitors
  ctx.fillStyle = '#6b4a30'; ctx.fillRect(-200, FLOOR - 180, 2400, 34); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-200, FLOOR - 180, 2400, 34);
  for (let i = 0; i < 7; i++) crt(ctx, t, 80 + i * 300, FLOOR - 180, i >= 7 - offN ? 0 : 1, i, .9);
  ctx.fillStyle = '#2a3238'; ctx.fillRect(-400, FLOOR, 2800, 400);
}
// a plain courthouse with columns and steps (no seals or flags)
function setCourthouse(ctx, t) {
  vigSky(ctx, '#7ab0d8', '#d8ecf4');
  ctx.fillStyle = '#efe6d2'; path(ctx, [[360, 300], [960, 120], [1560, 300]], true); fillStroke(ctx, '#efe6d2', 8);
  rrect(ctx, 380, 300, 1160, 60, 6); fillStroke(ctx, '#e4d8c0', 6);
  for (let i = 0; i < 7; i++) { rrect(ctx, 430 + i * 165, 360, 70, 400, 6); fillStroke(ctx, '#f6efe0', 6); }
  for (let i = 0; i < 4; i++) { rrect(ctx, 300 - i * 40, 760 + i * 36, 1320 + i * 80, 36, 4); fillStroke(ctx, '#ddd2bc', 5); }
  ctx.fillStyle = '#b8ad98'; ctx.fillRect(-400, 904, 2800, 400);
}
// a crowd of small simple people (not actors), n of them, filling in from the middle out
function miniCrowd(ctx, t, n, y0 = 960) {
  const R = rng(33), cols = ['#e86fa3', '#3d7be8', '#f07a1e', '#7a4fc9', '#2f9a4a', '#e8413a', '#1fa3a0'];
  const spots = []; for (let i = 0; i < 160; i++) spots.push([200 + R() * 1520, y0 + R() * 120, cols[i % 7], R() * 6]);
  spots.sort((a, b) => Math.abs(a[0] - 960) - Math.abs(b[0] - 960));
  const show = spots.slice(0, n).sort((a, b) => a[1] - b[1]);
  for (const [x, y, c, ph] of show) { const b = Math.abs(Math.sin(t * 5 + ph)) * 8; line(ctx, x, y - 20 - b, x, y - 90 - b, 26, c); circle(ctx, x, y - 120 - b, 30); fillStroke(ctx, '#fffdf2', 5); line(ctx, x - 20, y - 70 - b, x - 34, y - 150 - b, 8); }
}
function gavel(ctx, x, y, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  line(ctx, 0, 0, 0, -260, 22, '#8a5a32'); line(ctx, 0, 0, 0, -260, 10, '#a8703e');
  rrect(ctx, -90, -320, 180, 80, 20); fillStroke(ctx, '#6b3e22', 6);
  ctx.restore();
}

// ---------- the cast for this section ----------
const bixP = bix({ x: 800, flip: 1, autoTurn: false, turn: .5 });
const tFlip = [L0(28) + .1, L0(28) + .5, L0(28) + .8, L0(28) + 1.2];
bixP.pose(0, 'push', { hands: { L: [.88, .3], R: [.98, .27] } }).face(0, 'grin');
tFlip.forEach((tf, i) => bixP.pose(tf, 'push', { hands: { L: [.85, i % 2 ? .45 : .3], R: [.95, i % 2 ? .25 : .4] }, blend: .08 }));
const tHammer = L0(31) + .9;
bixP.pose(cut(31), 'push', { hands: { L: [.85, .35], R: [.95, .3] } }).face(cut(31), 'happy')
  .pose(tHammer - .25, 'scared', { blend: .12 }).face(tHammer - .25, 'shock').emote(tHammer - .2, '!', 1);

// ================= 3. Pinball (lines 28-40) =================
// 30. Bix plays; the camera rocks with each bumper hit
const c30 = camera([[cut(28), { x: 900, y: 600, z: 1.3 }], [cut(29), { x: 960, y: 590, z: 1.42 }]]);
tFlip.forEach(tf => c30.hit(tf, 8));
shot(cut(28), cut(29), (ctx, lt, t) => { c30.apply(ctx, t); setArcade(ctx, t); pinTable(ctx, t, 1060, FLOOR, 1, { seed: 1 }); bixP.draw(ctx, t); },
  { tr: 'whip', dir: 'left', meta: { change: true } });
tFlip.forEach((tf, i) => cue(tf, i % 2 ? 'ding' : 'click', .35));
// 31. a city ban notice is slapped on the arcade door
const tNotice = L0(29) + 1.4;
const c31 = camera([[cut(29), { x: 960, y: 520, z: 1.05 }], [cut(30), { x: 960, y: 470, z: 1.3 }, 'inout']]).hit(tNotice, 14);
shot(cut(29), cut(30), (ctx, lt, t) => {
  c31.apply(ctx, t); arcadeDoor(ctx, t);
  lawPage(ctx, t, tNotice, 960, 440, 'NEW YORK CITY', 'EARLY 1940s', 330, .05);
  if (t > tNotice + .6) stamp(ctx, t, tNotice + .6, 'BANNED', 960, 470, '#e8413a', 90);
}, { meta: { change: true } });
cue(tNotice, 'thud', .7); cue(tNotice + .6, 'thud', .6);
// 32. a school kid (a generic figure) feeds nickels and dimes into a machine's coin door, one after another,
// then turns out his empty pockets as the line ends
// a pinball machine seen from the front, at the scale of pinTable: legs, the cabinet with its coin door, the
// playfield glass sloping back to the lit backbox
function pinFront(ctx, t, x, y = FLOOR) {
  line(ctx, x - 62, y, x - 58, y - 100, 12); line(ctx, x + 62, y, x + 58, y - 100, 12);
  path(ctx, [[x - 66, y - 95], [x + 66, y - 95], [x + 66, y - 178], [x - 66, y - 178]], true); fillStroke(ctx, '#c23b3b', 6);
  path(ctx, [[x - 66, y - 178], [x + 66, y - 178], [x + 58, y - 236], [x - 58, y - 236]], true); ctx.fillStyle = 'rgba(190,230,255,.6)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 3; i++) { const on = Math.sin(t * 11 + i * 2.1) > 0; circle(ctx, x - 30 + i * 30, y - 205, 7); fillStroke(ctx, on ? '#ffe066' : '#7a6a3a', 3); }
  path(ctx, [[x - 62, y - 236], [x + 62, y - 236], [x + 62, y - 400], [x - 62, y - 400]], true); fillStroke(ctx, '#2b3d8f', 6);
  for (let i = 0; i < 4; i++) { const on = Math.sin(t * 9 + i * 1.7) > 0; circle(ctx, x - 39 + i * 26, y - 330, 8); fillStroke(ctx, on ? '#ffe066' : '#5a5030', 3); }
  text(ctx, 'PIN', x, y - 280, 34, '#ffe066', INK, 5);
  // the coin door: two slots, 5 and 10 cents
  rrect(ctx, x - 40, y - 168, 80, 62, 6); fillStroke(ctx, '#d8d2c0', 4);
  for (const dx of [-17, 17]) { rrect(ctx, x + dx - 4, y - 160, 8, 26, 3); ctx.fillStyle = '#1a1a1a'; ctx.fill(); }
  text(ctx, '5¢', x - 17, y - 118, 13, '#7a1f1f', INK, 0); text(ctx, '10¢', x + 17, y - 118, 13, '#7a1f1f', INK, 0);
}
const PM = 1060, SLOT = [[PM - 17, FLOOR - 152], [PM + 17, FLOOR - 152]];
const coinT = [0, .8, 1.6, 2.4, 3.1].map(d => L0(30) + 1.0 + d);
const tPockets = coinT[4] + .7;
const kid32 = kid({ x: 960, flip: 1, autoTurn: false, turn: .45, cols: ['#3d7be8', '#3d7be8'], hat: 'cap', hatCol: '#e8413a' });
// the hand goes to the right slot for each coin, then dips back to the pocket for the next
const slotHand = t => { const i = coinT.findIndex(x => t < x + .35); const k = i < 0 ? 4 : i, t0 = coinT[k], [sx, sy] = SLOT[k % 2];
  const u = clamp((t - (t0 - .4)) / .4), back = clamp((t - t0) / .3); return [lerp(985, sx - 6, easeOut(u) * (1 - back * .9)), lerp(FLOOR - 112, sy + 4, easeOut(u) * (1 - back * .9))]; };
kid32.pose(0, 'stand').face(0, 'happy')
  .grip(cut(30), tPockets - .15, 'R', slotHand, .15)
  .prop(cut(30), tPockets - .15, (ctx, h, fl, t) => { const k = coinT.findIndex(x => t < x); if (k < 0) return; const near = t > coinT[k] - .45; if (!near) return;
    ctx.save(); ctx.translate(h.R[0] + 6, h.R[1] - 4); ctx.scale(.35, 1); circle(ctx, 0, 0, k % 2 ? 9 : 11); fillStroke(ctx, '#c8ccd2', 3); ctx.restore(); })
  .pose(tPockets, 'shrug', { hands: { L: [-.25, .35], R: [.25, .35] }, blend: .2 }).face(tPockets, 'sad').emote(tPockets + .15, 'sweat', 1.3);
const c32 = camera([[cut(30), { x: 1000, y: FLOOR - 200, z: 2.3 }], [cut(31), { x: 1010, y: FLOOR - 190, z: 2.6 }]]);
shot(cut(30), cut(31), (ctx, lt, t) => {
  c32.apply(ctx, t); setArcade(ctx, t); pinFront(ctx, t, PM);
  kid32.draw(ctx, t);
  // empty pockets: two white flaps turned out at the hips
  if (t > tPockets) { const k = easeOut(clamp((t - tPockets) / .25)); for (const dx of [-26, 26]) { ctx.save(); ctx.translate(960 + dx, FLOOR - 118); ctx.scale(1, k); path(ctx, [[-14, 0], [14, 0], [9, 26], [-9, 26]], true); fillStroke(ctx, '#fffdf2', 4); ctx.restore(); } }
  coinT.forEach((t0, i) => { if (t > t0 && t < t0 + .25) { const [sx, sy] = SLOT[i % 2]; for (let a = 0; a < 5; a++) line(ctx, sx + Math.cos(a * 1.3) * 12, sy - 14 + Math.sin(a * 1.3) * 12, sx + Math.cos(a * 1.3) * 24, sy - 14 + Math.sin(a * 1.3) * 24, 3, '#ffe066'); } });
  if (t > coinT[2] - .2) tag(ctx, 1225, FLOOR - 330, 'NICKELS & DIMES', 22);
  if (t > L1(30) - .1) { ctx.fillStyle = 'rgba(30,20,40,.25)'; ctx.fillRect(-400, -400, 2800, 1900); }
}, { meta: { stake: true, change: true } });
coinT.forEach(t0 => cue(t0 + .45, 'tick', .5));
// 33. a police officer (a generic figure; the mayor is never drawn) swings a sledgehammer down onto the glass; Bix ducks
const c33 = camera([[cut(31), { x: 1080, y: 600, z: 1.3 }], [tHammer + .15, { x: 1120, y: 610, z: 1.45 }]]).hit(tHammer + .15, 30);
const GLASS = [1130, FLOOR - 222], tGlass = L0(31) + 1.8;
const cop = actor({ name: 'cop', style: 'classic', s: 390, x: 1420, y: FLOOR, flip: -1, autoTurn: false, turn: .3, cols: ['#2b3d8f', '#2b3d8f'], pants: '#1f2a5a', hat: 'cap', hatCol: '#1f2a5a' });
// the swing: drawn back at chest height behind him, then swung across; the head of the hammer lands on the glass
const swingK = t => easeIn(clamp((t - (tHammer - .25)) / .4));
const copHands = t => { const k = swingK(t), up = [1600, FLOOR - 200], dn = [1275, FLOOR - 200];   // a sideways swing at chest height, below his head
  const p = [lerp(up[0], dn[0], k), lerp(up[1], dn[1], k)]; return [p, [p[0] - 34 * (1 - k) - 30 * k, p[1] + 30 * (1 - k) - 8 * k]]; };
cop.pose(0, 'stand').face(0, 'angry')
  .grip(cut(31), tGlass, 'R', t => copHands(t)[0], .2).grip(cut(31), tGlass, 'L', t => copHands(t)[1], .2)
  .prop(cut(31), tGlass, (ctx, h, fl, t) => {
    const aHit = Math.atan2(GLASS[1] - h.R[1], GLASS[0] - h.R[0]), k = swingK(t), a = lerp(-.6, aHit > 0 ? aHit - TAU : aHit, k);   // drawn back up and behind, then over the top onto the glass
    ctx.save(); ctx.translate(h.R[0], h.R[1]); ctx.rotate(a);
    line(ctx, -16, 0, 140, 0, 14, '#8a5a32'); ctx.save(); ctx.translate(150, 0); rrect(ctx, -20, -36, 40, 72, 8); fillStroke(ctx, '#5a5a5a', 6); ctx.restore();
    ctx.restore(); });
shot(cut(31), tGlass, (ctx, lt, t) => {
  c33.apply(ctx, t); setArcade(ctx, t); pinTable(ctx, t, 1060, FLOOR, 1, { seed: 1 }); bixP.draw(ctx, t); cop.draw(ctx, t);
  if (t > tHammer + .15) particles(ctx, t, Object.assign({}, FX.sparks, { t0: tHammer + .15, x: GLASS[0], y: GLASS[1], n: 18 }));
}, { meta: { change: true } });
cue(tHammer - .4, 'whoosh', .6); cue(tHammer + .15, 'clank', .8);
// 34. the glass breaks in slow motion (one of the film's few slow beats)
const c34 = camera([[tGlass, { x: 960, y: 540, z: 1.05 }], [cut(32), { x: 960, y: 540, z: 1.2 }]]);
shot(tGlass, cut(32), (ctx, lt, t) => {
  c34.apply(ctx, t); playfield(ctx, t * .15, { lit: 1 });
  const ts = (t - tGlass) * .22, R = rng(5);
  for (let i = 0; i < 34; i++) {
    const a = R() * Math.PI * 2, sp = 300 + R() * 700, x = 960 + Math.cos(a) * sp * ts, y = 520 + Math.sin(a) * sp * ts + 400 * ts * ts, r = 30 + R() * 60, rot = R() * 6 + ts * (R() - .5) * 8;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); path(ctx, [[-r, -r * .3], [r * .7, -r * .6], [r * .4, r * .7]], true); ctx.fillStyle = 'rgba(200,235,255,.55)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
  }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; line(ctx, 960, 520, 960 + Math.cos(a) * (220 + 200 * ts * 4), 520 + Math.sin(a) * (220 + 200 * ts * 4), 4, 'rgba(255,255,255,.6)'); }
}, { meta: { change: true } });
cue(tGlass, 'glass', .9); cue(tGlass + .05, 'boom', .35);
// 35. the night river: broken pieces fly off the pier and splash
const throws = [0, .9, 1.7, 2.6].map(d => L0(32) + .4 + d);
const c35 = camera([[cut(32), { x: 820, y: 520, z: 1.15 }], [cut(33), { x: 980, y: 540, z: 1.05 }]]);
shot(cut(32), cut(33), (ctx, lt, t) => {
  c35.apply(ctx, t); setRiver(ctx, t);
  throws.forEach((t0, i) => {
    const u = (t - t0) / 1.0, x0 = 300, x1 = 700 + i * 260;
    if (u > 0 && u < 1) { const x = lerp(x0, x1, u), y = RIVER_Y - 60 - 420 * Math.sin(Math.PI * u) + 60 * u; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 7 + i); if (i % 2) { rrect(ctx, -60, -90, 120, 180, 10); fillStroke(ctx, '#2b3d8f', 6); circle(ctx, 0, -30, 14); fillStroke(ctx, '#ffe066', 4); } else { path(ctx, [[-80, -30], [90, -50], [90, 10], [-80, 30]], true); fillStroke(ctx, '#c23b3b', 6); } ctx.restore(); }
    if (u >= 1) { particles(ctx, t, Object.assign({}, FX.splash, { t0: t0 + 1, x: x1, y: RIVER_Y + 20, n: 14 })); const r = (t - t0 - 1) * 160; if (r < 260) { ellipse(ctx, x1, RIVER_Y + 40, r, r * .22); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,255,255,${.6 - r / 450})`; ctx.stroke(); } }
  });
}, { meta: { change: true } });
throws.forEach(t0 => { cue(t0, 'whoosh', .35); cue(t0 + 1, 'splash', .6); });
// 36. the map: Chicago, Los Angeles and Philadelphia stamp BANNED
const CITY = [['CHICAGO', 1098, 610, .3], ['LOS ANGELES', 557, 746, 1.2], ['PHILADELPHIA', 1308, 621, 2.3, 118]];
const c36 = camera([[cut(33), { x: 960, y: 670, z: 1.4 }], [cut(34), { x: 965, y: 680, z: 1.52 }]]);
shot(cut(33), cut(34), (ctx, lt, t) => {
  c36.apply(ctx, t); mapNA(ctx, t, { labels: false });
  pin(ctx, 1324, 601); tag(ctx, 1430, 570, 'NEW YORK', 28);
  CITY.forEach(([name, x, y, d, dy = -70]) => { const t0 = L0(33) + d; if (t < t0) return; pin(ctx, x, y); tag(ctx, x + (dy > 0 ? 90 : 0), y + 50, name, 28); stamp(ctx, t, t0 + .2, 'BANNED', x + (dy > 0 ? 40 : 0), y + dy, '#e8413a', 44); });
}, { tr: 'zoom', meta: { kind: 'map', change: true } });
CITY.forEach(([, , , d]) => cue(L0(33) + d + .2, 'thud', .6));
// 37. a dusty machine under a sheet; the years run 1942 to 1976
// a dust sheet over the table: it rests on the backbox top and the playfield's front corner, falls in folds,
// and its wavy hem hangs a little below the playfield, so the legs show beneath it
function dustSheet(ctx, x, y) {
  // it covers the backbox and the back half of the playfield; the front half of the glass shows, dull with dust
  const hem = []; for (let i = 0; i <= 10; i++) { const u = i / 10; hem.push([lerp(x + 178, x - 46, u), y - 116 + 12 * Math.sin(u * Math.PI * 4) + 6 * u]); }
  ctx.beginPath(); ctx.moveTo(x - 40, y - 214);
  ctx.quadraticCurveTo(x + 20, y - 238, x + 86, y - 246);
  ctx.lineTo(x + 90, y - 404); ctx.quadraticCurveTo(x + 92, y - 420, x + 108, y - 420);
  ctx.lineTo(x + 154, y - 420); ctx.quadraticCurveTo(x + 170, y - 420, x + 172, y - 404);
  ctx.quadraticCurveTo(x + 182, y - 260, x + 178, y - 116);
  hem.forEach(p => ctx.lineTo(p[0], p[1])); ctx.quadraticCurveTo(x - 52, y - 170, x - 40, y - 214); ctx.closePath();
  ctx.fillStyle = grad(ctx, x - 50, 0, x + 180, 0, [[0, '#ece6d6'], [.6, '#ddd5c2'], [1, '#c8bfa8']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (const [ax, ay, bx, by] of [[x + 92, y - 250, x + 70, y - 120], [x + 130, y - 416, x + 128, y - 118], [x + 160, y - 410, x + 166, y - 124], [x - 20, y - 220, x - 30, y - 118], [x + 30, y - 236, x + 20, y - 112]]) {
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + 10, (ay + by) / 2, bx, by); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(120,108,88,.6)'; ctx.stroke(); }
  ctx.fillStyle = 'rgba(150,140,120,.35)'; ellipse(ctx, x + 130, y - 424, 32, 5); ctx.fill();
  // dust dulls the uncovered glass
  ctx.save(); ctx.globalAlpha = .5; path(ctx, [[x - 128, y - 208], [x - 40, y - 222], [x - 40, y - 210], [x - 128, y - 196]], true); ctx.fillStyle = '#9a9080'; ctx.fill(); ctx.restore();
}
const c37 = camera([[cut(34), { x: 1000, y: FLOOR - 260, z: 1.9 }], [cut(35), { x: 1010, y: FLOOR - 240, z: 1.6 }]]);
shot(cut(34), cut(35), (ctx, lt, t) => {
  c37.apply(ctx, t); ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, [[0, '#1e1a24'], [1, '#3a3038']]); ctx.fillRect(-400, -400, 2800, FLOOR + 400);
  glow(ctx, 960, 200, 600, '255,230,180', .18); ctx.fillStyle = '#2a2224'; ctx.fillRect(-400, FLOOR, 2800, 400);
  pinTable(ctx, t, 900, FLOOR, 1, { dark: 1, seed: 2 });
  dustSheet(ctx, 900, FLOOR);
  const R = rng(9); for (let i = 0; i < 40; i++) { const x = 300 + R() * 1300, y = ((R() * 900 + t * 30 * (.5 + R())) % 900); circle(ctx, x, y, 3); ctx.fillStyle = 'rgba(255,240,210,.5)'; ctx.fill(); }
  calendar(ctx, 1290, FLOOR - 330, 'YEAR', Math.round(lerp(1942, 1976, ease(clamp((t - L0(34) - .2) / 2.4)))), '', 0);
}, { meta: { change: true } });
// 38. the courtroom, April 1976: Bix wheels the pinball machine in from the first frame; the committee's heads follow him
const tStood = L0(35) + 4.5;                       // "stood": cut in closer
const tPushEnd = L0(35) + 3.9;
const bixCart = bix({ x: 120, flip: 1, autoTurn: false, turn: .7 });
bixCart.pose(0, 'walk', { hands: { L: [.92, .1], R: [.95, .02] } }).move(cut(35), tPushEnd, 830, null, 'linear').face(0, 'determined').pose(tPushEnd, 'stand', { blend: .15 }).face(tPushEnd, 'smirk');
const c38 = camera([[cut(35), { x: 800, y: 600, z: 1.2 }], [tPushEnd, { x: 1010, y: 610, z: 1.32 }], [tStood, { x: 1010, y: 610, z: 1.36 }]]).hit(tPushEnd, 8);
shot(cut(35), tStood, (ctx, lt, t) => {
  c38.apply(ctx, t); setCourtroom(ctx, t);
  const mx = bixCart.x(t) + 270, roll = t < tPushEnd ? Math.abs(Math.sin(t * 13)) * 5 : 0;
  pinTable(ctx, t, mx, FLOOR - roll, 1, { seed: 3 }); bixCart.draw(ctx, t);
  if (t > L0(35) + .5) tag(ctx, 1010, 260, 'APRIL 1976', 46);
  committee(ctx, t, 0, mx - 130);
}, { meta: { kind: 'establish', change: true } });
cue(L0(35) + .1, 'riser', .3); cue(tPushEnd, 'thud', .5);
// 38b. he stands beside it, shows it off with a sweep of the arm, then squares up to the committee
const bixC = bix({ x: 760, flip: 1, autoTurn: false, turn: .35 });
bixC.pose(0, 'stand').face(0, 'calm').pose(tStood + .35, 'point', { blend: .22 }).face(tStood + .35, 'grin').pose(tStood + 2.3, 'stand', { blend: .25 }).face(tStood + 2.3, 'determined');
const c38b = camera([[tStood, { x: 940, y: FLOOR - 250, z: 1.75 }], [cut(36), { x: 900, y: FLOOR - 270, z: 2.05 }]]);
shot(tStood, cut(36), (ctx, lt, t) => {
  c38b.apply(ctx, t); setCourtroom(ctx, t); pinTable(ctx, t, 1100, FLOOR, 1, { seed: 3 }); bixC.draw(ctx, t);
}, { tr: 'whip', dir: 'right', meta: { change: true } });
cue(tStood + .5, 'pop', .4);
// 39. close on Bix: skill, not luck
const c39 = camera([[cut(36), { x: 820, y: FLOOR - 300, z: 2.0 }], [cut(37), { x: 840, y: FLOOR - 310, z: 2.25 }]]);
shot(cut(36), cut(37), (ctx, lt, t) => {
  c39.apply(ctx, t); setCourtroom(ctx, t); pinTable(ctx, t, 1100, FLOOR, 1, { seed: 3 }); bixC.draw(ctx, t);
  if (t > L0(36) + 1.6) tag(ctx, 1010, FLOOR - 470, 'SKILL', 40, '#c8f0c8');
  if (t > L0(36) + 2.5) { tag(ctx, 1010, FLOOR - 390, 'LUCK', 40, '#f6c6c0'); if (t > L0(36) + 2.9) line(ctx, 950, FLOOR - 390, 1070, FLOOR - 410, 10, '#e8413a'); }
}, { meta: { change: true } });
cue(L0(36) + 1.6, 'pop', .4); cue(L0(36) + 2.9, 'snap', .5);
// 40. the playfield, with Bix beside it pointing out the shot he is calling; the dashed line draws itself
const bixCall = bix({ x: 250, y: 1190, s: 760, flip: 1, autoTurn: false, turn: .55 });
bixCall.pose(0, 'think', { hands: { L: [.32, -.2] } }).face(0, 'determined').look(0, [.9, .2]).pose(L0(37) + 1.4, 'point', { hands: { R: [.85, .1] }, blend: .2 }).pose(L0(37) + 2.6, 'point', { hands: { R: [.85, -.3] }, blend: .7 }).look(L0(37) + 2.6, [.9, -.5]).face(L0(37) + 3.2, 'smirk');
const tDraw = L0(37) + 1.6;
const c40 = camera([[cut(37), { x: 900, y: 560, z: 1.0 }], [cut(38), { x: 860, y: 540, z: 1.08 }]]);
shot(cut(37), cut(38), (ctx, lt, t) => {
  c40.apply(ctx, t); playfield(ctx, t, {}); pinBall(ctx, SHOT_PATH[0][0] - 60, SHOT_PATH[0][1] + 40);
  const k = clamp((t - tDraw) / 1.6); dashedPath(ctx, SHOT_PATH, k);
  bixCall.draw(ctx, t);
}, { tr: 'zoom', meta: { change: true } });
cue(tDraw, 'swish', .4);
// 41. the flipper fires; the ball follows the line in slow motion and drops in the lane
const tFire = L0(38) + .25, tIn = L0(38) + 1.5;
const c41 = camera([[cut(38), { x: 960, y: 640, z: 1.15 }], [tIn, { x: 960, y: 300, z: 1.3 }], [cut(39), { x: 960, y: 360, z: 1.2 }]]).hit(tIn, 22);
shot(cut(38), cut(39), (ctx, lt, t) => {
  c41.apply(ctx, t); playfield(ctx, t, { flip: t > tFire && t < tFire + .25 ? 1 : 0, hitLane: t > tIn, lit: t > tIn });
  dashedPath(ctx, SHOT_PATH, 1, 'rgba(255,224,102,.45)');
  const k = t < tFire ? 0 : ease(clamp((t - tFire) / (tIn - tFire))), p = along(SHOT_PATH, k); pinBall(ctx, p[0], p[1]);
  if (t > tIn) { particles(ctx, t, Object.assign({}, FX.confetti, { t0: tIn, x: PF.x, y: PF.y - 360, n: 26 })); speedLines(ctx, t, PF.x, PF.y - 360, clamp((t - tIn) / .3), '#ffe066', 16); }
}, { meta: { change: true } });
cue(tFire, 'click', .6); cue(tIn, 'ding', .7); cue(tIn + .02, 'hit', .5);
// 42. the committee votes: hands go up, the BANNED stamp cracks; "that's how the story goes"
const tVote = L0(39) + .5, tStory = L0(39) + 3.0;
bixC.face(tVote + 1.2, 'laugh').pose(tVote + 1.2, 'cheer', { blend: .15 }).pose(tVote + 2.8, 'stand', { blend: .25 }).face(tVote + 2.8, 'happy');
const c42 = camera([[cut(39), { x: 960, y: 600, z: 1.1 }], [tStory, { x: 960, y: 580, z: 1.0 }], [cut(40), { x: 960, y: 560, z: .95 }]]);
shot(cut(39), cut(40), (ctx, lt, t) => {
  c42.apply(ctx, t); setCourtroom(ctx, t); pinTable(ctx, t, 1100, FLOOR, 1, { seed: 3 }); bixC.draw(ctx, t);
  lawPage(ctx, t, cut(39), 520, 440, 'PINBALL BAN', 'EARLY 1940s', 260, -.04);
  if (t < tVote + 1.2) stamp(ctx, t, cut(39), 'BANNED', 520, 470, '#e8413a', 64);
  else { const u = t - tVote - 1.2; ctx.save(); ctx.translate(520, 470 + u * u * 900); ctx.rotate(-.12 + u * 1.5); ctx.globalAlpha = clamp(1 - u); text(ctx, 'BANNED', 0, 0, 64, '#e8413a', INK, 0); ctx.restore(); }
  committee(ctx, t, clamp((t - tVote) / 1.2));
}, { meta: { change: true } });
cue(tVote, 'cheer', .3); cue(tVote + 1.2, 'crack', .7);
// 43. Bix gives the camera a sheepish shrug: partly luck
const bixS = bix({ x: 900, flip: 1, autoTurn: false, turn: .05 });
bixS.pose(0, 'stand').face(0, 'calm').pose(L0(40) + .9, 'shrug', { blend: .2 }).face(L0(40) + .9, 'grin').emote(L0(40) + 1.0, 'sweat', 1.4);
const c43 = camera([[cut(40), { x: 920, y: FLOOR - 260, z: 1.8 }], [cut(41), { x: 920, y: FLOOR - 270, z: 2.0 }]]);
shot(cut(40), cut(41), (ctx, lt, t) => {
  c43.apply(ctx, t); setCourtroom(ctx, t); pinTable(ctx, t, 1260, FLOOR, 1, { seed: 3 }); bixS.draw(ctx, t);
  if (t > L0(40) + 1.4) tag(ctx, 640, FLOOR - 460, 'PARTLY LUCK', 38);
}, { meta: { change: true } });
cue(L0(40) + 1.0, 'boing', .35);

// ================= 3b. Greece's game ban (lines 41-47) =================
const bixG = bix({ x: 700, flip: 1, autoTurn: false, turn: .55 });
const tPolice = L0(44) + .5;
bixG.pose(0, 'sitChair', { hands: { L: [.72, .06], R: [.8, .02] } }).face(0, 'happy')
  .pose(tPolice, 'sitChair', { hands: { L: [.5, -.12], R: [.55, -.16] }, blend: .1 }).face(tPolice, 'shock').emote(tPolice + .05, '!', 1.3).look(tPolice, [.9, -.3])
  .pose(cut(47), 'sitChair', { hands: { L: [.72, .06], R: [.8, .02] }, blend: .3 }).face(cut(47), 'sad').face(L0(47) + 2.3, 'laugh');
// his own machine goes dark while the row does (shot 46): shock, then a sulk; it is back on for the raid
const tMine = L0(43) + .6 + 4 * .42;
bixG.face(tMine, 'shock').emote(tMine + .05, '?', 1.2).face(tMine + 1.1, 'sad').face(cut(44), 'smirk');
// a computer seen from the side, its screen facing Bix, on his own desk in front of the row
function sideDesk(ctx, t, on) {
  const x = 940, top = FLOOR - 205;
  if (on) { glow(ctx, x - 60, top - 110, 230, '120,180,255', .32 + .04 * Math.sin(t * 9)); }
  path(ctx, [[x - 40, top - 200], [x + 40, top - 190], [x + 130, top - 150], [x + 130, top - 50], [x + 40, top - 20], [x - 40, top - 14]], true); fillStroke(ctx, '#d8d2c0', 6);
  rrect(ctx, x - 52, top - 188, 18, 162, 6); fillStroke(ctx, on ? '#7ab8ff' : '#101418', 5);
  rrect(ctx, x - 10, top - 18, 90, 18, 5); fillStroke(ctx, '#bfb8a6', 5);
  path(ctx, [[x - 180, top - 4], [x - 176, top - 20], [x - 70, top - 28], [x - 66, top - 4]], true); fillStroke(ctx, '#e4dfd0', 5);
  rrect(ctx, x - 210, top, 400, 26, 6); fillStroke(ctx, '#7a5638', 6);
  line(ctx, x + 160, top + 26, x + 160, FLOOR, 16, '#5a3e28'); line(ctx, x - 60, top + 26, x - 60, FLOOR, 16, '#5a3e28');
}
function chair(ctx, x) { rrect(ctx, x - 70, FLOOR - 150, 140, 22, 6); fillStroke(ctx, '#3a3a40', 5); line(ctx, x - 50, FLOOR - 130, x - 60, FLOOR, 8); line(ctx, x + 50, FLOOR - 130, x + 60, FLOOR, 8); }
function cafe2002(ctx, t, offN = 0, police = 0, mine = offN < 5) { setCafe(ctx, t, offN, police); chair(ctx, 700); sideDesk(ctx, t, mine); bixG.draw(ctx, t); }
// 44. whip to 2002: the café's monitors glow
const c44 = camera([[cut(41), { x: 760, y: 560, z: 1.0 }], [cut(42), { x: 900, y: 600, z: 1.18 }]]);
shot(cut(41), cut(42), (ctx, lt, t) => {
  c44.apply(ctx, t); cafe2002(ctx, t);
  calendar(ctx, 1520, 330, 'YEAR', Math.round(lerp(1976, 2002, easeOut(clamp((t - cut(41) - .2) / 1.4)))), '', 0);
}, { tr: 'whip', dir: 'left', meta: { kind: 'establish', change: true } });
// 45. the law page lands on the counter
const tLaw = L0(42) + 1.0;
const c45 = camera([[cut(42), { x: 960, y: 520, z: 1.2 }], [cut(43), { x: 960, y: 500, z: 1.35 }]]).hit(tLaw, 16);
shot(cut(42), cut(43), (ctx, lt, t) => {
  c45.apply(ctx, t); cafe2002(ctx, t);
  lawPage(ctx, t, tLaw, 1290, 390, 'GREECE', '2002', 320, .05);
  if (t > tLaw + 1.1) tag(ctx, 1290, 660, 'TO FIGHT GAMBLING', 36);
}, { meta: { change: true } });
cue(tLaw, 'thud', .7);
// 46. screens go black one by one along the row
const tOff = L0(43) + .6;
const c46 = camera([[cut(43), { x: 1200, y: 600, z: 1.1 }], [cut(44), { x: 760, y: 600, z: 1.1 }]]);
shot(cut(43), cut(44), (ctx, lt, t) => {
  c46.apply(ctx, t); const n = Math.max(0, Math.min(7, Math.floor((t - tOff) / .42) + 1)); cafe2002(ctx, t, t < tOff ? 0 : n);
  if (t > tOff + 3.1) stamp(ctx, t, tOff + 3.1, 'BANNED', 900, 330, '#e8413a', 80);
}, { meta: { change: true } });
for (let i = 0; i < 7; i++) cue(tOff + i * .42, 'click', .35);
cue(tOff + 3.1, 'thud', .6);
// 47. blue police light through the window; Bix freezes mid game
const c47 = camera([[cut(44), { x: 900, y: 580, z: 1.15 }], [tPolice, { x: 900, y: 580, z: 1.22 }], [L0(44) + 2.6, { x: 860, y: 560, z: 1.35 }]]).hit(tPolice, 12);
shot(cut(44), L0(44) + 2.6, (ctx, lt, t) => { c47.apply(ctx, t); cafe2002(ctx, t, 7, clamp((t - tPolice + .3) / .3), t > cut(44) + .22); }, { meta: { change: true } });
cue(tPolice, 'sting', .45); cue(cut(44) + .22, 'click', .4);
// chessmen in outline, standing on (x, y): P pawn, R rook, B bishop, Q queen, K king
function chessman(ctx, x, y, p, white) {
  const col = white ? '#fffdf2' : '#2a2530', ed = white ? INK : '#d8c8b0';
  const fs = () => { ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ed; ctx.stroke(); };
  const h = { P: 26, R: 32, B: 36, Q: 40, K: 40 }[p];
  path(ctx, [[x - 14, y], [x - 6, y - h], [x + 6, y - h], [x + 14, y]], true); fs(); rrect(ctx, x - 18, y - 7, 36, 9, 3); fs();
  if (p === 'P') { circle(ctx, x, y - h - 3, 9); fs(); }
  if (p === 'R') { path(ctx, [[x - 14, y - h + 4], [x - 14, y - h - 12], [x - 6, y - h - 12], [x - 6, y - h - 6], [x + 6, y - h - 6], [x + 6, y - h - 12], [x + 14, y - h - 12], [x + 14, y - h + 4]], true); fs(); }
  if (p === 'B') { ellipse(ctx, x, y - h - 2, 9, 13); fs(); }
  if (p === 'Q') { path(ctx, [[x - 11, y - h + 4], [x - 17, y - h - 12], [x - 6, y - h - 4], [x, y - h - 15], [x + 6, y - h - 4], [x + 17, y - h - 12], [x + 11, y - h + 4]], true); fs(); }
  if (p === 'K') { rrect(ctx, x - 11, y - h - 5, 22, 10, 3); fs(); line(ctx, x, y - h - 5, x, y - h - 20, 4, ed); line(ctx, x - 6, y - h - 14, x + 6, y - h - 14, 4, ed); }
}
// a middle game: black at the top, white at the bottom
const CHESS = [[0, 0, 'R', 0], [4, 0, 'K', 0], [7, 0, 'R', 0], [0, 1, 'P', 0], [1, 1, 'P', 0], [5, 1, 'P', 0], [6, 1, 'P', 0], [3, 2, 'Q', 0], [4, 3, 'P', 0], [2, 4, 'B', 1], [4, 4, 'P', 1], [5, 5, 'Q', 1], [0, 6, 'P', 1], [1, 6, 'P', 1], [6, 6, 'P', 1], [7, 6, 'P', 1], [0, 7, 'R', 1], [4, 7, 'K', 1], [7, 7, 'R', 1]];
// 48. close on a screen with a chess board; a hand pulls the plug
const tPlug = L0(44) + 3.9;
const c48 = camera([[L0(44) + 2.6, { x: 960, y: 520, z: 1.0 }], [cut(45), { x: 960, y: 520, z: 1.12 }]]);
shot(L0(44) + 2.6, cut(45), (ctx, lt, t) => {
  c48.apply(ctx, t); ctx.fillStyle = '#24303a'; ctx.fillRect(-400, -400, 2800, 1900);
  rrect(ctx, 520, 120, 880, 700, 40); fillStroke(ctx, '#d8d2c0', 10);
  const off = t > tPlug, sq = off ? clamp(1 - (t - tPlug) / .25) : 1;
  rrect(ctx, 580, 180, 760, 560, 20); fillStroke(ctx, '#101418', 6);
  if (sq > 0) { ctx.save(); ctx.translate(960, 460); ctx.scale(1, sq); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { ctx.fillStyle = (r + c) % 2 ? '#7a5a3a' : '#e8d8b8'; ctx.fillRect(-240 + c * 60, -240 + r * 60, 60, 60); }
    CHESS.forEach(([c, r, p, w]) => chessman(ctx, -210 + c * 60, -186 + r * 60, p, w)); ctx.restore(); }
  else if (t - tPlug < .45) line(ctx, 680, 460, 1240, 460, 6, '#ffffff');
  const pu = clamp((t - tPlug + .5) / .5); line(ctx, 1180, 820, 1240 + 150 * pu, 900, 18, '#2a2a2a');
  rrect(ctx, 1240 + 150 * pu, 870, 80, 60, 8); fillStroke(ctx, '#5a5a5a', 5);
  // the cable is yanked from off frame; the plug flies out after it
}, { meta: { change: true } });
cue(tPlug, 'snap', .7);
// 49. the court in Thessaloniki: a gavel, and the law cracks
const tGavel = L0(45) + 2.2;
const c49 = camera([[cut(45), { x: 960, y: 480, z: 1.0 }], [cut(46), { x: 960, y: 520, z: 1.15 }]]).hit(tGavel, 18);
shot(cut(45), cut(46), (ctx, lt, t) => {
  c49.apply(ctx, t); setCourthouse(ctx, t); tag(ctx, 960, 240, 'THESSALONIKI', 44);
  lawPage(ctx, t, cut(45), 640, 610, 'GAME BAN', '2002', 240, -.05);
  const u = clamp((t - tGavel + .4) / .4); gavel(ctx, 1340, 800, lerp(-.9, .35, easeIn(u)));
  if (t > tGavel) { line(ctx, 560, 470, 700, 620, 8, '#e8413a'); line(ctx, 700, 620, 620, 760, 8, '#e8413a'); }
}, { tr: 'whip', dir: 'right', meta: { change: true } });
cue(tGavel, 'hit', .9); cue(tGavel + .05, 'crack', .5);
// 50. the crowd outside fills in, past 300
const c50 = camera([[cut(46), { x: 960, y: 600, z: 1.15 }], [cut(47), { x: 960, y: 560, z: 1.0 }]]);
shot(cut(46), cut(47), (ctx, lt, t) => {
  c50.apply(ctx, t); setCourthouse(ctx, t);
  const k = easeOut(clamp((t - L0(46) - .2) / 3.2)); miniCrowd(ctx, t, Math.round(150 * k));
  const v = Math.round(300 * k); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); rrect(ctx, 1540, 40, 340, 130, 20); ctx.fillStyle = 'rgba(20,20,30,.78)'; ctx.fill();
  text(ctx, (v >= 300 ? '300+' : String(v)), 1710, 110, 90, '#fff', INK, 0); ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name: 'count', x0: 1540, x1: 1880, y0: 40, y1: 170 });
}, { meta: { change: true } });
cue(L0(46) + .2, 'cheer', .45);
// 51. 2011: the ban goes, the screens light up, Bix plays on
const c51 = camera([[cut(47), { x: 900, y: 600, z: 1.2 }], [cut(48), { x: 820, y: 600, z: 1.32 }]]);
shot(cut(47), cut(48), (ctx, lt, t) => {
  c51.apply(ctx, t); const on = Math.min(7, Math.max(0, Math.floor((t - L0(47) - 1.2) / .2)));
  cafe2002(ctx, t, 7 - on);
  calendar(ctx, 1300, 330, 'YEAR', Math.round(lerp(2002, 2011, easeOut(clamp((t - L0(47) - .1) / 1.2)))), '', 0);
}, { meta: { change: true } });
for (let i = 0; i < 7; i++) cue(L0(47) + 1.2 + i * .2, 'pop', .3);
