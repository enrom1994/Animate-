// v2 opening (lines 1-8, shots 1-9): the ban on coffee, the cup is taken, the chase starts
const tCup = w(1, 'this') - .08, tKill = w(1, 'killed') + .1, tWhy = w(1, 'why') - .12, c2 = L0(2) - .2, c3 = L0(3) - .2, c4 = L0(4) - .12, c5 = L0(5) - .15, c6 = L0(6) - .2, c7 = L0(7) - .2, c8 = L0(8) - .2, tCube = w(8, 'and') - .1;
const TX = 830, TT = FLOOR - 186;   // Bix sits behind a cloth-covered table: its middle and its top
const duck = t => t < tKill - .16 ? 0 : t < tKill ? easeIn((t - tKill + .16) / .16) * 205 : t < tWhy ? 205 : lerp(205, 34, easeOut(clamp((t - tWhy) / .35)));
const bx1 = bix({ x: TX, flip: 1, autoTurn: false, turn: .5, shadow: false, smear: false });
bx1.pose(-1, 'stand', { hands: { R: [.3, -.5], L: [.3, .5] } }).face(-1, 'calm').look(.4, [.9, -.1]).face(tCup + .5, 'calm', { set: { eye: 1.15, browUp: .4 } }).face(tKill - .16, 'shock').pose(tKill - .1, 'scared', { blend: .1 }).turn(tWhy, 0).face(tWhy, 'scared').look(tWhy, [0, -.2]);
bx1.prop(-9, tKill - .14, (ctx, h) => cupToLips(ctx, h, 1));
function clothTable(ctx, x = TX, half = 250) { counter(ctx, x, half, TT); }
// the keeper at his fire and two regulars on the bench: happy, then frozen (eyes on the door) once the stamp has hit
const guests = [[118, 'turban', '#3f7a5a', '#f1e6cf', 1], [1425, 'hair', '#8a4a6a', '#2a1a12', 1], [1700, 'turban', '#4a6a9a', '#d9a441', -1]].map(([x, h, c, hc, f], i) => { const seat = i > 0, a = person({ name: 'z' + i, x, y: seat ? FLOOR - 96 : FLOOR + 6, s: seat ? 350 : 385, flip: f, cols: [c, c], pants: '#4a3a4a', hat: 'hair', hatCol: '#2a1a12', wear: h === 'turban' ? wrapOn(hc) : undefined, autoTurn: false, turn: .45, shadow: !seat });
  a.pose(0, seat ? 'sit' : 'stand', { hands: { L: [-.3, .7], R: seat ? [.55, .05] : [.62, .42] } }).face(0, i === 1 ? 'laugh' : 'happy').face(tKill, 'shock').look(tKill + .1, [.9 * f, -.1]).look(c3 - .1, [-.9 * f * (seat ? 1 : 1), 0]);
  if (seat) for (let k = 0; k < 3; k++) a.pose(.5 + k * 1.1 + i * .3, 'sit', { hands: { L: [-.3, .7], R: k % 2 ? [.55, .05] : [.5, -.12] }, blend: .3 });
  a.prop(0, 1e9, (ctx, h) => { const [x, y] = h.R; if (seat) smallCup(ctx, x + 4 * f, y - 2, 17); else { line(ctx, x - 6, y, x + 54, y - 10, 12, INK); line(ctx, x - 6, y, x + 54, y - 10, 6, '#7a4524'); path(ctx, [[x + 50, y - 32], [x + 92, y - 32], [x + 100, y + 12], [x + 42, y + 12]], true); fillStroke(ctx, COP, 5); } }); return a; });
function trayTable(ctx, x) { rrect(ctx, x - 80, FLOOR - 60, 160, 20, 8); fillStroke(ctx, '#e0a04a', 6); for (const d of [-58, 58]) line(ctx, x + d, FLOOR - 40, x + d * .8, FLOOR + 16, 9); brassPot(ctx, x - 14, FLOOR - 60, .6); smallCup(ctx, x + 46, FLOOR - 60, 15); }
function room(ctx, t, o = {}) { setCoffeeHouse(ctx, t, o); guests.forEach(g => g.draw(ctx, t)); trayTable(ctx, 1562); glow(ctx, TX + 80, FLOOR - 340, 780, '255,206,140', .35); }
const cupLoose = [TX - 118, TT - 24];
function counterTop(ctx) { brassPot(ctx, TX - 190, TT - 14, .95); for (let k = 0; k < 3; k++) smallCup(ctx, TX + 168 + k * 34 - (k === 2 ? 51 : 0), TT - 14 - (k === 2 ? 23 : 0), 16); }
function table1(ctx, t) { clothTable(ctx); counterTop(ctx); if (t > tKill - .14) { cup(ctx, cupLoose[0], cupLoose[1] - 6, 26); steam(ctx, t, cupLoose[0], cupLoose[1] - 34, .8); } }
// 1. frame 0: he sips, and the Stamp Man's shadow grows on the wall behind him
const cm1 = camera([[0, { x: TX - 55, y: FLOOR - 340, z: 1.28 }], [tCup, { x: TX + 40, y: FLOOR - 310, z: 1.95 }, 'inout']]);
const smShade = (ctx, t) => { const k = clamp(t / tKill), sc = lerp(480, 640, easeOut(k)); shadowOf(ctx, .62, '#150903', g => stampMan(g, 0, { x: lerp(1160, 1055, easeOut(k)), y: FLOOR + 120, s: sc, hat: 'felt', fl: -1, only: 'black', shade: 1 })); };
function sip(ctx, t) { room(ctx, t); smShade(ctx, t); bx1.draw(ctx, t); table1(ctx, t); }
shot(0, tCup, (ctx, l, t) => { ctx.save(); cm1.apply(ctx, t); sip(ctx, t); steam(ctx, t, TX + 62, FLOOR - 395, .9); ctx.restore(); placeLine(ctx, 'Istanbul', 1633, true); }, { meta: { stake: true } });
// 1b. in on the cup
const cm1b = camera([[tCup, { x: TX + 52, y: FLOOR - 292, z: 4.4 }], [tKill, { x: TX + 50, y: FLOOR - 290, z: 5.4 }]]);
shot(tCup, tKill - .2, (ctx, l, t) => { ctx.save(); cm1b.apply(ctx, t); sip(ctx, t); steam(ctx, t, TX + 60, FLOOR - 340, .6, 2); ctx.restore(); }, { meta: { stake: true, change: true } });
// 1c. "killed": the stamp hits the wall where his head was. Only the curl shows
const cm1c = camera([[tKill - .2, { x: 900, y: 590, z: 1.42 }], [tKill + .1, { x: 905, y: 590, z: 1.46 }], [tWhy, { x: 915, y: 590, z: 1.56 }]]).hit(tKill, 34);
function printWall(ctx) { redInk(ctx, { x: TX + 10, y: FLOOR - 372, w: 640, h: 350, rot: -.05, seed: 11, word: 'BANNED', wordY: .4, wordS: .38 }); }
shot(tKill - .2, tWhy, (ctx, l, t) => {
  ctx.save(); cm1c.apply(ctx, t); room(ctx, t, { door: 1 }); if (t >= tKill) printWall(ctx); ctx.save(); ctx.translate(0, duck(t)); bx1.draw(ctx, t); ctx.restore();
  const pr = t < tKill ? 1 : Math.max(0, 1 - (t - tKill - .16) / .4);
  stampMan(ctx, t, { x: 1265, y: FLOOR + 10, s: 560, hat: 'felt', fl: -1, press: clamp(pr), pressY: -.62 * 560, cup: false }); table1(ctx, t); ctx.restore();
}, { meta: { stake: true, change: true } });
// 2. "Why?": his eyes come up over the cloth
const cm2 = camera([[tWhy, { x: TX + 10, y: FLOOR - 300, z: 2.3 }], [c2, { x: TX + 10, y: FLOOR - 296, z: 2.6 }]]);
shot(tWhy, c2, (ctx, l, t) => { ctx.save(); cm2.apply(ctx, t); room(ctx, t, { door: 1 }); printWall(ctx); ctx.save(); ctx.translate(0, duck(t)); bx1.draw(ctx, t); ctx.restore(); table1(ctx, t); ctx.restore(); }, { meta: { stake: true, change: true } });

// 3. the night street: the sultan points, guards shut one coffee house after another
const DX = [560, 1120, 1680], tShut = [w(2, 'shut') + .1, w(2, 'coffee') - .12, L1(2) - .08];
function nightStreet(ctx, t) {
  vigSky(ctx, '#101c40', '#3a4a7c'); const R = rng(8); for (let i = 0; i < 60; i++) { circle(ctx, -300 + R() * 2700, R() * 420 - 80, 1.5 + R() * 2.2); ctx.fillStyle = 'rgba(255,250,225,.8)'; ctx.fill(); }
  ctx.fillStyle = '#0d1734'; for (const [x, r, m] of [[250, 170, 90], [1400, 230, 1150], [2050, 150, 1900]]) { ellipse(ctx, x, 420, r, r * .85); ctx.fill(); ctx.fillRect(x - r, 415, r * 2, 500); ctx.fillRect(m, 120, 30, 700); path(ctx, [[m - 8, 125], [m + 15, 30], [m + 38, 125]], true); ctx.fill(); }
  DX.forEach((x, i) => shopFront(ctx, t, x, [650, 720, 670][i], ['#a88a64', '#96785a', '#a0805c'][i], easeIn(clamp((t - tShut[i] + .16) / .16)), i));
  ctx.fillStyle = '#4a4258'; ctx.fillRect(-600, FLOOR, 3400, 600); line(ctx, -600, FLOOR, 2800, FLOOR, 7); const Q = rng(5); for (let i = 0; i < 50; i++) { ellipse(ctx, -400 + Q() * 3000, FLOOR + 24 + Q() * 220, 30, 9); ctx.fillStyle = 'rgba(20,14,34,.28)'; ctx.fill(); }
}
// one guard for the whole street: he slams a door, runs to the next, slams that one
const guard3 = soldier({ name: 'guard3', x: DX[0] - 205, y: FLOOR + 12, s: 400, flip: 1, autoTurn: false, turn: .5 }).pose(0, 'stand').face(0, 'determined');
tShut.forEach((h, i) => { if (i) guard3.pose(tShut[i - 1] + .2, 'run', { blend: .12 }).move(tShut[i - 1] + .2, h - .2, DX[i] - 205, null, 'inout'); guard3.pose(h - .22, 'push', { blend: .12 }).face(h - .3, 'angry'); }); guard3.pose(tShut[2] + .4, 'armsCrossed', { blend: .2 });
const folk = [0, 1, 2, 3, 4, 5].map(i => { const d = i >> 1, t0 = tShut[d] - .8 + (i % 2) * .34; return person({ name: 'f3' + i, x: DX[d], y: FLOOR + 26 + (i % 2) * 20, s: 370, flip: 1, cols: [['#3f7a5a', '#8a4a6a', '#c98a2a', '#4a6a9a', '#7a5a3a', '#5a8a8a'][i], ['#3f7a5a', '#8a4a6a', '#c98a2a', '#4a6a9a', '#7a5a3a', '#5a8a8a'][i]], pants: '#4a3a4a', hat: 'hair', hatCol: i === 4 ? '#4a2c1a' : '#2a1a12', wear: i === 1 || i === 4 ? undefined : wrapOn(['#f1e6cf', 0, '#d9a441', '#d98a7a', 0, '#d9e6cf'][i]), alpha: 1 }).alpha(0, 0).alpha(t0 - .05, 0, 'linear').alpha(t0, 1).pose(0, 'run').face(0, 'shock').move(t0, t0 + 1.75, DX[d] + 1250, null, 'linear'); });
const sultan3 = sultan({ x: 150, y: FLOOR + 60, s: 520, flip: 1 }); sultan3.pose(0, 'handsHips').face(0, 'bored').look(c2 + .4, [.9, 0]).face(w(2, 'murad') + .2, 'angry').emote(w(2, 'murad') + .3, 'anger', 1).pose(w(2, 'shut') - .35, 'point', { hands: { L: [-.62, .5], R: [.95, -.05] }, blend: .14 }).face(w(2, 'shut') - .3, 'shout').say(w(2, 'shut') - .3, L1(2));
const cm3 = camera([[c2, { x: 250, y: 560, z: 2.0 }], [w(2, 'shut') - .5, { x: 420, y: 595, z: 1.45 }, 'inout'], [tShut[0] + .2, { x: 780, y: 590, z: 1.16 }, 'inout'], [c3, { x: 1090, y: 580, z: 1.1 }, 'inout']]); tShut.forEach(x => cm3.hit(x, 13));
shot(c2, c3, (ctx, l, t) => { ctx.save(); cm3.apply(ctx, t); nightStreet(ctx, t); guard3.draw(ctx, t); folk.forEach(p => p.draw(ctx, t)); sultan3.draw(ctx, t); ctx.restore(); }, { meta: { kind: 'wide', change: true } });

// 4. everyone has frozen, eyes on the door. Only Bix still holds a cup; the Stamp Man lifts it out of his fingers
const tTake = w(3, 'broke') + .1, tGone = L1(3) + .15, HAND = [TX + 106, FLOOR - 262];
const bx4 = bix({ x: TX - 20, flip: 1, autoTurn: false, turn: .15, shadow: false, smear: false });
bx4.pose(0, 'stand').face(0, 'shock').look(0, [-.9, 0]).look(tTake - .5, [.9, -.3]).turn(tTake - .5, .55).face(tTake - .5, 'scared').grip(0, tGone + 5, 'R', () => HAND, .01).look(tGone, [.4, .5]).look(tGone + .55, [.9, -.3]).face(tGone + .5, 'sad').emote(tGone + .3, 'sweat', .9);
const gd4 = [soldier({ x: 165, y: FLOOR + 70, s: 470, flip: 1, name: 'gd0' }), soldier({ x: 400, y: FLOOR + 90, s: 490, flip: 1, name: 'gd1' })]; gd4.forEach((p, i) => p.pose(0, 'stand', { hands: { L: [-.28, .93], R: [.45, .4] } }).face(0, 'angry').prop(0, 1e9, (ctx, h) => halberd(ctx, h.R[0], h.R[1])));
const smX = track([[c3, 1290, 'linear'], [tTake - .5, 1075, 'out'], [tGone + .35, 1075, 'linear'], [tGone + 1.0, 1150, 'inout'], [c4, 1190, 'linear']]);
function cupPos(t) { const hip = [smX.at(t) - 172, FLOOR - 292]; if (t < tTake) return HAND; const a = clamp((t - tTake) / (tGone - tTake)), up = [HAND[0] + 52, HAND[1] - 60]; if (a < 1) return lerp2(HAND, up, easeOut(a)); return lerp2(up, hip, EASES.inout(clamp((t - tGone) / .5))); }
const cm4 = camera([[c3, { x: 640, y: 585, z: 1.02 }], [w(3, 'death') + .2, { x: 760, y: 590, z: 1.22 }, 'inout'], [tTake - .4, { x: 900, y: 610, z: 1.6 }, 'inout'], [c4, { x: 930, y: 610, z: 1.82 }]]);
shot(c3, c4, (ctx, l, t) => {
  ctx.save(); cm4.apply(ctx, t); room(ctx, t, { door: 1 }); printWall(ctx); gd4.forEach(p => p.draw(ctx, t));
  bx4.draw(ctx, t); clothTable(ctx); counterTop(ctx);
  const cp = cupPos(t), hold = t > tTake - .45, hop = smX.at(t + .05) - smX.at(t - .05); 
  stampMan(ctx, t, { x: smX.at(t), y: FLOOR + 12, s: 540, hat: 'felt', fl: -1, cup: false, hop: Math.abs(hop) > 1.2 ? 3 : 0, reach: hold ? [cp[0] + 26, cp[1] + 6] : null, reachSide: -1, tilt: hold ? -.06 : 0 });
  cup(ctx, cp[0], cp[1], 30); if (t < c4) steam(ctx, t, cp[0], cp[1] - 26, .8); if (t < tTake + .06) { circle(ctx, HAND[0] - 22, HAND[1] + 10, 15); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
}, { meta: { stake: true, change: true } });

// 5. one thing per word: colour, stamp, red print
const b5 = [bix({ x: 420, y: 1130, s: 620, flip: 1, autoTurn: false, turn: .7, smear: false }), bix({ x: 420, y: 1130, s: 620, flip: 1, autoTurn: false, turn: .7, smear: false })];
const pinned = (ctx, dim) => { ctx.fillStyle = dim; ctx.fillRect(-800, -800, 3600, 2700); };
const BEAT = [
  [w(4, 'coffee'), (c, t) => { setCoffeeHouse(c, t, {}); pinned(c, 'rgba(40,18,8,.45)'); }, (c, t) => { c.save(); c.translate(960, 600); cup(c, 0, 0, 205); steam(c, t, 0, -190, 1); c.restore(); }],
  [w(4, 'football'), (c, t) => { setMedievalStreet(c, t); pinned(c, 'rgba(240,230,205,.35)'); }, (c, t) => football(c, 960, 560 - Math.abs(Math.sin(t * 6)) * 24, 215, t * 1.5)],
  [w(4, 'pinball'), (c, t) => { setArcade(c, t); pinned(c, 'rgba(20,8,40,.5)'); }, (c, t) => playfield(c, t)],
  [w(4, 'yellow'), (c, t) => { setKitchen(c, t, 1900); pinned(c, 'rgba(52,104,128,.78)'); }, (c, t) => { c.save(); c.translate(960, 760); c.scale(3.6, 3.6); plate(c, 0, 0); margarineBlock(c, 0, -2, '#f7d23a'); c.restore(); }],
  [w(4, 'christmas'), (c, t) => { setSnowStreet(c, t); pinned(c, 'rgba(30,50,90,.35)'); }, (c, t) => wreath(c, 960, 520, 190)],
];
function playfield(ctx, t) { ctx.save(); ctx.translate(960, 560); path(ctx, [[-330, -400], [330, -400], [430, 410], [-430, 410]], true); fillStroke(ctx, '#c23b3b', 14); path(ctx, [[-290, -365], [290, -365], [372, 375], [-372, 375]], true); fillStroke(ctx, '#1f7a6d', 9);
  for (const [x, y, r, c] of [[-130, -200, 74, '#ffd23a'], [130, -200, 74, '#f0613a'], [0, -40, 80, '#fff3d0']]) { const h = Math.sin(t * 13 + x) > .6 ? 1.12 : 1; circle(ctx, x, y, r * h); fillStroke(ctx, c, 9); circle(ctx, x, y, r * .55); ctx.lineWidth = 7; ctx.stroke(); }
  for (const d of [-1, 1]) { line(ctx, d * 330, 90, d * 215, 210, 34, INK); line(ctx, d * 330, 90, d * 215, 210, 18, '#ffd23a'); const a = .35 + (Math.sin(t * 9 + d) > .3 ? -.65 : 0); line(ctx, d * 190, 255, d * (190 - 130 * Math.cos(a)), 255 + 130 * Math.sin(a), 46, INK); line(ctx, d * 190, 255, d * (190 - 130 * Math.cos(a)), 255 + 130 * Math.sin(a), 28, '#fff3d0'); }
  const bx = 230 * Math.sin(t * 5.1), by = 120 * Math.sin(t * 6.7) + 60; circle(ctx, bx, by, 34); fillStroke(ctx, '#e6ebf2', 8); circle(ctx, bx - 10, by - 11, 9); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
const tHitB = k => BEAT[k][0] + .24;
b5[0].pose(0, 'point', { hands: { R: [.9, -.1] }, hand: { R: 'open' } }).face(0, 'happy').face(tHitB(0), 'shock').pose(tHitB(0) - .04, 'scared', { blend: .08 });
b5[1].pose(0, 'point', { hands: { R: [.9, -.1] }, hand: { R: 'open' } }).face(0, 'laugh').face(tHitB(4), 'shock').pose(tHitB(4) - .04, 'scared', { blend: .08 });
function vig(ctx, k, t, print = true) { BEAT[k][1](ctx, t); BEAT[k][2](ctx, t); if (print) redInk(ctx, { x: 960, y: 560, w: 980, h: 830, rot: [-.03, .03, -.02, .035, -.03][k], seed: 20 + k, wordY: .8, wordS: .17 }); }
BEAT.forEach((b, k) => { const a = k ? BEAT[k][0] - .1 : c4, z = k < 4 ? BEAT[k + 1][0] - .1 : c5, h = tHitB(k), cm = camera([[a, { x: 960, y: 560, z: 1.02 }], [z, { x: 960, y: 560, z: 1.09 }]]).hit(h, 26);
  shot(a, z, (ctx, l, t) => { ctx.save(); cm.apply(ctx, t); vig(ctx, k, t, t >= h); if (k === 0) b5[0].draw(ctx, t); if (k === 4) b5[1].draw(ctx, t);
    const d = t < h ? (h - t) / .12 : (t - h - .05) / .14; if (d < 1 && t > h - .12) { ctx.save(); ctx.translate(960, 1010 - Math.max(0, d) * 1500); stampCube(ctx, 1010); ctx.restore(); } ctx.restore(); }, { meta: { change: true } }); });

// 6. the five prints hang as posters; Bix peels one and the colour is still underneath
const PX = [270, 615, 960, 1305, 1650], tPeel = w(5, 'banned') - .1;
const peelK = t => 0, curlAt = fr => { const a = .03, x = 150 - 250 * fr, y = 206 - 330 * fr; return [615 + x * Math.cos(a) - y * Math.sin(a), 330 + x * Math.sin(a) + y * Math.cos(a)]; };
const bx6 = bix({ x: 1300, y: 1010, s: 560, flip: -1, autoTurn: false, turn: .55 }); bx6.pose(0, 'run').move(c5 - .3, c5 + .55, 890, null, 'out').pose(c5 + .5, 'stand', { hands: { L: [-.3, .8] }, blend: .2 }).face(0, 'determined').face(tPeel + .1, 'sad').look(c5 + .5, [.6, -.8]).grip(c5 + .75, tPeel + .2, 'R', t => { const c = curlAt(Math.min(peelK(t), .45)); return [c[0] + 34, c[1] + 26]; }, .22).pose(tPeel + .35, 'shrug', { blend: .2 });
const cm6 = camera([[c5, { x: 960, y: 540, z: 1.0 }], [tPeel, { x: 900, y: 500, z: 1.12 }, 'inout'], [c6, { x: 860, y: 480, z: 1.22 }]]);
shot(c5, c6, (ctx, l, t) => { ctx.save(); cm6.apply(ctx, t); ctx.fillStyle = '#7d6a55'; ctx.fillRect(-400, -400, 2800, 2000); for (let y = -360; y < 1500; y += 84) for (let x = -400 + ((y / 84) & 1 ? 0 : 80); x < 2400; x += 160) { rrect(ctx, x + 3, y + 3, 154, 78, 7); ctx.fillStyle = (x * 7 + y * 3) % 5 < 2 ? '#8a7660' : '#84705a'; ctx.fill(); }
  PX.forEach((x, k) => { const pop = backOut(clamp((t - c5 - k * .07 + .2) / .25)); if (pop <= 0) return; ctx.save(); ctx.translate(x, 330); ctx.rotate([-.04, .03, -.02, .04, -.03][k]); ctx.scale(pop, pop); ctx.fillStyle = 'rgba(20,10,10,.35)'; ctx.fillRect(-150, -196, 316, 412); ctx.save(); ctx.beginPath(); ctx.rect(-158, -206, 316, 412); ctx.clip(); ctx.scale(.42, .42); ctx.translate(-960, -520); BEAT[k][1](ctx, 3); BEAT[k][2](ctx, 3); ctx.restore();
    const fr = k === 1 ? peelK(t) : 0; redInk(ctx, { x: 0, y: 0, w: 316, h: 412, seed: 30 + k, wordY: .82, wordS: .15, free: fr, fx: 150, fy: 200 });
    if (fr > 0) { ctx.save(); ctx.translate(150 - 250 * fr, 206 - 330 * fr); ctx.rotate(-.7); rrect(ctx, -90, -26, 200, 52, 24); fillStroke(ctx, '#efe0c0', 6); line(ctx, -80, 6, 100, 6, 7, '#c9b58c'); ctx.restore(); }
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(-158, -206, 316, 412); circle(ctx, 0, -190, 9); fillStroke(ctx, '#8a8a92', 4); ctx.restore(); });
  bx6.draw(ctx, t); ctx.restore(); }, { meta: { change: true } });

// 7. today's kitchen: all eight things, and an empty ring where the coffee stood
function shirt(ctx, x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); path(ctx, [[-34, -70], [-90, -40], [-72, 4], [-50, -8], [-50, 84], [50, 84], [50, -8], [72, 4], [90, -40], [34, -70], [0, -50]], true); fillStroke(ctx, '#f3f0ea', 6); circle(ctx, 0, 22, 17); fillStroke(ctx, '#e8607a', 4); ctx.restore(); }
function screenGame(ctx, x, y, t) { rrect(ctx, x - 96, y - 132, 192, 124, 10); fillStroke(ctx, '#2b2d3a', 6); ctx.fillStyle = '#4fc3a1'; ctx.fillRect(x - 82, y - 120, 164, 98); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#1e6f5a'; ctx.fillRect(x - 70 + i * 38, y - 46 - (i % 2) * 18, 24, 12); } const j = Math.abs(Math.sin(t * 4)) * 30; ctx.fillStyle = '#ffdf5a'; ctx.fillRect(x - 40 + Math.sin(t) * 30, y - 70 - j, 18, 18); path(ctx, [[x - 110, y - 8], [x + 110, y - 8], [x + 124, y + 6], [x - 124, y + 6]], true); fillStroke(ctx, '#8a8f9a', 5); }
function kitchen8(ctx, t) {
  setTodayKitchen(ctx, t); for (const [x0, x1, y] of [[40, 620, 420]]) { rrect(ctx, x0, y, x1 - x0, 22, 5); fillStroke(ctx, '#b88a58', 6); for (const x of [x0 + 50, x1 - 50]) line(ctx, x, y + 20, x, y + 58, 9, '#6b4a2c'); }
  football(ctx, 130, 358, 60, .3); ctx.save(); ctx.translate(330, 420); ctx.scale(1.1, 1.1); loaf(ctx, 0, 0, 1); ctx.restore(); ctx.save(); ctx.translate(540, 412); ctx.scale(.62, .62); plate(ctx, 0, 0); margarineBlock(ctx, 0, -4, '#f7d23a'); ctx.restore();
  wreath(ctx, 820, 300, 66); line(ctx, 1085, 190, 1085, 214, 9, '#6b4a2c'); shirt(ctx, 1085, 290, 1.1); ctx.save(); pinballMachine(ctx, t, 1790, FLOOR, .95, 5); ctx.restore();
}
function table7(ctx, t) { rrect(ctx, 640, FLOOR - 206, 840, 30, 8); fillStroke(ctx, '#c79257', 7); for (const x of [690, 1430]) line(ctx, x, FLOOR - 176, x, FLOOR + 30, 18, '#8a5f36'); screenGame(ctx, 1310, FLOOR - 212, t); ellipse(ctx, 830, FLOOR - 192, 44, 11); ctx.lineWidth = 7; ctx.strokeStyle = '#6b4024'; ctx.stroke(); }
const tEmpty = w(6, 'normal'), bx7 = bix({ x: 970, s: 460, flip: 1, autoTurn: false, turn: 0, shadow: false });
bx7.pose(0, 'stand').face(0, 'calm').look(c6 + .3, [-.9, -.5]).turn(c6 + .3, -.4).look(w(6, 'would'), [-.2, -.9]).look(w(6, 'anyone'), [.7, -.7]).turn(w(6, 'anyone'), .4).look(w(6, 'ban'), [.95, .1]).face(w(6, 'why'), 'happy')
  .pose(tEmpty - .15, 'point', { hands: { L: [-.7, .62], R: [.3, .8] }, hand: { L: 'open' }, blend: .25 }).look(tEmpty - .1, [-.7, .8]).turn(tEmpty - .1, -.4).face(tEmpty + .4, 'shock').grip(tEmpty, c7, 'L', () => [850, FLOOR - 262], .25)
  .pose(c7 + .15, 'stand', { blend: .2 }).face(c7 + .1, 'sad').look(c7 + .9, [.9, -.5]).turn(c7 + .9, .7).face(c7 + 1.0, 'angry').emote(c7 + 1.0, '!', .9).pose(c7 + 1.35, 'point', { hands: { R: [.92, -.35] }, blend: .14 });
const cm7 = camera([[c6, { x: 700, y: 480, z: 1.45 }], [w(6, 'ban'), { x: 960, y: 520, z: 1.03 }, 'inout'], [tEmpty - .2, { x: 960, y: 520, z: 1.03 }], [tEmpty + .4, { x: 900, y: 610, z: 1.55 }, 'inout'], [c7, { x: 900, y: 610, z: 1.62 }]]);
shot(c6, c7, (ctx, l, t) => { ctx.save(); cm7.apply(ctx, t); kitchen8(ctx, t); bx7.draw(ctx, t); table7(ctx, t); const q7 = clamp((t - tEmpty + .12) / .25); if (q7 > 0) { ctx.lineCap = 'round'; ctx.lineWidth = 21; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(lerp(935, 928, q7), FLOOR - 243); ctx.quadraticCurveTo(888, FLOOR - 212, lerp(900, 852, q7), FLOOR - 250); ctx.stroke(); circle(ctx, lerp(900, 850, q7), FLOOR - 254, 17); ctx.fillStyle = INK; ctx.fill(); } ctx.restore(); }, { meta: { stake: true, change: true } });
// 8. the title; the Stamp Man passes behind the window with the cup
function pass8(ctx, t) { ctx.save(); ctx.beginPath(); ctx.rect(1262, 132, 396, 336); ctx.clip(); ctx.fillStyle = '#9fd3b0'; ctx.fillRect(1262, 380, 396, 90); const px = lerp(1140, 1760, clamp((t - c7 - .3) / (c8 - c7 - .3))), cp = [px - 118, 330 + Math.sin(t * 6) * 7]; stampMan(ctx, t, { x: px, y: 640, s: 500, hat: 'comb', fl: 1, hop: 2.4, cup: false, reach: [cp[0] + 22, cp[1] + 14], reachSide: -1 }); cup(ctx, cp[0], cp[1], 36); ctx.restore(); line(ctx, 1460, 132, 1460, 468, 9, '#c9c0b2'); }
function bigTitle(ctx, t) { ctx.save(); ctx.setTransform(ctx.canvas.width / 1920, 0, 0, ctx.canvas.height / 1080, 0, 0); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  [['8 EVERYDAY', 118, 200, .1], ['THINGS THAT', 118, 325, .22], ['WERE ONCE', 118, 450, .34]].forEach(([s, f, y, d]) => { const k = easeOut(clamp((t - c7 - d) / .22)); if (k <= 0) return; ctx.globalAlpha = k; ctx.font = `700 ${f}px Poppins`; ctx.lineWidth = 22; ctx.strokeStyle = '#F4E6CC'; const x = 90 - (1 - k) * 80; ctx.strokeText(s, x, y); ctx.fillStyle = INK; ctx.fillText(s, x, y); }); ctx.globalAlpha = 1;
  const u = (t - c7 - .72) / .16; if (u > 0) { const q = 1 + .7 * (1 - easeOut(clamp(u))); ctx.translate(400, 560); ctx.rotate(-.04); ctx.scale(q, q); ctx.fillStyle = '#B3141B'; ctx.fillRect(-322, -84, 644, 168); ctx.lineWidth = 7; ctx.strokeStyle = '#F4E6CC'; ctx.strokeRect(-308, -70, 616, 140); ctx.font = '700 142px Poppins'; ctx.textAlign = 'center'; ctx.fillStyle = '#F4E6CC'; ctx.fillText('ILLEGAL', 0, 50); }
  if (window.__BOX) __BOX.push({ type: 'label', name: 'title', x0: 70, x1: 800, y0: 95, y1: 660, k: 1 }); ctx.restore(); }
const bx8 = bix({ x: 1140, s: 460, flip: 1, autoTurn: false, turn: .2, shadow: false }); bx8.pose(0, 'stand').face(0, 'sad').look(c7 + .7, [.8, -.8]).turn(c7 + .7, .7).face(c7 + .8, 'angry').pose(c7 + 1.2, 'point', { hands: { R: [.8, -.6] }, blend: .14 }).face(c7 + 1.3, 'determined');
const cm8 = camera([[c7, { x: 1130, y: 520, z: 1.2 }], [c8, { x: 1140, y: 505, z: 1.25 }]]).hit(c7 + .8, 14);
shot(c7, c8, (ctx, l, t) => { ctx.save(); cm8.apply(ctx, t); setTodayKitchen(ctx, t); shirtless(ctx, t); pass8(ctx, t); bx8.draw(ctx, t); ctx.restore(); bigTitle(ctx, t); }, { meta: { change: true } });
function shirtless(ctx, t) { pinballMachine(ctx, t, 1790, FLOOR, .95, 5); }

// 9. he runs after him, back through the centuries; then the stamp turns: four sides, still caked in dry ink
function ages(ctx, t, x0) { ctx.fillStyle = grad(ctx, 0, 0, 0, 900, [[0, '#f0c98a'], [1, '#f7e6c4']]); ctx.fillRect(-500, -500, 3000, 1600); circle(ctx, 1380, 330, 150); ctx.fillStyle = '#fff3d6'; ctx.fill();
  const L = 3000, far = (x, d) => ((x + x0 * d) % L + L) % L - 550; ctx.fillStyle = '#c9966a';
  for (const [x, k] of [[0, 0], [430, 1], [900, 2], [1300, 0], [1750, 1], [2250, 3], [2650, 2]]) { const q = far(x, .35); if (k === 0) { ctx.fillRect(q, 420, 40, 480); path(ctx, [[q - 8, 420], [q + 20, 330], [q + 48, 420]], true); ctx.fill(); ellipse(ctx, q + 190, 640, 130, 120); ctx.fill(); ctx.fillRect(q + 60, 640, 260, 280); } if (k === 1) { path(ctx, [[q, 900], [q, 560], [q + 130, 420], [q + 260, 560], [q + 260, 900]], true); ctx.fill(); } if (k === 2) { ctx.fillRect(q, 260, 130, 640); ctx.fillRect(q + 150, 400, 110, 500); ctx.fillRect(q + 40, 190, 40, 80); } if (k === 3) { ctx.fillRect(q, 600, 330, 300); ctx.fillRect(q + 40, 380, 50, 230); ctx.fillRect(q + 160, 330, 50, 280); } }
  ctx.fillStyle = '#9a6a48'; ctx.fillRect(-500, 900, 3000, 500); line(ctx, -500, 900, 2500, 900, 8); for (let i = 0; i < 26; i++) { const q = far(i * 118, 1); ellipse(ctx, q, 940 + (i * 53) % 130, 40, 10); ctx.fillStyle = 'rgba(60,30,14,.3)'; ctx.fill(); } }
const bx9 = bix({ x: 0, y: 905, s: 430, flip: 1 }); bx9.pose(0, 'run').face(0, 'determined').move(c8 - 1, c8 + 6, 6300, null, 'linear');
shot(c8, tCube, (ctx, l, t) => { const bx = bx9.x(t); ctx.save(); const z = lerp(1.04, 1.16, clamp(l / 2.4)); ctx.translate(960, 560); ctx.scale(z, z); ctx.translate(-960, -560); ages(ctx, t, -bx); const lead = 720 - 90 * clamp(l / 2.4);
  ctx.save(); ctx.translate(520 - bx, 0); bx9.draw(ctx, t); ctx.restore(); const cq = [520 + lead - 178, 640 + Math.sin(t * 14) * 9]; stampMan(ctx, t, { x: 520 + lead, y: 910, s: 500, reach: [cq[0] + 24, cq[1] + 14], reachSide: -1, hat: ['felt', 'coif', 'tricorn', 'fedora'][Math.floor(l / .62) % 4], fl: 1, hop: 3.4, lean: .07 }); cup(ctx, cq[0], cq[1], 36); steam(ctx, t, cq[0] - 16, cq[1] - 34, .8);
  ctx.restore(); }, { tr: 'cut', meta: { stake: true, change: true } });
function cubeSide(ctx, x, wd, h, k, drip) { if (wd < 4) return; const R = rng(50 + k); ctx.save(); ctx.translate(x, 0); ctx.beginPath(); ctx.rect(0, -h / 2, wd, h); ctx.clip(); ctx.fillStyle = '#b87a45'; ctx.fillRect(0, -h / 2, wd, h); const sx = wd / h; ctx.scale(sx, 1); for (let i = 0; i < 7; i++) line(ctx, 0, -h / 2 + 30 + i * h / 7, h, -h / 2 + 22 + i * h / 7, 5, 'rgba(90,50,20,.35)');
  ctx.fillStyle = k === 3 ? '#d3202a' : '#7d1218'; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, r = h * (.36 + R() * .07); ctx[i ? 'lineTo' : 'moveTo'](h / 2 + Math.cos(a) * r, Math.sin(a) * r * .92); } ctx.closePath(); ctx.fill(); for (let i = 0; i < 12; i++) line(ctx, h * (.2 + R() * .5), (R() - .5) * h * .6, h * (.3 + R() * .5), (R() - .5) * h * .6, 5, k === 3 ? '#b3141b' : '#5d0c12');
  ctx.restore(); ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeRect(x, -h / 2, wd, h); ctx.restore(); }
const cm9 = camera([[tCube, { x: 960, y: 560, z: 1 }], [c8 + 6, { x: 960, y: 580, z: 1.16 }]]), tSettle = w(8, 'one') - .1;
function cubeShot(ctx, t, drip) { ctx.save(); cm9.apply(ctx, t); ctx.fillStyle = '#54495f'; ctx.fillRect(-600, -600, 3200, 2400); for (let x = -600; x < 2600; x += 26) line(ctx, x, -600, x + 40, 1800, 3, 'rgba(255,255,255,.03)'); glow(ctx, 960, 480, 900, '255,220,190', .25);
  const h = 480, turns = 3 * (Math.PI / 2), a = t < tSettle ? turns * EASES.inout(clamp((t - tCube) / (tSettle - tCube))) : turns, side = Math.floor(a / (Math.PI / 2) + 1e-6), u = a - side * Math.PI / 2; ctx.save(); ctx.translate(960, 560);
  rrect(ctx, -70, -h / 2 - 250, 140, 240, 50); fillStroke(ctx, SMC.wood, 12); ellipse(ctx, 0, -h / 2 - 250, 130, 84); fillStroke(ctx, SMC.wood, 12);
  const w1 = h * Math.cos(u), w2 = h * Math.sin(u), x0 = -(w1 + w2) / 2; cubeSide(ctx, x0, w1, h, side % 4); cubeSide(ctx, x0 + w1, w2, h, (side + 1) % 4);
  // the last side is still wet
  if (t > tSettle - .1) for (const [x, d, v, m, y0] of [[-118, .05, 190, 30, 120], [-34, .4, 250, 42, 150], [62, .2, 165, 34, 145], [132, .75, 120, 24, 95]]) { const L = Math.max(0, t - tSettle - d) * v; if (L <= 0) continue; ctx.fillStyle = '#d3202a'; ctx.beginPath(); ctx.moveTo(x - m * 1.3, y0 - 26); ctx.quadraticCurveTo(x - m * .42, y0 + 10, x - m * .36, y0 + L); ctx.arc(x, y0 + L, m * .55, Math.PI * .95, Math.PI * .05, true); ctx.quadraticCurveTo(x + m * .42, y0 + 10, x + m * 1.3, y0 - 26); ctx.closePath(); ctx.fill(); ellipse(ctx, x - m * .15, y0 + L, m * .12, m * .24); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill(); }
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * (h / 2 + 34), 40); for (const [q, c] of [[130, INK], [104, SMC.coat]]) { line(ctx, d * 60, 60, d * 1300, 700, q, c); } circle(ctx, 0, 0, 86); fillStroke(ctx, '#fff', 12); line(ctx, -d * 40, -20, -d * 84, -44, 52, INK); line(ctx, -d * 40, -20, -d * 84, -44, 30, '#fff'); ctx.restore(); }
  ctx.restore(); ctx.restore(); }
shot(tCube, PART_END, (ctx, l, t) => cubeShot(ctx, t), { meta: { change: true } });
