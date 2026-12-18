// ---------- ep. 2: "In America, Pizza Counts as a Vegetable" (flat 2D, 24 shots) ----------
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9) => ({ L: [.3 - Math.sin(t * sp) * .35, -.2], R: [.3 + Math.sin(t * sp) * .35, -.2] });
const pop = (lt, at, d = .18) => clamp((lt - at) / d);
function rays(ctx, cx, cy, t, c1, c2) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.translate(cx, cy); ctx.rotate(t * .25); ctx.fillStyle = c2;
  for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2400, -260); ctx.lineTo(2400, 260); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function plainSky(ctx, cam, t, ground = '#7cc46a') {
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#cdeefc', -1600, 1100);
  applyCam(ctx, cam, .3); for (let i = 0; i < 7; i++) drawCloud(ctx, -100 + i * 260 + t * 9, 520 - i * 330 + (i % 2) * 120, 90 + (i % 3) * 20, i + 1);
  applyCam(ctx, cam, 1); ctx.fillStyle = ground; ctx.fillRect(-1200, 1450, 3480, 1800);
}
// old-paper look for 1981: warm wash, vignette and drifting film specks
function oldFilm(ctx, a, t) {
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = `rgba(150,105,50,${.28 * a})`; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(50,30,10,${.55 * a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = rng(Math.floor(t * 12)); ctx.fillStyle = `rgba(40,25,10,${.5 * a})`; for (let i = 0; i < 14; i++) ctx.fillRect(R() * W, R() * H, 3 + R() * 4, 3 + R() * 4);
  ctx.fillRect(R() * W, 0, 2, H);
  ctx.restore();
}
const CAFE_US = { wall: '#f6e7c4', tile: '#e9d3a2', trim: '#e0392f' };
const CAFE_FR = { wall: '#e9eef8', tile: '#d4ddf0', trim: '#2a4bb3', boardTitle: 'MENU' };
const CAFE_FI = { wall: '#eef4fa', tile: '#d9e6f2', trim: '#002f6c', snow: true, sky: '#c8dcee', boardTitle: 'LOUNAS' };
const CLERK = { cols: ['#e8edf3', '#e8edf3'], vest: '#3a4a6a', hat: 'none', belt: false };
const SERVER = { cols: ['#ffffff', '#ffffff'], hat: 'none', belt: false };
const KIDS = [['#e0392f', '#e0392f'], ['#3cbf5a', '#3cbf5a'], ['#f2b52a', '#f2b52a'], ['#b45cd6', '#b45cd6'], ['#f08a3a', '#f08a3a']];

// the tray close-up: frame 0, the "No." beat and the loop ending share it
// o.lift: 0 = slice on the tray, 1 = slice held up at the kid's mouth; o.ghost fades the slice; o.face, o.tilt
function trayShot(ctx, t, cam, o = {}) {
  ctx.save(); ctx.filter = 'blur(6px)'; drawCafe(ctx, cam, t, CAFE_US); ctx.restore();
  applyCam(ctx, cam, 1);
  const kx = 540, ky = 1325, ks = 1000;
  drawStick(ctx, C(KID, { x: kx, y: ky, s: ks, shadow: false, headTilt: o.tilt || 0, bob: Math.sin(t * 3) * .003,
    face: o.face || { eyes: 'normal', look: [0, .5], mouth: 'smile' },
    arms: { L: { ik: [-.31, -.37], bend: 1 }, R: o.lift > 0 ? { ik: [lerp(.31, .12, o.lift), lerp(-.37, -.62, o.lift)], bend: -1 } : { ik: [.31, -.37], bend: -1 } } }));
  drawTray(ctx, kx, 960, 600, { pizza: false });
  const lift = o.lift || 0;
  const sx = lerp(kx - .19 * 600, kx + 120, ease(lift)) + (o.drop || 0) * 1.4, sy = lerp(966, 700, ease(lift)) - (o.drop || 0);
  ctx.save(); ctx.globalAlpha = 1 - (o.ghost || 0) * .75; drawPizza(ctx, sx, sy, 264 * (1 + lift * .15), -.15 + lift * .5); ctx.restore();
}
const trayCam = (t, k) => { const h = handheld(t, 5); return { x: 540 + h[0], y: 930 + h[1] - k * 30, z: 1.0 + k * .16, r: Math.sin(t * .9) * .015 }; };

// tr is the transition OUT of a shot, at its end ('whip' or 'cut')
const SHOTS = [];

// 1. You never chose your school lunch. (frame 0: the slice lands on the tray under "VEGETABLE?")
SHOTS.push({ start: 0, end: 1.72, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const fall = clamp(lt / .22); const drop = (1 - easeIn(fall)) * 200;
  const land = pop(lt, .22, .2);
  trayShot(ctx, t, trayCam(t, lt / 1.72), { drop, face: { eyes: lt > .29 ? 'wide' : 'normal', look: [0, .6], mouth: lt > .29 ? 'o' : 'smile', browUp: lt > .29 ? 1 : 0 } });
  if (land > 0 && land < 1) for (let i = 0; i < 6; i++) { const a = -Math.PI * (.15 + i * .14); const d = 60 + land * 140; circle(ctx, 426 + Math.cos(a) * d, 960 + Math.sin(a) * d * .6, 14 * (1 - land)); fillStroke(ctx, '#e0472f', 4); }
  tag(ctx, 'VEGETABLE?', 540, 240, .8 + pop(lt, 0, .3) * .2, '#ffd23a', 78);
} });

// 2. In America, a rule lets pizza count as a vegetable. (the slice slides into the VEGETABLES box and gets a tick)
SHOTS.push({ start: 1.72, end: 4.52, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const h = handheld(t, 6); const cam = { x: 540 + h[0] + kf(lt, [[0, -60], [2.8, 40]]), y: 880 + h[1] + kf(lt, [[0, -80], [1.4, 0], [2.8, 120]]), z: kf(lt, [[0, 1.0], [1.4, 1.12], [2.8, 1.32]]), r: Math.sin(t * .8) * .02 };
  ctx.save(); ctx.filter = 'blur(5px)'; drawCafe(ctx, cam, t, C(CAFE_US, { counter: false, board: false })); ctx.restore();
  applyCam(ctx, cam, 1);
  drawChart(ctx, 540, 860, 900);
  const sl = ease(clamp((lt - 1.3) / .4));
  drawPizza(ctx, lerp(-260, 420, sl), 1150 - Math.sin(sl * Math.PI) * 120, 300, lerp(-1.2, -.1, sl));
  drawTick(ctx, 720, 1150, 95, pop(lt, 2.17, .2));
  badge(ctx, 'US', 'AMERICA', 540, 200, pop(lt, .17, .22), t);
} });

// 3. How? (punch in: the kid shrugs at the tray)
SHOTS.push({ start: 4.52, end: 4.99, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 7); const z = 1.0 + easeOut(clamp(lt / .3)) * .25;
  const cam = { x: 560 + h[0], y: 1000 + h[1], z, r: -.01 };
  ctx.save(); ctx.filter = 'blur(6px)'; drawCafe(ctx, cam, t, CAFE_US); ctx.restore(); applyCam(ctx, cam, 1);
  drawStick(ctx, C(KID, { x: 380, y: 2000, s: 1250, shadow: false, headTilt: .08, face: { eyes: 'normal', look: [.5, -.3], mouth: 'flat', browUp: 1, browAng: -.2 },
    arms: { L: [1.65, -1.3], R: [1.65, -1.3] } }));
  qmark(ctx, 860, 640, 1.1, pop(lt, .05, .2));
} });

// 4. It's the sauce. (macro dive into the red sauce)
SHOTS.push({ start: 4.99, end: 6.22, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  const z = 1.0 + easeIn(clamp(lt / 1.23)) * 2.4; const h = handheld(t, 4);
  ctx.save(); ctx.fillStyle = '#f6e7c4'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const cam = { x: 560 + h[0], y: 900 + h[1] + lt * 20, z, r: lt * .08 };
  applyCam(ctx, cam, 1);
  drawPizza(ctx, 540, 1000, 1300, .05);
  for (let i = 0; i < 5; i++) { const p = (t * .8 + i / 5) % 1; circle(ctx, 420 + i * 60, 1060 - p * 200, 10 + i % 3 * 4); ctx.fillStyle = `rgba(255,255,255,${.6 * (1 - p)})`; ctx.fill(); }
  tag(ctx, 'THE SAUCE', 540, 330, pop(lt, .38, .2), '#ffd23a', 90);
} });

// 5. The rule counts tomato paste as the fresh tomatoes that went into it. (rewind: paste back into the tube, the tube back into tomatoes)
SHOTS.push({ start: 6.22, end: 9.26, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 7); const zo = easeOut(clamp(lt / 1.2)); const cam = { x: 540 + h[0] + lt * 25 - (1 - zo) * 120, y: 980 + h[1] - lt * 20, z: 1.55 - zo * .5 + ease(clamp((lt - 1.2) / 1.8)) * .2, r: (1 - zo) * -.12 + Math.sin(t * .7) * .015 };
  drawCafe(ctx, cam, t, { wall: '#fdf0dc', tile: '#f4dcbc', trim: '#e0392f', window: false, board: false, counter: false, floor: '#e8d2a8' });
  applyCam(ctx, cam, 1);
  const back = ease(clamp(lt / 1.0));
  const burstK = clamp((lt - 1.45) / .35);
  if (burstK < 1) {
    const rat = back < 1 ? Math.sin(t * 40) * .06 * (1 - back) : 0; ctx.save(); ctx.globalAlpha = 1 - burstK; drawTube(ctx, 540, 1060, 620 * (1 + (1 - back) * .08), -.25 + rat, (1 - back) * .6); ctx.restore();
    if (back < 1) for (let i = 0; i < 6; i++) { const yy = ((t * 900 + i * 320) % 1920); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, yy, W, 14); ctx.restore(); }
    if (back < 1) { const nx = 540 + Math.cos(-.25) * .42 * 620, ny = 1060 + Math.sin(-.25) * .42 * 620; const len = (1 - back) * 280; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.quadraticCurveTo(nx + 90, ny + len * .3, nx + 60, ny + len); ctx.lineWidth = 50; ctx.strokeStyle = '#c0281f'; ctx.lineCap = 'round'; ctx.stroke(); ellipse(ctx, nx + 60, ny + len + 20, 90 * (1 - back), 26 * (1 - back)); ctx.fillStyle = '#c0281f'; ctx.fill(); }
  }
  if (burstK > 0) {
    burst(ctx, 540, 1040, 330 * backOut(burstK) * (1 - burstK * .4), 12, '#ffd23a', 4);
    const P = [[360, 980], [540, 900], [720, 980], [430, 1140], [650, 1140], [540, 1260]];
    P.forEach(([x, y], i) => { const k = backOut(clamp((lt - 1.5 - i * .05) / .25)); drawTomato(ctx, lerp(540, x, k), lerp(1060, y, k) + Math.sin(t * 3 + i) * 6, 170 * k, Math.sin(i * 2) * .3); });
  }
  // rewind chip
  const rk = pop(lt, .05, .15) * (1 - pop(lt, 1.2, .2));
  if (rk > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = rk; rrect(ctx, 380, 160, 320, 110, 55); fillStroke(ctx, '#ffffff', 8); for (const dx of [0, 52]) { path(ctx, [[500 + dx, 175 + 40], [452 + dx, 215], [500 + dx, 255]]); } ctx.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = rk; for (const dx of [0, 52]) { path(ctx, [[470 + dx, 182], [420 + dx, 215], [470 + dx, 248]]); fillStroke(ctx, '#e0392f', 6); } text(ctx, 'REWIND', 612, 222, 40, INK, INK, 0, 'Poppins', 700); ctx.restore(); }
  tag(ctx, 'FRESH TOMATOES', 540, 330, pop(lt, 1.6, .2), '#ffd23a', 72);
} });

// 6. So two tablespoons of paste on a slice count as a serving of veggies. (2 spoons + slice = a bowl of veg)
SHOTS.push({ start: 9.26, end: 12.76, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0], y: kf(lt, [[0, 760], [1.6, 820], [3.5, 980]]) + h[1], z: 1.08 + ease(clamp(lt / 3.5)) * .1, r: Math.sin(t * .8) * .015 };
  drawCafe(ctx, cam, t, { wall: '#fdf0dc', tile: '#f4dcbc', trim: '#e0392f', window: false, board: false, counter: false, floor: '#e8d2a8' });
  applyCam(ctx, cam, 1);
  const s1 = pop(lt, .24, .2), s2 = pop(lt, .47, .2); const dump = ease(clamp((lt - 1.55) / .45));
  if (s1 > 0) drawSpoon(ctx, lerp(260, 470, dump), lerp(650, 560, dump), 330 * backOut(s1), lerp(-.3, 2.3, dump), 1 - dump);
  if (s2 > 0) drawSpoon(ctx, lerp(440, 640, dump), lerp(650, 560, dump), 330 * backOut(s2), lerp(.3, -2.3, dump), 1 - dump);
  text(ctx, '2 TBSP', 350, 400, 70 * backOut(s2), INK, '#fff', 12, 'Poppins', 700);
  const sk = pop(lt, 1.6, .2);
  if (sk > 0) { drawPizza(ctx, 560, 760, 300 * backOut(sk), -.1); if (dump > .8) { ellipse(ctx, 560, 750, 70, 40); ctx.fillStyle = '#c0281f'; ctx.fill(); } }
  const ek = pop(lt, 2.07, .2);
  if (ek > 0) text(ctx, '=', 560, 980, 170 * backOut(ek), '#ffffff', INK, 16, 'Poppins', 700);
  const bk = pop(lt, 2.64, .22);
  if (bk > 0) { drawVegBowl(ctx, 560, 1150, 360 * backOut(bk)); sparkle(ctx, 760, 1040, 40 + Math.sin(t * 9) * 8, bk); }
  tag(ctx, '1 SERVING', 560, 1520, pop(lt, 2.85, .2), '#3cbf5a', 64);
} });

// 7. In 2011, America's food office tried to change that. (a clerk at a desk holds up a new rule)
SHOTS.push({ start: 12.76, end: 15.80, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 600 + h[0] + lt * 20, y: 1000 + h[1], z: 1.0 + ease(clamp(lt / 3)) * .22, r: Math.sin(t * .8) * .015 };
  applyCam(ctx, cam, .55);
  drawOffice(ctx, cam, t, () => {
    const up = ease(clamp((lt - 2.2) / .35));
    drawStick(ctx, C(CLERK, { x: 460, y: 1760, s: 1000, shadow: false, headTilt: Math.sin(t * 1.5) * .03,
      face: { eyes: up > .5 ? 'happy' : 'normal', look: [.4, -.1], mouth: up > .5 ? 'grin' : 'smile' },
      arms: { L: [.5, -.6], R: { ik: [lerp(.3, .4, up), lerp(-.55, -.82, up)], bend: -1 } } }));
    drawRulePaper(ctx, 460 + lerp(.3, .4, up) * 1000 + 20, 1760 + lerp(-.55, -.82, up) * 1000 - 120, 420, .06 + Math.sin(t * 2) * .03, 'NEW RULE');
  });
  stamp(ctx, '2011', 300, 420, pop(lt, .1, .2));
} });

// 8. Congress stopped it. (a giant STOP hand slams down in front of a domed hall; the rule crumples)
SHOTS.push({ start: 15.80, end: 16.99, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const slam = clamp((lt - .32) / .19); const hit = lt > .51 ? Math.exp(-(lt - .51) * 9) : 0;
  const h = handheld(t, 5); const sh = shake(t * 4, 30 * hit, 3, 7);
  const cam = { x: 540 + h[0] + sh[0], y: 1000 + h[1] + sh[1], z: 1.0 + lt * .1, r: 0 };
  plainSky(ctx, cam, t, '#9ccf7a');
  applyCam(ctx, cam, 1);
  drawDome(ctx, 540, 1460, 980);
  const cr = clamp((lt - .55) / .3);
  drawRulePaper(ctx, 760 + cr * 80, 980 + cr * cr * 420, 240, .2 + cr * 3, 'NEW RULE', cr);
  if (slam > 0) drawStopHand(ctx, 470, lerp(-200, 820, easeIn(slam)), 620 * (1 + (1 - slam) * .5), -.08);
  if (hit > 0) burst(ctx, 470, 1060, 260 * (1 - hit * .3), 12, '#ffd23a', 6);
  tag(ctx, 'STOP', 470, 360, pop(lt, .51, .15), '#e0392f', 110);
} });

// 9. That same year, France went the other way. (two signposts swing apart: USA one way, France the other)
SHOTS.push({ start: 16.99, end: 19.17, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0] + lt * 30, y: 980 + h[1], z: 1.02 + ease(clamp(lt / 2.2)) * .18, r: Math.sin(t * .8) * .02 };
  ctx.save(); ctx.filter = 'blur(5px)'; drawCafe(ctx, cam, t, CAFE_FR); ctx.restore();
  applyCam(ctx, cam, 1);
  rrect(ctx, 520, 600, 40, 900, 12); fillStroke(ctx, '#8a6a50', 8);
  const sw = backOut(clamp((lt - 1.55) / .3));
  const arrow = (y, dir, col, str, flag) => { ctx.save(); ctx.translate(540, y); ctx.scale(dir, 1); path(ctx, [[0, -70], [330, -70], [410, 0], [330, 70], [0, 70]]); fillStroke(ctx, col, 9); ctx.restore(); drawFlag(ctx, 540 + dir * 40 - (dir < 0 ? 110 : 0), y - 38, 110, flag, t); text(ctx, str, 540 + dir * 270, y + 4, 54, '#fff', INK, 0, 'Poppins', 700); };
  arrow(720, -1, '#2a4bb3', 'USA', 'US');
  arrow(920, lerp(-1, 1, sw), '#e0392f', sw > .5 ? 'FRANCE' : '', 'FR');
  if (sw > .3) { const R = rng(3); for (let i = 0; i < 4; i++) sparkle(ctx, 860 + R() * 120, 830 + R() * 180, 26, 1 - sw * .5); }
  badge(ctx, 'FR', 'FRANCE', 540, 220, pop(lt, .92, .22), t);
} });

// 10. School lunch there has four or five courses. (five plates slide in on the beats)
SHOTS.push({ start: 19.17, end: 21.44, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0], y: kf(lt, [[0, 760], [2.27, 880]]) + h[1], z: 1.0 + ease(clamp(lt / 2.27)) * .1, r: Math.sin(t * .8) * .015 };
  drawCafe(ctx, cam, t, C(CAFE_FR, { counter: false, board: false, window: false, floor: '#c9b48e' }));
  applyCam(ctx, cam, 1);
  rrect(ctx, -200, 1260, 1480, 60, 14); fillStroke(ctx, '#a8743e', 9);
  const P = [['salad', 'STARTER', 260, 470, .1], ['main', 'MAIN', 800, 620, .4], ['side', 'SIDE', 300, 780, .75], ['cheese', 'CHEESE', 790, 930, 1.03], ['fruit', 'DESSERT', 330, 1080, 1.43]];
  P.forEach(([kind, name, x, y, at], i) => { const k = clamp((lt - at) / .22); if (k <= 0) return; const xx = lerp(x < 540 ? -300 : 1380, x, easeOut(k)); drawPlate(ctx, xx, y, 330, kind); text(ctx, `${i + 1}`, xx + (x < 540 ? 210 : -210), y - 10, 70, '#fff', INK, 12, 'Poppins', 700); text(ctx, name, xx, y + 100, 44, INK, '#fff', 10, 'Poppins', 700); });
  tag(ctx, '4 OR 5 COURSES', 540, 230, pop(lt, 1.77, .2), '#ffd23a', 72);
} });

// 11. And cheese is on the menu at least eight days out of twenty. (cheese lands on 8 of 20 days)
SHOTS.push({ start: 21.44, end: 24.63, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0], y: 840 + h[1] + lt * 15, z: 1.0 + ease(clamp(lt / 3.2)) * .2, r: Math.sin(t * .7) * .02 };
  ctx.save(); ctx.filter = 'blur(5px)'; drawCafe(ctx, cam, t, CAFE_FR); ctx.restore();
  applyCam(ctx, cam, 1);
  const n = clamp((lt - .3) / 1.4) * 8;
  drawCalendar(ctx, 540, 820, 960, n, t);
  if (lt > .2 && lt < 1.9) drawCheese(ctx, 900, 380, 150, Math.sin(t * 6) * .2);
  tag(ctx, '8 OUT OF 20', 540, 250, pop(lt, 1.74, .2), '#ffd23a', 80);
} });

// 12. Pizza wasn't America's first fight. (the chart ages back to old paper)
SHOTS.push({ start: 24.63, end: 26.63, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 5); const age = ease(clamp((lt - .5) / 1.1));
  const cam = { x: 540 + h[0], y: 880 + h[1], z: 1.15 - age * .1 + Math.sin(lt * 9) * age * (1 - age) * .03, r: Math.sin(t * .8) * .02 - age * .02 };
  ctx.save(); ctx.filter = 'blur(5px)'; drawCafe(ctx, cam, t, C(CAFE_US, { counter: false, board: false })); ctx.restore();
  applyCam(ctx, cam, 1);
  drawChart(ctx, 540, 860, 900, { fade: age });
  const out = ease(clamp((lt - .2) / .5));
  if (out < 1) drawPizza(ctx, lerp(420, 1400, out), 1150 - out * 200, 300, -.1 + out * 2);
  for (let i = 0; i < 12; i++) { const a = -t * 6 - i / 12 * TAU; line(ctx, 540, 560, 540 + Math.cos(a) * 70 * age, 560 + Math.sin(a) * 70 * age, 6, `rgba(255,255,255,${.5 * age * (1 - age) * 3})`); }
  oldFilm(ctx, age, t);
  badge(ctx, 'US', 'AMERICA', 540, 200, pop(lt, .63, .22), t);
} });

// 13. In 1981, a plan tried to make pickle relish a vegetable. (old chart; a relish jar slides into the box)
SHOTS.push({ start: 26.63, end: 30.05, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0] - lt * 15, y: 880 + h[1] + kf(lt, [[0, 0], [2.0, 60], [3.4, 140]]), z: 1.05 + ease(clamp(lt / 3.4)) * .25, r: Math.sin(t * .8) * .02 };
  ctx.save(); ctx.filter = 'blur(5px)'; drawCafe(ctx, cam, t, C(CAFE_US, { counter: false, board: false })); ctx.restore();
  applyCam(ctx, cam, 1);
  drawChart(ctx, 540, 860, 900, { fade: 1 });
  const sl = ease(clamp((lt - 2.0) / .45));
  drawJar(ctx, lerp(1400, 470, sl), 1150 - Math.sin(sl * Math.PI) * 140, 300, '#7cae4a', '#3c7a3a', { bits: '#4e7a2a', rot: lerp(1.2, -.05, sl) + (sl >= 1 ? Math.sin(t * 5) * .04 : 0), label: 'RELISH' });
  qmark(ctx, 740, 1110, .9, pop(lt, 2.86, .2));
  oldFilm(ctx, 1, t);
  stamp(ctx, '1981', 300, 400, pop(lt, .17, .2), '#d8312b');
} });

// 14. After an uproar, they dropped it. (a crowd shouts; the jar is flicked out of the box)
SHOTS.push({ start: 30.05, end: 31.75, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  const h = handheld(t, 7); const cam = { x: 540 + h[0], y: 900 + h[1], z: 1.0 + lt * .08, r: Math.sin(t * 1.3) * .02 };
  ctx.save(); ctx.filter = 'blur(5px)'; drawCafe(ctx, cam, t, C(CAFE_US, { counter: false, board: false })); ctx.restore();
  applyCam(ctx, cam, 1);
  drawChart(ctx, 540, 560, 560, { fade: 1, veg: true });
  const fl = clamp((lt - 1.08) / .4);
  drawJar(ctx, 470 + fl * 700, 760 - Math.sin(fl * Math.PI) * 300 + fl * 200, 190, '#7cae4a', '#3c7a3a', { bits: '#4e7a2a', rot: -.05 + fl * 6, label: fl < .2 ? 'RELISH' : '' });
  const X = [110, 330, 540, 750, 970];
  X.forEach((x, i) => { const up = Math.max(0, Math.sin(t * 8 + i * 1.3)); drawStick(ctx, { x, y: 1480 + (i % 2) * 40, s: 470, cols: [KIDS[i][0], KIDS[i][0]], hat: 'none', belt: false, bob: -up * .02,
    face: { eyes: 'wide', look: [0, -.6], mouth: 'o', browUp: 1 }, arms: { L: [2.6 + up * .3, .2], R: [2.6 + up * .3, .2] }, legs: { L: [.1, -.05], R: [.1, -.05] } }); shout(ctx, x + 40, 1480 + (i % 2) * 40 - 500, 150, pop(lt, .3 + i * .07, .18)); });
  oldFilm(ctx, 1, t);
  stamp(ctx, 'DROPPED', 540, 560, pop(lt, 1.15, .2), '#d8312b');
} });

// 15. In Japan, kids do the serving. (a kid in a white coat and cap carries in the soup pot)
SHOTS.push({ start: 31.75, end: 33.76, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0] + lt * 20, y: 1000 + h[1], z: 1.0 + ease(clamp(lt / 2)) * .15, r: Math.sin(t * .8) * .015 };
  drawClassroom(ctx, cam, t); applyCam(ctx, cam, 1);
  drawDesk(ctx, 960, 1560, 420); drawDesk(ctx, 120, 1560, 420);
  const wk = ease(clamp(lt / 1.35)); const x = lerp(-150, 540, wk); const walking = lt < 1.35;
  const ks = 1000, ky = 1700;
  drawStick(ctx, C(SERVER, { x, y: ky, s: ks, legs: walking ? walkLegs(t, 10, .4) : { L: [.12, -.05], R: [.12, -.05] }, bob: walking ? Math.abs(Math.sin(t * 10)) * -.01 : 0,
    face: { eyes: lt > 1.3 ? 'happy' : 'normal', look: [.3, 0], mouth: 'grin' }, arms: { L: { ik: [-.25, -.3], bend: 1 }, R: { ik: [.25, -.3], bend: -1 } } }));
  servingCap(ctx, x, ky, ks);
  drawPot(ctx, x, ky - .18 * ks, 400, t);
  badge(ctx, 'JP', 'JAPAN', 540, 220, pop(lt, .12, .22), t);
} });

// 16. They dish out lunch to their own class, in white coats. (the server ladles soup into classmates' bowls)
SHOTS.push({ start: 33.76, end: 36.52, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const push = ease(clamp((lt - 1.8) / .9));
  const cam = { x: lerp(560, 380, push) + h[0], y: lerp(980, 900, push) + h[1], z: 1.0 + push * .35, r: Math.sin(t * .8) * .015 };
  drawClassroom(ctx, cam, t); applyCam(ctx, cam, 1);
  const cyc = (lt % 0.9) / 0.9; const scoop = kf(cyc, [[0, 0], [.35, 1], [.7, 0], [1, 0]]);
  drawStick(ctx, C(SERVER, { x: 300, y: 1560, s: 860, face: { eyes: 'happy', look: [.6, .3], mouth: 'smile' },
    arms: { L: [.6, -.5], R: { ik: [lerp(.28, .55, scoop), lerp(-.5, -.62, scoop)], bend: -1 } } }));
  servingCap(ctx, 300, 1560, 860);
  rrect(ctx, 120, 1180, 760, 50, 12); fillStroke(ctx, '#d8a868', 8);
  drawPot(ctx, 560, 1180, 300, t);
  drawLadle(ctx, 300 + lerp(.28, .55, scoop) * 860, 1560 + lerp(-.5, -.62, scoop) * 860 + 60, 220, lerp(.1, -.6, scoop), scoop > .5);
  const shift = (lt * 140) % 260;
  for (let i = 0; i < 4; i++) {
    const x = 820 + i * 260 - shift; if (x < 700) continue;
    drawStick(ctx, { x, y: 1600, s: 720, cols: [KIDS[i][0], KIDS[i][1]], hat: 'none', belt: false, flip: -1, legs: walkLegs(t + i, 6, .2),
      face: { eyes: 'normal', look: [-.6, .2], mouth: 'smile' }, arms: { L: { ik: [.22, -.48], bend: 1 }, R: { ik: [.22, -.48], bend: -1 } } });
    drawBowl(ctx, x - .22 * 720, 1600 - .48 * 720, 140, i === 0 ? 1 : 0);
  }
  tag(ctx, 'WHITE COATS', 540, 240, pop(lt, 1.94, .2), '#ffffff', 72);
} });

// 17. So is the pizza rule gone? No. (back on the tray: the slice fades, then snaps back)
SHOTS.push({ start: 36.52, end: 38.71, tr: 'whip', meta: { stake: true }, draw(ctx, lt, t) {
  const ghost = clamp((lt - .8) / .4) * (1 - clamp((lt - 1.67) / .1));
  const no = lt > 1.67 ? Math.sin((lt - 1.67) * 22) * Math.exp(-(lt - 1.67) * 3) * .18 : 0;
  const sw = Math.sin(lt * 3.2); const cm = trayCam(t, .3 + ease(clamp(lt / 1.6)) * .9); cm.x += sw * 70; cm.r += sw * .05;
  trayShot(ctx, t, cm, { ghost, tilt: no + (lt < 1.67 ? Math.sin(lt * 7) * .08 : 0), face: lt < 1.67 ? { eyes: 'normal', look: [Math.sin(lt * 7) * .8, .5], mouth: 'flat', browUp: 1 } : { eyes: 'squint', look: [0, .3], mouth: 'smirk' } });
  if (lt > 1.67) burst(ctx, 426, 966, 220 * (1 - clamp((lt - 1.67) / .3)) + 1, 12, '#ffd23a', 5);
  qmark(ctx, 880, 420, .9, pop(lt, 1.0, .2) * (1 - pop(lt, 1.6, .1)));
  tag(ctx, 'NO.', 540, 240, pop(lt, 1.67, .15), '#e0392f', 100);
} });

// 18. Schools still count the paste this way today. (the chart again: a fresh tick and TODAY)
SHOTS.push({ start: 38.71, end: 40.76, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 560 + h[0] - lt * 20, y: 960 + h[1] + lt * 40, z: 1.15 + ease(clamp(lt / 2)) * .2, r: Math.sin(t * .8) * .02 };
  ctx.save(); ctx.filter = 'blur(5px)'; drawCafe(ctx, cam, t, C(CAFE_US, { counter: false, board: false })); ctx.restore();
  applyCam(ctx, cam, 1);
  drawChart(ctx, 540, 860, 900);
  drawPizza(ctx, 420, 1150, 300, -.1);
  const tk = pop(lt, .63, .2); drawTick(ctx, 720, 1150, 95 * (1 + Math.sin(clamp(lt - .63) * 12) * .1 * (1 - clamp(lt - .63))), tk);
  tag(ctx, 'TODAY', 540, 1520, pop(lt, 1.65, .2), '#3cbf5a', 90);
} });

// 19. And here's the twist. (rays; a tomato spins in)
SHOTS.push({ start: 40.76, end: 42.55, tr: 'whip', meta: { change: true }, draw(ctx, lt, t) {
  rays(ctx, 540, 860, t, '#e0392f', '#ff6a4d');
  const zc = 1 + ease(clamp(lt / 1.8)) * .12; ctx.setTransform(zc, 0, 0, zc, 540 * (1 - zc), 860 * (1 - zc));
  const k = backOut(clamp(lt / .4)); drawTomato(ctx, 540, 860, 520 * k, Math.sin(t * 2) * .2 + (1 - clamp(lt / .4)) * 4);
  tag(ctx, 'TWIST!', 540, 380, pop(lt, 1.04, .2), '#ffd23a', 110);
} });

// 20. Tomato is the only puree that gets this deal. (a shelf of puree jars; only tomato gets the star)
SHOTS.push({ start: 42.55, end: 45.82, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const push = ease(clamp((lt - 1.0) / 1.2));
  const cam = { x: lerp(kf(lt, [[0, 860], [1.0, 540]]), 240, push) + h[0], y: 900 + h[1] - push * 40, z: 1.05 + push * .45, r: Math.sin(t * .8) * .015 };
  drawCafe(ctx, cam, t, { wall: '#fdf0dc', tile: '#f4dcbc', trim: '#e0392f', window: false, board: false, counter: false, floor: '#e8d2a8' });
  applyCam(ctx, cam, 1);
  drawShelf(ctx, -60, 1140, 1040);
  const J = [['TOMATO', '#d8322a', '#3c9a3c'], ['CARROT', '#f08a2a', '#3c9a3c'], ['PEA', '#7cc04a', '#2e7a3a'], ['PUMPKIN', '#f2a83a', '#8a5a2a'], ['APPLE', '#e9d7a0', '#c8302a']];
  const dim = clamp((lt - 1.25) / .3);
  J.forEach(([name, fill, lid], i) => { const x = 140 + i * 205; ctx.save(); if (i > 0) ctx.globalAlpha = 1 - dim * .55; drawJar(ctx, x, 880 + Math.sin(t * 2 + i) * (i === 0 ? 6 : 0), 250, fill, lid, { label: name.length > 6 ? name.slice(0, 6) : name }); ctx.restore(); });
  const sk = pop(lt, 1.25, .2); if (sk > 0) { star5(ctx, 140, 660, 90 * backOut(sk), t * .8, '#ffd23a'); sparkle(ctx, 230, 620, 30 + Math.sin(t * 9) * 8, sk); }
  drawTick(ctx, 250, 960, 60, pop(lt, 2.8, .2));
  tag(ctx, 'ONLY TOMATO', 540, 260, pop(lt, 1.3, .2), '#ffd23a', 72);
} });

// 21. In Finland, there's no deal to make. (a Finnish lunch line; the price reads 0)
SHOTS.push({ start: 45.82, end: 47.83, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 540 + h[0] + lt * 25, y: 1000 + h[1], z: 1.0 + ease(clamp(lt / 2)) * .15, r: Math.sin(t * .8) * .015 };
  drawCafe(ctx, cam, t, CAFE_FI); applyCam(ctx, cam, 1);
  const shift = (lt * 120) % 300;
  for (let i = 0; i < 4; i++) { const x = -100 + i * 300 + shift; drawStick(ctx, { x, y: 1720, s: 820, cols: [KIDS[(i + 2) % 5][0], KIDS[(i + 2) % 5][1]], hat: 'none', belt: false, legs: walkLegs(t + i * .7, 7, .3),
    face: { eyes: 'happy', look: [.5, .2], mouth: 'smile' }, arms: { L: { ik: [.3, -.5], bend: 1 }, R: { ik: [.3, -.5], bend: -1 } } }); drawTray(ctx, x + .3 * 820 + 40, 1720 - .5 * 820, 260, { pizza: false, col: '#3a8fd9' }); }
  drawPriceSign(ctx, 860, 760, 360, '€0', '€0', 0);
  badge(ctx, 'FI', 'FINLAND', 540, 220, pop(lt, .12, .22), t);
} });

// 22. School lunch has been free since 1948. (the sign flips to FREE)
SHOTS.push({ start: 47.83, end: 50.04, tr: 'whip', meta: {}, draw(ctx, lt, t) {
  const h = handheld(t, 5); const cam = { x: 760 + h[0] - lt * 20, y: 860 + h[1], z: 1.2 + ease(clamp(lt / 2.2)) * .15, r: Math.sin(t * .8) * .015 };
  drawCafe(ctx, cam, t, CAFE_FI); applyCam(ctx, cam, 1);
  const fk = clamp((lt - .76) / .25);
  drawPriceSign(ctx, 760, 760, 480, '€0', 'FREE', fk);
  if (fk > .5) { const R = rng(5); for (let i = 0; i < 5; i++) sparkle(ctx, 560 + R() * 400, 560 + R() * 300, 28 + Math.sin(t * 9 + i) * 8, 1); }
  const x = lerp(1400, 300, ease(clamp(lt / 2.2)));
  drawStick(ctx, { x, y: 1690, s: 760, cols: [KIDS[0][0], KIDS[0][1]], hat: 'none', belt: false, flip: -1, legs: walkLegs(t, 8, .35), face: { eyes: 'happy', look: [-.4, 0], mouth: 'grin' }, arms: { L: { ik: [.3, -.5], bend: 1 }, R: { ik: [.3, -.5], bend: -1 } } });
  drawTray(ctx, x - .3 * 760 - 40, 1690 - .5 * 760, 250, { pizza: false, col: '#3a8fd9' });
  stamp(ctx, '1948', 300, 430, pop(lt, 1.31, .2), '#002f6c');
} });

// 23. Cheese, white coats, free lunch, or pizza. (four cards)
SHOTS.push({ start: 50.04, end: 52.97, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  rays(ctx, 540, 820, t, '#ffcf3a', '#ffdc6a');
  const zc = 1 + ease(clamp(lt / 2.9)) * .08; ctx.setTransform(zc, 0, 0, zc, 540 * (1 - zc), 820 * (1 - zc));
  const P = [[290, 520, .02], [790, 520, .64], [290, 1010, 1.44], [790, 1010, 2.13]];
  const D = [() => drawCheese(ctx, 0, 10, 150, -.1), () => { drawStick(ctx, C(SERVER, { x: 0, y: 95, s: 220, shadow: false, face: { eyes: 'happy', mouth: 'smile' } })); servingCap(ctx, 0, 95, 220); },
    () => text(ctx, 'FREE', 0, 4, 58, INK, INK, 0, 'Poppins', 700), () => drawPizza(ctx, 0, 10, 170, -.1)];
  P.forEach(([x, y, at], i) => { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + i) * 10); ctx.scale(1.6, 1.6); iconCard(ctx, 0, 0, pop(lt, at, .22), D[i]); ctx.restore(); });
} });

// 24. Which one would you choose? (back on the tray: the kid lifts the slice, ending where frame 0 starts)
SHOTS.push({ start: 52.97, end: 55.155, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  const D = 55.155 - 52.97; const k = clamp(lt / D);
  const back = 1 - ease(clamp((lt - .3) / (D - .3)));
  const lift = Math.sin(clamp(lt / D) * Math.PI) * .55;
  trayShot(ctx, t, trayCam(t, back * .4), { lift, drop: 0, face: { eyes: lift > .3 ? 'happy' : 'normal', look: [.3, lift > .3 ? -.2 : .5], mouth: 'grin' } });
  qmark(ctx, 880, 430, .9, pop(lt, .1, .2) * (1 - pop(lt, 1.5, .25)));
  tag(ctx, 'VEGETABLE?', 540, 240, pop(lt, 1.6, .25) * .8 + (k > .95 ? .2 : 0), '#ffd23a', 78);
} });

// sound cues: [time, kind, gain] (audio.py reads this block)
const CUES = [
  [0.22, 'thud', 0.7], [0.24, 'pop', 0.4], [0.29, 'boing', 0.3],
  [1.89, 'pop', 0.35], [3.0, 'whooshS', 0.35], [3.5, 'thud', 0.5], [3.89, 'ding', 0.45],
  [4.57, 'boing', 0.35],
  [5.0, 'riser', 0.25], [5.37, 'pop', 0.4], [5.8, 'squish', 0.4],
  [6.27, 'rewind', 0.35], [7.67, 'burst', 0.5], [7.72, 'popRun', 0.35], [7.82, 'pop', 0.3],
  [9.5, 'pop', 0.35], [9.73, 'pop', 0.35], [10.8, 'whooshS', 0.25], [10.86, 'pop', 0.4], [11.33, 'thud', 0.4], [11.9, 'ding', 0.45], [12.11, 'sparkle', 0.3],
  [12.86, 'stamp', 0.6], [14.96, 'paper', 0.45], [15.06, 'pop', 0.3],
  [16.12, 'whooshS', 0.3], [16.31, 'slam', 0.8], [16.36, 'paper', 0.5],
  [17.91, 'pop', 0.35], [18.54, 'swing', 0.4], [18.84, 'sparkle', 0.3],
  [19.27, 'slide', 0.3], [19.57, 'slide', 0.3], [19.92, 'slide', 0.3], [20.2, 'slide', 0.3], [20.6, 'slide', 0.3], [20.94, 'pop', 0.35],
  [21.74, 'popRun8', 0.35], [23.18, 'ding', 0.45],
  [24.83, 'whooshS', 0.3], [25.13, 'tape', 0.4], [25.26, 'pop', 0.3],
  [26.8, 'stamp', 0.6], [28.63, 'slide', 0.35], [29.05, 'thud', 0.4], [29.49, 'boing', 0.3],
  [30.35, 'crowd', 0.5], [31.13, 'flick', 0.5], [31.2, 'stamp', 0.55],
  [31.87, 'pop', 0.35], [32.0, 'steps', 0.4], [33.07, 'ding', 0.35],
  [33.8, 'ladle', 0.4], [34.7, 'ladle', 0.4], [35.6, 'ladle', 0.4], [35.7, 'pop', 0.35],
  [37.4, 'whooshS', 0.25], [37.56, 'boing', 0.3], [38.19, 'thud', 0.7], [38.19, 'burst', 0.45],
  [39.34, 'ding', 0.45], [40.36, 'pop', 0.4],
  [40.8, 'riser', 0.3], [41.8, 'burst', 0.55],
  [43.8, 'ding', 0.45], [43.85, 'sparkle', 0.35], [45.35, 'pop', 0.4],
  [45.94, 'pop', 0.35], [46.0, 'steps', 0.35],
  [48.59, 'flip', 0.45], [48.69, 'ding', 0.45], [48.75, 'sparkle', 0.35], [49.14, 'stamp', 0.6],
  [50.06, 'pop', 0.4], [50.68, 'pop', 0.4], [51.48, 'pop', 0.4], [52.17, 'pop', 0.4],
  [53.1, 'pop', 0.3], [54.56, 'pop', 0.35],
];
window.CUES = CUES;
window.SHOTMETA = SHOTS.map(s => s.meta || {});
