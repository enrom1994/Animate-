// ---------- tooth test: the first 17.6 s of "This Baby Tooth Could Get You a Chicken", in flat 2D ----------
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const pop = (lt, at, d = .18) => clamp((lt - at) / d);
// kid asleep in bed, head on the pillow
function sleepingKid(ctx, t) {
  const hx = 235, hy = 985 + Math.sin(t * 1.3) * 3, r = 92;
  circle(ctx, hx, hy, r); ctx.fillStyle = HEAD; ctx.fill();
  ctx.save(); circle(ctx, hx, hy, r); ctx.clip(); circle(ctx, hx - 22, hy - 18, r); ctx.rect(hx - 200, hy - 200, 400, 400); ctx.fillStyle = HEAD_SH; ctx.fill('evenodd'); ctx.restore();
  circle(ctx, hx, hy, r); fillStroke(ctx, null, 9);
  for (const ex of [-30, 28]) { ctx.beginPath(); ctx.arc(hx + ex, hy - 6, 15, .15, Math.PI - .15); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(hx, hy + 26, 20, .4, Math.PI - .4); ctx.lineWidth = 7; ctx.stroke();
  if (window.markFace) markFace(ctx, hx, hy, r, 'sleeping kid');
  ellipse(ctx, hx - 50, hy + 22, 14, 8); ellipse(ctx, hx + 50, hy + 22, 14, 8); ctx.fillStyle = 'rgba(240,120,120,.35)'; ctx.fill();
  for (let i = 0; i < 3; i++) { const p = ((t * .5 + i / 3) % 1); text(ctx, 'z', hx + 70 + p * 110 + i * 10, hy - 120 - p * 200, 40 + p * 40, `rgba(255,255,255,${(1 - p) * .9})`, INK, 0, 'Poppins', 700); }
}
// tr is the transition OUT of a shot, at its end ('whip' or 'cut')
const SHOTS = [];

// 1. You lose 20 baby teeth (frame 0: the kid's gap grin, the tooth, the hen)
SHOTS.push({ start: 0, end: 1.84, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 540 + h[0], y: 960 + h[1] - lt * 14, z: 1.0 + lt * .2, r: Math.sin(t * .9) * .02 };
  ctx.save(); ctx.filter = 'blur(6px)'; drawYard(ctx, cam, t); ctx.restore();
  applyCam(ctx, cam, 1);
  const hx = 575, hy = 2080 - .765 * 1450;
  for (let i = 0; i < 20; i++) {
    const k = pop(lt, .62 + i * .033, .16); if (k <= 0) continue;
    const a = Math.PI * 1.13 + i / 19 * Math.PI * .74; const r = 400;
    drawTooth(ctx, hx + Math.cos(a) * r, hy + Math.sin(a) * r, 36 * backOut(k), Math.sin(i) * .3);
  }
  drawStick(ctx, C(KID, { x: 620, y: 2080, s: 1450, shadow: false, bob: Math.sin(t * 3) * .004, headTilt: -.05 + Math.sin(t * 1.7) * .03,
    face: { eyes: lt > .9 ? 'wide' : 'normal', look: [-.4, -.1], mouth: 'grin', gap: true, browUp: lt > .9 ? 1 : 0 },
    arms: { L: [.25, -.1], R: { ik: [.36, -.98 + Math.sin(t * 4) * .01], bend: -1 } },
    prop: (c, k, p) => { if (k === 'R') drawTooth(c, p[0], p[1] - .075, .075, .25, .8 + .2 * Math.sin(t * 6)); } }));
  sparkle(ctx, 620 + .36 * 1450 + 40, 2080 - 1.06 * 1450, 46 + Math.sin(t * 9) * 10, .9);
  drawHen(ctx, 210, 1720, 360, t, { peck: Math.max(0, Math.sin(t * 5)) * .25, flap: .15 * Math.max(0, Math.sin(t * 9)) });
} });

// 2. In Mali, one could get you a chicken (tooth into the coop, a hen pops out)
SHOTS.push({ start: 1.84, end: 3.81, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 500 + h[0] + lt * 22, y: 1010 + h[1], z: 1.0 + lt * .12, r: 0 };
  drawYard(ctx, cam, t); applyCam(ctx, cam, 1);
  const door = clamp((lt - .95) / .3);
  drawCoop(ctx, 790, 1360, 430, door);
  // the thrown tooth
  const fly = clamp((lt - .5) / .5);
  if (lt > .5 && fly < 1) { const x = lerp(330, 790, fly), y = lerp(860, 1250, fly) - Math.sin(fly * Math.PI) * 320; drawTooth(ctx, x, y, 44, fly * 9); }
  const throwK = kf(lt, [[0, 0], [.35, -1], [.52, 1], [1, 1]]);
  const R = throwK < 0 ? [lerp(.4, 2.7, -throwK), lerp(-.2, .5, -throwK)] : [lerp(2.7, 1.3, throwK), lerp(.5, -.1, throwK)];
  drawStick(ctx, C(KID, { x: 250, y: 1500, s: 640, lean: throwK > 0 ? .06 * (1 - fly) : -.05 * -throwK,
    face: { eyes: lt > 1.4 ? 'wide' : 'normal', look: [1, -.2], mouth: lt > 1.4 ? 'o' : 'grin', gap: true },
    arms: { L: [.5, -.4], R }, legs: { L: [.25, -.08], R: [.1, -.04] },
    prop: (c, k, p) => { if (k === 'R' && lt < .5) drawTooth(c, p[0], p[1] - .05, .06, 0); } }));
  // the hen pops out on "chicken"
  const hk = pop(lt, 1.42, .25);
  if (hk > 0) {
    burst(ctx, 790, 1270, 170 * backOut(hk) * (1 - clamp((lt - 1.7) / .3) * .3), 12, '#ffd23a', 7);
    drawHen(ctx, 790, 1430, 270 * backOut(hk), t, { flip: -1, flap: .6 + .4 * Math.sin(t * 22), tilt: -.15 });
  }
  badge(ctx, 'ML', 'MALI', 540, 300, pop(lt, .14, .22), t);
} });

// 3. But how? (punch in: kid shrugs, hen tilts her head)
SHOTS.push({ start: 3.81, end: 4.56, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 7); const z = 1.0 + easeOut(clamp(lt / .3)) * .25;
  const cam = { x: 560 + h[0], y: 1000 + h[1], z, r: -.01 };
  ctx.save(); ctx.filter = 'blur(6px)'; drawYard(ctx, cam, t); ctx.restore(); applyCam(ctx, cam, 1);
  drawStick(ctx, C(KID, { x: 360, y: 2000, s: 1250, shadow: false, headTilt: .08, face: { eyes: 'normal', look: [.5, -.3], mouth: 'flat', browUp: 1, browAng: -.2 },
    arms: { L: [1.65, -1.3], R: [1.65, -1.3] } }));
  drawHen(ctx, 840, 1720, 460, t, { flip: -1, tilt: .45 });
  qmark(ctx, 300, 640, 1, pop(lt, .18)); qmark(ctx, 830, 1000, .7, pop(lt, .28));
} });

// 4. What your tooth gets you depends on where you live (globe, flags pop)
SHOTS.push({ start: 4.56, end: 6.79, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 540 + h[0], y: 1000 + h[1], z: 1.3 - easeOut(clamp(lt / 2.2)) * .3, r: Math.sin(t * .8) * .05 };
  applyCam(ctx, cam, .1); drawSky(ctx, '#55b4f2', '#dff4ff', -300, 1700);
  applyCam(ctx, cam, .2); drawCloud(ctx, 150 + t * 10, 420, 100, 3); drawCloud(ctx, 950 + t * 6, 700, 80, 4);
  applyCam(ctx, cam, 1);
  drawGlobe(ctx, 540, 1330, 440, t * .9);
  drawStick(ctx, C(KID, { x: 540, y: 893, s: 300, legs: walkLegs(t, 10, .5), arms: { L: [.3 + Math.sin(t * 10) * .5, -.3], R: [.3 - Math.sin(t * 10) * .5, -.3] }, face: { eyes: 'normal', look: [1, 0], mouth: 'smile' } }));
  const F = [['US', 175, 820], ['ES', 905, 820], ['FR', 120, 1240], ['KR', 960, 1240], ['JP', 220, 1640], ['ML', 860, 1640]];
  F.forEach(([c, x, y], i) => { const k = pop(lt, .55 + i * .22, .2); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(backOut(k), backOut(k)); drawFlag(ctx, -70, -120, 140, c, t + i); ctx.restore(); });
} });

// 5. In America, the tooth fairy pays about five dollars
SHOTS.push({ start: 6.79, end: 10.06, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 230 + h[0] + lt * 55, y: 1110 + h[1] - lt * 20, z: 1.0 + ease(clamp(lt / 3.27)) * .32, r: Math.sin(t * .8) * .02 };
  const swap = lt > 1.75;
  drawBedroom(ctx, cam, t, { under: () => { drawPillow(ctx, 215, 1030, 420); if (!swap) drawTooth(ctx, 75, 1015, 34, .3); else drawBill(ctx, 80, 1020, 150, .15); sleepingKid(ctx, t); } });
  const fx = kf(lt, [[.45, 1300], [1.3, 330], [2.5, 330], [3.2, 1350]]), fy = kf(lt, [[.45, 700], [1.3, 760], [2.5, 760], [3.2, 380]]) + Math.sin(t * 4) * 14;
  // wings
  const fl = Math.sin(t * 30) * .25;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(fx, fy - 250); ctx.rotate(sd * (.5 + fl)); ellipse(ctx, sd * 80, -40, 95, 50, sd * .3); ctx.fillStyle = 'rgba(200,240,255,.7)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  const reach = clamp((lt - 1.3) / .35) * (1 - clamp((lt - 1.95) / .3));
  drawStick(ctx, C(FAIRY, { x: fx, y: fy, s: 400, flip: -1, shadow: false, legs: { L: [.4, -.6], R: [.2, -.9] }, lean: -.1,
    face: { eyes: 'normal', look: [.8, .6], mouth: 'smile' },
    arms: { L: [.6, -.4], R: reach > 0 ? [lerp(2.3, 1.0, reach), lerp(.5, .1, reach)] : [2.3, .5] },
    prop: (c, k, p) => { if (k === 'R') { line(c, p[0], p[1], p[0] + .05, p[1] - .25, .018); star5(c, p[0] + .05, p[1] - .28, .06, t * 2, '#ffe14d'); } if (k === 'L' && swap && lt < 2.6) drawTooth(c, p[0], p[1] - .04, .05, 0); } }));
  if (reach > .5) for (let i = 0; i < 7; i++) { const q = (i / 7 + t * 2) % 1; sparkle(ctx, lerp(fx - 150, 75, q), lerp(fy - 330, 1000, q), 16, 1 - q * .5); }
  sparkle(ctx, 75, 985, 40 * pop(lt, 1.2, .2) * (1 - pop(lt, 1.9, .3)), 1);
  // the five dollar bill, big
  const bk = pop(lt, 2.08, .22) * (1 - pop(lt, 3.0, .25));
  if (bk > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); burst(ctx, 540, 640, 300 * backOut(bk), 14, '#ffd23a', 9); drawBill(ctx, 540, 640, 470 * backOut(bk), -.08); ctx.restore(); }
  badge(ctx, 'US', 'AMERICA', 540, 300, pop(lt, .05, .22) * (1 - pop(lt, 1.0, .2)), t);
} });

// 6. In Spain, a mouse called Ratoncito Perez pays instead
SHOTS.push({ start: 10.06, end: 14.28, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6);
  const mx = kf(lt, [[0, -520], [.9, -70], [1.45, 60], [3.3, 60], [3.6, -60], [4.2, -600]], x => x), up = kf(lt, [[1.0, 0], [1.45, 1], [3.3, 1], [3.6, 0]]);
  const my = lerp(1390, 1005, up) - Math.sin(clamp((lt - 1.0) / .45) * Math.PI) * 160 * (lt < 1.45 ? 1 : 0);
  const cam = { x: kf(lt, [[0, -60], [1.45, 140], [3.2, 170], [4.2, 20]]) + h[0], y: kf(lt, [[0, 1250], [1.45, 1080], [4.2, 1060]]) + h[1], z: kf(lt, [[0, 1.05], [1.45, 1.35], [3.2, 1.6], [4.2, 1.4]]), r: Math.sin(t * .9) * .025 };
  const took = lt > 1.75, paid = lt > 3.28;
  drawBedroom(ctx, cam, t, { wall: ['#3d2a5c', '#5c4386'], blanket: '#3fa35b', under: () => {
    drawPillow(ctx, 215, 1030, 420);
    if (!took) drawTooth(ctx, 75, 1015, 34, .3);
    if (paid) { drawCoin(ctx, 75, 1005, 36 * backOut(pop(lt, 3.28, .2)), t * 1.6); sparkle(ctx, 100, 975, 30 * (1 - pop(lt, 3.6, .4)), 1); }
    sleepingKid(ctx, t);
  } });
  applyCam(ctx, cam, 1);
  const running = (lt < 1.45 || lt > 3.3);
  drawMouse(ctx, mx, my, 170, t, { flip: lt > 3.3 ? -1 : 1, run: running ? 1 : 0, tooth: took, coin: lt > 2.9 && !paid });
  badge(ctx, 'ES', 'SPAIN', 540, 300, pop(lt, .1, .22), t);
  tag(ctx, 'RATONCITO PÉREZ', 540, 560, pop(lt, 1.95, .22));
} });

// 7. France has a mouse too. La Petite Souris
SHOTS.push({ start: 14.28, end: 17.42, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 250 - lt * 35 + h[0], y: 1040 - lt * 12 + h[1], z: 1.35 + ease(clamp(lt / 3.3)) * .45, r: -.04 + lt * .02 };
  const peek = easeOut(clamp((lt - .55) / .4));
  drawBedroom(ctx, cam, t, { wall: ['#1f4f5c', '#2f7a7a'], blanket: '#2f63c9', under: () => {
    drawMouse(ctx, 50, lerp(1110, 985, peek), 150, t, { flip: 1, tooth: lt > 1.0 });
    drawPillow(ctx, 215, 1030, 420);
    sleepingKid(ctx, t);
  } });
  badge(ctx, 'FR', 'FRANCE', 540, 300, pop(lt, .05, .22), t);
  tag(ctx, 'LA PETITE SOURIS', 540, 560, pop(lt, 1.58, .22));
} });

// ---------- shared helpers for shots 8-25 ----------
const arcPt = (a, b, k, h) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * h];
// overarm throw: wind up before `at`, release at `at`
function throwArm(lt, at) {
  const k = kf(lt, [[at - .45, 0], [at - .12, -1], [at + .04, 1], [at + .5, 1]]);
  return k < 0 ? [lerp(.4, 2.7, -k), lerp(-.2, .5, -k)] : [lerp(2.7, 1.3, k), lerp(.5, -.1, k)];
}
function night(ctx, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(14,18,60,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function rays(ctx, cx, cy, t, c1, c2) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.translate(cx, cy); ctx.rotate(t * .25); ctx.fillStyle = c2;
  for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2400, -260); ctx.lineTo(2400, 260); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function plainSky(ctx, cam, t, ground = '#7cc46a') {
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#cdeefc', -1600, 1100);
  applyCam(ctx, cam, .3); for (let i = 0; i < 7; i++) drawCloud(ctx, -100 + i * 260 + t * 9, 520 - i * 330 + (i % 2) * 120, 90 + (i % 3) * 20, i + 1);
  applyCam(ctx, cam, 1); ctx.fillStyle = ground; ctx.fillRect(-1200, 1300, 3480, 1800);
  for (let i = -6; i < 16; i++) { rrect(ctx, i * 110, 1110, 34, 190, 8); fillStroke(ctx, '#f6f1e8', 6); } rrect(ctx, -700, 1160, 2400, 26, 6); fillStroke(ctx, '#f6f1e8', 6);
}
const HOUSE = [700, 1300, 520];

// 8. In South Africa, kids leave it in a shoe
SHOTS.push({ start: 17.42, end: 19.52, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 760 + h[0] + lt * 30, y: 1260 + h[1], z: 1.05 + ease(clamp(lt / 2.1)) * .35, r: Math.sin(t * .8) * .02 };
  drawBedroom(ctx, cam, t, { wall: ['#5c2a3d', '#86435c'], blanket: '#e0a030', under: () => { drawPillow(ctx, 215, 1030, 420); } });
  applyCam(ctx, cam, 1);
  drawShoe(ctx, 960, 1580, 170);
  const drop = clamp((lt - 1.45) / .25);
  const reach = kf(lt, [[.6, 0], [1.2, 1], [1.9, 1], [2.1, .4]]);
  drawStick(ctx, C(KID, { x: 690, y: 1640, s: 760, lean: reach * .08,
    face: { eyes: 'normal', look: [1, .6], mouth: lt > 1.7 ? 'grin' : 'smile', gap: true },
    arms: { L: [.4, -.3], R: { ik: [lerp(.2, .36, reach), lerp(-.5, -.18, reach)], bend: 1 } }, legs: { L: [.1, -.05], R: [-.05, -.02] },
    prop: (c, k, p) => { if (k === 'R' && drop <= 0) drawTooth(c, p[0] + .02, p[1] + .02, .05, .3); } }));
  if (drop > 0 && drop < 1) drawTooth(ctx, 965, lerp(1505, 1530, drop), 34, drop * 3);
  sparkle(ctx, 985, 1490, 36 * pop(lt, 1.68, .15) * (1 - pop(lt, 2.0, .2)), 1);
  badge(ctx, 'ZA', 'SOUTH AFRICA', 540, 300, pop(lt, .07, .22), t);
} });

// 9. The Tooth Mouse swaps it for money
SHOTS.push({ start: 19.52, end: 21.19, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 900 + h[0] - lt * 20, y: 1440 + h[1], z: 1.7 + ease(clamp(lt / 1.67)) * .3, r: -.02 };
  drawBedroom(ctx, cam, t, { wall: ['#3b1b2a', '#5c2a3d'], blanket: '#e0a030', under: () => { drawPillow(ctx, 215, 1030, 420); } });
  applyCam(ctx, cam, 1);
  const paid = lt > 1.29, took = lt > .7;
  const mx = kf(lt, [[0, 1350], [.55, 1060], [1.35, 1060], [1.67, 1300]]);
  drawShoe(ctx, 960, 1580, 170);
  if (!took) drawTooth(ctx, 965, 1530, 34, .3);
  if (paid) { drawCoin(ctx, 965, 1515, 34 * backOut(pop(lt, 1.29, .18)), t * 1.6); sparkle(ctx, 990, 1480, 34 * (1 - pop(lt, 1.6, .3)), 1); }
  drawMouse(ctx, mx, 1590, 150, t, { flip: lt > 1.35 ? 1 : -1, run: (lt < .55 || lt > 1.35) ? 1 : 0, tooth: took, coin: lt > 1.0 && !paid });
  tag(ctx, 'TOOTH MOUSE', 540, 560, pop(lt, .12, .22));
  night(ctx, .25);
} });

// 10. In Korea, kids threw it up onto the roof
SHOTS.push({ start: 21.19, end: 23.6, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 560 + h[0] + lt * 25, y: 1020 + h[1] - lt * 30, z: 1.0 + ease(clamp(lt / 2.4)) * .15, r: Math.sin(t * .7) * .02 };
  plainSky(ctx, cam, t);
  drawHouse(ctx, ...HOUSE, t);
  const R0 = [330, 860], RP = roofPt(...HOUSE, .5), fly = clamp((lt - .99) / .9);
  drawStick(ctx, C(KID, { x: 230, y: 1500, s: 640, face: { eyes: lt > 1.9 ? 'happy' : 'normal', look: [1, -.8], mouth: 'grin', gap: true },
    arms: { L: [.5, -.4], R: throwArm(lt, .99) }, legs: { L: [.25, -.08], R: [.1, -.04] },
    prop: (c, k, p) => { if (k === 'R' && lt < .99) drawTooth(c, p[0], p[1] - .05, .06, 0); } }));
  if (lt > .99) { const p = fly < 1 ? arcPt(R0, RP, easeOut(fly), 380) : RP; drawTooth(ctx, p[0], p[1] - 14, 40, fly < 1 ? fly * 10 : .5); }
  if (fly >= 1) sparkle(ctx, RP[0] + 20, RP[1] - 40, 40 * (1 - pop(lt, 2.2, .2)), 1);
  badge(ctx, 'KR', 'KOREA', 540, 300, pop(lt, .13, .22), t);
} });

// 11. If a magpie found it, that meant good luck
SHOTS.push({ start: 23.6, end: 26.32, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const RP = roofPt(...HOUSE, .5), h = handheld(t, 6);
  const cam = { x: RP[0] - 40 + h[0], y: RP[1] - 120 + h[1], z: 2.1 + ease(clamp(lt / 2.7)) * .35, r: Math.sin(t * .8) * .03 };
  plainSky(ctx, cam, t);
  drawHouse(ctx, ...HOUSE, t);
  const took = lt > .8;
  if (!took) drawTooth(ctx, RP[0], RP[1] - 14, 40, .5);
  const bx = kf(lt, [[0, 1200], [.6, RP[0] + 90], [1.3, RP[0] + 90], [2.7, 1300]]), by = kf(lt, [[0, 300], [.6, RP[1] - 30], [1.3, RP[1] - 30], [2.7, 100]]);
  const flying = lt < .6 || lt > 1.3, peck = lt > .65 && lt < .85 ? Math.sin((lt - .65) / .2 * Math.PI) : 0;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(peck * .5); drawMagpie(ctx, 0, 0, 160, t, { flip: lt > 1.3 ? 1 : -1, flap: flying ? Math.abs(Math.sin(t * 22)) : 0, tooth: took }); ctx.restore();
  const lk = pop(lt, 1.97, .2);
  if (lk > 0) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; sparkle(ctx, RP[0] + 40 + Math.cos(a) * 170 * lk, RP[1] - 120 + Math.sin(a) * 120 * lk, 22, 1 - lk * .3); }
  tag(ctx, 'MAGPIE', 540, 300, pop(lt, .24, .2) * (1 - pop(lt, 1.8, .15)));
  tag(ctx, 'GOOD LUCK', 540, 300, pop(lt, 1.97, .22), '#7ee07a');
} });

// 12. In Japan, kids threw upper teeth down
SHOTS.push({ start: 26.32, end: 28.67, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 520 + h[0], y: 1150 + h[1] + lt * 20, z: 1.15 + ease(clamp(lt / 2.35)) * .25, r: Math.sin(t * .8) * .02 };
  plainSky(ctx, cam, t, '#d9b36a');
  drawHouse(ctx, 930, 1300, 420, t);
  const point = kf(lt, [[1.1, 0], [1.37, 1], [1.8, 1], [1.95, 0]]), thr = lt > 1.95;
  const fall = clamp((lt - 2.0) / .2);
  drawStick(ctx, C(KID, { x: 420, y: 1800, s: 900, headTilt: point * .06,
    face: { eyes: 'normal', look: [0, point ? -.2 : .6], mouth: point > .3 ? 'teeth' : 'grin', gap: true, browUp: point },
    arms: { L: [.3, -.2], R: thr ? [kf(lt, [[1.95, .6], [2.2, -.2]]), -.1] : (point > 0 ? { ik: [lerp(.3, .14, point), lerp(-.4, -.7, point)], bend: -1 } : [.3, -.3]) },
    prop: (c, k, p) => { if (k === 'R' && lt < 2.0) drawTooth(c, p[0] + .03, p[1] - .02, .045, 3.14); } }));
  if (lt >= 2.0) { const y = lerp(1540, 1780, fall * fall); drawTooth(ctx, 620, y, 38, 3.14 + fall); if (fall >= 1) burst(ctx, 620, 1790, 60, 8, '#fff', 5); }
  tag(ctx, 'UPPER TOOTH', 540, 470, pop(lt, 1.37, .2), '#ffd23a', 64);
  badge(ctx, 'JP', 'JAPAN', 540, 300, pop(lt, .14, .22), t);
} });

// 13. ...and lower teeth up
SHOTS.push({ start: 28.67, end: 29.78, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 7); const cam = { x: 640 + h[0], y: 1000 + h[1] - lt * 120, z: 1.0 + lt * .12, r: -.04 };
  plainSky(ctx, cam, t, '#d9b36a');
  drawHouse(ctx, 930, 1300, 420, t);
  const RP = roofPt(930, 1300, 420, .35), R0 = [470, 880], fly = clamp((lt - .78) / .3);
  drawStick(ctx, C(KID, { x: 380, y: 1500, s: 640, face: { eyes: 'normal', look: [1, -1], mouth: 'grin', gap: true },
    arms: { L: [.5, -.4], R: throwArm(lt, .8) }, legs: { L: [.25, -.08], R: [.1, -.04] },
    prop: (c, k, p) => { if (k === 'R' && lt < .8) drawTooth(c, p[0], p[1] - .05, .06, 0); } }));
  if (lt > .8) { const p = arcPt(R0, RP, easeOut(fly), 300); drawTooth(ctx, p[0], p[1] - 14, 40, fly * 8); }
  tag(ctx, 'LOWER TOOTH', 540, 560, pop(lt, .19, .2), '#ffd23a', 64);
} });

// 14. The hope: new teeth grow in straight
SHOTS.push({ start: 29.78, end: 31.93, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 590 + h[0], y: 1000 + h[1], z: 1.1 + ease(clamp(lt / 2.15)) * .3, r: Math.sin(t * .9) * .02 };
  rays(ctx, 540, 960, t, '#56b8f0', '#7fcbf5');
  applyCam(ctx, cam, 1);
  const grown = lt > 1.6;
  drawStick(ctx, C(KID, { x: 620, y: 2080, s: 1450, shadow: false, headTilt: Math.sin(t * 1.7) * .03,
    face: { eyes: grown ? 'happy' : 'normal', look: [0, 0], mouth: grown ? 'teeth' : 'grin', gap: !grown, browUp: grown ? 1 : 0 },
    arms: { L: [.25, -.1], R: [.25, -.1] } }));
  const mk = pop(lt, 1.6, .2);
  if (mk > 0) { const mx = 620 + .0 * 1450, my = 2080 - .7 * 1450; for (let i = 0; i < 5; i++) sparkle(ctx, mx - 120 + i * 60, my - 30 + Math.sin(i * 2) * 25, 26 * mk * (1 - pop(lt, 2.0, .2) * .6), 1); }
  tag(ctx, 'STRAIGHT TEETH', 540, 330, pop(lt, 1.38, .22), '#7ee07a');
} });

// 15. In Iraq, Jordan, Egypt and Sudan...
SHOTS.push({ start: 31.93, end: 34.65, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 560 + h[0] - lt * 20, y: 1000 + h[1], z: 1.0 + ease(clamp(lt / 2.7)) * .18, r: Math.sin(t * .8) * .02 };
  ctx.save(); ctx.filter = 'blur(6px)'; plainSky(ctx, cam, t, '#d9b36a'); ctx.restore();
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(KID, { x: 560, y: 2080, s: 1450, shadow: false, headTilt: -.05 + Math.sin(t * 1.5) * .03,
    face: { eyes: 'normal', look: [Math.sin(lt * 2.5) * .7, -.7], mouth: 'smile', gap: true },
    arms: { L: [.25, -.1], R: { ik: [.36, -.98], bend: -1 } },
    prop: (c, k, p) => { if (k === 'R') drawTooth(c, p[0], p[1] - .075, .075, .25); } }));
  const B = [['IQ', 'IRAQ', 290, 260, .07], ['JO', 'JORDAN', 790, 260, .75], ['EG', 'EGYPT', 290, 420, 1.36], ['SD', 'SUDAN', 790, 420, 2.04]];
  B.forEach(([c, n, x, y, at], i) => badge(ctx, c, n, x, y, pop(lt, at, .22), t + i));
} });

// 16. ...kids throw it up into the sky, to the sun
SHOTS.push({ start: 34.65, end: 37.04, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6);
  const cam = { x: kf(lt, [[0, 520], [2.4, 640]]) + h[0], y: kf(lt, [[0, 1020], [.45, 1020], [1.7, -380], [2.4, -470]], ease) + h[1], z: kf(lt, [[0, 1.0], [1.7, 1.05], [2.4, 1.3]]), r: Math.sin(t * .8) * .02 };
  plainSky(ctx, cam, t, '#d9b36a');
  const SUN = [660, -470], R0 = [430, 860], fly = clamp((lt - .3) / 1.5);
  drawSunFace(ctx, SUN[0], SUN[1], 190, t, { wink: lt > 1.97 && lt < 2.25 ? 1 : 0 });
  drawStick(ctx, C(KID, { x: 330, y: 1500, s: 640, face: { eyes: 'normal', look: [.4, -1], mouth: 'grin', gap: true },
    arms: { L: [.5, -.4], R: throwArm(lt, .3) }, legs: { L: [.25, -.08], R: [.1, -.04] },
    prop: (c, k, p) => { if (k === 'R' && lt < .3) drawTooth(c, p[0], p[1] - .05, .06, 0); } }));
  if (lt > .3 && fly < 1) { const p = [lerp(R0[0], SUN[0] - 60, easeOut(fly)), lerp(R0[1], SUN[1] + 170, easeOut(fly))]; drawTooth(ctx, p[0], p[1], 46, fly * 12); }
  if (fly >= 1) { drawTooth(ctx, SUN[0] - 60, SUN[1] + 170, 46, .2); sparkle(ctx, SUN[0] - 40, SUN[1] + 140, 40 * (1 - pop(lt, 2.2, .2)), 1); }
  tag(ctx, 'TO THE SUN', 540, 1580, pop(lt, 1.9, .22));
} });

// 17. In Mongolia, it might go to the dog
SHOTS.push({ start: 37.04, end: 39.32, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 560 + h[0] + lt * 30, y: 1080 + h[1], z: 1.05 + ease(clamp(lt / 2.3)) * .3, r: Math.sin(t * .8) * .02 };
  plainSky(ctx, cam, t);
  const jump = kf(lt, [[1.25, 0], [1.55, 1], [1.8, .3], [1.95, 0]]), caught = lt > 1.55 && lt < 1.75, gulp = lt > 1.75;
  const R0 = [400, 1150], D = [600, 1160], fly = clamp((lt - .8) / .75);
  drawStick(ctx, C(KID, { x: 280, y: 1520, s: 600, face: { eyes: gulp ? 'wide' : 'normal', look: [1, 0], mouth: gulp ? 'o' : 'grin', gap: true },
    arms: { L: [.5, -.4], R: [kf(lt, [[.5, .4], [.75, -.3], [.9, 1.3]]), -.1] }, legs: { L: [.25, -.08], R: [.1, -.04] },
    prop: (c, k, p) => { if (k === 'R' && lt < .8) drawTooth(c, p[0], p[1] - .05, .06, 0); } }));
  drawDog(ctx, 770, 1520, 320, t, { flip: -1, jump, mouth: caught ? 0 : (lt > 1.2 && lt < 1.55 ? 1 : (gulp ? .1 * Math.abs(Math.sin(t * 20)) : .2)), tooth: caught });
  if (lt > .8 && fly < 1) { const p = arcPt(R0, D, fly, 260); drawTooth(ctx, p[0], p[1], 38, fly * 9); }
  if (gulp) { burst(ctx, 640, 1200, 90 * (1 - pop(lt, 2.1, .2)), 8, '#fff', 5); }
  badge(ctx, 'MN', 'MONGOLIA', 540, 300, pop(lt, .07, .22), t);
} });

// 18. And in Mali, kids throw it into the chicken coop
SHOTS.push({ start: 39.32, end: 42.02, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 520 + h[0] + lt * 30, y: 1030 + h[1], z: 1.0 + ease(clamp(lt / 2.7)) * .2, r: 0 };
  drawYard(ctx, cam, t); applyCam(ctx, cam, 1);
  drawCoop(ctx, 790, 1360, 430, 0);
  const fly = clamp((lt - 1.41) / .9);
  drawStick(ctx, C(KID, { x: 250, y: 1500, s: 640, face: { eyes: 'normal', look: [1, -.2], mouth: 'grin', gap: true },
    arms: { L: [.5, -.4], R: throwArm(lt, 1.41) }, legs: { L: [.25, -.08], R: [.1, -.04] },
    prop: (c, k, p) => { if (k === 'R' && lt < 1.41) drawTooth(c, p[0], p[1] - .05, .06, 0); } }));
  if (lt > 1.41 && fly < 1) { const p = arcPt([330, 860], [790, 1190], fly, 300); drawTooth(ctx, p[0], p[1], 44, fly * 9); }
  if (fly >= 1) burst(ctx, 790, 1190, 120 * (1 - pop(lt, 2.6, .2)), 10, '#ffd23a', 6);
  drawHen(ctx, 1010, 1520, 230, t, { flip: -1, peck: Math.max(0, Math.sin(t * 5)) * .3 });
  badge(ctx, 'ML', 'MALI', 540, 300, pop(lt, .42, .22), t);
} });

// 19. They hope for a chicken the next day
SHOTS.push({ start: 42.02, end: 43.88, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 560 + h[0], y: 1060 + h[1], z: 1.12 + ease(clamp(lt / 1.86)) * .2, r: Math.sin(t * .8) * .02 };
  const day = clamp((lt - 1.0) / .25);
  drawYard(ctx, cam, t); applyCam(ctx, cam, 1);
  drawCoop(ctx, 790, 1360, 430, clamp((lt - 1.15) / .2));
  const hk = pop(lt, 1.2, .25);
  if (hk > 0) { burst(ctx, 790, 1270, 150 * backOut(hk) * (1 - clamp((lt - 1.5) / .3) * .4), 12, '#ffd23a', 7); drawHen(ctx, 790, 1430, 260 * backOut(hk), t, { flip: -1, flap: .5 + .4 * Math.sin(t * 22) }); }
  drawStick(ctx, C(KID, { x: 280, y: 1520, s: 640, face: { eyes: day < .5 ? 'squint' : 'happy', look: [1, 0], mouth: day < .5 ? 'smile' : 'grin', gap: true },
    arms: day < .5 ? { L: [.3, -.2], R: [.3, -.2] } : { L: [2.6 + Math.sin(t * 14) * .2, -.3], R: [2.6 - Math.sin(t * 14) * .2, -.3] }, bob: day > .5 ? Math.abs(Math.sin(t * 9)) * .02 : 0 }));
  night(ctx, .62 * (1 - day));
  // thought bubble: a hen
  const tb = pop(lt, .45, .2) * (1 - pop(lt, .95, .15));
  if (tb > 0) { applyCam(ctx, cam, 1); ctx.save(); ctx.translate(470, 640); ctx.scale(backOut(tb), backOut(tb)); circle(ctx, -150, 210, 22); fillStroke(ctx, '#fff', 6); circle(ctx, -110, 150, 34); fillStroke(ctx, '#fff', 7); ellipse(ctx, 0, 0, 210, 150); fillStroke(ctx, '#fff', 8); drawHen(ctx, 0, 90, 220, t, {}); ctx.restore(); }
  for (let i = 0; i < 10 && day < 1; i++) { const R = rng(i + 11); star5(ctx, R() * 1080, R() * 600, 14, t + i, `rgba(255,246,196,${1 - day})`); }
  tag(ctx, 'NEXT DAY', 540, 300, pop(lt, 1.11, .22));
} });

// 20. But here's the twist.
SHOTS.push({ start: 43.88, end: 44.76, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 9); const cam = { x: 560 + h[0], y: 990 + h[1], z: 1.0 + easeOut(clamp(lt / .4)) * .3, r: -.03 };
  rays(ctx, 540, 1000, t * 3, '#ff6b4a', '#ff8c5e');
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(KID, { x: 560, y: 2080, s: 1450, shadow: false, headTilt: .05, face: { eyes: 'wide', look: [0, 0], mouth: 'o', browUp: 1 }, arms: { L: [2.2, -1.2], R: [2.2, -1.2] } }));
  tag(ctx, 'TWIST!', 540, 380, pop(lt, .4, .2), '#ffd23a', 110);
} });

// 21. The tooth fairy is the new one.
SHOTS.push({ start: 44.76, end: 46.45, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 540 + h[0] - lt * 30, y: 1000 + h[1], z: 1.0 + ease(clamp(lt / 1.7)) * .25, r: Math.sin(t * .8) * .03 };
  plainSky(ctx, { ...cam, y: cam.y - 500 }, t);
  applyCam(ctx, cam, 1);
  const fx = kf(lt, [[0, 1300], [.5, 560], [1.7, 520]]), fy = 1560 + Math.sin(t * 4) * 18, fl = Math.sin(t * 30) * .25;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(fx, fy - 620); ctx.rotate(sd * (.5 + fl)); ellipse(ctx, sd * 190, -90, 230, 120, sd * .3); ctx.fillStyle = 'rgba(200,240,255,.75)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  drawStick(ctx, C(FAIRY, { x: fx, y: fy, s: 960, shadow: false, legs: { L: [.4, -.6], R: [.2, -.9] }, face: { eyes: 'normal', look: [0, 0], mouth: 'smile' },
    arms: { L: [.6, -.4], R: [2.3, .5] }, prop: (c, k, p) => { if (k === 'R') { line(c, p[0], p[1], p[0] + .05, p[1] - .25, .018); star5(c, p[0] + .05, p[1] - .28, .06, t * 2, '#ffe14d'); } } }));
  stamp(ctx, 'NEW', 540, 420, pop(lt, 1.16, .2));
} });

// 22. A writer gave the mouse his story in 1894.
SHOTS.push({ start: 46.45, end: 49.32, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 7); const cam = { x: 540 + h[0] + lt * 40, y: 1000 + h[1] + lt * 15, z: 1.0 + ease(clamp(lt / 2.9)) * .35, r: Math.sin(t * .9) * .03 };
  applyCam(ctx, cam, .5); ctx.fillStyle = '#6b4a8a'; ctx.fillRect(-1200, -1200, 3480, 2300); ctx.fillStyle = '#9a6a3e'; ctx.fillRect(-1200, 1080, 3480, 2000);
  applyCam(ctx, cam, 1);
  const B = [540, 1180, 900];
  drawBook(ctx, ...B);
  const wk = clamp(lt / .7); writtenLines(ctx, ...B, wk);
  const qx = B[0] - .46 * B[2] + Math.min(20, wk * 5 * 20 % 21) * .019 * B[2], qy = B[1] + (-.3 + Math.min(4, Math.floor(wk * 5)) * .05) * B[2];
  const q2 = clamp((lt - .75) / 2.0);
  if (lt > .75) writtenLines(ctx, B[0] + .55 * B[2], B[1] - .06 * B[2], B[2], clamp(q2 * .6));
  // the mouse steps out of the page and walks across it; the quill keeps scribbling beside him
  const mk = pop(lt, .72, .25), walk = clamp((lt - 1.0) / 1.8);
  if (mk > 0) { ctx.save(); ctx.globalAlpha = mk; drawMouse(ctx, B[0] + lerp(.3, .12, walk) * B[2], B[1] - .1 * B[2] - Math.abs(Math.sin(t * 9)) * 10 * (walk > 0 && walk < 1 ? 1 : 0), 170 * backOut(mk), t, { flip: -1, tooth: true, run: walk > 0 && walk < 1 ? 1 : 0 }); ctx.restore(); }
  const sx = B[0] + (.08 + .3 * ((q2 * 3) % 1)) * B[2], sy = B[1] + (-.36 + Math.floor(q2 * 3) * .05) * B[2] + Math.sin(t * 30) * 6;
  drawQuill(ctx, lt < .75 ? qx : sx, lt < .75 ? qy : sy, 260, .5 + Math.sin(t * 14) * .06);
  stamp(ctx, '1894', 540, 470, pop(lt, 1.77, .2));
} });

// 23. The oldest record of her? 1908.
SHOTS.push({ start: 49.32, end: 51.76, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0], y: 960 + h[1], z: 1.0 + ease(clamp(lt / 2.4)) * .15, r: 0 };
  applyCam(ctx, cam, .5); ctx.fillStyle = '#2f5d7a'; ctx.fillRect(-1200, -1200, 3480, 4400);
  applyCam(ctx, cam, 1);
  const sl = easeOut(clamp(lt / .4)), px = 540, py = lerp(2600, 880, sl), rot = lerp(-.4, -.03, sl);
  drawPaper(ctx, px, py, 900, rot, t);
  const fk = pop(lt, .93, .25);
  if (fk > 0) { ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.globalAlpha = fk; drawStick(ctx, C(FAIRY, { x: .23 * 900, y: .02 * 900, s: 330, shadow: false, face: { eyes: 'normal', look: [0, 0], mouth: 'smile' }, arms: { L: [.6, -.4], R: [2.3, .5] }, legs: { L: [.4, -.6], R: [.2, -.9] } })); ctx.restore(); }
  tag(ctx, 'OLDEST RECORD', 540, 1580, pop(lt, .3, .22));
  stamp(ctx, '1908', 380, 1000, pop(lt, 1.36, .2));
} });

// 24. Money, luck, straight teeth, or a chicken.
SHOTS.push({ start: 51.76, end: 54.52, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  rays(ctx, 540, 820, t, '#ffcf3a', '#ffdc6a');
  const zc = 1 + ease(clamp(lt / 2.76)) * .08; ctx.setTransform(zc, 0, 0, zc, 540 * (1 - zc), 820 * (1 - zc));
  const P = [[290, 520, .06], [790, 520, .73], [290, 1010, 1.22], [790, 1010, 2.27]];
  const D = [() => drawBill(ctx, 0, 0, 190, -.1), () => drawMagpie(ctx, 30, 50, 150, t, { flip: 1 }), () => { for (let i = 0; i < 4; i++) drawTooth(ctx, -66 + i * 44, 0, 40, 0); }, () => drawHen(ctx, 0, 70, 160, t, {})];
  P.forEach(([x, y, at], i) => { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + i) * 10); ctx.scale(1.6, 1.6); iconCard(ctx, 0, 0, pop(lt, at, .22), D[i]); ctx.restore(); });
} });

// 25. What did yours get you? (back to frame 0 for the loop)
SHOTS.push({ start: 54.52, end: 56.6, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const L = .55 * (1 - ease(clamp(lt / 2.0)));
  SHOTS[0].draw(ctx, L, t);
  qmark(ctx, 920, 700, .8, pop(lt, .15) * (1 - pop(lt, 1.6, .3)));
} });
window.SHOTMETA = SHOTS.map(s => s.meta || {});
