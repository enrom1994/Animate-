// Look tests for v2: 0-1 hats, 1-2 black shapes, 2-8 the red ink rule on football, 8-9 kept shot before, 9-11 after the lift
const WORDS = []; const SHOTS = [];
const HATS = [['felt', '1633'], ['coif', '1314'], ['bowler', '1902'], ['tricorn', '1721'], ['fedora', '1943'], ['comb', '1976'], ['tall', '1647']];
const bx0 = bix({ x: 225, y: 900, s: 440 }).pose(0, 'handsHips').face(0, 'smirk'), bxS = bix({ x: 225, y: 900, s: 440 }).pose(0, 'handsHips');
function lineup(ctx, t) { ctx.fillStyle = '#e9dcc0'; ctx.fillRect(0, 0, 1920, 1080); ctx.fillStyle = '#cbb992'; ctx.fillRect(0, 900, 1920, 180); bx0.draw(ctx, t); HATS.forEach(([h, y], i) => { stampMan(ctx, t + i * .3, { x: 480 + i * 212, y: 900 + (i % 2) * 70, s: 400, hat: h, fl: -1 }); text(ctx, y, 480 + i * 212, 330 + (i % 2) * 60, 44, INK, null, 0); }); }
const tS = 3.7, tK = 6.0;
const bk = bix({ x: 700, y: FLOOR, s: 400 }).pose(0, 'run').move(2, 2.7, 960, null, 'out').pose(2.7, 'stand', { blend: .2 }).face(2, 'laugh').face(tS - .25, 'shock').pose(tS - .1, 'scared', { blend: .15 }).face(tS + 1, 'determined').pose(tK - .55, 'stand', { blend: .3 })
  .pose(tK - .24, 'stand', { feet: { L: [-.05, .98], R: [-.62, .72] }, hands: { L: [.5, .4], R: [-.5, .5] }, lean: .1, blend: .16 }).pose(tK - .05, 'stand', { feet: { L: [-.08, .98], R: [.84, .5] }, hands: { L: [-.6, .3], R: [.45, .5] }, lean: -.2, blend: .08 }).pose(tK + .3, 'cheer', { blend: .25 }).face(tK, 'laugh');
const cr = [[330, '#7a9a4a', 'cheer'], [1720, '#a5533a', 'wave'], [1500, '#4a6a9a', 'cheer']].map(([x, c, p], i) => actor({ name: 'c' + i, style: 'classic', s: 330, x, y: FLOOR - 6, cols: [c, c], hat: 'hood', hatCol: '#7a5a3a' }).pose(0, p).face(0, 'laugh').pose(tS, 'scared', { blend: .2 }).face(tS, 'shock').pose(tK + .2, 'cheer', { blend: .2 }).face(tK + .2, 'laugh'));
const cF = camera([[2, { x: 900, y: 610, z: 1.15 }], [tS - .1, { x: 1010, y: 640, z: 1.3 }, 'inout'], [tK - .2, { x: 1010, y: 640, z: 1.36 }], [tK + .8, { x: 980, y: 590, z: 1.12 }, 'out'], [9, { x: 990, y: 585, z: 1.1 }]]).hit(tS, 26).hit(tK, 12);
function ballAt(t) { if (t < 2.7) return [lerp(800, 1090, clamp((t - 2) / .7)), FLOOR - 30 - Math.abs(Math.sin((t - 2) * 7)) * 60]; if (t < tK) return [1090, FLOOR - 30]; const u = t - tK; return [1090 + u * 1150, FLOOR - 30 - 1000 * u + 520 * u * u]; }
function footballShot(ctx, l, t) {
  ctx.save(); cF.apply(ctx, t); setMedievalStreet(ctx, t); cr.forEach(a => a.draw(ctx, t));
  const free = t < tK ? 0 : clamp((t - tK) / .7), px = 1060, py = 625;
  bk.draw(ctx, t); const b = ballAt(t); football(ctx, b[0], b[1], 32, b[0] / 40);
  if (t >= tS && free < 1) { redInk(ctx, { x: px, y: py, w: 760, h: 700, rot: -.035, seed: 3, ink: 1, free, fx: 1090, fy: FLOOR - 40, wordY: .11, wordS: .155 }); bk.draw(ctx, t, { only: 'scarf' }); }
  // the Stamp Man hops in from the left, drives the stamp down, and stays beside his work
  const inK = clamp((t - 2.5) / .8), sx = lerp(180, 560, inK), pr = t < tS - .3 ? 0 : t < tS ? (t - tS + .3) / .3 : t < tS + .5 ? 1 : Math.max(0, 1 - (t - tS - .5) / .4);
  const fell = t > tK + .15, hatU = Math.max(0, t - tK - .15);
  stampMan(ctx, t, { x: sx, y: FLOOR + 34, s: 520, hat: 'coif', fl: 1, hop: inK < 1 ? 3 : 0, press: pr * pr, lean: fell ? -.1 * Math.exp(-hatU * 1.5) * Math.cos(hatU * 9) : 0, lookX: fell ? .1 : undefined });
  if (t >= tS && t < tS + .6) particles(ctx, t, { t0: tS, x: 760, y: FLOOR, ...FX.dust, n: 14 }); if (t >= tK) particles(ctx, t, { t0: tK, x: 1090, y: FLOOR - 30, ...FX.confetti, n: 26, s: 14 });
  ctx.restore(); placeLine(ctx, 'London', 1314); }
const bp = bix({ x: 760, y: FLOOR, s: 380 }).pose(0, 'push').face(0, 'happy');
const bq = bix({ x: 730, y: FLOOR, s: 560 }).pose(0, 'stand', { lean: .12 }).face(0, 'grin').grip(0, 99, 'R', t => [958, 548 + Math.max(0, Math.sin(t * 9)) * 8]).grip(0, 99, 'L', t => [935, 592 + Math.max(0, Math.sin(t * 9 + 2)) * 8]);
function arcadeOld(ctx, l, t) { ctx.save(); setArcade(ctx, t); bp.draw(ctx, t); ctx.restore(); }
function arcadeNew(ctx, l, t) { ctx.save(); const c = camera([[9, { x: 960, y: 640, z: 1 }], [11, { x: 960, y: 620, z: 1.06 }]]); c.apply(ctx, t); setArcade(ctx, t); ctx.fillStyle = 'rgba(16,8,30,.5)'; ctx.fillRect(-300, -300, 2600, 1300); glow(ctx, 1060, 560, 700, '255,190,90', .38); pinballMachine(ctx, t, 1085, FLOOR + 10, 1.18, 3); bq.draw(ctx, t); ctx.restore(); ctx.save(); ctx.fillStyle = '#120a1c'; ctx.beginPath(); ctx.moveTo(1560, 1080); ctx.lineTo(1610, 470); ctx.lineTo(1920, 430); ctx.lineTo(1920, 1080); ctx.fill(); ctx.restore(); liftPass(ctx); placeLine(ctx, 'New York', 1942, true); }
SHOTS.push({ start: 0, end: 1, draw: (c, l, t) => lineup(c, t) }, { start: 1, end: 2, draw: (c, l, t) => { lineup(c, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const im = c.getImageData(0, 0, c.canvas.width, c.canvas.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const bg = Math.abs(d[i] - 233) + Math.abs(d[i + 1] - 220) + Math.abs(d[i + 2] - 192) < 12 || Math.abs(d[i] - 203) + Math.abs(d[i + 1] - 185) + Math.abs(d[i + 2] - 146) < 12; if (!bg) d[i] = d[i + 1] = d[i + 2] = 20; } c.putImageData(im, 0, 0); c.restore(); } },
 { start: 2, end: 8, draw: footballShot, meta: { stake: true } }, { start: 8, end: 9, draw: arcadeOld }, { start: 9, end: 11, draw: arcadeNew });
cue(tS, 'thud', 1); cue(tK, 'hit', .5); cue(tK + .3, 'cheer', .35);
