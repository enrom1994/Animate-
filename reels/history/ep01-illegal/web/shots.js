// History ep. 1: "Things You Do Every Day That Used to Be Illegal". Shots per SHOTLIST.md; times come from LINE (timing.js).
const SHOTS = [];
const shot = (start, end, draw, o = {}) => SHOTS.push(Object.assign({ start, end, tr: 'cut', draw }, o));
const cut = n => L0(n) - .2;   // shots change just before a line starts (the picture leads the voice)

// ================= Cold open: Istanbul, 1633 (lines 1-8) =================
const CUPX = 1060, BIXX = 830;
// the cup in Bix's hand; k 0..1 brings its rim from beside the hand to his lips and tips it (a sip, not a cup at the cheek)
function cupToLips(ctx, h, k) { ctx.save(); ctx.translate(h.R[0] + 10 - 68 * k, h.R[1] - 6 + 6 * k); ctx.rotate(-.5 * k); cup(ctx, 0, 0, 20 + 5 * k); ctx.restore(); }
const bixCafe = bix({ x: BIXX, flip: 1, autoTurn: false, turn: .55,
  prop(ctx, h) { if (!window.__cup) return; const k = clamp((window.__t - tSip) / .5); cupToLips(ctx, h, ease(k)); } });
// sit at the cushion; reach for the cup, lift it, sip; freeze when the door bangs
const tLift = L0(1) + 2.2, tSip = cut(2) + .4, tBang = L0(4) + 1.1;
bixCafe.pose(0, 'sit').face(0, 'calm')
  .pose(tLift - .6, 'sit', { hands: { R: [.75, .55] }, blend: .4 })
  .pose(tLift, 'sit', { hands: { R: [.6, .05] }, blend: .5 })
  .pose(tSip, 'sit', { hands: { R: [.44, -.52] }, blend: .5 }).face(tSip, 'calm', { set: { eye: .35 } })
  .pose(tBang, 'sit', { hands: { R: [.62, -.05], L: [-.1, .35] }, blend: .12 }).face(tBang, 'shock').emote(tBang + .05, '!', 1.2).look(tBang, [-.9, 0]).turn(tBang, -.2);
const cupInHand = t => t >= tLift - .15;
function cafe(ctx, t, o = {}) {
  setCoffeeHouse(ctx, t, o);
  cushion(ctx, BIXX);
  coffeeTable(ctx, t, CUPX + 40, !cupInHand(t));
  window.__cup = cupInHand(t); window.__t = t; bixCafe.draw(ctx, t); window.__cup = false;
}
// 1. push in through the window: lamplight, steam, Bix lifts the cup; a torch passes outside
const cam1 = camera([[0, { x: 1000, y: 560, z: 1.0 }], [cut(2), { x: 930, y: 660, z: 1.5 }, 'inout']], { drift: .6 });
shot(0, cut(2), (ctx, lt, t) => {
  cam1.apply(ctx, t); cafe(ctx, t, { torch: 1250 + (t / cut(2)) * 520 }); coffeeFront(ctx);
  if (cupInHand(t)) steam(ctx, t, BIXX + 120, FLOOR - 300, .5);
  if (t < 1.2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${1 - t / 1.2})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { meta: { stake: true, kind: 'establish' } });
cue(.3, 'riser', .25);
// 2. close on the cup at his lips; silence, a low drum on "killed"
const cam2 = camera([[cut(2), { x: BIXX + 70, y: FLOOR - 270, z: 2.5 }], [cut(3), { x: BIXX + 80, y: FLOOR - 280, z: 2.85 }, 'inout']]);
shot(cut(2), cut(3), (ctx, lt, t) => {
  cam2.apply(ctx, t); cafe(ctx, t, { torch: 1820 });
  steam(ctx, t * .35, BIXX + 120, FLOOR - 330, .9);
}, { meta: { stake: true } });
cue(L1(2) - .35, 'boom', .55);
// 3. outside: a guard (a generic figure, not anyone real) nails the decree to a wall in torchlight.
// The notice already hangs on two nails; the top-right one still sticks out, and his near hand drives it in
// with three blows (it sinks a little each time). His other hand holds spare nails at his side.
const tNail = [L0(3) + .7, L0(3) + 1.3, L0(3) + 1.9];
const DEC = { x: 880, y: 640, w: 220, h: 190 };
const NAIL = [0, 1, 2].map(() => [DEC.x + DEC.w - 20, DEC.y + 18]);
const tFlat = L0(3) + .35;
const guard = actor({ name: 'guard', style: 'classic', s: 440, x: 1230, y: FLOOR, flip: -1, autoTurn: false, turn: .35, cols: ['#7a2a24', '#7a2a24'], hat: 'helmet', hatCol: '#8a8a92' });
// where the hammer hand is: up and back before each blow, snapping onto the nail at the blow
function hammerHand(t) {
  const i = tNail.findIndex(x => t < x + .22); const k = i < 0 ? 2 : i, tn = tNail[k], [nx, ny] = NAIL[k];
  const u = clamp((t - (tn - .32)) / .32), down = easeIn(u), back = clamp((t - tn) / .22);
  const hit = [nx + 70, ny + 26], up = [nx + 44, ny - 20];
  const w = t > tn ? easeOut(back) : 1 - down;
  return [lerp(hit[0], up[0], w), lerp(hit[1], up[1], w), w];
}
guard.pose(0, 'stand').face(0, 'determined')
  .grip(cut(3), cut(4), 'L', t => { const h = hammerHand(t); return [h[0], h[1]]; }, .1)
  .prop(cut(3), cut(4), (ctx, h, fl, t) => {
    const [hx, hy, w] = hammerHand(t), k = tNail.findIndex(x => t < x + .22), [nx, ny] = NAIL[k < 0 ? 2 : k];
    const aHit = (Math.atan2(ny - h.L[1], nx - h.L[0]) + TAU) % TAU, a = lerp(aHit, 4.55, w);   // raised: head up and back, turning the short way
    ctx.save(); ctx.translate(h.L[0], h.L[1]); ctx.rotate(a);
    line(ctx, -12, 0, 66, 0, 12, '#8a5a32'); ctx.save(); ctx.translate(72, 0); rrect(ctx, -11, -22, 22, 44, 5); fillStroke(ctx, '#5a5a5a', 5); ctx.restore();
    ctx.restore();
  });
function decreeWall(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 1080, [[0, '#2a2420'], [1, '#4a3a2c']]); ctx.fillRect(-400, -400, 2800, 1900);
  for (let y = -60; y < FLOOR; y += 90) for (let x = -400 + (y / 90 % 2) * 90; x < 2400; x += 180) { rrect(ctx, x + 4, y + 4, 172, 82, 8); ctx.fillStyle = '#5a4634'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#2a2018'; ctx.stroke(); }
  ctx.fillStyle = '#3a2e24'; ctx.fillRect(-400, FLOOR, 2800, 400); line(ctx, -400, FLOOR, 2400, FLOOR, 6);
  glow(ctx, 1500, 380, 700, '255,140,50', .55 + .06 * Math.sin(t * 13));
  // the notice hangs from its top-left nail and swings until the guard's hand presses it flat
  const sw = 0;
  ctx.save(); ctx.translate(DEC.x + 22, DEC.y + 20); ctx.rotate(sw); ctx.translate(-DEC.x - 22, -DEC.y - 20);
  ctx.fillStyle = '#efe0bc'; ctx.fillRect(DEC.x, DEC.y, DEC.w, DEC.h); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(DEC.x, DEC.y, DEC.w, DEC.h);
  for (let i = 0; i < 4; i++) line(ctx, DEC.x + 26, DEC.y + 92 + i * 24, DEC.x + DEC.w - 26 - (i % 3) * 34, DEC.y + 92 + i * 24, 5, '#6a5636');
  text(ctx, 'BY ORDER', DEC.x + DEC.w / 2, DEC.y + 50, 32, '#7a1f1f', INK, 0);
  ctx.restore();
  // nails: the first is already in; each blow drives the next one deeper (its head sits lower and smaller)
  circle(ctx, DEC.x + 22, DEC.y + 20, 8); fillStroke(ctx, '#8a8a8a', 4);
  // before the first blow the nail stands out from the wall (a longer head and shank); each blow drives it in
  { const n = tNail.filter(x => t >= x).length, out = [14, 9, 5, 0][n], [nx, ny] = NAIL[0];
    if (out) line(ctx, nx, ny, nx + out * .6, ny - out, 4, '#6a6a6a'); circle(ctx, nx + out * .6, ny - out, 8); fillStroke(ctx, '#8a8a8a', 4); }
  tNail.forEach(tn => { if (t > tn && t < tn + .12) { const [nx, ny] = NAIL[tNail.indexOf(tn)]; for (let a = 0; a < 6; a++) line(ctx, nx + Math.cos(a) * 18, ny + Math.sin(a) * 18, nx + Math.cos(a) * 40, ny + Math.sin(a) * 40, 4, '#ffe066'); } });
  guard.draw(ctx, t);
}
const cam3 = camera([[cut(3), { x: 1040, y: 640, z: 1.45 }], [cut(4), { x: 1060, y: 650, z: 1.65 }, 'inout']]).hit(tNail[0], 10).hit(tNail[1], 10).hit(tNail[2], 14);
shot(cut(3), cut(4), (ctx, lt, t) => { cam3.apply(ctx, t); decreeWall(ctx, t); }, { meta: { change: true } });
tNail.forEach(tn => cue(tn, 'thud', .7));
// 4. back inside: the door bangs open, light floods, Bix freezes; a hard cut with a hit on the sip (a black frame here read as a glitch)
const cam4 = camera([[cut(4), { x: 760, y: 560, z: 1.25 }], [tBang, { x: 740, y: 560, z: 1.3 }], [tBang + .3, { x: 600, y: 540, z: 1.12 }, 'out']]).hit(tBang, 26);
const blackAt = L1(4) + .15;
shot(cut(4), cut(5), (ctx, lt, t) => {
  cam4.apply(ctx, t); cafe(ctx, t, { door: easeOut(clamp((t - tBang) / .18)) });
  if (t > tBang) { ctx.save(); ctx.globalAlpha = clamp(.35 - (t - tBang) * .3); ctx.fillStyle = '#fff3d8'; ctx.fillRect(-4000, -4000, 9000, 9000); ctx.restore(); }
}, { meta: { change: true } });
cue(tBang, 'boom', .9); cue(blackAt, 'hit', .4);

// ================= the montage: one era per word (line 5), then the grid of bans (line 6) =================
const vB = [
  bix({ x: 760, flip: 1, autoTurn: false, turn: .5, prop(ctx, h) { cup(ctx, h.R[0] + 10, h.R[1] - 6, 20); } }),
  bix({ x: 820, flip: 1 }),
  bix({ x: 860, flip: 1, autoTurn: false, turn: .7 }),
  bix({ x: 900, flip: 1, autoTurn: false, turn: .3, prop(ctx, h) { margarineBlock(ctx, (h.L[0] + h.R[0]) / 2, (h.L[1] + h.R[1]) / 2 + 20, '#f7d23a'); } }),
  bix({ x: 1180, flip: -1 }),
];
vB[0].pose(0, 'sit', { hands: { R: [.5, -.22] } }).face(0, 'calm');
vB[1].pose(0, 'run', { rate: 1.2 }).face(0, 'determined');
vB[2].pose(0, 'push', { hands: { L: [.75, .2], R: [.75, .25] } }).face(0, 'grin');
vB[3].pose(0, 'carry', { hands: { L: [.6, .1], R: [.66, .08] } }).face(0, 'happy');
vB[4].pose(0, 'cheerJump').face(0, 'laugh');
const VIG = [
  (ctx, t) => { setCoffeeHouse(ctx, t, {}); cushion(ctx, 760); coffeeTable(ctx, t, 1000, false); vB[0].draw(ctx, t); },
  (ctx, t) => { setMedievalStreet(ctx, t); vB[1].draw(ctx, t); football(ctx, 1080, FLOOR - 40 - Math.abs(Math.sin(t * 5)) * 120, 36, t * 6); },
  (ctx, t) => { setArcade(ctx, t); pinballMachine(ctx, t, 1180, FLOOR, .72, 9); vB[2].draw(ctx, t); },
  (ctx, t) => { setKitchen(ctx, t, 1900); kitchenTable(ctx, 1420); vB[3].draw(ctx, t); },
  (ctx, t) => { setSnowStreet(ctx, t); wreath(ctx, 950, FLOOR - 300); vB[4].draw(ctx, t); },
];
const L5 = [L0(5), L1(5)], step = (L5[1] - L5[0]) / 5;
for (let k = 0; k < 5; k++) {
  const a = k ? L5[0] + k * step - .08 : cut(5), b = k < 4 ? L5[0] + (k + 1) * step - .08 : cut(6);
  const cm = camera([[a, { x: 960, y: 600, z: 1.18 }], [b, { x: 990, y: 590, z: 1.3 }]]);
  shot(a, b, (ctx, lt, t) => { cm.apply(ctx, t); VIG[k](ctx, t); }, { tr: k ? 'whip' : 'cut', dir: k % 2 ? 'left' : 'right', meta: { change: true } });
}
// 6. the five tile into a grid; a red BANNED stamp hits each
const GRID = [[40, 60], [660, 60], [1280, 60], [350, 560], [970, 560]], GW = 600, GH = 338;
const tStamp = k => L0(6) + .55 + k * .42;
const cam6 = camera([[cut(6), { x: 960, y: 540, z: 1.0 }], [cut(7), { x: 960, y: 540, z: 1.06 }]]);
shot(cut(6), cut(7), (ctx, lt, t) => {
  cam6.apply(ctx, t);
  ctx.fillStyle = '#1d1a22'; ctx.fillRect(-500, -500, 3000, 2100);
  const k0 = easeOut(clamp((t - cut(6)) / .45));
  GRID.forEach(([gx, gy], k) => {
    ctx.save(); const sx = lerp(0, gx, k0), sy = lerp(0, gy, k0), sc = lerp(1, GW / 1920, k0);
    ctx.translate(sx, sy); ctx.scale(sc, sc); ctx.beginPath(); ctx.rect(0, 0, 1920, 1080); ctx.clip(); VIG[k](ctx, t);
    ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = '#f5efe4'; ctx.strokeRect(lerp(0, gx, k0), lerp(0, gy, k0), lerp(1920, GW, k0), lerp(1080, GH, k0));
  });
  GRID.forEach(([gx, gy], k) => stamp(ctx, t, tStamp(k), 'BANNED', gx + GW / 2, gy + GH * .84, '#e8413a', 60));
}, { meta: { change: true } });
for (let k = 0; k < 5; k++) cue(tStamp(k), 'thud', .6);
// 7. pull back to Bix in today's kitchen, holding a mug: why?
const bixNow = bix({ x: 900, flip: 1, autoTurn: false, turn: .25, prop(ctx, h) { mug(ctx, h.R[0] + 6, h.R[1] - 4, 26); } });
bixNow.pose(0, 'stand', { hands: { R: [.55, .15] } }).face(0, 'calm').pose(L0(7) + 1.2, 'think', { hands: { R: [.55, .15], L: [.32, -.2] }, blend: .4 })
  .emote(L0(7) + 1.4, '?', 1.8).look(L0(7) + 1.2, [.3, -.4])
  .pose(cut(8) + .9, 'shrug', { hand: { R: 'fist' }, blend: .3 }).look(cut(8) + .8, [0, 0]).turn(cut(8) + .8, 0).face(cut(8) + .9, 'smirk');
const cam7 = camera([[cut(7), { x: 960, y: 560, z: 1.5 }], [cut(8), { x: 960, y: 520, z: 1.12 }, 'inout'], [cut(9), { x: 960, y: 500, z: 1.0 }, 'inout']]);
function todayShot(ctx, t) { setTodayKitchen(ctx, t); bixNow.draw(ctx, t); }
shot(cut(7), cut(8), (ctx, lt, t) => { cam7.apply(ctx, t); todayShot(ctx, t); }, { tr: 'zoom', meta: { stake: true } });
// 8. the title slides down
shot(cut(8), cut(9), (ctx, lt, t) => {
  cam7.apply(ctx, t); todayShot(ctx, t);
  const k = backOut(clamp((t - L0(8) - .5) / .5));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, lerp(-200, 200, k));
  rrect(ctx, -760, -110, 1520, 220, 26); fillStroke(ctx, '#221c22', 0); ctx.fillStyle = 'rgba(34,28,34,.92)'; ctx.fill();
  text(ctx, 'THINGS YOU DO EVERY DAY', 0, -32, 70, '#ffffff', INK, 0); text(ctx, 'THAT USED TO BE ILLEGAL', 0, 50, 70, '#ffc21a', INK, 0);
  ctx.restore();
}, { meta: {} });
cue(L0(8) + .5, 'whoosh', .5);

