// keep shots in time order and close the film on the last one
SHOTS.sort((a, b) => a.start - b.start);
// "3 OF 8": a small counter in the corner as each banned thing begins
const TOPICS = [[9, 'MARGARINE'], [21, 'SLICED BREAD'], [28, 'PINBALL'], [41, 'VIDEO GAMES'], [48, 'COTTON'], [61, 'FOOTBALL'], [68, 'CHRISTMAS'], [74, 'COFFEE']];
TOPICS.forEach(([ln, name], i) => {
  const a = L0(ln) + .1, b = a + 3.4;
  SHOTS.filter(s => s.start < b && s.end > a).forEach(s => { const d = s.draw; s.draw = (ctx, lt, t) => {
    d(ctx, lt, t); const k = easeOut(clamp((t - a) / .3)) * (1 - easeIn(clamp((t - b + .3) / .3))); if (k <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const str = (i + 1) + ' OF 8'; ctx.font = '700 50px Poppins'; const w1 = ctx.measureText(str).width + 48; ctx.font = '700 40px Poppins'; const w2 = ctx.measureText(name).width + 48;
    ctx.translate(lerp(-w1 - w2 - 80, 60, k), 960); rrect(ctx, 0, -42, w1 + w2, 84, 12); fillStroke(ctx, '#fffdf2', 6); rrect(ctx, 0, -42, w1, 84, 12); fillStroke(ctx, '#e8413a', 6);
    text(ctx, str, w1 / 2, 3, 50, '#fff', INK, 0); text(ctx, name, w1 + w2 / 2, 3, 40, INK, INK, 0); ctx.restore();
    if (window.__BOX) __BOX.push({ type: 'label', name: str, x0: 60, x1: 60 + w1 + w2, y0: 918, y1: 1002 });
  }; });
  cue(a, 'pop', .3);
});
