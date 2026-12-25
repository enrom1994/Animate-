// Sets for history ep. 1. Each set draws in world pixels (the frame is 1920 x 1080 at camera z 1); FLOOR is the ground line.
const FLOOR = 900;
const B = CAST_PRESETS.bix;
const bix = (o) => actor(Object.assign({}, B, { name: 'bix', s: 380, x: 0, y: FLOOR }, o));
const L0 = n => LINE[n][0], L1 = n => LINE[n][1];

function grad(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function glow(ctx, x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// a pointed (Ottoman) arch path, base at y, width w, height h
function archPath(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h * .62);
  ctx.quadraticCurveTo(x - w / 2, y - h * .92, x, y - h); ctx.quadraticCurveTo(x + w / 2, y - h * .92, x + w / 2, y - h * .62);
  ctx.lineTo(x + w / 2, y); ctx.closePath();
}
function steam(ctx, t, x, y, k = 1, seed = 0) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = (t * .6 + i / 3 + seed) % 1;
    ctx.globalAlpha = Math.sin(ph * Math.PI) * .55 * k; ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 5;
    ctx.beginPath();
    for (let j = 0; j <= 10; j++) { const u = j / 10, yy = y - ph * 110 - u * 70, xx = x + (i - 1) * 14 + Math.sin(u * 5 + t * 3 + i) * 10; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
  }
  ctx.restore();
}
// a small Turkish coffee cup (no handle), drawn at a hand
function cup(ctx, x, y, r = 22) {
  ctx.save(); ctx.translate(x, y);
  path(ctx, [[-r, -r * .7], [r, -r * .7], [r * .7, r * .6], [-r * .7, r * .6]]); fillStroke(ctx, '#f5efe4', 5);
  ctx.fillStyle = '#2f7fa8'; ctx.fillRect(-r * .86, -r * .25, r * 1.72, r * .3);
  ellipse(ctx, 0, -r * .7, r, r * .28); fillStroke(ctx, '#3b2416', 5);
  ctx.restore();
}
function brassPot(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  path(ctx, [[-26, 0], [26, 0], [18, -50], [8, -62], [-8, -62], [-18, -50]]); fillStroke(ctx, '#d9a441', 6);
  line(ctx, 18, -44, 70, -70, 8, INK); line(ctx, 18, -44, 70, -70, 3, '#d9a441');
  path(ctx, [[-18, -50], [-46, -30], [-40, -24], [-16, -40]]); fillStroke(ctx, '#d9a441', 5);
  ctx.restore();
}
function lantern(ctx, x, y, t, seed = 0) {
  line(ctx, x, y - 120, x, y - 40, 4, '#4a3020');
  glow(ctx, x, y, 210, '255,190,90', .42 + .05 * Math.sin(t * 7 + seed));
  ctx.save(); ctx.translate(x, y);
  path(ctx, [[0, -42], [26, -10], [18, 30], [-18, 30], [-26, -10]]); fillStroke(ctx, '#f6c25a', 6);
  for (const dx of [-9, 0, 9]) line(ctx, dx, -30, dx * 1.4, 26, 3, '#b07a2a');
  ctx.restore();
}

// ---- A. Istanbul coffee house at night. door: 0 shut .. 1 open; torch: x of a passing torch outside (null for none)
function setCoffeeHouse(ctx, t, o = {}) {
  ctx.fillStyle = grad(ctx, 0, -200, 0, FLOOR, [[0, '#3c2418'], [1, '#6b4128']]); ctx.fillRect(-1200, -800, 4400, FLOOR + 800);
  // tiled band
  for (let x = -1200; x < 3200; x += 60) { ctx.fillStyle = (x / 60) % 2 ? '#2f6f8f' : '#e8dcc0'; ctx.fillRect(x, FLOOR - 170, 60, 26); }
  ctx.fillStyle = '#7c4c2c'; ctx.fillRect(-1200, FLOOR - 144, 4400, 144);
  // alcoves with lamps
  for (const ax of [-700, 380]) { archPath(ctx, ax, FLOOR - 170, 300, 520); fillStroke(ctx, '#2a170f', 8, '#22140c'); lantern(ctx, ax, FLOOR - 480, t, ax); }
  // window, night outside
  const wx = 1480, wy = FLOOR - 230;
  archPath(ctx, wx, wy, 420, 520); ctx.save(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, wy - 520, 0, wy, [[0, '#0c1a38'], [1, '#22355e']]); ctx.fillRect(wx - 220, wy - 540, 440, 560);
  const R = rng(4); for (let i = 0; i < 26; i++) { ctx.globalAlpha = .4 + .6 * R(); circle(ctx, wx - 200 + R() * 400, wy - 520 + R() * 300, 2 + R() * 2); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.globalAlpha = 1;
  // a dome and minaret in silhouette
  ctx.fillStyle = '#0a1226'; ellipse(ctx, wx + 40, wy - 60, 150, 110); ctx.fill(); ctx.fillRect(wx - 110, wy - 60, 300, 80);
  ctx.fillRect(wx - 150, wy - 330, 26, 330); path(ctx, [[wx - 156, wy - 330], [wx - 137, wy - 400], [wx - 118, wy - 330]]); ctx.fill();
  if (o.torch != null) glow(ctx, o.torch, wy - 60, 200, '255,140,40', .9);
  ctx.restore();
  archPath(ctx, wx, wy, 420, 520); ctx.lineWidth = 14; ctx.strokeStyle = '#2a170f'; ctx.stroke();
  for (let i = 1; i < 4; i++) line(ctx, wx - 210 + i * 105, wy - 470, wx - 210 + i * 105, wy, 6, '#2a170f');
  if (o.torch != null) glow(ctx, o.torch * .3 + wx * .7, FLOOR - 400, 420, '255,150,60', .18);
  // door on the left
  const dx = -220, dw = 300, dh = 560, op = o.door || 0;
  ctx.fillStyle = '#140b06'; ctx.fillRect(dx - dw / 2, FLOOR - dh, dw, dh);
  if (op > 0) { ctx.save(); ctx.globalAlpha = op; ctx.fillStyle = '#ffd59a'; ctx.fillRect(dx - dw / 2, FLOOR - dh, dw, dh); ctx.restore(); glow(ctx, dx, FLOOR - 250, 900 * op, '255,200,120', .55 * op); }
  ctx.save(); ctx.translate(dx - dw / 2, 0); ctx.scale(1 - .85 * op, 1);
  ctx.fillStyle = '#5a3420'; ctx.fillRect(0, FLOOR - dh, dw, dh); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(0, FLOOR - dh, dw, dh);
  for (let i = 1; i < 4; i++) line(ctx, 0, FLOOR - dh + i * dh / 4, dw, FLOOR - dh + i * dh / 4, 4, '#3a2214');
  ctx.restore();
  // floor and rug
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(-1200, FLOOR, 4400, 600);
  ctx.fillStyle = '#9c2f2a'; path(ctx, [[520, FLOOR + 20], [1380, FLOOR + 20], [1460, FLOOR + 150], [440, FLOOR + 150]]); fillStroke(ctx, '#9c2f2a', 6);
  ctx.strokeStyle = '#e8b04a'; ctx.lineWidth = 5; path(ctx, [[560, FLOOR + 40], [1350, FLOOR + 40], [1410, FLOOR + 130], [500, FLOOR + 130]]); ctx.stroke();
}
// the low table, pot and cushion (drawn after Bix's cushion, before Bix)
function coffeeTable(ctx, t, x, withCup = true) {
  ctx.fillStyle = '#c8842f'; rrect(ctx, x - 150, FLOOR - 120, 300, 26, 8); fillStroke(ctx, '#c8842f', 6);
  line(ctx, x - 120, FLOOR - 94, x - 120, FLOOR, 10); line(ctx, x + 120, FLOOR - 94, x + 120, FLOOR, 10);
  brassPot(ctx, x + 70, FLOOR - 120);
  steam(ctx, t, x + 120, FLOOR - 200, .7, .4);
  if (withCup) { cup(ctx, x - 40, FLOOR - 136, 18); }
}
function cushion(ctx, x) { ellipse(ctx, x, FLOOR + 6, 130, 34); fillStroke(ctx, '#2f6f8f', 6); }
// the foreground: a hanging textile edge and a brass tray rim (depth layer in front)
function coffeeFront(ctx) {
  ctx.fillStyle = '#7a1f1f'; path(ctx, [[-1200, -800], [3200, -800], [3200, -620], [-1200, -620]]); fillStroke(ctx, '#7a1f1f', 6);
  for (let x = -1200; x < 3200; x += 80) { path(ctx, [[x, -620], [x + 80, -620], [x + 40, -560]]); fillStroke(ctx, '#e8b04a', 4); }
}

// ---- small vignettes for the montage (each fills a 1920 x 1080 frame in its own space)
function vigSky(ctx, top, bot) { ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, [[0, top], [1, bot]]); ctx.fillRect(-900, -900, 3800, FLOOR + 900); }
function setMedievalStreet(ctx, t) {
  vigSky(ctx, '#9fd0ee', '#e6f1f2');
  // two-storey timber houses: a person (about 360 px) reaches just past the door's middle
  const H = [[120, 860, '#e9dcc0', -1], [540, 980, '#d9c9a5', 1], [1300, 900, '#e6d6b4', -1], [1720, 1020, '#d6c39c', 1]];
  for (const [x, h, c, side] of H) {
    const w = 190, fl = FLOOR - h * .5;
    path(ctx, [[x - w - 30, FLOOR - h], [x, FLOOR - h - 230], [x + w + 30, FLOOR - h]]); fillStroke(ctx, '#8a4a2a', 6);
    ctx.fillStyle = c; ctx.fillRect(x - w, FLOOR - h, 2 * w, h); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x - w, FLOOR - h, 2 * w, h);
    for (const dx of [-w, 0, w]) line(ctx, x + dx, FLOOR - h, x + dx, FLOOR, 10, '#5a3a22');
    line(ctx, x - w, fl, x + w, fl, 12, '#5a3a22'); line(ctx, x - w, FLOOR - h, x, fl, 8, '#5a3a22'); line(ctx, x + w, FLOOR - h, x, fl, 8, '#5a3a22');
    // door (about 2 m) and a window on each floor
    const dx = x + side * 95; rrect(ctx, dx - 62, FLOOR - 430, 124, 430, 50); fillStroke(ctx, '#6a3a22', 6); circle(ctx, dx + side * -36, FLOOR - 210, 9); fillStroke(ctx, '#d8b04a', 3);
    const wx = x - side * 95; rrect(ctx, wx - 55, FLOOR - 400, 110, 130, 8); fillStroke(ctx, '#ffe9a8', 6); line(ctx, wx, FLOOR - 400, wx, FLOOR - 270, 6, '#5a3a22');
    for (const ux of [x - 95, x + 95]) { rrect(ctx, ux - 55, fl - 230, 110, 150, 8); fillStroke(ctx, '#bfd8e8', 6); line(ctx, ux, fl - 230, ux, fl - 80, 6, '#5a3a22'); }
  }
  ctx.fillStyle = '#b9a888'; ctx.fillRect(-900, FLOOR, 3800, 700);
  const R = rng(9); for (let i = 0; i < 40; i++) { ellipse(ctx, R() * 1920, FLOOR + 20 + R() * 160, 26, 10); ctx.fillStyle = '#a3926f'; ctx.fill(); }
}
function setArcade(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, [[0, '#1b1030'], [1, '#3a2050']]); ctx.fillRect(-200, -200, 2400, FLOOR + 200);
  for (let i = 0; i < 6; i++) pinballMachine(ctx, t, 160 + i * 330, FLOOR, .7, i);   // waist-high playfield, backbox about head height
  ctx.fillStyle = '#2a1a1a'; ctx.fillRect(-200, FLOOR, 2400, 400);
  for (let x = -200; x < 2200; x += 120) { ctx.fillStyle = (x / 120) % 2 ? '#e8dcc0' : '#2a2a2a'; ctx.fillRect(x, FLOOR, 120, 40); }
}
function pinballMachine(ctx, t, x, y, k = 1, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  line(ctx, -90, 0, -80, -260, 12); line(ctx, 90, 0, 80, -260, 12);
  path(ctx, [[-120, -260], [120, -260], [130, -330], [-130, -330]]); fillStroke(ctx, '#c23b3b', 6);
  path(ctx, [[-110, -330], [110, -330], [110, -560], [-110, -560]]); fillStroke(ctx, '#2b3d8f', 6);
  for (let i = 0; i < 5; i++) { const on = Math.sin(t * 9 + i * 1.7 + seed) > 0; circle(ctx, -70 + i * 35, -440, 13); fillStroke(ctx, on ? '#ffe066' : '#8a7a3a', 4); }
  ctx.fillStyle = '#ffe066'; text(ctx, 'PIN', 0, -490, 42, '#ffe066', INK, 6);
  ctx.restore();
}
function setKitchen(ctx, t, era = 1900) {
  ctx.fillStyle = era === 1943 ? '#cfe0c8' : '#f1e2bf'; ctx.fillRect(-1200, -800, 4400, FLOOR + 800);
  ctx.fillStyle = era === 1943 ? '#9fb89a' : '#d9b98a'; ctx.fillRect(-1200, FLOOR - 260, 4400, 260);
  // window
  ctx.fillStyle = '#bfe3f5'; ctx.fillRect(1250, 200, 380, 330); ctx.lineWidth = 12; ctx.strokeStyle = '#ffffff'; ctx.strokeRect(1250, 200, 380, 330);
  line(ctx, 1440, 200, 1440, 530, 10, '#ffffff'); line(ctx, 1250, 365, 1630, 365, 10, '#ffffff');
  // stove
  ctx.fillStyle = '#3a3a3a'; ctx.fillRect(-150, FLOOR - 380, 320, 380); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-150, FLOOR - 380, 320, 380);
  ctx.fillRect(-20, FLOOR - 700, 60, 320);
  ctx.fillStyle = '#c99a6b'; ctx.fillRect(-1200, FLOOR, 4400, 400);
  for (let x = -1200; x < 3200; x += 140) line(ctx, x, FLOOR, x - 60, FLOOR + 400, 4, '#b5865a');
}
const TABLE_Y = FLOOR - 160;   // kitchen table top: at Bix's waist
function kitchenTable(ctx, x, w = 520) {
  line(ctx, x - w / 2 + 40, TABLE_Y + 20, x - w / 2 + 40, FLOOR, 12); line(ctx, x + w / 2 - 40, TABLE_Y + 20, x + w / 2 - 40, FLOOR, 12);
  rrect(ctx, x - w / 2, TABLE_Y, w, 30, 6); fillStroke(ctx, '#f4f0e6', 6);
  ctx.save(); rrect(ctx, x - w / 2, TABLE_Y, w, 30, 6); ctx.clip(); ctx.fillStyle = '#d6453a'; for (let i = 0; i < w / 30; i += 2) ctx.fillRect(x - w / 2 + i * 30, TABLE_Y, 30, 30); ctx.restore();
  rrect(ctx, x - w / 2, TABLE_Y, w, 30, 6); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
}
function margarineBlock(ctx, x, y, col = '#fffdf2', stripes = 0) {
  rrect(ctx, x - 70, y - 50, 140, 50, 8); fillStroke(ctx, col, 6);
  if (stripes) { ctx.save(); rrect(ctx, x - 70, y - 50, 140, 50, 8); ctx.clip(); ctx.globalAlpha = stripes; for (let i = -3; i < 6; i++) { ctx.fillStyle = '#f2c230'; ctx.fillRect(x - 70 + i * 34, y - 50, 16, 50); } ctx.restore(); rrect(ctx, x - 70, y - 50, 140, 50, 8); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
}
function setSnowStreet(ctx, t) {
  vigSky(ctx, '#38507a', '#8ca0c0');
  // a two-storey house: the door (about 2.2 m) is taller than a person
  path(ctx, [[300, FLOOR - 1000], [950, FLOOR - 1360], [1600, FLOOR - 1000]]); fillStroke(ctx, '#6a3a2a', 6);
  ctx.fillStyle = '#e8dcc8'; ctx.fillRect(340, FLOOR - 1000, 1220, 1000); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(340, FLOOR - 1000, 1220, 1000);
  line(ctx, 340, FLOOR - 520, 1560, FLOOR - 520, 8, '#b8a890');
  ctx.fillStyle = '#6a3a22'; ctx.fillRect(840, FLOOR - 460, 220, 460); ctx.strokeRect(840, FLOOR - 460, 220, 460); line(ctx, 950, FLOOR - 460, 950, FLOOR, 5); circle(ctx, 1030, FLOOR - 230, 9); fillStroke(ctx, '#d8b04a', 3);
  for (const wx of [500, 1260]) { ctx.fillStyle = '#ffd77a'; ctx.fillRect(wx, FLOOR - 420, 150, 180); ctx.strokeRect(wx, FLOOR - 420, 150, 180); line(ctx, wx + 75, FLOOR - 420, wx + 75, FLOOR - 240, 5); glow(ctx, wx + 75, FLOOR - 330, 200, '255,210,120', .35); }
  for (const wx of [500, 875, 1260]) { ctx.fillStyle = '#ffd77a'; ctx.fillRect(wx, FLOOR - 900, 150, 180); ctx.strokeRect(wx, FLOOR - 900, 150, 180); line(ctx, wx + 75, FLOOR - 900, wx + 75, FLOOR - 720, 5); }
  ctx.fillStyle = '#f4f7fb'; ctx.fillRect(-200, FLOOR, 2400, 400);
  const R = rng(3); ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = (R() * 1920 + t * 20 * (R() - .5)) % 1920, y = (R() * 1000 + t * (60 + R() * 40)) % 1000; circle(ctx, x, y, 3 + R() * 4); ctx.fill(); }
}
function wreath(ctx, x, y, r = 62) {
  ctx.save(); ctx.lineWidth = 34; ctx.strokeStyle = '#2f7a3a'; circle(ctx, x, y, r); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = INK; circle(ctx, x, y, r + 18); ctx.stroke(); circle(ctx, x, y, r - 18); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 8); fillStroke(ctx, '#d6342c', 3); }
  path(ctx, [[x - 26, y + r + 4], [x, y + r - 10], [x + 26, y + r + 4], [x + 14, y + r + 40], [x, y + r + 14], [x - 14, y + r + 40]]); fillStroke(ctx, '#d6342c', 4);
  ctx.restore();
}
function football(ctx, x, y, r = 34, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); circle(ctx, 0, 0, r); fillStroke(ctx, '#c9a06a', 6);
  // stitched leather panels (an old hand-sewn ball), not modern laces
  ctx.save(); circle(ctx, 0, 0, r - 2); ctx.clip(); ctx.lineWidth = Math.max(3, r * .1); ctx.strokeStyle = '#6b4024';
  ctx.beginPath(); ctx.moveTo(-r, -r * .35); ctx.quadraticCurveTo(0, r * .1, r, -r * .35); ctx.moveTo(-r, r * .55); ctx.quadraticCurveTo(0, r * .2, r, r * .55); ctx.moveTo(-r * .1, -r); ctx.quadraticCurveTo(r * .12, -r * .5, 0, -r * .12); ctx.moveTo(-r * .45, r * .36); ctx.lineTo(-r * .3, r); ctx.moveTo(r * .45, r * .36); ctx.lineTo(r * .3, r); ctx.stroke(); ctx.restore(); ctx.restore();
}
function setTodayKitchen(ctx, t) {
  ctx.fillStyle = '#f6efe6'; ctx.fillRect(-1200, -800, 4400, FLOOR + 800);
  ctx.fillStyle = '#e9e1d4'; ctx.fillRect(-1200, FLOOR - 330, 4400, 330);
  for (let x = -1200; x < 3200; x += 80) for (let y = FLOOR - 330; y < FLOOR - 120; y += 50) { ctx.strokeStyle = '#d8cfbf'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 80, 50); }
  ctx.fillStyle = '#7aa7c7'; ctx.fillRect(-1200, FLOOR - 120, 4400, 120); ctx.fillStyle = '#5b85a6'; ctx.fillRect(-1200, FLOOR - 130, 4400, 16);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(1250, 120, 420, 360); ctx.lineWidth = 10; ctx.strokeStyle = '#c9c0b2'; ctx.strokeRect(1250, 120, 420, 360);
  ctx.fillStyle = '#cfe8f7'; ctx.fillRect(1262, 132, 396, 336);
  ctx.fillStyle = '#d7c2a6'; ctx.fillRect(-1200, FLOOR, 4400, 400);
}
function mug(ctx, x, y, r = 30) {
  ctx.save(); ctx.translate(x, y); rrect(ctx, -r, -r * 1.2, r * 2, r * 2.2, 6); fillStroke(ctx, '#e8413a', 5);
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(r + 6, 0, r * .55, -1.3, 1.3); ctx.stroke(); ctx.restore();
}
