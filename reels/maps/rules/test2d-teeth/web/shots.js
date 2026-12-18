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
  ellipse(ctx, hx - 50, hy + 22, 14, 8); ellipse(ctx, hx + 50, hy + 22, 14, 8); ctx.fillStyle = 'rgba(240,120,120,.35)'; ctx.fill();
  for (let i = 0; i < 3; i++) { const p = ((t * .5 + i / 3) % 1); text(ctx, 'z', hx + 70 + p * 110 + i * 10, hy - 120 - p * 200, 40 + p * 40, `rgba(255,255,255,${(1 - p) * .9})`, INK, 0, 'Poppins', 700); }
}
const SHOTS = [];

// 1. You lose 20 baby teeth (frame 0: the kid's gap grin, the tooth, the hen)
SHOTS.push({ start: 0, end: 1.84, tr: 'whip', draw(ctx, lt, t) {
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
SHOTS.push({ start: 1.84, end: 3.81, tr: 'cut', draw(ctx, lt, t) {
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
SHOTS.push({ start: 3.81, end: 4.56, tr: 'whip', draw(ctx, lt, t) {
  const h = handheld(t, 7); const z = 1.0 + easeOut(clamp(lt / .3)) * .25;
  const cam = { x: 560 + h[0], y: 1000 + h[1], z, r: -.01 };
  ctx.save(); ctx.filter = 'blur(6px)'; drawYard(ctx, cam, t); ctx.restore(); applyCam(ctx, cam, 1);
  drawStick(ctx, C(KID, { x: 360, y: 2000, s: 1250, shadow: false, headTilt: .08, face: { eyes: 'normal', look: [.5, -.3], mouth: 'flat', browUp: 1, browAng: -.2 },
    arms: { L: [1.65, -1.3], R: [1.65, -1.3] } }));
  drawHen(ctx, 840, 1720, 460, t, { flip: -1, tilt: .45 });
  qmark(ctx, 300, 640, 1, pop(lt, .18)); qmark(ctx, 830, 1000, .7, pop(lt, .28));
} });

// 4. What your tooth gets you depends on where you live (globe, flags pop)
SHOTS.push({ start: 4.56, end: 6.79, tr: 'whip', draw(ctx, lt, t) {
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
SHOTS.push({ start: 6.79, end: 10.06, tr: 'whip', draw(ctx, lt, t) {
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
SHOTS.push({ start: 10.06, end: 14.28, tr: 'whip', draw(ctx, lt, t) {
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
SHOTS.push({ start: 14.28, end: 17.6, tr: 'cut', draw(ctx, lt, t) {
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
