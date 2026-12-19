// ---------- core/main.js: the shared compositor (shots, transitions, captions, title, grade) ----------
// A film defines SHOTS = [{ start, end, tr: 'cut'|'whip'|'zoom'|'flash', dir: 'left'|'right'|'up'|'down', meta, draw(ctx, localT, t) }],
// optional WORDS (captions), TITLE (a title card held throughout) and GRADE ({ vignette, grain }).
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
const WARP = window.WARP || null;
function warpMap(x, from, to) { const A = WARP.anchors; if (x <= A[0][from]) return x - A[0][from] + A[0][to]; for (let i = 0; i < A.length - 1; i++) if (x <= A[i + 1][from]) { const k = (x - A[i][from]) / (A[i + 1][from] - A[i][from]); return A[i][to] + k * (A[i + 1][to] - A[i][to]); } const L = A[A.length - 1]; return x - L[from] + L[to]; }
const toOld = t => WARP ? warpMap(t, 1, 0) : t, toNew = t => WARP ? warpMap(t, 0, 1) : t;
const DUR = Math.max(WARP ? WARP.new_end + 0.6 : 0, SHOTS[SHOTS.length - 1].end);   // never cut the last shot short
window.SHOT_SPANS = SHOTS.map((s, i) => [toNew(s.start), i === SHOTS.length - 1 ? DUR : toNew(s.end)]);
const TOTAL_FRAMES = Math.round(DUR * FPS);

// grain tiles
const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }

// captions: 1-3 word chunks
const CHUNKS = (() => {
  const ch = []; let cur = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 2 || (cur.text + ' ' + w.w).length > 13 || /[.,?!]$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line);
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .5 ? n.s : c.e + .25; });
  return ch;
})();
// caption style: all lowercase, no punctuation (hyphens become spaces; letters, digits and % stay)
const capText = s => s.toLowerCase().replace(/[-\u2013\u2014]/g, ' ').replace(/[^\p{L}\p{N}% ]/gu, '').replace(/\s+/g, ' ').trim();
function drawCaption(ctx, t) {
  if (!WORDS.length) return;
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = clamp((t - c.s) / .1); const sc = .82 + .18 * backOut(k);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, WIDE ? H * .87 : 1345); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  text(ctx, capText(c.text), 0, 0, 70, '#fff', '#111', 13, 'Poppins', 700);
  ctx.shadowColor = 'transparent'; text(ctx, capText(c.text), 0, 0, 70, '#fff', '#111', 0, 'Poppins', 700);
  if (window.__BOX) { const tw = ctx.measureText(capText(c.text)).width; __BOX.push({ type: 'caption', name: c.text, x0: W / 2 - tw / 2 * sc - 8, x1: W / 2 + tw / 2 * sc + 8, y0: 1345 - 45 * sc, y1: 1345 + 45 * sc }); }
  ctx.restore();
}
function renderShot(ctx, i, t) {
  const s = SHOTS[i]; window.__T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t - s.start, t); ctx.restore();
}
let _zb = null; const zoomBuf = () => { if (!_zb) { _zb = document.createElement('canvas'); _zb.width = W; _zb.height = H; } return _zb; };
function blit(src, dx, blur, vert) {
  // motion blur along the whip by averaging shifted copies; wraps so the frame is never empty
  const n = blur > 2 ? 9 : 1, L = vert ? H : W;
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) {
    const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const d = dx + off;
    const dr = (v) => vert ? out.drawImage(src, 0, v) : out.drawImage(src, v, 0);
    dr(d); if (d > 0) dr(d - L); if (d < 0) dr(d + L);
  }
  out.restore();
}
const WHIP_SIGN = { left: [-1, 0], right: [1, 0], up: [-1, 1], down: [1, 1] };
function renderFrame(f) {
  const tNew = f / FPS; const t = Math.min(toOld(tNew), SHOTS[SHOTS.length - 1].end - 1e-3);
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  const WT = .2; // whip half-length (6 frames)
  out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  let dx = 0, blur = 0, done = false;
  // outgoing whip
  let vert = 0;
  if (s.tr === 'whip' && i < SHOTS.length - 1 && t > s.end - WT) { const [sg, v] = WHIP_SIGN[s.dir || 'left']; vert = v; const p = easeIn((t - (s.end - WT)) / WT); dx = sg * p * 420; blur = p * 260; }
  const prev = SHOTS[i - 1];
  if (prev && prev.tr === 'whip' && t < s.start + WT) { const [sg, v] = WHIP_SIGN[prev.dir || 'left']; vert = v; const p = 1 - easeOut((t - s.start) / WT); dx = -sg * p * 420; blur = p * 260; }
  renderShot(bctx, i, t);
  // zoom cut: the outgoing shot rushes in over its last 0.15 s, the next one settles from a little in
  const ZT = .15; let zk = 1;
  if (s.tr === 'zoom' && i < SHOTS.length - 1 && t > s.end - ZT) zk = 1 + .35 * easeIn((t - (s.end - ZT)) / ZT);
  if (prev && prev.tr === 'zoom' && t < s.start + ZT) zk = 1 + .12 * (1 - easeOut((t - s.start) / ZT));
  if (zk !== 1) { bctx.save(); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalAlpha = 1; const tmp = zoomBuf(); tmp.getContext('2d').drawImage(buf, 0, 0); bctx.translate(W / 2, H / 2); bctx.scale(zk, zk); bctx.drawImage(tmp, -W / 2, -H / 2); bctx.restore(); }
  blit(buf, dx, blur, vert);
  // flash cut: white flash over the cut (2 frames up, 4 down); FLASHES = [t] adds flashes anywhere
  const fl = []; if (s.tr === 'flash' && i < SHOTS.length - 1) fl.push(s.end); if (prev && prev.tr === 'flash') fl.push(s.start);
  for (const ft of fl.concat(window.FLASHES || [])) { const u = t - ft; const a = u < 0 ? clamp(1 + u / .07) : clamp(1 - u / .14); if (a > 0) { out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = a * .9; out.fillStyle = '#fff'; out.fillRect(0, 0, W, H); out.restore(); } }
  // grade: vignette + grain
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  const g = out.createRadialGradient(W / 2, H * .47, Math.min(W, H) * .46, W / 2, H / 2, Math.max(W, H) * .65); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,20,.32)'); out.fillStyle = g; out.fillRect(0, 0, W, H);
  out.globalCompositeOperation = 'overlay'; out.globalAlpha = .07; const gr = grains[f % 4]; const pat = out.createPattern(gr, 'repeat'); out.fillStyle = pat; out.translate((f * 37) % 256, (f * 91) % 256); out.fillRect(-256, -256, W + 512, H + 512);
  out.restore();
  drawCaption(out, tNew);
  if (typeof TITLE !== 'undefined') drawTitle(out, TITLE);
}
// a fixed title card at the top for the whole Short (the comedy references keep theirs on screen throughout)
function drawTitle(ctx, str) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = '700 62px Poppins';
  const tw = ctx.measureText(str).width, y = 270, pw = tw + 70, ph = 104;
  rrect(ctx, W / 2 - pw / 2, y - ph / 2, pw, ph, 26); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; fillStroke(ctx, '#ffffff', 8); ctx.shadowColor = 'transparent';
  text(ctx, str, W / 2, y + 4, 62, INK, INK, 0, 'Poppins', 700); ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name: 'title', x0: W / 2 - pw / 2, x1: W / 2 + pw / 2, y0: y - ph / 2, y1: y + ph / 2, k: 1 });
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
