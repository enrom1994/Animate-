// props for the two fear sections (pinball, video games). Copied from v1 sec2.js, which holds v1 shots and is not loaded here
const PF = { x: 960, y: 560, w: 640, h: 900 };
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
function pinBall(ctx, x, y) { circle(ctx, x, y, 26); fillStroke(ctx, '#d8dde2', 6); circle(ctx, x - 8, y - 8, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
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
function crt(ctx, t, x, y, on = 1, seed = 0, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, -110, -200, 220, 190, 16); fillStroke(ctx, '#d8d2c0', 6);
  rrect(ctx, -90, -182, 180, 140, 10); fillStroke(ctx, on ? '#2a6ab8' : '#101418', 5);
  if (on) { glow(ctx, 0, -112, 140, '120,180,255', .25); for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-70, -164 + i * 36 + ((t * 40 + seed * 13) % 36), 140, 6); } }
  rrect(ctx, -30, -10, 60, 26, 6); fillStroke(ctx, '#bfb8a6', 5);
  ctx.restore();
}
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
const CHESS = [[0, 0, 'R', 0], [4, 0, 'K', 0], [7, 0, 'R', 0], [0, 1, 'P', 0], [1, 1, 'P', 0], [5, 1, 'P', 0], [6, 1, 'P', 0], [3, 2, 'Q', 0], [4, 3, 'P', 0], [2, 4, 'B', 1], [4, 4, 'P', 1], [5, 5, 'Q', 1], [0, 6, 'P', 1], [1, 6, 'P', 1], [6, 6, 'P', 1], [7, 6, 'P', 1], [0, 7, 'R', 1], [4, 7, 'K', 1], [7, 7, 'R', 1]];
// ---- new for v2
const copCap = (ctx, x, y, r, fl) => { ctx.beginPath(); ctx.moveTo(x - r * .98, y - r * .5); ctx.lineTo(x - r * 1.18, y - r * 1.05); ctx.quadraticCurveTo(x, y - r * 1.6, x + r * 1.18, y - r * 1.05); ctx.lineTo(x + r * .98, y - r * .5); ctx.closePath(); fillStroke(ctx, '#26345c', r * .1); line(ctx, x - r * .95, y - r * .6, x + r * .95, y - r * .6, r * .2, '#141c34'); ctx.beginPath(); ctx.moveTo(x - r * .1 + fl * r * .1, y - r * .5); ctx.quadraticCurveTo(x + fl * r * .9, y - r * .56, x + fl * r * 1.35, y - r * .26); ctx.quadraticCurveTo(x + fl * r * .8, y - r * .32, x - r * .1 + fl * r * .1, y - r * .4); ctx.closePath(); fillStroke(ctx, '#141c34', r * .08); };
const bigHat = (ctx, x, y, r) => { ellipse(ctx, x, y - r * .66, r * 1.6, r * .24); fillStroke(ctx, '#3a2c24', r * .09); ctx.beginPath(); ctx.moveTo(x - r * .85, y - r * .7); ctx.lineTo(x - r * .74, y - r * 1.5); ctx.quadraticCurveTo(x, y - r * 1.28, x + r * .74, y - r * 1.5); ctx.lineTo(x + r * .85, y - r * .7); ctx.closePath(); fillStroke(ctx, '#4a382e', r * .09); line(ctx, x - r * .82, y - r * .8, x + r * .82, y - r * .8, r * .18, '#1c1512'); };
const cop = (i, o) => person(Object.assign({ name: 'cop' + i, s: [450, 435, 460][i % 3], cols: ['#33457a', '#33457a'], pants: '#1f2a4c', wear: copCap, autoTurn: false, turn: .5 }, o));
const mayor = o => person(Object.assign({ name: 'mayor', s: 450, cols: ['#5b4a3c', '#5b4a3c'], pants: '#2f2620', wear: bigHat, autoTurn: false, turn: .5 }, o));
const man40 = (i, o) => person(Object.assign({ name: 'm40' + i, s: [440, 425, 450, 430][i % 4], hat: ['cap', 'hair', 'cap', 'hair'][i % 4], hatCol: ['#6a5a48', '#3a2618', '#4a5a4a', '#8a5a2a'][i % 4], cols: [['#7a8a96', '#7a8a96'], ['#a5503a', '#a5503a'], ['#4f7a5a', '#4f7a5a'], ['#b08a3a', '#b08a3a']][i % 4], pants: '#3a3440', autoTurn: false, turn: .5 }, o));
function sledge(ctx, x, y, a, k = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); line(ctx, -40, 0, 215, 0, 24); line(ctx, -38, 0, 210, 0, 13, '#a8743a'); rrect(ctx, 190, -66, 78, 132, 10); fillStroke(ctx, '#7f8890', 8); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(200, -56, 16, 112); ctx.restore(); }
// a pinball machine from the front, big enough to read: legs, cabinet, sloping glass, a lit backbox
function pinF(ctx, t, x, y, k = 1, o = {}) {
  const on = !o.dark, seed = o.seed || 0, C = ['#c23b3b', '#2f8a6a', '#c9782a', '#7a3f9a'][seed % 4], D = ['#2b3d8f', '#7a2a5a', '#1f6a8a', '#8a2a2a'][seed % 4]; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (const d of [-1, 1]) { line(ctx, d * 104, 0, d * 96, -190, 20); line(ctx, d * 104, -4, d * 96, -190, 9, '#aeb6bc'); }
  rrect(ctx, -122, -270, 244, 110, 8); fillStroke(ctx, C, 8); rrect(ctx, -44, -248, 88, 68, 6); fillStroke(ctx, '#d8d2c0', 5); line(ctx, -15, -236, -15, -212, 8); line(ctx, 15, -236, 15, -212, 8); 
  const gl = on ? '#2a78b8' : '#3a4654'; path(ctx, [[-128, -262], [128, -262], [100, -432], [-100, -432]], true); fillStroke(ctx, C, 8); path(ctx, [[-108, -274], [108, -274], [86, -422], [-86, -422]], true); fillStroke(ctx, gl, 5);
  for (const [bx, by, r] of [[-38, -386, 15], [38, -386, 15], [0, -352, 17]]) { const q = on && Math.sin(t * 9 + bx + seed) > 0; ellipse(ctx, bx, by, r, r * .72); fillStroke(ctx, q ? '#ffe066' : on ? '#e8413a' : '#6a4a4a', 4); ellipse(ctx, bx, by, r * .45, r * .32); fillStroke(ctx, '#fff6e0', 3); }
  for (const d of [-1, 1]) { line(ctx, d * 84, -322, d * 52, -298, 9); line(ctx, d * 84, -322, d * 52, -298, 4, '#ffb02e'); const fa = on && Math.sin(t * 6 + seed + d) > .5 ? -16 : 6; line(ctx, d * 50, -298, d * 14, -290 + fa, 13); line(ctx, d * 50, -298, d * 14, -290 + fa, 7, '#fff'); } if (on) { const u = (t * .7 + seed * .3) % 1; ellipse(ctx, 62 * Math.sin(u * 9), -408 + 100 * u, 8, 7); fillStroke(ctx, '#eef2f5', 3); }
  line(ctx, 100, -218, 100, -190, 9, '#aeb6bc'); circle(ctx, 100, -184, 12); fillStroke(ctx, '#e8413a', 5);
  rrect(ctx, -112, -640, 224, 212, 10); fillStroke(ctx, on ? D : '#23232e', 8); if (on) glow(ctx, 0, -510, 190, '255,214,110', .3 + .1 * Math.sin(t * 7 + seed)); for (let i = 0; i < 6; i++) { const q = on && Math.sin(t * 8 + i * 1.7 + seed) > 0; circle(ctx, -88 + i * 35, -616, 9); fillStroke(ctx, q ? '#ffe066' : '#5a5030', 4); } ctx.save(); ctx.translate(0, -515); ctx.scale(.86, .86); ctx.translate(0, 510); ctx.globalAlpha = on ? 1 : .35; if (seed % 3 === 0) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 32 : 76; ctx.lineTo(Math.cos(a) * r, -510 + Math.sin(a) * r); } ctx.closePath(); fillStroke(ctx, '#ffe066', 7); } else if (seed % 3 === 1) { for (const [r, c] of [[74, '#fff'], [54, '#e8413a'], [34, '#fff'], [15, '#e8413a']]) { circle(ctx, 0, -510, r); fillStroke(ctx, c, 5); } } else { path(ctx, [[14, -592], [-52, -494], [-6, -500], [-24, -426], [56, -536], [8, -530]], true); fillStroke(ctx, '#ffe066', 7); } ctx.restore(); rrect(ctx, -84, -420, 168, 34, 5); fillStroke(ctx, '#111a2c', 5); if (on) text(ctx, String(1000 + (Math.floor(t * 6 + seed * 9) % 90) * 10), 0, -402, 28, '#ff8a4a', INK, 0); ctx.restore();
}
// the arcade: a row of machines against a papered wall, lamps, a checked floor; off = how many lamps and machines have gone dark (from the right)
function arcade(ctx, t, off = 0, o = {}) {
  ctx.fillStyle = grad(ctx, 0, -100, 0, FLOOR, [[0, '#3b2352'], [1, '#6b3a62']]); ctx.fillRect(-900, -900, 3800, FLOOR + 900); for (let x = -900; x < 2900; x += 90) { ctx.fillStyle = 'rgba(255,220,150,.07)'; ctx.fillRect(x, -900, 45, FLOOR + 900); } ctx.fillStyle = '#3a2030'; ctx.fillRect(-900, FLOOR - 120, 3800, 120); line(ctx, -900, FLOOR - 120, 2900, FLOOR - 120, 8, '#d8a04a');
  for (let i = 0; i < 6; i++) { const x = 60 + i * 360, dark = i >= 6 - off; line(ctx, x, -200, x, 50, 7); path(ctx, [[x - 62, 100], [x - 24, 46], [x + 24, 46], [x + 62, 100]], true); fillStroke(ctx, '#2f7a5a', 7); if (!dark) { glow(ctx, x, 130, 300, '255,214,130', .34); ellipse(ctx, x, 102, 34, 12); ctx.fillStyle = '#fff3c4'; ctx.fill(); } if (!o.bare || i < 1 || i > 4) pinF(ctx, t, x, FLOOR - 6, .84, { seed: i, dark }); if (dark) { ctx.fillStyle = 'rgba(12,8,24,.5)'; ctx.fillRect(x - 180, -900, 360, FLOOR + 900); } }
  for (let r = 0; r < 4; r++) for (let i = -8; i < 26; i++) { const y0 = FLOOR + [0, 34, 82, 150][r], h = [34, 48, 68, 200][r]; ctx.fillStyle = (i + r) % 2 ? '#e9dcc0' : '#8a3a44'; ctx.fillRect(i * 130, y0, 131, h); } if (off) { ctx.fillStyle = `rgba(12,8,24,${.09 * off})`; ctx.fillRect(-900, FLOOR, 3800, 500); } line(ctx, -900, FLOOR, 2900, FLOOR, 8);
}
function shards(ctx, t, t0, x, y, n, sp = 1, seed = 5) { const R = rng(seed), u = (t - t0) * sp; if (u < 0 || u > 2.4) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (.08 + .84 * R()), v = 260 + 520 * R(), s = 10 + 24 * R(), X = x + Math.cos(a) * v * u, Y = y + Math.sin(a) * v * u + 520 * u * u; ctx.save(); ctx.translate(X, Y); ctx.rotate(R() * 6 + u * (R() * 8 - 4)); path(ctx, [[-s, -s * .4], [s * .8, -s * .7], [s * .3, s * .8]], true); fillStroke(ctx, i % 4 ? '#cfeaf6' : ['#c23b3b', '#ffe066'][i % 8 ? 0 : 1], 4); ctx.restore(); } }
// the playfield from above, richer than v1: painted lanes, three bumpers, the called lane in the middle
function table2(ctx, t, o = {}) { const { x, y, w, h } = PF; ctx.fillStyle = '#23122f'; ctx.fillRect(-900, -900, 3800, 2900); rrect(ctx, x - w / 2 - 44, y - h / 2 - 44, w + 88, h + 88, 44); fillStroke(ctx, '#c23b3b', 9); rrect(ctx, x - w / 2, y - h / 2, w, h, 34); fillStroke(ctx, '#1f4f8f', 7); ctx.save(); rrect(ctx, x - w / 2, y - h / 2, w, h, 34); ctx.clip(); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x, y + 330); ctx.arc(x, y + 330, 900, -Math.PI + i * .35, -Math.PI + i * .35 + .175); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); } for (const d of [-1, 1]) { path(ctx, [[x + d * 320, y + 130], [x + d * 320, y + 380], [x + d * 165, y + 310], [x + d * 225, y + 250]], true); fillStroke(ctx, '#e8a03a', 6); } ctx.restore();
  for (const [dx, dy, i] of [[-170, -150, 0], [170, -150, 1], [-20, 20, 2]]) { const q = o.lit && Math.sin(t * 14 + i * 2) > -.2; circle(ctx, x + dx, y + dy, 66); fillStroke(ctx, q ? '#ffe066' : '#e8413a', 8); circle(ctx, x + dx, y + dy, 42); fillStroke(ctx, '#fff6e0', 6); circle(ctx, x + dx, y + dy, 17); fillStroke(ctx, q ? '#ffb02e' : '#e8413a', 5); }
  for (let i = -1; i <= 1; i++) { const hit = i === 0 && o.hitLane; rrect(ctx, x + i * 150 - 38, y - h / 2 + 24, 76, 140, 24); fillStroke(ctx, hit ? '#ffe066' : '#122c56', 7); circle(ctx, x + i * 150, y - h / 2 + 130, 13); fillStroke(ctx, hit ? '#fff' : '#ffe066', 4); } const fa = o.flip || 0; for (const d of [-1, 1]) { ctx.save(); ctx.translate(x + d * 165, y + h / 2 - 130); ctx.scale(-d, 1); ctx.rotate(.42 - (d < 0 ? fa : 0) * .95); rrect(ctx, -20, -22, 158, 44, 22); fillStroke(ctx, '#fff', 7); circle(ctx, 0, 0, 11); fillStroke(ctx, '#e8413a', 4); ctx.restore(); } }
function court(ctx, t, o = {}) {   // a panelled hearing room with a long raised table
  ctx.fillStyle = grad(ctx, 0, -100, 0, FLOOR, [[0, '#a9764c'], [1, '#c4915f']]); ctx.fillRect(-900, -900, 3800, FLOOR + 900); for (let x = -900; x < 2900; x += 250) { rrect(ctx, x + 18, 250, 214, 420, 8); ctx.lineWidth = 7; ctx.strokeStyle = '#7d5232'; ctx.stroke(); } line(ctx, -900, 210, 2900, 210, 22, '#7d5232'); for (const x of [330, 1590]) { rrect(ctx, x - 105, -90, 210, 260, 6); fillStroke(ctx, '#cfe6f2', 10); line(ctx, x, -90, x, 170, 8, '#7d5232'); line(ctx, x - 105, 40, x + 105, 40, 8, '#7d5232'); } circle(ctx, 960, 90, 58); fillStroke(ctx, '#fffdf4', 8); line(ctx, 960, 90, 960, 52, 7); line(ctx, 960, 90, 985, 104, 7); ctx.fillStyle = '#8a4a3a'; ctx.fillRect(-900, FLOOR, 3800, 900); line(ctx, -900, FLOOR, 2900, FLOOR, 8); for (let x = -900; x < 2900; x += 120) line(ctx, x, FLOOR + 6, x - 130 + (960 - x) * -.12, FLOOR + 400, 4, 'rgba(60,20,14,.25)'); }
