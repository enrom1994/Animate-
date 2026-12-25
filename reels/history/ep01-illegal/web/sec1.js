// Section 1: yellow margarine (lines 9-20). Section 2: sliced bread (lines 21-27).
const MX = 1000;                         // the kitchen table's centre
const bixK = bix({ x: 740, flip: 1, autoTurn: false, turn: .45 });
// line by line: stand, poke the white block, open the dye packet, knead, stare at the striped slice, recoil from the pink block
const tPoke = L0(10) + 1.0, tPack = L0(14) + 2.4, tKnead = cut(15) + .2, tStare = L0(16) + 1.6, tPink = L0(17) + 1.5;
bixK.pose(0, 'stand').face(0, 'calm')
  .pose(cut(10), 'point', { hands: { R: [.92, -.3] }, blend: .02 }).pose(tPoke - .15, 'point', { hands: { R: [1.12, .04] }, blend: .15 }).pose(tPoke + .5, 'point', { hands: { R: [.94, -.24] }, blend: .3 }).pose(cut(11), 'stand', { blend: .02 }).face(tPoke, 'smirk')
  .pose(cut(14), 'stand', { hands: { L: [.75, .35], R: [.8, .3] }, blend: .3 }).face(tPack, 'grin').emote(tPack, 'stars', 1)
  .pose(tKnead, 'pound', { rate: 2.2 }).face(tKnead, 'determined')
  .pose(cut(16), 'stand', { blend: .25 }).face(cut(16), 'calm').pose(tStare, 'stand', { blend: .2 }).face(tStare, 'bored').look(tStare, [.6, .6])
  .pose(tPink - .05, 'scared', { blend: .12 }).face(tPink, 'disgust').emote(tPink + .05, 'sweat', 1.4).look(tPink, [.9, .2]);
function kitchen1900(ctx, t, items) { setKitchen(ctx, t, 1900); bixK.draw(ctx, t); kitchenTable(ctx, MX + 90); items && items(ctx, t); }

// 9. a butter dish slides in beside a white block; the camera tracks along the table
const c9 = camera([[cut(9), { x: 1150, y: 640, z: 1.35 }], [cut(10), { x: 980, y: 660, z: 1.45 }, 'inout']]);
shot(cut(9), cut(10), (ctx, lt, t) => { c9.apply(ctx, t); kitchen1900(ctx, t, (ctx, t) => {
  margarineBlock(ctx, MX + 40, TABLE_Y); butterDish(ctx, lerp(MX + 700, MX + 240, easeOut(clamp((t - L0(9) - .3) / .6))), TABLE_Y);
}); }, { tr: 'whip', dir: 'right', meta: { change: true } });
cue(L0(9) + .3, 'swish', .4);
// 10. close on the white block; Bix pokes it
const c10 = camera([[cut(10), { x: MX - 20, y: TABLE_Y - 80, z: 2.1 }], [cut(11), { x: MX - 40, y: TABLE_Y - 90, z: 2.3 }]]);
shot(cut(10), cut(11), (ctx, lt, t) => { c10.apply(ctx, t); kitchen1900(ctx, t, (ctx, t) => {
  const sq = 1 - .12 * Math.max(0, Math.sin(clamp((t - tPoke) / .3) * Math.PI));
  ctx.save(); ctx.translate(MX + 40, TABLE_Y); ctx.scale(1 / sq, sq); margarineBlock(ctx, 0, 0); ctx.restore(); butterDish(ctx, MX + 240, TABLE_Y);
}); });
cue(tPoke, 'boing', .4);
// 11. the factory: white blocks in, yellow blocks out, sales climb
const c11 = camera([[cut(11), { x: 900, y: 560, z: 1.0 }], [cut(12), { x: 1050, y: 540, z: 1.12 }]]);
shot(cut(11), cut(12), (ctx, lt, t) => { c11.apply(ctx, t); factoryBelt(ctx, t); salesArrow(ctx, t, L0(11) + 3.2, 1420, 520); text(ctx, '1880s', 360, 200, 80, '#fff', INK, 10); }, { tr: 'whip', dir: 'right', meta: { change: true } });
// 12. the map: Wisconsin lights up; frowning dairy barns
const c12 = camera([[cut(12), { x: 960, y: 600, z: 1.1 }], [cut(13), { x: 1070, y: 580, z: 2.1 }, 'inout']]);
shot(cut(12), cut(13), (ctx, lt, t) => {
  c12.apply(ctx, t); const k = clamp((t - L0(12) - 1.6) / .4);
  mapNA(ctx, t, { wisc: k > 0 ? '#f7d23a' : '#f3ead2' });
  [[1032, 560], [1078, 556], [1060, 594]].forEach(([x, y], i) => { if (t > L0(12) + 2 + i * .25) barn(ctx, x, y, .3, true); });
  if (k > 0) tag(ctx, 1200, 455, 'WISCONSIN', 32);
}, { tr: 'cut', meta: { kind: 'map' } });
// 13. a law page slams onto a yellow block: 1902, BANNED
const c13 = camera([[cut(13), { x: MX, y: TABLE_Y - 120, z: 1.6 }], [cut(14), { x: MX, y: TABLE_Y - 140, z: 1.75 }]]).hit(L0(13) + 1.1, 18);
shot(cut(13), cut(14), (ctx, lt, t) => { c13.apply(ctx, t); kitchen1900(ctx, t, (ctx, t) => {
  margarineBlock(ctx, MX - 20, TABLE_Y, '#f7d23a');   // it stays yellow under the stamp: yellow is what the law banned
  lawPage(ctx, t, L0(13) + 1.1, MX + 250, TABLE_Y - 240, 'LAW', '1902', 260);
  stamp(ctx, t, L0(13) + 2.8, 'BANNED', MX - 20, TABLE_Y - 25, '#e8413a', 44);
}); });
cue(L0(13) + 1.1, 'thud', .7); cue(L0(13) + 2.8, 'thud', .6);
// 14. Bix opens the dye packet: it pops
const c14 = camera([[cut(14), { x: 900, y: 650, z: 1.4 }], [cut(15), { x: 950, y: 640, z: 1.6 }, 'inout']]);
shot(cut(14), cut(15), (ctx, lt, t) => { c14.apply(ctx, t); kitchen1900(ctx, t, (ctx, t) => {
  margarineBlock(ctx, MX + 40, TABLE_Y); dyePacket(ctx, MX - 40, TABLE_Y - 70, (t - tPack) / .4);
  if (t > tPack) particles(ctx, t, Object.assign({}, FX.confetti, { t0: tPack, x: MX - 40, y: TABLE_Y - 110, n: 14, s: .7 }));
}); });
cue(tPack, 'pop', .7);
// 15. overhead: kneading, the yellow swirls through
const c15 = camera([[cut(15), { x: 960, y: 500, z: 1.0 }], [cut(16), { x: 960, y: 520, z: 1.15 }]]);
shot(cut(15), cut(16), (ctx, lt, t) => {
  c15.apply(ctx, t); ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-600, -400, 3200, 1900);
  ctx.save(); for (let i = 0; i < 40; i++) for (let j = 0; j < 24; j++) if ((i + j) % 2) { ctx.fillStyle = '#d6453a'; ctx.fillRect(-600 + i * 80, -400 + j * 80, 80, 80); } ctx.restore();
  // the bowl from above, like the cloth: a rim, white margarine, and the dye swirling through it
  circle(ctx, 974, 646, 262); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill();
  circle(ctx, 960, 630, 260); fillStroke(ctx, '#7aa7c7', 7); circle(ctx, 960, 630, 218); fillStroke(ctx, '#fffdf2', 6);
  { const mk = clamp((t - cut(15)) / 3); ctx.save(); circle(ctx, 960, 630, 214); ctx.clip(); ctx.globalAlpha = .4 + .6 * mk; ctx.lineWidth = 26 + 26 * mk; ctx.strokeStyle = '#f7d23a'; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let j = 0; j <= 40; j++) { const q = j / 40, aa = q * 5 + t * 3 + i * TAU / 3, rr = 14 + q * 190; const xx = 960 + Math.cos(aa) * rr, yy = 630 + Math.sin(aa) * rr; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); }
  const a = t * 7, sx = 960 + Math.cos(a) * 90, sy = 630 + Math.sin(a) * 90; line(ctx, sx, sy, sx + 260, sy - 300, 22, INK); line(ctx, sx, sy, sx + 260, sy - 300, 12, '#c8955a'); ellipse(ctx, sx, sy, 34, 22, -.8); fillStroke(ctx, '#c8955a', 6);
  
}, { meta: { change: true } });
cue(cut(15) + .3, 'swish', .3);
// 16. a striped slice lands on his plate; he stares; push in
const c16 = camera([[cut(16), { x: 920, y: 640, z: 1.4 }], [cut(17), { x: 880, y: 620, z: 2.0 }, 'in']]);
shot(cut(16), cut(17), (ctx, lt, t) => { c16.apply(ctx, t); kitchen1900(ctx, t, (ctx, t) => {
  plate(ctx, MX - 20, TABLE_Y - 4); const k = backOut(clamp((t - L0(16) - .9) / .3));
  if (k > 0) margarineBlock(ctx, MX - 20, lerp(TABLE_Y - 400, TABLE_Y - 6, k), '#fffdf2', 1);
}); }, { meta: { stake: true } });
cue(L0(16) + 1.2, 'thud', .4); cue(tStare + .2, 'sting', .3);
// 17. a pink block slides in from the side; Bix recoils
const c17 = camera([[cut(17), { x: 980, y: 640, z: 1.35 }], [cut(18), { x: 1000, y: 640, z: 1.5 }]]);
shot(cut(17), cut(18), (ctx, lt, t) => { c17.apply(ctx, t); kitchen1900(ctx, t, (ctx, t) => {
  plate(ctx, MX - 20, TABLE_Y - 4); margarineBlock(ctx, MX - 20, TABLE_Y - 6, '#fffdf2', 1);
  const x = lerp(MX + 900, MX + 240, easeOut(clamp((t - tPink + .5) / .5))); margarineBlock(ctx, x, TABLE_Y, '#f59ac0');   // it slides along the table on its own, slowing to a stop
}); });
cue(tPink - .5, 'swish', .4); cue(tPink, 'boing', .5);
// 18. the map: Wisconsin; a calendar flips to 1967; the law page tears
const c18 = camera([[cut(18), { x: 1130, y: 580, z: 1.9 }], [cut(19), { x: 1090, y: 590, z: 1.7 }]]);
shot(cut(18), cut(19), (ctx, lt, t) => {
  c18.apply(ctx, t); mapNA(ctx, t, { wisc: '#f7d23a' }); tag(ctx, 1200, 455, 'WISCONSIN', 32);
  const yr = Math.round(lerp(1902, 1967, easeOut(clamp((t - L0(18) - .4) / 3))));
  calendar(ctx, 1450, 700, 'YEAR', yr, '', 0);
  if (t > L0(18) + 3.6) stamp(ctx, t, L0(18) + 3.6, 'REPEALED', 1060, 815, '#2f9a4a', 56);
}, { tr: 'whip', dir: 'left', meta: { kind: 'map', change: true } });
cue(L0(18) + 3.6, 'thud', .6);
// 19. Canada: 1886 to 1948, the whole of margarine banned
const c19 = camera([[cut(19), { x: 930, y: 420, z: 1.3 }], [cut(20), { x: 920, y: 400, z: 1.42 }]]);
shot(cut(19), cut(20), (ctx, lt, t) => {
  c19.apply(ctx, t); const k = clamp((t - L0(19) - 1.2) / 3.5);
  mapNA(ctx, t, { can: '#f6c6c0', wisc: '#f7d23a' }); tag(ctx, 640, 250, '1886', 40); tag(ctx, 1180, 250, '1948', 40);
  rrect(ctx, 700, 225, 420, 40, 20); fillStroke(ctx, '#ffffff', 5); rrect(ctx, 700, 225, 420 * k, 40, 20); fillStroke(ctx, '#e8413a', 5);
  ctx.save(); ctx.translate(1432, 625); ctx.scale(1.25, 1.25); margarinePlate(ctx, 0, 0); if (t > L0(19) + 1) { line(ctx, -80, -80, 80, 20, 12, '#e8413a'); line(ctx, 80, -80, -80, 20, 12, '#e8413a'); } ctx.restore(); tag(ctx, 1432, 690, 'MARGARINE', 34);
}, { meta: { kind: 'map', change: true } });
// 20. the reasons board: MONEY fills the first of four slots
const tMoney = L0(20) + 1.6, guide1 = boardGuide(cut(20), tMoney);
const c20 = camera([[cut(20), { x: 960, y: 540, z: 1.0 }], [cut(21), { x: 900, y: 520, z: 1.12 }]]);
shot(cut(20), cut(21), (ctx, lt, t) => { c20.apply(ctx, t); reasonBoard(ctx, t, 0, tMoney); guide1.draw(ctx, t); }, { meta: { change: true } });
cue(tMoney + .3, 'thud', .7);

// ============ Section 2: sliced bread, 1943 ============
const bixB = bix({ x: 740, flip: 1, autoTurn: false, turn: .45, prop(ctx, h) { if (window.__saw) window.__sawH = new DOMMatrix(ctx.getTransform()).transformPoint(new DOMPoint(h.R[0], h.R[1])); } });
// the bread knife, drawn in front of the loaf at Bix's hand (a world point)
function breadKnife(ctx, x, y) { rrect(ctx, x - 10, y - 30, 20, 40, 6); fillStroke(ctx, '#5a3a22', 5); path(ctx, [[x - 9, y + 8], [x + 9, y + 8], [x + 9, y + 100], [x - 9, y + 88]], true); fillStroke(ctx, '#d8dde2', 5); }
function handWorld(ctx) { const p = window.__sawH; if (!p) return null; const q = ctx.getTransform().inverse().transformPoint(p); return [q.x, q.y]; }
const tSaw = cut(24) + .3, tRush = cut(25) + .2, tBread = L0(26) + 2.4;
for (let i = 1; i < 24 && tSaw + i * .19 < cut(25) - .1; i++) bixB.pose(tSaw + i * .19, 'stand', { hands: { R: [.9, i % 2 ? -.15 : -.4], L: [.6, .78] }, blend: .16 });
bixB.pose(0, 'stand').face(0, 'calm').look(L0(22) + .6, [-.5, -.4]).face(L0(22) + 1.4, 'shock')
  .pose(tSaw, 'stand', { hands: { R: [.9, -.4], L: [.6, .78] } }).face(tSaw, 'determined').emote(tSaw + 1, 'sweat', 1.4)
  .pose(tRush, 'stand', { hands: { R: [.55, -.85], L: [-.55, -.85] }, blend: .15 }).face(tRush, 'scared').look(tRush, [-.8, 0])
  .pose(cut(26), 'stand', { blend: .3 }).face(cut(26), 'tired')
  .pose(tBread - .1, 'jumpCrouch', { blend: .1 }).face(tBread, 'grin').emote(tBread, 'idea', 1.4).jump(tBread + .05, tBread + .5, 740, 70)
  .pose(tBread + .1, 'pointUp', { blend: .1 }).pose(tBread + .7, 'cheer', { blend: .25 });
function kitchen1943(ctx, t, items) {
  setKitchen(ctx, t, 1943); warPoster(ctx, 440, 400); radio(ctx, 1500, FLOOR - 300, t);
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(1380, FLOOR - 300, 260, 300); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(1380, FLOOR - 300, 260, 300);
  bixB.draw(ctx, t); kitchenTable(ctx, MX + 90); items && items(ctx, t);
}
// 21. the 1943 kitchen: a sliced loaf on the table
const c21 = camera([[cut(21), { x: 1000, y: 600, z: 1.1 }], [cut(22), { x: 980, y: 640, z: 1.3 }]]);
shot(cut(21), cut(22), (ctx, lt, t) => { c21.apply(ctx, t); kitchen1943(ctx, t, (ctx, t) => loaf(ctx, MX + 60, TABLE_Y, 1)); }, { tr: 'whip', dir: 'right', meta: { change: true, kind: 'establish' } });
// 22. the calendar: January 18, 1943; BANNED on the bread wrapper
const c22 = camera([[cut(22), { x: 1700, y: 380, z: 1.6 }], [L0(22) + 2.2, { x: 1700, y: 380, z: 1.7 }], [cut(23), { x: 1080, y: TABLE_Y - 90, z: 1.8 }, 'inout']]);
shot(cut(22), cut(23), (ctx, lt, t) => { c22.apply(ctx, t); kitchen1943(ctx, t, (ctx, t) => { loaf(ctx, MX + 60, TABLE_Y, 1); stamp(ctx, t, L0(22) + 4.3, 'BANNED', MX + 60, TABLE_Y - 50, '#e8413a', 70); });
  calendar(ctx, 1720, 380, 'JANUARY', 18, 1943); }, { meta: { change: true } });
cue(L0(22) + 4.3, 'thud', .7);
// 23. the war: a SAVE poster, the radio crackles
const c23 = camera([[cut(23), { x: 520, y: 420, z: 1.7 }], [cut(24), { x: 760, y: 520, z: 1.35 }, 'inout']]);
shot(cut(23), cut(24), (ctx, lt, t) => { c23.apply(ctx, t); kitchen1943(ctx, t, (ctx, t) => loaf(ctx, MX + 60, TABLE_Y, 0)); });
cue(cut(23) + .2, 'click', .4);
// 24. Bix saws a loaf; the slices come out crooked
const c24 = camera([[cut(24), { x: 1000, y: TABLE_Y - 120, z: 1.7 }], [cut(25), { x: 1040, y: TABLE_Y - 110, z: 1.9 }]]);
shot(cut(24), cut(25), (ctx, lt, t) => { window.__saw = 1; c24.apply(ctx, t); kitchen1943(ctx, t, (ctx, t) => {
  const n = Math.max(0, Math.min(4, Math.floor((t - tSaw) / .7))), hw = handWorld(ctx) || [MX - 100, TABLE_Y - 150];
  const kx = hw[0]; loaf(ctx, kx + 130, TABLE_Y, 0, 1, n); breadKnife(ctx, kx, hw[1]);
  if (t > tSaw) particles(ctx, t, Object.assign({}, FX.dust, { t0: tSaw, x: kx, y: TABLE_Y - 10, n: 12, s: .5, col: '#e8c890' }));
}); window.__saw = 0; }, { meta: { change: true } });
// 25. the breakfast rush; the letter to the paper slides in
const kids = [0, 1, 2, 3].map(i => kid({ x: -300 - i * 260, cols: [['#e86fa3', '#3d7be8', '#f07a1e', '#7a4fc9'][i], ['#e86fa3', '#3d7be8', '#f07a1e', '#7a4fc9'][i]], hat: ['ponytail', 'cap', 'hair', 'bun'][i], hatCol: '#4a2c1a', s: 270 + i * 12, y: FLOOR + 150 }));
kids.forEach((k, i) => k.pose(0, 'run').move(tRush + i * .25, tRush + 1.8 + i * .25, 2300, null, 'linear').face(0, 'shout'));
const c25 = camera([[cut(25), { x: 960, y: 600, z: 1.1 }], [cut(26), { x: 960, y: 560, z: 1.0 }]]);
shot(cut(25), cut(26), (ctx, lt, t) => { c25.apply(ctx, t); kitchen1943(ctx, t, (ctx, t) => { loaf(ctx, MX - 40, TABLE_Y, 0, 1, 4); kids.forEach(k => k.draw(ctx, t)); });
  newspaper(ctx, t, L0(25) + 2.3, 1370, 400, 'THE NEW YORK TIMES', '"all in a rush... after breakfast"'); }, { meta: { change: true } });
cue(tRush, 'whoosh', .5); cue(L0(25) + 2.3, 'swish', .5);
// 26. the calendar flips week by week to March 8; the stamp peels; a sliced loaf drops back; Bix's idea hop
const c26 = camera([[cut(26), { x: 1500, y: 450, z: 1.4 }], [L0(26) + 2.0, { x: 1290, y: 470, z: 1.3 }], [cut(27), { x: 1000, y: 600, z: 1.3 }, 'inout']]);
const weeks = ['JANUARY 18', 'JANUARY 25', 'FEBRUARY 1', 'FEBRUARY 8', 'FEBRUARY 15', 'FEBRUARY 22', 'MARCH 1', 'MARCH 8'];
shot(cut(26), cut(27), (ctx, lt, t) => { c26.apply(ctx, t); kitchen1943(ctx, t, (ctx, t) => {
  if (t < tBread) { loaf(ctx, MX - 40, TABLE_Y, 0, 1, 4); } else { loaf(ctx, MX + 40, lerp(TABLE_Y - 300, TABLE_Y, backOut(clamp((t - tBread) / .3))), 1); }
});
  const w = Math.min(7, Math.floor(clamp((t - L0(26)) / 1.8) * 7.99)); const [m, d] = weeks[w].split(' ');
  calendar(ctx, 1500, 420, m, +d, 1943, w < 7 ? clamp((t - L0(26)) / 1.8) * 7.99 % 1 : 0);
}, { meta: { change: true } });
cue(tBread, 'pop', .6); cue(tBread + .05, 'ding', .5);
// 27. WAR fills the second slot
const tWar = L0(27) + .9, guide2 = boardGuide(cut(27), tWar);
const c27 = camera([[cut(27), { x: 960, y: 540, z: 1.0 }], [cut(28), { x: 960, y: 520, z: 1.1 }]]);
shot(cut(27), cut(28), (ctx, lt, t) => { c27.apply(ctx, t); reasonBoard(ctx, t, 1, tWar); guide2.draw(ctx, t); }, { meta: { change: true } });
cue(tWar + .3, 'thud', .7);
