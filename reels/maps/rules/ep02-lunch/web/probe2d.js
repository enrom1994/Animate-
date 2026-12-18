// probe for the 2D check: every frame lists the faces, labels and the caption it drew (window.__BOX)
window.__BOX = [];
const __rf = window.renderFrame;
window.renderFrame = f => { window.__BOX = []; __rf(f); };
const __ds = window.drawStick;
window.drawStick = function (ctx, o) {
  const s = o.s || 400, T = ctx.getTransform();
  const p = T.transformPoint(new DOMPoint(o.x, o.y - .765 * s * (o.squash || 1)));
  if (!o.sil && o.alpha !== 0) window.__BOX.push({ type: 'face', name: o.who || 'person', x: p.x, y: p.y, r: .19 * s * Math.hypot(T.a, T.b) });
  return __ds(ctx, o);
};
window.markFace = (ctx, x, y, r, name) => { const T = ctx.getTransform(); const p = T.transformPoint(new DOMPoint(x, y)); window.__BOX.push({ type: 'face', name, x: p.x, y: p.y, r: r * Math.hypot(T.a, T.b) }); };
window.SHOTMETA = SHOTS.map(s => s.meta || {});
window.SHOTTR = SHOTS.map(s => s.tr);
