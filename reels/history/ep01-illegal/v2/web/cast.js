// Shared cast and sets of film 1 v2. The kept ones are taken from ../web/sec3.js (v1).
const WORDS = [], SHOTS = [];
const shot = (start, end, draw, o = {}) => SHOTS.push(Object.assign({ start, end, tr: 'cut', draw }, o));
// times from the voice: L0(n) and L1(n) (sets.js, read from LINE) = a line's start and end, w(n, 'word', k) = the k-th time that word is said
const LINE = new Proxy({}, { get: (_, n) => [WT[n].s, WT[n].e] }), w = (n, x, k = 0) => { const q = WT[n].w.filter(a => a[0] === x); if (!q[k]) throw new Error('no word ' + x + ' in line ' + n); return q[k][1]; };
const person = (o) => actor(Object.assign({ name: 'p', style: 'classic', s: 330, x: 0, y: FLOOR, cols: ['#8a8a8a', '#8a8a8a'] }, o));
const king = (o) => person(Object.assign({ name: 'king', s: 380, hat: 'crown', robe: '#7a1f3a', cols: ['#a8324a', '#a8324a'], pants: '#3a2a3a', beard: '#7a4a2a', autoTurn: false, turn: .3 }, o));
const villager = (i, o) => person(Object.assign({ name: 'vil' + i, s: [325, 340, 315, 335, 320][i % 5], cols: [['#8a5a3a', '#8a5a3a'], ['#6a7a3a', '#6a7a3a'], ['#7a4a5a', '#7a4a5a'], ['#4a6a7a', '#4a6a7a'], ['#a07a3a', '#a07a3a']][i % 5], pants: '#5a4632', shoes: '#4a3222', hat: ['hair', 'beret', 'bun', 'hair', 'spiky'][i % 5], hatCol: ['#4a2c1a', '#6a3a2a', '#7a4a22', '#2a1a12', '#8a5a2a'][i % 5] }, o));
const soldier = (o) => person(Object.assign({ name: 'guard', s: 370, cols: ['#8a8f9a', '#8a8f9a'], pants: '#3a3a44', hat: 'helmet', hatCol: '#a4a9b4' }, o));
function halberd(ctx, x, y) { line(ctx, x, y - 330, x, y + 128, 12, '#6b4024'); path(ctx, [[x - 10, y - 330], [x, y - 420], [x + 10, y - 330]], true); fillStroke(ctx, '#c4c9d2', 5); path(ctx, [[x + 6, y - 320], [x + 62, y - 336], [x + 54, y - 250], [x + 6, y - 266]], true); fillStroke(ctx, '#c4c9d2', 5); }
const kick = (p, tk, land = 'stand') => p.pose(tk - .24, 'stand', { feet: { L: [-.05, .98], R: [-.62, .72] }, hands: { L: [.5, .4], R: [-.5, .5] }, lean: .1, blend: .16 }).pose(tk - .05, 'stand', { feet: { L: [-.08, .98], R: [.84, .5] }, hands: { L: [-.6, .3], R: [.45, .5] }, lean: -.2, blend: .08 }).pose(tk + .3, land, { blend: .25 });
const arcBall = (t, t0, t1, x0, x1, h, y = FLOOR - 36) => { const u = clamp((t - t0) / (t1 - t0)); return [lerp(x0, x1, u), y - h * 4 * u * (1 - u)]; };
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
function setLinks(ctx, t) {   // a grey sea, green hills, a stone tower house
  vigSky(ctx, '#a9c9dc', '#eef1ea'); for (let i = 0; i < 4; i++) puff(ctx, ((i * 620 + t * 22) % 2800) - 400, 150 + (i % 2) * 80, .9);
  ctx.fillStyle = '#5f8ea6'; ctx.fillRect(-600, FLOOR - 250, 3200, 260); for (let i = 0; i < 9; i++) { const x = ((i * 330 + t * 24) % 3000) - 500; line(ctx, x, FLOOR - 222 + (i % 2) * 26, x + 90, FLOOR - 222 + (i % 2) * 26, 5, 'rgba(255,255,255,.4)'); }
  ctx.fillStyle = '#7f9f6a'; ctx.beginPath(); ctx.moveTo(-600, FLOOR); for (let x = -600; x <= 2600; x += 40) ctx.lineTo(x, FLOOR - 120 - 170 * Math.exp(-(((x - 960) / 330) ** 2)) - 26 * Math.sin(x / 170)); ctx.lineTo(2600, FLOOR + 10); ctx.closePath(); ctx.fill();
  const cx = 1800, cy = FLOOR - 120; rrect(ctx, cx - 75, cy - 260, 150, 270, 4); fillStroke(ctx, '#a7a39c', 6); for (let i = 0; i < 4; i++) { rrect(ctx, cx - 81 + i * 44, cy - 290, 30, 36, 2); fillStroke(ctx, '#a7a39c', 5); } for (const y of [cy - 200, cy - 110]) { rrect(ctx, cx - 14, y, 28, 46, 12); fillStroke(ctx, '#4a4655', 4); }
  ctx.fillStyle = '#86b562'; ctx.fillRect(-600, FLOOR - 60, 3200, 700); for (let i = 0; i < 40; i++) { const x = -500 + ((i * 397) % 3000), y = FLOOR - 40 + ((i * 53) % 260); line(ctx, x, y, x + 7, y - 20, 5, '#6b9a4a'); line(ctx, x + 10, y, x + 14, y - 16, 5, '#6b9a4a'); }
}
function target(ctx, x, y, r = 110) { [['#fff', 1], ['#e8413a', .78], ['#fff', .56], ['#e8413a', .34], ['#f7d23a', .14]].forEach(([c, k]) => { circle(ctx, x, y, r * k); fillStroke(ctx, c, 5); }); line(ctx, x - 50, y + r, x - 80, y + r + 200, 10, '#5a3a22'); line(ctx, x + 50, y + r, x + 80, y + r + 200, 10, '#5a3a22'); }
function cupToLips(ctx, h, k) { ctx.save(); ctx.translate(h.R[0] + 10 - 58 * k, h.R[1] - 6 + 8 * k); ctx.rotate(-.5 * k); cup(ctx, 0, 0, 20 + 13 * k); ctx.restore(); if (k > .5) { ellipse(ctx, h.R[0] - 12, h.R[1] + 2, 17, 14, .3); ctx.fillStyle = INK; ctx.fill(); } }
const sultan = (o) => actor(Object.assign({ name: 'sultan', style: 'classic', y: FLOOR, s: 470, hat: 'turban', hatCol: '#b8322a', robe: '#8a1f2a', cols: ['#2f7f6a', '#2f7f6a'], pants: '#3a2a3a', beard: '#2a1a14', autoTurn: false, turn: .5 }, o));
// a black shape of anything (shadows on a wall): drawn on its own canvas, then filled
let SH_C = null; function shadowOf(ctx, alpha, col, draw) { if (!SH_C) SH_C = document.createElement('canvas'); SH_C.width = ctx.canvas.width; SH_C.height = ctx.canvas.height; const g = SH_C.getContext('2d'); g.setTransform(ctx.getTransform()); draw(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, SH_C.width, SH_C.height); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.drawImage(SH_C, 0, 0); ctx.restore(); }
// a street of old timber houses, day; people in front get their own light
function crowdOf(n, x0, x1, y, o = {}) { return Array.from({ length: n }, (_, i) => villager(i, Object.assign({ name: (o.pre || 'cr') + i, x: x0 + (x1 - x0) * (i + .5) / n + ((i * 37) % 23 - 11), y: y + ((i * 29) % 3) * 12, flip: i % 2 ? -1 : 1 }, o.a || {}))); }

function floral(ctx, x0, y0, x1, y1, k = 1, ground = '#f6c945') { ctx.fillStyle = ground; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); const st = 46 * k; let r = 0; for (let y = y0 + st * .4; y < y1 + st; y += st * .8, r++) for (let x = x0 + (r % 2 ? st * .5 : 0); x < x1 + st; x += st) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r; circle(ctx, x + Math.cos(a) * 9 * k, y + Math.sin(a) * 9 * k, 6.5 * k); ctx.fillStyle = '#d6343c'; ctx.fill(); } circle(ctx, x, y, 5 * k); ctx.fillStyle = '#fff6da'; ctx.fill(); ellipse(ctx, x + st * .42, y + 6 * k, 9 * k, 4 * k, .7); ctx.fillStyle = '#2f7f9a'; ctx.fill(); } }
