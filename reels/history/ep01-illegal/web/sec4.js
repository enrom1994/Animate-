// Section 8: back to the coffee (lines 74-83). Section 9: the answer (lines 84-92) and the end card.

// ---------- props ----------
// two generic men in dark clothes, heads together over their cups at a back table, whispering
const plot2 = [0, 1].map(i => person({ x: [1050, 1330][i], s: 360, flip: i ? -1 : 1, turn: .6, cols: [['#3e4a3a', '#3e4a3a'], ['#4a3448', '#4a3448']][i], hat: ['cap', 'hair'][i], hatCol: ['#5a2a24', '#241812'][i], prop(ctx, h) { cup(ctx, h.R[0] + 6, h.R[1] - 8, 16); } }));
plot2.forEach((p, i) => p.pose(0, 'stand', { hands: { R: [.5, .25], L: [.35, .6] }, lean: .16 }).face(0, i ? 'scared' : 'determined').say(cut(75) + (i ? 1.8 : .1), cut(75) + (i ? 4.2 : 1.7))
  .face(cut(75) + 2, i ? 'determined' : 'scared').look(cut(75) + 2.4, [-.9, 0]).look(cut(75) + 3.2, [.7, 0]));
function plotters(ctx, t) {
  plot2.forEach(p => p.draw(ctx, t));
  rrect(ctx, 1090, FLOOR - 128, 200, 22, 6); fillStroke(ctx, '#8a5a2a', 6); line(ctx, 1190, FLOOR - 106, 1190, FLOOR, 14, '#5a3a22'); 
  // a candle standing on the table between them
  glow(ctx, 1190, FLOOR - 195, 260, '255,190,100', .5 + .05 * Math.sin(t * 9)); rrect(ctx, 1179, FLOOR - 178, 22, 50, 4); fillStroke(ctx, '#f3e8cc', 5);
  ctx.save(); ctx.translate(1190, FLOOR - 184); ctx.scale(1 + .08 * Math.sin(t * 13), 1 + .12 * Math.sin(t * 11)); path(ctx, [[-9, 0], [0, -30], [9, 0]], true); fillStroke(ctx, '#ffb83a', 4); ctx.restore();
}
// a door that swings shut and open (k 0 = open, 1 = shut), in a pointed arch
function archDoor(ctx, t, x, k) {
  ctx.fillStyle = '#d8c8a0'; ctx.fillRect(x - 360, 80, 720, FLOOR - 80); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x - 360, 80, 720, FLOOR - 80);
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#2f6f8f' : '#e8b04a'; ctx.fillRect(x - 360 + i * 60, 120, 60, 26); }
  archPath(ctx, x, FLOOR, 360, 560); ctx.fillStyle = '#ffd59a'; ctx.fill(); glow(ctx, x, FLOOR - 250, 300, '255,200,120', .4 * (1 - k));
  ctx.save(); archPath(ctx, x, FLOOR, 360, 560); ctx.clip();
  const w = 180 * k; ctx.fillStyle = '#5a3420';
  ctx.fillRect(x - 180, FLOOR - 560, w, 560); ctx.fillRect(x + 180 - w, FLOOR - 560, w, 560);
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x - 180, FLOOR - 560, w, 560); ctx.strokeRect(x + 180 - w, FLOOR - 560, w, 560);
  ctx.restore();
  archPath(ctx, x, FLOOR, 360, 560); ctx.lineWidth = 12; ctx.strokeStyle = '#5a3a22'; ctx.stroke();
  ctx.fillStyle = '#c8b48a'; ctx.fillRect(-400, FLOOR, 2800, 400);
}
// a busy London coffee house: long tables, people (generic) and speech bubbles
const londoners = [0, 1, 2, 3, 4].map(i => person({ x: 300 + i * 320, y: FLOOR - 75, s: 430, prop(ctx, h) { if (i % 2 === 0) cup(ctx, h.R[0] + 6, h.R[1] - 8, 20); }, flip: i % 2 ? -1 : 1, cols: [['#5a4a6a', '#6a3a2a', '#3a5a4a', '#7a6a4a', '#4a4a6a'][i], ['#5a4a6a', '#6a3a2a', '#3a5a4a', '#7a6a4a', '#4a4a6a'][i]], hat: ['cap', 'hair', 'bun', 'hair', 'cap'][i], hatCol: '#2a2a2a' }));
londoners.forEach((p, i) => p.pose(0, 'sitChair', { hands: { R: i % 2 ? [.5, .42] : [.6, -.15], L: [-.45, .42] } }).face(0, ['laugh', 'happy', 'grin', 'shout', 'smirk'][i]).say(cut(78) + i * .3, cut(81)));
function bubble(ctx, x, y, str, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, -70, -50, 140, 80, 30); fillStroke(ctx, '#fffdf2', 5); path(ctx, [[-20, 28], [0, 28], [-30, 60]], true); fillStroke(ctx, '#fffdf2', 5);
  text(ctx, str, 0, 6, 40, INK, INK, 0); ctx.restore();
}
function londonRoom(ctx, t, bubbles = 0) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR, [[0, '#5a4030'], [1, '#7a5a40']]); ctx.fillRect(-400, -400, 2800, FLOOR + 400);
  for (let x = -400; x < 2400; x += 260) { rrect(ctx, x + 40, 160, 180, 260, 8); fillStroke(ctx, '#c8d8e0', 8); line(ctx, x + 130, 160, x + 130, 420, 6); }
  for (const x of [380, 1260]) lantern(ctx, x, 120, t, x);
  londoners.forEach(p => p.draw(ctx, t));
  // a long table with a plank front, its top at chest height
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#573320'; ctx.fillRect(-400, FLOOR - 130, 2800, 130); ctx.strokeRect(-400, FLOOR - 130, 2800, 130);
  for (let x = -400; x < 2400; x += 140) line(ctx, x, FLOOR - 126, x, FLOOR, 4, 'rgba(20,10,5,.5)');
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-400, FLOOR - 156, 2800, 30); ctx.strokeRect(-400, FLOOR - 156, 2800, 30);
  for (const x of [150, 540, 1180, 1750]) cup(ctx, x, FLOOR - 170, 20);
  ctx.fillStyle = '#3a2618'; ctx.fillRect(-400, FLOOR, 2800, 400);
  if (bubbles) ['!', '?!', '...', '!!', '?'].forEach((s, i) => { const u = ((t * .35 + i * .21) % 1); bubble(ctx, 300 + i * 320 + Math.sin(t + i) * 20, FLOOR - 470 - u * 260, s, clamp(u * 4) * clamp((1 - u) * 4)); });
}
// beans and a border line
function bean(ctx, x, y, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ellipse(ctx, 0, 0, 22, 15); fillStroke(ctx, '#5a3420', 4); line(ctx, -14, 0, 14, 0, 3, '#2a1a10'); ctx.restore(); }
function chest(ctx, x, y, open = 0) {
  rrect(ctx, x - 160, y - 130, 320, 130, 10); fillStroke(ctx, '#7a4a24', 7);
  ctx.save(); ctx.translate(x - 160, y - 130); ctx.rotate(-1.1 * open); rrect(ctx, 0, -60, 320, 60, 18); fillStroke(ctx, '#8a5a2a', 7); ctx.restore();
  line(ctx, x - 160, y - 70, x + 160, y - 70, 8, '#c8a040');
}
// a ban card on the board: label, and its BANNED stamp (on, or falling off with progress f)
const BANS = [['MARGARINE', 330, 230], ['SLICED BREAD', 960, 180], ['PINBALL', 1590, 230], ['VIDEO GAMES', 1640, 560], ['COTTON', 1300, 900], ['FOOTBALL', 620, 900], ['CHRISTMAS', 280, 560], ['COFFEE', 960, 560]];
function banCard(ctx, t, x, y, label, f = 0, shake = 0, tick = 0) {
  const sx = shake ? Math.sin(t * 60 + x) * 4 * shake : 0;
  ctx.save(); ctx.translate(x + sx, y); rrect(ctx, -170, -95, 340, 190, 14); fillStroke(ctx, '#fffdf2', 6); text(ctx, label, 0, -30, 40, INK, INK, 0); ctx.restore();
  if (tick > 0) { ctx.save(); ctx.translate(x, y + 45); ctx.scale(tick, tick); circle(ctx, 0, 0, 34); fillStroke(ctx, '#2f9a4a', 5); line(ctx, -14, 0, -2, 14, 8, '#fff'); line(ctx, -2, 14, 18, -14, 8, '#fff'); ctx.restore(); }
  if (f >= 1.2) return;
  ctx.save(); ctx.translate(x + sx, y + 45 + 900 * f * f); ctx.rotate(-.08 + f * 2.2); ctx.globalAlpha = clamp(1.2 - f);
  ctx.font = '800 44px Poppins'; const w = ctx.measureText('BANNED').width + 30;
  rrect(ctx, -w / 2, -31, w, 62, 8); ctx.lineWidth = 6; ctx.strokeStyle = '#e8413a'; ctx.stroke();
  text(ctx, 'BANNED', 0, 3, 44, '#e8413a', INK, 0);
  if (shake > .5) { line(ctx, -60, -40, -20, 0, 4, '#7a1f1f'); line(ctx, -20, 0, -40, 30, 4, '#7a1f1f'); }
  ctx.restore();
}
function banBoard(ctx, t, o = {}) {
  corkBoard(ctx);
  BANS.forEach(([l, x, y], i) => banCard(ctx, t, x, y, l, o.fall ? o.fall(i, t) : 0, o.shake || 0, o.tick ? o.tick(i, t) : 0));
}

// ================= 8. Back to the coffee (lines 74-83) =================
// 79. the cup on the table, steam rising
const c79 = camera([[cut(74), { x: CUPX, y: FLOOR - 160, z: 2.6 }], [cut(75), { x: CUPX + 20, y: FLOOR - 170, z: 2.9 }, 'inout']]);
shot(cut(74), cut(75), (ctx, lt, t) => { c79.apply(ctx, t); setCoffeeHouse(ctx, t, {}); coffeeTable(ctx, t, CUPX + 40, true); steam(ctx, t, CUPX, FLOOR - 220, .8, 2); },
  { tr: 'whip', dir: 'left', meta: { change: true } });
cue(cut(74) + .2, 'swish', .3);
// 80. whispering figures at a back table; a torch passes outside
// the sultan stands in the shadows and watches them; they notice him
const sultanB = sultan({ x: 640, s: 420, flip: 1, name: 'sultanB' });
sultanB.pose(0, 'armsCrossed').face(0, 'determined', { set: { eye: .8 } }).look(0, [.9, .1]).pose(cut(75) + 2.3, 'handsHips', { blend: .3 }).face(cut(75) + 2.3, 'angry').emote(cut(75) + 2.4, '!', 1);
const c80 = camera([[cut(75), { x: 960, y: FLOOR - 270, z: 1.42 }], [cut(76), { x: 980, y: FLOOR - 270, z: 1.54 }]]);
shot(cut(75), cut(76), (ctx, lt, t) => { c80.apply(ctx, t); setCoffeeHouse(ctx, t, { torch: 1300 + (t - cut(75)) * 90 }); plotters(ctx, t); sultanB.draw(ctx, t); }, { meta: { change: true } });
// 81. Bix sips and looks around nervously
const bixE = bix({ x: BIXX, flip: 1, autoTurn: false, turn: .55, prop(ctx, h) { if (window.__cupE) { const t = window.__tE; cupToLips(ctx, h, t < cut(77) ? 1 - ease(clamp((t - L0(76) - .3) / .4)) : ease(clamp((t - tDrain - .1) / .4)) * (1 - ease(clamp((t - tDown) / .25)))); } } });
const tDrain = L0(92) + .1, tDown = L1(92) + .35, tEnd = L1(92) + .55, tAsk = L0(93), tTell = L0(93) + 2.2, tSub = L0(94) + .3;
bixE.pose(0, 'sit', { hands: { R: [.3, -.5] } }).face(0, 'calm', { set: { eye: .35 } })
  .look(L0(76) + .4, [-.9, 0]).face(L0(76) + .4, 'scared').emote(L0(76) + .5, 'sweat', 1.5).look(L0(76) + 1.2, [.9, 0])
  .pose(cut(91), 'sit', { hands: { R: [.6, .05] } }).face(cut(91), 'calm').look(cut(91), [0, 0])
  .pose(tDrain, 'sit', { hands: { R: [.3, -.5] }, blend: .35 }).face(tDrain, 'calm', { set: { eye: .3 } })
  .pose(tDown, 'sit', { hands: { R: [.75, .55] }, blend: .35 }).face(tDown, 'happy').emote(tDown + .2, 'love', .9);
const cupInHandE = t => t < tDown + .2;
function cafeEnd(ctx, t, o = {}) {
  setCoffeeHouse(ctx, t, o); cushion(ctx, BIXX); coffeeTable(ctx, t, CUPX + 40, !cupInHandE(t));
  window.__cupE = cupInHandE(t); window.__tE = t; bixE.draw(ctx, t); window.__cupE = false;
}
const c81 = camera([[cut(76), { x: BIXX + 60, y: FLOOR - 280, z: 2.1 }], [cut(77), { x: BIXX + 70, y: FLOOR - 280, z: 2.3 }]]);
shot(cut(76), cut(77), (ctx, lt, t) => { c81.apply(ctx, t); cafeEnd(ctx, t); }, { meta: { change: true } });
cue(L0(76) + .4, 'tick', .4);
// 82. Mecca: the doors shut and open again and again, 1512 to 1524
const tMecca2 = L0(77) + 4.3;
const doorK = t => { const u = (t - L0(77) - .6) / .8; return u < 0 ? 0 : (Math.floor(u) % 2 ? 1 - clamp((u % 1) * 3) : clamp((u % 1) * 3)); };
const c82 = camera([[cut(77), { x: 960, y: 520, z: 1.0 }], [tMecca2, { x: 960, y: 540, z: 1.12 }]]);
shot(cut(77), tMecca2, (ctx, lt, t) => { c82.apply(ctx, t); vigSky(ctx, '#e8a860', '#f6dcb0'); archDoor(ctx, t, 960, doorK(t)); pinTag(ctx, 230, 110, 'MECCA', 60); },
  { tr: 'whip', dir: 'right', meta: { kind: 'establish', change: true } });
const c82b = camera([[tMecca2, { x: 960, y: 600, z: 1.35 }], [cut(78), { x: 960, y: 620, z: 1.5 }]]);
shot(tMecca2, cut(78), (ctx, lt, t) => {
  c82b.apply(ctx, t); vigSky(ctx, '#e8a860', '#f6dcb0'); archDoor(ctx, t, 960, doorK(t));
  calendar(ctx, 1380, 520, 'YEAR', Math.round(lerp(1512, 1524, clamp((t - tMecca2) / 4))), '', 0);
}, { meta: { change: true } });
for (let i = 0; i < 11; i++) cue(L0(77) + .6 + i * .8, 'thud', i < 2 ? .35 : i < 4 ? .2 : .1);
// 83. a London coffee house, loud and busy
const c83 = camera([[cut(78), { x: 820, y: 600, z: 1.2 }], [cut(79), { x: 1080, y: 600, z: 1.35 }]]);
shot(cut(78), cut(79), (ctx, lt, t) => { c83.apply(ctx, t); londonRoom(ctx, t); pinTag(ctx, 240, 110, 'LONDON', 60); }, { tr: 'whip', dir: 'left', meta: { kind: 'establish', change: true } });
cue(cut(78) + .3, 'cheer', .3);
// 84. the king slaps his decree on the coffee-house door, then rants at it
const tDecree = L0(79) + .6, tGossip = L0(79) + 2.6;
const c84 = camera([[cut(79), { x: 960, y: 500, z: 1.1 }], [tGossip, { x: 960, y: 480, z: 1.25 }]]).hit(tDecree, 14);
const kingL = king({ x: 1270, s: 400, flip: -1, robe: '#a8283a', cols: ['#d8b04a', '#d8b04a'], beard: null, turn: .5 });
// he carries the paper in and slaps it on the door
const slapH = t => { const u = easeIn(clamp((t - tDecree + .22) / .22)); return [lerp(1165, 1100, u), lerp(665, 580, u)]; };
kingL.pose(0, 'stand').face(0, 'angry').grip(0, tDecree + .35, 'R', slapH, .01).pose(tDecree + .5, 'point', { hands: { L: [-.6, .5], R: [.8, .05] } }).say(L0(79), tGossip).face(tDecree + .4, 'shout');
// the decree: a coffee cup, crossed out
function coffeeLaw(ctx, x, y, w, rot, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); const h = w * 1.25; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w, h); rrect(ctx, -w / 2, -h / 2, w, h, 10); fillStroke(ctx, '#f3ead2', 6);
  text(ctx, 'BY THE KING', 0, -h / 2 + w * .19, w * .115, '#7a1f1f', INK, 0); cup(ctx, 0, w * .1, w * .2); const q = w * .3; line(ctx, -q, w * .08 - q, q, w * .08 + q, w * .07, '#d6342c'); line(ctx, q, w * .08 - q, -q, w * .08 + q, w * .07, '#d6342c');
  line(ctx, -w * .34, h / 2 - w * .12, w * .34, h / 2 - w * .12, 6, '#8a7a5a'); ctx.restore();
}
// a hanging sign: the coffee house's cup
function cupSign(ctx, t, x, y) { line(ctx, x - 90, y - 90, x + 95, y - 90, 12, '#2a2a30'); ctx.save(); ctx.translate(x, y - 84); ctx.rotate(.04 * Math.sin(t * 2.2)); for (const d of [-50, 50]) line(ctx, d, 0, d, 34, 5, '#2a2a30'); rrect(ctx, -82, 32, 164, 140, 12); fillStroke(ctx, '#c8963a', 7); cup(ctx, 0, 110, 40); ctx.restore(); }
function londonDoor(ctx, t, open = 0) {
  ctx.fillStyle = '#4a3a30'; ctx.fillRect(-400, -400, 2800, 1900);
  for (let y = -400; y < 1100; y += 80) for (let x = -400 + (y / 80 % 2) * 70; x < 2400; x += 140) { rrect(ctx, x + 3, y + 3, 134, 74, 6); fillStroke(ctx, '#7a4a3a', 4); }
  ctx.fillStyle = '#ffd59a'; ctx.fillRect(760, 160, 400, 740); glow(ctx, 960, 500, 400, '255,200,120', .35);
  ctx.save(); ctx.translate(760, 0); ctx.scale(1 - .8 * open, 1); rrect(ctx, 0, 160, 400, 740, 6); fillStroke(ctx, '#2f5a42', 8); for (const [px, py, pw, ph] of [[40, 200, 145, 300], [215, 200, 145, 300], [40, 560, 145, 290], [215, 560, 145, 290]]) { rrect(ctx, px, py, pw, ph, 6); ctx.lineWidth = 5; ctx.strokeStyle = '#1f3a2c'; ctx.stroke(); } circle(ctx, 362, 535, 15); fillStroke(ctx, '#e0b040', 5); ctx.restore();
  cupSign(ctx, t, 590, 330);
  ctx.fillStyle = '#3a3030'; ctx.fillRect(-400, 900, 2800, 400);
}
shot(cut(79), tGossip, (ctx, lt, t) => {
  c84.apply(ctx, t); londonDoor(ctx, t, 0);
  { const [hx, hy] = slapH(t); coffeeLaw(ctx, hx - 140, hy - 110, 300, .03 + .1 * (1 - easeIn(clamp((t - tDecree + .22) / .22)))); } kingL.draw(ctx, t);
}, { meta: { change: true } });
cue(tDecree, 'thud', .7);
// 85. inside: gossip bubbles drift up
const c85 = camera([[tGossip, { x: 960, y: 580, z: 1.25 }], [cut(80), { x: 900, y: 580, z: 1.38 }]]);
shot(tGossip, cut(80), (ctx, lt, t) => { c85.apply(ctx, t); londonRoom(ctx, t, 1); }, { meta: { change: true } });
// 86. the crowd ignores the decree; the door stays open
const walkers = [0, 1, 2].map(i => person({ x: 2200 + i * 260, s: 320, flip: -1, cols: [['#6a3a2a', '#3a5a4a', '#5a4a6a'][i], ['#6a3a2a', '#3a5a4a', '#5a4a6a'][i]], hat: ['cap', 'hair', 'bun'][i], hatCol: '#2a2a2a' }));
walkers.forEach((p, i) => p.pose(0, 'walk').move(cut(80), cut(81) - .2, 900 + i * 120, null, 'linear').face(0, 'happy'));
const c86 = camera([[cut(80), { x: 1100, y: 520, z: 1.0 }], [cut(102), { x: 980, y: 520, z: 1.06 }]]);
shot(cut(80), cut(102), (ctx, lt, t) => {
  c86.apply(ctx, t); londonDoor(ctx, t, 1); coffeeLaw(ctx, 1300, 360, 220, .05);
  walkers.forEach(p => p.draw(ctx, t));
  if (t > L0(80) + .8) tag(ctx, 960, 110, 'STILL OPEN', 40, '#c8f0c8');
}, { meta: { change: true } });
// 86b. FEAR fills the last slot
const tFear = L0(102) + 1.0, guide4 = boardGuide(cut(102), tFear);
const c102 = camera([[cut(102), { x: 960, y: 540, z: 1.0 }], [cut(81), { x: 1060, y: 520, z: 1.1 }]]);
shot(cut(102), cut(81), (ctx, lt, t) => { c102.apply(ctx, t); reasonBoard(ctx, t, 3, tFear); guide4.draw(ctx, t); }, { tr: 'whip', dir: 'left', meta: { change: true } });
cue(tFear + .3, 'thud', .7);
// 87. Europe: Bix on a street lifts his cup; a crowd of finger-pointing silhouettes says no, the cup gets a red cross
const T87 = L0(81);
const bix87 = bix({ x: 760, flip: 1, autoTurn: false, turn: .4, prop(ctx, h) { const t = window.__t87 || 0; cup(ctx, h.R[0] + 10, h.R[1] - 6, 22); window.__cup87 = new DOMMatrix(ctx.getTransform()).transformPoint({ x: h.R[0] + 10, y: h.R[1] - 30 }); if (t < T87 + 2.6) steam(ctx, t, h.R[0] + 10, h.R[1] - 60, .6, 2); } });
bix87.pose(0, 'stand', { hands: { R: [.5, .15] } }).face(0, 'happy')
  .pose(T87 + .9, 'stand', { hands: { R: [.42, -.3] } })
  .face(T87 + 1.8, 'shock').emote(T87 + 1.9, '?').look(T87 + 1.8, [.9, 0])
  .pose(T87 + 2.7, 'stand', { hands: { R: [.6, .2] } }).face(T87 + 2.7, 'sad');
const crowd87 = [1200, 1400, 1600, 1800].map((x, k) => { const p = person({ x: x + 700, s: 300 + (k % 2) * 30, flip: -1, cols: ['#3b3b46', '#3b3b46'], hat: k % 2 ? 'cap' : 'hair', hatCol: '#2a2a30' });
  p.pose(0, 'run').move(cut(81) + .2 + k * .12, T87 + 1.3 + k * .12, x, null, 'out').face(0, 'angry').pose(T87 + 1.35 + k * .12, k ? (k % 2 ? 'armsCrossed' : 'handsHips') : 'point').say(T87 + 1.5 + k * .1, T87 + 2.6); return p; });
const c87 = camera([[cut(81), { x: 900, y: 600, z: 1.15 }], [T87 + 2.6, { x: 1100, y: 590, z: 1.2 }], [cut(82), { x: 1000, y: 590, z: 1.35 }]]).hit(T87 + 2.6, 12);
shot(cut(81), cut(82), (ctx, lt, t) => {
  c87.apply(ctx, t); setMedievalStreet(ctx, t); pinTag(ctx, 240, 110, 'EUROPE', 60);
  window.__t87 = t; bix87.draw(ctx, t); crowd87.forEach(p => p.draw(ctx, t));
  if (t > T87 + 2.6) { const k = backOut(clamp((t - T87 - 2.6) / .3)); const p = window.__cup87 ? new DOMMatrix(ctx.getTransform()).inverse().transformPoint(window.__cup87) : { x: 900, y: FLOOR - 330 }; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k * .6, k * .6); line(ctx, -70, -70, 70, 70, 22, '#e8413a'); line(ctx, 70, -70, -70, 70, 22, '#e8413a'); ctx.restore(); }
}, { tr: 'whip', dir: 'right', meta: { change: true } });
cue(T87 + 1.5, 'crowd', .35); cue(T87 + 2.6, 'fail', .4);
// 87b. same street: the pope's decree lands, the cross on the cup turns into a tick, and he drinks to it
bix87.pose(L0(82) + 3.3, 'stand', { hands: { R: [.5, -.2] } }).face(L0(82) + 3.3, 'happy').look(L0(82) + .9, [.8, -.4]).look(L0(82) + 3.3, [0, 0]);
crowd87.forEach((p, k) => p.face(L0(82) + 1.4 + k * .1, 'shock').pose(L0(82) + 1.4 + k * .1, 'stand'));
const c87b = camera([[cut(82), { x: 1000, y: 590, z: 1.35 }], [cut(83), { x: 960, y: 560, z: 1.15 }]]).hit(L0(82) + 1.2, 12);
shot(cut(82), cut(83), (ctx, lt, t) => {
  c87b.apply(ctx, t); setMedievalStreet(ctx, t); window.__t87 = t; crowd87.forEach(p => p.draw(ctx, t)); bix87.draw(ctx, t);
  lawPage(ctx, t, L0(82) + 1.2, 1060, 330, 'DECREE', '1600', 260, -.05);
  const p = new DOMMatrix(ctx.getTransform()).inverse().transformPoint(window.__cup87), tk = clamp((t - L0(82) - 3.2) / .3);
  ctx.save(); ctx.translate(p.x, p.y);
  if (tk < 1) { ctx.save(); ctx.scale(.6 * (1 - tk), .6 * (1 - tk)); line(ctx, -70, -70, 70, 70, 22, '#e8413a'); line(ctx, 70, -70, -70, 70, 22, '#e8413a'); ctx.restore(); }
  if (tk > 0) { ctx.translate(0, -70 * tk); const k = .5 * backOut(tk); ctx.scale(k, k); circle(ctx, 0, 0, 90); fillStroke(ctx, '#2f9a4a', 8); line(ctx, -38, 0, -6, 34, 20, '#fff'); line(ctx, -6, 34, 46, -34, 20, '#fff'); }
  ctx.restore();
}, { meta: { change: true } });
cue(L0(82) + 1.2, 'thud', .6); cue(L0(82) + 3.2, 'ding', .6);
// 88. Prussia: Bix hauls a cart of coffee to the border; the barrier drops in front of him (the ban)
const tSlap = L0(83) + 2.2, tChest = L0(83) + 3.4, tShut = cut(84) - .75, BORD = 1040;
const bix88 = bix({ x: 330, flip: 1 });
bix88.pose(0, 'walk', { hands: { L: [-.62, .5] } }).face(0, 'happy').move(cut(83) - .3, tSlap - .05, 800, null, 'linear').face(tSlap, 'shock').emote(tSlap + .05, '!', 1).pose(tSlap, 'stand', { hands: { R: [.3, .1] }, blend: .12 });
function sackB(ctx, x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.bezierCurveTo(-88, -20, -78, -84, -20, -98); ctx.lineTo(-34, -126); ctx.quadraticCurveTo(0, -112, 34, -126); ctx.lineTo(20, -98); ctx.bezierCurveTo(78, -84, 88, -20, 50, 0); ctx.closePath(); fillStroke(ctx, '#b98a56', 6); line(ctx, -22, -98, 22, -98, 9, '#6b4024'); bean(ctx, 0, -52, .5); ctx.restore(); }
function cartB(ctx, x, n = 0) {
  sackB(ctx, x - 75, FLOOR - 118); sackB(ctx, x + 62, FLOOR - 118); sackB(ctx, x - 8, FLOOR - 212, .9);
  rrect(ctx, x - 170, FLOOR - 130, 330, 50, 8); fillStroke(ctx, '#8a5a32', 7); line(ctx, x + 155, FLOOR - 106, x + 290, FLOOR - 150, 13, '#6b4024');
  const a = x / 58; circle(ctx, x - 10, FLOOR - 58, 58); fillStroke(ctx, '#a8703c', 9); for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 4; line(ctx, x - 10 - 52 * Math.cos(q), FLOOR - 58 - 52 * Math.sin(q), x - 10 + 52 * Math.cos(q), FLOOR - 58 + 52 * Math.sin(q), 6, '#5a3a22'); }
}
function setBorder(ctx, t, down) {   // rolling fields, a guard hut and a barrier; down 0..1 lowers the arm
  vigSky(ctx, '#9fd0ee', '#e6f1f2');
  for (let i = 0; i < 4; i++) puff(ctx, ((i * 640 + t * 26) % 2900) - 400, 170 + (i % 2) * 90, .9);
  ctx.fillStyle = '#a9cf88'; ctx.beginPath(); ctx.moveTo(-400, FLOOR); for (let x = -400; x <= 2400; x += 60) ctx.lineTo(x, FLOOR - 120 - 60 * Math.sin(x / 330)); ctx.lineTo(2400, FLOOR); ctx.fill();
  ctx.fillStyle = '#8ab86a'; ctx.fillRect(-400, FLOOR, 2800, 700); ctx.fillStyle = '#d8c49a'; ctx.fillRect(-400, FLOOR + 6, 2800, 90);
  rrect(ctx, BORD + 40, FLOOR - 430, 170, 430, 8); fillStroke(ctx, '#f4efe2', 7); path(ctx, [[BORD + 15, FLOOR - 430], [BORD + 125, FLOOR - 520], [BORD + 235, FLOOR - 430]], true); fillStroke(ctx, '#3a3a44', 7); rrect(ctx, BORD + 80, FLOOR - 300, 90, 300, 40); fillStroke(ctx, '#3a3a44', 6);
  ctx.save(); ctx.translate(BORD + 20, FLOOR - 190); ctx.rotate(lerp(1.25, 0, down)); for (let i = 0; i < 4; i++) { rrect(ctx, -50 - i * 50, -13, 50, 26, 3); fillStroke(ctx, i % 2 ? '#fffdf2' : '#e8413a', 5); } ctx.restore();
  rrect(ctx, BORD + 5, FLOOR - 215, 34, 215, 6); fillStroke(ctx, '#3a3a44', 6);
  pinTag(ctx, 1590, 100, 'PRUSSIA', 60); pinTag(ctx, 1590, 182, 'now mostly Germany and Poland', 30);
}
// the king walks up to his own border and orders the barrier down
const kingP1 = king({ x: 1680, s: 400, flip: -1, robe: '#2f4a7a', cols: ['#4a6aa0', '#4a6aa0'], beard: null, turn: .4, name: 'kingP1' });
kingP1.pose(0, 'walk').face(0, 'determined').move(cut(83) - .3, L0(83) + 1.3, 1420, null, 'linear').pose(tSlap - .4, 'point', { hands: { L: [-.6, .5], R: [.95, .1] }, blend: .15 }).face(tSlap - .4, 'shout').say(tSlap - .4, tSlap + .8);
const c88 = camera([[cut(83), { x: 860, y: 590, z: 1.2 }], [tSlap, { x: 930, y: 590, z: 1.3 }], [tChest, { x: 900, y: 600, z: 1.45 }]]).hit(tSlap, 18);
shot(cut(83), tChest, (ctx, lt, t) => {
  c88.apply(ctx, t); setBorder(ctx, t, easeIn(clamp((t - tSlap + .22) / .22)));
  cartB(ctx, bix88.x(t) - 330); bix88.draw(ctx, t);
  kingP1.draw(ctx, t); if (t > tSlap) stamp(ctx, t, tSlap, 'BANNED', 520, 330, '#e8413a', 80);
}, { tr: 'whip', dir: 'left', meta: { change: true } });
cue(tSlap, 'hit', .8);
// 88b. why: the king's coins stream out of his chest over the border to the coffee cart, until the chest slams shut
const COINS = Array.from({ length: 16 }, (_, i) => tChest + .05 + i * .14).filter(x => x + .8 < tShut + .3);
const HEAP = []; for (let r = 0; r < 5; r++) for (let k = 0; k < 7 - r; k++) HEAP.push([815 + r * 20 + k * 40 + 60, FLOOR + 2 - r * 30]);
const kingP = king({ x: 1830, s: 400, flip: -1, robe: '#2f4a7a', cols: ['#4a6aa0', '#4a6aa0'], beard: null, turn: .4 });
const c88b = camera([[tChest, { x: 1330, y: 560, z: 1.3 }], [tChest + 1.5, { x: 1100, y: 570, z: 1.05 }, 'inout'], [tShut, { x: 1110, y: 570, z: 1.07 }], [cut(84), { x: 1190, y: 570, z: 1.2 }]]).hit(tShut, 16);
kingP.pose(0, 'scared').face(0, 'scared').look(0, [.7, .2]).emote(tChest + .3, 'sweat', 1.6).pose(tShut - .3, 'reachUp', { blend: .15 }).pose(tShut - .08, 'push', { hands: { L: [.8, .3], R: [.86, .26] }, blend: .08 }).face(tShut - .3, 'angry');
bix88.face(tChest, 'scared').look(tChest + .2, [.9, -.2]).face(tShut, 'sad').pose(tShut, 'stand');
shot(tChest, cut(84), (ctx, lt, t) => {
  c88b.apply(ctx, t); setBorder(ctx, t, 1);
  const got = COINS.filter(x => t > x + .8).length; cartB(ctx, bix88.x(t) - 330); bix88.draw(ctx, t);
  for (let i = 0; i < got; i++) coin(ctx, HEAP[i][0], HEAP[i][1], 24, '');
  const shut = easeIn(clamp((t - tShut + .15) / .15)); chest(ctx, 1560, FLOOR, 1 - shut);
  kingP.draw(ctx, t);
  COINS.forEach((x, i) => { const u = (t - x) / .8; if (u > 0 && u < 1) coin(ctx, lerp(1560, HEAP[i][0], u), lerp(FLOOR - 170, HEAP[i][1], u) - 330 * Math.sin(u * Math.PI), 34, '', u * 7); });
}, { meta: { change: true } });
COINS.forEach((x, i) => { if (i % 2 === 0) cue(x + .8, 'tick', .3); });
cue(tShut, 'thud', .8);

// ================= 9. The answer (lines 84-92) =================
// 89. the board with every ban from the film
const c89 = camera([[cut(84), { x: 960, y: 540, z: 1.25 }], [cut(85), { x: 960, y: 540, z: 1.0 }]]);
shot(cut(84), cut(85), (ctx, lt, t) => { c89.apply(ctx, t); banBoard(ctx, t); }, { tr: 'zoom', meta: { change: true } });
// 90. MONEY, WAR, POWER, FEAR hit one by one
const tR = [0, 1, 2, 3].map(k => lerp(L0(85), L1(85), k / 4) - .15);
const c90 = camera([[cut(85), { x: 960, y: 540, z: 1.0 }], [cut(86), { x: 960, y: 540, z: 1.08 }]]);
tR.forEach(x => c90.hit(x + .3, 10));
shot(cut(85), cut(86), (ctx, lt, t) => {
  c90.apply(ctx, t); banBoard(ctx, t); ctx.fillStyle = 'rgba(30,20,10,.35)'; ctx.fillRect(-400, -400, 2800, 1900);
  REASONS.forEach(([w, c], k) => { ctx.save(); ctx.translate(330 + k * 420, 730); ctx.scale(.8, .8); reasonCard(ctx, t, tR[k], 0, 0, w, c); ctx.restore(); });
}, { meta: { change: true } });
tR.forEach(x => cue(x + .3, 'thud', .7));
// 91. three callbacks: butter makers' sales, the king's archers, a room full of talk
const tCb = [L0(86), L0(86) + 2.35, L0(86) + 4.5];
const c91a = camera([[cut(86), { x: 960, y: 540, z: 1.1 }], [tCb[1] - .2, { x: 1000, y: 540, z: 1.2 }]]);
shot(cut(86), tCb[1] - .2, (ctx, lt, t) => { c91a.apply(ctx, t); factoryBelt(ctx, t); salesArrow(ctx, t, cut(86) + .3, 1420, 520); }, { meta: { change: true } });
const c91b = camera([[tCb[1] - .2, { x: 900, y: 600, z: 1.1 }], [tCb[2] - .2, { x: 950, y: 600, z: 1.17 }]]);
shot(tCb[1] - .2, tCb[2] - .2, (ctx, lt, t) => { c91b.apply(ctx, t); setLinks(ctx, t); kingA.draw(ctx, t); range(ctx, t); }, { meta: { change: true } });
const c91c = camera([[tCb[2] - .2, { x: 960, y: 580, z: 1.25 }], [cut(87), { x: 960, y: 580, z: 1.42 }]]);
shot(tCb[2] - .2, cut(87), (ctx, lt, t) => { c91c.apply(ctx, t); londonRoom(ctx, t, 1); }, { meta: { change: true } });
// 92. "here's the twist": the stamps start to shake and crack
const c92 = camera([[cut(87), { x: 960, y: 540, z: 1.12 }], [cut(88), { x: 960, y: 540, z: 1.0 }]]);
shot(cut(87), cut(88), (ctx, lt, t) => { c92.apply(ctx, t); banBoard(ctx, t, { shake: clamp((t - L0(87) - .5) / 2) }); }, { meta: { change: true } });
cue(L0(87) + .3, 'sting', .45); cue(L0(87) + 2.4, 'crack', .5);
// 93. margarine, bread, pinball and video games come back: each BANNED falls off
const tBack = [L0(88) + 1.1, L0(88) + 3.5, L0(88) + 5.6];
function fallStamp(ctx, t, t0, x, y) { const f = clamp((t - t0) / .8) * 1.2; if (f < 1.2) { ctx.save(); ctx.translate(x, y + 900 * f * f); ctx.rotate(-.12 + f * 2.2); ctx.globalAlpha = clamp(1.2 - f); text(ctx, 'BANNED', 0, 0, 100, '#e8413a', INK, 0); ctx.restore(); } }
const c93a = camera([[cut(88), { x: MX + 40, y: TABLE_Y - 100, z: 1.6 }], [tBack[1] - .3, { x: MX + 60, y: TABLE_Y - 110, z: 1.75 }]]);
shot(cut(88), tBack[1] - .3, (ctx, lt, t) => { c93a.apply(ctx, t); kitchen1900(ctx, t, (ctx, t) => margarineBlock(ctx, MX + 120, TABLE_Y, '#f7d23a')); fallStamp(ctx, t, tBack[0], MX + 120, TABLE_Y - 140); }, { tr: 'whip', dir: 'right', meta: { change: true } });
const c93b = camera([[tBack[1] - .3, { x: MX, y: TABLE_Y - 100, z: 1.6 }], [tBack[2] - .3, { x: MX + 20, y: TABLE_Y - 100, z: 1.75 }]]);
shot(tBack[1] - .3, tBack[2] - .3, (ctx, lt, t) => { c93b.apply(ctx, t); kitchen1943(ctx, t, (ctx, t) => loaf(ctx, MX + 40, TABLE_Y, 1)); fallStamp(ctx, t, tBack[1], MX + 40, TABLE_Y - 160); }, { tr: 'whip', dir: 'right', meta: { change: true } });
const c93c = camera([[tBack[2] - .3, { x: 960, y: 560, z: 1.2 }], [cut(89), { x: 960, y: 540, z: 1.3 }]]);
shot(tBack[2] - .3, cut(89), (ctx, lt, t) => {
  c93c.apply(ctx, t); setArcade(ctx, t); pinTable(ctx, t, 640, FLOOR, 1, { seed: 4 }); rrect(ctx, 1200, FLOOR - 162, 400, 28, 6); fillStroke(ctx, '#7a5638', 6); line(ctx, 1230, FLOOR - 134, 1230, FLOOR, 14, '#5a3e28'); line(ctx, 1570, FLOOR - 134, 1570, FLOOR, 14, '#5a3e28'); crt(ctx, t, 1400, FLOOR - 183, 1, 2, 1.3);
  fallStamp(ctx, t, tBack[2], 640, FLOOR - 560); fallStamp(ctx, t, tBack[2] + .15, 1400, FLOOR - 540);
}, { tr: 'whip', dir: 'right', meta: { change: true } });
bixK.pose(tBack[0], 'cheer').face(cut(88), 'calm').face(tBack[0], 'laugh');
tBack.forEach(x => cue(x, 'pop', .6)); cue(tBack[2] + .15, 'pop', .5);
// 94. the thirty scrolls blow away; the wreath goes back on the door
const tWreath = L0(89) + 2.9;
// two friends still playing in the street, the old bans blowing away over their heads
const tPass = [0, 1, 2, 3, 4].map(i => cut(89) - .25 + i * .8), bixO = bix({ x: 450, flip: 1, autoTurn: false, turn: .5 }), matO = villager(1, { x: 1430, s: 400, flip: -1, name: 'matO', autoTurn: false });
bixO.pose(0, 'stand').face(0, 'laugh'); matO.pose(0, 'stand').face(0, 'laugh'); tPass.forEach((x, i) => { kick(i % 2 ? matO : bixO, x); if (x > cut(89) && x < tWreath) cue(x, 'hit', .3); });
const c94 = camera([[cut(89), { x: 960, y: 560, z: 1.0 }], [tWreath, { x: 960, y: 540, z: 1.1 }]]);
shot(cut(89), tWreath, (ctx, lt, t) => {
  c94.apply(ctx, t); setMedievalStreet(ctx, t); const R = rng(41), wind = clamp((t - L0(89) - .4) / 2);
  for (let i = 0; i < 18; i++) { const x0 = 200 + R() * 1500, y0 = 200 + R() * 500, sp = .6 + R(); scroll(ctx, x0 + wind * 1800 * sp, y0 - wind * 300 * sp, 110, ({ 0: '1314', 3: '1363', 11: '1548', 17: '1667' })[i] || '', (R() - .5) * .5 + wind * 4 * sp); }
  [bixO, matO].forEach(p => p.draw(ctx, t)); { const k = Math.max(0, tPass.findIndex((x, i) => t < (tPass[i + 1] || 1e9))), L = 575, Rr = 1310, a = k % 2 ? Rr : L, b = k % 2 ? L : Rr, p = arcBall(t, tPass[k], tPass[k + 1] || tPass[k] + .8, a, b, 210); football(ctx, p[0], p[1], 38, t * 7); }
}, { tr: 'whip', dir: 'left', meta: { change: true } });
cue(L0(89) + .4, 'whoosh', .6);
const c94b = camera([[tWreath, { x: 950, y: 560, z: 1.3 }], [cut(90), { x: 950, y: 520, z: 1.15 }]]);
shot(tWreath, cut(90), (ctx, lt, t) => {
  c94b.apply(ctx, t); setSnowStreet(ctx, t); const w = clamp((t - tWreath - .2) / .4); wreath(ctx, 950, lerp(-200, FLOOR - 300, backOut(w)));
  if (t > tWreath + .8) tag(ctx, 950, 260, '13 YEARS LATER', 40, '#c8f0c8');
}, { meta: { change: true } });
cue(tWreath + .5, 'ding', .5);
// 95. pull back to the whole board: every stamp gone, every card ticked
const c95 = camera([[cut(90), { x: 960, y: 560, z: 1.3 }], [cut(91), { x: 960, y: 540, z: .95 }]]);
shot(cut(90), cut(91), (ctx, lt, t) => { c95.apply(ctx, t); banBoard(ctx, t, { fall: () => 1.2, tick: (i, t) => backOut(clamp((t - L0(90) - .2 - i * .18) / .3)) }); }, { tr: 'zoom', meta: { kind: 'wide', change: true } });
for (let i = 0; i < BANS.length; i++) cue(L0(90) + .2 + i * .18, 'pop', .25);
// 96. back in the coffee house: Bix with his cup
const c96 = camera([[cut(91), { x: 1000, y: 560, z: 1.0 }], [cut(92), { x: 930, y: 620, z: 1.35 }, 'inout']], { drift: .5 });
shot(cut(91), cut(92), (ctx, lt, t) => { c96.apply(ctx, t); cafeEnd(ctx, t, { torch: 1300 + (t - cut(91)) * 80 }); coffeeFront(ctx); }, { tr: 'whip', dir: 'right', meta: { change: true } });
// 97. he drains the cup, sets it down, smiles; then the moving end card
const END = L1(94) + 3.8;
const c97 = camera([[cut(92), { x: BIXX + 70, y: FLOOR - 280, z: 2.2 }], [tEnd, { x: BIXX + 70, y: FLOOR - 280, z: 2.35 }], [tEnd + 1.3, { x: 960, y: 540, z: 1.0 }, 'inout'], [END, { x: 960, y: 545, z: 1.05 }, 'inout']], { drift: .4 });
// he looks up at the question, waves for an answer, then points at the subscribe spot
bixE.face(tAsk - .25, 'smirk', { set: { eye: 1, curve: .3, brow: -.1 } }).look(tAsk, [.2, -.8]).emote(tAsk + .6, '?', 1.4).pose(tAsk + .3, 'sit', { hands: { R: [.62, -.35] }, blend: .3 });
bixE.face(tTell, 'grin').look(tTell, [-.7, -.4]);
for (let i = 0; i < 8; i++) if (tTell + .1 + i * .26 < tSub - .2) bixE.pose(tTell + .1 + i * .26, 'sit', { hands: { R: [i % 2 ? .75 : .45, -.75] }, blend: .24 });
bixE.look(tSub, [.9, -.3]);
for (let i = 0; tSub + i * .28 < END; i++) bixE.pose(tSub + i * .28, 'sit', { hands: { R: [.85, i % 2 ? -.5 : -.3] }, blend: .26 });
// the end card: the question on a sign, a speech bubble for the comments, and a round spot where YouTube's own subscribe button goes
function bixBadge(ctx, x, y, r) {
  circle(ctx, x, y, r); fillStroke(ctx, '#2f8f86', 8); ctx.save(); circle(ctx, x, y, r - 4); ctx.clip();
  ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = r * .17; ctx.beginPath(); ctx.moveTo(x, y - r * .4); ctx.bezierCurveTo(x + r * .02, y - r * .95, x + r * .5, y - r * .85, x + r * .3, y - r * .62); ctx.stroke();
  rrect(ctx, x - r * .45, y + r * .5, r * .9, r * .5, 14); fillStroke(ctx, '#f7b91c', 6); circle(ctx, x, y + r * .08, r * .52); fillStroke(ctx, '#f6f2ea', 6);
  for (const s of [-1, 1]) { circle(ctx, x + s * r * .19, y, r * .075); ctx.fillStyle = INK; ctx.fill(); }
  ctx.lineWidth = r * .06; ctx.beginPath(); ctx.arc(x, y + r * .16, r * .2, .25, Math.PI - .25); ctx.stroke(); ctx.restore();
}
shot(cut(92), END, (ctx, lt, t) => {
  c97.apply(ctx, t); cafeEnd(ctx, t, {}); coffeeFront(ctx);
  const e = t - tAsk, q = t - tTell, u = t - tSub;
  if (e > 0) {
    const a = easeOut(clamp(e / .4)), b = backOut(clamp(q / .4)), d = backOut(clamp(u / .45));
    const box = (name, x0, y0, x1, y1) => { if (window.__BOX) __BOX.push({ type: 'label', name, x0, x1, y0, y1 }); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save(); ctx.translate(W / 2, lerp(-120, 118, a) + Math.sin(e * 1.4) * 5); rrect(ctx, -560, -66, 1120, 132, 18); fillStroke(ctx, '#e8413a', 8); text(ctx, 'What will they ban next?', 0, 4, 74, '#fff', INK, 9); ctx.restore();
    if (a >= 1) box('question', 400, 52, 1520, 184);
    const out = 1 - easeIn(clamp((u - .15) / .3));   /* the bubble leaves as the badge lands: the left side stays free for a next-video tile */
    if (q > 0 && out > .02) { ctx.save(); ctx.translate(400, 430); ctx.scale(b * out, b * out); ctx.rotate(-.02 + Math.sin(q * 2) * .008);
      rrect(ctx, -290, -120, 580, 230, 36); fillStroke(ctx, '#fffdf2', 8); path(ctx, [[150, 104], [250, 104], [300, 176]], true); fillStroke(ctx, '#fffdf2', 8); ctx.fillStyle = '#fffdf2'; ctx.fillRect(146, 84, 112, 22);
      text(ctx, 'TELL ME IN', 0, -52, 62, INK, INK, 0); text(ctx, 'THE COMMENTS', 0, 32, 62, '#e8413a', INK, 0); ctx.restore(); if (out === 1) box('comments', 110, 310, 690, 540); }
    if (u > 0) { ctx.save(); ctx.translate(1490, 470); ctx.scale(d, d); rrect(ctx, -270, -230, 540, 460, 24); fillStroke(ctx, '#f7d23a', 8);
      bixBadge(ctx, 0, -56, 138 * (1 + .025 * Math.sin(u * 4))); rrect(ctx, -220, 112, 440, 88, 44); fillStroke(ctx, '#e8413a', 6); text(ctx, 'SUBSCRIBE', 0, 158, 58, '#fff', INK, 0); ctx.restore(); box('subscribe', 1220, 240, 1760, 700); }
    ctx.restore();
  }
}, { meta: { change: true } });
cue(tDrain, 'drip', .4); cue(tDown, 'click', .5); cue(tAsk, 'swish', .35); cue(tTell, 'pop', .4); cue(tSub, 'pop', .5);
