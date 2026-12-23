// Sections 4-7: cotton (lines 48-56), purple in Rome (57-60), football (61-67), Christmas (68-73).

// ---------- generic people (never real persons) ----------
const person = (o) => actor(Object.assign({ name: 'p', style: 'classic', s: 330, x: 0, y: FLOOR, cols: ['#8a8a8a', '#8a8a8a'] }, o));

// ---------- sets and props ----------
// a fluffy cotton bale (raw) or a wrapped cloth bale
function bale(ctx, x, y, raw = 0, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (raw) { for (let i = 0; i < 7; i++) { circle(ctx, -50 + (i % 4) * 34, -40 - Math.floor(i / 4) * 40, 34); fillStroke(ctx, '#fbfbf6', 5); } }
  else { rrect(ctx, -80, -110, 160, 110, 14); fillStroke(ctx, '#e8dcc0', 6); line(ctx, -80, -70, 80, -70, 6, '#8a6a3a'); line(ctx, -80, -36, 80, -36, 6, '#8a6a3a'); line(ctx, -20, -110, -20, 0, 6, '#8a6a3a'); }
  ctx.restore();
}
// the dock: water, a ship with a mast, a crane rope; FLOOR is the quay
function setDock(ctx, t) {
  vigSky(ctx, '#f2c890', '#f6e6c8');
  ctx.fillStyle = '#4f7fa0'; ctx.fillRect(-400, FLOOR - 200, 2800, 220);
  for (let i = 0; i < 10; i++) { const x = ((i * 210 + t * 30) % 2400) - 200; line(ctx, x, FLOOR - 150 + (i % 3) * 40, x + 90, FLOOR - 150 + (i % 3) * 40, 5, 'rgba(255,255,255,.35)'); }
  const bob = Math.sin(t * 1.6) * 6;
  ctx.save(); ctx.translate(0, bob);
  path(ctx, [[900, FLOOR - 260], [1900, FLOOR - 260], [1800, FLOOR - 130], [980, FLOOR - 130]], true); fillStroke(ctx, '#6b4024', 7);
  line(ctx, 1400, FLOOR - 260, 1400, FLOOR - 820, 16, '#5a3a22'); line(ctx, 1100, FLOOR - 700, 1700, FLOOR - 700, 10, '#5a3a22');
  path(ctx, [[1130, FLOOR - 690], [1670, FLOOR - 690], [1640, FLOOR - 380], [1160, FLOOR - 380]], true); fillStroke(ctx, '#f6efe0', 6);
  ctx.restore();
  ctx.fillStyle = '#8a6a48'; ctx.fillRect(-400, FLOOR - 20, 1400, 420); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-400, FLOOR - 20, 1400, 420);
  ctx.fillStyle = '#4f7fa0'; ctx.fillRect(1000, FLOOR - 20, 1600, 420);
}
// a simple world map: Europe/England top-left, India right, a dashed route between
function setWorldMap(ctx, t, k = 1) {
  corkBoard(ctx);
  ctx.fillStyle = '#e9f2f6'; rrect(ctx, 100, 50, 1720, 960, 14); fillStroke(ctx, '#cfe6ef', 6);
  path(ctx, [[300, 160], [700, 120], [900, 260], [860, 420], [640, 480], [420, 420], [280, 300]], true); fillStroke(ctx, '#f3ead2', 6);
  path(ctx, [[330, 200], [380, 180], [400, 250], [350, 290], [320, 250]], true); fillStroke(ctx, '#f7d23a', 5);
  path(ctx, [[640, 520], [1000, 480], [1080, 700], [900, 900], [700, 820], [620, 650]], true); fillStroke(ctx, '#f3ead2', 6);
  path(ctx, [[1200, 360], [1520, 340], [1560, 520], [1420, 760], [1340, 820], [1260, 640], [1180, 480]], true); fillStroke(ctx, '#f6c6c0', 6);
  tag(ctx, 360, 340, 'ENGLAND', 34); tag(ctx, 1380, 560, 'INDIA', 40);
  const pts = [[1330, 640], [1100, 900], [700, 940], [420, 700], [365, 260]];
  dashedPath(ctx, pts, k, '#e8413a');
}
// a market with three stalls (WOOL, LINEN, COTTON)
function stall(ctx, x, label, col, cloth) {
  line(ctx, x - 150, FLOOR, x - 150, FLOOR - 330, 12, '#5a3a22'); line(ctx, x + 150, FLOOR, x + 150, FLOOR - 330, 12, '#5a3a22');
  path(ctx, [[x - 190, FLOOR - 330], [x + 190, FLOOR - 330], [x + 160, FLOOR - 430], [x - 160, FLOOR - 430]], true); fillStroke(ctx, col, 6);
  rrect(ctx, x - 160, FLOOR - 170, 320, 50, 6); fillStroke(ctx, '#8a6a48', 6);
  for (let i = 0; i < 3; i++) { rrect(ctx, x - 130 + i * 90, FLOOR - 240, 80, 70, 10); fillStroke(ctx, cloth, 5); }
  tag(ctx, x, FLOOR - 470, label, 34);
}
// a spinning wheel turning at speed sp
function spinWheel(ctx, t, x, y, sp = 1, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  line(ctx, -90, 0, -40, -150, 10, '#5a3a22'); line(ctx, 90, 0, 40, -150, 10, '#5a3a22');
  ctx.save(); ctx.translate(0, -170); ctx.rotate(t * sp * 6); circle(ctx, 0, 0, 110); ctx.lineWidth = 10; ctx.strokeStyle = '#8a5a32'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK; circle(ctx, 0, 0, 118); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(ctx, 0, 0, Math.cos(a) * 110, Math.sin(a) * 110, 6, '#8a5a32'); } ctx.restore();
  circle(ctx, 0, -170, 16); fillStroke(ctx, '#5a3a22', 4);
  line(ctx, 110, -170, 220, -230, 8, '#5a3a22'); circle(ctx, 230, -236, 22); fillStroke(ctx, '#fbfbf6', 5);
  ctx.restore();
}
function setSpinRoom(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, [[0, '#c8a878'], [1, '#e0c49a']]); ctx.fillRect(-400, -400, 2800, FLOOR + 400);
  for (let x = -400; x < 2400; x += 200) line(ctx, x, -400, x, FLOOR, 8, 'rgba(90,58,34,.35)');
  rrect(ctx, 1300, 200, 300, 260, 6); fillStroke(ctx, '#bfe0f0', 8); line(ctx, 1450, 200, 1450, 460, 8); line(ctx, 1300, 330, 1600, 330, 8);
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-400, FLOOR, 2800, 400);
}
// a mill with a chimney that smokes; rise 0..1
function mill(ctx, t, x, rise, seed = 0) {
  if (rise <= 0) return; const h = 420 * easeOut(rise);
  ctx.fillStyle = '#a8503a'; ctx.fillRect(x - 160, FLOOR - h, 320, h); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x - 160, FLOOR - h, 320, h);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const wy = FLOOR - h + 40 + r * 90; if (wy < FLOOR - 40) { ctx.fillStyle = '#ffe09a'; ctx.fillRect(x - 130 + c * 76, wy, 44, 50); ctx.strokeRect(x - 130 + c * 76, wy, 44, 50); } }
  const ch = h + 200 * rise; ctx.fillStyle = '#8a3a2a'; ctx.fillRect(x + 90, FLOOR - ch, 50, ch - h + 10); ctx.strokeRect(x + 90, FLOOR - ch, 50, ch - h + 10);
  if (rise >= 1) for (let i = 0; i < 6; i++) { const u = ((t * .5 + i / 6 + seed * .13) % 1); circle(ctx, x + 115 + u * 120, FLOOR - ch - u * 260, 30 + u * 50); ctx.fillStyle = `rgba(90,90,100,${.5 * (1 - u)})`; ctx.fill(); }
}
// Rome: columns, a forum at the back, warm stone
function setRome(ctx, t) {
  vigSky(ctx, '#7ab8e8', '#f0e6cc');
  ctx.fillStyle = '#e8dcc0'; path(ctx, [[600, 300], [1000, 160], [1400, 300]], true); fillStroke(ctx, '#ece0c4', 6);
  ctx.fillStyle = '#e0d2b4'; ctx.fillRect(620, 300, 760, 340); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(620, 300, 760, 340);
  for (let i = 0; i < 6; i++) { rrect(ctx, 660 + i * 130, 320, 50, 320, 6); fillStroke(ctx, '#f4ecd8', 5); }
  for (const x of [120, 1800]) { rrect(ctx, x - 70, FLOOR - 1100, 140, 1100, 8); fillStroke(ctx, '#f4ecd8', 7); for (let k = -1; k <= 1; k++) line(ctx, x + k * 35, FLOOR - 1060, x + k * 35, FLOOR - 40, 4, 'rgba(160,140,110,.5)'); rrect(ctx, x - 95, FLOOR - 60, 190, 60, 6); fillStroke(ctx, '#e8dcc0', 6); }
  ctx.fillStyle = '#d8c8a8'; ctx.fillRect(-400, FLOOR, 2800, 400);
  for (let x = -400; x < 2400; x += 140) line(ctx, x, FLOOR, x - 60, FLOOR + 300, 4, 'rgba(120,100,70,.4)');
}
// prison bars dropping in front (k 0..1)
function bars(ctx, k, x0 = 600, x1 = 1320) {
  const y = lerp(-900, 0, easeIn(clamp(k)));
  for (let x = x0; x <= x1; x += 90) { line(ctx, x, y - 200, x, y + 1100, 22, '#3a3a40'); line(ctx, x, y - 200, x, y + 1100, 8, '#6a6a72'); }
  line(ctx, x0 - 40, y + 120, x1 + 40, y + 120, 26, '#3a3a40');
}
function golfClub(ctx, x, y, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); line(ctx, 0, 0, 0, -320, 12, '#8a8a92'); rrect(ctx, -10, 0, 70, 30, 10); fillStroke(ctx, '#6a6a72', 5); line(ctx, 0, -320, 0, -250, 22, '#3a2a1a'); ctx.restore(); }
function target(ctx, x, y, r = 110) { [['#fff', 1], ['#e8413a', .78], ['#fff', .56], ['#e8413a', .34], ['#f7d23a', .14]].forEach(([c, k]) => { circle(ctx, x, y, r * k); fillStroke(ctx, c, 5); }); line(ctx, x - 50, y + r, x - 80, y + r + 200, 10, '#5a3a22'); line(ctx, x + 50, y + r, x + 80, y + r + 200, 10, '#5a3a22'); }
function scroll(ctx, x, y, w, label, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -w / 2, -w * .65, w, w * 1.3, 6); fillStroke(ctx, '#efe0bc', 5);
  rrect(ctx, -w / 2 - 10, -w * .7, w + 20, 18, 9); fillStroke(ctx, '#d9c79a', 4); rrect(ctx, -w / 2 - 10, w * .62, w + 20, 18, 9); fillStroke(ctx, '#d9c79a', 4);
  text(ctx, label, 0, 8, w * .22, '#7a1f1f', INK, 0);
  ctx.restore();
}
function purse(ctx, x, y) { ellipse(ctx, x, y, 170, 130); fillStroke(ctx, '#8a5a32', 7); line(ctx, x - 90, y - 110, x + 90, y - 110, 12, '#5a3a22'); line(ctx, x - 40, y - 120, x - 70, y - 180, 6, '#5a3a22'); line(ctx, x + 40, y - 120, x + 70, y - 180, 6, '#5a3a22'); }
function crownNoFace(ctx, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  path(ctx, [[-120, 40], [-120, -60], [-70, -10], [0, -90], [70, -10], [120, -60], [120, 40]], true); fillStroke(ctx, '#f2c230', 7);
  rrect(ctx, -126, 20, 252, 40, 8); fillStroke(ctx, '#e0a820', 6);
  [-70, 0, 70].forEach((dx, i) => { circle(ctx, dx, 40, 11); fillStroke(ctx, ['#d6342c', '#2f6fd8', '#d6342c'][i], 4); });
  ctx.restore();
}

// ================= 4. Cotton (lines 48-56) =================
// 52. today: Bix looks down at his own T-shirt; a "100% COTTON" tag
const bixT = bix({ x: 900, flip: 1, autoTurn: false, turn: .2 });
bixT.pose(0, 'stand').face(0, 'calm').pose(L0(48) + .8, 'stand', { hands: { L: [.35, .3], R: [.45, .25] }, blend: .3 }).look(L0(48) + .8, [.1, .9]).face(L0(48) + 2.4, 'grin').emote(L0(48) + 2.5, '?', 1);
const c52 = camera([[cut(48), { x: 920, y: FLOOR - 280, z: 1.6 }], [cut(49), { x: 920, y: FLOOR - 300, z: 1.85 }]]);
shot(cut(48), cut(49), (ctx, lt, t) => {
  c52.apply(ctx, t); setTodayKitchen(ctx, t); bixT.draw(ctx, t);
  if (t > L0(48) + 2.4) tag(ctx, 1130, FLOOR - 430, '100% COTTON', 30);
}, { tr: 'whip', dir: 'right', meta: { change: true } });
cue(L0(48) + 2.4, 'pop', .4);
// 53a. 300 years ago: a ship at the dock, bales swing ashore on a rope
const tMap49 = L0(49) + 2.8;
const c53 = camera([[cut(49), { x: 1100, y: 500, z: 1.0 }], [tMap49, { x: 900, y: 560, z: 1.12 }]]);
shot(cut(49), tMap49, (ctx, lt, t) => {
  c53.apply(ctx, t); setDock(ctx, t);
  for (let i = 0; i < 4; i++) bale(ctx, 200 + i * 170, FLOOR - 20);
  const u = ((t - cut(49)) / 1.6) % 1, bx = lerp(1300, 820, u), by = FLOOR - 380 + Math.sin(u * Math.PI) * -80;
  line(ctx, 1400, FLOOR - 760, bx, by - 110, 5, '#5a3a22'); bale(ctx, bx, by);
}, { tr: 'whip', dir: 'left', meta: { kind: 'establish', change: true } });
// 53b. the map: a dashed route from India to England
const c53b = camera([[tMap49, { x: 900, y: 540, z: 1.0 }], [cut(50), { x: 860, y: 560, z: 1.08 }]]);
shot(tMap49, cut(50), (ctx, lt, t) => { c53b.apply(ctx, t); setWorldMap(ctx, t, clamp((t - tMap49 - .1) / 2.2)); }, { meta: { kind: 'map', change: true } });
cue(tMap49 + .1, 'swish', .4);
// 54. the market: shoppers leave the wool and linen stalls for the cotton stall
const tCrate = L0(50) + 4.4;
const shoppers = [0, 1, 2, 3].map(i => person({ x: 380 + i * 180, s: 300, cols: [['#e86fa3', '#3d7be8', '#f07a1e', '#7a4fc9'][i], ['#e86fa3', '#3d7be8', '#f07a1e', '#7a4fc9'][i]], hat: ['bun', 'cap', 'hair', 'ponytail'][i], hatCol: '#4a2c1a' }));
shoppers.forEach((p, i) => p.pose(0, 'stand').face(0, 'calm').pose(L0(50) + .8 + i * .3, 'walk').move(L0(50) + .8 + i * .3, L0(50) + 2.8 + i * .3, 1240 + i * 150, null, 'out').pose(L0(50) + 2.8 + i * .3, 'stand').face(L0(50) + 2.8 + i * .3, 'happy'));
const c54 = camera([[cut(50), { x: 820, y: 560, z: 1.05 }], [tCrate, { x: 1080, y: 560, z: 1.1 }]]);
shot(cut(50), tCrate, (ctx, lt, t) => {
  c54.apply(ctx, t); vigSky(ctx, '#9fd0ee', '#e6f1f2'); ctx.fillStyle = '#b9a888'; ctx.fillRect(-400, FLOOR, 2800, 400);
  stall(ctx, 320, 'WOOL', '#8a6a48', '#d8d0c0'); stall(ctx, 860, 'LINEN', '#6a8a6a', '#e8e4d4'); stall(ctx, 1500, 'COTTON', '#d6342c', '#f6c6c0');
  shoppers.forEach(p => p.draw(ctx, t));
}, { meta: { change: true } });
// 55. 1700: the law page and BANNED on a crate at the dock
const c55 = camera([[tCrate, { x: 960, y: 560, z: 1.2 }], [cut(51), { x: 960, y: 540, z: 1.35 }]]).hit(tCrate + .3, 14);
shot(tCrate, cut(51), (ctx, lt, t) => {
  c55.apply(ctx, t); setDock(ctx, t); for (let i = 0; i < 3; i++) bale(ctx, 520 + i * 200, FLOOR - 20, 0, 1.3);
  lawPage(ctx, t, tCrate, 1240, 400, 'ENGLAND', '1700', 300, .05);
  stamp(ctx, t, tCrate + .3, 'BANNED', 720, FLOOR - 160, '#e8413a', 80);
}, { meta: { change: true } });
cue(tCrate, 'thud', .6); cue(tCrate + .3, 'thud', .7);
// 56. 1721: a shop window full of cotton cloth; BANNED across the glass
const c56 = camera([[cut(51), { x: 960, y: 500, z: 1.1 }], [cut(52), { x: 960, y: 480, z: 1.25 }]]);
shot(cut(51), cut(52), (ctx, lt, t) => {
  c56.apply(ctx, t); ctx.fillStyle = '#7a4a34'; ctx.fillRect(-400, -400, 2800, 1900);
  rrect(ctx, 460, 160, 1000, 640, 10); fillStroke(ctx, '#3a2418', 14); ctx.fillStyle = '#f2e6cc'; ctx.fillRect(480, 180, 960, 600);
  for (let i = 0; i < 5; i++) { rrect(ctx, 530 + i * 180, 420, 150, 340, 16); fillStroke(ctx, ['#f6c6c0', '#c8e0f6', '#f7e39a', '#d8f0c8', '#f0d0f0'][i], 6); for (let j = 0; j < 4; j++) line(ctx, 545 + i * 180, 460 + j * 70, 665 + i * 180, 460 + j * 70, 4, 'rgba(0,0,0,.15)'); }
  ctx.fillStyle = 'rgba(200,230,255,.18)'; ctx.fillRect(480, 180, 960, 600);
  tag(ctx, 960, 110, '1721', 50);
  stamp(ctx, t, L0(51) + 1.6, 'BANNED', 960, 400, '#e8413a', 120);
}, { meta: { change: true } });
cue(L0(51) + 1.6, 'thud', .8);
// 57. the gap: raw cotton bales slip through a crack in a wall
const c57 = camera([[cut(52), { x: 960, y: 560, z: 1.15 }], [cut(53), { x: 1000, y: 560, z: 1.3 }]]);
shot(cut(52), cut(53), (ctx, lt, t) => {
  c57.apply(ctx, t); vigSky(ctx, '#9fd0ee', '#e6f1f2'); ctx.fillStyle = '#b9a888'; ctx.fillRect(-400, FLOOR, 2800, 400);
  for (let y = 0; y < FLOOR; y += 80) for (let x = 400 + (y / 80 % 2) * 70; x < 1520; x += 140) { if (Math.abs(x + 70 - 960) < 80 && y > 260 && y < 720) continue; rrect(ctx, x + 3, y + 3, 134, 74, 6); fillStroke(ctx, '#b8604a', 4); }
  path(ctx, [[930, 270], [990, 320], [960, 420], [1000, 520], [960, 640], [990, 720], [930, 720], [900, 600], [940, 500], [900, 400], [940, 300]], true); ctx.fillStyle = '#2a1a1a'; ctx.fill();
  for (let i = 0; i < 4; i++) { const u = clamp((t - L0(52) - 1.6 - i * .5) / 1.1); if (u > 0) bale(ctx, lerp(960, 1620 + i * 90, u), lerp(560, FLOOR - 10, u * u) - 160 * Math.sin(u * Math.PI), 1, lerp(.35, .9, u)); }
  if (t > L0(52) + 2.4) tag(ctx, 1500, 300, 'RAW COTTON', 40, '#c8f0c8');
}, { meta: { change: true } });
cue(L0(52) + 1.6, 'swish', .4);
// 58. the spinning room: Bix at a wheel that turns faster and faster
const bixW = bix({ x: 780, flip: 1, autoTurn: false, turn: .5 });
bixW.pose(0, 'sitChair', { hands: { L: [.8, .3], R: [.85, .35] } }).face(0, 'determined').pose(L0(54), 'sitChair', { hands: { L: [.8, .3], R: [.85, .35] } }).face(L0(54) + .5, 'happy');
for (let i = 1; i < 30; i++) bixW.pose(cut(53) + i * .25, 'sitChair', { hands: { L: [.8, .3], R: [.85, i % 2 ? .2 : .45] }, blend: .2 });
function spinScene(ctx, t, nWheels) {
  setSpinRoom(ctx, t);
  for (let i = 1; i <= nWheels; i++) spinWheel(ctx, t, 1100 + i * 260 - (i % 2) * 40, FLOOR - 120 * (i % 2), 1 + i * .3, .7);
  rrect(ctx, 700, FLOOR - 150, 140, 22, 6); fillStroke(ctx, '#5a3a22', 5);
  spinWheel(ctx, t, 1000, FLOOR, 1 + clamp((t - cut(53)) / 3) * 3); bixW.draw(ctx, t);
}
const c58 = camera([[cut(53), { x: 900, y: 620, z: 1.4 }], [cut(54), { x: 940, y: 600, z: 1.25 }]]);
shot(cut(53), cut(54), (ctx, lt, t) => { c58.apply(ctx, t); spinScene(ctx, t, 0); }, { tr: 'whip', dir: 'left', meta: { change: true } });
// 59. time-lapse: more wheels, a workshop
const c59 = camera([[cut(54), { x: 1100, y: 560, z: 1.1 }], [cut(55), { x: 1300, y: 520, z: .9 }]]);
shot(cut(54), cut(55), (ctx, lt, t) => { c59.apply(ctx, t); spinScene(ctx, t, Math.min(4, Math.floor((t - cut(54)) / .7) + 1)); }, { meta: { change: true } });
for (let i = 0; i < 4; i++) cue(cut(54) + i * .7, 'pop', .3);
// 60. 1774: mills rise, chimneys smoke, the camera cranes up
const tMill = L0(55) + 3.3;
const c60 = camera([[cut(55), { x: 960, y: 720, z: 1.2 }], [cut(56), { x: 960, y: 440, z: 1.0 }, 'inout']]);
function millTown(ctx, t) {
  vigSky(ctx, '#b8c4cc', '#e8e2d4'); ctx.fillStyle = '#9a8e7a'; ctx.fillRect(-400, FLOOR, 2800, 400);
  [260, 700, 1180, 1640].forEach((x, i) => mill(ctx, t, x, clamp((t - tMill - i * .35) / .6), i));
}
shot(cut(55), cut(56), (ctx, lt, t) => { c60.apply(ctx, t); millTown(ctx, t); const k = easeOut(clamp((t - tMill + .2) / .6)); calendar(ctx, lerp(960, 1720, k), lerp(430, 240, k), 'BAN ENDS', 1774, '', 0); }, { meta: { kind: 'wide', change: true } });
[0, 1, 2, 3].forEach(i => cue(tMill + i * .35, 'thud', .45));
// 61. Bix's idea hop in front of the mills: the ban built the very thing it tried to stop
const bixI = bix({ x: 900, flip: 1, autoTurn: false, turn: .15 });
const tHop = L0(56) + 1.9;
bixI.pose(0, 'think', { hands: { L: [.32, -.2] } }).face(0, 'calm').emote(L0(56) + .2, '?', 1.2)
  .pose(tHop - .2, 'pointUp', { blend: .15 }).face(tHop - .2, 'grin').emote(tHop - .2, 'idea', 1.3).jump(tHop, tHop + .45, 900, 70);
const c61 = camera([[cut(56), { x: 920, y: FLOOR - 300, z: 1.5 }], [cut(57), { x: 920, y: FLOOR - 320, z: 1.7 }]]);
shot(cut(56), cut(57), (ctx, lt, t) => { c61.apply(ctx, t); millTown(ctx, t + 5); bixI.draw(ctx, t); }, { meta: { change: true } });
cue(tHop - .2, 'ding', .5); cue(tHop + .45, 'step', .5);

// ================= 5. Purple in Rome (lines 57-60) =================
// 62. the board: MONEY slides aside, POWER drops in, a crown on a cushion
const c62 = camera([[cut(57), { x: 960, y: 540, z: 1.15 }], [cut(58), { x: 960, y: 520, z: 1.25 }]]);
shot(cut(57), cut(58), (ctx, lt, t) => {
  c62.apply(ctx, t); corkBoard(ctx);
  const sl = easeOut(clamp((t - L0(57) - .4) / .5)); reasonCard(ctx, t, -10, lerp(960, 520, sl), 420, 'MONEY', '#2f9a4a');
  reasonCard(ctx, t, L0(57) + 3.0, 1360, 420, 'POWER', '#7a2a8a');
  if (t > L0(57) + 3.3) { ellipse(ctx, 1360, 760, 200, 60); fillStroke(ctx, '#a8203a', 6); crownNoFace(ctx, 1360, 700, .9); }
}, { tr: 'whip', dir: 'right', meta: { change: true } });
cue(L0(57) + 3.0, 'thud', .7);
// 63-64. Rome: plain tunics, and two figures with the purple stripe
const romans = [0, 1, 2, 3, 4].map(i => person({ x: -200 - i * 230, s: 310, flip: 1, cols: ['#efe6d2', '#efe6d2'], scarf: i === 1 || i === 3 ? '#7a2a8a' : undefined, hat: ['hair', 'bun', 'hair', 'hair', 'ponytail'][i], hatCol: '#3a2618' }));
romans.forEach((p, i) => p.pose(0, 'walk').move(cut(58), cut(60), 2100 - i * 230, null, 'linear').face(0, i === 1 || i === 3 ? 'proud' : 'calm'));
const c63 = camera([[cut(58), { x: 700, y: 560, z: 1.05 }], [cut(59), { x: 1000, y: 560, z: 1.1 }]]);
shot(cut(58), cut(59), (ctx, lt, t) => { c63.apply(ctx, t); setRome(ctx, t); romans.forEach(p => p.draw(ctx, t)); if (t > L0(58) + 2.6) tag(ctx, 1450, 200, 'PURPLE = POWER', 40, '#e8c8f0'); }, { meta: { kind: 'establish', change: true } });
cue(L0(58) + 2.6, 'pop', .4);
// 64. close: follow a purple stripe through the crowd; who had the right
const c64 = camera([[cut(59), { x: 1100, y: FLOOR - 260, z: 1.6 }], [cut(60), { x: 1500, y: FLOOR - 260, z: 1.6 }]]);
shot(cut(59), cut(60), (ctx, lt, t) => {
  c64.apply(ctx, t); setRome(ctx, t); romans.forEach(p => p.draw(ctx, t));
  const x = romans[1].x(t); if (t > L0(59) + .5) tag(ctx, x, FLOOR - 470, 'SENATOR', 30, '#e8c8f0');
  const x3 = romans[3].x(t); if (t > L0(59) + 1.6) tag(ctx, x3, FLOOR - 470, 'JUDGE', 30, '#e8c8f0');
}, { meta: { change: true } });
// 65. Bix in a plain tunic on the bottom step of a rank ladder
const bixR = bix({ x: 640, flip: 1, autoTurn: false, turn: .3, cols: ['#efe6d2', '#efe6d2'] });
bixR.pose(0, 'stand').face(0, 'calm').look(L0(60) + .3, [.1, .9]).face(L0(60) + .3, 'sad').pose(L0(60) + 1.2, 'shrug', { blend: .25 }).look(L0(60) + 1.2, [.8, -.5]);
const c65 = camera([[cut(60), { x: 960, y: 560, z: 1.15 }], [cut(61), { x: 900, y: 580, z: 1.25 }]]);
shot(cut(60), cut(61), (ctx, lt, t) => {
  c65.apply(ctx, t); setRome(ctx, t);
  for (let i = 0; i < 4; i++) { rrect(ctx, 800 + i * 220, FLOOR - 60 - i * 120, 220, 60 + i * 120, 6); fillStroke(ctx, i === 3 ? '#b88ac8' : '#e4d8c0', 6); }
  tag(ctx, 1460, FLOOR - 560, 'TOP RANK', 34, '#e8c8f0');
  bixR.draw(ctx, t);
}, { meta: { change: true } });

// ================= 6. Football (lines 61-67) =================
const bixF = bix({ x: 300, flip: 1 });
bixF.pose(0, 'run').move(cut(61), cut(62), 1100, null, 'linear').face(0, 'laugh').pose(cut(62), 'stand').face(L0(62) + 1.2, 'shock');
const c66 = camera([[cut(61), { x: 600, y: 600, z: 1.1 }], [cut(62), { x: 1000, y: 600, z: 1.1 }]]);
const ballX = t => lerp(500, 1300, clamp((t - cut(61)) / (cut(62) - cut(61))));
shot(cut(61), cut(62), (ctx, lt, t) => {
  c66.apply(ctx, t); setMedievalStreet(ctx, t); bixF.draw(ctx, t);
  football(ctx, ballX(t), FLOOR - 40 - Math.abs(Math.sin(t * 5)) * 140, 36, t * 6);
}, { tr: 'whip', dir: 'left', meta: { change: true } });
// 67. a crier reads the 1314 scroll; the ball stops dead
const crier = person({ x: 1500, s: 330, flip: -1, cols: ['#2f6f8f', '#2f6f8f'], hat: 'cap', hatCol: '#a8203a' });
crier.pose(0, 'carry', { hands: { L: [.6, .1], R: [.66, .08] } }).face(0, 'shout').say(L0(62) + .2, L1(62) - .2);
const c67 = camera([[cut(62), { x: 1100, y: 580, z: 1.15 }], [cut(63), { x: 1200, y: 560, z: 1.3 }]]);
shot(cut(62), cut(63), (ctx, lt, t) => {
  c67.apply(ctx, t); setMedievalStreet(ctx, t); bixF.draw(ctx, t); football(ctx, 1240, FLOOR - 36, 36, 0); crier.draw(ctx, t);
  scroll(ctx, 1370, FLOOR - 160, 100, '1314', .05);
  if (t > L0(62) + 1.5) tag(ctx, 1500, FLOOR - 560, 'LONDON', 34);
}, { meta: { change: true } });
cue(L0(62) + .4, 'sting', .3);
// 68. 1363: prison bars slam down in front of a ball
const tBars = L0(63) + 2.6;
const c68 = camera([[cut(63), { x: 960, y: 600, z: 1.3 }], [cut(64), { x: 960, y: 580, z: 1.4 }]]).hit(tBars + .2, 20);
shot(cut(63), cut(64), (ctx, lt, t) => {
  c68.apply(ctx, t); setMedievalStreet(ctx, t); football(ctx, 960, FLOOR - 36, 46, 0);
  bars(ctx, (t - tBars) / .2); tag(ctx, 960, 230, '1363', 50);
}, { meta: { change: true } });
cue(tBars + .2, 'clank', .9);
// 69. Scotland 1457: Bix dribbles a ball down the street, it is stamped BANNED; he tries a golf swing, BANNED too
const T69 = L0(64);
const bix69 = bix({ x: 420, flip: 1, autoTurn: false, turn: .35, cols: ['#efe6d2', '#efe6d2'],
  prop(ctx, h) { const t = window.__t69 || 0; if (t > T69 + 2.0) { const up = clamp((t - T69 - 2.4) / .35), sw = clamp((t - T69 - 2.85) / .14); const a = lerp(lerp(-.75, 2.6, up * up * (3 - 2 * up)), -1.1, sw); ctx.save(); ctx.translate(h.R[0], h.R[1]); ctx.rotate(a); golfClub(ctx, 0, 300, 0); ctx.restore(); } } });
bix69.pose(0, 'run').move(cut(64), T69 + 1.5, 880, null, 'out').face(0, 'laugh')
  .pose(T69 + 1.55, 'stand').face(T69 + 1.65, 'shock').emote(T69 + 1.7, '!')
  .pose(T69 + 2.0, 'carry', { hands: { R: [.55, .25] } }).face(T69 + 2.0, 'determined')
  .pose(T69 + 2.4, 'reachUp', { hands: { R: [.25, -.3] } })
  .pose(T69 + 2.85, 'point', { blend: .14 })
  .pose(T69 + 3.3, 'shrug').face(T69 + 3.3, 'sad').emote(T69 + 3.4, 'sweat');
const ball69X = t => lerp(520, 1080, clamp((t - cut(64)) / (T69 + 1.5 - cut(64))) ** .8);
const c69 = camera([[cut(64), { x: 760, y: 600, z: 1.2 }], [T69 + 1.6, { x: 960, y: 600, z: 1.3 }], [cut(65), { x: 1000, y: 580, z: 1.45 }]]).hit(T69 + 1.6, 14).hit(T69 + 3.2, 14);
shot(cut(64), cut(65), (ctx, lt, t) => {
  c69.apply(ctx, t); setMedievalStreet(ctx, t); tag(ctx, 960, 200, 'SCOTLAND, 1457', 48);
  const bx = ball69X(t), rolling = t < T69 + 1.5;
  football(ctx, bx, FLOOR - 36 - (rolling ? Math.abs(Math.sin(t * 7)) * 60 : 0), 36, rolling ? t * 8 : 0);
  window.__t69 = t; bix69.draw(ctx, t);
  if (t > T69 + 1.6) stamp(ctx, t, T69 + 1.6, 'BANNED', bx + 60, FLOOR - 120, '#e8413a', 50);
  if (t > T69 + 3.2) stamp(ctx, t, T69 + 3.2, 'BANNED', 1130, FLOOR - 470, '#e8413a', 50);
}, { tr: 'zoom', meta: { change: true } });
cue(T69 + 1.6, 'stamp', .7); cue(T69 + 2.95, 'swish', .6); cue(T69 + 3.2, 'stamp', .7);
// 70. archery instead: boys over twelve line up at the targets
const archers = [0, 1, 2].map(i => person({ x: 420 + i * 260, s: 270, flip: 1, prop(ctx, h) { ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = '#6b4024'; ctx.beginPath(); ctx.arc(h.R[0] - 30, h.R[1], 70, -1.1, 1.1); ctx.stroke(); line(ctx, h.R[0] - 30 + 70 * Math.cos(1.1), h.R[1] - 70 * Math.sin(1.1), h.R[0] - 30 + 70 * Math.cos(1.1), h.R[1] + 70 * Math.sin(1.1), 3, '#ddd'); ctx.restore(); }, cols: [['#6a8a4a', '#8a6a3a', '#4a6a8a'][i], ['#6a8a4a', '#8a6a3a', '#4a6a8a'][i]], hat: 'hair', hatCol: '#4a2c1a' }));
archers.forEach((p, i) => p.pose(0, 'point', { hands: { R: [.95, .3], L: [.2, .35] } }).face(0, 'determined'));
const c70 = camera([[cut(65), { x: 900, y: 600, z: 1.1 }], [cut(66), { x: 1060, y: 600, z: 1.15 }]]);
shot(cut(65), cut(66), (ctx, lt, t) => {
  c70.apply(ctx, t); vigSky(ctx, '#9fd0ee', '#e6f1f2'); ctx.fillStyle = '#8ab86a'; ctx.fillRect(-400, FLOOR, 2800, 400);
  target(ctx, 1600, FLOOR - 320); archers.forEach(p => p.draw(ctx, t));
  const ax = lerp(1000, 1590, clamp((t - L0(65) - 1.8) / .3)); if (t > L0(65) + 1.8) line(ctx, ax - 90, FLOOR - 330, ax, FLOOR - 320, 8, '#5a3a22');
  if (t > L0(65) + 2.6) tag(ctx, 700, 260, 'EVERY MAN OVER 12', 40);
}, { meta: { change: true } });
cue(L0(65) + 2.1, 'thud', .5);
// 71. the scrolls pile up: more than thirty bans, 1314 to 1667
const c71 = camera([[cut(66), { x: 960, y: 560, z: 1.0 }], [cut(67), { x: 960, y: 540, z: 1.12 }]]);
shot(cut(66), cut(67), (ctx, lt, t) => {
  c71.apply(ctx, t); corkBoard(ctx); const R = rng(41);
  const n = Math.floor(clamp((t - L0(66) - .3) / 5) * 31);
  for (let i = 0; i < n; i++) { const yr = Math.round(lerp(1314, 1667, i / 30)); scroll(ctx, 260 + R() * 1400, 220 + R() * 640, 130, String(yr), (R() - .5) * .5); }
  ctx.save(); rrect(ctx, 1500, 860, 340, 140, 20); ctx.fillStyle = 'rgba(20,20,30,.82)'; ctx.fill(); ctx.restore();
  text(ctx, n >= 31 ? '30+' : String(n), 1670, 960, 90, '#fff', INK, 0);
  if (window.__BOX) __BOX.push({ type: 'label', name: 'count', x0: 1500, x1: 1840, y0: 860, y1: 1000 });
}, { meta: { change: true } });
for (let i = 0; i < 10; i++) cue(L0(66) + .3 + i * .5, 'tick', .3);
// 72. Bix keeps kicking the ball past every scroll
const bixF2 = bix({ x: -200, flip: 1 });
bixF2.pose(0, 'run', { rate: 1.1 }).move(cut(67), cut(68), 2000, null, 'linear').face(0, 'laugh');
const c72 = camera([[cut(67), { x: 850, y: 600, z: 1.1 }], [cut(68), { x: 1230, y: 600, z: 1.1 }]]);
shot(cut(67), cut(68), (ctx, lt, t) => {
  c72.apply(ctx, t); setMedievalStreet(ctx, t);
  [[120, FLOOR - 160, '1314'], [520, FLOOR - 170, '1363'], [1300, FLOOR - 160, '1477'], [1700, FLOOR - 180, '1667']].forEach(([x, y, l], i) => scroll(ctx, x, y, 120, l, (i % 2 ? .06 : -.05)));
  bixF2.draw(ctx, t); const bx = bixF2.x(t) + 150; football(ctx, bx, FLOOR - 40 - Math.abs(Math.sin(t * 6)) * 110, 36, t * 8);
  particles(ctx, t, Object.assign({}, FX.dust, { t0: cut(67), x: bixF2.x(t), y: FLOOR, n: 6, s: .4 }));
}, { meta: { change: true } });

// ================= 7. Christmas (lines 68-73) =================
// 73. a warm door with a wreath; snow falls
const c73 = camera([[cut(68), { x: 950, y: 520, z: 1.0 }], [cut(69), { x: 950, y: 560, z: 1.3 }, 'inout']]);
shot(cut(68), cut(69), (ctx, lt, t) => { c73.apply(ctx, t); setSnowStreet(ctx, t); wreath(ctx, 950, FLOOR - 300); }, { tr: 'whip', dir: 'right', meta: { kind: 'establish', change: true } });
cue(cut(68) + .2, 'ding', .3);
// 74. 1647: a Puritan officer (a generic figure, not a real person) lifts the wreath off the door and carries it away; BANNED
const tPull = L0(69) + 1.4;
const puritan = person({ x: 1700, s: 380, flip: -1, cols: ['#2a2a2e', '#2a2a2e'], pants: '#2a2a2e', hat: 'tophat', hatCol: '#1a1a1e' });
puritan.pose(0, 'walk').face(0, 'determined').move(cut(69), tPull - .35, 1080, null, 'out').pose(tPull - .35, 'stand')
  .grip(tPull - .3, tPull + .2, 'L', t => [950 + 60 * clamp((t - tPull) / .2), FLOOR - 300], .15)
  .pose(tPull + .2, 'walk').move(tPull + .3, tPull + 2.0, 2000, null, 'in')
  .face(tPull + .2, 'smirk')
  .prop(tPull, cut(70), (ctx, h, fl, t) => wreath(ctx, h.L[0] - 30, h.L[1] + 10, 54));
const c74 = camera([[cut(69), { x: 950, y: 600, z: 1.5 }], [cut(70), { x: 950, y: 580, z: 1.4 }]]).hit(L0(69) + 2.6, 12);
shot(cut(69), cut(70), (ctx, lt, t) => {
  c74.apply(ctx, t); setSnowStreet(ctx, t);
  if (t < tPull) wreath(ctx, 950, FLOOR - 300);
  puritan.draw(ctx, t);
  tag(ctx, 950, 330, '1647', 48);
  stamp(ctx, t, L0(69) + 2.6, 'BANNED', 950, 790, '#e8413a', 100);
}, { meta: { change: true } });
cue(tPull, 'whoosh', .5); cue(L0(69) + 2.6, 'thud', .8);
// 75. the crowd brings out footballs; Bix heads one
const fans = [0, 1, 2, 3].map(i => person({ x: [220, 560, 1380, 1720][i], s: 300, flip: i % 2 ? -1 : 1, cols: [['#6a3a5a', '#3a5a6a', '#5a6a3a', '#6a5a3a'][i], ['#6a3a5a', '#3a5a6a', '#5a6a3a', '#6a5a3a'][i]], hat: ['cap', 'hair', 'bun', 'cap'][i], hatCol: '#2a2a2a' }));
fans.forEach((p, i) => p.pose(0, 'cheerJump', { rate: .8 + i * .1 }).face(0, 'laugh'));
const bixX = bix({ x: 960, flip: 1, autoTurn: false, turn: .3 });
const tHead = L0(70) + 2.8;
bixX.pose(0, 'stand').face(0, 'grin').jump(tHead - .3, tHead + .3, 960, 90).face(tHead, 'laugh');
const c75 = camera([[cut(70), { x: 960, y: 560, z: 1.05 }], [cut(71), { x: 960, y: 500, z: 1.2 }]]);
shot(cut(70), cut(71), (ctx, lt, t) => {
  c75.apply(ctx, t); setSnowStreet(ctx, t); fans.forEach(p => p.draw(ctx, t)); bixX.draw(ctx, t);
  [0, 1, 2].forEach(i => { const u = ((t - cut(70)) * .5 + i / 3) % 1; football(ctx, lerp(100, 1800, u), FLOOR - 300 - 400 * Math.sin(u * Math.PI), 32, t * 5 + i); });
  const hu = clamp((t - tHead + .6) / .6), hy = t < tHead ? lerp(-100, FLOOR - 560, hu) : FLOOR - 560 - (t - tHead) * 900;
  football(ctx, 980, hy, 34, t * 7);
}, { meta: { change: true } });
cue(tHead, 'boing', .5); cue(L0(70) + 1.2, 'cheer', .35);
// 76. across the ocean: Boston, 1659
const c76 = camera([[cut(71), { x: 1300, y: 460, z: 1.1 }], [cut(72), { x: 1500, y: 460, z: 1.5 }, 'inout']]);
shot(cut(71), cut(72), (ctx, lt, t) => {
  c76.apply(ctx, t); mapNA(ctx, t, {});
  pin(ctx, 1600, 455); if (t > L0(71) + 1.6) tag(ctx, 1500, 540, 'BOSTON, 1659', 36);
  stamp(ctx, t, L0(71) + 2.6, 'BANNED', 1560, 380, '#e8413a', 56);
}, { tr: 'zoom', meta: { kind: 'map', change: true } });
cue(L0(71) + 2.6, 'thud', .6);
// 77. a purse: five shillings counted out
const c77 = camera([[cut(72), { x: 960, y: 560, z: 1.15 }], [cut(73), { x: 960, y: 540, z: 1.3 }]]);
shot(cut(72), cut(73), (ctx, lt, t) => {
  c77.apply(ctx, t); ctx.fillStyle = '#6b4a30'; ctx.fillRect(-400, -400, 2800, 1900); for (let y = -400; y < 1500; y += 120) line(ctx, -400, y, 2400, y, 4, 'rgba(0,0,0,.2)');
  purse(ctx, 560, 640);
  const n = Math.min(5, Math.floor(clamp((t - L0(72) - .6) / 2.2) * 5.99));
  for (let i = 0; i < n; i++) coin(ctx, 900 + i * 170, 640, 64, 's');
  if (t > L0(72) + 2.8) tag(ctx, 1240, 400, '5 SHILLINGS', 48);
}, { meta: { change: true } });
for (let i = 0; i < 5; i++) cue(L0(72) + .6 + i * .44, 'tick', .5);
// 78. 1660: a crown rises like the sun; the wreath goes back up; Bix cheers
const bixY = bix({ x: 640, flip: 1, autoTurn: false, turn: .2 });
bixY.pose(0, 'stand').face(0, 'calm').pose(L0(73) + 2.4, 'cheerJump').face(L0(73) + 2.4, 'laugh').emote(L0(73) + 2.5, 'love', 1.4);
const c78 = camera([[cut(73), { x: 950, y: 600, z: 1.1 }], [cut(74), { x: 950, y: 480, z: 1.0 }]]);
shot(cut(73), cut(74), (ctx, lt, t) => {
  c78.apply(ctx, t); setSnowStreet(ctx, t);
  const r = easeOut(clamp((t - L0(73) - .4) / 2)); glow(ctx, 1500, lerp(900, 180, r), 360, '255,220,120', .6 * r); crownNoFace(ctx, 1500, lerp(900, 180, r), .8);
  const w = clamp((t - L0(73) - 1.8) / .4); if (w > 0) wreath(ctx, 950, lerp(-200, FLOOR - 300, backOut(w)));
  bixY.draw(ctx, t);
  if (t > L0(73) + 1.0) tag(ctx, 400, 200, '1660', 48);
}, { meta: { change: true } });
cue(L0(73) + .4, 'riser', .35); cue(L0(73) + 2.2, 'ding', .5);
