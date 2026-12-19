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
const LX = 640, TOPY = 520, WHEEL = [LX - 10, 585];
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

// ================= effects, camera and sound showcase (items 4-7) =================
SHOTS[SHOTS.length - 1].tr = 'zoom';
const T3 = T2 + 4.6;   // 14.6: the flood room
const WTOP = t => FLOOR - 520 * EASES.inout(clamp((t - T3) / 3.6));
const blue = actor({ name: 'blue', style: 'trait', s: 300, x: 560, y: FLOOR, col: '#3d7be8' });
blue.pose(T3, 'scared').face(T3, 'shock').pose(T3 + .9, 'tread', { blend: .3 }).face(T3 + .9, 'scared').face(T3 + 2.8, 'determined');
cue(T3, 'splash', .9); cue(T3 + 1.2, 'bubble', .6); cue(T3 + 2.2, 'bubble', .6);
const cam5 = camera([[T3, { x: 540, y: 1050, z: 1.05 }], [T3 + 4, { x: 560, y: 900, z: 1.25 }, 'inout']]);
SHOTS.push({ start: T3, end: T3 + 4, tr: 'flash', meta: { change: true }, draw(ctx, lt, t) {
  cam5.apply(ctx, t); room(ctx, '#5d6673', '#3b424c');
  rrect(ctx, 0, 760, 70, 60, 8); fillStroke(ctx, '#8a8f96', 8);                 // the burst pipe
  const top = WTOP(t);
  stream(ctx, t, 70, 790, top, 40, 1);
  shaft(ctx, 760, 300, 150, 1300, Math.PI / 2 + .12, .3);
  const surfY = top + Math.sin(t * 3) * 6;
  blue.draw(ctx, t, { y: Math.min(FLOOR, surfY + 280) });
  water(ctx, t, { x0: -200, x1: 1300, top, bottom: FLOOR + 600, amp: 10 });
  FX.bubbles(ctx, t, 560, FLOOR - 40, T3 + .5, T3 + 4, 300);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  counter(ctx, 70, 330, (FLOOR - top) / 160, 4, '#3d7be8', 'WATER m ');
} });
// impact: a punch breaks a crate
const T4 = T3 + 4;
const puncher = actor({ name: 'puncher', style: 'classic', s: 520, x: 300, y: FLOOR, cols: ['#e0392f', '#e0392f'], hat: 'headband', hatCol: '#222' });
puncher.pose(T4, 'stand').face(T4, 'determined').pose(T4 + .55, 'jumpCrouch', { blend: .2 }).pose(T4 + .9, 'punch', { blend: .08, arms: 'back' }).face(T4 + .9, 'shout')
  .pose(T4 + 1.8, 'flex', { blend: .3 }).face(T4 + 1.8, 'proud');
const HIT = T4 + .95; cue(HIT, 'hit', 1); cue(HIT, 'crack', .8); cue(T4 + 1.8, 'ding', .5);
const cam6 = camera([[T4, { x: 470, y: 1060, z: 1.2 }], [T4 + 3, { x: 520, y: 1060, z: 1.3 }]]).hit(HIT, 34, .5).punch(HIT, .14, .4);
SHOTS.push({ start: T4, end: T4 + 3, tr: 'whip', dir: 'right', meta: { change: true }, draw(ctx, lt, t) {
  cam6.apply(ctx, t); room(ctx, '#f0d9b5', '#b9875a');
  if (t < HIT) { rrect(ctx, 500, FLOOR - 220, 220, 220, 10); fillStroke(ctx, '#d9a35a', 9); line(ctx, 500, FLOOR - 150, 720, FLOOR - 150, 7); }
  FX.debris(ctx, t, 610, FLOOR - 110, HIT, 3, ['#d9a35a', '#b07a3a', '#e8c07a']);
  FX.dust(ctx, t, 610, FLOOR - 20, HIT, 2.2);
  FX.sparks(ctx, t, 505, FLOOR - 140, HIT, 1.4);
  puncher.draw(ctx, t);
  speedLines(ctx, t, 640, 880, clamp(1 - (t - HIT) / .35) * (t >= HIT ? 1 : 0));
} });
// parallax + follow camera + trail + stamp + confetti
const T5 = T4 + 3;
const runner = actor({ name: 'runner', style: 'trait', s: 320, x: -100, y: FLOOR, col: '#3fbf5a' });
runner.pose(T5, 'run').move(T5, T5 + 2.2, 1500, null, 'out').face(T5, 'determined').pose(T5 + 2.2, 'cheerJump', { blend: .25 }).face(T5 + 2.2, 'laugh');
cue(T5 + 2.25, 'sting', .9); cue(T5 + 2.25, 'cheer', .5);
const cam7 = camera([[T5, { follow: runner, dx: 120, dy: 250, z: 1.1 }], [T5 + 2.2, { follow: runner, dx: 0, dy: 260, z: 1.25 }], [T5 + 3.6, { follow: runner, dx: 0, dy: 280, z: 1.35 }]], { anchor: [540, 1000] });
SHOTS.push({ start: T5, end: T5 + 3.6, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  ctx.fillStyle = '#9fd3f0'; ctx.fillRect(0, 0, W, H);
  layers(ctx, cam7, t, [
    { depth: .25, blur: 2, draw: c => { c.fillStyle = '#7fa6c4'; for (let i = -3; i < 12; i++) { c.beginPath(); c.moveTo(i * 380, FLOOR - 50); c.lineTo(i * 380 + 190, FLOOR - 520 - 120 * hash(i)); c.lineTo(i * 380 + 380, FLOOR - 50); c.fill(); } c.fillStyle = '#86b874'; c.fillRect(-3000, FLOOR - 60, 9000, 1400); } },
    { depth: .6, draw: c => { c.fillStyle = '#78b866'; c.fillRect(-3000, FLOOR - 10, 9000, 1400); for (let i = -3; i < 16; i++) { const x = i * 260; c.fillStyle = '#5a3d26'; c.fillRect(x - 12, FLOOR - 260, 24, 260); circle(c, x, FLOOR - 300, 95 + 20 * hash(i + 4)); c.fillStyle = '#3f9a52'; c.fill(); } fire(c, t, 900, FLOOR - 20, 170, 260); FX.smoke(c, t, 900, FLOOR - 260, T5 - 2, T5 + 4, 1.6); } },
    { depth: 1, draw: c => { c.fillStyle = '#6fbf5f'; c.fillRect(-3000, FLOOR, 8000, 900); if (t < T5 + 2.2) trail(c, runner, t, 3); runner.draw(c, t); FX.confetti(c, t, runner.x(T5 + 2.2), FLOOR - 500, T5 + 2.2); FX.dust(c, t, runner.x(T5 + 2.2), FLOOR, T5 + 2.2, .8); } },
    { depth: 1.5, draw: c => { c.fillStyle = '#4f9f43'; for (let i = -6; i < 30; i++) { const x = i * 140; c.beginPath(); c.moveTo(x, FLOOR + 420); c.lineTo(x + 30, FLOOR + 230); c.lineTo(x + 60, FLOOR + 420); c.fill(); } } },
  ]);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stamp(ctx, t, T5 + 2.25, 'ESCAPED', 540, 520, '#2fa84f', 120);
} });

// cast sheet (25.2-26.2 s): hair, hats and outfits on both styles
const T6 = T5 + 3.6;
const CAST = [
  ['long', { style: 'classic', hat: 'long', hatCol: '#6b3e26', cols: ['#e86fa3', '#e86fa3'], outfit: 'dress' }],
  ['ponytail', { style: 'classic', hat: 'ponytail', hatCol: '#e2b04a', cols: ['#3fae8a', '#3fae8a'], pants: '#2e3f6e', shoes: '#ffffff' }],
  ['bun', { style: 'classic', hat: 'bun', hatCol: '#2b2b2b', cols: ['#f2c14e', '#f2c14e'], outfit: 'skirt', dressCol: '#3b4c8c' }],
  ['spiky', { style: 'classic', hat: 'spiky', hatCol: '#d9542b', cols: ['#4a7fe0', '#2e5bb5'], pants: '#3a3a3a', shoes: '#d33' }],
  ['tophat', { style: 'classic', hat: 'tophat', hatCol: '#2a2a2a', cols: ['#7a4fc9', '#7a4fc9'] }],
  ['helmet', { style: 'classic', hat: 'helmet', hatCol: '#f2c230', cols: ['#e8762c', '#e8762c'], pants: '#4b5a7a', shoes: '#5a3a22' }],
  ['trait', { style: 'trait', col: '#e8413a' }],
  ['trait + dress', { style: 'trait', col: '#3fae8a', hat: 'ponytail', hatCol: '#6b3e26', outfit: 'dress', dressCol: '#e86fa3', shoes: '#fff' }],
  ['trait + shoes', { style: 'trait', col: '#4a7fe0', hat: 'cap', hatCol: '#222', shoes: '#ffffff' }],
  ['side view', { style: 'classic', hat: 'hood', hatCol: '#5b6b7a', cols: ['#5b6b7a', '#5b6b7a'], turn: 1 }],
  ['side, talking', { style: 'classic', hat: 'ponytail', hatCol: '#e2b04a', cols: ['#e86fa3', '#e86fa3'], outfit: 'dress', turn: 1 }],
  ['trait side', { style: 'trait', col: '#f2a33a', turn: 1 }],
].map(([label, o], i) => {
  const a = actor(Object.assign({ name: label, s: o.style === 'trait' ? 250 : 270, x: 190 + (i % 3) * 350, y: 400 + Math.floor(i / 3) * 450 }, o));
  a.pose(T6, i % 2 ? 'relaxed' : 'stand').face(T6, ['happy', 'calm', 'grin', 'smirk', 'proud', 'determined', 'calm', 'laugh', 'happy', 'calm', 'happy', 'determined'][i]);
  if (o.turn) a.turn(T6, o.turn); if (i === 10) a.say(T6, T6 + 1);
  return [label, a];
});
SHOTS.push({ start: T6, end: T6 + 1, tr: 'cut', draw(ctx, lt, t) {
  ctx.fillStyle = '#f4ede0'; ctx.fillRect(0, 0, W, H);
  for (const [label, a] of CAST) { a.draw(ctx, t); text(ctx, label, a.x(t), a.y(t) + 50, 30, INK); }
} });

// reactions and hands sheet (26.2-27.2 s)
const T7 = T6 + 1;
const EMO = ['!', '?', 'anger', 'sweat', 'love', 'idea', 'zzz', 'stars', 'sparkle', 'music', 'shock'];
const EMO_MOOD = { '!': 'shock', '?': 'calm', anger: 'angry', sweat: 'scared', love: 'happy', idea: 'grin', zzz: 'sleep', stars: 'out', sparkle: 'proud', music: 'happy', shock: 'shock' };
const EMOS = EMO.map((k, i) => {
  const a = actor({ name: 'e' + i, style: 'classic', s: 210, x: 150 + (i % 4) * 260, y: 430 + Math.floor(i / 4) * 400, cols: ['#4a7fe0', '#4a7fe0'] });
  a.pose(T7, 'stand').face(T7, EMO_MOOD[k]).emote(T7 - .5, k, 3); return [k, a];
});
const HANDSET = [['point', 'point'], ['thumbsUp', 'thumbs up'], ['shrug', 'open'], ['punch', 'fist']].map(([p, label], i) => {
  const a = actor({ name: 'h' + i, style: i % 2 ? 'trait' : 'classic', s: i % 2 ? 230 : 250, x: 150 + i * 260, y: 1700, cols: ['#e8762c', '#e8762c'], col: '#3fae8a' });
  a.pose(T7, p); return [label, a];
});
SHOTS.push({ start: T7, end: T7 + 1, tr: 'cut', draw(ctx, lt, t) {
  ctx.fillStyle = '#f4ede0'; ctx.fillRect(0, 0, W, H);
  for (const [k, a] of EMOS) { a.draw(ctx, t); text(ctx, k, a.x(t), a.y(t) + 42, 28, INK); }
  for (const [k, a] of HANDSET) { a.draw(ctx, t); text(ctx, k, a.x(t), a.y(t) + 42, 28, INK); }
} });
