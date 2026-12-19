// core demo: a pose sheet and a short acting test, all authored on the timeline
const FLOOR = 1380;
function room(ctx, wall = '#f3e2c4', floorC = '#c99a6b') {
  ctx.fillStyle = wall; ctx.fillRect(-2000, -2000, 5080, 2000 + FLOOR);
  ctx.fillStyle = shadeHex(wall, -.06); for (let x = -2000; x < 3080; x += 90) ctx.fillRect(x, -2000, 40, 2000 + FLOOR);
  ctx.fillStyle = floorC; ctx.fillRect(-2000, FLOOR, 5080, 2000);
  ctx.fillStyle = shadeHex(floorC, -.2); ctx.fillRect(-2000, FLOOR, 5080, 14);
}
const SHOTS = [];
// --- pose sheet (still at 0.5 s) and mood sheet (still at 1.5 s)
const PN = Object.keys(POSES);
SHOTS.push({ start: 0, end: 1, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  ctx.fillStyle = '#f6efe2'; ctx.fillRect(0, 0, W, H);
  PN.forEach((n, i) => { const cx = 135 + (i % 4) * 270, cy = 330 + Math.floor(i / 4) * 235;
    drawFigure(ctx, { x: cx, y: cy, s: 190, style: i % 2 ? 'trait' : 'classic', col: '#3d7be8', cols: ['#e0392f', '#e0392f'], pose: POSES[n], face: MOODS.calm, flip: 1, name: n });
    text(ctx, n, cx, cy + 32, 26, INK); });
} });
const MN = Object.keys(MOODS);
SHOTS.push({ start: 1, end: 2, tr: 'cut', draw(ctx, lt, t) {
  ctx.fillStyle = '#f6efe2'; ctx.fillRect(0, 0, W, H);
  MN.forEach((n, i) => { const cx = 135 + (i % 4) * 270, cy = 560 + Math.floor(i / 4) * 330;
    drawFigure(ctx, { x: cx, y: cy, s: 300, style: 'classic', cols: ['#7a4fc0', '#7a4fc0'], pose: POSES.stand, face: MOODS[n], flip: 1, turn: .2, name: n });
    text(ctx, n, cx, cy + 30, 28, INK); });
} });
// --- acting test, starts at 2 s
const T0 = 2;
const dez = actor({ name: 'dez', style: 'classic', s: 560, x: -250, y: FLOOR, cols: ['#4fa84a', '#4fa84a'], hat: 'beanie', hatCol: '#f07a1e' });
dez.pose(T0, 'walk').move(T0, T0 + 1.6, 520, null, 'out').pose(T0 + 1.6, 'stand', { blend: .3 })
   .pose(T0 + 1.95, 'wave', { blend: .25 }).face(T0 + 1.9, 'happy').say(T0 + 2.1, T0 + 2.9)
   .pose(T0 + 3.1, 'shrug', { blend: .2 }).face(T0 + 3.1, 'smirk').look(T0 + 3.1, [.6, 0]);
const max = actor({ name: 'max', style: 'trait', s: 330, x: -200, y: FLOOR, col: '#3d7be8' });
const T1 = T0 + 4;
max.pose(T1, 'run').move(T1, T1 + .9, 300, null, 'linear').face(T1, 'determined')
   .jump(T1 + 1.05, T1 + 1.65, 760, 260).face(T1 + 1.0, 'shock').face(T1 + 1.7, 'happy')
   .pose(T1 + 2.0, 'cheerJump', { blend: .2 }).face(T1 + 2.0, 'laugh').flip(T1 + 1.9, -1);
// ladder + wheel
const LX = 640, TOPY = 520, WHEEL = [LX + 6, 455];
const red = actor({ name: 'red', style: 'trait', s: 330, x: 280, y: FLOOR, col: '#e8413a' });
const T2 = T1 + 4;
red.pose(T2, 'walk').move(T2, T2 + .8, LX - 70, null, 'out').face(T2, 'determined')
   .pose(T2 + .8, 'climb', { blend: .15 }).move(T2 + .8, T2 + 2.4, LX - 70, TOPY + 300, 'inout')
   .grip(T2 + 2.4, T2 + 4.2, 'R', t => [WHEEL[0] + Math.cos(t * 5) * 40, WHEEL[1] + Math.sin(t * 5) * 40])
   .grip(T2 + 2.4, T2 + 4.2, 'L', t => [WHEEL[0] - Math.cos(t * 5) * 40, WHEEL[1] - Math.sin(t * 5) * 40])
   .face(T2 + 3.4, 'tired').face(T2 + 4.2, 'sad');
function ladder(ctx) { ctx.lineWidth = 14; ctx.strokeStyle = '#7a5230'; ctx.lineCap = 'round'; line(ctx, LX - 40, FLOOR, LX - 40, 420, 14, '#7a5230'); line(ctx, LX + 40, FLOOR, LX + 40, 420, 14, '#7a5230'); for (let y = FLOOR - 60; y > 430; y -= 75) line(ctx, LX - 40, y, LX + 40, y, 10, '#8f6238'); }
function wheel(ctx, t) { ctx.save(); ctx.translate(WHEEL[0], WHEEL[1]); ctx.rotate(t > T2 + 2.4 ? (Math.min(t, T2 + 4.2) - T2 - 2.4) * 5 : 0); circle(ctx, 0, 0, 52); ctx.lineWidth = 12; ctx.strokeStyle = '#c8402e'; ctx.stroke(); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); line(ctx, 0, 0, 52, 0, 8, '#c8402e'); } circle(ctx, 0, 0, 12); ctx.fillStyle = '#c8402e'; ctx.fill(); ctx.restore(); }
// shots
const cam1 = camera([[T0, { x: 360, y: 1050, z: 1.0 }], [T0 + 1.6, { x: 520, y: 1000, z: 1.25 }, 'inout'], [T0 + 4, { x: 520, y: 980, z: 1.35 }]]);
SHOTS.push({ start: T0, end: T1, tr: 'whip', dir: 'up', meta: { change: true }, draw(ctx, lt, t) { cam1.apply(ctx, t); room(ctx); dez.draw(ctx, t); } });
const cam2 = camera([[T1, { x: 300, y: 1150, z: 1.1 }], [T1 + 1.6, { x: 640, y: 1100, z: 1.0 }], [T1 + 4, { x: 720, y: 1150, z: 1.25 }]]).hit(T1 + 1.65, 22);
const box = (ctx) => { rrect(ctx, 470, FLOOR - 150, 170, 150, 10); fillStroke(ctx, '#d9a35a', 8); line(ctx, 470, FLOOR - 100, 640, FLOOR - 100, 6); };
SHOTS.push({ start: T1, end: T2, tr: 'whip', dir: 'left', meta: { change: true }, draw(ctx, lt, t) { cam2.apply(ctx, t); room(ctx, '#d8e9f3', '#8fa0b0'); box(ctx); max.draw(ctx, t); } });
const cam3 = camera([[T2, { x: 500, y: 1050, z: .95 }], [T2 + 2.4, { x: 600, y: 700, z: 1.2 }, 'inout'], [T2 + 4.6, { x: 610, y: 690, z: 1.35 }]]);
SHOTS.push({ start: T2, end: T2 + 4.6, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) { cam3.apply(ctx, t); room(ctx, '#e7e0d3', '#9b8c78'); ladder(ctx); wheel(ctx, t); red.draw(ctx, t); } });
