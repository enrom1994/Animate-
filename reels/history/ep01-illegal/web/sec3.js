// Sections 4-7: cotton (lines 48-56; lines 57-60, Rome, were cut), football (61-67), Christmas (68-73).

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
  mapSheet(ctx, () => { land(ctx, GEO_WORLD.land, '#f3ead2', 3, '#8f8776'); land(ctx, GEO_WORLD.IND, '#f4b8b0', 5); land(ctx, GEO_WORLD.ENG, '#f7d23a', 4); });
  // the sea route of the time: down past India's coast, round the Cape of Good Hope, up the Atlantic to the Channel
  const pts = [[72.3, 19.5], [66, 10], [59, -4], [55, -18], [46, -30], [34, -36.5], [22, -38], [13, -34], [3, -20], [-10, -4], [-20, 9], [-21, 22], [-16, 36], [-11, 45], [-5.6, 49.2]].map(p => geoWorld(...p));
  pin(ctx, ...pts[0]); tag(ctx, ...geoWorld(93, 24), 'INDIA', 40); tag(ctx, ...geoWorld(-19, 55), 'ENGLAND', 36);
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
// while it is being built: floor by floor, behind a timber scaffold, with dust at each new floor
function mill(ctx, t, x, rise, seed = 0) {
  if (rise <= 0) return; const fq = Math.min(3.999, rise * 4), fr = fq % 1, h = rise >= 1 ? 420 : 105 * (Math.floor(fq) + backOut(clamp(fr * 2.4)));
  if (rise < 1) {
    for (const sx of [-200, -70, 70, 200]) line(ctx, x + sx, FLOOR, x + sx, FLOOR - 105 * Math.min(4.6, Math.ceil(fq + .01) + .6), 12, '#b98a50');
  }
  ctx.fillStyle = '#a8503a'; ctx.fillRect(x - 160, FLOOR - h, 320, h); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x - 160, FLOOR - h, 320, h);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const wy = FLOOR - h + 40 + r * 90; if (wy < FLOOR - 40) { ctx.fillStyle = '#ffe09a'; ctx.fillRect(x - 130 + c * 76, wy, 44, 50); ctx.strokeRect(x - 130 + c * 76, wy, 44, 50); } }
  if (rise < 1) {
    for (let k = 1; k <= Math.ceil(fq); k++) line(ctx, x - 215, FLOOR - 105 * k + 6, x + 215, FLOOR - 105 * k + 6, 12, '#d3a263');
    const du = clamp(fr / .8); for (let i = 0; i < 6; i++) { circle(ctx, x - 190 + i * 76, FLOOR - h - 10 - 40 * du, 22 + 26 * du); ctx.fillStyle = `rgba(225,205,175,${.6 * (1 - du)})`; ctx.fill(); }
  }
  const ch = h + 200 * rise; ctx.fillStyle = '#8a3a2a'; ctx.fillRect(x + 90, FLOOR - ch, 50, ch - h + 10); ctx.strokeRect(x + 90, FLOOR - ch, 50, ch - h + 10);
  if (rise >= 1) for (let i = 0; i < 6; i++) { const u = ((t * .5 + i / 6 + seed * .13) % 1); circle(ctx, x + 115 + u * 120, FLOOR - ch - u * 260, 30 + u * 50); ctx.fillStyle = `rgba(90,90,100,${.5 * (1 - u)})`; ctx.fill(); }
}
// prison bars dropping in front (k 0..1)
function bars(ctx, k, x0 = 600, x1 = 1320) {
  const y = lerp(-1300, 0, easeIn(clamp(k)));
  for (let x = x0; x <= x1; x += 90) { line(ctx, x, y - 200, x, y + 1100, 22, '#3a3a40'); line(ctx, x, y - 200, x, y + 1100, 8, '#6a6a72'); }
  line(ctx, x0 - 40, y + 120, x1 + 40, y + 120, 26, '#3a3a40');
}
function golfClub(ctx, x, y, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); line(ctx, 0, 0, 0, -320, 12, '#8a8a92'); rrect(ctx, -10, 0, 70, 30, 10); fillStroke(ctx, '#6a6a72', 5); line(ctx, 0, -320, 0, -250, 22, '#3a2a1a'); ctx.restore(); }
function target(ctx, x, y, r = 110) { [['#fff', 1], ['#e8413a', .78], ['#fff', .56], ['#e8413a', .34], ['#f7d23a', .14]].forEach(([c, k]) => { circle(ctx, x, y, r * k); fillStroke(ctx, c, 5); }); line(ctx, x - 50, y + r, x - 80, y + r + 200, 10, '#5a3a22'); line(ctx, x + 50, y + r, x + 80, y + r + 200, 10, '#5a3a22'); }
// only years a source names go on a scroll; an undated ban is a scroll of plain writing
const BAN_YEARS = { 0: '1314', 4: '1363', 20: '1548', 30: '1667' };
function scroll(ctx, x, y, w, label, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -w / 2, -w * .65, w, w * 1.3, 6); fillStroke(ctx, '#efe0bc', 5);
  rrect(ctx, -w / 2 - 10, -w * .7, w + 20, 18, 9); fillStroke(ctx, '#d9c79a', 4); rrect(ctx, -w / 2 - 10, w * .62, w + 20, 18, 9); fillStroke(ctx, '#d9c79a', 4);
  // every one of them bans the same thing: a ball, crossed out
  const by = label ? -w * .16 : -w * .06, q = w * .3; football(ctx, 0, by, w * .24, .3); line(ctx, -q, by - q, q, by + q, w * .075, '#d6342c'); line(ctx, q, by - q, -q, by + q, w * .075, '#d6342c');
  if (label) text(ctx, label, 0, w * .4, w * .24, '#7a1f1f', INK, 0); else line(ctx, -w * .3, w * .42, w * .3, w * .42, 5, '#8a7a5a');
  ctx.restore();
}
// a drawstring money bag: a ruffled mouth, a tied neck, a round belly
function purse(ctx, x, y) {
  ctx.beginPath(); ctx.moveTo(x - 52, y - 90); ctx.bezierCurveTo(x - 210, y - 40, x - 215, y + 150, x - 90, y + 160); ctx.lineTo(x + 90, y + 160); ctx.bezierCurveTo(x + 215, y + 150, x + 210, y - 40, x + 52, y - 90);
  ctx.lineTo(x + 100, y - 175); ctx.quadraticCurveTo(x + 66, y - 158, x + 40, y - 182); ctx.quadraticCurveTo(x + 10, y - 160, x - 14, y - 184); ctx.quadraticCurveTo(x - 50, y - 158, x - 100, y - 175); ctx.closePath(); fillStroke(ctx, '#8a5a32', 7);
  for (const d of [-1, 1]) line(ctx, x + d * 24, y - 70, x + d * 60, y + 10, 5, '#5a3a22');
  line(ctx, x - 58, y - 90, x + 58, y - 90, 15, '#e0a820'); line(ctx, x + 40, y - 88, x + 92, y - 30, 8, '#e0a820'); line(ctx, x + 46, y - 88, x + 116, y - 56, 8, '#e0a820');
}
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
  if (t > L0(48) + 2.4) tag(ctx, 1200, FLOOR - 240, '100% COTTON', 34);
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
const c53b = camera([[tMap49, { x: 1060, y: 540, z: 1.14 }], [cut(50), { x: 880, y: 545, z: 1.1 }, 'inout']]);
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
  ctx.fillStyle = '#2a1a1a'; ctx.fillRect(560, 330, 800, FLOOR - 400);
  for (let y = 0; y < FLOOR; y += 80) for (let x = 400 + (y / 80 % 2) * 70; x < 1520; x += 140) { if (Math.abs(x + 70 - 960) < 150 && y > 380 && y < FLOOR - 160) continue; rrect(ctx, x + 3, y + 3, 134, 74, 6); fillStroke(ctx, '#b8604a', 4); }
  // each bale comes up out of the dark inside the hole, hops through it, drops to the ground in front and rolls aside
  for (let i = 0; i < 4; i++) {
    const u = (t - L0(52) - .9 - i * .65); if (u < 0) continue;
    const a = clamp(u / .45), b = clamp((u - .45) / .35), c = easeOut(clamp((u - .8) / .5)), dir = i % 2 ? 1 : -1;
    const x = 960 + dir * c * (230 + 130 * Math.floor(i / 2) * 1.6), y = lerp(690, FLOOR + 70, b * b) - 60 * Math.sin(a * Math.PI) * (b ? 0 : 1);
    ctx.save(); if (b <= 0) ctx.globalAlpha = clamp(a * 2.5); bale(ctx, x, y, 1, lerp(.3, .85, easeOut(a)) + .4 * b); ctx.restore();
  }
  if (t > L0(52) + 2.4) tag(ctx, 1500, 300, 'RAW COTTON', 40, '#c8f0c8');
}, { meta: { change: true } });
[0, 1, 2, 3].forEach(i => cue(L0(52) + 1.7 + i * .65, 'thud', .35));
// 58. the spinning room: Bix at a wheel that turns faster and faster
const bixW = bix({ x: 780, flip: 1, autoTurn: false, turn: .5 });
bixW.pose(0, 'sitChair', { hands: { L: [.8, .3], R: [.85, .35] } }).face(0, 'determined').pose(L0(54), 'sitChair', { hands: { L: [.8, .3], R: [.85, .35] } }).face(L0(54) + .5, 'happy');
for (let i = 1; i < 30; i++) bixW.pose(cut(53) + i * .25, 'sitChair', { hands: { L: [.8, .3], R: [.85, i % 2 ? .2 : .45] }, blend: .2 });
function spinScene(ctx, t, nWheels) {
  setSpinRoom(ctx, t);
  for (let i = 1; i <= nWheels; i++) spinWheel(ctx, t, 1090 + i * 280, FLOOR, 1 + i * .3, .72);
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
const tMill = cut(55) + .15;
const c60 = camera([[cut(55), { x: 960, y: 620, z: 1.15 }], [cut(56), { x: 960, y: 440, z: 1.0 }, 'inout']]);
function millTown(ctx, t) {
  vigSky(ctx, '#b8c4cc', '#e8e2d4'); ctx.fillStyle = '#9a8e7a'; ctx.fillRect(-400, FLOOR, 2800, 400);
  [260, 700, 1180, 1640].forEach((x, i) => mill(ctx, t, x, clamp((t - tMill - i * .75) / 1.5), i));
}
// two builders hammering at the foot of the walls; each strike has its sound
const STRIKE = .62, tDone = tMill + 3 * .75 + 1.45, builders = [[470, 1, '#c98a2a'], [1420, -1, '#4a7a9a']].map(([x, fl, c], i) => {
  const at = t => { const u = ((t - cut(55) - i * .31) % STRIKE + STRIKE) % STRIKE / STRIKE; return t > tDone ? 1 : u < .72 ? easeOut(u / .72) : 1 - ((u - .72) / .28) ** 2; };   // 1 = hammer raised, 0 = the blow
  const p = person({ name: 'builder' + i, x, s: 300, flip: fl, cols: [c, c], hat: i ? 'beret' : 'hair', hatCol: i ? '#5a4632' : '#3a2618', smear: false });
  p.prop(0, 1e9, (ctx, h, f, t) => { const a = lerp(.32, -1.25, at(t)); ctx.save(); ctx.translate(h.R[0], h.R[1]); ctx.scale(fl, 1); ctx.rotate(a); line(ctx, -14, 0, 74, 0, 14, '#8a5a32'); rrect(ctx, 62, -32, 32, 64, 6); fillStroke(ctx, '#7a7f88', 5); ctx.restore(); });
  p.face(0, 'determined').pose(0, 'stand', { hands: { L: [.4, .5], R: [.72, .3] }, lean: .08 }).grip(0, tDone, 'R', t => [x + fl * lerp(92, 74, at(t)), FLOOR - lerp(176, 232, at(t))], .15)
    .pose(tDone, 'cheer', { blend: .2 }).face(tDone, 'laugh');
  for (let n = 0; n < 12; n++) { const tn = cut(55) + i * .31 + n * STRIKE; if (tn > cut(55) + .2 && tn < tDone) cue(tn, 'hammer', i ? .4 : .5); }
  return p;
});
// the timber frame each of them is nailing together
function timberFrame(ctx, x, fl) { for (const d of [128, 214]) line(ctx, x + fl * d, FLOOR, x + fl * d, FLOOR - 104, 18, '#b98a50'); line(ctx, x + fl * 134, FLOOR - 20, x + fl * 208, FLOOR - 92, 12, '#c99a5c'); rrect(ctx, Math.min(x + fl * 104, x + fl * 238), FLOOR - 122, 134, 24, 4); fillStroke(ctx, '#d3a263', 5); }
cue(cut(55) + .02, 'build', .8);
shot(cut(55), cut(56), (ctx, lt, t) => { c60.apply(ctx, t); millTown(ctx, t); timberFrame(ctx, 470, 1); timberFrame(ctx, 1420, -1); builders.forEach(p => p.draw(ctx, t)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(1770, 180); ctx.scale(1.1, 1.1); calendar(ctx, 0, 0, 'BAN ENDS', 1774, '', 0); ctx.restore(); }, { meta: { kind: 'wide', change: true } });
// 61. Bix's idea hop in front of the mills: the ban built the very thing it tried to stop
const bixI = bix({ x: 900, flip: 1, autoTurn: false, turn: .15 });
const tHop = L0(56) + 1.9;
bixI.pose(0, 'think', { hands: { L: [.32, -.2] } }).face(0, 'calm').emote(L0(56) + .2, '?', 1.2)
  .pose(tHop - .2, 'pointUp', { blend: .15 }).face(tHop - .2, 'grin').emote(tHop - .2, 'idea', 1.3).jump(tHop, tHop + .45, 900, 70);
const c61 = camera([[cut(56), { x: 920, y: FLOOR - 300, z: 1.5 }], [cut(61), { x: 920, y: FLOOR - 320, z: 1.7 }]]);
shot(cut(56), cut(61), (ctx, lt, t) => { c61.apply(ctx, t); millTown(ctx, t + 5); bixI.draw(ctx, t); }, { meta: { change: true } });
cue(tHop - .2, 'ding', .5); cue(tHop + .45, 'step', .5);

// ================= 6. Football (lines 61-67) =================
// the kings are generic figures (a crown and a robe, no likeness of a real person): each one differs in robe and beard, and each one acts
const king = (o) => person(Object.assign({ name: 'king', s: 380, hat: 'crown', robe: '#7a1f3a', cols: ['#a8324a', '#a8324a'], pants: '#3a2a3a', beard: '#7a4a2a', autoTurn: false, turn: .3 }, o));
const villager = (i, o) => person(Object.assign({ name: 'vil' + i, s: [325, 340, 315, 335, 320][i % 5], cols: [['#8a5a3a', '#8a5a3a'], ['#6a7a3a', '#6a7a3a'], ['#7a4a5a', '#7a4a5a'], ['#4a6a7a', '#4a6a7a'], ['#a07a3a', '#a07a3a']][i % 5], pants: '#5a4632', shoes: '#4a3222', hat: ['hair', 'beret', 'bun', 'hair', 'spiky'][i % 5], hatCol: ['#4a2c1a', '#6a3a2a', '#7a4a22', '#2a1a12', '#8a5a2a'][i % 5] }, o));
const soldier = (o) => person(Object.assign({ name: 'guard', s: 370, cols: ['#8a8f9a', '#8a8f9a'], pants: '#3a3a44', hat: 'helmet', hatCol: '#a4a9b4' }, o));
function halberd(ctx, x, y) { line(ctx, x, y - 330, x, y + 128, 12, '#6b4024'); path(ctx, [[x - 10, y - 330], [x, y - 420], [x + 10, y - 330]], true); fillStroke(ctx, '#c4c9d2', 5); path(ctx, [[x + 6, y - 320], [x + 62, y - 336], [x + 54, y - 250], [x + 6, y - 266]], true); fillStroke(ctx, '#c4c9d2', 5); }
// a kick with the right foot: wind up, strike at tk, recover
const kick = (p, tk, land = 'stand') => p.pose(tk - .24, 'stand', { feet: { L: [-.05, .98], R: [-.62, .72] }, hands: { L: [.5, .4], R: [-.5, .5] }, lean: .1, blend: .16 }).pose(tk - .05, 'stand', { feet: { L: [-.08, .98], R: [.84, .5] }, hands: { L: [-.6, .3], R: [.45, .5] }, lean: -.2, blend: .08 }).pose(tk + .3, land, { blend: .25 });
const arcBall = (t, t0, t1, x0, x1, h, y = FLOOR - 36) => { const u = clamp((t - t0) / (t1 - t0)); return [lerp(x0, x1, u), y - h * 4 * u * (1 - u)]; };
// 66. a street game: two sides chase one ball, Bix gets there first and kicks it over their heads
const tK1 = cut(61) + 1.15;
const bixF = bix({ x: 420, flip: 1 });
bixF.pose(0, 'run').move(cut(61) - .3, tK1 - .3, 900, null, 'linear').face(0, 'laugh'); kick(bixF, tK1); bixF.face(tK1 + .1, 'grin');
const team = [villager(0, { x: 240 }), villager(1, { x: 1540, flip: -1 }), villager(2, { x: 1720, flip: -1 }), villager(4, { x: 40 })];
[[0, 610], [3, 400]].forEach(([i, x]) => team[i].pose(0, 'run').move(cut(61) - .3, cut(62) + .2, x, null, 'linear').face(0, 'laugh'));
team[1].pose(0, 'run').move(cut(61) - .3, tK1 - .1, 1340, null, 'linear').face(0, 'determined').face(tK1, 'shock').jump(tK1 + .15, tK1 + .65, 1360, 80);
team[2].pose(0, 'run').move(cut(61) - .3, cut(62), 1600, null, 'linear').face(0, 'laugh').look(tK1, [0, -.8]);
const c66 = camera([[cut(61), { x: 860, y: 610, z: 1.15 }], [cut(62), { x: 1080, y: 590, z: 1.12 }]]);
shot(cut(61), cut(62), (ctx, lt, t) => {
  c66.apply(ctx, t); setMedievalStreet(ctx, t); team.forEach(p => p.draw(ctx, t)); bixF.draw(ctx, t);
  const b = t < tK1 ? [lerp(620, 1035, clamp((t - cut(61) + .3) / (tK1 - cut(61) + .3))), FLOOR - 36 - Math.abs(Math.sin(t * 7)) * 26] : arcBall(t, tK1, tK1 + 1.3, 1035, 1900, 540);
  football(ctx, b[0], b[1], 36, t * 8);
}, { tr: 'whip', dir: 'left', meta: { change: true } });
cue(tK1, 'hit', .55); cue(cut(61) + .2, 'crowd', .35);
// 67. 1314: the mayor reads the ban out loud; Bix and his friends stop dead
const tDeed = L0(62) + 2.55, tKing1 = L0(62) + 3.3;
const mayor = person({ name: 'mayor', x: 1330, y: FLOOR - 90, s: 380, flip: -1, hat: 'beret', hatCol: '#2f4f8f', robe: '#2f4f8f', cols: ['#d8c08a', '#d8c08a'], pants: '#3a2a3a', chain: true, autoTurn: false, turn: .4 });
mayor.pose(0, 'carry', { hands: { L: [.62, .12], R: [.74, .1] } }).face(0, 'shout').say(L0(62) + .1, tKing1).look(0, [.3, .3]);
mayor.prop(0, 1e9, (ctx, h, fl, t) => { banNotice(ctx, t, h.R[0] - 82, h.R[1] - 30, 170, tDeed); ctx.fillStyle = INK; rrect(ctx, h.R[0] - 20, h.R[1] - 15, 34, 28, 12); ctx.fill(); });
const bix67 = bix({ x: 700, flip: 1, autoTurn: false, turn: .5 });
bix67.pose(0, 'stand').face(0, 'happy').face(tDeed - .3, 'shock').emote(tDeed - .25, '!', 1);
const mates = [villager(0, { x: 470, name: 'm0' }), villager(2, { x: 270, name: 'm1' })];
mates.forEach((p, i) => p.pose(0, 'stand').face(0, 'calm').face(tDeed + i * .12, 'sad'));
// the notice he holds: a ball crossed out
function banNotice(ctx, t, x, y, w, tx) {
  ctx.save(); ctx.translate(x, y); rrect(ctx, -w / 2, -w * .62, w, w * 1.24, 6); fillStroke(ctx, '#f3e6c4', 5);
  for (const yy of [-w * .68, w * .58]) { rrect(ctx, -w / 2 - 12, yy, w + 24, 20, 10); fillStroke(ctx, '#d9c79a', 4); }
  football(ctx, 0, 0, w * .27, .3); const k = clamp((t - tx) / .18); if (k > 0) { const q = w * .38; line(ctx, -q, -q, -q + 2 * q * Math.min(1, k * 2), -q + 2 * q * Math.min(1, k * 2), 15, '#d6342c'); if (k > .5) line(ctx, q, -q, q - 2 * q * (k * 2 - 1), -q + 2 * q * (k * 2 - 1), 15, '#d6342c'); }
  ctx.restore();
}
const c67 = camera([[cut(62), { x: 860, y: 560, z: 1.2 }], [tKing1, { x: 960, y: 560, z: 1.34 }]]).hit(tDeed, 10);
shot(cut(62), tKing1, (ctx, lt, t) => {
  c67.apply(ctx, t); setMedievalStreet(ctx, t);
  rrect(ctx, 1180, FLOOR - 90, 300, 90, 8); fillStroke(ctx, '#8a5a32', 7); line(ctx, 1184, FLOOR - 45, 1476, FLOOR - 45, 5, '#5a3a22');
  mates.forEach(p => p.draw(ctx, t)); football(ctx, 860, FLOOR - 36, 36, .4); bix67.draw(ctx, t);
  mayor.draw(ctx, t);
  pinTag(ctx, 960, 110, 'LONDON, 1314', 56);
}, { meta: { change: true } });
cue(tDeed + .1, 'stamp', .6);
// the throne room: stone walls, banners, a red carpet; k = a different hall for a different king
function setThrone(ctx, t, col = '#8a2438', wall = '#8d8a94') {
  ctx.fillStyle = wall; ctx.fillRect(-600, -600, 3200, FLOOR + 600);
  for (let y = -600; y < FLOOR; y += 90) { line(ctx, -600, y, 2600, y, 4, 'rgba(30,25,45,.22)'); for (let x = -600 + ((y / 90) & 1) * 90; x < 2600; x += 180) line(ctx, x, y, x, y + 90, 4, 'rgba(30,25,45,.22)'); }
  for (const x of [330, 1590]) { archPath(ctx, x, 560, 150, 400); fillStroke(ctx, '#bfe0f2', 8); line(ctx, x, 165, x, 560, 8, '#4a4655'); line(ctx, x - 75, 380, x + 75, 380, 8, '#4a4655'); }
  for (const x of [600, 1320]) { path(ctx, [[x - 62, 60], [x + 62, 60], [x + 62, 470], [x, 410], [x - 62, 470]], true); fillStroke(ctx, col, 6); path(ctx, [[x, 180], [x + 32, 230], [x, 280], [x - 32, 230]], true); fillStroke(ctx, '#f2c230', 5); }
  for (const x of [470, 1450]) { line(ctx, x, 560, x, 470, 14, '#4a3222'); glow(ctx, x, 440, 190 + 14 * Math.sin(t * 11 + x), '255,190,90', .5); path(ctx, [[x - 20, 470], [x + 6 * Math.sin(t * 13 + x), 400], [x + 20, 470]], true); fillStroke(ctx, '#ff9a2a', 5); }
  ctx.fillStyle = '#5f5b68'; ctx.fillRect(-600, FLOOR, 3200, 500); ctx.lineWidth = 6; ctx.strokeStyle = INK; line(ctx, -600, FLOOR, 2600, FLOOR, 6);
  rrect(ctx, 640, FLOOR - 40, 640, 40, 4); fillStroke(ctx, '#77737f', 6); path(ctx, [[800, FLOOR - 40], [1120, FLOOR - 40], [1240, FLOOR + 400], [680, FLOOR + 400]], true); ctx.fillStyle = col; ctx.fill();
  rrect(ctx, 830, FLOOR - 530, 260, 490, 26); fillStroke(ctx, '#c8963a', 7); rrect(ctx, 862, FLOOR - 495, 196, 330, 18); fillStroke(ctx, col, 5); for (const x of [835, 1085]) { circle(ctx, x, FLOOR - 540, 24); fillStroke(ctx, '#f2c230', 6); }
}
// 67b. "in the name of King Edward the Second": the king orders it from his throne; the mayor bows out with the ball
const kingE2 = king({ x: 960, y: FLOOR - 40, s: 400, robe: '#2f5a8f', cols: ['#4a7ab0', '#4a7ab0'], beard: '#a8743a', flip: 1 });
kingE2.pose(0, 'handsHips').face(0, 'angry').pose(tKing1 + .55, 'point', { hands: { L: [-.62, .5], R: [.95, .3] }, blend: .16 }).face(tKing1 + .5, 'shout').say(tKing1 + .5, tKing1 + 1.5).look(tKing1 + .5, [.8, .5]);
const mayorB = person({ name: 'mayorB', x: 1500, s: 370, flip: -1, hat: 'beret', hatCol: '#2f4f8f', robe: '#2f4f8f', cols: ['#d8c08a', '#d8c08a'], pants: '#3a2a3a', chain: true, autoTurn: false, turn: .5 });
mayorB.pose(0, 'carry', { hands: { L: [.55, .35], R: [.62, .32] }, lean: .08 }).face(0, 'calm').pose(tKing1 + 1.0, 'carry', { hands: { L: [.55, .5], R: [.62, .46] }, lean: .42, head: .2, blend: .3 }).face(tKing1 + .8, 'scared').prop(0, 1e9, (ctx, h) => football(ctx, h.R[0] - 26, h.R[1] - 34, 36, .3));
const c67b = camera([[tKing1, { x: 1130, y: 560, z: 1.12 }], [cut(63), { x: 1180, y: 570, z: 1.28 }]]).hit(tKing1 + .62, 9);
shot(tKing1, cut(63), (ctx, lt, t) => { c67b.apply(ctx, t); setThrone(ctx, t, '#2f4a7a'); kingE2.draw(ctx, t); mayorB.draw(ctx, t); }, { tr: 'cut', meta: { change: true } });
cue(tKing1 + .1, 'sting', .3);
// 68. 1363: another king makes it a crime: he points at the ball, a guard slams his halberd down
const tPlay = L0(63) + 4.0, tCrime = L0(63) + 3.4, tCell = L0(63) + 5.05;
const kingE3 = king({ x: 960, y: FLOOR - 40, s: 420, robe: '#6a2a6a', cols: ['#8a4a8a', '#8a4a8a'], beard: '#cfc8bc', flip: 1 });
kingE3.pose(0, 'armsCrossed').face(0, 'bored').look(0, [.6, .4]).pose(L0(63) + 1.4, 'handsHips').face(L0(63) + 1.4, 'angry').emote(L0(63) + 1.6, 'anger', 1.6).pose(tCrime - .25, 'pointUp', { blend: .15 }).pose(tCrime, 'point', { hands: { L: [-.6, .5], R: [.93, .42] }, blend: .1 }).face(tCrime - .3, 'shout').say(tCrime - .3, tPlay - .1);
const guardA = soldier({ x: 1700, flip: -1, name: 'guardA', autoTurn: false }); guardA.pose(0, 'stand', { hands: { L: [-.28, .93], R: [.55, .35] } }).face(0, 'determined').prop(0, 1e9, (ctx, h) => halberd(ctx, h.R[0], h.R[1]));
const c68 = camera([[cut(63), { x: 1120, y: 540, z: 1.1 }], [tCrime - .2, { x: 1100, y: 560, z: 1.24 }], [tPlay, { x: 1120, y: 570, z: 1.32 }]]).hit(tCrime + .05, 16);
shot(cut(63), tPlay, (ctx, lt, t) => {
  c68.apply(ctx, t); setThrone(ctx, t, '#2f6a62', '#9a917f'); guardA.draw(ctx, t); kingE3.draw(ctx, t); football(ctx, 1290, FLOOR - 40, 44, .4);
  stamp(ctx, t, tCrime + .05, 'A CRIME', 1365, FLOOR - 185, '#e8413a', 58); pinTag(ctx, 960, 110, '1363', 60);
}, { tr: 'cut', meta: { change: true } });
cue(tCrime + .05, 'stamp', .8);
// 68b. "Play": Bix kicks a ball, and a guard's hand lands on his shoulder
const tK2 = tPlay + .42, bix68 = bix({ x: 820, flip: 1, autoTurn: false, turn: .45 });
bix68.pose(0, 'stand').face(0, 'laugh'); kick(bix68, tK2); bix68.face(tK2 + .44, 'shock').emote(tK2 + .42, '!', .8);
const guardB = soldier({ x: 60, flip: 1, name: 'guardB', s: 390 });
guardB.pose(0, 'run').move(tPlay - .1, tK2 + .4, 560, null, 'linear').face(0, 'angry').pose(tK2 + .32, 'point', { hands: { R: [.97, .1] }, blend: .1 });
const c68b = camera([[tPlay, { x: 840, y: 600, z: 1.3 }], [tCell, { x: 760, y: 600, z: 1.42 }]]).hit(tK2 + .42, 8);
shot(tPlay, tCell, (ctx, lt, t) => {
  c68b.apply(ctx, t); setMedievalStreet(ctx, t); bix68.draw(ctx, t); guardB.draw(ctx, t);
  const b = t < tK2 ? [955, FLOOR - 36] : arcBall(t, tK2, tK2 + .9, 955, 1700, 260); football(ctx, b[0], b[1], 36, t * 7);
}, { tr: 'cut', meta: { change: true } });
cue(tK2, 'hit', .55); cue(tK2 + .42, 'thud', .5);
// 68c. "you could go to prison": the cell door slides shut in front of Bix
const tBars = tCell + .5, tEndCell = cut(64);
const bixCell = bix({ x: 960, flip: 1, autoTurn: false, turn: .1 });
bixCell.pose(0, 'stand').face(0, 'scared').grip(tBars + .12, 1e9, 'L', () => [870, FLOOR - 235], .12).grip(tBars + .12, 1e9, 'R', () => [1050, FLOOR - 235], .12).face(tBars + .1, 'sad');
function setCell(ctx, t) {
  ctx.fillStyle = '#6a6672'; ctx.fillRect(-600, -600, 3200, 2200);
  for (let y = -600; y < FLOOR; y += 80) { line(ctx, -600, y, 2600, y, 4, 'rgba(20,18,32,.35)'); for (let x = -600 + (((y + 600) / 80) & 1) * 80; x < 2600; x += 160) line(ctx, x, y, x, y + 80, 4, 'rgba(20,18,32,.35)'); }
  rrect(ctx, 1200, 330, 170, 150, 8); fillStroke(ctx, '#bfe0f2', 8); for (const x of [1243, 1285, 1327]) line(ctx, x, 330, x, 480, 10, '#33303c');
  ctx.save(); ctx.beginPath(); ctx.moveTo(1200, 480); ctx.lineTo(1370, 480); ctx.lineTo(1080, FLOOR); ctx.lineTo(760, FLOOR); ctx.closePath(); ctx.fillStyle = 'rgba(210,232,250,.14)'; ctx.fill(); ctx.restore();
  ctx.fillStyle = '#4a4652'; ctx.fillRect(-600, FLOOR, 3200, 600); line(ctx, -600, FLOOR, 2600, FLOOR, 6);
  rrect(ctx, 480, FLOOR - 130, 230, 26, 6); fillStroke(ctx, '#7a5230', 6); for (const x of [510, 680]) line(ctx, x, FLOOR - 104, x, FLOOR, 14, '#5a3a22');
}
function cellDoor(ctx, k) {   // the frame stands still; the barred door slides across it (k 0 open, 1 shut)
  ctx.save(); ctx.translate(lerp(-1300, 0, k), 0);
  for (const x of [540, 690, 870, 1050, 1230, 1380]) { line(ctx, x, 170, x, 1010, 22, '#2e2e36'); line(ctx, x - 4, 170, x - 4, 1010, 6, '#7a7a86'); }
  for (const y of [300, 800]) line(ctx, 540, y, 1380, y, 24, '#2e2e36'); rrect(ctx, 1332, 520, 84, 110, 8); fillStroke(ctx, '#5a5a66', 6); circle(ctx, 1374, 565, 12); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
}
const c68c = camera([[tCell, { x: 960, y: 600, z: 1.4 }], [tEndCell, { x: 960, y: 610, z: 1.52 }]]).hit(tBars, 20);
shot(tCell, tEndCell, (ctx, lt, t) => { c68c.apply(ctx, t); setCell(ctx, t); football(ctx, 1150, FLOOR - 34, 34, .3); bixCell.draw(ctx, t); cellDoor(ctx, easeIn(clamp((t - tBars + .3) / .3)));   if (t > tBars + .1) for (const x of [870, 1050]) { rrect(ctx, x - 20, FLOOR - 254, 40, 38, 15); ctx.fillStyle = INK; ctx.fill(); } }, { tr: 'cut', meta: { change: true } });
cue(tBars, 'cell', .9);
// 69. Scotland, 1457: football on one side of the links, golf on the other; the king bans the one, then the other
const T69 = L0(64), tFoot = T69 + 3.2, tGolf = T69 + 4.15;
function setLinks(ctx, t) {   // a grey sea, green hills, a stone tower house
  vigSky(ctx, '#a9c9dc', '#eef1ea'); for (let i = 0; i < 4; i++) puff(ctx, ((i * 620 + t * 22) % 2800) - 400, 150 + (i % 2) * 80, .9);
  ctx.fillStyle = '#5f8ea6'; ctx.fillRect(-600, FLOOR - 250, 3200, 260); for (let i = 0; i < 9; i++) { const x = ((i * 330 + t * 24) % 3000) - 500; line(ctx, x, FLOOR - 222 + (i % 2) * 26, x + 90, FLOOR - 222 + (i % 2) * 26, 5, 'rgba(255,255,255,.4)'); }
  ctx.fillStyle = '#7f9f6a'; ctx.beginPath(); ctx.moveTo(-600, FLOOR); for (let x = -600; x <= 2600; x += 40) ctx.lineTo(x, FLOOR - 120 - 170 * Math.exp(-(((x - 960) / 330) ** 2)) - 26 * Math.sin(x / 170)); ctx.lineTo(2600, FLOOR + 10); ctx.closePath(); ctx.fill();
  const cx = 1800, cy = FLOOR - 120; rrect(ctx, cx - 75, cy - 260, 150, 270, 4); fillStroke(ctx, '#a7a39c', 6); for (let i = 0; i < 4; i++) { rrect(ctx, cx - 81 + i * 44, cy - 290, 30, 36, 2); fillStroke(ctx, '#a7a39c', 5); } for (const y of [cy - 200, cy - 110]) { rrect(ctx, cx - 14, y, 28, 46, 12); fillStroke(ctx, '#4a4655', 4); }
  ctx.fillStyle = '#86b562'; ctx.fillRect(-600, FLOOR - 60, 3200, 700); for (let i = 0; i < 40; i++) { const x = -500 + ((i * 397) % 3000), y = FLOOR - 40 + ((i * 53) % 260); line(ctx, x, y, x + 7, y - 20, 5, '#6b9a4a'); line(ctx, x + 10, y, x + 14, y - 16, 5, '#6b9a4a'); }
}
const kingS = king({ x: 960, y: FLOOR - 200, s: 295, robe: '#2f6a4a', cols: ['#4a8a62', '#4a8a62'], beard: '#c4622a', flip: -1, turn: 0 });
kingS.pose(0, 'handsHips').face(0, 'bored').look(T69 + .4, [-.8, .4]).look(T69 + 1.2, [.8, .4]).face(T69 + 1.6, 'angry').emote(T69 + 1.8, 'anger', 1.3)
  .pose(tFoot - .3, 'point', { hands: { L: [-.62, .5], R: [.95, .22] }, blend: .14 }).face(tFoot - .3, 'shout').say(tFoot - .4, tFoot + .5).turn(tFoot - .3, .5)
  .flip(tGolf - .3, 1).pose(tGolf - .3, 'point', { hands: { L: [-.62, .5], R: [.95, .22] }, blend: .14 }).say(tGolf - .3, tGolf + .5);
const bix69 = bix({ x: 330, s: 350, flip: 1, autoTurn: false, turn: .4 }), mate69 = villager(3, { x: 720, s: 330, flip: -1, name: 'mate69', autoTurn: false });
const tKa = T69 + .75, tKb = T69 + 1.75, tKc = T69 + 2.6;
bix69.pose(0, 'stand').face(0, 'laugh'); kick(bix69, tKa); kick(bix69, tKc); bix69.face(tFoot, 'shock').pose(tFoot + .4, 'shrug').face(tFoot + .5, 'sad');
mate69.pose(0, 'stand').face(0, 'laugh'); kick(mate69, tKb); mate69.face(tFoot, 'shock').face(tFoot + .5, 'sad');
function ball69(t) { const L = 440, Rr = 610; if (t < tKa) return [L, FLOOR - 34]; if (t < tKb) return arcBall(t, tKa, tKb, L, Rr, 90, FLOOR - 34); if (t < tKc) return arcBall(t, tKb, tKc, Rr, L, 90, FLOOR - 34); return arcBall(t, tKc, tKc + .7, L, Rr - 40, 60, FLOOR - 34); }
// the golfer: both hands on a slim club; address, backswing, strike at tSw, follow-through
const tSw = T69 + 2.35, golfer = person({ name: 'golfer', x: 1320, s: 350, flip: 1, cols: ['#b0702a', '#b0702a'], pants: '#5a4632', shoes: '#4a3222', hat: 'beret', hatCol: '#3a5a3a', autoTurn: false, turn: .25, smear: false });
const GRIPS = { R: [.36, .6], L: [.32, .52] };
golfer.pose(0, 'stand', { hands: GRIPS, lean: .14, head: .1 }).face(0, 'determined').look(0, [.6, .8]).pose(tSw - 1.0, 'stand', { hands: { R: [-.66, -.12], L: [-.6, -.04] }, lean: -.02, blend: .5 }).pose(tSw - .1, 'stand', { hands: GRIPS, lean: .14, blend: .1 }).pose(tSw + .02, 'stand', { hands: { R: [.6, -.1], L: [.54, -.02] }, lean: -.06, blend: .16 }).face(tSw + .2, 'grin').look(tSw + .15, [.8, -.7])
  .pose(tGolf + .1, 'stand', { hands: GRIPS, lean: .1, blend: .3 }).face(tGolf, 'shock').face(tGolf + .5, 'sad').look(tGolf, [-.4, -.4]);
const clubA = track([[0, .72, 'linear'], [tSw - 1.0, .72, 'linear'], [tSw - .45, 3.75, 'inout'], [tSw - .16, 3.75, 'linear'], [tSw, .72, 'in'], [tSw + .22, -1.0, 'out'], [tGolf, -1.0, 'linear'], [tGolf + .4, .72, 'inout']]);
// both fists stay on the grip through the whole swing
const gX = track([[0, 1395, 'linear'], [tSw - 1.0, 1395, 'linear'], [tSw - .45, 1280, 'inout'], [tSw - .16, 1280, 'linear'], [tSw, 1395, 'in'], [tSw + .22, 1408, 'out'], [tGolf, 1408, 'linear'], [tGolf + .4, 1395, 'inout']]);
const gY = track([[0, 802, 'linear'], [tSw - 1.0, 802, 'linear'], [tSw - .45, 722, 'inout'], [tSw - .16, 722, 'linear'], [tSw, 802, 'in'], [tSw + .22, 722, 'out'], [tGolf, 722, 'linear'], [tGolf + .4, 802, 'inout']]);
golfer.grip(0, 1e9, 'R', t => [gX.at(t), gY.at(t)], .01).grip(0, 1e9, 'L', t => [gX.at(t) - 24 * Math.cos(clubA.at(t)), gY.at(t) - 24 * Math.sin(clubA.at(t))], .01);
golfer.prop(0, 1e9, (ctx, h, fl, t) => { const a = clubA.at(t), x0 = h.R[0], y0 = h.R[1], L = Math.min(178, Math.sin(a) > .1 ? (FLOOR - 14 - y0) / Math.sin(a) : 178), x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; line(ctx, x0 - Math.cos(a) * 26, y0 - Math.sin(a) * 26, x1, y1, 7, '#a8743a'); line(ctx, x0 - Math.cos(a) * 26, y0 - Math.sin(a) * 26, x0 + Math.cos(a) * 34, y0 + Math.sin(a) * 34, 15, '#3a2a1a'); ctx.save(); ctx.translate(x1, y1); ctx.rotate(a - Math.PI / 2); path(ctx, [[-7, -12], [4, -12], [10, -4], [42, 0], [40, 13], [-5, 13]], true); fillStroke(ctx, '#5a3420', 4); ctx.restore(); });
const c69 = camera([[cut(64), { x: 960, y: 560, z: 1.0 }], [T69 + 1.8, { x: 960, y: 590, z: 1.1 }], [cut(65), { x: 960, y: 590, z: 1.14 }]]).hit(tFoot, 12).hit(tGolf, 12);
shot(cut(64), cut(65), (ctx, lt, t) => {
  c69.apply(ctx, t); setLinks(ctx, t); kingS.draw(ctx, t);
  line(ctx, 1670, FLOOR + 4, 1670, FLOOR - 250, 8, '#fffdf2'); path(ctx, [[1674, FLOOR - 250], [1674 + 84 + 6 * Math.sin(t * 6), FLOOR - 222], [1674, FLOOR - 192]], true); fillStroke(ctx, '#e8413a', 5); ellipse(ctx, 1670, FLOOR + 6, 26, 8); ctx.fillStyle = '#33402a'; ctx.fill();
  mate69.draw(ctx, t); bix69.draw(ctx, t); const b = ball69(t); football(ctx, b[0], b[1], 34, t < tKc + .7 ? t * 6 : 0);
  golfer.draw(ctx, t); const g = t < tSw ? [1546, FLOOR - 8] : arcBall(t, tSw, tSw + 1.0, 1546, 2150, 420, FLOOR - 8); circle(ctx, g[0], g[1], 12); fillStroke(ctx, '#fffdf2', 5);
  pinTag(ctx, 960, 100, 'SCOTLAND, 1457', 56);
  if (t > T69 + 1.0) { tag(ctx, 525, FLOOR + 74, 'FOOTBALL', 40); tag(ctx, 1380, FLOOR + 74, 'GOLF', 40); }
  stamp(ctx, t, tFoot, 'BANNED', 525, FLOOR - 490, '#e8413a', 76); stamp(ctx, t, tGolf, 'BANNED', 1420, FLOOR - 465, '#e8413a', 76);
}, { tr: 'zoom', meta: { change: true } });
cue(tKa, 'hit', .35); cue(tKb, 'hit', .3); cue(tKc, 'hit', .3); cue(tSw - .05, 'swish', .5); cue(tSw, 'click', .8); cue(tFoot, 'stamp', .75); cue(tGolf, 'stamp', .75);
// 70. archery instead: the same king watches every man over twelve practise
// three archers, each in his own lane (the far one higher up the field): fist on the bow, the other hand draws the string,
// and all three loose together. tLoose = the two moments they shoot (here, and in the callback near the end)
const tLoose = [L0(65) + 2.0, L0(86) + 3.55];
const LANE = [[1010, -168, 1660, .7], [790, -26, 1610, .79], [560, 145, 1540, .86]];   // x, how far down the field, target x, size
const ss01 = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const loose = t => t < tLoose[0] + 4 ? tLoose[0] : tLoose[1];
const drawn = t => { const d = t - loose(t); return d < 0 ? ss01((d + 1.3) / 1) : 0; };
const bowAt = i => [LANE[i][0] + 128 * LANE[i][3], FLOOR + LANE[i][1] - 176 * LANE[i][3]];
const stringAt = (i, t) => { const [x, y] = bowAt(i), k = LANE[i][3]; return [x - (30 + 92 * drawn(t)) * k, y]; };
const archers = LANE.map(([x, dy, tx, k], i) => person({ name: 'archer' + i, x, y: FLOOR + dy, s: 310 * k, flip: 1, autoTurn: false, turn: .7, smear: false, cols: [['#4a6a8a', '#8a6a3a', '#6a8a4a'][i], ['#4a6a8a', '#8a6a3a', '#6a8a4a'][i]], pants: '#5a4632', shoes: '#4a3222', hat: ['hair', 'beret', 'hair'][i], hatCol: ['#2a1a12', '#7a3a2a', '#4a2c1a'][i],
  prop: (ctx, h) => { const t = window.__AT, [bx, by] = bowAt(i), [sx, sy] = stringAt(i, t), dr = drawn(t);
    ctx.lineWidth = 9 * k; ctx.strokeStyle = '#6b4024'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - (30 + 14 * dr) * k, by - 92 * k); ctx.quadraticCurveTo(bx + 30 * k, by - 40 * k, bx, by); ctx.quadraticCurveTo(bx + 30 * k, by + 40 * k, bx - (30 + 14 * dr) * k, by + 92 * k); ctx.stroke();
    line(ctx, bx - (30 + 14 * dr) * k, by - 92 * k, sx, sy, 3, '#fffdf2'); line(ctx, sx, sy, bx - (30 + 14 * dr) * k, by + 92 * k, 3, '#fffdf2');
    if (t < loose(t)) arrow(ctx, sx + 132 * k, sy, k);
    // the drawing arm, over the chest: shoulder, elbow, fist on the string
    ctx.lineWidth = 13 * k; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x - 14 * k, sy - 4 * k); ctx.lineTo(lerp(x + 40 * k, x - 72 * k, dr), sy + lerp(34, 10, dr) * k); ctx.lineTo(sx, sy); ctx.stroke(); circle(ctx, sx, sy, 14 * k); ctx.fillStyle = INK; ctx.fill(); } }));
archers.forEach((p, i) => p.pose(0, 'point', { hands: { R: [.95, .1], L: [.3, .2] } }).face(0, 'determined').grip(0, 1e9, 'R', () => bowAt(i), .01).grip(0, 1e9, 'L', () => [LANE[i][0], FLOOR + LANE[i][1] - 150 * LANE[i][3]], .01));
function arrow(ctx, x, y, k = 1) { line(ctx, x - 132 * k, y, x, y, 6 * k, '#5a3a22'); path(ctx, [[x + 14 * k, y], [x - 8 * k, y - 9 * k], [x - 8 * k, y + 9 * k]], true); ctx.fillStyle = '#5a5a66'; ctx.fill(); for (const d of [-1, 1]) line(ctx, x - 130 * k, y, x - 146 * k, y + d * 10 * k, 5 * k, '#fffdf2'); }
function range(ctx, t) {
  window.__AT = t; const u = clamp((t - loose(t)) / .24);
  LANE.forEach(([x, dy, tx, k], i) => { ctx.save(); ctx.translate(tx, bowAt(i)[1]); ctx.scale(.7 * k, .7 * k); target(ctx, 0, 0); ctx.restore(); });
  LANE.forEach(([x, dy, tx, k], i) => { archers[i].draw(ctx, t); if (t >= loose(t)) arrow(ctx, lerp(bowAt(i)[0] + 10, tx - 4, u), bowAt(i)[1] - 26 * k * Math.sin(u * Math.PI), k); });
}
const kingA = king({ x: 250, s: 350, robe: '#2f6a4a', cols: ['#4a8a62', '#4a8a62'], beard: '#c4622a', flip: 1 });
kingA.pose(0, 'handsHips').face(0, 'determined').pose(L0(65) + .3, 'point', { hands: { L: [-.62, .5], R: [.95, -.05] } }).say(L0(65) + .2, L0(65) + 2).pose(L0(65) + 2.3, 'cheer', { blend: .18 }).face(L0(65) + 2.2, 'proud');
const c70 = camera([[cut(65), { x: 900, y: 600, z: 1.1 }], [cut(66), { x: 920, y: 600, z: 1.15 }]]);
shot(cut(65), cut(66), (ctx, lt, t) => {
  c70.apply(ctx, t); setLinks(ctx, t); kingA.draw(ctx, t);
  range(ctx, t);
  if (t > L0(65) + .95) tag(ctx, 700, 260, 'EVERY MAN OVER 12', 40);
}, { meta: { change: true } });
tLoose.forEach(x => { cue(x - .02, 'swish', .5); cue(x + .24, 'thud', .55); });
// 71. the scrolls pile up: more than thirty bans, 1314 to 1667
const c71 = camera([[cut(66), { x: 960, y: 560, z: 1.0 }], [cut(67), { x: 960, y: 540, z: 1.12 }]]);
shot(cut(66), cut(67), (ctx, lt, t) => {
  c71.apply(ctx, t); corkBoard(ctx); const R = rng(41);
  const n = Math.floor(clamp((t - L0(66) - .3) / 5) * 31);
  for (let i = 0; i < n; i++) { scroll(ctx, 260 + R() * 1400, 220 + R() * 640, 130, BAN_YEARS[i] || '', (R() - .5) * .5); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); rrect(ctx, 1500, 860, 340, 140, 20); ctx.fillStyle = 'rgba(20,20,30,.82)'; ctx.fill();
  text(ctx, n >= 31 ? '30+' : String(n), 1670, 935, 90, '#fff', INK, 0); ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name: 'count', x0: 1500, x1: 1840, y0: 860, y1: 1000 });
}, { meta: { change: true } });
for (let i = 0; i < 10; i++) cue(L0(66) + .3 + i * .5, 'tick', .3);
// 72. Bix keeps kicking the ball past every scroll
const bixF2 = bix({ x: -200, flip: 1 });
bixF2.pose(0, 'run', { rate: 1.1 }).move(cut(67), cut(68), 2000, null, 'linear').face(0, 'laugh');
const c72 = camera([[cut(67), { x: 850, y: 600, z: 1.1 }], [cut(68), { x: 1230, y: 600, z: 1.1 }]]);
shot(cut(67), cut(68), (ctx, lt, t) => {
  c72.apply(ctx, t); setMedievalStreet(ctx, t);
  [[120, FLOOR - 160, '1314'], [520, FLOOR - 170, '1363'], [1300, FLOOR - 160, '1548'], [1700, FLOOR - 180, '1667']].forEach(([x, y, l], i) => scroll(ctx, x, y, 120, l, (i % 2 ? .06 : -.05)));
  bixF2.draw(ctx, t); const bx = bixF2.x(t) + 150; football(ctx, bx, FLOOR - 36 - Math.abs(Math.sin(t * 6)) * 34, 36, t * 8);
  particles(ctx, t, Object.assign({}, FX.dust, { t0: cut(67), x: bixF2.x(t), y: FLOOR, n: 6, s: .4 }));
}, { meta: { change: true } });

for (let k = Math.ceil(cut(67) * 6 / Math.PI); k * Math.PI / 6 < cut(68); k++) cue(k * Math.PI / 6, 'thud', .16);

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
const c76 = camera([[cut(71), { x: 1100, y: 560, z: 1.2 }], [cut(72), { x: 1330, y: 530, z: 2.0 }, 'inout']]);
shot(cut(71), cut(72), (ctx, lt, t) => {
  c76.apply(ctx, t); mapNA(ctx, t, { labels: false });
  pin(ctx, ...geoNA(-71.06, 42.36)); if (t > L0(71) + 1.6) tag(ctx, 1490, 620, 'BOSTON, 1659', 32);
  stamp(ctx, t, L0(71) + 2.6, 'BANNED', 1480, 470, '#e8413a', 56);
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
// 78. 1660: Christmas comes back with a new king: the wreath goes up, the king walks in waving, the street cheers
const tKin = L0(73) + 2.5;
const bixY = bix({ x: 610, flip: 1, autoTurn: false, turn: .2 });
bixY.pose(0, 'stand').face(0, 'calm').pose(L0(73) + 1.9, 'cheerJump').face(L0(73) + 1.9, 'laugh').emote(L0(73) + 2.0, 'love', 1.4);
const fansY = [villager(0, { x: 400, name: 'fy0' }), villager(2, { x: 205, name: 'fy1' })];
fansY.forEach((p, i) => p.pose(0, 'stand').face(0, 'calm').pose(L0(73) + 2.0 + i * .2, 'cheerJump', { rate: .9 + i * .1 }).face(L0(73) + 1.9, 'laugh'));
const kingC = king({ x: 2250, s: 400, flip: -1, robe: '#a8283a', cols: ['#d8b04a', '#d8b04a'], beard: null, turn: .3 });
kingC.pose(0, 'walk').face(0, 'happy').move(tKin - .4, tKin + 1.5, 1330, null, 'out').pose(tKin + 1.5, 'cheer', { hands: { L: [-.4, .7], R: [.45, -.88] } }).face(tKin + 1.3, 'grin');
for (let i = 0; i < 5; i++) kingC.pose(tKin + 1.8 + i * .28, 'cheer', { hands: { L: [-.4, .7], R: [i % 2 ? .3 : .62, -.86] }, blend: .22 });
const c78 = camera([[cut(73), { x: 900, y: 580, z: 1.1 }], [tKin, { x: 960, y: 580, z: 1.12 }], [cut(101), { x: 940, y: 590, z: 1.16 }]]);
shot(cut(73), cut(101), (ctx, lt, t) => {
  c78.apply(ctx, t); setSnowStreet(ctx, t);
  const w = clamp((t - L0(73) - 1.5) / .4); if (w > 0) wreath(ctx, 950, lerp(-200, FLOOR - 300, backOut(w)));
  fansY[1].draw(ctx, t); fansY[0].draw(ctx, t); bixY.draw(ctx, t); kingC.draw(ctx, t);
  pinTag(ctx, 1500, 100, '1660', 60);
}, { meta: { change: true } });
cue(L0(73) + 1.85, 'ding', .5); cue(L0(73) + 2.05, 'cheer', .4);
// 78b. POWER fills the third slot
const tPower = L0(101) + 1.0, guide3 = boardGuide(cut(101), tPower);
const c101 = camera([[cut(101), { x: 960, y: 540, z: 1.0 }], [cut(74), { x: 1020, y: 520, z: 1.1 }]]);
shot(cut(101), cut(74), (ctx, lt, t) => { c101.apply(ctx, t); reasonBoard(ctx, t, 2, tPower); guide3.draw(ctx, t); }, { tr: 'whip', dir: 'right', meta: { change: true } });
cue(tPower + .3, 'thud', .7);
