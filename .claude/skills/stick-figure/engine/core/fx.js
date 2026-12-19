// ---------- fx.js: effects that can be seeked to any frame ----------
// Every effect is a pure function of time (no state), so any frame renders the same on its own:
// particles are born on a schedule from a seed and moved by closed-form physics.

// ---- particles: o = { x, y, t0, t1 (emit window), rate /s, life, speed:[min,max], angle (rad, 0 = right, -PI/2 = up), spread (rad),
//      gravity px/s^2, drag (0..1 per s), size:[a,b], grow (size factor at death), color | colors[], shape: 'dot'|'puff'|'spark'|'drop'|'chunk'|'confetti'|'bubble',
//      fade (true), seed, burst (n at t0 instead of a rate), floor (y to stop at), alpha }
function particles(ctx, t, o) {
  const seed = o.seed || 1, n = o.burst ? o.burst : Math.max(0, Math.floor(((Math.min(t, o.t1 ?? o.t0) - o.t0) * (o.rate || 0)) + 1e-6));
  if (t < o.t0) return;
  const life = o.life || 1, g = o.gravity || 0, dr = o.drag || 0;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const h = k => hash(seed * 97 + i * 13.7 + k * 3.1);
    const born = o.burst ? o.t0 + h(9) * (o.jitter || 0) : o.t0 + i / o.rate;
    const lf = life * (.7 + .6 * h(1)), a = t - born; if (a < 0 || a > lf) continue;
    const u = a / lf;
    const ang = (o.angle ?? -Math.PI / 2) + (h(2) - .5) * (o.spread ?? 1);
    const sp = (o.speed ? lerp(o.speed[0], o.speed[1], h(3)) : 300);
    // drag: v(t) = v0 e^{-k t}; x = v0 (1 - e^{-k t}) / k
    const dk = dr > 0 ? (1 - Math.exp(-dr * a)) / dr : a;
    let x = (o.x + (h(4) - .5) * (o.w || 0)) + Math.cos(ang) * sp * dk;
    let y = (o.y + (h(5) - .5) * (o.hgt || 0)) + Math.sin(ang) * sp * dk + .5 * g * a * a;
    if (o.floor != null && y > o.floor) y = o.floor;
    if (o.wobble) x += Math.sin(a * 6 + i) * o.wobble;
    const sz = lerp(o.size ? o.size[0] : 6, o.size ? o.size[1] : 12, h(6)) * lerp(1, o.grow ?? 1, u);
    const col = o.colors ? o.colors[Math.floor(h(7) * o.colors.length)] : (o.color || '#fff');
    ctx.globalAlpha = (o.alpha ?? 1) * (o.fade === false ? 1 : (u < .1 ? u / .1 : 1 - Math.pow(u, 2)));
    ctx.fillStyle = col; ctx.strokeStyle = col;
    const sh = o.shape || 'dot';
    if (sh === 'dot') { circle(ctx, x, y, sz); ctx.fill(); }
    else if (sh === 'puff') { puffShape(ctx, x, y, sz, seed + i); ctx.fill(); }
    else if (sh === 'bubble') { circle(ctx, x, y, sz); ctx.lineWidth = Math.max(1.5, sz * .22); ctx.stroke(); circle(ctx, x - sz * .35, y - sz * .35, sz * .25); ctx.fill(); }
    else if (sh === 'spark' || sh === 'drop') {
      const vx = Math.cos(ang) * sp * Math.exp(-dr * a), vy = Math.sin(ang) * sp * Math.exp(-dr * a) + g * a, vl = Math.hypot(vx, vy) || 1;
      const L = sh === 'spark' ? sz * 3.2 : sz * 1.8;
      ctx.lineCap = 'round'; ctx.lineWidth = sh === 'spark' ? sz * .5 : sz; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / vl * L, y - vy / vl * L); ctx.stroke();
    } else if (sh === 'chunk' || sh === 'confetti') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * (h(8) - .5) * 14); if (sh === 'confetti') ctx.scale(1, Math.cos(a * 9 + i)); ctx.beginPath();
      if (sh === 'chunk') { ctx.moveTo(-sz, -sz * .6); ctx.lineTo(sz * .8, -sz); ctx.lineTo(sz, sz * .7); ctx.lineTo(-sz * .6, sz); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); }
      else { ctx.fillRect(-sz, -sz * .5, sz * 2, sz); }
      ctx.restore();
    }
  }
  ctx.restore();
}
function puffShape(ctx, x, y, r, seed = 1) { ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + seed; const rr = r * (.55 + .25 * hash(seed + k)); ctx.moveTo(x + Math.cos(a) * r * .45 + rr, y + Math.sin(a) * r * .4); ctx.arc(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .4, rr, 0, TAU); } }

// ---- presets (each returns after drawing; call every frame with the same t0)
const FX = {
  dust: (ctx, t, x, y, t0, s = 1, col = '#d9c7a6') => particles(ctx, t, { x, y, t0, burst: 14, life: .8, speed: [60 * s, 220 * s], angle: -Math.PI / 2, spread: 2.6, gravity: -40, drag: 3, size: [10 * s, 22 * s], grow: 2.2, color: col, shape: 'puff', seed: t0 * 100, alpha: .85 }),
  splash: (ctx, t, x, y, t0, s = 1, col = '#bfe6ff') => { particles(ctx, t, { x, y, t0, burst: 26, life: .9, speed: [300 * s, 760 * s], angle: -Math.PI / 2, spread: 1.6, gravity: 2200, size: [5 * s, 11 * s], color: col, shape: 'drop', seed: t0 * 77, floor: y + 4 }); ring(ctx, t, x, y, t0, 120 * s, col); },
  sparks: (ctx, t, x, y, t0, s = 1) => particles(ctx, t, { x, y, t0, burst: 22, life: .5, speed: [400 * s, 1100 * s], spread: TAU, gravity: 1200, drag: 2, size: [3 * s, 5 * s], colors: ['#fff3b0', '#ffd23a', '#ff8a2a'], shape: 'spark', seed: t0 * 31 }),
  debris: (ctx, t, x, y, t0, s = 1, colors = ['#9a8a78', '#6f6254', '#c2b29c']) => particles(ctx, t, { x, y, t0, burst: 16, life: 1.4, speed: [250 * s, 700 * s], angle: -Math.PI / 2, spread: 2.2, gravity: 2400, size: [6 * s, 14 * s], colors, shape: 'chunk', seed: t0 * 53, floor: y + 30 * s, fade: false }),
  confetti: (ctx, t, x, y, t0, s = 1) => particles(ctx, t, { x, y, t0, burst: 60, life: 2.4, speed: [300 * s, 900 * s], angle: -Math.PI / 2, spread: 1.8, gravity: 900, drag: 1.6, wobble: 30, size: [6 * s, 10 * s], colors: ['#e8413a', '#3fbf5a', '#f2b52a', '#3d7be8', '#b44fd6'], shape: 'confetti', seed: t0 * 19, fade: false }),
  smoke: (ctx, t, x, y, t0, t1, s = 1, col = '#8d8a88') => particles(ctx, t, { x, y, t0, t1, rate: 9, life: 2.2, speed: [40 * s, 90 * s], angle: -Math.PI / 2, spread: .6, gravity: -30, drag: .5, wobble: 18 * s, size: [16 * s, 26 * s], grow: 3, color: col, shape: 'puff', seed: t0 * 7 + 1, alpha: .6 }),
  bubbles: (ctx, t, x, y, t0, t1, w = 200, col = 'rgba(255,255,255,.7)') => particles(ctx, t, { x, y, t0, t1, rate: 10, life: 1.8, speed: [80, 180], angle: -Math.PI / 2, spread: .3, w, wobble: 8, size: [3, 8], color: col, shape: 'bubble', seed: t0 * 3 + 2, fade: true }),
  drips: (ctx, t, x, y, t0, t1, w = 300, col = '#9fd4f5') => particles(ctx, t, { x, y, t0, t1, rate: 4, life: .9, speed: [0, 20], angle: Math.PI / 2, spread: .1, w, gravity: 1800, size: [4, 6], color: col, shape: 'drop', seed: t0 * 5 + 3 }),
};
// expanding ring (impact, splash)
function ring(ctx, t, x, y, t0, r = 120, col = '#fff', dur = .45, flat = .35) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return;
  ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = col; ctx.lineWidth = 10 * (1 - u) + 2; ellipse(ctx, x, y, r * EASES.out(u), r * flat * EASES.out(u)); ctx.stroke(); ctx.restore();
}

// ---- water body: a rect of water whose surface is at `top`; draw AFTER what is under it (it tints what it covers)
function water(ctx, t, o) {
  const { x0, x1, top, bottom } = o, col = o.color || '#2f8fd8', deep = o.deep || '#164f8f';
  const amp = o.amp ?? 9, step = 12;
  const surf = x => top + Math.sin(x * .021 + t * 3.1) * amp * .6 + Math.sin(x * .047 - t * 4.3) * amp * .4 + (o.chop ? Math.sin(x * .11 + t * 9) * o.chop : 0);
  ctx.save();
  const path = () => { ctx.beginPath(); ctx.moveTo(x0, bottom); for (let x = x0; x <= x1 + step; x += step) ctx.lineTo(Math.min(x, x1), surf(x)); ctx.lineTo(x1, bottom); ctx.closePath(); };
  const gr = ctx.createLinearGradient(0, top, 0, bottom); gr.addColorStop(0, col); gr.addColorStop(1, deep);
  path(); ctx.globalAlpha = o.alpha ?? .72; ctx.fillStyle = gr; ctx.fill();
  // light bands inside
  ctx.save(); path(); ctx.clip(); ctx.globalAlpha = .12; ctx.fillStyle = '#fff';
  for (let k = 0; k < 6; k++) { const yy = top + 30 + k * 46 + Math.sin(t * 1.3 + k) * 8; ctx.fillRect(x0, yy, x1 - x0, 5); }
  ctx.restore();
  // foam line on the surface
  ctx.globalAlpha = .95; ctx.beginPath(); for (let x = x0; x <= x1 + step; x += step) { const y = surf(x); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(Math.min(x, x1), y); }
  ctx.lineWidth = o.foam ?? 7; ctx.strokeStyle = '#e9f7ff'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
  return surf;
}
// a pouring stream from a pipe or hole: from [x,y] falling to the surface y
function stream(ctx, t, x, y, toY, w = 34, dir = 1, col = '#cfeeff') {
  if (toY <= y) return;
  ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = .9;
  const out = 60 * dir;   // the jet arcs out, then falls
  ctx.beginPath(); ctx.moveTo(x, y - w / 2);
  ctx.quadraticCurveTo(x + out * 1.4, y - w / 2, x + out * 1.6 + w * .2 * dir, toY);
  ctx.lineTo(x + out * 1.6 - w * .6 * dir, toY);
  ctx.quadraticCurveTo(x + out * .9, y + w / 2, x, y + w / 2); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = .55; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
  for (let k = 0; k < 3; k++) { const ph = (t * 3 + k / 3) % 1; ctx.beginPath(); ctx.moveTo(x + out * 1.2 * ph, lerp(y, toY, ph * ph) - 6); ctx.lineTo(x + out * 1.3 * (ph + .1), lerp(y, toY, Math.min(1, (ph + .12) ** 2))); ctx.stroke(); }
  ctx.restore();
  particles(ctx, t, { x: x + out * 1.6 - w * .2 * dir, y: toY, t0: 0, t1: 1e9, rate: 22, life: .5, speed: [150, 380], angle: -Math.PI / 2, spread: 1.6, gravity: 1800, size: [3, 7], color: col, shape: 'drop', seed: x + 11 });
}
// flame tongues at (x, y base), width w
function fire(ctx, t, x, y, w = 80, h = 140, seed = 1) {
  ctx.save();
  for (const [col, k] of [['#ff5a1f', 1], ['#ffb02e', .7], ['#fff1a8', .4]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2 * k, y);
    const n = 5;
    for (let i = 0; i <= n; i++) {
      const u = i / n, px = x + (u - .5) * w * k, fl = (.55 + .45 * Math.abs(Math.sin(t * (7 + i) + seed + i * 1.7))) * h * k * (1 - Math.abs(u - .5) * 1.1);
      ctx.quadraticCurveTo(px - w * .06, y - fl * .6, px, y - fl);
    }
    ctx.lineTo(x + w / 2 * k, y); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// a soft light shaft from (x, y) pointing at angle ang (rad, PI/2 = down)
function shaft(ctx, x, y, w = 120, len = 600, ang = Math.PI / 2, alpha = .35, col = '255,244,200') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, 0, len); g.addColorStop(0, `rgba(${col},${alpha})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w * 1.1, len); ctx.lineTo(-w * 1.1, len); ctx.closePath(); ctx.fill(); ctx.restore();
}
// radial speed lines around (cx, cy) in screen space (draw after resetting the transform); k 0..1 strength
function speedLines(ctx, t, cx, cy, k = 1, col = '#fff', n = 34) {
  if (k <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .55 * k; ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(i + Math.floor(t * 12)) * .2; const r0 = 360 + 260 * hash(i * 3 + Math.floor(t * 12)), r1 = 1400; ctx.lineWidth = 3 + 7 * hash(i * 7); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();
}
// ghost copies behind a fast actor (a smear): draws the actor at earlier times, fading
function trail(ctx, a, t, n = 3, dt = .035, alpha = .22) { for (let k = n; k >= 1; k--) a.draw(ctx, t - k * dt, { alpha: alpha * (1 - (k - 1) / n), name: '_ghost' }); }
// a pop-in stamp ("OUT", "ESCAPED"); registers its box for the 2D check
function stamp(ctx, t, t0, str, x, y, col = '#e8413a', size = 110, rot = -.12) {
  const u = t - t0; if (u < 0) return;
  const k = u < .18 ? 1.8 - .8 * EASES.out(u / .18) : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.font = `700 ${size}px Poppins`; const tw = ctx.measureText(str).width;
  ctx.globalAlpha = Math.min(1, u / .08);
  rrect(ctx, -tw / 2 - 30, -size * .62, tw + 60, size * 1.24, 18); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke();
  text(ctx, str, 0, 4, size, col, col, 0);
  ctx.restore();
  if (window.markBox) window.markBox(ctx, x - (tw / 2 + 40) * k, y - size * .7 * k, x + (tw / 2 + 40) * k, y + size * .7 * k, 'stamp:' + str);
}
// a counter chip: "12/30" with a bar
function counter(ctx, x, y, v, max, col = '#fff', label = '', size = 40) {
  ctx.save(); ctx.font = `700 ${size}px Poppins`; const str = `${label}${Math.floor(v)}/${max}`, tw = ctx.measureText(str).width;
  rrect(ctx, x - 16, y - size * .7, tw + 32, size * 1.4 + 14, 14); ctx.fillStyle = 'rgba(10,12,18,.72)'; ctx.fill();
  text(ctx, str, x, y, size, '#fff', INK, 0, 'Poppins', 700, 'left');
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x, y + size * .62, tw, 8); ctx.fillStyle = col; ctx.fillRect(x, y + size * .62, tw * clamp(v / max), 8);
  ctx.restore();
  if (window.markBox) window.markBox(ctx, x - 16, y - size * .7, x + tw + 16, y + size * .7 + 14, 'counter:' + label);
}
