// ---------- comedy ep. 1 sets: the hallway (inside the front door) and the porch (outside it) ----------
// One front door, seen from both sides. World units: floor at y 1380, door 340 wide and 665 tall (a 2 m door
// beside 1.75 m people drawn at s 600).
const FLOOR = 1380, DOOR = { x: 640, w: 340, h: 665 };
const DOOR_COL = '#2f8f8a', DOOR_DK = '#226f6b';

// the door leaf, hinged on the left (as seen from the side drawn); open 0..1 swings it away from the viewer
function doorLeaf(ctx, x0, top, w, h, open, side) {
  const vis = w * (1 - open * .82);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0 + vis, top + open * 26); ctx.lineTo(x0 + vis, top + h - open * 26); ctx.lineTo(x0, top + h); ctx.closePath();
  fillStroke(ctx, open > .02 ? mix(DOOR_COL, '#123c3a', open * .45) : DOOR_COL, 7);
  ctx.clip();
  const sx = vis / w;
  // panels
  for (const [px, py, pw, ph] of [[.14, .08, .72, .34], [.14, .5, .72, .4]]) {
    rrect(ctx, x0 + px * w * sx, top + py * h, pw * w * sx, ph * h, 10); fillStroke(ctx, DOOR_DK, 5, 'rgba(20,40,40,.55)');
  }
  ctx.restore();
  if (open < .5) {
    const kx = x0 + vis * .86, ky = top + h * .53;
    circle(ctx, kx, ky, 18); fillStroke(ctx, '#e8c04a', 5); circle(ctx, kx - 5, ky - 5, 5); ctx.fillStyle = '#fff6c4'; ctx.fill();
    if (side === 'in') { circle(ctx, x0 + vis * .5, top + h * .3, 9); fillStroke(ctx, '#c9a23a', 4); }
    else { rrect(ctx, x0 + vis * .3, top + h * .42, vis * .4, 22, 6); fillStroke(ctx, '#e8c04a', 5); rrect(ctx, x0 + vis * .38, top + h * .2, vis * .24, 50, 8); fillStroke(ctx, '#f6f1e8', 5); text(ctx, '12', x0 + vis * .5, top + h * .2 + 27, 34, INK, INK, 0, 'Poppins', 700); }
  }
}

// inside: the hallway, looking at the front door
function drawHallway(ctx, cam, t, o = {}) {
  const top = FLOOR - DOOR.h, x0 = DOOR.x - DOOR.w / 2;
  applyCam(ctx, cam, 1);
  // wallpaper
  const g = ctx.createLinearGradient(0, -600, 0, FLOOR); g.addColorStop(0, '#e7b85a'); g.addColorStop(1, '#f2cc78'); ctx.fillStyle = g; ctx.fillRect(-1400, -900, 3900, FLOOR + 900);
  ctx.fillStyle = 'rgba(160,90,20,.10)'; for (let i = -14; i < 26; i++) ctx.fillRect(i * 90, -900, 40, FLOOR + 900);
  // dado rail + lower wall
  ctx.fillStyle = '#c98a3e'; ctx.fillRect(-1400, 1080, 3900, FLOOR - 1080); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(-1400, 1080, 3900, 8);
  line(ctx, -1400, 1080, 2500, 1080, 10, '#f6f1e8');
  // ceiling light glow
  const lg = ctx.createRadialGradient(DOOR.x, top - 260, 20, DOOR.x, top - 260, 700); lg.addColorStop(0, 'rgba(255,245,200,.55)'); lg.addColorStop(1, 'rgba(255,245,200,0)'); ctx.fillStyle = lg; ctx.fillRect(-400, -500, 2100, 1600);
  // door frame and what is behind the door when it opens (daylight)
  rrect(ctx, x0 - 30, top - 30, DOOR.w + 60, DOOR.h + 30, 6); fillStroke(ctx, '#f6f1e8', 7);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, top, DOOR.w, DOOR.h); ctx.clip();
  const sg = ctx.createLinearGradient(0, top, 0, FLOOR); sg.addColorStop(0, '#8fd0f6'); sg.addColorStop(.62, '#dff3fc'); sg.addColorStop(.63, '#8ccf6e'); sg.addColorStop(1, '#6db552'); ctx.fillStyle = sg; ctx.fillRect(x0, top, DOOR.w, DOOR.h);
  ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.moveTo(x0 + 120, FLOOR); ctx.lineTo(x0 + 150, top + DOOR.h * .63); ctx.lineTo(x0 + 190, top + DOOR.h * .63); ctx.lineTo(x0 + 240, FLOOR); ctx.fill();
  if (o.behind) o.behind(ctx);
  ctx.restore();
  doorLeaf(ctx, x0, top, DOOR.w, DOOR.h, o.open || 0, 'in');
  ctx.beginPath(); ctx.rect(x0, top, DOOR.w, DOOR.h); fillStroke(ctx, null, 7);
  // coat rack (left)
  rrect(ctx, 40, 760, 230, 26, 8); fillStroke(ctx, '#7a4a2c', 6);
  for (let i = 0; i < 3; i++) { circle(ctx, 80 + i * 75, 800, 12); fillStroke(ctx, '#e8c04a', 5); }
  const sw = Math.sin(t * 1.6) * .03;
  ctx.save(); ctx.translate(80, 800); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(-50, 20); ctx.quadraticCurveTo(-60, 200, -45, 330); ctx.lineTo(55, 330); ctx.quadraticCurveTo(65, 200, 50, 20); ctx.quadraticCurveTo(0, -10, -50, 20); fillStroke(ctx, '#3a6ab8', 6); line(ctx, 0, 10, 0, 320, 4, 'rgba(0,0,0,.2)'); ctx.restore();
  ctx.save(); ctx.translate(230, 800); ctx.rotate(-sw * .8); rrect(ctx, -20, 0, 40, 260, 14); fillStroke(ctx, '#e0392f', 6); for (let i = 0; i < 5; i++) ctx.fillStyle = 'rgba(255,255,255,.35)', ctx.fillRect(-20, 30 + i * 46, 40, 14); ctx.restore();
  // picture frame
  rrect(ctx, 870, 640, 170, 210, 8); fillStroke(ctx, '#7a4a2c', 7);
  rrect(ctx, 888, 658, 134, 174, 4); fillStroke(ctx, '#bfe6f8', 4); ctx.fillStyle = '#7cc46a'; ctx.beginPath(); ctx.moveTo(888, 832); ctx.lineTo(930, 740); ctx.lineTo(965, 790); ctx.lineTo(995, 720); ctx.lineTo(1022, 832); ctx.fill(); circle(ctx, 1000, 690, 14); ctx.fillStyle = '#ffd23a'; ctx.fill();
  // side table with lamp and keys bowl (right)
  rrect(ctx, 880, 1120, 200, 24, 6); fillStroke(ctx, '#8a5a3a', 6); line(ctx, 900, 1144, 900, FLOOR, 10); line(ctx, 1060, 1144, 1060, FLOOR, 10);
  ctx.beginPath(); ctx.moveTo(925, 1120); ctx.lineTo(1010, 1120); ctx.lineTo(990, 1100); ctx.lineTo(945, 1100); ctx.closePath(); fillStroke(ctx, '#f6f1e8', 5);
  line(ctx, 968, 1100, 968, 1000, 6); ctx.beginPath(); ctx.moveTo(920, 1010); ctx.lineTo(1016, 1010); ctx.lineTo(990, 930); ctx.lineTo(946, 930); ctx.closePath(); fillStroke(ctx, '#ffd98a', 6);
  const lamp = ctx.createRadialGradient(968, 980, 10, 968, 980, 180); lamp.addColorStop(0, 'rgba(255,240,170,.45)'); lamp.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = lamp; ctx.fillRect(780, 800, 380, 380);
  // floor
  ctx.fillStyle = '#9a6238'; ctx.fillRect(-1400, FLOOR, 3900, 1400);
  for (let i = 0; i < 9; i++) line(ctx, -1400, FLOOR + 20 + i * 70 * (1 + i * .25), 2500, FLOOR + 20 + i * 70 * (1 + i * .25), 5, 'rgba(60,30,10,.25)');
  ellipse(ctx, DOOR.x, FLOOR + 60, 260, 40); fillStroke(ctx, '#b8433a', 6); ellipse(ctx, DOOR.x, FLOOR + 60, 200, 26); fillStroke(ctx, null, 4, 'rgba(255,220,180,.5)');
  // shoes by the wall
  for (const [sx, c] of [[300, '#2b2230'], [355, '#2b2230']]) { ctx.beginPath(); ctx.moveTo(sx, FLOOR + 14); ctx.quadraticCurveTo(sx + 4, FLOOR - 22, sx + 30, FLOOR - 20); ctx.quadraticCurveTo(sx + 62, FLOOR - 6, sx + 64, FLOOR + 14); ctx.closePath(); fillStroke(ctx, c, 5); }
  if (window.__BOX) __BOX.push({ type: 'set', name: 'hallway', x0: -1400, x1: 2500, y0: -900, y1: 2800 });
}

// outside: the porch, looking at the same door
function drawPorch(ctx, cam, t, o = {}) {
  const top = FLOOR - DOOR.h, x0 = DOOR.x - DOOR.w / 2;
  applyCam(ctx, cam, .15); drawSky(ctx, '#3ea6ee', '#cdeefc', -500, 900);
  applyCam(ctx, cam, .3); drawCloud(ctx, 160 + t * 10, 120, 90, 1); drawCloud(ctx, 900 + t * 6, 300, 70, 2);
  applyCam(ctx, cam, 1);
  // siding
  ctx.fillStyle = '#9ec9e6'; ctx.fillRect(-1400, 180, 3900, FLOOR - 180);
  for (let y = 200; y < FLOOR; y += 56) { line(ctx, -1400, y, 2500, y, 4, 'rgba(30,60,100,.22)'); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-1400, y + 4, 3900, 8); }
  // roof edge
  ctx.fillStyle = '#7a3e2c'; ctx.beginPath(); ctx.moveTo(-1400, 210); ctx.lineTo(2500, 210); ctx.lineTo(2500, 120); ctx.lineTo(-1400, 120); ctx.fill(); line(ctx, -1400, 210, 2500, 210, 8, '#4a2418');
  // windows with curtains
  for (const wx of [70, 1210]) { rrect(ctx, wx - 130, 520, 260, 330, 8); fillStroke(ctx, '#f6f1e8', 8); rrect(ctx, wx - 112, 538, 224, 294, 4); fillStroke(ctx, '#ffe9a8', 4);
    ctx.fillStyle = '#d8312b'; ctx.beginPath(); ctx.moveTo(wx - 112, 538); ctx.quadraticCurveTo(wx - 60, 650, wx - 85, 832); ctx.lineTo(wx - 112, 832); ctx.fill(); ctx.beginPath(); ctx.moveTo(wx + 112, 538); ctx.quadraticCurveTo(wx + 60, 650, wx + 85, 832); ctx.lineTo(wx + 112, 832); ctx.fill();
    line(ctx, wx, 538, wx, 832, 7, '#f6f1e8'); rrect(ctx, wx - 150, 850, 300, 24, 6); fillStroke(ctx, '#f6f1e8', 6); }
  // porch light
  rrect(ctx, x0 + DOOR.w + 60, top + 120, 46, 80, 10); fillStroke(ctx, '#2b2230', 6); rrect(ctx, x0 + DOOR.w + 68, top + 132, 30, 52, 6); fillStroke(ctx, '#fff0a8', 4);
  // door frame + interior visible when it opens (warm hallway)
  rrect(ctx, x0 - 30, top - 30, DOOR.w + 60, DOOR.h + 30, 6); fillStroke(ctx, '#f6f1e8', 7);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, top, DOOR.w, DOOR.h); ctx.clip(); ctx.fillStyle = '#e7b85a'; ctx.fillRect(x0, top, DOOR.w, DOOR.h); ctx.fillStyle = '#9a6238'; ctx.fillRect(x0, FLOOR - 70, DOOR.w, 70); ctx.fillStyle = '#c98a3e'; ctx.fillRect(x0, top + DOOR.h * .55, DOOR.w, DOOR.h * .45 - 70);
  if (o.behind) o.behind(ctx);
  ctx.restore();
  doorLeaf(ctx, x0, top, DOOR.w, DOOR.h, o.open || 0, 'out');
  ctx.beginPath(); ctx.rect(x0, top, DOOR.w, DOOR.h); fillStroke(ctx, null, 7);
  // mailbox on the wall (left of door)
  rrect(ctx, 60, top + 230, 110, 140, 10); fillStroke(ctx, '#2b2230', 6); rrect(ctx, 75, top + 260, 80, 16, 4); fillStroke(ctx, '#e8c04a', 4);
  // step + doormat
  rrect(ctx, x0 - 90, FLOOR - 4, DOOR.w + 180, 46, 6); fillStroke(ctx, '#b9b1a6', 6);
  ctx.fillStyle = '#cbb796'; ctx.fillRect(-1400, FLOOR + 42, 3900, 1400);
  rrect(ctx, x0 + 30, FLOOR + 50, DOOR.w - 60, 40, 8); fillStroke(ctx, '#b8782e', 5); text(ctx, 'WELCOME', DOOR.x, FLOOR + 80, 28, '#5a3010', '#5a3010', 0, 'Poppins', 700);
  // potted plants either side
  for (const [px, ph] of [[190, 1], [x0 + DOOR.w + 120, 1.15]]) {
    const wob = Math.sin(t * 1.8 + px) * .04;
    ctx.save(); ctx.translate(px, FLOOR); ctx.rotate(wob); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, -90); ctx.quadraticCurveTo(i * 30, -200 * ph, i * 48, -250 * ph + Math.abs(i) * 30); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = '#3e9a4a'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK; } ctx.restore();
    ctx.beginPath(); ctx.moveTo(px - 70, FLOOR - 120); ctx.lineTo(px + 70, FLOOR - 120); ctx.lineTo(px + 52, FLOOR); ctx.lineTo(px - 52, FLOOR); ctx.closePath(); fillStroke(ctx, '#c9643a', 7);
  }
  // hedge at the far edges
  for (let i = 0; i < 6; i++) { circle(ctx, -260 + i * 70, FLOOR + 10 - (i % 2) * 30, 90); fillStroke(ctx, '#4a9e48', 6); circle(ctx, 1340 + i * 70, FLOOR + 10 - (i % 2) * 30, 90); fillStroke(ctx, '#4a9e48', 6); }
  if (window.__BOX) __BOX.push({ type: 'set', name: 'porch', x0: -1400, x1: 2500, y0: -900, y1: 2800 });
}

// knock fx: little impact lines beside the fist
function knockFx(ctx, x, y, k, side = -1) {
  if (k <= 0 || k >= 1) return; const a = 1 - k;
  ctx.save(); ctx.globalAlpha = a; for (let i = -1; i <= 1; i++) { const an = Math.PI + side * .0 + i * .55; line(ctx, x + Math.cos(an) * (30 + k * 30) * -side, y + Math.sin(an) * (30 + k * 30), x + Math.cos(an) * (60 + k * 50) * -side, y + Math.sin(an) * (60 + k * 50), 8, INK); } ctx.restore();
}
