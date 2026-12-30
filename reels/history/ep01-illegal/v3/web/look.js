// Look test (30 December 2026): the film's first picture, lit by one lamp, inked, with a crowd in front and behind.
const wrapOn = (col, tache) => (ctx, x, y, r, fl = 1) => { ctx.save(); ctx.translate(x, y - r * .62); for (const [dy, w2, h2] of [[-.42, .74, .36], [-.12, 1.02, .4]]) { ctx.beginPath(); ctx.ellipse(0, r * dy, r * w2, r * h2, 0, 0, TAU); fillStroke(ctx, col, r * .1); } for (const d of [-.5, 0, .5]) line(ctx, r * (d - .3), r * .12, r * (d + .25), -r * .42, r * .05, 'rgba(60,40,30,.55)'); ctx.restore(); if (tache) { ctx.beginPath(); ctx.ellipse(x + fl * r * .14, y + r * .36, r * .36, r * .11, 0, 0, TAU); ctx.fillStyle = tache; ctx.fill(); } };
const TX = 900, TT = FLOOR - 186, LAMP = [900, 210], FIRE = [330, FLOOR - 90];
const bx = bix({ x: TX, s: 400, flip: 1, autoTurn: false, turn: .5, shadow: false, smear: false });
bx.pose(-1, 'stand', { hands: { R: [.3, -.5], L: [.3, .5] } }).face(-1, 'calm').look(-1, [.9, -.1]).face(1.6, 'calm', { set: { eye: 1.15, browUp: .4 } }).look(1.7, [.9, -.35]);
bx.prop(-9, 99, (ctx, h) => cupToLips(ctx, h, 1));
const coat = ['#7f4a3a', '#4f6f5a', '#8a6a3a', '#5a4f7a', '#8a4a5a', '#3f6a7a'], wraps = ['#e9dcc0', '#cfa24a', '#a8483a', '#7f9a8a'];
const guest = (i, x, y, s, f, seat, face = 'happy') => { const a = person({ name: 'g' + i, x, y, s, flip: f, cols: [coat[i % 6], coat[i % 6]], pants: '#463640', hat: 'hair', hatCol: '#2a1a12', wear: i % 3 === 2 ? undefined : wrapOn(wraps[i % 4], i % 2 ? '#2a1a12' : undefined), autoTurn: false, turn: .45 + (i % 3) * .12, shadow: false });
  a.pose(-1, seat ? 'sit' : 'stand', { hands: { L: [-.3, .7], R: seat ? [.5, .05] : [.4, .2] } }).face(-1, face); for (let k = 0; k < 6; k++) a.pose(k * 1.3 + (i * .37) % 1, seat ? 'sit' : 'stand', { hands: { L: [-.3, .7], R: k % 2 ? [.5, .05] : [.42, -.3] }, blend: .4 }); a.prop(-9, 99, (ctx, h) => smallCup(ctx, h.R[0] + 4 * f, h.R[1] - 2, 15)); return a; };
const back = [[600, 1], [1215, -1], [1330, 1], [1470, -1], [1600, 1], [1740, -1], [1880, 1]].map(([x, f], i) => guest(i, x, i ? FLOOR - 40 - (i % 2) * 14 : FLOOR + 4, 318 + (i * 13) % 26, f, false, ['happy', 'laugh', 'calm'][i % 3]));
const mid = [[1330, -1], [1640, 1], [1880, -1]].map(([x, f], i) => guest(i + 10, x, FLOOR - 92, 350, f, true, ['laugh', 'happy', 'happy'][i]));
const near = [guest(21, 130, FLOOR + 430, 760, 1, false), guest(26, 1800, FLOOR + 470, 800, -1, false)];
const shade = (ctx, t) => { const k = clamp(t / 4), sc = lerp(700, 860, ease(k)); shadowOf(ctx, .8, '#1a0812', g => stampMan(g, 0, { x: lerp(1330, 1275, ease(k)), y: FLOOR + 130, s: sc, hat: 'felt', fl: -1, only: 'black', shade: 1 })); };
function world(ctx, t) {
  setCoffeeHouse(ctx, t, { plain: true, oneLamp: true });
  const g = (a, y) => inked(ctx, c => a.draw(c, t), { at: [a.x(t), y], from: [LAMP[0], y - 60], w: 20, edge: 0, box: [190, 330, 330] });
  shade(ctx, t); beam(ctx, t, LAMP[0], LAMP[1] + 40, { w0: 44, w1: 430, h: 640, a: .5 });
  back.forEach(a => g(a, FLOOR - 200)); bench(ctx, 1190, 2300); mid.forEach(a => g(a, FLOOR - 220)); trayTable(ctx, 1480);
  inked(ctx, c => bx.draw(c, t), { at: [TX, FLOOR - 250], from: [TX + 120, FLOOR - 700], w: 24, edge: 5, box: [260, 330, 330] });
  inked(ctx, c => { counter(c, TX, 260, TT); }, { at: [TX, TT], from: [TX, TT - 500], w: 26, edge: 6, box: [320, 60, 280] });
  brassPot(ctx, TX + 186, TT - 14, .8); for (let k = 0; k < 3; k++) smallCup(ctx, TX - 208 + k * 34 - (k === 2 ? 51 : 0), TT - 14 - (k === 2 ? 23 : 0), 16);
}
function trayTable(ctx, x) { rrect(ctx, x - 80, FLOOR - 60, 160, 20, 8); fillStroke(ctx, '#e0a04a', 6); for (const d of [-58, 58]) line(ctx, x + d, FLOOR - 40, x + d * .8, FLOOR + 16, 9); brassPot(ctx, x - 14, FLOOR - 60, .6); smallCup(ctx, x + 46, FLOOR - 60, 15); }
const cm = camera([[0, { x: 960, y: 560, z: 1.1 }], [6, { x: 945, y: 545, z: 1.24 }, 'inout']]);
shot(0, 6, (ctx, l, t) => {
  ctx.save(); cm.apply(ctx, t);
  lit(ctx, t, { draw: c => world(c, t), dark: '#41345f', hatch: .4, lights: [{ x: LAMP[0], y: LAMP[1] + 330, r: 620, ry: 560, k: .95, col: '255,206,136' }, { x: FIRE[0], y: FIRE[1], r: 430, k: .85, col: '255,136,64', flick: .06 }, { x: 1560, y: FLOOR - 420, r: 330, k: .28, col: '120,150,235' }, { x: 1300, y: 330, r: 430, k: .5, col: '255,190,120' }] });
  hangLamp(ctx, t, LAMP[0], LAMP[1], 1.15); steam(ctx, t, TX + 66, FLOOR - 420, 1.1); glow(ctx, FIRE[0], FIRE[1] - 20, 260, '255,150,70', .3);
  ctx.restore();
  // people close to the lens: dark, hatched, a warm edge toward the lamp; they slide faster than the room
  ctx.save(); const p = clamp(t / 6); ctx.translate(960, 540); ctx.scale(1.1 + .26 * p, 1.1 + .26 * p); ctx.translate(-960, -540);
  near.forEach((a, i) => inked(ctx, c => { a.draw(c, t); }, { at: [a.x(t), 700], from: [LAMP[0], 420], w: 60, edge: 6, edgeCol: '#e8a45a', tint: 'rgba(20,10,28,.95)' })); ctx.restore();
}, { meta: { stake: true } });
