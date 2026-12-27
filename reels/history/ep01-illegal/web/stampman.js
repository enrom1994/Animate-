// The Stamp Man: the film's invented official, shaped like a rubber stamp. Only his hat changes.
// stampMan(ctx, t, { x, y, s (height in px), hat, fl, hop, press: 0..1, cup, lookX, only: 'black' })
const SMC = { coat: '#6A5F7D', dark: '#51486190', collar: '#F1E6CF', red: '#D3202A', wood: '#8A5327', ink: '#1b1720' };
const SM_HATS = {
  felt(c, r) { path(c, [[-r * .82, -r * .45], [-r * .66, -r * 1.75], [r * .66, -r * 1.75], [r * .82, -r * .45]]); fillStroke(c, '#c9a878', r * .1); line(c, -r * .8, -r * .62, r * .8, -r * .62, r * .16, '#8f7046'); },
  coif(c, r) { c.beginPath(); c.arc(0, -r * .05, r * 1.1, Math.PI * .93, Math.PI * 2.07); c.quadraticCurveTo(0, -r * .75, -r * 1.07, r * .2); c.closePath(); fillStroke(c, '#fbf7ee', r * .1); line(c, -r * 1.0, r * .2, -r * .3, r * 1.12, r * .1, '#e4dcc8'); line(c, r * 1.0, r * .2, r * .3, r * 1.12, r * .1, '#e4dcc8'); },
  bowler(c, r) { c.beginPath(); c.arc(0, -r * .62, r * .84, Math.PI, 0); c.closePath(); fillStroke(c, '#3a3340', r * .1); c.beginPath(); c.moveTo(-r * 1.35, -r * .72); c.quadraticCurveTo(0, -r * .3, r * 1.35, -r * .72); c.quadraticCurveTo(0, -r * .78, -r * 1.35, -r * .72); fillStroke(c, '#3a3340', r * .1); },
  tricorn(c, r) { c.beginPath(); c.moveTo(-r * .74, -r * .7); c.bezierCurveTo(-r * .78, -r * 1.78, r * .78, -r * 1.78, r * .74, -r * .7); c.closePath(); fillStroke(c, '#2e2834', r * .1);
    const top = () => { c.moveTo(-r * 1.55, -r * .86); c.quadraticCurveTo(-r * .72, -r * 1.42, 0, -r * .82); c.quadraticCurveTo(r * .72, -r * 1.42, r * 1.55, -r * .86); };
    c.beginPath(); top(); c.quadraticCurveTo(r * .8, -r * .42, 0, -r * .36); c.quadraticCurveTo(-r * .8, -r * .42, -r * 1.55, -r * .86); c.closePath(); fillStroke(c, '#4a4254', r * .1);
    c.beginPath(); c.moveTo(-r * 1.38, -r * .87); c.quadraticCurveTo(-r * .72, -r * 1.27, 0, -r * .7); c.quadraticCurveTo(r * .72, -r * 1.27, r * 1.38, -r * .87); c.lineWidth = r * .09; c.strokeStyle = '#d8b04a'; c.stroke(); circle(c, r * .62, -r * .78, r * .15); fillStroke(c, '#f4ecd8', r * .06); circle(c, r * .62, -r * .78, r * .05); c.fillStyle = '#b3141b'; c.fill(); },
  fedora(c, r) { path(c, [[-r * .82, -r * .62], [-r * .68, -r * 1.45], [-r * .1, -r * 1.25], [r * .62, -r * 1.5], [r * .82, -r * .62]]); fillStroke(c, '#5b4a3c', r * .1); line(c, -r * .8, -r * .78, r * .8, -r * .78, r * .22, '#2c231c'); ellipse(c, 0, -r * .58, r * 1.45, r * .2); fillStroke(c, '#5b4a3c', r * .1); },
  comb(c, r) { c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-r * .88, -r * (.42 + i * .05)); c.quadraticCurveTo(-r * .1, -r * (1.3 + i * .08 - i * .16), r * .82, -r * (.5 - i * .03)); c.lineWidth = r * .085; c.strokeStyle = '#4a3a30'; c.stroke(); } },
  tall(c, r) { path(c, [[-r * .72, -r * .55], [-r * .6, -r * 2.05], [r * .6, -r * 2.05], [r * .72, -r * .55]]); fillStroke(c, '#2b2730', r * .1); line(c, -r * .7, -r * .74, r * .7, -r * .74, r * .18, '#6b6474'); ellipse(c, 0, -r * .52, r * 1.4, r * .2); fillStroke(c, '#2b2730', r * .1); },
};
function stampCube(c, w, print = false) { // origin: middle of the inked face at the bottom
  rrect(c, -w * .12, -w * 1.12, w * .24, w * .5, w * .1); fillStroke(c, SMC.wood, w * .045); ellipse(c, 0, -w * 1.14, w * .24, w * .16); fillStroke(c, SMC.wood, w * .045);
  rrect(c, -w * .5, -w * .7, w, w * .58, w * .07); fillStroke(c, '#a5673a', w * .05); rrect(c, -w * .53, -w * .18, w * 1.06, w * .2, w * .05); fillStroke(c, SMC.red, w * .05);
}
function stampMan(ctx, t, o) {
  const s = o.s, r = s * .135, fl = o.fl || 1, hopK = o.hop ? Math.abs(Math.sin(t * Math.PI * (o.hop === true ? 2.4 : o.hop))) : 0, sq = o.hop ? 1 - .05 * (1 - hopK) : 1 + Math.sin(t * 2) * .004, press = o.press || 0;
  ctx.save(); ctx.translate(o.x, o.y); if (!o.only) { ellipse(ctx, 0, 4, s * (.27 - hopK * .05), s * .035); ctx.fillStyle = 'rgba(20,10,20,.28)'; ctx.fill(); }
  ctx.translate(0, -hopK * s * .06); ctx.rotate((o.lean || 0) + (hopK - .5) * (o.hop ? .03 : 0)); ctx.scale(1, sq);
  const lw = Math.max(4, s * .016), top = -s * .7, sh = s * .13, hem = s * .225, col = o.coat || SMC.coat;
  // short trousers and heavy boots below the coat
  for (const d of [-1, 1]) { line(ctx, d * s * .075, -s * .16, d * s * .08, -s * .03, s * .085, SMC.ink); line(ctx, d * s * .075, -s * .16, d * s * .08, -s * .05, s * .058, '#3b3347'); rrect(ctx, d * s * .08 - s * .06 + fl * s * .012, -s * .055, s * .12, s * .058, s * .024); fillStroke(ctx, SMC.ink, lw * .5); }
  // coat: narrow shoulders, a hard flare, a flat hem
  ctx.beginPath(); ctx.moveTo(-sh, top + s * .03); ctx.quadraticCurveTo(-sh * 1.05, -s * .32, -hem, -s * .15); ctx.lineTo(-hem, -s * .105); ctx.lineTo(-s * .02, -s * .105); ctx.lineTo(0, -s * .2); ctx.lineTo(s * .02, -s * .105); ctx.lineTo(hem, -s * .105); ctx.lineTo(hem, -s * .15); ctx.quadraticCurveTo(sh * 1.05, -s * .32, sh, top + s * .03); ctx.quadraticCurveTo(0, top - s * .02, -sh, top + s * .03); ctx.closePath(); fillStroke(ctx, col, lw);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(30,18,40,.2)'; ctx.fillRect(fl > 0 ? -hem : s * .06, top, hem - s * .06, s); ctx.restore();
  line(ctx, 0, -s * .6, 0, -s * .2, lw * .7, SMC.ink);
  // a broad belt with a plain buckle
  ctx.save(); ctx.beginPath(); ctx.moveTo(-sh * 1.14, -s * .335); ctx.lineTo(sh * 1.14, -s * .335); ctx.lineTo(sh * 1.24, -s * .28); ctx.lineTo(-sh * 1.24, -s * .28); ctx.closePath(); fillStroke(ctx, '#2c231c', lw * .7); rrect(ctx, -s * .032, -s * .34, s * .064, s * .066, s * .01); ctx.lineWidth = lw * .9; ctx.strokeStyle = '#d8b04a'; ctx.stroke(); ctx.restore();
  // a cup in a ring on his hip: off unless a shot asks for it (the owner read it as a mistake, 2026-12-27)
  if (o.cup === true) { const cs = o.cupSide || fl, sw = o.swing || 0, cx = cs * s * .2 + Math.sin(sw) * s * .16, cy = -s * .2 - (1 - Math.cos(sw)) * s * .2, cr = s * .058; line(ctx, cs * s * .13, -s * .3, cx, cy, lw * .8, '#2c231c'); ctx.save(); ctx.translate(cx, cy); ctx.rotate(-sw + Math.sin(t * 5) * (o.hop ? .16 : .02)); cup(ctx, 0, 0, cr); ctx.beginPath(); ctx.ellipse(0, -cr * .1, cr * 1.12, cr * .36, 0, 0, Math.PI); ctx.lineWidth = lw * .8; ctx.strokeStyle = '#d8b04a'; ctx.stroke(); ctx.restore(); }
  // the stamp, hugged to the chest, or driven down beside him
  const w = s * .24, px = fl * (press ? s * .3 : s * .01), py = lerp(-s * .385, o.pressY !== undefined ? o.pressY : -s * .1, press);
  if (!o.back && !o.noStamp) { ctx.save(); ctx.translate(press ? lerp(fl * s * .01, px, press) : px, py); stampCube(ctx, w); ctx.restore(); }
  // sleeves in front of it, ending in mittens on the block
  const hx = press ? lerp(fl * s * .01, px, press) : px;
  for (const d of [-1, 1]) { const rch = o.reach && d === (o.reachSide || fl), sx = d * sh * .92, sy = top + s * .07, ex = o.back ? d * s * .19 : rch ? o.reach[0] - o.x : hx + d * w * .47, ey = o.back ? -s * (.93 + .05 * Math.sin(t * 16 + d)) : rch ? o.reach[1] - o.y : py - w * .42, mx = (sx + ex) / 2 + d * s * .05, my = (sy + ey) / 2 + s * .03; ctx.lineCap = 'round'; for (const [q, c2] of [[s * .075, SMC.ink], [s * .052, col]]) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.lineWidth = q; ctx.strokeStyle = c2; ctx.stroke(); } circle(ctx, ex, ey, s * .032); fillStroke(ctx, '#fff', lw * .8); }
  // collar, head, face
  path(ctx, [[-sh * .85, top + s * .02], [0, top + s * .085], [sh * .85, top + s * .02], [sh * .5, top - s * .03], [-sh * .5, top - s * .03]]); fillStroke(ctx, SMC.collar, lw * .8);
  ctx.translate(0, top - r * .92); ctx.rotate(o.tilt || 0);
  if (o.hat !== 'coif') { for (const d of [-1, 1]) { circle(ctx, d * r * .98, r * .08, r * .18); fillStroke(ctx, '#fff', lw * .8); } }
  circle(ctx, 0, 0, r); fillStroke(ctx, '#fff', lw * 1.1);
  if (o.back) { if (SM_HATS[o.hat]) { ctx.scale(1.02, 1); SM_HATS[o.hat](ctx, r); if (o.hat === 'coif') { circle(ctx, 0, 0, r * 1.04); fillStroke(ctx, '#fbf7ee', r * .1); line(ctx, 0, -r * .9, 0, r * .8, r * .05, '#d9cfba'); } } ctx.restore(); return; }
  const f = fl * r * .12, blink = (t * .37 % 1) > .965 ? .1 : 1; 
  for (const d of [-1, 1]) { const ex = f + d * r * .34; ctx.save(); ctx.translate(ex, r * .06); ctx.scale(1, blink); circle(ctx, 0, 0, r * .19); fillStroke(ctx, '#fff', lw * .55); circle(ctx, (o.lookX === undefined ? fl * .06 : o.lookX) * r, r * .06, r * .095); ctx.fillStyle = SMC.ink; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, r * .2, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#d9d2dd'; ctx.fill(); line(ctx, -r * .21, 0, r * .21, 0, lw * .6, SMC.ink); ctx.restore(); }
  line(ctx, f - r * .62, -r * .25, f + r * .62, -r * .25, r * .15, SMC.ink); line(ctx, f - r * .24, r * .56, f + r * .24, r * .56, r * .09, SMC.ink);
  ctx.save(); ctx.translate(f - fl * r * .62, r * .42); ctx.rotate(-.4); ellipse(ctx, 0, 0, r * .14, r * .19); ctx.fillStyle = '#d3202acc'; ctx.fill(); for (const q of [.4, .75]) { ellipse(ctx, 0, 0, r * .14 * q, r * .19 * q); ctx.lineWidth = r * .025; ctx.strokeStyle = '#fff9'; ctx.stroke(); } ctx.restore();
  if (SM_HATS[o.hat]) SM_HATS[o.hat](ctx, r);
  if (window.markFace && !o.shade) markFace(ctx, 0, 0, r, 'stampman');
  ctx.restore();
}
// The film's rule. Whatever is already drawn inside the box becomes a red and cream print.
// ink 1 = solid, .4 = patchy, 0 = nothing. free 0..1 = colour breaking back out from (fx, fy).
let RI_C = null;
function redInk(ctx, o) {
  const { x, y, w, h, ink = 1, seed = 1, rot = 0, free = 0, fx = x, fy = y, word = 'BANNED', wordY = .5, wordS = .2 } = o; if (ink <= 0) return;
  const src = ctx.canvas; if (!RI_C) RI_C = document.createElement('canvas'); const C = RI_C; C.width = src.width; C.height = src.height; const g = C.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
  const M = ctx.getTransform(), pt = (a, b) => { const c = Math.cos(rot), s = Math.sin(rot); return [x + a * c - b * s, y + a * s + b * c]; }, R = rng(seed * 97 + 5), edge = [];
  const N = 26; for (let i = 0; i < N; i++) edge.push([-w / 2 + w * i / N, -h / 2 + (R() - .5) * 14]); for (let i = 0; i < N * .6; i++) edge.push([w / 2 + (R() - .5) * 14, -h / 2 + h * i / (N * .6)]);
  for (let i = 0; i < N; i++) edge.push([w / 2 - w * i / N, h / 2 + (R() - .5) * 14]); for (let i = 0; i < N * .6; i++) edge.push([-w / 2 + (R() - .5) * 14, h / 2 - h * i / (N * .6)]);
  const D = edge.map(p => { const q = pt(...p); return [M.a * q[0] + M.c * q[1] + M.e, M.b * q[0] + M.d * q[1] + M.f]; });
  const x0 = Math.max(0, Math.floor(Math.min(...D.map(p => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...D.map(p => p[1])))), x1 = Math.min(C.width, Math.ceil(Math.max(...D.map(p => p[0])))), y1 = Math.min(C.height, Math.ceil(Math.max(...D.map(p => p[1])))); if (x1 <= x0 || y1 <= y0) return;
  const im = g.getImageData(x0, y0, x1 - x0, y1 - y0), d = im.data, iw = x1 - x0, A = [179, 20, 27], B = [244, 230, 204];
  for (let j = 0, i = 0; j < y1 - y0; j++) for (let k = 0; k < iw; k++, i += 4) { let v = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; const tone = v < .33 ? 0 : v > .66 ? 1 : (((k + j) % 9 < 4.5) ? 0.18 : 1); d[i] = A[0] + (B[0] - A[0]) * tone; d[i + 1] = A[1] + (B[1] - A[1]) * tone; d[i + 2] = A[2] + (B[2] - A[2]) * tone; }
  g.putImageData(im, x0, y0); g.save(); g.setTransform(M); g.translate(x, y); g.rotate(rot);
  if (word) { const fs = h * wordS * 1.25, by = (wordY - .5) * h; g.font = `700 ${fs}px Poppins`; const tw = Math.min(w * 1.02, g.measureText(word).width + fs * .7); g.save(); g.translate(0, by); g.rotate(-.05); g.fillStyle = '#B3141B'; g.fillRect(-tw / 2, -fs * .62, tw, fs * 1.24); g.strokeStyle = '#F4E6CC'; g.lineWidth = fs * .05; g.strokeRect(-tw / 2 + fs * .1, -fs * .52, tw - fs * .2, fs * 1.04); g.fillStyle = '#F4E6CC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, fs * .05, tw - fs * .5); g.restore(); }
  // dry gaps: long scratches where the ink did not take
  g.globalCompositeOperation = 'destination-out'; const G = Math.round(40 + (1 - ink) * 420); for (let i = 0; i < G; i++) { const a = (R() - .5) * w, b = (R() - .5) * h, l = 20 + R() * 110 * (1.4 - ink); g.save(); g.translate(a, b); g.rotate(-.35 + (R() - .5) * .2); g.beginPath(); g.ellipse(0, 0, l / 2, 1 + R() * 3.5 * (1.7 - ink), 0, 0, 7); g.fillStyle = '#000'; g.fill(); g.restore(); }
  g.restore(); if (free > 0) { g.save(); g.setTransform(M); g.beginPath(); const rr = free * Math.hypot(w, h) * 1.1; for (let i = 0; i < 40; i++) { const an = i / 40 * Math.PI * 2, q = rr * (1 + .16 * Math.sin(i * 2.7 + seed)); g[i ? 'lineTo' : 'moveTo'](fx + Math.cos(an) * q, fy + Math.sin(an) * q); } g.closePath(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); D.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath(); ctx.clip(); ctx.drawImage(C, 0, 0); ctx.restore();
}
// Place and year: block print, no box, always upper left.
function placeLine(ctx, place, year, dark = false, dx = 0) { if (window.__BOX) { ctx.font = '700 92px Poppins'; const a = ctx.measureText(place.toUpperCase()).width; ctx.font = '700 150px Poppins'; __BOX.push({ type: 'label', name: place, x0: 90 + dx, x1: 90 + dx + Math.max(a, ctx.measureText(String(year)).width), y0: 70, y1: 290, k: 1 }); } ctx.save(); ctx.setTransform(ctx.canvas.width / 1920, 0, 0, ctx.canvas.height / 1080, 0, 0); ctx.translate(dx, 0); ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; for (const [f, str, x, y] of [[92, place.toUpperCase(), 90, 64], [150, String(year), 86, 146]]) { ctx.font = `700 ${f}px Poppins`; ctx.lineWidth = f * .2; ctx.strokeStyle = dark ? '#1b1020' : '#F4E6CC'; ctx.strokeText(str, x, y); ctx.fillStyle = dark ? '#F4E6CC' : INK; ctx.fillText(str, x, y); } ctx.restore(); }
// The lift pass for kept shots: grain, a dark foreground edge.
let LIFT_G = null; function liftPass(ctx, o = {}) { if (!LIFT_G) { LIFT_G = document.createElement('canvas'); LIFT_G.width = 1920; LIFT_G.height = 1080; const g = LIFT_G.getContext('2d'), R = rng(77); for (let i = 0; i < 1500; i++) { g.fillStyle = R() < .5 ? 'rgba(60,30,10,.05)' : 'rgba(255,250,235,.035)'; g.save(); g.translate(R() * 1920, R() * 1080); g.rotate(-.12 + R() * .24); g.fillRect(0, 0, 14 + R() * 70, 1.5 + R() * 2.5); g.restore(); } }
  ctx.save(); ctx.setTransform(ctx.canvas.width / 1920, 0, 0, ctx.canvas.height / 1080, 0, 0); ctx.drawImage(LIFT_G, 0, 0); const v = ctx.createRadialGradient(960, 520, 520, 960, 540, 1180); v.addColorStop(0, 'rgba(30,12,20,0)'); v.addColorStop(1, 'rgba(30,12,20,.42)'); ctx.fillStyle = v; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
