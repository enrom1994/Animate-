// Bix: the recurring lead. Sheet 1 (0-1 s) turnaround + silhouette test, sheet 2 (1-2 s) expressions, then a motion test.
const FLOOR = 1500, B = CAST_PRESETS.bix;
const bix = (o) => actor(Object.assign({}, B, { name: 'bix', s: 300 }, o));
const bg = (ctx, c = '#f4ede0') => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
// turnaround: front, three-quarter, side, back to the left; then the same four as solid black
const TURN = [[0, 1, 'front'], [.35, 1, 'three-quarter'], [1, 1, 'side'], [.35, -1, 'other way']];
const turnA = TURN.map(([tv, fl, lab], i) => [lab, bix({ name: 'bix' + i, x: 150 + i * 260, y: 760, flip: fl, turn: tv, autoTurn: false }).face(0, 'happy')]);
const silA = TURN.map(([tv, fl], i) => bix({ name: '_ghost', x: 150 + i * 260, y: 1520, flip: fl, turn: tv, autoTurn: false, shadow: false }).pose(0, ['stand', 'cheer', 'run', 'point'][i]));
const SHOTS = [];
SHOTS.push({ start: 0, end: 1, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  bg(ctx); text(ctx, 'BIX', 540, 150, 110, '#1fa3a0', INK, 10);
  for (const [lab, a] of turnA) { a.draw(ctx, t); text(ctx, lab, a.x(t), 810, 30, INK); }
  text(ctx, 'silhouette test', 540, 1010, 40, INK);
  ctx.save(); ctx.filter = 'brightness(0)'; for (const a of silA) a.draw(ctx, t); ctx.restore();
} });
// expressions with their reaction symbols
const EX = [['calm', null], ['happy', 'sparkle'], ['grin', 'idea'], ['shock', '!'], ['calm', '?'], ['angry', 'anger'], ['sad', 'sweat'], ['determined', null], ['laugh', 'music']];
const exA = EX.map(([m, e], i) => { const a = bix({ name: 'x' + i, s: 250, x: 190 + (i % 3) * 350, y: 640 + Math.floor(i / 3) * 520 }).face(1, m); if (e) a.emote(.5, e, 3); return [m + (e ? ' + ' + e : ''), a]; });
SHOTS.push({ start: 1, end: 2, tr: 'cut', draw(ctx, lt, t) { bg(ctx); for (const [lab, a] of exA) { a.draw(ctx, t); text(ctx, lab, a.x(t), a.y(t) + 46, 28, INK); } } });
// motion test: walks in (scarf streams, curl bounces), stops (scarf settles), the idea hop, runs off
const T0 = 2, hero = bix({ s: 420, x: -200, y: FLOOR });
hero.pose(T0, 'walk').move(T0, T0 + 2.2, 420, null, 'out').face(T0, 'calm')
    .pose(T0 + 2.2, 'stand', { blend: .3 }).face(T0 + 2.6, 'calm').emote(T0 + 2.6, '?', 1.1).pose(T0 + 2.6, 'think', { blend: .3 })
    .face(T0 + 3.7, 'grin').emote(T0 + 3.7, 'idea', 1.3).pose(T0 + 3.7, 'pointUp', { blend: .12 }).jump(T0 + 3.75, T0 + 4.15, 420, 70)
    .pose(T0 + 4.6, 'run', { blend: .15 }).face(T0 + 4.6, 'determined').move(T0 + 4.6, T0 + 5.6, 1400, null, 'in');
const cam = camera([[T0, { x: 540, y: 1150, z: 1 }], [T0 + 3.5, { x: 470, y: 1100, z: 1.25 }, 'inout'], [T0 + 4.6, { x: 560, y: 1150, z: 1.05 }, 'inout']]);
SHOTS.push({ start: T0, end: T0 + 5.8, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  cam.apply(ctx, t); ctx.fillStyle = '#cfe7f2'; ctx.fillRect(-2000, -2000, 5080, 5000); ctx.fillStyle = '#8fc46a'; ctx.fillRect(-2000, FLOOR, 5080, 2000);
  for (let i = -3; i < 9; i++) { ctx.fillStyle = '#7ab35a'; ctx.beginPath(); ctx.ellipse(i * 300, FLOOR + 6, 120, 18, 0, 0, TAU); ctx.fill(); }
  hero.draw(ctx, t);
} });
