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

// boxes for overlays drawn by fx.js (stamps, counters): world corners -> screen box, checked like labels
window.markBox = (ctx, x0, y0, x1, y1, name) => { const T = ctx.getTransform(); const a = T.transformPoint(new DOMPoint(x0, y0)), b = T.transformPoint(new DOMPoint(x1, y1)); window.__BOX.push({ type: 'label', name, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), k: 1 }); };
// a figure's head, torso and arm segments in screen space, for LIMB-IN-HEAD / HEADS-OVERLAP / LIMB-ON-BODY
window.markLimbs = (ctx, name, L) => {
  const T = ctx.getTransform(), sc = Math.hypot(T.a, T.b), P = (x, y) => { const p = T.transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; };
  const h = P(L.head[0], L.head[1]);
  window.__BOX.push({ type: 'limbs', name, head: [h[0], h[1], L.head[2] * sc], torso: [...P(L.torso[0], L.torso[1]), ...P(L.torso[2], L.torso[3])],
    arms: L.arms.map(a => [...P(a[0], a[1]), ...P(a[2], a[3]), ...P(a[4], a[5])]), w: L.w * sc });
};
// a hand that stops short of the thing it is meant to hold (HAND-OFF)
window.markReach = (ctx, name, k, x, y, miss) => { const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)); window.__BOX.push({ type: 'reach', name, k, x: p.x, y: p.y, miss }); };
window.FORMAT_WH = [W, H];
