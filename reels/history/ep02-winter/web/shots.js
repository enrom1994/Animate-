// look test (26 December 2026): shot 1, the line-up, shot 65, shot 39. The film's real shot list replaces this file.
const SHOTS = [];
// ---- 1: six people, one bed, one cow
const BED = [['grandpa', 276, 560, 170], ['mother', 490, 540, 158], ['jeanne', 672, 622, 104], ['luc', 822, 592, 126], ['father', 1010, 540, 178], ['bix', 1222, 572, 164]];
const cam1 = camera([[0, { x: 960, y: 540, z: 1 }], [1, { x: 960, y: 540, z: 1 }], [5, { x: 1010, y: 560, z: 1.13 }, 'inout']], { drift: .5 });
SHOTS.push({ start: 0, end: 5, tr: 'cut', meta: { stake: true, kind: 'wide' }, draw(ctx, lt, t) {
  cam1.apply(ctx, t); const br = clamp(1 - Math.abs(t - 1.5) / .9), lean = ease(clamp((t - .9) / .7)) * (1 - ease(clamp((t - 3) / 1)));
  warmth(ctx, t, { pools: [{ x: 1600, y: 700, r: 1120, ry: 700 }], bands: [[1.24, .3], [1, .5], [.74, 1]], draw(g) {
    wallNight(g);
    // her shadow on the wall, horns and all, far bigger than she is
    g.save(); g.globalAlpha = .62; silhouette(g, q => cowHead(q, 760 + Math.sin(t * 5) * 5, 372, 470 + Math.sin(t * 7) * 6, { rot: -.05 }), '#3a1c22'); g.restore();
    bedNight(g, t, BED.map(([who, x, y, d], i) => ({ who, x: x + lean * (10 + i * 2), y, d, capDir: who === 'grandpa' ? 1 : 1, rot: lean * .09, turn: .42, look: [.8, -.25], mood: ['sleep', 'tired', 'calm', 'calm', 'tired', 'scared'][i], blink: 0 })));
    // Bix's scarf lies over the hem
    g.lineCap = 'round'; for (const [w, c] of [[50, INK], [34, '#ffc21a']]) { g.beginPath(); g.moveTo(1158, 650); g.quadraticCurveTo(1222, 690, 1290, 652); g.moveTo(1262, 672); g.quadraticCurveTo(1300, 740, 1276, 812); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } line(g, 1262, 782, 1294, 786, 15, '#ff5a3c');
    // her body, then the head over it
    rrect(g, 1452, 330, 900, 1000, 190); fillStroke(g, C.cow, 9); g.save(); rrect(g, 1452, 330, 900, 1000, 190); g.clip(); ellipse(g, 1900, 470, 150, 190, .3); g.fillStyle = C.patch; g.fill(); g.fillStyle = 'rgba(40,20,50,.14)'; g.fillRect(1440, 560, 120, 700); { const q = g.createRadialGradient(1730, 930, 60, 1730, 930, 380); q.addColorStop(0, 'rgba(255,190,90,.75)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(1300, 500, 900, 700); } g.restore();
    cowBell(g, 1530, 690, 96, Math.sin(t * 1.7) * .06); cowHead(g, 1545, 452 - br * 6, 384, { rot: -.07, look: [-.5, .5], light: 1, ear: Math.sin(t * .9) * .05 });
    lastLog(g, t, 1730, 962, 1);
  } });
  // cold and breath keep their own colours
  const gr = .82 + .18 * clamp(t / 5); for (const [x, y, l, a] of [[-10, 300, 300, .12], [-10, -10, 430, .72], [330, -10, 270, 1.3], [580, -10, 190, 1.55], [-10, 1090, 330, -.8], [-10, 860, 190, -.12]]) frostFern(ctx, x, y, l, a, gr);
  if (t > .7) { const u = (t - .7) / 2.4; puff(ctx, 1440 - u * 300, 640 - u * 60, 34 + u * 90, .55 * clamp(1 - u), '#fff0d2'); }
  BED.slice(0, 5).forEach(([w, x, y, d], i) => { const u = ((t * .42 + i * .23) % 1); puff(ctx, x + d * .35 + u * 24, y + d * .12 - u * 70, 6 + u * 15, .5 * (1 - u), '#cfe4fb'); });
} });
// ---- the line-up: colour above, black shapes below
const LINE = [['grandpa', 170], ['mother', 405], ['jeanne', 602], ['luc', 785], ['father', 1000], ['bix', 1240]];
SHOTS.push({ start: 5, end: 7, tr: 'cut', meta: {}, draw(ctx, lt, t) {
  ctx.fillStyle = '#d5e2f0'; ctx.fillRect(0, 0, W, 540); ctx.fillStyle = '#b9cbe0'; ctx.fillRect(0, 540, W, 540); ctx.fillStyle = '#a7bbd4'; ctx.fillRect(0, 500, W, 40); ctx.fillStyle = '#90a8c6'; ctx.fillRect(0, 1030, W, 50);
  const row = (g, y) => { LINE.forEach(([who, x]) => { const a = person(who, x, y, 400, { shadow: false }); a.pose(0, who === 'grandpa' ? 'stand' : 'stand', who === 'grandpa' ? { lean: .2, head: -.1 } : {}).face(0, who === 'father' ? 'determined' : 'calm'); if (who === 'grandpa') a.prop(0, 99, (q, h, fl) => { line(q, h.R[0] - 8, h.R[1] - 46, h.R[0] + 14, y, 17); line(q, h.R[0] - 8, h.R[1] - 46, h.R[0] + 14, y, 8, '#8a5a34'); }); a.draw(g, t); }); cow(g, 1660, y, 370, {}); };
  row(ctx, 512); silhouette(ctx, g => row(g, 1040));
} });
// ---- 65: out in the dark, every breath takes a colour from him
const bixN = person('bix', 700, 1290, 1060, { shadow: false });
bixN.pose(7, 'walk', { lean: .2, hands: { L: [.3, .45], R: [.42, .5] } }).move(7, 11, 1060, null, 'linear').face(7, 'determined').face(8.6, 'scared', { blend: .8 }).turn(7, .55);
const WIND = loss => ({ vx: 1250, frost: clamp((loss - .25) / .6), smear: false });
const cam3 = camera([[7, { x: 860, y: 640, z: 1 }], [11, { x: 1200, y: 610, z: 1.12 }, 'linear']], { drift: 1 });
SHOTS.push({ start: 7, end: 11, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  const c = cam3.at(t); cam3.apply(ctx, t); const loss = clamp(lt / 3.2), step = (Math.floor(loss * 4) + ease(clamp((loss * 4 % 1) / .45))) / 4, X = bixN.x(t);
  const h = drawFigure(ctx, Object.assign({}, bixN.state(t), { dry: true })).head;
  warmth(ctx, t, { keep: .22, dim: 1.12, mul: '#8fb2ea', pools: [{ x: h[0], y: h[1] + 150, r: loss >= 1 ? 0 : lerp(760, 60, step), seed: 3 }], bands: [[1, .3], [.86, .5], [.72, 1]], draw(g) {
    nightField(g, t, c.x - 960); post(g, 520, 900, 170, 34); post(g, 1010, 900, 170, 34); post(g, 1500, 900, 170, 34); for (const y of [770, 830]) line(g, -200, y, 2400, y + 4, 9, '#2a3350');
    g.save(); rimmed(g, q => bixN.draw(q, t, WIND(loss)), '#8FB3D9', 4); g.restore();
  } });
  farDoor(ctx, t, c.x - 700, 712, .8);
  // the last colour he has
  bixN.draw(ctx, t, { ...WIND(loss), only: 'scarf' });
  const [hx, hy, r] = h;
  { const u = (lt * .8) % 1; puff(ctx, hx + r * (.95 + .5 * Math.sin(u * 3)) + u * r * .1, hy + r * .46 - u * r * .5, r * (.07 + u * .2), .75 * Math.pow(1 - u, 1.4), '#dcecff'); }
  const rr = rng(6); ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const y = 60 + rr() * 1000, sp = 2300 + rr() * 1700, L = 90 + rr() * 260, x = c.x + 1200 - ((lt * sp + rr() * 3000) % 3000); ctx.globalAlpha = .16 + .4 * rr(); line(ctx, x, y, x + L, y - L * .05, 1.5 + rr() * 3, '#dcecff'); } ctx.globalAlpha = 1;
  post(ctx, lerp(2350, -900, inv(0, 4, lt)), 1240, 560, 120);
} });
// ---- 39 (MG): COUVRE-FEU, cover the fire, CURFEW. g = local time, words timed to the voice
const mW = {}; const G0 = 11, FULL = 'COUVRE-FEU', END = 'CURFEW', MAP = { 0: 0, 2: 1, 4: 2, 7: 3, 8: 4, 3: 5, 9: 5 };
function place(str) { const q = wbuf('m'); q.font = EMW.font; const w = [...str].map(c => q.measureText(c).width + 6), tot = w.reduce((a, b) => a + b, 0); let x = 960 - tot / 2; return w.map(v => { x += v; return x - v / 2; }); }
SHOTS.push({ start: G0, end: G0 + 9.3, tr: 'cut', meta: { change: true }, draw(ctx, g, t) {
  const p0 = place(FULL), p1 = place(END), go = easeOut(clamp((g - 5.3) / .95)), whoosh = clamp((g - 5.3) / .16) * clamp(1 - (g - 5.3) / .8), mo = clamp((g - 6.95) / .85), Y = 560;
  const zoom = 1 + .035 * g / 9.3 + .04 * ease(clamp((g - 7.7) / 1.4));
  ctx.fillStyle = '#0b1224'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(960, 540); ctx.scale(zoom, zoom); ctx.translate(-960, -540);
  // behind the word: France slides away, the sea, England arrives
  const off = -2500 * go; ctx.save(); ctx.translate(off, 0);
  const hill = (x0, x1, y, col, sd) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, 1300); for (let x = x0; x <= x1; x += 40) { const e = Math.min(1, (x - x0) / 160, (x1 - x) / 160); ctx.lineTo(x, 980 - (980 - y) * Math.sqrt(Math.max(0, e)) + Math.sin(x * .006 + sd) * 16); } ctx.lineTo(x1, 1300); ctx.fill(); };
  const house = (x, y, s, lit) => { ctx.fillStyle = '#0d1630'; ctx.fillRect(x - 44 * s, y - 50 * s, 88 * s, 60 * s); ctx.beginPath(); ctx.moveTo(x - 58 * s, y - 48 * s); ctx.lineTo(x, y - 104 * s); ctx.lineTo(x + 58 * s, y - 48 * s); ctx.fill(); ctx.fillStyle = lit > 0 ? `rgba(255,190,90,${lit})` : '#1f3158'; if (lit > 0) { ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 24 * lit; } ctx.fillRect(x - 13 * s, y - 34 * s, 26 * s, 28 * s); ctx.shadowBlur = 0; };
  hill(-400, 1900, 860, '#1b2c50', 0); for (const [x, s] of [[180, 1], [420, .8], [1500, .9], [1720, 1.1]]) house(x, 876, s, .9);
  for (let i = 0; i < 6; i++) { ctx.strokeStyle = '#3a5a8e'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 1900; x < 2560; x += 20) { const y = 946 + i * 26 + Math.sin(x * .03 + t * 3 + i) * 6; x === 1900 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  hill(2560, 5000, 850, '#243a66', 2); [[2700, 1], [2930, .8], [3150, 1.1], [3820, .9], [4040, 1.1], [4260, .85]].forEach(([x, s], i) => house(x, 868, s, .95 * clamp(1 - (g - 8.05 - i * .13) / .12)));
  ctx.restore();
  const nm = (str, x, a) => { if (x > -500 && x < 2420) chalk(ctx, str, x, 160, 84, a * clamp(1 - Math.abs(x - 960) / 480), '#cfe0f4'); }; nm('FRANCE', 960 + off * .72, clamp((g - .5) / .4)); nm('ENGLAND', 960 + 1800 + off * .72, 1);
  // the letters
  const born = i => 1.36 + i * .1 + (i > 6 ? .1 : 0), L = [];
  [...FULL].forEach((c, i) => {
    let heat = clamp((g - born(i)) / .28), y = Y + 70 * (1 - backOut(clamp((g - born(i)) / .35))), x = p0[i], sc = 1, a = 1, rot = 0, ch = c;
    heat *= 1 - .3 * clamp((g - 3.2) / .8) * (1 - clamp((g - 5.3) / .4)); heat *= .93 + .07 * Math.sin(t * 9 + i * 2);
    if (mo > 0) { const k = MAP[i]; if (k == null) { const u = clamp((g - 6.95 - (i % 3) * .08) / .8); y += 520 * u * u; rot = (i % 2 ? 1 : -1) * u * 1.1; heat *= 1 - u; a = 1 - clamp((u - .6) / .4); } else { const e = ease(mo); x = lerp(p0[i], p1[k], e); if (i === 3) y -= 120 * Math.sin(Math.PI * e); if (k === 5 && mo >= .97) { if (i === 9) ch = 'W'; else a = 0; } } }
    if (mo >= .97) { const u = clamp((g - 7.78) / .5); sc = 1 + .16 * Math.sin(Math.PI * u) * (1 - u); heat = Math.min(1, heat + .1); }
    L.push({ ch, x, y, heat: clamp(heat), sc, a: a * clamp((g - born(i)) / .1), rot });
  });
  const word = emberLetters(L, t), lit = Math.max(...L.map(l => l.heat));
  if (lit > .02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 * lit; ctx.filter = 'blur(34px)'; ctx.drawImage(word, 0, 0); ctx.globalAlpha = .4 * lit; ctx.filter = 'blur(10px)'; ctx.drawImage(word, 0, 0); ctx.restore(); const n = whoosh > .02 ? 5 : 1; for (let k = 0; k < n; k++) { ctx.save(); ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(word, (k - (n - 1) / 2) * 16 * whoosh, 0); ctx.restore(); } }
  // ash: a bed that the letters rise from; on "cover" it climbs over them; the wind takes it on the way to England
  const cov = ease(clamp((g - 3.1) / .9)) * (1 - easeIn(clamp((g - 5.2) / .45))), base = lerp(600, 462, cov) + 700 * easeIn(clamp((g - 5.25) / .6));
  if (base < 1200) { for (const [dy, col] of [[0, '#8f93a3'], [16, '#6f7385'], [44, '#4a4e60']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-60, 1200); for (let x = -60; x <= 1980; x += 24) { const hump = Math.pow(Math.max(0, 1 - Math.abs(x - 960) / 1060), .22); ctx.lineTo(x, base + dy + (1 - hump) * 420 + Math.sin(x * .0093 + 1 + dy) * 16 + Math.sin(x * .021 + dy) * 9 + Math.sin(x * .053) * 5); } ctx.lineTo(1980, 1200); ctx.fill(); }
    const r = rng(5); for (let i = 0; i < 90; i++) { const x = 160 + r() * 1600, hump = Math.pow(Math.max(0, 1 - Math.abs(x - 960) / 1060), .22), y = base + (1 - hump) * 420 + 26 + r() * 230, gl = (.35 + .65 * Math.sin(t * (1 + r() * 2) + i * 3) ** 2) * (1 - cov * .75); ctx.globalAlpha = gl; ctx.fillStyle = ['#ff8a2a', '#ffc14d', '#e2481a'][i % 3]; circle(ctx, x, y, 3 + r() * 8); ctx.fill(); } ctx.globalAlpha = 1; }
  // what the French words say
  const m1 = clamp((g - 3.05) / .2) * (1 - clamp((g - 5.2) / .2)), m2 = clamp((g - 3.6) / .2) * (1 - clamp((g - 5.2) / .2)); const u0 = (p0[0] + p0[5]) / 2, u1 = (p0[7] + p0[9]) / 2; chalk(ctx, 'COVER', u0, 770 - 14 * backOut(m1), 104, m1); chalk(ctx, 'THE FIRE', u1, 770 - 14 * backOut(m2), 104, m2);
  // sparks, always a few; a burst when the word lands
  const r = rng(9); for (let i = 0; i < 60; i++) { const T0 = r() * 3, life = 1.6 + r() * 1.6, u = ((t + T0 * 3) % life) / life, x = 300 + r() * 1320 + Math.sin(t * 2 + i) * 24 - go * 0 - whoosh * 500 * u, y = 640 - u * 520; ctx.globalAlpha = .8 * (1 - u) * clamp(g / .6) * clamp(lit + .25); ctx.fillStyle = i % 2 ? '#ffb040' : '#ff7a2a'; circle(ctx, x, y, 1.5 + r() * 3.5); ctx.fill(); }
  const b = (g - 7.78) / .9; if (b > 0 && b < 1) for (let i = 0; i < 70; i++) { const a = i * 2.4, d = easeOut(b) * (160 + r() * 420); ctx.globalAlpha = 1 - b; ctx.fillStyle = i % 2 ? '#ffd27a' : '#ff8a2a'; circle(ctx, 960 + Math.cos(a) * d * 1.7, 485 + Math.sin(a) * d * .8, 2 + r() * 6 * (1 - b)); ctx.fill(); }
  const ar = rng(22); if (g > 5.2 && g < 6.6) for (let i = 0; i < 150; i++) { const u = clamp((g - 5.2 - ar() * .3) / 1), x = 200 + ar() * 1500 - u * 1900, y = 520 + ar() * 260 - u * ar() * 320; ctx.globalAlpha = .7 * (1 - u) * (u > 0 ? 1 : 0); ctx.fillStyle = '#9a9eae'; ellipse(ctx, x, y, 8 + ar() * 20, 2 + ar() * 5); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.restore();
  const vg = ctx.createRadialGradient(960, 540, 500, 960, 540, 1150); vg.addColorStop(0, 'rgba(6,10,24,0)'); vg.addColorStop(1, 'rgba(6,10,24,.75)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
} });
